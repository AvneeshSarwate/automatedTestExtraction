// The heuristic plug-in contract. Heuristics PROPOSE; the engine VERIFIES (expr.ts) across every run.
import type { Expr, FieldClass, Req, Run, SourceVal, SourceRef, Predicate } from './types.ts';
import type { EvalCtx } from './expr.ts';

export interface ObsView {
  run: Run;
  req: Req; // the concrete request instance (for outcomes: the request after which the outcome was read)
  value: string;
  jsonType: string;
  sources: SourceVal[]; // everything available before this request, newest first
  ctx: EvalCtx;
  /** fast lookups equivalent to scanning `sources` (newest first): sources whose value equals v, or whose value
   *  transformed by the named 1-arg fn equals v. Absent in fixtures — then scan `sources`. */
  find?: { exact: (v: string) => SourceVal[]; viaFn: (fn: string, v: string) => SourceVal[] };
}

export interface FieldContext {
  flowId: string;
  stepId: string;
  field: string; // e.g. body$.customerId, or outcome.<name>
  obs: ObsView[];
  siblings: (run: Run) => Record<string, string>; // other fields of the same request in that run
  flowRuns?: Run[]; // every run of the flow (including runs where this step is absent)
}

export interface Candidate {
  expr: Expr;
  class: FieldClass;
  note?: string;
}

export interface RequestVerdict {
  exclude: boolean;
  reason: string;
  /** keep as a source of values even though it is not replayed */
  keepAsSource?: boolean;
  /** needs a human decision (e.g. external dependency) */
  flag?: boolean;
}

export interface RequestContext {
  run: Run;
  req: Req;
  firstParty: (origin: string, path?: string) => boolean; // path: for --allow-origin entries with a path prefix
}

export interface BranchContext {
  flowId: string;
  stepId: string;
  runs: { run: Run; present: boolean; features: Record<string, string> }[];
}

export interface PollContext {
  flowId: string;
  stepId: string;
  /** per run: the sequence of response values (loc -> value) of each poll attempt */
  runs: { run: Run; attempts: Record<string, string>[] }[];
}

export interface FieldFixture {
  name: string;
  /** one entry per run */
  runs: {
    value: string;
    inputs?: Record<string, string>;
    sources?: Record<string, string>; // refStr -> value, e.g. "resp:POST /api/login#0:body$.token"
    events?: { kind: string; [k: string]: unknown }[];
    t?: number;
    siblings?: Record<string, string>;
  }[];
  field?: string;
  /** expected chosen explanation (exprStr) — or null if the field must stay flagged */
  expect: string | null;
}

export interface Heuristic {
  id: string; // stable id, e.g. core.correlate.exact
  version: number;
  kind: 'library' | 'request' | 'explainer' | 'branch' | 'poll';
  description: string;
  /** register functions / generators / clock formats with the evaluator */
  register?: () => void;
  classifyRequest?: (c: RequestContext) => RequestVerdict | undefined;
  propose?: (f: FieldContext) => Candidate[];
  proposePredicate?: (b: BranchContext) => { predicate: Predicate; note?: string }[];
  proposePoll?: (p: PollContext) => { until: Predicate; note?: string }[];
  fixtures?: FieldFixture[];
}

export const refEq = (a: SourceRef, b: SourceRef) => JSON.stringify(a) === JSON.stringify(b);
