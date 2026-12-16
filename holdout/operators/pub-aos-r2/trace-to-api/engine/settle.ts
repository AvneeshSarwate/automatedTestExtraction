// The deterministic settling pipeline: classify -> align -> index sources -> explain & verify fields
// -> branches -> polls -> outcomes -> model + residue.
import type { Run, Req, SourceRef, SourceVal, Expr, FieldSettlement, StepModel, FlowModel, Model, Predicate, Explanation, FieldClass } from './types.ts';
import type { Heuristic, ObsView, FieldContext, Candidate } from './heuristic.ts';
import type { Library } from './library.ts';
import { evaluate, matches, refStr, exprStr, FNS, type EvalCtx } from './expr.ts';
import { requestFields, responseValues, tryJson, bodyKind, flattenJson } from './values.ts';

export interface SettleOptions {
  allowOrigins?: string[]; // extra first-party origins
  /** per-run alignment + index cache (valid for one library + options): reused across prediction folds */
  cache?: Map<string, { inst: Instance[]; idx: RunIndex }>;
  includeFailed?: boolean;
}

export interface ResidueItem {
  id: string; // stable: flow|step|field
  kind: 'field' | 'branch' | 'poll' | 'outcome' | 'external' | 'shape' | 'run' | 'review'; // review = settled but fragile
  flowId: string;
  stepId?: string;
  field?: string;
  reason: string;
  runs?: number;
  samples?: string[];
}

export interface SettleResult {
  model: Model;
  residue: ResidueItem[];
  runs: Run[];
  index: Map<string, RunIndex>; // runId -> index (for predict/explain)
  instances: Map<string, Instance[]>; // runId -> aligned instances
}

// ---------------------------------------------------------------- alignment

export interface Instance {
  stepId: string;
  key: string;
  role: 'step' | 'setup' | 'source';
  reason?: string;
  flag?: boolean;
  attempts: Req[]; // >1 = poll / repeated
  order: number;
}

const ID_SEG = [
  /^[a-z]{2,6}_[A-Za-z0-9]{8,}$/, // prefixed random ids (pat_WPQCYRcvnG) — may contain no digit at all
  /^(?=(?:.*[A-Z]){3})(?=.*[a-z])[A-Za-z0-9_-]{16,}$/, // long mixed-case random tokens
  /^\d+$/, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, /^[0-9a-f]{12,}$/i, /^(?=.*\d)(?=.*[A-Za-z])[A-Za-z0-9_-]{8,}$/, /^[A-Z]{2,5}-?\d{3,}[A-Z0-9-]*$/];

/** camelCase / PascalCase identifiers made of words (GetAccountByIdNewRequest, listOrders): operation and
 *  resource names, not ids — no digits, no two capitals in a row, every word has a vowel */
export function wordyName(s: string): boolean {
  if (!/^[A-Za-z]+$/.test(s) || /[A-Z]{2}/.test(s)) return false;
  const words = s.split(/(?=[A-Z])/);
  return words.length >= 2 && words.every((w) => /[aeiouy]/i.test(w)) && s.length / words.length >= 2.5;
}

export function pathTemplate(p: string, run: Run): string {
  const inputVals = new Set(
    Object.values(run.inputs)
      .filter((v) => !v.secret && v.value !== undefined && v.value !== null && String(v.value).length >= 2)
      .map((v) => String(v.value)),
  );
  return p
    .split('/')
    .map((s, i) => {
      if (i === 0 || s === '') return s;
      let d = s;
      try {
        d = decodeURIComponent(s);
      } catch {}
      return (!wordyName(d) && ID_SEG.some((r) => r.test(d))) || (d.length >= 6 && inputVals.has(d)) ? '{}' : s;
    })
    .join('/');
}

function firstPartyFn(run: Run, opts: SettleOptions) {
  const doc = run.docOrigin;
  const reg = (o: string) => {
    try {
      const h = new URL(o).hostname;
      if (/^[\d.]+$/.test(h) || h === 'localhost' || h.includes(':')) return o; // IPs/localhost: exact origin
      const parts = h.split('.');
      const two = parts.slice(-2).join('.');
      return /^(co|com|org|net|gov|ac|edu)\.[a-z]{2}$/.test(two) ? parts.slice(-3).join('.') : two;
    } catch {
      return o;
    }
  };
  const docReg = doc ? reg(doc) : null;
  // --allow-origin entries may carry a path prefix ("https://files.example:4712/uploads") so that ONE origin hosting
  // both a vendor endpoint and an app endpoint can be split
  const allow = (opts.allowOrigins ?? []).map((a) => {
    try {
      const u = new URL(a);
      return { origin: u.origin, prefix: u.pathname === '/' ? '' : u.pathname.replace(/\/$/, '') };
    } catch {
      return { origin: a, prefix: '' };
    }
  });
  return (origin: string, path?: string) =>
    origin === doc || (docReg !== null && reg(origin) === docReg) || allow.some((a) => a.origin === origin && (!a.prefix || (path !== undefined && (path === a.prefix || path.startsWith(a.prefix + '/')))));
}

const BUSTER = /^1\d{9}(\d{3})?$/;
function sameAttempt(a: Req, b: Req) {
  if (a.method !== b.method || a.origin !== b.origin || a.path !== b.path) return false;
  if ((a.reqBody?.text ?? '') !== (b.reqBody?.text ?? '')) return false;
  const qa = a.query.filter(([, v]) => !BUSTER.test(v));
  const qb = b.query.filter(([, v]) => !BUSTER.test(v));
  return JSON.stringify(qa) === JSON.stringify(qb);
}

export function align(run: Run, lib: Library, opts: SettleOptions): Instance[] {
  const firstParty = firstPartyFn(run, opts);
  const reqH = lib.heuristics.filter((h) => h.kind === 'request' && h.classifyRequest);
  const out: Instance[] = [];
  const counts: Record<string, number> = {};
  let last: Instance | null = null;
  for (const req of run.requests) {
    let role: Instance['role'] = req.fromApiContext ? 'setup' : 'step';
    let reason: string | undefined;
    let flag = false;
    if (!req.fromApiContext)
      for (const h of reqH) {
        const v = h.classifyRequest!({ run, req, firstParty });
        if (v?.exclude) {
          role = 'source';
          reason = v.reason + ' [' + h.id + ']';
          flag = !!v.flag;
          break;
        }
      }
    const originLabel = req.origin === run.docOrigin ? '' : req.origin;
    const key = `${req.actor === 'u1' ? '' : '[' + req.actor + '] '}${req.method} ${originLabel}${pathTemplate(req.path, run)}`;
    if (last && last.key === key && last.role === role && sameAttempt(last.attempts[last.attempts.length - 1], req) && role !== 'source') {
      last.attempts.push(req);
      continue;
    }
    const n = (counts[key] = (counts[key] ?? -1) + 1);
    const inst: Instance = { stepId: key + '#' + n, key, role, reason, flag, attempts: [req], order: out.length };
    out.push(inst);
    if (role !== 'source') last = inst;
  }
  return out;
}

// ---------------------------------------------------------------- source index

interface IndexEntry {
  actor?: string;
  ref: SourceRef;
  rs: string; // refStr
  value: string;
  t: number; // available from
  order: number;
}

export class RunIndex {
  entries: IndexEntry[] = [];
  serverCookies: Set<string>;
  constructor(public run: Run, public instances: Instance[]) {
    this.serverCookies = serverCookiesOf(run);
    for (const [name, iv] of Object.entries(run.inputs)) if (!iv.secret && iv.value !== undefined && iv.value !== null) this.add({ kind: 'input', name }, String(iv.value), -Infinity, -1);
    for (const inst of instances) {
      for (const req of inst.attempts) {
        for (const f of requestFields(req)) this.add({ kind: 'req', step: inst.stepId, field: f.field }, f.value, req.t + 0.0005, req.idx, req.actor);
        // 3xx: headers (Location, Set-Cookie) are necessarily available before the browser follows
        // HAR timings are not reliable at the few-ms scale (a dependent request can appear to start before its
        // source's measured TTFB), so availability uses causal START order only; cross-run verification
        // guards against coincidental matches.
        const avail = req.t + 0.001;
        for (const [loc, v] of responseValues(req)) this.add({ kind: 'resp', step: inst.stepId, loc }, v, avail, req.idx, req.actor);
        this.add({ kind: 'resp', step: inst.stepId, loc: 'status' }, String(req.status), avail, req.idx, req.actor); // HTTP status (conditions only)
        const j = tryJson(req.respBody?.text);
        if (j.ok) for (const [ptr, len] of arrayLengths(j.v)) this.add({ kind: 'resp', step: inst.stepId, loc: 'len:body' + ptr }, String(len), avail, req.idx);
      }
    }
    let k = 0;
    for (const e of run.events) {
      if (e.kind === 'storage.set') this.add({ kind: 'event', event: 'storage', key: e.area + '.' + e.key }, String(e.value), e.t, 1e9 + k++);
      if (e.kind === 'ui.typed' && typeof e.value === 'string') this.add({ kind: 'event', event: 'typed', key: String(e.selector) }, e.value, e.t, 1e9 + k++);
      if (e.kind === 'cookie.js') {
        const first = String(e.value).split(';')[0];
        const i = first.indexOf('=');
        if (i > 0) this.add({ kind: 'event', event: 'cookie', key: first.slice(0, i).trim() }, first.slice(i + 1).trim(), e.t, 1e9 + k++);
      }
    }
    this.entries.sort((a, b) => a.t - b.t || a.order - b.order);
  }
  add(ref: SourceRef, value: string, t: number, order: number, actor?: string) {
    this.entries.push({ ref, rs: refStr(ref), value, t, order, actor });
  }
  // ---- indexes (built lazily once; entries are immutable after construction) ----
  private byRs?: Map<string, IndexEntry[]>; // exact ref -> entries in time order
  private byJar?: Map<string, IndexEntry[]>; // cookie name -> Set-Cookie / sent-cookie / JS-cookie entries
  private byLoc?: Map<string, IndexEntry[]>; // response loc (any step) -> entries
  private beforeCache = new Map<number, SourceVal[]>();
  private build() {
    if (this.byRs) return;
    this.byRs = new Map();
    this.byJar = new Map();
    this.byLoc = new Map();
    const push = (m: Map<string, IndexEntry[]>, k: string, e: IndexEntry) => (m.get(k) ?? m.set(k, []).get(k)!).push(e);
    for (const e of this.entries) {
      push(this.byRs, e.rs, e);
      if (e.ref.kind === 'resp') push(this.byLoc, e.ref.loc, e);
      if (e.ref.kind === 'resp' && e.ref.loc.startsWith('setcookie.')) push(this.byJar, e.ref.loc.slice(10), e);
      else if (e.ref.kind === 'req' && e.ref.field.startsWith('cookie.')) push(this.byJar, e.ref.field.slice(7), e);
      else if (e.ref.kind === 'event' && e.ref.event === 'cookie') push(this.byJar, e.ref.key, e);
    }
  }
  /** index of the last entry with t' < t (lists are time-ordered), or -1 */
  private static lastBefore(list: IndexEntry[], t: number): number {
    let lo = 0, hi = list.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid].t < t) (ans = mid), (lo = mid + 1);
      else hi = mid - 1;
    }
    return ans;
  }
  private static latest(list: IndexEntry[] | undefined, t: number, ok: (e: IndexEntry) => boolean = () => true): string | undefined {
    if (!list) return undefined;
    for (let i = RunIndex.lastBefore(list, t); i >= 0; i--) if (ok(list[i])) return list[i].value;
    return undefined;
  }
  /** latest value of ref available strictly before t (cookie-jar lookups are per actor) */
  lookup(ref: SourceRef, t: number, actor?: string): string | undefined {
    this.build();
    const sameActor = (e: IndexEntry) => !actor || !e.actor || e.actor === actor;
    if (ref.kind === 'resp' && ref.step === '*') {
      // cookie jar: latest Set-Cookie, JS-set cookie, or value the same actor already sent
      if (ref.loc.startsWith('setcookie.')) return RunIndex.latest(this.byJar!.get(ref.loc.slice(10)), t, sameActor);
      return RunIndex.latest(this.byLoc!.get(ref.loc), t, sameActor);
    }
    if (ref.kind === 'resp' && ref.step === '@setcookie') return RunIndex.latest(this.byLoc!.get(ref.loc), t, sameActor); // strict: Set-Cookie headers only
    return RunIndex.latest(this.byRs!.get(refStr(ref)), t);
  }
  // ---- inverted value indexes: value (or fn(value)) -> entries, built once per run ----
  private byValue?: Map<string, IndexEntry[]>;
  private byFn = new Map<string, Map<string, IndexEntry[]>>();
  private resolve(hits: IndexEntry[] | undefined, t: number, want: string, valueOf: (e: IndexEntry) => string | undefined): SourceVal[] {
    if (!hits) return [];
    this.build();
    const out = new Map<string, SourceVal>();
    for (const e of hits) {
      if (e.t >= t || out.has(e.rs)) continue;
      // equivalent to sourcesBefore(t): only the LATEST value of each ref before t counts
      const list = this.byRs!.get(e.rs)!;
      const last = list[RunIndex.lastBefore(list, t)];
      if (valueOf(last) === want) out.set(e.rs, { ref: last.ref, value: last.value, t: last.t, order: last.order });
    }
    return [...out.values()].sort((a, b) => b.t - a.t || b.order - a.order);
  }
  findExact(v: string, t: number): SourceVal[] {
    if (!this.byValue) {
      this.byValue = new Map();
      for (const e of this.entries) (this.byValue.get(e.value) ?? this.byValue.set(e.value, []).get(e.value)!).push(e);
    }
    return this.resolve(this.byValue.get(v), t, v, (e) => e.value);
  }
  findViaFn(fn: string, v: string, t: number, maxLen: number): SourceVal[] {
    const def = FNS.get(fn);
    if (!def) return [];
    let m = this.byFn.get(fn);
    const ap = (e: IndexEntry) => (e.value.length > 0 && e.value.length <= maxLen ? def.apply([e.value], {}) : undefined);
    if (!m) {
      m = new Map();
      for (const e of this.entries) {
        let o: string | undefined;
        try {
          o = ap(e);
        } catch {}
        if (o !== undefined) (m.get(o) ?? m.set(o, []).get(o)!).push(e);
      }
      this.byFn.set(fn, m);
    }
    return this.resolve(m.get(v), t, v, (e) => {
      try {
        return ap(e);
      } catch {
        return undefined;
      }
    });
  }
  /** sources available before t, newest first, one per ref (memoized per t; callers must not mutate) */
  sourcesBefore(t: number): SourceVal[] {
    const hit = this.beforeCache.get(t);
    if (hit) return hit;
    const seen = new Map<string, SourceVal>();
    for (const e of this.entries) {
      if (e.t >= t) break;
      seen.set(e.rs, { ref: e.ref, value: e.value, t: e.t, order: e.order });
    }
    const out = [...seen.values()].sort((a, b) => b.t - a.t || b.order - a.order);
    this.beforeCache.set(t, out);
    return out;
  }
}

function arrayLengths(v: unknown, p = '$', out: [string, number][] = []): [string, number][] {
  if (Array.isArray(v)) {
    out.push([p, v.length]);
    v.forEach((x, i) => arrayLengths(x, p + '[' + i + ']', out));
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) arrayLengths(x, p + (/^[A-Za-z_$][\w$]*$/.test(k) ? '.' + k : '[' + JSON.stringify(k) + ']'), out);
  return out;
}

export function serverCookiesOf(run: Run): Set<string> {
  const out = new Set<string>();
  for (const e of run.events) if (e.kind === 'cookies.snapshot' && Array.isArray(e.cookies)) for (const c of e.cookies as any[]) if (c.httpOnly) out.add(String(c.name));
  return out;
}

export function ctxFor(index: RunIndex, t: number, actor?: string): EvalCtx {
  return {
    serverCookies: index.serverCookies,
    inputs: index.run.inputs,
    lookup: (ref) => (ref.kind === 'input' ? undefined : index.lookup(ref, t, actor)),
    t,
    baseUrl: (o) => o,
  };
}

// ---------------------------------------------------------------- field settlement

/** a constant value that looks like an opaque token (ids, keys, hashes) — then a traced source is preferred over freezing it */
const CONST_PREFER_DYNAMIC = (v: string) => v.length >= 8 && /\d/.test(v) && /[A-Za-z]/.test(v) && !/\s/.test(v) && !/^[a-z]+\/[a-z0-9.+-]+/i.test(v);

/** Operator decisions (decisions.json): choose ONE of the explanations/conditions the engine already verified.
 *  A decision can never introduce an unverified answer; if it no longer matches a verified one it is reported. */
export interface Decisions {
  fields?: Record<string, string>; // "<flow>|<step>|<field>" -> exprStr of a verified explanation
  branches?: Record<string, string>; // "<flow>|<step>" -> predStr of a fitting condition
}
let DECISIONS: Decisions = {};
export const setDecisions = (d: Decisions) => (DECISIONS = d ?? {});

/** When no single explanation fits every run: the value may come from different earlier steps depending on the
 *  path the run took (e.g. the redirect of whichever step ran). Try first(A | B): A explains every run where A has a
 *  value, B explains all the others; each side must cover >= 2 grid rows. */
function pathDependent(heuristics: Heuristic[], fc: FieldContext): { c: Candidate; h: string; rank: number } | undefined {
  if (process.env.T2A_NO_PATHDEP) return undefined;
  const leads: number[] = [];
  for (let i = 0, seen = new Set<string>(); i < fc.obs.length && leads.length < 8; i++) {
    const key = fc.obs[i].sources.map((x) => refStr(x.ref).replace(/#\d+:/, ':')).filter((k) => k.startsWith('resp:')).slice(0, 40).join() + '|' + fc.obs[i].value;
    if (!seen.has(key)) seen.add(key), leads.push(i);
  }
  const cands: { c: Candidate; h: string }[] = [];
  const keys = new Set<string>();
  for (const h of heuristics) {
    if (h.kind !== 'explainer' || !h.propose || h.id === 'core.explain.constant') continue;
    for (const k of leads) {
      let got: Candidate[] = [];
      try {
        got = h.propose({ ...fc, obs: [fc.obs[k], ...fc.obs.filter((_, i) => i !== k)] });
      } catch {}
      for (const c of got) {
        const key = JSON.stringify(c.expr);
        if (c.expr.op !== 'const' && c.class !== 'derived' && !keys.has(key) && cands.length < 60) keys.add(key), cands.push({ c, h: h.id });
      }
    }
  }
  cands.push({ c: { expr: { op: 'const', value: '' }, class: 'constant', note: 'empty when the source step did not run' }, h: 'core.explain.constant' });
  // evaluate every candidate on every run ONCE, then pair them cheaply
  const ev = cands.map((c) => fc.obs.map((o) => {
    const r = evaluate(c.c.expr, o.ctx);
    return { has: r.kind !== 'missing', ok: matches(r, o.value) };
  }));
  const rowsOf = (idx: number[]) => new Set(idx.map((i) => fc.obs[i].run.rowId)).size;
  for (let a = 0; a < cands.length; a++) {
    const aIdx = fc.obs.map((_, i) => i).filter((i) => ev[a][i].has);
    const rest = fc.obs.map((_, i) => i).filter((i) => !ev[a][i].has);
    if (!aIdx.length || !rest.length || !aIdx.every((i) => ev[a][i].ok) || rowsOf(aIdx) < 2 || rowsOf(rest) < 2) continue;
    for (let b = 0; b < cands.length; b++) {
      if (a === b || !rest.every((i) => ev[b][i].ok)) continue;
      return { c: { expr: { op: 'first', args: [cands[a].c.expr, cands[b].c.expr] }, class: cands[a].c.class === cands[b].c.class ? cands[a].c.class : 'correlated', note: 'source depends on the path taken' }, h: cands[a].h, rank: 1e6 };
    }
  }
  return undefined;
}

export function settleField(heuristics: Heuristic[], fc: FieldContext, opts: { preferDynamic?: boolean; preferResponse?: boolean; unusable?: (r: SourceRef) => boolean } = {}): FieldSettlement {
  const values = fc.obs.map((o) => o.value);
  const distinct = new Set(values).size;
  const base: FieldSettlement = { field: fc.field, status: 'flagged', runs: fc.obs.length, distinct, samples: [...new Set(values)].slice(0, 4) };
  if (fc.obs.length < 2) return { ...base, reason: 'observed in only one run — not enough evidence' };
  const verified: { c: Candidate; h: string; rank: number }[] = [];
  let rank = 0;
  const leadIdx: number[] = [];
  for (let i = 0, seenV = new Set<string>(); i < fc.obs.length && leadIdx.length < 3; i++) if (!seenV.has(fc.obs[i].value)) seenV.add(fc.obs[i].value), leadIdx.push(i);
  for (const h of heuristics) {
    if (h.kind !== 'explainer' || !h.propose) continue;
    // proposers look mostly at obs[0]; an uninformative first run (e.g. input already upper-case) must not hide a
    // transform, so proposals are also requested with each of the first few DISTINCT values in front
    let cands: Candidate[] = [];
    const seenC = new Set<string>();
    for (const k of leadIdx) {
      let got: Candidate[] = [];
      try {
        got = h.propose(k === 0 ? fc : { ...fc, obs: [fc.obs[k], ...fc.obs.filter((_, i) => i !== k)] });
      } catch (e) {
        got = [];
      }
      for (const c of got) {
        const key = JSON.stringify(c.expr);
        if (!seenC.has(key)) seenC.add(key), cands.push(c);
      }
    }
    for (const c of cands) {
      rank++;
      if (fc.obs.every((o) => matches(evaluate(c.expr, o.ctx), o.value))) verified.push({ c, h: h.id, rank });
    }
  }
  if (verified.length === 0) {
    const alt = pathDependent(heuristics, fc);
    if (alt) verified.push(alt);
  }
  if (verified.length === 0) return { ...base, reason: 'no heuristic explains it (unexplained)' };
  const decided = DECISIONS.fields?.[`${fc.flowId}|${fc.stepId}|${fc.field}`];
  if (decided !== undefined) {
    const d = verified.find((x) => exprStr(x.c.expr) === decided);
    if (!d) return { ...base, reason: `operator decision "${decided}" no longer matches any verified explanation — review decisions.json (verified now: ${[...new Set(verified.map((x) => exprStr(x.c.expr)))].slice(0, 4).join(' | ')})` };
    return { ...base, status: 'settled', explanation: { expr: d.c.expr, heuristic: d.h, class: d.c.class, note: 'operator decision', alternatives: verified.length - 1 } };
  }
  // explanations that need a non-replayed request lose to any usable one
  if (opts.unusable) {
    const bad = (x: { c: Candidate }) => collectRefs(x.c.expr).some(opts.unusable!);
    const good = verified.filter((x) => !bad(x));
    if (!good.length) {
      const r = collectRefs(verified[0].c.expr).find(opts.unusable)!;
      return { ...base, explanation: { expr: verified[0].c.expr, heuristic: verified[0].h, class: verified[0].c.class }, reason: 'depends on non-replayed request ' + ((r as any).step ?? refStr(r)) };
    }
    verified.splice(0, verified.length, ...good);
  }
  const isConst = (x: { c: Candidate }) => x.c.class === 'constant' && x.c.expr.op === 'const';
  let pick: { c: Candidate; h: string; rank: number } | undefined;
  const hasBase = (e: Expr): boolean => e.op === 'baseUrl' || (e.op === 'concat' && e.parts.some(hasBase)) || (e.op === 'fn' && e.args.some(hasBase));
  const fromResponse = (x: { c: Candidate }) => collectRefs(x.c.expr).some((r) => r.kind === 'resp');
  if (opts.preferResponse) pick = verified.find(fromResponse);
  if (pick) {
    /* response-traced explanation preferred (outcomes) */
  } else if (distinct === 1 && verified.some((x) => hasBase(x.c.expr))) {
    pick = verified.find((x) => hasBase(x.c.expr));
  } else if (distinct === 1) {
    const v = values[0];
    const echo = (x: { c: Candidate }) => collectRefs(x.c.expr).some((r) => r.kind === 'req'); // copying an earlier request's value
    const dyn = verified.find((x) => !isConst(x) && !echo(x) && (x.c.class === 'cookie' || x.c.class === 'generated' || x.c.class === 'clock' || ((x.c.class === 'correlated' || x.c.class === 'transformed') && CONST_PREFER_DYNAMIC(v)) || (x.c.class === 'input' && v.length >= 3)));
    pick = (opts.preferDynamic ? verified.find((x) => !isConst(x)) : undefined) ?? dyn ?? verified.find(isConst) ?? verified[0];
  } else {
    const dynamic = verified.filter((x) => !isConst(x));
    if (dynamic.length === 0) return { ...base, reason: 'only constant explanations but values differ (bug)' };
    // robustness: response bodies are stored as resources; headers are occasionally dropped from traces
    const fragile = (x: { c: Candidate }) => collectRefs(x.c.expr).some((r) => r.kind === 'resp' && /^(header\.|location\.|setcookie\.)/.test(r.loc));
    const sameHeuristicBodyFirst = (a: (typeof dynamic)[number], b: (typeof dynamic)[number]) => (a.h === b.h ? Number(fragile(a)) - Number(fragile(b)) : 0);
    dynamic.sort((a, b) => sameHeuristicBodyFirst(a, b) || a.rank - b.rank);
    pick = dynamic[0];
    // low-entropy guard: short values with competing explanations from different sources are coincidence-prone
    const short = values.every((v) => v.length <= 3);
    const competing = new Set(dynamic.map((x) => JSON.stringify(x.c.expr))).size > 1;
    if (short && competing && distinct < 3)
      return { ...base, reason: `low-entropy value with ${dynamic.length} competing explanations (${[...new Set(dynamic.map((x) => exprStr(x.c.expr)))].slice(0, 4).join(' | ')}) — add more varied rows, or choose one in decisions.json` };
  }
  if (!pick) return { ...base, reason: 'no explanation selected' };
  const rows = new Set(fc.obs.map((o) => o.run.rowId)).size;
  if (rows < 2 && (pick.c.class === 'constant' || pick.c.class === 'input'))
    return { ...base, reason: `seen in only one grid row — cannot tell a constant from a row-specific value (best guess ${exprStr(pick.c.expr)})` };
  // a constant seen only alongside ONE value of a secret input (password, OTP seed) may be derived from it —
  // offline we only hold the secret's hash, so the derivation cannot be checked: do not freeze it
  if (isConst(pick) && fc.flowRuns && (/^\d{4,10}$/.test(values[0]) || CONST_PREFER_DYNAMIC(values[0]))) {
    const secretNames = new Set(fc.flowRuns.flatMap((r) => Object.entries(r.inputs).filter(([, v]) => v.secret && v.sha256).map(([k]) => k)));
    for (const n of secretNames) {
      const inObs = new Set(fc.obs.map((o) => o.run.inputs[n]?.sha256));
      const inFlow = new Set(fc.flowRuns.map((r) => r.inputs[n]?.sha256).filter(Boolean));
      if (inObs.size === 1 && !inObs.has(undefined) && inFlow.size >= 2)
        return { ...base, reason: `constant ${JSON.stringify(values[0])} was only observed with one value of secret input "${n}" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other ${n} values` };
    }
  }
  if (pick.c.class === 'derived') {
    // client-state explanations lose to any verified explanation that replay can actually produce
    const alt = verified.find((x) => x.c.class !== 'derived' && !isConst(x));
    if (alt) pick = alt;
  }
  // positional pick ("first element of a list") is order-dependent: prefer a verified non-positional explanation;
  // otherwise keep it but mark it for review when the list had several records in some run
  const positional = (x: { c: Candidate }) =>
    collectRefs(x.c.expr).some((r) => {
      if (r.kind !== 'resp') return false;
      const m = /^(body\$.*?)\[(\d+)\]/.exec(r.loc);
      if (!m) return false;
      return fc.obs.some((o) => Number(o.ctx.lookup({ kind: 'resp', step: r.step, loc: 'len:' + m[1] }) ?? '0') >= 2);
    });
  let positionalNote: string | undefined;
  if (positional(pick)) {
    const alt = verified.find((x) => !positional(x) && !isConst(x) && x.c.class !== 'derived');
    if (alt) pick = alt;
    else positionalNote = 'positional pick from a list with several records — order-dependent; review (add rows where the order differs, or a keyed lookup)';
  }
  const alternatives = verified.filter((x) => x !== pick && JSON.stringify(x.c.expr) !== JSON.stringify(pick!.c.expr) && !isConst(x)).length;
  const explanation: Explanation = { expr: pick.c.expr, heuristic: pick.h, class: pick.c.class, note: positionalNote ?? pick.c.note, alternatives };
  if (pick.c.class === 'derived') return { ...base, explanation, reason: 'explained only by client-side state (' + exprStr(pick.c.expr) + '); not reproducible in API replay' };
  return { ...base, status: 'settled', explanation };
}

// ---------------------------------------------------------------- main

export function settle(allRuns: Run[], lib: Library, opts: SettleOptions = {}): SettleResult {
  const residue: ResidueItem[] = [];
  const runs = allRuns.filter((r) => {
    if (r.status === 'passed' || opts.includeFailed) return true;
    residue.push({ id: 'run|' + r.runId, kind: 'run', flowId: r.flowId, reason: `run ${r.runId} has status ${r.status}; excluded` });
    return false;
  });
  const instances = new Map<string, Instance[]>();
  const index = new Map<string, RunIndex>();
  for (const r of runs) {
    let c = opts.cache?.get(r.runId);
    if (!c) {
      const inst = align(r, lib, opts);
      c = { inst, idx: new RunIndex(r, inst) };
      opts.cache?.set(r.runId, c);
    }
    instances.set(r.runId, c.inst);
    index.set(r.runId, c.idx);
  }
  const byFlow = new Map<string, Run[]>();
  for (const r of runs) (byFlow.get(r.flowId) ?? byFlow.set(r.flowId, []).get(r.flowId)!).push(r);
  const flows: FlowModel[] = [];
  for (const [flowId, fr] of [...byFlow.entries()].sort()) flows.push(settleFlow(flowId, fr, lib, instances, index, residue));
  return {
    model: { schema: 't2a.model/1', createdFrom: runs.map((r) => r.dir), heuristicsVersion: lib.version, flows },
    residue,
    runs,
    index,
    instances,
  };
}

/** grid columns the test only ASSERTS with (expected values): their value equals a cap.outcome 'expected' in some
 *  run and the test never enters them in the UI (or the column is named expected*). A condition on such a column
 *  describes the test's prediction, not what the app decides. */
const finder = (idx: RunIndex, t: number): ObsView['find'] => ({
  exact: (v) => idx.findExact(v, t).filter(noStatus),
  viaFn: (fn, v) => idx.findViaFn(fn, v, t, 2048).filter(noStatus),
});

/** HTTP status is indexed for CONDITIONS only; explainers never see it as a value source */
const noStatus = (x: SourceVal) => !(x.ref.kind === 'resp' && x.ref.loc === 'status');

export function assertionInputs(runs: Run[]): Set<string> {
  const out = new Set<string>();
  const entered = new Set<string>();
  for (const r of runs) for (const e of r.events) if (/^input\.(fill|select|choose)$/.test(e.kind) && typeof e.name === 'string') entered.add(e.name);
  for (const r of runs) {
    const expected = new Set(r.events.filter((e) => e.kind === 'outcome' && typeof e.expected === 'string' && e.expected !== '').map((e) => String(e.expected)));
    for (const [k, iv] of Object.entries(r.inputs)) {
      if (entered.has(k)) continue;
      if (/^expected/i.test(k) || (!iv.secret && iv.value != null && String(iv.value) !== '' && expected.has(String(iv.value)))) out.add(k);
    }
  }
  return out;
}

/** true when every occurrence of the step is a top-level document load (page navigation), not an API call */
function instancesAreDocs(stepId: string, runs: Run[], instances: Map<string, Instance[]>): boolean {
  const reqs = runs.flatMap((r) => instances.get(r.runId)!.filter((i) => i.stepId === stepId).map((i) => i.attempts[0]));
  return reqs.length > 0 && reqs.every((q) => q.resourceType === 'document');
}

function settleFlow(flowId: string, runs: Run[], lib: Library, instances: Map<string, Instance[]>, index: Map<string, RunIndex>, residue: ResidueItem[]): FlowModel {
  const warnings: string[] = [];
  // union of replayable steps, ordered by mean relative position
  const pos = new Map<string, number[]>();
  const excluded = new Map<string, { origin: string; reason: string; count: number; flag: boolean }>();
  for (const r of runs) {
    const inst = instances.get(r.runId)!;
    const steps = inst.filter((i) => i.role !== 'source');
    steps.forEach((i, k) => (pos.get(i.stepId) ?? pos.set(i.stepId, []).get(i.stepId)!).push(k / Math.max(1, steps.length)));
    for (const i of inst.filter((x) => x.role === 'source')) {
      const e = excluded.get(i.stepId) ?? { origin: i.attempts[0].origin, reason: i.reason ?? '', count: 0, flag: !!i.flag };
      e.count++;
      excluded.set(i.stepId, e);
    }
  }
  // order: A precedes B if A came first in EVERY run where both occur (so a conditional step can never be
  // scheduled before a step it reads from); ties and unordered pairs fall back to mean relative position
  const mean = new Map([...pos.entries()].map(([id, p]) => [id, p.reduce((a, b) => a + b, 0) / p.length]));
  const before = new Map<string, Set<string>>(); // id -> ids that must come before it
  const ids = [...pos.keys()];
  const posIn = runs.map((r) => {
    const m = new Map<string, number>();
    instances.get(r.runId)!.filter((i) => i.role !== 'source').forEach((i, k) => m.has(i.stepId) || m.set(i.stepId, k));
    return m;
  });
  for (const a of ids)
    for (const b of ids) {
      if (a === b) continue;
      let both = 0, aFirst = 0;
      for (const m of posIn) if (m.has(a) && m.has(b)) both++, (aFirst += m.get(a)! < m.get(b)! ? 1 : 0);
      if (both > 0 && aFirst === both) (before.get(b) ?? before.set(b, new Set()).get(b)!).add(a);
    }
  const order: { id: string }[] = [];
  const placed = new Set<string>();
  while (order.length < ids.length) {
    const ready = ids.filter((id) => !placed.has(id) && [...(before.get(id) ?? [])].every((x) => placed.has(x)));
    const pick = (ready.length ? ready : ids.filter((id) => !placed.has(id))).sort((a, b) => mean.get(a)! - mean.get(b)! || a.localeCompare(b))[0];
    if (!ready.length) warnings.push(`step order is inconsistent across runs around ${pick}`);
    order.push({ id: pick });
    placed.add(pick);
  }
  const unusable = (r: SourceRef) => (r.kind === 'resp' || r.kind === 'req') && excluded.has(r.step) && !/static asset/.test(excluded.get(r.step)!.reason);
  const steps: StepModel[] = [];
  for (const { id } of order) steps.push(settleStep(flowId, id, runs, lib, instances, index, residue, steps, unusable));
  // dependencies on non-replayed requests
  for (const s of steps)
    for (const f of s.fields) {
      if (f.status !== 'settled' || !f.explanation) continue;
      const refs = collectRefs(f.explanation.expr);
      const bad = refs.find((r) => (r.kind === 'resp' || r.kind === 'req') && excluded.has(r.step) && !/static asset/.test(excluded.get(r.step)!.reason));
      if (bad) {
        f.status = 'flagged';
        f.reason = `depends on non-replayed request ${(bad as any).step} (${excluded.get((bad as any).step)!.reason})`;
        residue.push({ id: `${flowId}|${s.id}|${f.field}`, kind: 'external', flowId, stepId: s.id, field: f.field, reason: f.reason, runs: f.runs, samples: f.samples });
      }
    }
  for (const [id, e] of excluded) if (e.flag) residue.push({ id: `${flowId}|${id}|*`, kind: 'external', flowId, stepId: id, reason: e.reason, runs: e.count });
  const outcomes = settleOutcomes(flowId, runs, lib, index, residue, unusable);
  // how much of this flow is server-side at all?
  const apiSteps = steps.filter((s) => !s.excludedReason && !instancesAreDocs(s.id, runs, instances));
  const storageWrites = runs.some((r) => r.events.some((e) => e.kind === 'storage.set'));
  if (!apiSteps.length)
    warnings.push(`no first-party API calls: this flow only loads pages${storageWrites ? ' and keeps its state in the browser (storage writes captured)' : ''}. An API/load test can only exercise page delivery; the business logic runs client-side.`);
  else if (outcomes.length && outcomes.every((o) => o.status !== 'settled'))
    warnings.push(`none of the ${outcomes.length} UI outcome(s) could be traced to a response${storageWrites ? ' (the app keeps client-side state)' : ''}: an API test of this flow can check statuses but not business results.`);
  return {
    flowId,
    runs: runs.map((r) => r.runId),
    rows: [...new Set(runs.map((r) => r.rowId))].sort(),
    steps,
    excluded: [...excluded.entries()].map(([step, e]) => ({ step, origin: e.origin, reason: e.reason, count: e.count })),
    outcomes,
    warnings,
  };
}

export function collectRefs(e: Expr, out: SourceRef[] = []): SourceRef[] {
  if (e.op === 'ref') out.push(e.ref);
  if (e.op === 'fn') e.args.forEach((a) => collectRefs(a, out));
  if (e.op === 'concat') e.parts.forEach((a) => collectRefs(a, out));
  if (e.op === 'first') e.args.forEach((a) => collectRefs(a, out));
  return out;
}

function settleStep(flowId: string, stepId: string, runs: Run[], lib: Library, instances: Map<string, Instance[]>, index: Map<string, RunIndex>, residue: ResidueItem[], prior: StepModel[], unusable: (r: SourceRef) => boolean): StepModel {
  const present: { run: Run; inst: Instance }[] = [];
  for (const r of runs) {
    const i = instances.get(r.runId)!.find((x) => x.stepId === stepId);
    if (i) present.push({ run: r, inst: i });
  }
  const first = present[0].inst.attempts[0];
  const ct = first.reqHeaders.find(([k]) => k === 'content-type')?.[1] ?? '';
  const step: StepModel = {
    id: stepId,
    actor: first.actor,
    method: first.method,
    origin: first.origin,
    pathTemplate: present[0].inst.key.replace(/^\[[^\]]+\] /, '').slice(first.method.length + 1),
    presentIn: present.length,
    of: runs.length,
    bodyKind: bodyKind(first.reqBody, ct),
    fields: [],
    responseStatus: [...new Set(present.map((p) => p.inst.attempts[p.inst.attempts.length - 1].status))].sort(),
  };
  if (present.some((p) => p.inst.role === 'setup')) step.excludedReason = 'made by the test itself (APIRequestContext) — setup/teardown, not UI traffic';
  // fields
  const fieldNames = new Set<string>();
  const perRun = present.map((p) => {
    const req = p.inst.attempts[0];
    const fields = requestFields(req);
    fields.forEach((f) => fieldNames.add(f.field));
    return { ...p, req, fields: new Map(fields.map((f) => [f.field, f])) };
  });
  // body shape
  const shapeOf = (p: (typeof perRun)[number]) => [...p.fields.keys()].filter((k) => k.startsWith('body') || k.startsWith('form.') || k.startsWith('part.')).sort().join(',');
  const shapes = new Set(perRun.map(shapeOf));
  step.bodyTemplate = bodyTemplate(first);
  if (shapes.size > 1) {
    // one template per shape; WHICH shape is sent is learned like a branch condition (over all runs of this step)
    const presentRuns = present.map((p) => p.run);
    const probe: ResidueItem[] = [];
    step.variants = [...shapes].map((shape, k) => {
      const mine = perRun.filter((p) => shapeOf(p) === shape);
      const cond = settleBranch(flowId, `${stepId}<shape ${k + 1}>`, presentRuns, mine.map((p) => p.run.runId), lib, instances, index, probe, prior, stepId);
      return { shape, bodyTemplate: bodyTemplate(mine[0].req), runs: mine.length, when: cond!.status === 'settled' ? { status: 'settled' as const, predicate: (cond as any).predicate } : { status: 'flagged' as const, reason: (cond as any).reason } };
    });
    const unsettled = step.variants.filter((v) => v.when.status !== 'settled');
    if (unsettled.length)
      residue.push({
        id: `${flowId}|${stepId}|<shape>`,
        kind: 'shape',
        flowId,
        stepId,
        reason: `request body structure differs across runs (${shapes.size} shapes); no condition found for ${unsettled.length} of them: ${(unsettled[0].when as any).reason}`,
      });
  }
  const explainers = lib.heuristics;
  for (const field of [...fieldNames].sort(fieldOrder)) {
    const obs: ObsView[] = [];
    for (const p of perRun) {
      const f = p.fields.get(field);
      if (!f) continue;
      const idx = index.get(p.run.runId)!;
      obs.push({ run: p.run, req: p.req, value: f.value, jsonType: f.jsonType, sources: idx.sourcesBefore(p.req.t).filter(noStatus), ctx: ctxFor(idx, p.req.t, p.req.actor), find: finder(idx, p.req.t) });
    }
    const fc: FieldContext = {
      flowId,
      stepId,
      field,
      obs,
      flowRuns: runs,
      siblings: (run) => {
        const p = perRun.find((x) => x.run.runId === run.runId);
        return p ? Object.fromEntries([...p.fields.values()].map((f) => [f.field, f.value])) : {};
      },
    };
    const s = settleField(explainers, fc, { unusable });
    if (s.status === 'flagged' && /unexplained/.test(s.reason ?? '')) s.reason = diagnoseUnexplained(obs, s.reason!);
    if (obs.length < present.length && s.status === 'settled') s.explanation!.note = ((s.explanation!.note ?? '') + ' optional: present in ' + obs.length + '/' + present.length + ' runs').trim();
    step.fields.push(s);
    if (s.status === 'settled' && /^(positional pick|review:)/.test(s.explanation?.note ?? '') && !step.excludedReason)
      residue.push({ id: `${flowId}|${stepId}|${field}`, kind: 'review', flowId, stepId, field, reason: `settled as ${exprStr(s.explanation!.expr)} but ${s.explanation!.note}`, runs: s.runs, samples: s.samples });
    if (s.status === 'flagged' && !step.excludedReason) residue.push({ id: `${flowId}|${stepId}|${field}`, kind: /^depends on non-replayed/.test(s.reason ?? '') ? 'external' : 'field', flowId, stepId, field, reason: s.reason!, runs: s.runs, samples: s.samples });
  }
  // branch condition
  if (present.length === runs.length) step.condition = { status: 'always' };
  else step.condition = settleBranch(flowId, stepId, runs, present.map((p) => p.run.runId), lib, instances, index, residue, prior);
  // polling
  const pollRuns = present.filter((p) => p.inst.attempts.length > 1);
  if (pollRuns.length) step.poll = settlePoll(flowId, stepId, present, lib, residue);
  return step;
}

/** turn a bare "unexplained" into the likely category: value only in traffic that is not replayed (decision), or
 *  response bodies the trace did not record (evidence gap) */
function diagnoseUnexplained(obs: ObsView[], reason: string): string {
  let inOther = 0, lost = 0;
  const where = new Set<string>();
  for (const o of obs) {
    const earlier = o.run.requests.filter((q) => q.t < o.req.t);
    const hit = earlier.find((q) => (q.respBody?.text ?? '').includes(o.value) || q.respHeaders.some(([, v]) => v.includes(o.value)) || q.url.includes(o.value));
    if (o.value.length >= 4 && hit && !o.sources.some((x) => x.value.includes(o.value))) {
      inOther++;
      where.add(hit.method + ' ' + hit.origin + hit.path.replace(/\/[^/]*\d[^/]*/g, '/{}'));
    }
    if (earlier.some((q) => (q.respBody == null || q.respBody.text == null) && q.status >= 200 && q.status < 300 && q.status !== 204 && q.resourceType !== 'image' && !/\.(css|js|png|svg|woff2?|ico)$/.test(q.path))) lost++;
  }
  if (inOther) return `value is only found in traffic that is not replayed or not modelled (${[...where].slice(0, 2).join(', ')}) in ${inOther}/${obs.length} runs — decision: allow that origin/step (--allow-origin) or accept it as flagged`;
  if (lost) return `${reason} — note: in ${lost}/${obs.length} runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies)`;
  return reason;
}

const fieldOrder = (a: string, b: string) => fieldRank(a) - fieldRank(b) || a.localeCompare(b, 'en', { numeric: true });
const fieldRank = (f: string) => (f.startsWith('path[') ? 0 : f.startsWith('query.') ? 1 : f.startsWith('header.') ? 2 : f.startsWith('cookie.') ? 3 : 4);

function bodyTemplate(req: Req): unknown {
  const ct = req.reqHeaders.find(([k]) => k === 'content-type')?.[1] ?? '';
  const kind = bodyKind(req.reqBody, ct);
  if (kind === 'json') {
    const j = tryJson(req.reqBody!.text);
    if (!j.ok) return undefined;
    const walk = (v: unknown, p: string): unknown => {
      if (Array.isArray(v)) return v.length ? v.map((x, i) => walk(x, p + '[' + i + ']')) : [];
      if (v && typeof v === 'object') {
        const ks = Object.keys(v);
        if (!ks.length) return {};
        return Object.fromEntries(ks.map((k) => [k, walk((v as any)[k], p + (/^[A-Za-z_$][\w$]*$/.test(k) ? '.' + k : '[' + JSON.stringify(k) + ']'))]));
      }
      return { $t2a: 'body' + p, type: v === null ? 'null' : typeof v };
    };
    return walk(j.v, '$');
  }
  if (kind === 'form') {
    const counts: Record<string, number> = {};
    return [...new URLSearchParams(req.reqBody!.text!)].map(([k]) => {
      const n = (counts[k] = (counts[k] ?? -1) + 1);
      return [k, 'form.' + k + (n ? '[' + n + ']' : '')];
    });
  }
  if (kind === 'multipart') return { multipart: true, boundaryFrom: ct };
  if (kind === 'text' || kind === 'other') return { $t2a: 'body', type: 'text' };
  return undefined;
}

// ---------------------------------------------------------------- branches

export function evalPredicate(p: Predicate, ctx: EvalCtx): boolean | undefined {
  const val = (e: Expr) => {
    if (e.op === 'ref' && e.ref.kind === 'resp' && e.ref.loc.startsWith('len:')) {
      const v = ctx.lookup({ ...e.ref, loc: e.ref.loc });
      return v === undefined ? '0' : v; // missing array => length 0
    }
    const r = evaluate(e, ctx);
    return r.kind === 'value' ? r.v : undefined;
  };
  switch (p.op) {
    case 'eq': {
      const v = val(p.left) ?? p.missingAs;
      if (v === undefined || (p.domain && !p.domain.includes(v))) return undefined;
      return v === p.value;
    }
    case 'in': {
      const v = val(p.left) ?? p.missingAs;
      if (v === undefined || (p.domain && !p.domain.includes(v))) return undefined;
      return p.values.includes(v);
    }
    case 'lenEq': {
      const v = val(p.left);
      return v === undefined ? undefined : Number(v) === p.value;
    }
    case 'not': {
      const v = evalPredicate(p.p, ctx);
      return v === undefined ? undefined : !v;
    }
    case 'changed':
      return undefined;
    case 'agree': {
      const vs = p.ps.map((x) => evalPredicate(x, ctx));
      if (vs.some((v) => v === undefined)) return undefined;
      return vs.every((v) => v === vs[0]) ? vs[0] : undefined;
    }
  }
}

function settleBranch(flowId: string, stepId: string, runs: Run[], presentRunIds: string[], lib: Library, instances: Map<string, Instance[]>, index: Map<string, RunIndex>, residue: ResidueItem[], prior: StepModel[], timeStep?: string): StepModel['condition'] {
  const presentSet = new Set(presentRunIds);
  const assertOnly = assertionInputs(runs);
  const always = prior.filter((s) => s.condition?.status === 'always').map((s) => s.id);
  const conditional = prior.filter((s) => s.condition && s.condition.status !== 'always' && !s.excludedReason);
  const bc = {
    flowId,
    stepId,
    runs: runs.map((run) => {
      const idx = index.get(run.runId)!;
      const t = decisionTime(run, timeStep ?? stepId, instances.get(run.runId)!, prior);
      const features: Record<string, string> = {};
      for (const [k, iv] of Object.entries(run.inputs)) if (!iv.secret && !assertOnly.has(k) && !/^(id|dataid|rowid|row)$/i.test(k) && iv.value !== undefined) features['input:' + k] = String(iv.value);
      // responses of CONDITIONAL earlier steps count too; "step did not run" is the explicit value ∅
      for (const st of conditional) features['resp:' + st.id + '|status'] = '∅';
      for (const s of idx.sourcesBefore(t))
        if (s.ref.kind === 'resp' && conditional.some((c) => c.id === (s.ref as any).step) && s.ref.loc === 'status') features['resp:' + s.ref.step + '|status'] = s.value;
      for (const s of idx.sourcesBefore(t))
        if (s.ref.kind === 'resp' && always.includes(s.ref.step) && s.value.length <= 64) features[(s.ref.loc.startsWith('len:') ? 'len:' + s.ref.step + '|' + s.ref.loc.slice(4) : 'resp:' + s.ref.step + '|' + s.ref.loc)] = s.value;
      return { run, present: presentSet.has(run.runId), features, t };
    }),
  };
  const yesRows = new Set(bc.runs.filter((r) => r.present).map((r) => r.run.rowId));
  const noRows = new Set(bc.runs.filter((r) => !r.present).map((r) => r.run.rowId));
  const flag = (reason0: string) => {
    const reason = timeStep ? reason0.replace(/conditional step|this step|step is present/g, (m) => (m === 'step is present' ? 'body shape is used' : 'body shape')) : reason0;
    residue.push({ id: `${flowId}|${stepId}|<branch>`, kind: 'branch', flowId, stepId, reason, runs: presentRunIds.length });
    return { status: 'flagged' as const, reason };
  };
  if ([...yesRows].some((r) => noRows.has(r))) return flag(`step is present in some repeats of the same row and absent in others (rows ${[...yesRows].filter((r) => noRows.has(r)).join(', ')}) — non-deterministic or state-dependent`);
  if (yesRows.size < 2 || noRows.size < 2) return flag(`conditional step seen in ${yesRows.size} row(s), absent in ${noRows.size} row(s) — need ≥2 rows on each side to infer the condition`);
  // precedence: the first branch heuristic (registry order) that yields exactly ONE verified predicate wins;
  // a heuristic yielding several is ambiguous and defers to the next; if none wins, report all candidates.
  let proposals: { predicate: Predicate; heuristic: string; note?: string }[] = [];
  const all: typeof proposals = [];
  for (const h of lib.heuristics) {
    if (h.kind !== 'branch' || !h.proposePredicate) continue;
    const mine: typeof proposals = [];
    for (const p of h.proposePredicate(bc)) {
      const ok = bc.runs.every((r) => evalPredicate(p.predicate, ctxFor(index.get(r.run.runId)!, r.t)) === r.present);
      if (ok) mine.push({ ...p, heuristic: h.id });
    }
    if (mine.length === 1) {
      proposals = mine;
      break;
    }
    all.push(...mine);
  }
  if (!proposals.length) proposals = all;
  if (proposals.length === 0) return flag('no single feature explains when this step happens');
  const decidedB = DECISIONS.branches?.[`${flowId}|${stepId}`];
  if (decidedB !== undefined) {
    const d = proposals.find((p) => predStr(p.predicate) === decidedB);
    if (!d) return flag(`operator decision "${decidedB}" no longer fits the runs — review decisions.json`);
    proposals = [{ ...d, note: 'operator decision' }];
  }
  // several conditions that are all "an earlier step returned status X" describe one causal chain: require them to
  // agree (if they ever disagree at replay time the condition is unknown, never guessed)
  const statusPred = (p: Predicate) => (p.op === 'eq' || p.op === 'in') && p.left.op === 'ref' && p.left.ref.kind === 'resp' && p.left.ref.loc === 'status';
  if (proposals.length > 1 && proposals.length <= 4 && proposals.every((p) => statusPred(p.predicate)))
    proposals = [{ predicate: { op: 'agree', ps: proposals.map((p) => p.predicate) }, heuristic: proposals[0].heuristic, note: 'chained status conditions' }];
  if (proposals.length > 1) {
    const ds = proposals.slice(0, 4).map((p) => predStr(p.predicate)).join(' | ');
    return flag(`${proposals.length} different conditions fit equally (${ds}${proposals.length > 4 ? ' | …' : ''}) — add grid rows that separate them, or choose one in decisions.json`);
  }
  return { status: 'settled', predicate: proposals[0].predicate, heuristic: proposals[0].heuristic };
}

function decisionTime(run: Run, stepId: string, inst: Instance[], prior: StepModel[]): number {
  const me = inst.find((i) => i.stepId === stepId);
  if (me) return me.attempts[0].t;
  // absent: decision happens where the next later step (not in prior) starts, else end of run
  const priorIds = new Set(prior.map((s) => s.id));
  const lastPrior = [...inst].reverse().find((i) => priorIds.has(i.stepId) && i.role !== 'source');
  const after = inst.find((i) => i.role !== 'source' && !priorIds.has(i.stepId) && (!lastPrior || i.order > lastPrior.order));
  if (after) return after.attempts[0].t;
  const lastReq = run.requests[run.requests.length - 1];
  return lastReq ? lastReq.t + lastReq.dur + 1 : Infinity;
}

export function predStr(p: Predicate): string {
  switch (p.op) {
    case 'eq':
      return exprStr(p.left) + ' == ' + JSON.stringify(p.value);
    case 'in':
      return exprStr(p.left) + ' in ' + JSON.stringify(p.values);
    case 'lenEq':
      return exprStr(p.left) + ' == ' + p.value;
    case 'not':
      return '!(' + predStr(p.p) + ')';
    case 'changed':
      return exprStr(p.left) + ' changed';
    case 'agree':
      return 'agree(' + p.ps.map(predStr).join(' ; ') + ')';
  }
}

// ---------------------------------------------------------------- polls

function settlePoll(flowId: string, stepId: string, present: { run: Run; inst: Instance }[], lib: Library, residue: ResidueItem[]): StepModel['poll'] {
  const counts = present.map((p) => p.inst.attempts.length);
  const minCount = Math.min(...counts);
  const maxCount = Math.max(...counts);
  const pc = { flowId, stepId, runs: present.map((p) => ({ run: p.run, attempts: p.inst.attempts.map((a) => Object.fromEntries(responseValues(a))) })) };
  for (const h of lib.heuristics) {
    if (h.kind !== 'poll' || !h.proposePoll) continue;
    const ps = h.proposePoll(pc);
    if (ps.length) return { minCount, maxCount, until: ps[0].until, heuristic: h.id };
  }
  if (minCount === maxCount) return { minCount, maxCount, heuristic: 'fixed-repeat' };
  residue.push({ id: `${flowId}|${stepId}|<poll>`, kind: 'poll', flowId, stepId, reason: `repeated ${minCount}–${maxCount} times; no response field marks the final attempt` });
  return { minCount, maxCount, heuristic: 'unsettled' };
}

// ---------------------------------------------------------------- outcomes

function settleOutcomes(flowId: string, runs: Run[], lib: Library, index: Map<string, RunIndex>, residue: ResidueItem[], unusable: (r: SourceRef) => boolean): FlowModel['outcomes'] {
  const names = new Set<string>();
  for (const r of runs) for (const e of r.events) if (e.kind === 'outcome') names.add(String(e.name));
  const out: FlowModel['outcomes'] = [];
  for (const name of [...names].sort()) {
    const obs: ObsView[] = [];
    for (const r of runs) {
      const e = r.events.find((x) => x.kind === 'outcome' && x.name === name);
      if (!e) continue;
      const idx = index.get(r.runId)!;
      const lastReq = [...r.requests].reverse().find((q) => q.t + q.dur <= e.t) ?? r.requests[0];
      obs.push({ run: r, req: lastReq, value: String(e.actual), jsonType: 'string', sources: idx.sourcesBefore(e.t).filter(noStatus), ctx: ctxFor(idx, e.t) });
    }
    const fc: FieldContext = { flowId, stepId: '<outcome>', field: 'outcome.' + name, obs, siblings: () => ({}) };
    // outcomes must be traced to traffic or inputs; a constant text is only a UI label unless traffic explains it
    const s = settleField(lib.heuristics, fc, { preferDynamic: true, preferResponse: true, unusable });
    // an outcome that only equals the test's own input (e.g. an "expected..." grid column) proves nothing about the app
    // an outcome must be traced to something the APP returned: only-input (the test's own expected value) or
    // only-request (what we sent ourselves) explanations are circular
    const onlyInput = s.status === 'settled' && !collectRefs(s.explanation!.expr).some((r) => r.kind === 'resp') && s.explanation!.class !== 'constant';
    const clientState = runs.some((r) => r.events.some((e) => e.kind === 'storage.set' || e.kind === 'storage.snapshot'));
    if (onlyInput) {
      const reason = `matches only the test's own input or request (${exprStr(s.explanation!.expr)}) — not traced to any response${clientState ? '; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server' : ''}`;
      out.push({ name, status: 'flagged', reason });
      residue.push({ id: `${flowId}|<outcome>|${name}`, kind: 'outcome', flowId, field: 'outcome.' + name, reason, runs: obs.length, samples: s.samples });
      continue;
    }
    if (s.status === 'settled' && s.explanation!.class !== 'constant') out.push({ name, status: 'settled', source: s.explanation!.expr, heuristic: s.explanation!.heuristic });
    else {
      const reason =
        (s.status === 'settled' ? `constant UI text ${JSON.stringify(s.samples[0])} — not traced to any response (a fixed label: assert it in the UI test, or trace it by capturing the response that carries it)` : s.reason!) +
        (clientState ? ' · the app keeps client-side state (storage writes captured): this result may be computed in the browser only' : '');
      out.push({ name, status: 'flagged', reason });
      residue.push({ id: `${flowId}|<outcome>|${name}`, kind: 'outcome', flowId, field: 'outcome.' + name, reason, runs: obs.length, samples: s.samples });
    }
  }
  return out;
}
