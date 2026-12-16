// Core data model for trace-to-api. Everything here is plain JSON-serializable.

export type Primitive = string | number | boolean | null;

export interface InputVal {
  value?: Primitive;
  secret?: boolean;
  sha256?: string;
  length?: number;
}

export interface CapEvent {
  kind: string;
  t: number;
  [k: string]: unknown;
}

export interface Body {
  mime: string;
  text: string | null; // null = not captured
}

export interface Req {
  idx: number; // order within run
  t: number; // wall-clock start, epoch ms
  dur: number; // total duration ms
  ttfb: number; // ms until response headers/first bytes (values become usable from t + ttfb)
  actor: string; // browser context ordinal ('api' for the test's APIRequestContext): separate cookie jars / users
  method: string;
  url: string;
  origin: string;
  path: string;
  query: [string, string][];
  reqHeaders: [string, string][];
  reqBody: Body | null;
  status: number; // -1 = no response
  respHeaders: [string, string][];
  respBody: Body | null;
  resourceType: string;
  fromApiContext: boolean; // made by the test's APIRequestContext, not the page
  mocked: boolean;
  step: string | null;
}

export interface Run {
  runId: string;
  dir: string;
  testId: string; // as recorded
  flowId: string; // testId with row id abstracted away
  rowId: string;
  inputs: Record<string, InputVal>;
  repeat: number;
  status: string;
  appVersion: string | null;
  docOrigin: string | null; // origin of the first document load
  requests: Req[];
  events: CapEvent[];
  warnings: string[];
}

/** A field of a request, e.g. path[2], query.q, header.x-csrf, cookie.sid, body$.items[0].qty, form.amount */
export interface FieldObs {
  field: string;
  value: string; // canonical string form
  jsonType: 'string' | 'number' | 'boolean' | 'null' | 'raw';
}

/** Where a value can come from, within one run, before a given request. */
export interface SourceVal {
  ref: SourceRef;
  value: string;
  t: number;
  order: number; // request idx for response sources, -1 for inputs, event order otherwise
}

export type SourceRef =
  | { kind: 'input'; name: string }
  | { kind: 'resp'; step: string; loc: string } // step = logical step id, loc = 'body$.a.b' | 'header.x' | 'setcookie.sid' | 'html.input.name' | 'location.query.x' ...
  | { kind: 'req'; step: string; field: string } // value already sent in an earlier request
  | { kind: 'event'; event: string; key: string }; // capture events: gen.uuid#n, storage.local.k, crypto.sign#n ...

/** Explanation expression language. Evaluated by ONE deterministic evaluator (expr.ts). */
export type Expr =
  | { op: 'const'; value: string }
  | { op: 'baseUrl'; origin: string } // the app origin, substituted per environment
  | { op: 'input'; name: string }
  | { op: 'ref'; ref: SourceRef }
  | { op: 'fn'; fn: string; args: Expr[]; params?: Record<string, Primitive> } // registered pure functions (transforms)
  | { op: 'concat'; parts: Expr[] }
  | { op: 'gen'; kind: string } // client-generated, not predictable: checked by format
  | { op: 'clock'; format: string; offsetMs?: number } // current time in a format
  | { op: 'cookieJar'; name: string } // carried by the cookie jar
  | { op: 'first'; args: Expr[] }; // path-dependent source: the first alternative that has a value

export interface Explanation {
  expr: Expr;
  heuristic: string; // id of the heuristic that proposed it
  class: FieldClass;
  note?: string;
  alternatives?: number; // other verified explanations that lost on precedence
}

export type FieldClass =
  | 'constant'
  | 'input'
  | 'correlated'
  | 'transformed'
  | 'generated'
  | 'clock'
  | 'cookie'
  | 'derived'
  | 'unexplained';

export interface FieldSettlement {
  field: string;
  status: 'settled' | 'flagged';
  explanation?: Explanation;
  reason?: string; // why flagged
  runs: number; // runs observed
  distinct: number; // distinct values seen
  samples: string[];
}

export interface StepModel {
  id: string; // logical step id, e.g. "POST /api/orders#0"
  actor: string; // which browser context (user) sends it
  method: string;
  origin: string;
  pathTemplate: string;
  presentIn: number; // runs (in flow) where present
  of: number;
  condition?: { status: 'always' } | { status: 'settled'; predicate: Predicate; heuristic: string } | { status: 'flagged'; reason: string };
  poll?: { minCount: number; maxCount: number; until?: Predicate; heuristic: string };
  bodyKind: 'none' | 'json' | 'form' | 'text' | 'multipart' | 'other';
  bodyTemplate?: unknown; // structure with leaf placeholders "{{field}}"
  /** when the body structure differs across runs: one template per shape, chosen by a settled condition */
  variants?: { shape: string; bodyTemplate: unknown; runs: number; when: { status: 'settled'; predicate: Predicate } | { status: 'flagged'; reason: string } }[];
  fields: FieldSettlement[];
  responseStatus: number[];
  excludedReason?: string;
}

export type Predicate =
  | { op: 'eq'; left: Expr; value: string; domain?: string[]; missingAs?: string } // missingAs: value when the source step did not run
  | { op: 'in'; left: Expr; values: string[]; domain?: string[]; missingAs?: string } // domain = all values seen in training; unseen -> unknown
  | { op: 'not'; p: Predicate }
  | { op: 'agree'; ps: Predicate[] } // equivalent predicates on the evidence: value only when all agree, else unknown
  | { op: 'lenEq'; left: Expr; value: number }
  | { op: 'changed'; left: Expr }; // poll: until this value differs from first poll

export interface FlowModel {
  flowId: string;
  runs: string[];
  rows: string[];
  steps: StepModel[];
  excluded: { step: string; origin: string; reason: string; count: number }[];
  outcomes: { name: string; status: 'settled' | 'flagged'; source?: Expr; reason?: string; heuristic?: string }[];
  warnings: string[];
}

export interface Model {
  schema: 't2a.model/1';
  createdFrom: string[];
  heuristicsVersion: string;
  flows: FlowModel[];
}
