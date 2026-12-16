// Live replay: execute the settled model per grid row with Playwright APIRequestContext (no browser),
// then compare with the UI run(s) of the same row: path taken, status codes, business outcomes.
import fs from 'node:fs';
import path from 'node:path';
import { request as pwRequest } from '@playwright/test';
import type { Model, FlowModel, StepModel, SourceRef, InputVal, Req, Run } from './types.ts';
import { evaluate, refStr, exprStr, type EvalCtx } from './expr.ts';
import { evalPredicate, predStr, align } from './settle.ts';
import { responseValues, tryJson } from './values.ts';
import { loadLibrary } from './library.ts';
import { ingestAll } from './ingest.ts';

interface LiveEntry {
  rs: string;
  ref: SourceRef;
  value: string;
}
class LiveIndex {
  entries: LiveEntry[] = [];
  add(ref: SourceRef, value: string) {
    this.entries.push({ rs: refStr(ref), ref, value });
  }
  lookup(ref: SourceRef): string | undefined {
    if (ref.kind === 'resp' && ref.step === '*') {
      for (let i = this.entries.length - 1; i >= 0; i--) if (this.entries[i].ref.kind === 'resp' && (this.entries[i].ref as any).loc === ref.loc) return this.entries[i].value;
      return undefined;
    }
    const rs = refStr(ref);
    for (let i = this.entries.length - 1; i >= 0; i--) if (this.entries[i].rs === rs) return this.entries[i].value;
    return undefined;
  }
}

export interface StepResult {
  request?: { method: string; url: string; body?: string };
  responseSnippet?: string; // first 300 chars of the last response (error bodies explain FAILs)
  step: string;
  sent: boolean;
  skippedReason?: string;
  status?: number;
  uiStatus?: number[];
  attempts?: number;
  fallbacks: string[]; // fields we could not compute and copied from the UI run
  error?: string;
}
export interface RowResult {
  flowId: string;
  rowId: string;
  verdict: 'PASS' | 'FAIL' | 'INCOMPLETE';
  reasons: string[];
  steps: StepResult[];
  outcomes: { name: string; expected?: string; actual?: string; ok?: boolean; note?: string }[];
}

function loadGrid(file: string): Record<string, unknown>[] {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  // accepted shapes: [rows] · {rows:[...]} · {<group>: [rows], ...} (e.g. one array per flow) — all groups are merged
  const rows = Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : Object.values(j).filter(Array.isArray).flat();
  if (!rows.length) throw new Error('grid file must be an array of rows, {rows:[...]}, or {<group>:[rows],...}');
  return rows as Record<string, unknown>[];
}
const rowIdOf = (r: Record<string, unknown>) => String(r.id ?? r.dataId ?? r.rowId ?? '');

export async function replayFlow(flow: FlowModel, row: Record<string, unknown>, opts: { mapOrigin: (o: string) => string; uiRuns: Run[]; secrets: Record<string, string>; pollDelayMs: number; paceMs?: (url: string) => number }): Promise<RowResult> {
  const rowId = rowIdOf(row);
  const res: RowResult = { flowId: flow.flowId, rowId, verdict: 'PASS', reasons: [], steps: [], outcomes: [] };
  const inputs: Record<string, InputVal> = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, { value: v as any }]));
  const ui = opts.uiRuns.filter((r) => r.rowId === rowId && r.flowId === flow.flowId);
  const lib = await loadLibrary();
  const uiInst = ui.map((r) => ({ run: r, inst: align(r, lib, {}) }));
  const idx = new LiveIndex();
  for (const [k, v] of Object.entries(row)) idx.add({ kind: 'input', name: k }, String(v));
  const ctx = (): EvalCtx => ({
    inputs,
    lookup: (ref) => idx.lookup(ref),
    t: Date.now(),
    baseUrl: opts.mapOrigin,
    live: { secret: (n) => opts.secrets[n] ?? (row[n] !== undefined ? String(row[n]) : undefined), gen: () => '' },
  });
  const live = (): EvalCtx => {
    const c = ctx();
    const { GENS } = awaitGens;
    c.live!.gen = (kind) => GENS.get(kind)!.make();
    return c;
  };
  const actors = new Map<string, Awaited<ReturnType<typeof pwRequest.newContext>>>();
  const ctxOf = async (a: string) => {
    if (!actors.has(a)) actors.set(a, await pwRequest.newContext({ ignoreHTTPSErrors: true }));
    return actors.get(a)!;
  };
  try {
    for (const s of flow.steps) {
      const sr: StepResult = { step: s.id, sent: false, fallbacks: [] };
      let lastText = '';
      res.steps.push(sr);
      const uiHas = uiInst.map((u) => u.inst.find((i) => i.stepId === s.id && i.role !== 'source'));
      sr.uiStatus = [...new Set(uiHas.filter(Boolean).map((i) => i!.attempts[i!.attempts.length - 1].status))];
      // should the step run?
      let run = true;
      if (s.condition?.status === 'settled') {
        const p = evalPredicate(s.condition.predicate, live());
        if (p === undefined) {
          res.reasons.push(`${s.id}: condition ${predStr(s.condition.predicate)} could not be evaluated`);
          res.verdict = 'INCOMPLETE';
        }
        run = !!p;
      } else if (s.condition?.status === 'flagged') {
        if (!uiInst.length) {
          res.reasons.push(`${s.id}: unsettled branch and no UI run of this row to consult`);
          res.verdict = 'INCOMPLETE';
          run = false;
        } else {
          run = uiHas.some(Boolean);
          res.reasons.push(`${s.id}: unsettled branch — followed the UI run of this row`);
          if (res.verdict === 'PASS') res.verdict = 'INCOMPLETE';
        }
      }
      if (uiInst.length && run !== uiHas.some(Boolean)) {
        res.reasons.push(`${s.id}: API path ${run ? 'includes' : 'skips'} this step but the UI run ${run ? 'did not' : 'did'}`);
        res.verdict = 'FAIL';
      }
      if (!run) {
        sr.skippedReason = 'condition false';
        continue;
      }
      // build request
      const sentVals = new Map<string, string>(); // what we actually send: later steps may echo it (req refs)
      const val = (field: string): string | undefined => {
        const v = val0(field);
        if (v !== undefined) sentVals.set(field, v);
        return v;
      };
      const val0 = (field: string): string | undefined => {
        const f = s.fields.find((x) => x.field === field);
        if (!f) return undefined;
        if (f.status === 'settled' && f.explanation) {
          const r = evaluate(f.explanation.expr, live());
          if (r.kind === 'value') return r.v;
          if (r.kind === 'check') return undefined; // cookie jar etc.
          sr.fallbacks.push(field + ' (' + r.why + ')');
        } else sr.fallbacks.push(field + ' (flagged)');
        const uiReq = uiHas.find(Boolean)?.attempts[0];
        if (!uiReq) return undefined;
        const { requestFields } = valuesMod;
        return requestFields(uiReq).find((x) => x.field === field)?.value;
      };
      const segs = s.pathTemplate.replace(/^https?:\/\/[^/]+/, '').split('/').slice(1);
      const pathStr = '/' + segs.map((_, i) => encodeURIComponent(val('path[' + i + ']') ?? '')).join('/');
      const origin = opts.mapOrigin(s.origin);
      const q = s.fields.filter((f) => f.field.startsWith('query.')).map((f) => [f.field.slice(6).replace(/\[\d+\]$/, ''), val(f.field) ?? ''] as [string, string]);
      const url = origin + pathStr + (q.length ? '?' + new URLSearchParams(q).toString() : '');
      const headers: Record<string, string> = {};
      for (const f of s.fields.filter((f) => f.field.startsWith('header.'))) {
        const v = val(f.field);
        if (v !== undefined) headers[f.field.slice(7)] = v;
      }
      const manualCookies: string[] = [];
      for (const f of s.fields.filter((f) => f.field.startsWith('cookie.'))) {
        if (f.status === 'settled' && f.explanation?.expr.op === 'cookieJar') continue;
        const v = val(f.field);
        if (v !== undefined) manualCookies.push(f.field.slice(7) + '=' + v);
      }
      const api = await ctxOf(s.actor ?? 'u1');
      if (!headers['referer']) headers['referer'] = origin + '/';
      if (manualCookies.length) {
        const jar = (await api.storageState()).cookies.filter((c) => origin.includes(c.domain.replace(/^\./, ''))).map((c) => c.name + '=' + c.value);
        headers['cookie'] = [...jar.filter((j) => !manualCookies.some((m) => m.split('=')[0] === j.split('=')[0])), ...manualCookies].join('; ');
      }
      for (const c of (await api.storageState()).cookies)
        if (origin.includes(c.domain.replace(/^\./, '')) && s.fields.some((f) => f.field === 'cookie.' + c.name) && !sentVals.has('cookie.' + c.name)) sentVals.set('cookie.' + c.name, c.value);
      let template = s.bodyTemplate;
      if (s.variants?.length) {
        const ok = s.variants.find((v) => v.when.status === 'settled' && evalPredicate(v.when.predicate, live()) === true);
        if (ok) template = ok.bodyTemplate;
        else {
          const uiShape = uiHas.find(Boolean);
          const fromUi = uiShape && s.variants.find((v) => v.shape === [...valuesMod.requestFields(uiShape.attempts[0]).map((f) => f.field)].filter((k) => k.startsWith('body') || k.startsWith('form.') || k.startsWith('part.')).sort().join(','));
          if (fromUi) template = fromUi.bodyTemplate;
          res.reasons.push(`${s.id}: body shape not decidable from the model — ${fromUi ? 'used the shape of the UI run of this row' : 'used the default shape'}`);
          if (res.verdict === 'PASS') res.verdict = 'INCOMPLETE';
        }
      }
      let data: string | undefined;
      if (s.bodyKind === 'json' && template !== undefined) data = JSON.stringify(fillJson(template, (field, type) => typed(val(field), type)));
      else if (s.bodyKind === 'form' && Array.isArray(template)) data = new URLSearchParams((template as [string, string][]).map(([k, field]) => [k, val(field) ?? ''])).toString();
      else if (s.bodyKind === 'text' || s.bodyKind === 'other') data = val('body');
      else if (s.bodyKind === 'multipart') {
        res.reasons.push(`${s.id}: multipart bodies are not replayed yet`);
        res.verdict = 'INCOMPLETE';
        continue;
      }
      // send (+ poll)
      const maxAttempts = s.poll ? (s.poll.until ? Math.max(s.poll.maxCount * 3, 10) : s.poll.maxCount) : 1;
      let attempts = 0;
      for (;;) {
        attempts++;
        let resp;
        const pace = opts.paceMs?.(url) ?? 0;
        if (pace > 0) await new Promise((r) => setTimeout(r, pace)); // be polite to shared / public environments
        try {
          resp = await api.fetch(url, { method: s.method, headers, data, maxRedirects: 0, failOnStatusCode: false, timeout: 30000 });
        } catch (e: any) {
          sr.error = String(e?.message ?? e).split('\n')[0];
          res.verdict = 'FAIL';
          res.reasons.push(`${s.id}: request error ${sr.error}`);
          break;
        }
        sr.sent = true;
        sr.request = { method: s.method, url, body: data === undefined ? undefined : data.length > 4000 ? data.slice(0, 4000) + '…' : data };
        sr.status = resp.status();
        const text = await resp.text().catch(() => '');
        lastText = text;
        sr.responseSnippet = text.replace(/\s+/g, ' ').slice(0, 300);
        const pseudo: Req = {
          idx: 0, t: Date.now(), dur: 0, ttfb: 0, actor: s.actor, method: s.method, url, origin, path: pathStr, query: q, reqHeaders: [], reqBody: null, status: resp.status(),
          respHeaders: resp.headersArray().map((h) => [h.name.toLowerCase(), h.value] as [string, string]),
          respBody: { mime: resp.headers()['content-type'] ?? '', text }, resourceType: 'fetch', fromApiContext: true, mocked: false, step: null,
        };
        for (const [loc, v] of responseValues(pseudo)) idx.add({ kind: 'resp', step: s.id, loc }, v);
        idx.add({ kind: 'resp', step: s.id, loc: 'status' }, String(resp.status()));
        const j = tryJson(text);
        if (j.ok) for (const [ptr, len] of lens(j.v)) idx.add({ kind: 'resp', step: s.id, loc: 'len:body' + ptr }, String(len));
        for (const [field, v] of sentVals) idx.add({ kind: 'req', step: s.id, field }, v);
        if (!s.poll) break;
        if (s.poll.until) {
          const done = evalPredicate(s.poll.until, live());
          if (done) break;
          if (attempts >= maxAttempts) {
            res.verdict = 'FAIL';
            res.reasons.push(`${s.id}: poll did not reach ${predStr(s.poll.until)} after ${attempts} attempts`);
            break;
          }
        } else if (attempts >= maxAttempts) break;
        await new Promise((r) => setTimeout(r, opts.pollDelayMs));
      }
      sr.attempts = attempts;
      if (sr.fallbacks.length) {
        if (res.verdict === 'PASS') res.verdict = 'INCOMPLETE';
        res.reasons.push(`${s.id}: copied recorded UI values for unsettled fields: ${sr.fallbacks.join(', ')}`);
      }
      // a 200 can still be an application error ("success": false, a SOAP fault, "already exists"): compare the
      // response's verdict fields with what the same row's UI runs received
      if (sr.sent && sr.status !== undefined && sr.uiStatus?.includes(sr.status)) {
        const uiBodies = uiHas.filter(Boolean).map((i) => i!.attempts[i!.attempts.length - 1].respBody?.text).filter((t): t is string => t != null);
        const diff = verdictDiff(lastText, uiBodies);
        if (diff) {
          res.verdict = 'FAIL';
          res.reasons.push(`${s.id}: status ${sr.status} as in the UI, but the response says ${diff}`);
        }
      }
      if (sr.uiStatus && sr.uiStatus.length && sr.status !== undefined && !sr.uiStatus.includes(sr.status)) {
        res.verdict = 'FAIL';
        res.reasons.push(`${s.id}: status ${sr.status}, UI got ${sr.uiStatus.join('/')}${sr.responseSnippet ? ' — response: ' + sr.responseSnippet : ''}`);
      }
    }
    // outcomes
    for (const o of flow.outcomes) {
      const uiVals = [...new Set(ui.map((r) => r.events.find((e) => e.kind === 'outcome' && e.name === o.name)?.actual).filter((x) => x !== undefined).map(String))];
      if (ui.length && !uiVals.length) {
        res.outcomes.push({ name: o.name, note: 'not reached in the UI run of this row — not checked' });
        continue;
      }
      if (o.status !== 'settled' || !o.source) {
        res.outcomes.push({ name: o.name, note: 'unsettled: ' + o.reason });
        continue;
      }
      const r = evaluate(o.source, live());
      const actual = r.kind === 'value' ? r.v : undefined;
      if (actual === undefined) {
        res.outcomes.push({ name: o.name, ok: false, note: 'could not evaluate ' + exprStr(o.source) });
        res.verdict = 'FAIL';
        continue;
      }
      if (uiVals.length === 1) {
        let ok = actual === uiVals[0];
        let note: string | undefined;
        // dates relative to "today" legitimately move when replay runs on a later day than the UI run
        const uiT = ui[0]?.requests[0]?.t;
        if (!ok && uiT !== undefined) {
          const days = calendarDays(uiT, Date.now());
          if (days !== 0 && shiftDates(uiVals[0], days) === actual) {
            ok = true;
            note = `dates shifted by ${days} day(s): replay ran ${days} day(s) after the UI run`;
          }
        }
        res.outcomes.push({ name: o.name, expected: uiVals[0], actual, ok, ...(note ? { note } : {}) });
        if (!ok) {
          res.verdict = 'FAIL';
          res.reasons.push(`outcome ${o.name}: API gives ${JSON.stringify(actual)}, UI showed ${JSON.stringify(uiVals[0])}`);
        }
      } else res.outcomes.push({ name: o.name, actual, ok: actual !== '', note: uiVals.length ? 'UI value varies across repeats (run-specific); checked non-empty' : 'no UI run of this row; value recorded' });
    }
  } finally {
    for (const c of actors.values()) await c.dispose();
  }
  // a PASS must have asserted something about the business result
  if (res.verdict === 'PASS' && flow.outcomes.length && !res.outcomes.some((o) => o.ok === true)) {
    res.verdict = 'INCOMPLETE';
    res.reasons.push('no business outcome could be asserted from API responses (statuses matched, results unchecked)');
  }
  return res;
}

const awaitGens = await import('./expr.ts');
const valuesMod = await import('./values.ts');

function typed(v: string | undefined, type: string): unknown {
  if (v === undefined) return null;
  if (v === 'null' && type !== 'string') return null;
  if ((type === 'number' || type === 'null') && /^-?\d+(\.\d+)?$/.test(v.trim())) return Number(v);
  if (type === 'number' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
  if (type === 'boolean') return v === 'true';
  if (type === 'null' && v === 'null') return null;
  return v;
}
function fillJson(t: unknown, f: (field: string, type: string) => unknown): unknown {
  if (Array.isArray(t)) return t.map((x) => fillJson(x, f));
  if (t && typeof t === 'object') {
    const o = t as any;
    if (typeof o.$t2a === 'string') return f(o.$t2a, o.type);
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fillJson(v, f)]));
  }
  return t;
}
function lens(v: unknown, p = '$', out: [string, number][] = []): [string, number][] {
  if (Array.isArray(v)) {
    out.push([p, v.length]);
    v.forEach((x, i) => lens(x, p + '[' + i + ']', out));
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) lens(x, p + (/^[A-Za-z_$][\w$]*$/.test(k) ? '.' + k : '[' + JSON.stringify(k) + ']'), out);
  return out;
}

export function replayReport(results: RowResult[]): string {
  const L = ['# API replay vs UI runs', '', '| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |', '|---|---|---|---|---|---|'];
  for (const r of results)
    L.push(`| \`${r.flowId}\` | ${r.rowId} | **${r.verdict}** | ${r.steps.filter((s) => s.sent).length}/${r.steps.length} | ${r.outcomes.filter((o) => o.ok).length}/${r.outcomes.length} | ${r.reasons.slice(0, 3).join('; ').replace(/\|/g, '\\|')}${r.reasons.length > 3 ? ' …' : ''} |`);
  L.push('');
  for (const r of results) {
    if (r.verdict === 'PASS') continue;
    L.push(`## ${r.flowId} / ${r.rowId}: ${r.verdict}`, '');
    for (const x of r.reasons) L.push('- ' + x);
    L.push('');
  }
  return L.join('\n') + '\n';
}

export async function replayCommand(flags: Record<string, string | true>) {
  const model: Model = JSON.parse(fs.readFileSync(String(flags.model), 'utf8'));
  const grid = loadGrid(String(flags.grid));
  const out = String(flags.out ?? 't2a-out');
  const rows = typeof flags.rows === 'string' ? flags.rows.split(',') : null;
  const maps = new Map<string, string>();
  if (typeof flags['map-origin'] === 'string') for (const m of flags['map-origin'].split(',')) {
    const [a, b] = m.split('=');
    maps.set(a, b);
  }
  const base = typeof flags['base-url'] === 'string' ? flags['base-url'].replace(/\/$/, '') : null;
  const docOrigins = new Set<string>();
  const uiRuns = typeof flags.runs === 'string' ? ingestAll(flags.runs.split(',')) : [];
  for (const r of uiRuns) if (r.docOrigin) docOrigins.add(r.docOrigin);
  const mapOrigin = (o: string) => maps.get(o) ?? (base && (docOrigins.has(o) || docOrigins.size === 0) ? base : o);
  const secrets = typeof flags.secrets === 'string' ? JSON.parse(fs.readFileSync(flags.secrets, 'utf8')) : {};
  await loadLibrary();
  const results: RowResult[] = [];
  for (const flow of model.flows) {
    for (const row of grid) {
      const id = rowIdOf(row);
      if (rows && !rows.includes(id)) continue;
      if (!flow.rows.includes(id) && !rows) continue;
      // pacing: --pace-ms N between requests; default 0 for localhost, 500 ms for any other host
      const paceFlag = flags['pace-ms'] !== undefined ? Number(flags['pace-ms']) : undefined;
      const paceMs = (u: string) => paceFlag ?? (/^https?:\/\/(localhost|127\.|\[::1\])/.test(u) ? 0 : 500);
      const r = await replayFlow(flow, row, { mapOrigin, uiRuns, secrets, pollDelayMs: Number(flags['poll-delay'] ?? 500), paceMs });
      results.push(r);
      console.log(`${flow.flowId} ${id}: ${r.verdict}${r.reasons.length ? ' — ' + r.reasons[0] : ''}`);
    }
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'replay.json'), JSON.stringify(results, null, 1));
  fs.writeFileSync(path.join(out, 'replay.md'), replayReport(results));
  console.log(`wrote ${out}/replay.md`);
  return results.every((r) => r.verdict === 'PASS') ? 0 : 2;
}

/** application-level verdict fields of a response: JSON keys / XML elements named like success, ok, error, fault,
 *  status, result, reason, code, message (leaf values ≤ 120 chars) */
const VERDICT_KEY = /^(success|successful|ok|error|errors|errorcode|errormessage|fault|faultcode|faultstring|status|result|reason|code|message|failure)$/i;
export function verdictFields(text: string): Map<string, string> {
  const out = new Map<string, string>();
  const j = tryJson(text);
  if (j.ok) {
    const walk = (v: unknown, p: string, depth: number) => {
      if (depth > 4 || v == null || typeof v !== 'object') return;
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        const q = p + '.' + k;
        if (VERDICT_KEY.test(k) && (x === null || typeof x !== 'object') && String(x).length <= 120) out.set(q, String(x));
        else if (VERDICT_KEY.test(k) && x && typeof x === 'object') out.set(q, '(present)');
        walk(x, Array.isArray(v) ? p : q, depth + 1);
      }
    };
    walk(j.v, '$', 0);
    return out;
  }
  if (/^\s*</.test(text) && !/<html[\s>]/i.test(text.slice(0, 500))) {
    for (const m of text.matchAll(/<(?:[\w.-]+:)?([\w.-]+)(?:\s[^>]*)?>([^<]{0,120})<\//g)) if (VERDICT_KEY.test(m[1])) out.set('xml.' + m[1].toLowerCase(), m[2].trim());
    for (const m of text.matchAll(/<(?:[\w.-]+:)?(Fault)[\s>]/gi)) out.set('xml.fault', '(present)');
  }
  return out;
}
/** null if the replay response agrees with at least one UI response on every verdict field; else a description */
export function verdictDiff(replayText: string, uiTexts: string[]): string | null {
  if (!uiTexts.length) return null;
  const r = verdictFields(replayText);
  let best: string | null = null;
  for (const u of uiTexts) {
    const ui = verdictFields(u);
    const bad: string[] = [];
    for (const [k, v] of r) {
      const name = k.split('.').pop()!;
      if (!ui.has(k)) bad.push(`${k}=${JSON.stringify(v)} (absent in the UI run)`);
      // code / message / status may carry per-request detail (ids, times): only the strict verdict keys must match
      else if (ui.get(k) !== v && !/^(code|message|status)$/i.test(name)) bad.push(`${k}=${JSON.stringify(v)}, UI ${JSON.stringify(ui.get(k))}`);
    }
    if (!bad.length) return null;
    if (best === null || bad.length < best.split('; ').length) best = bad.slice(0, 3).join('; ');
  }
  return best;
}

/** whole calendar days (local time) from a to b */
export function calendarDays(a: number, b: number): number {
  const d = (t: number) => {
    const x = new Date(t);
    return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 86400000;
  };
  return d(b) - d(a);
}
/** shift every ISO (YYYY-MM-DD) and US/EU (NN/NN/YYYY) date in a text by n days; other text unchanged */
export function shiftDates(text: string, n: number): string {
  const p2 = (x: number) => String(x).padStart(2, '0');
  const iso = text.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_m, y, mo, d) => {
    const t = new Date(Date.UTC(+y, +mo - 1, +d + n));
    return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-${p2(t.getUTCDate())}`;
  });
  return iso.replace(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g, (m, a, b, y) => {
    // month-first if the first part can't be a day > 12 ambiguity: shift as month/day when a ≤ 12, else day/month
    const md = +a <= 12;
    const t = new Date(Date.UTC(+y, (md ? +a : +b) - 1, (md ? +b : +a) + n));
    const mm = p2(t.getUTCMonth() + 1), dd = p2(t.getUTCDate());
    return md ? `${mm}/${dd}/${t.getUTCFullYear()}` : `${dd}/${mm}/${t.getUTCFullYear()}`;
  });
}
