// TEMPLATE for a learned heuristic. Copy to heuristics/learned/<short-name>.ts, fill in, then:
//   t2a corpus add <results-dir> --case <name>      (the runs that motivated it, if not already in the corpus)
//   t2a gate   --candidate heuristics/learned/<short-name>.ts --export heuristic [--before <id>]
//   t2a accept --candidate ... --rationale "<why this is a general pattern>"   (only after the operator approves)
//
// RULES (the gate enforces some; reviewers enforce the rest):
//  - Describe a PATTERN CLASS, not one app: no hostnames, endpoint paths, field names or literal IDs from the app.
//  - Propose, don't decide: return candidate expressions; the engine verifies them on every run.
//  - Pure and deterministic: no network, no file IO, no Date.now()/Math.random() inside propose().
//  - New computation goes in register() as a named fn/gen/clock so replay can execute it.
//  - Ship fixtures: at least one positive (expect = exprStr of the answer) and one negative (expect: null).
import type { Heuristic } from '../../engine/heuristic.ts';
// import { registerFn } from '../../engine/expr.ts';

export const heuristic: Heuristic = {
  id: 'learned.example-pattern',
  version: 1,
  kind: 'explainer', // 'library' | 'request' | 'explainer' | 'branch' | 'poll'
  description: 'One or two sentences: which recurring web-app pattern this settles and how it is recognized.',
  // register() {
  //   registerFn({ name: 'myFn', arity: 1, apply: ([s], p) => ..., description: '...', heuristic: 'learned.example-pattern' });
  // },
  propose(f) {
    // f.obs[k]: { run, req, value, jsonType, sources (newest first), ctx }
    // return [{ expr: { op: 'fn', fn: 'myFn', args: [{ op: 'ref', ref: f.obs[0].sources[0].ref }] }, class: 'transformed' }];
    return [];
  },
  fixtures: [
    // { name: 'positive case', runs: [{ value: '...', sources: { 'resp:POST /x#0:body$.y': '...' } }, { value: '...', sources: { ... } }], expect: 'myFn(resp:POST /x#0:body$.y)' },
    // { name: 'negative case', runs: [...], expect: null },
  ],
};
