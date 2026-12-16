import crypto from 'node:crypto';
// Core field explainers. Each proposes candidate expressions; the engine verifies them on every run.
import type { Heuristic, Candidate, FieldContext } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { FNS, GENS, CLOCKS, registerGenFamily } from '../../engine/expr.ts';

const MAX = 400;

export const constant: Heuristic = {
  id: 'core.explain.constant',
  version: 1,
  kind: 'explainer',
  description: 'Field has the same value in every run.',
  propose(f) {
    const v = f.obs[0].value;
    return f.obs.every((o) => o.value === v) ? [{ expr: { op: 'const', value: v }, class: 'constant' }] : [];
  },
  fixtures: [
    { name: 'same everywhere', runs: [{ value: 'application/json' }, { value: 'application/json' }], expect: '"application/json"' },
    { name: 'differs', runs: [{ value: 'a1' }, { value: 'b2' }], expect: null },
  ],
};

export const baseUrl: Heuristic = {
  id: 'core.explain.baseurl',
  version: 1,
  kind: 'explainer',
  description: 'Field embeds the app origin (Origin/Referer headers, absolute URLs); origin is substituted per environment.',
  propose(f) {
    const origin = f.obs[0].run.docOrigin;
    if (!origin) return [];
    const v = f.obs[0].value;
    if (!v.includes(origin)) return [];
    const parts: Expr[] = [];
    v.split(origin).forEach((chunk, i) => {
      if (i > 0) parts.push({ op: 'baseUrl', origin });
      if (chunk) parts.push({ op: 'const', value: chunk });
    });
    return [{ expr: parts.length === 1 ? parts[0] : { op: 'concat', parts }, class: 'constant', note: 'app origin substituted' }];
  },
};

export const input: Heuristic = {
  id: 'core.explain.input',
  version: 1,
  kind: 'explainer',
  description: 'Field equals a grid input, directly or through one registered transform.',
  propose(f) {
    const o = f.obs[0];
    const out: Candidate[] = [];
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret) {
        out.push({ expr: { op: 'input', name }, class: 'input', note: 'secret' });
        continue;
      }
      const s = iv.value === undefined || iv.value === null ? '' : String(iv.value);
      if (s === o.value || (s !== '' && !isNaN(Number(s)) && Number(s) === Number(o.value))) out.push({ expr: { op: 'input', name }, class: 'input' });
      for (const fn of FNS.values()) {
        if (fn.arity !== 1 || fn.name === 'between') continue;
        if (fn.apply([s], {}) === o.value && s !== o.value) out.push({ expr: { op: 'fn', fn: fn.name, args: [{ op: 'input', name }] }, class: 'transformed' });
      }
    }
    return out;
  },
  fixtures: [
    { name: 'direct input', runs: [{ value: 'Smith', inputs: { name: 'Smith' } }, { value: 'Jones', inputs: { name: 'Jones' } }], expect: 'input.name' },
    { name: 'uppercased input', runs: [{ value: 'SMITH', inputs: { name: 'Smith' } }, { value: 'JONES', inputs: { name: 'Jones' } }], expect: 'upper(input.name)' },
  ],
};

/** transforms (upper, base64, urldecode, …) are only tried on values up to this size; whole documents are only
 *  searched for embedded values (between delimiters) */
const MAX_TRANSFORM = 2048;

/** Exact / transformed / affixed / embedded matches against earlier responses and earlier request fields. */
export const correlate: Heuristic = {
  id: 'core.explain.correlate',
  version: 1,
  kind: 'explainer',
  description:
    'Field equals a value from an earlier response (body, header, Set-Cookie, Location, HTML input/meta/link/data, embedded JSON) or an earlier request field; exact, via one transform, with a constant prefix/suffix, or embedded between constant delimiters.',
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (target === '') return [];
    const out: Candidate[] = [];
    const seen = new Set<string>();
    const add = (c: Candidate) => {
      const k = JSON.stringify(c.expr);
      if (!seen.has(k) && out.length < MAX) {
        seen.add(k);
        out.push(c);
      }
    };
    const srcs = o.sources.filter((s) => (s.ref.kind === 'resp' && s.ref.loc !== 'json' && s.ref.loc !== 'status') || s.ref.kind === 'req');
    const usable = (s: { ref: SourceRef }) => (s.ref.kind === 'resp' && s.ref.loc !== 'json' && s.ref.loc !== 'status') || s.ref.kind === 'req';
    // exact (indexed lookup when available; identical result to scanning srcs newest-first)
    for (const s of o.find ? o.find.exact(target).filter(usable) : srcs.filter((s) => s.value === target)) add({ expr: { op: 'ref', ref: s.ref }, class: 'correlated' });
    // one transform
    for (const fn of FNS.values()) {
      if (fn.arity !== 1 || fn.name === 'between') continue;
      const hits = o.find
        ? o.find.viaFn(fn.name, target).filter((s) => usable(s) && s.value !== target)
        : srcs.filter((s) => s.value !== target && s.value.length > 0 && s.value.length <= MAX_TRANSFORM && fn.apply([s.value], {}) === target);
      for (const s of hits) add({ expr: { op: 'fn', fn: fn.name, args: [{ op: 'ref', ref: s.ref }] }, class: 'transformed' });
    }
    // constant prefix / suffix (e.g. "Bearer " + token)
    if (target.length >= 6)
      for (const s of srcs) {
        if (s.value.length < 4 || s.value === target || s.value.length > target.length) continue;
        if (target.endsWith(s.value)) add({ expr: { op: 'concat', parts: [{ op: 'const', value: target.slice(0, target.length - s.value.length) }, { op: 'ref', ref: s.ref }] }, class: 'transformed' });
        else if (target.startsWith(s.value)) add({ expr: { op: 'concat', parts: [{ op: 'ref', ref: s.ref }, { op: 'const', value: target.slice(s.value.length) }] }, class: 'transformed' });
        else {
          const i = target.indexOf(s.value);
          if (i > 0 && s.value.length >= 3)
            add({ expr: { op: 'concat', parts: [{ op: 'const', value: target.slice(0, i) }, { op: 'ref', ref: s.ref }, { op: 'const', value: target.slice(i + s.value.length) }] }, class: 'transformed', note: 'embedded in constant text' });
        }
      }
    // embedded in a larger value between constant delimiters (token inside script text, URL, etc.)
    if (target.length >= 6)
      for (const s of srcs) {
        if (s.value.length <= target.length) continue;
        const i = s.value.indexOf(target);
        if (i < 0) continue;
        const before = s.value.slice(Math.max(0, i - 12), i);
        const after = s.value.slice(i + target.length, i + target.length + 1);
        if (!before) continue;
        add({ expr: { op: 'fn', fn: 'between', args: [{ op: 'ref', ref: s.ref }], params: { before, after } }, class: 'correlated', note: 'embedded value' });
      }
    // order: closest (newest) source first — sources are already newest-first
    return out;
  },
  fixtures: [
    {
      name: 'id from earlier response',
      runs: [
        { value: 'c-81', sources: { 'resp:POST /api/c#0:body$.id': 'c-81' } },
        { value: 'c-97', sources: { 'resp:POST /api/c#0:body$.id': 'c-97' } },
      ],
      expect: 'resp:POST /api/c#0:body$.id',
    },
    {
      name: 'bearer prefix',
      runs: [
        { value: 'Bearer tok123456', sources: { 'resp:POST /login#0:body$.token': 'tok123456' } },
        { value: 'Bearer zzz987654', sources: { 'resp:POST /login#0:body$.token': 'zzz987654' } },
      ],
      expect: '"Bearer " + resp:POST /login#0:body$.token',
    },
    {
      name: 'coincidence in one run only is rejected',
      runs: [
        { value: 'k1x2c3', sources: { 'resp:GET /a#0:body$.x': 'k1x2c3' } },
        { value: 'q9w8e7', sources: { 'resp:GET /a#0:body$.x': 'other' } },
      ],
      expect: null,
    },
  ],
};

export const cookieJar: Heuristic = {
  id: 'core.explain.cookiejar',
  version: 1,
  kind: 'explainer',
  description:
    'Cookies are carried by the per-user cookie jar. Settled when every value traces back to a Set-Cookie header; cookies first set by page JavaScript, or already present before the capture started (e.g. storageState), are reported as client state.',
  propose(f) {
    if (!f.field.startsWith('cookie.')) return [];
    const name = f.field.slice('cookie.'.length);
    // where did each run's value originate? walk back through earlier requests of the same user
    const origin = (o: (typeof f.obs)[number]) => {
      const setBy = o.ctx.lookup({ kind: 'resp', step: '@setcookie', loc: 'setcookie.' + name });
      if (setBy === o.value) return 'set-cookie';
      const js = o.run.events.some((e) => e.kind === 'cookie.js' && String(e.value).split(';')[0].trim() === name + '=' + o.value && e.t <= o.req.t);
      if (js) return 'js';
      // httpOnly cookies cannot be written by JavaScript: server-set even if the Set-Cookie header was not captured
      if (o.ctx.serverCookies?.has(name)) return 'set-cookie';
      return 'unknown';
    };
    const kinds = new Set(f.obs.map(origin));
    const expr = { op: 'cookieJar', name } as const;
    if (kinds.size === 1 && kinds.has('set-cookie')) return [{ expr, class: 'cookie' }];
    if (kinds.has('js')) return [{ expr, class: 'derived', note: 'cookie set by page JavaScript (document.cookie)' }];
    return [{ expr, class: 'derived', note: 'cookie not set by any captured response (present before capture, e.g. storageState / earlier login)' }];
  },
};

/** "user_1700000123" → {pre:"user_", cls:"digits", len:10}: constant prefix/suffix shared by every value + a
 *  variable middle of one character class */
function uniquePattern(vals: string[]): { pre: string; suf: string; cls: 'digits' | 'lower' | 'alnum'; min: number; max: number } | undefined {
  let pre = vals[0];
  for (const v of vals) while (!v.startsWith(pre)) pre = pre.slice(0, -1);
  let suf = vals[0].slice(pre.length);
  for (const v of vals) while (!v.slice(pre.length).endsWith(suf)) suf = suf.slice(1);
  const mids = vals.map((v) => v.slice(pre.length, v.length - suf.length));
  // keep letters that are part of the prefix word out of the variable part's class decision
  const cls = mids.every((m) => /^\d+$/.test(m)) ? 'digits' : mids.every((m) => /^[a-z0-9]+$/.test(m)) ? 'lower' : mids.every((m) => /^[A-Za-z0-9]+$/.test(m)) ? 'alnum' : undefined;
  const lens = mids.map((m) => m.length);
  if (!cls || Math.min(...lens) < 3) return undefined;
  return { pre, suf, cls, min: Math.min(...lens), max: Math.max(...lens) };
}

export const testGenerated: Heuristic = {
  id: 'core.explain.test-generated',
  version: 1,
  kind: 'explainer',
  description:
    'A value the TEST typed that is not a grid input and is different in every run, including repeats of the same row (e.g. a fresh username "qa_1732551234"): generated per run by the test. Replay generates a new value of the same shape (constant prefix/suffix + random part of the same class and length).',
  register() {
    registerGenFamily('pattern', 'core.explain.test-generated', (arg) => {
      let p: { pre: string; suf: string; cls: string; min: number; max: number };
      try {
        p = JSON.parse(arg);
      } catch {
        return undefined;
      }
      const chars = p.cls === 'digits' ? '0123456789' : p.cls === 'lower' ? 'abcdefghijklmnopqrstuvwxyz0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      const re = new RegExp('^' + esc(p.pre) + '[' + (p.cls === 'digits' ? '0-9' : p.cls === 'lower' ? 'a-z0-9' : 'A-Za-z0-9') + ']{' + p.min + ',' + p.max + '}' + esc(p.suf) + '$');
      return {
        kind: 'pattern:' + arg,
        heuristic: 'core.explain.test-generated',
        description: 'per-run value ' + p.pre + '<' + p.cls + ' ×' + p.max + '>' + p.suf,
        test: (v) => re.test(v),
        make: () => {
          const b = crypto.randomBytes(p.max);
          let mid = '';
          for (let i = 0; i < p.max; i++) mid += chars[b[i] % chars.length];
          return p.pre + mid + p.suf;
        },
      };
    });
  },
  propose(f) {
    if (f.obs.length < 3) return [];
    const vals = f.obs.map((o) => o.value);
    if (new Set(vals).size !== vals.length) return []; // must differ in EVERY run
    // repeats of one row must exist (otherwise a per-row value we failed to match would look generated)
    const byRow = new Map<string, number>();
    for (const o of f.obs) byRow.set(o.run.rowId, (byRow.get(o.run.rowId) ?? 0) + 1);
    if (![...byRow.values()].some((n) => n >= 2)) return [];
    for (const o of f.obs) {
      if (Object.values(o.run.inputs).some((iv) => iv.value != null && String(iv.value) === o.value)) return [];
      const typed = o.run.events.some((e) => e.kind === 'ui.typed' && e.value === o.value && e.t <= o.req.t);
      if (!typed) return [];
    }
    const p = uniquePattern(vals);
    if (!p) return [];
    // bare digit strings (no constant text with a letter) are usually codes the test COMPUTED (challenge responses,
    // OTPs), which the server checks: a random value of the same shape would be wrong. Leave those flagged.
    if (p.cls === 'digits' && !/[A-Za-z]/.test(p.pre + p.suf)) return [];
    return [{ expr: { op: 'gen', kind: 'pattern:' + JSON.stringify(p) }, class: 'generated', note: 'typed by the test, new every run' }];
  },
  fixtures: [
    {
      name: 'fresh username per run (repeats differ)',
      runs: [
        { value: 'qa_1732551234', row: 'A', events: [{ kind: 'ui.typed', value: 'qa_1732551234' }] },
        { value: 'qa_1732551299', row: 'A', events: [{ kind: 'ui.typed', value: 'qa_1732551299' }] },
        { value: 'qa_1732551377', row: 'B', events: [{ kind: 'ui.typed', value: 'qa_1732551377' }] },
      ] as any,
      expect: 'gen:pattern:{"pre":"qa_1732551","suf":"","cls":"digits","min":3,"max":3}',
    },
    {
      name: 'bare digits typed by the test (a computed code) stay flagged',
      runs: [
        { value: '48213377', row: 'A', events: [{ kind: 'ui.typed', value: '48213377' }] },
        { value: '90125544', row: 'A', events: [{ kind: 'ui.typed', value: '90125544' }] },
        { value: '11872036', row: 'B', events: [{ kind: 'ui.typed', value: '11872036' }] },
      ] as any,
      expect: null,
    },
    {
      name: 'value not typed by the test is not test-generated',
      runs: [
        { value: 'qa_1732551234', row: 'A' },
        { value: 'qa_1732551299', row: 'A' },
        { value: 'qa_1732551377', row: 'B' },
      ] as any,
      expect: null,
    },
  ],
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const generated: Heuristic = {
  id: 'core.explain.generated',
  version: 1,
  kind: 'explainer',
  description:
    'Client-generated random value: matches a value the capture fixture saw crypto.randomUUID/getRandomValues produce, or (without taps) is a UUID / random hex that is different in every run and found nowhere else.',
  propose(f) {
    const tapped = f.obs.every((o) => o.run.events.some((e) => e.kind === 'gen.uuid' && e.value === o.value && e.t <= o.req.t + 50));
    if (tapped) return [{ expr: { op: 'gen', kind: 'uuid' }, class: 'generated', note: 'crypto.randomUUID (tap-verified)' }];
    const hexTapped = f.obs.every((o) => o.run.events.some((e) => e.kind === 'gen.random' && (e.hex === o.value || e.b64 === o.value)));
    if (hexTapped) {
      const n = f.obs[0].value.length / 2;
      if (GENS.has('hex:' + n)) return [{ expr: { op: 'gen', kind: 'hex:' + n }, class: 'generated', note: 'crypto.getRandomValues (tap-verified)' }];
    }
    const distinct = new Set(f.obs.map((o) => o.value)).size === f.obs.length;
    if (distinct && f.obs.length >= 2 && f.obs.every((o) => UUID.test(o.value) && !o.sources.some((s) => s.value === o.value)))
      return [{ expr: { op: 'gen', kind: 'uuid' }, class: 'generated', note: 'uuid format, unique per run, no source (format-inferred)' }];
    return [];
  },
};

export const clock: Heuristic = {
  id: 'core.explain.clock',
  version: 1,
  kind: 'explainer',
  description: 'Field is the current time in a known format (within tolerance of the request time in every run).',
  propose(f) {
    const out: Candidate[] = [];
    for (const c of CLOCKS.values()) {
      if (f.obs.every((o) => {
        const ms = c.parse(o.value);
        return ms !== undefined && Math.abs(ms - o.req.t) <= c.toleranceMs;
      }))
        out.push({ expr: { op: 'clock', format: c.format }, class: 'clock' });
    }
    return out;
  },
  fixtures: [
    { name: 'iso now', runs: [{ value: '2026-01-01T10:00:00.000Z', t: Date.parse('2026-01-01T10:00:01Z') }, { value: '2026-01-02T11:00:00.000Z', t: Date.parse('2026-01-02T11:00:00Z') }], expect: 'clock:iso' },
  ],
};

export const storage: Heuristic = {
  id: 'core.explain.storage',
  version: 1,
  kind: 'explainer',
  description:
    'Field equals a value the app wrote to localStorage/sessionStorage (and nothing in the traffic explains it). Proposed as an event ref: settles only offline; replay cannot reproduce it, so it is reported as a client-state dependency.',
  propose(f) {
    const o = f.obs[0];
    const out: Candidate[] = [];
    for (const s of o.sources) if (s.ref.kind === 'event' && s.ref.event === 'storage' && s.value === o.value) out.push({ expr: { op: 'ref', ref: s.ref }, class: 'derived', note: 'client storage' });
    return out;
  },
};

export const ALL_EXPLAINERS = [cookieJar, constant, baseUrl, input, correlate, generated, clock, storage];
export type { SourceRef, FieldContext };
