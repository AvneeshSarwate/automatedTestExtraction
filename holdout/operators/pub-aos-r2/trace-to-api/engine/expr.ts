// The ONE deterministic evaluator. Heuristics may register pure functions / generator kinds / clock formats,
// but every explanation is verified by evaluate() against every observed run.
import crypto from 'node:crypto';
import type { Expr, InputVal, SourceRef, Primitive } from './types.ts';

export type EvalResult =
  | { kind: 'value'; v: string }
  | { kind: 'check'; check: (actual: string) => boolean; describe: string }
  | { kind: 'missing'; why: string };

export interface EvalCtx {
  inputs: Record<string, InputVal>;
  /** latest value of a source ref visible before the request being evaluated */
  lookup: (ref: SourceRef) => string | undefined;
  /** request wall time (offline) or now (live) */
  t: number;
  baseUrl: (origin: string) => string;
  /** cookie names the capture saw as httpOnly (so necessarily server-set, even if a Set-Cookie header was not captured) */
  serverCookies?: Set<string>;
  /** live mode: produce values for gen/clock/secret instead of checks */
  live?: { secret: (name: string) => string | undefined; gen: (kind: string) => string };
}

export interface FnDef {
  name: string;
  arity: number; // number of Expr args
  apply: (args: string[], params: Record<string, Primitive>) => string | undefined;
  description: string;
  heuristic: string; // who registered it
  /** true for learned lookups (dictionaries): no value outside the learned domain means "unknown", not "wrong" */
  partial?: boolean;
}
export interface GenDef {
  kind: string;
  test: (v: string) => boolean;
  make: () => string;
  description: string;
  heuristic: string;
}
export interface ClockDef {
  format: string;
  parse: (v: string) => number | undefined; // -> epoch ms
  make: (ms: number) => string;
  toleranceMs: number;
  heuristic: string;
}

export const FNS = new Map<string, FnDef>();
export const GENS = new Map<string, GenDef>();
export const CLOCKS = new Map<string, ClockDef>();

export function registerFn(f: FnDef) {
  if (FNS.has(f.name) && FNS.get(f.name)!.heuristic !== f.heuristic) throw new Error(`fn ${f.name} already registered by ${FNS.get(f.name)!.heuristic}`);
  FNS.set(f.name, f);
}
export function registerGen(g: GenDef) {
  if (GENS.has(g.kind) && GENS.get(g.kind)!.heuristic !== g.heuristic) throw new Error(`gen ${g.kind} already registered by ${GENS.get(g.kind)!.heuristic}`);
  GENS.set(g.kind, g);
}
/** parametric generators: kind "<prefix>:<arg>" built on demand (e.g. "pattern:{...}") */
export const GEN_FAMILIES = new Map<string, { heuristic: string; build: (arg: string) => GenDef | undefined }>();
export function registerGenFamily(prefix: string, heuristic: string, build: (arg: string) => GenDef | undefined) {
  GEN_FAMILIES.set(prefix, { heuristic, build });
}
export function genOf(kind: string): GenDef | undefined {
  const g = GENS.get(kind);
  if (g) return g;
  const i = kind.indexOf(':');
  const fam = i > 0 ? GEN_FAMILIES.get(kind.slice(0, i)) : undefined;
  return fam?.build(kind.slice(i + 1));
}
export function registerClock(c: ClockDef) {
  if (CLOCKS.has(c.format) && CLOCKS.get(c.format)!.heuristic !== c.heuristic) throw new Error(`clock ${c.format} already registered`);
  CLOCKS.set(c.format, c);
}

export const sha256 = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

export function evaluate(e: Expr, ctx: EvalCtx): EvalResult {
  switch (e.op) {
    case 'const':
      return { kind: 'value', v: e.value };
    case 'baseUrl':
      return { kind: 'value', v: ctx.baseUrl(e.origin) };
    case 'input': {
      const iv = ctx.inputs[e.name];
      if (!iv) return { kind: 'missing', why: 'no input ' + e.name };
      if (iv.secret) {
        if (ctx.live) {
          const s = ctx.live.secret(e.name);
          return s === undefined ? { kind: 'missing', why: 'secret ' + e.name + ' not provided' } : { kind: 'value', v: s };
        }
        const plain = (iv as { plain?: string }).plain; // unsealed from the grid (in memory only), see secrets.ts
        if (plain !== undefined) return { kind: 'value', v: plain };
        const h = iv.sha256!;
        return { kind: 'check', check: (a) => sha256(a) === h, describe: 'secret input ' + e.name };
      }
      return iv.value === undefined || iv.value === null ? { kind: 'value', v: '' } : { kind: 'value', v: String(iv.value) };
    }
    case 'ref': {
      const v = ctx.lookup(e.ref);
      return v === undefined ? { kind: 'missing', why: 'source not available: ' + refStr(e.ref) } : { kind: 'value', v };
    }
    case 'fn': {
      const f = FNS.get(e.fn);
      if (!f) return { kind: 'missing', why: 'unknown fn ' + e.fn };
      const args: string[] = [];
      for (const a of e.args) {
        const r = a.op === 'clock' && CLOCKS.has(a.format) ? { kind: 'value' as const, v: CLOCKS.get(a.format)!.make(ctx.t + (a.offsetMs ?? 0)) } : evaluate(a, ctx);
        if (r.kind !== 'value') return r.kind === 'missing' ? r : { kind: 'missing', why: 'fn over unpredictable value' };
        args.push(r.v);
      }
      const out = f.apply(args, e.params ?? {});
      return out === undefined ? { kind: 'missing', why: (f.partial ? 'unknown: ' : '') + e.fn + ' has no value for ' + JSON.stringify(args[0]?.slice(0, 40)) } : { kind: 'value', v: out };
    }
    case 'concat': {
      // values concatenate; at most ONE part may be a check (e.g. a clock or generated id inside constant text)
      const rs = e.parts.map((p) => evaluate(p, ctx));
      const miss = rs.find((r) => r.kind === 'missing');
      if (miss) return miss;
      const checks = rs.filter((r) => r.kind === 'check');
      if (checks.length > 1) return { kind: 'missing', why: 'concat over several unpredictable values' };
      if (!checks.length) return { kind: 'value', v: rs.map((r) => (r as { v: string }).v).join('') };
      const k = rs.findIndex((r) => r.kind === 'check');
      const pre = rs.slice(0, k).map((r) => (r as { v: string }).v).join('');
      const suf = rs.slice(k + 1).map((r) => (r as { v: string }).v).join('');
      const c = rs[k] as { check: (a: string) => boolean; describe: string };
      return { kind: 'check', describe: 'text around ' + c.describe, check: (a) => a.length >= pre.length + suf.length && a.startsWith(pre) && a.endsWith(suf) && c.check(a.slice(pre.length, a.length - suf.length)) };
    }
    case 'gen': {
      const g = genOf(e.kind);
      if (!g) return { kind: 'missing', why: 'unknown generator ' + e.kind };
      if (ctx.live) return { kind: 'value', v: g.make() };
      return { kind: 'check', check: g.test, describe: 'generated ' + e.kind };
    }
    case 'clock': {
      const c = CLOCKS.get(e.format);
      if (!c) return { kind: 'missing', why: 'unknown clock format ' + e.format };
      const target = ctx.t + (e.offsetMs ?? 0);
      if (ctx.live) return { kind: 'value', v: c.make(target) };
      return {
        kind: 'check',
        check: (a) => {
          const ms = c.parse(a);
          return ms !== undefined && Math.abs(ms - target) <= c.toleranceMs;
        },
        describe: 'clock ' + e.format,
      };
    }
    case 'first': {
      let last: EvalResult = { kind: 'missing', why: 'no alternative' };
      for (const a of e.args) {
        const r = evaluate(a, ctx);
        if (r.kind !== 'missing') return r;
        last = r;
      }
      return last;
    }
    case 'cookieJar': {
      if (ctx.live) return { kind: 'check', check: () => true, describe: 'cookie jar ' + e.name };
      if (ctx.serverCookies?.has(e.name)) return { kind: 'check', check: () => true, describe: 'server-set httpOnly cookie (jar)' };
      const v = ctx.lookup({ kind: 'resp', step: '*', loc: 'setcookie.' + e.name });
      return v === undefined ? { kind: 'missing', why: 'cookie ' + e.name + ' never set by a response' } : { kind: 'value', v };
    }
  }
}

export function matches(r: EvalResult, actual: string): boolean {
  if (r.kind === 'value') return r.v === actual || (isNum(r.v) && isNum(actual) && Number(r.v) === Number(actual));
  if (r.kind === 'check') return r.check(actual);
  return false;
}
const isNum = (s: string) => s.trim() !== '' && !isNaN(Number(s));

export function refStr(r: SourceRef): string {
  switch (r.kind) {
    case 'input':
      return 'input:' + r.name;
    case 'resp':
      return 'resp:' + r.step + ':' + r.loc;
    case 'req':
      return 'req:' + r.step + ':' + r.field;
    case 'event':
      return 'event:' + r.event + ':' + r.key;
  }
}

export function exprStr(e: Expr): string {
  switch (e.op) {
    case 'const':
      return JSON.stringify(e.value.length > 60 ? e.value.slice(0, 57) + '...' : e.value);
    case 'baseUrl':
      return '{baseUrl}';
    case 'input':
      return 'input.' + e.name;
    case 'ref':
      return refStr(e.ref);
    case 'fn':
      return e.fn + '(' + e.args.map(exprStr).join(', ') + (e.params && Object.keys(e.params).length ? '; ' + JSON.stringify(e.params) : '') + ')';
    case 'concat':
      return e.parts.map(exprStr).join(' + ');
    case 'gen':
      return 'gen:' + e.kind;
    case 'clock':
      return 'clock:' + e.format + (e.offsetMs ? '+' + e.offsetMs + 'ms' : '');
    case 'cookieJar':
      return 'cookieJar:' + e.name;
    case 'first':
      return 'first(' + e.args.map(exprStr).join(' | ') + ')';
  }
}
