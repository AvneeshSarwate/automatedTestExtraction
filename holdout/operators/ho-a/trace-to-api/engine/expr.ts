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
      return out === undefined ? { kind: 'missing', why: e.fn + ' not applicable' } : { kind: 'value', v: out };
    }
    case 'concat': {
      let s = '';
      for (const p of e.parts) {
        const r = evaluate(p, ctx);
        if (r.kind !== 'value') return r.kind === 'missing' ? r : { kind: 'missing', why: 'concat over unpredictable value' };
        s += r.v;
      }
      return { kind: 'value', v: s };
    }
    case 'gen': {
      const g = GENS.get(e.kind);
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
  }
}
