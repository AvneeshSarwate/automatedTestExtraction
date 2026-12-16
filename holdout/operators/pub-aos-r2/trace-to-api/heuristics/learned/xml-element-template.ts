// Learned from: pub-aos (a storefront whose account service is SOAP: every call posts an XML envelope whose element
// texts carry grid inputs, ids from earlier XML responses, and client-built credentials).
// Pattern class: markup (XML / SOAP) request bodies are a fixed TEMPLATE with variable element texts. The engine sees
// such a body as one opaque string, so no single source explains it. This explainer requires the markup skeleton to be
// identical in every run, explains each element text ("slot") separately — constant, grid input, an earlier response
// or request value (including `xmlText`: the text of the same-named element in an earlier XML document), client-built
// HTTP Basic credentials, or (last resort) a test-generated value — and proposes the concatenation. If any slot cannot
// be explained, nothing is proposed (the body stays flagged). The engine then verifies the whole body on every run.
import type { Heuristic, Candidate, FieldContext, ObsView } from '../../engine/heuristic.ts';
import type { Expr } from '../../engine/types.ts';
import { evaluate, matches, registerFn } from '../../engine/expr.ts';
import { correlate, input, testGenerated } from '../core/explainers.ts';
import { proposeBasic } from './basic-credentials.ts';

const ID = 'learned.explain.xml-element-template';

const isMarkup = (v: string) => /^\s*(<\?xml[^>]*\?>\s*)?<[A-Za-z_][\w.:-]*[\s>]/.test(v) && v.includes('</');
const tokens = (v: string) => v.split(/(<[^>]*>)/);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** text of the nth element whose local name is `tag` (namespace prefix ignored); '' for an empty/self-closing one;
 *  undefined if absent or if the element has child elements */
export function xmlText(doc: string, tag: string, nth = 0): string | undefined {
  const re = new RegExp(`<(?:[\\w.-]+:)?${esc(tag)}(?:\\s[^>]*)?(/>|>([^<]*)</(?:[\\w.-]+:)?${esc(tag)}>)`, 'g');
  let i = 0;
  for (const m of doc.matchAll(re)) {
    if (i++ === nth) return m[1] === '/>' ? '' : m[2];
  }
  return undefined;
}

/** local name of the element a slot sits in: the opening tag right before it */
const slotTag = (tok: string[], k: number): string | undefined => {
  const t = tok[k - 1];
  if (!t || /^<[/?!]/.test(t) || /\/>$/.test(t)) return undefined;
  const m = /^<([A-Za-z_][\w.:-]*)/.exec(t);
  return m ? m[1].replace(/^.*:/, '') : undefined;
};

const sub = (f: FieldContext, vals: string[], k: number): FieldContext => ({ ...f, field: f.field + '#slot' + k, obs: f.obs.map((o, i) => ({ ...o, value: vals[i] })) });
const okAll = (e: Expr, obs: ObsView[], vals: string[]) => obs.every((o, i) => matches(evaluate(e, o.ctx), vals[i]));
const refsIn = (e: Expr) => JSON.stringify(e);

/** best verified explanation of one slot, or undefined. Preference: grid input > same-named element / value of an
 *  earlier response > client-built credentials > echo of an earlier request > test-generated. */
function explainSlot(f: FieldContext, tok0: string[], k: number, vals: string[]): { e: Expr; check: boolean; cls: string }[] {
  if (vals.every((v) => v === vals[0])) return [{ e: { op: 'const', value: vals[0] }, check: false, cls: 'constant' }];
  const fc = sub(f, vals, k);
  const short = vals.some((v) => v.length < 6);
  const tag = slotTag(tok0, k);
  const scored: { e: Expr; s: number; cls: string }[] = [];
  const push = (cs: Candidate[], s: (c: Candidate) => number | undefined) => {
    for (const c of cs) {
      const sc = s(c);
      if (sc !== undefined) scored.push({ e: c.expr, s: sc, cls: c.class });
    }
  };
  const leads = [0, fc.obs.findIndex((o) => o.value !== fc.obs[0].value)].filter((i) => i >= 0);
  for (const li of leads) {
    const lf = li === 0 ? fc : { ...fc, obs: [fc.obs[li], ...fc.obs.filter((_, i) => i !== li)] };
    try {
      push(input.propose!(lf), (c) => (c.expr.op === 'input' ? 0 : 1));
    } catch {}
    // same-named element in an earlier XML document (response first, then an earlier request)
    if (tag) {
      const o = lf.obs[0];
      for (const s of o.sources) {
        const isDoc = (s.ref.kind === 'resp' && s.ref.loc === 'raw') || (s.ref.kind === 'req' && s.ref.field === 'body');
        if (!isDoc || !s.value.includes(tag)) continue;
        for (let n = 0; n < 3; n++) {
          const t = xmlText(s.value, tag, n);
          if (t === undefined) break;
          if (t === o.value) {
            scored.push({ e: { op: 'fn', fn: 'xmlText', args: [{ op: 'ref', ref: s.ref }], params: n ? { tag, nth: n } : { tag } }, s: s.ref.kind === 'resp' ? 2 : 4, cls: 'correlated' });
            break;
          }
        }
      }
    }
    // other earlier values: only for values long enough not to match by coincidence
    if (!short)
      try {
        push(correlate.propose!(lf), (c) => (refsIn(c.expr).includes('"kind":"resp"') ? 2.5 : 4.5));
      } catch {}
    try {
      push(proposeBasic(lf), () => 3);
    } catch {}
  }
  try {
    push(testGenerated.propose!(fc), () => 9);
  } catch {}
  scored.sort((a, b) => a.s - b.s);
  const out: { e: Expr; check: boolean; cls: string }[] = [];
  const seen = new Set<string>();
  for (const x of scored) {
    const key = JSON.stringify(x.e);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!okAll(x.e, fc.obs, vals)) continue;
    out.push({ e: x.e, check: fc.obs.some((o) => evaluate(x.e, o.ctx).kind !== 'value'), cls: x.cls });
    if (out.length >= 4) break;
  }
  return out;
}

function proposeTemplate(f: FieldContext): Candidate[] {
  const vals = f.obs.map((o) => o.value);
  if (!vals.every(isMarkup)) return [];
  if (new Set(vals).size < 2) return []; // identical bodies are a constant
  const toks = vals.map(tokens);
  const n = toks[0].length;
  if (toks.some((t) => t.length !== n)) return [];
  for (let k = 1; k < n; k += 2) if (toks.some((t) => t[k] !== toks[0][k])) return []; // markup skeleton must not vary
  const parts: Expr[] = [];
  const classes = new Set<string>();
  let checks = 0;
  for (let k = 0; k < n; k++) {
    if (k % 2 === 1) {
      parts.push({ op: 'const', value: toks[0][k] });
      continue;
    }
    const slot = toks.map((t) => t[k]);
    const alts = explainSlot(f, toks[0], k, slot);
    if (!alts.length) return []; // one unexplained slot leaves the whole body flagged
    // concat may hold at most ONE format-only part (generated value / unverifiable secret)
    const pick = (checks ? alts.find((a) => !a.check) : undefined) ?? alts[0];
    if (pick.check) checks++;
    if (checks > 1) return [];
    classes.add(pick.cls);
    if (!(pick.e.op === 'const' && pick.e.value === '')) parts.push(pick.e);
  }
  // merge adjacent constants
  const merged: Expr[] = [];
  for (const p of parts) {
    const last = merged[merged.length - 1];
    if (p.op === 'const' && last?.op === 'const') merged[merged.length - 1] = { op: 'const', value: last.value + p.value };
    else merged.push(p);
  }
  const cls = classes.has('generated') ? 'generated' : classes.has('correlated') ? 'correlated' : classes.has('transformed') ? 'transformed' : classes.has('input') ? 'input' : 'constant';
  return [{ expr: { op: 'concat', parts: merged }, class: cls as Candidate['class'], note: 'XML template, element texts explained one by one' }];
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'Markup (XML/SOAP) request bodies with a fixed skeleton: each element text is explained separately (constant, grid input, same-named element of an earlier XML document, earlier response/request value, client-built Basic credentials, test-generated) and the body is proposed as their concatenation.',
  register() {
    registerFn({
      name: 'xmlText',
      arity: 1,
      heuristic: ID,
      description: 'text of the params.nth (default 0) element named params.tag (namespace prefix ignored) in an XML document',
      apply: ([doc], p) => (typeof p.tag === 'string' && p.tag ? xmlText(doc, p.tag, Number(p.nth ?? 0)) : undefined),
    });
  },
  propose(f) {
    return proposeTemplate(f);
  },
  fixtures: [
    {
      name: 'SOAP body: input + id from earlier XML response',
      field: 'body',
      runs: [
        { value: '<?xml version="1.0"?><Req><user>alice</user><sid>8f3a9c2d1e</sid></Req>', inputs: { user: 'alice' }, sources: { 'resp:POST /ws/Login#0:raw': '<Resp><ns2:ok>true</ns2:ok><ns2:sid>8f3a9c2d1e</ns2:sid></Resp>' } },
        { value: '<?xml version="1.0"?><Req><user>bob</user><sid>77aa01bc9f</sid></Req>', inputs: { user: 'bob' }, sources: { 'resp:POST /ws/Login#0:raw': '<Resp><ns2:ok>true</ns2:ok><ns2:sid>77aa01bc9f</ns2:sid></Resp>' } },
      ],
      expect: '"<?xml version=\\"1.0\\"?><Req><user>" + input.user + "</user><sid>" + xmlText(resp:POST /ws/Login#0:raw; {"tag":"sid"}) + "</sid></Req>"',
    },
    {
      name: 'one element text with no source keeps the body flagged',
      field: 'body',
      runs: [
        { value: '<Req><user>alice</user><nonce>k2j3h4g5f6</nonce></Req>', inputs: { user: 'alice' } },
        { value: '<Req><user>bob</user><nonce>z9x8c7v6b5</nonce></Req>', inputs: { user: 'bob' } },
      ],
      expect: null,
    },
    {
      name: 'short flag value is not matched to an unrelated element by coincidence',
      field: 'body',
      runs: [
        { value: '<Req><user>alice</user><promo>true</promo></Req>', inputs: { user: 'alice' }, sources: { 'resp:GET /ws/Cfg#0:raw': '<R><ns2:enabled>true</ns2:enabled></R>' } },
        { value: '<Req><user>bob</user><promo>false</promo></Req>', inputs: { user: 'bob' }, sources: { 'resp:GET /ws/Cfg#0:raw': '<R><ns2:enabled>false</ns2:enabled></R>' } },
      ],
      expect: null,
    },
  ],
};
