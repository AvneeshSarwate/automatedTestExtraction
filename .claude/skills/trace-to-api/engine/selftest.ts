// Runs every heuristic's fixtures through the FULL library (so interactions/precedence are tested too).
import type { Run, Req, SourceRef } from './types.ts';
import type { Heuristic, FieldFixture, FieldContext, ObsView } from './heuristic.ts';
import { loadLibrary, type Library, type RegistryEntry } from './library.ts';
import { settleField } from './settle.ts';
import { exprStr, type EvalCtx } from './expr.ts';
import { pathToFileURL } from 'node:url';

export function parseRef(s: string): SourceRef {
  let m: RegExpExecArray | null;
  if ((m = /^input:(.+)$/.exec(s))) return { kind: 'input', name: m[1] };
  if ((m = /^resp:(.*#\d+):(.+)$/.exec(s))) return { kind: 'resp', step: m[1], loc: m[2] };
  if ((m = /^req:(.*#\d+):(.+)$/.exec(s))) return { kind: 'req', step: m[1], field: m[2] };
  if ((m = /^event:([^:]+):(.+)$/.exec(s))) return { kind: 'event', event: m[1], key: m[2] };
  throw new Error('bad ref ' + s);
}

export function fixtureContext(fx: FieldFixture): FieldContext {
  const obs: ObsView[] = fx.runs.map((r, i) => {
    const t = r.t ?? 1_800_000_000_000 + i * 1000;
    const inputs = Object.fromEntries(Object.entries(r.inputs ?? {}).map(([k, v]) => [k, { value: v }]));
    const run: Run = {
      runId: 'fx' + i, dir: '', testId: 'fixture', flowId: 'fixture', rowId: (r as { row?: string }).row ?? 'r' + i, inputs, repeat: 0, status: 'passed', appVersion: null,
      docOrigin: 'http://app.test', requests: [], events: (r.events ?? []).map((e) => ({ t: t - 10, ...e })) as any, warnings: [],
    };
    const req: Req = { idx: 0, t, dur: 0, ttfb: 0, actor: 'u1', method: 'GET', url: 'http://app.test/', origin: 'http://app.test', path: '/', query: [], reqHeaders: [], reqBody: null, status: 200, respHeaders: [], respBody: null, resourceType: 'fetch', fromApiContext: false, mocked: false, step: null };
    const srcs = Object.entries(r.sources ?? {}).map(([k, v], j) => ({ ref: parseRef(k), value: v, t: t - 100 + j, order: j }));
    for (const [k, v] of Object.entries(r.inputs ?? {})) srcs.push({ ref: { kind: 'input', name: k }, value: v, t: -Infinity, order: -1 } as any);
    const ctx: EvalCtx = {
      inputs,
      t,
      baseUrl: (o) => o,
      lookup: (ref) => {
        if (ref.kind === 'resp' && ref.step === '*') return srcs.find((s) => s.ref.kind === 'resp' && (s.ref as any).loc === ref.loc)?.value;
        return srcs.find((s) => JSON.stringify(s.ref) === JSON.stringify(ref))?.value;
      },
    };
    return { run, req, value: r.value, jsonType: 'string', sources: srcs.filter((s) => s.ref.kind !== 'input').reverse(), ctx };
  });
  return { flowId: 'fixture', stepId: 'GET /x#0', field: fx.field ?? 'body$.x', obs, siblings: (run) => fx.runs[Number(run.runId.slice(2))].siblings ?? {} };
}

export function runFixtures(lib: Library, only?: Heuristic[]) {
  const results: { heuristic: string; fixture: string; pass: boolean; got: string | null; expect: string | null }[] = [];
  for (const h of only ?? lib.heuristics)
    for (const fx of h.fixtures ?? []) {
      const s = settleField(lib.heuristics, fixtureContext(fx));
      const got = s.status === 'settled' && s.explanation ? exprStr(s.explanation.expr) : null;
      results.push({ heuristic: h.id, fixture: fx.name, pass: got === fx.expect, got, expect: fx.expect });
    }
  return results;
}

export async function selftest(candidate?: RegistryEntry) {
  const lib = await loadLibrary(candidate ? { candidate } : {});
  const res = runFixtures(lib);
  let bad = 0;
  for (const r of res) {
    if (!r.pass) bad++;
    console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.heuristic} :: ${r.fixture}${r.pass ? '' : `  (expected ${r.expect}, got ${r.got})`}`);
  }
  console.log(`${res.length - bad}/${res.length} fixtures pass`);
  return bad ? 2 : 0;
}

export { pathToFileURL };
