// Learned from: pub-aos (SOAP/XML web services). Pattern class: the app talks XML (SOAP envelopes, XML-RPC,
// legacy XML APIs). The engine flattens JSON and form bodies into fields, but an XML document is one opaque string:
//  (1) a value taken from an earlier XML response is only reachable as an element's text (optionally behind an
//      auth-scheme prefix such as "Basic "/"Bearer "), and
//  (2) an XML request body is a fixed skeleton whose leaf texts come from grid inputs or earlier values.
// This heuristic adds `xmlText(doc; {tag})` (text of the single element with that local name, namespace prefix
// ignored) and proposes (1) element refs with an optional scheme prefix and (2) a whole-body template built
// leaf by leaf. Every leaf must verify on every run; any leaf that cannot be explained leaves the field flagged.
import type { Heuristic, Candidate, FieldContext, ObsView } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { registerFn, evaluate, matches, FNS } from '../../engine/expr.ts';
import { decodeEntities } from '../../engine/values.ts';

const ID = 'learned.explain.xml-element';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const looksXml = (s: string) => /^\s*<[?A-Za-z]/.test(s) && /<\/[A-Za-z_][\w.-]*(:[\w.-]+)?>/.test(s);

/** text of every element with local name `tag` (leaf elements only; <x/> = "") */
function elementTexts(doc: string, tag: string): string[] {
  const t = esc(tag);
  const out: string[] = [];
  const re = new RegExp(`<(?:[\\w.-]+:)?${t}(?:\\s[^>]*)?(?:/>|>([^<]*)</(?:[\\w.-]+:)?${t}>)`, 'g');
  for (const m of doc.matchAll(re)) out.push(decodeEntities(m[1] ?? ''));
  return out;
}

/** all leaf elements of a document: [localName, text] */
function leaves(doc: string): [string, string][] {
  const out: [string, string][] = [];
  for (const m of doc.matchAll(/<(?:[\w.-]+:)?([A-Za-z_][\w.-]*)(?:\s[^>]*)?>([^<]*)<\/(?:[\w.-]+:)?\1>/g)) out.push([m[1], decodeEntities(m[2])]);
  return out;
}

const isDoc = (s: { ref: SourceRef; value: string }) =>
  ((s.ref.kind === 'resp' && (s.ref.loc === 'raw' || s.ref.loc === 'text')) || (s.ref.kind === 'req' && s.ref.field === 'body')) && looksXml(s.value);

const xmlRef = (ref: SourceRef, tag: string): Expr => ({ op: 'fn', fn: 'xmlText', args: [{ op: 'ref', ref }], params: { tag } });

/** candidate expressions for ONE value v of run o, ordered most-preferred first. */
function leafCandidates(o: ObsView, v: string, allowInputs: boolean): Expr[] {
  const out: Expr[] = [];
  if (allowInputs)
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret) {
        out.push({ op: 'input', name });
        continue;
      }
      const s = iv.value == null ? '' : String(iv.value);
      if (s === v) out.push({ op: 'input', name });
      for (const fn of FNS.values()) {
        if (fn.arity !== 1 || fn.name === 'between' || fn.name === 'xmlText') continue;
        let r: string | undefined;
        try {
          r = fn.apply([s], {});
        } catch {
          r = undefined;
        }
        if (r === v && s !== v) out.push({ op: 'fn', fn: fn.name, args: [{ op: 'input', name }] });
      }
    }
  if (v === '') return out;
  const docs = o.sources.filter(isDoc); // newest first
  // exact element text
  for (const s of docs)
    for (const [tag, text] of leaves(s.value)) if (text === v && elementTexts(s.value, tag).length === 1) out.push(xmlRef(s.ref, tag));
  // scheme prefix + element text ("Basic <cred>", "Bearer <token>")
  const m = /^([A-Za-z][A-Za-z0-9-]{1,19} )(\S{6,})$/.exec(v);
  if (m)
    for (const s of docs)
      for (const [tag, text] of leaves(s.value))
        if (text === m[2] && elementTexts(s.value, tag).length === 1) out.push({ op: 'concat', parts: [{ op: 'const', value: m[1] }, xmlRef(s.ref, tag)] });
  return out;
}

const verifies = (e: Expr, obs: ObsView[], vals: string[]) => obs.every((o, k) => matches(evaluate(e, o.ctx), vals[k]));
const usesRef = (e: Expr): boolean => e.op === 'ref' || (e.op === 'fn' && e.args.some(usesRef)) || (e.op === 'concat' && e.parts.some(usesRef));
const usesFn = (e: Expr): boolean => e.op === 'fn' || (e.op === 'concat' && e.parts.some(usesFn));

/** split an XML document into alternating skeleton/leaf parts: [skel0, leaf0, skel1, leaf1, ..., skelN] */
function split(doc: string): string[] | undefined {
  const parts: string[] = [];
  let last = 0;
  const re = /(<(?:[\w.-]+:)?([A-Za-z_][\w.-]*)(?:\s[^>]*)?>)([^<]*)(<\/(?:[\w.-]+:)?\2>)/g;
  for (const m of doc.matchAll(re)) {
    const start = m.index! + m[1].length;
    parts.push(doc.slice(last, start), m[3]);
    last = start + m[3].length;
  }
  parts.push(doc.slice(last));
  return parts.length >= 3 ? parts : undefined;
}

function template(f: FieldContext): Candidate[] {
  const splits = f.obs.map((o) => split(o.value));
  if (splits.some((s) => !s)) return [];
  const sp = splits as string[][];
  const n = sp[0].length;
  if (sp.some((s) => s.length !== n)) return [];
  for (let i = 0; i < n; i += 2) if (sp.some((s) => s[i] !== sp[0][i])) return []; // same skeleton in every run
  const parts: Expr[] = [];
  let dynamic = 0;
  for (let i = 0; i < n; i++) {
    const vals = sp.map((s) => s[i]);
    if (i % 2 === 0 || vals.every((x) => x === vals[0])) {
      // skeleton or constant leaf. A constant leaf observed with only one value of a secret input could be derived
      // from it, but such leaves are rare in XML bodies; the engine's own guards still apply to the whole field.
      parts.push({ op: 'const', value: vals[0] });
      continue;
    }
    let pick: Expr | undefined;
    const seen = new Set<string>();
    for (const k of [0, ...f.obs.map((_, j) => j).filter((j) => vals[j] !== vals[0]).slice(0, 2)]) {
      for (const e of leafCandidates(f.obs[k], vals[k], true)) {
        const key = JSON.stringify(e);
        if (seen.has(key)) continue;
        seen.add(key);
        if (verifies(e, f.obs, vals)) {
          pick = e;
          break;
        }
      }
      if (pick) break;
    }
    if (!pick) return []; // one unexplained leaf: the whole body stays flagged
    // low-entropy leaf (true/false, small codes) may only come from an input, never from a coincidental document value
    const distinct = new Set(vals).size;
    if (usesRef(pick) && vals.every((x) => x.length <= 5) && distinct < 3) return [];
    dynamic++;
    parts.push(pick);
  }
  if (!dynamic) return [];
  // merge adjacent constants
  const merged: Expr[] = [];
  for (const p of parts) {
    const prev = merged[merged.length - 1];
    if (p.op === 'const' && prev && prev.op === 'const') merged[merged.length - 1] = { op: 'const', value: prev.value + p.value };
    else if (!(p.op === 'const' && p.value === '')) merged.push(p);
  }
  const all: Expr = { op: 'concat', parts: merged };
  return [{ expr: all, class: merged.some(usesRef) ? 'correlated' : merged.some(usesFn) ? 'transformed' : 'input', note: 'XML body template (leaves explained individually)' }];
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'XML/SOAP traffic: a value equals the text of a uniquely named element of an earlier XML response/request (optionally behind an auth-scheme prefix like "Basic "), or an XML request body is a fixed skeleton whose leaf texts are each a grid input (direct/transformed) or such an element.',
  register() {
    registerFn({
      name: 'xmlText',
      arity: 1,
      heuristic: ID,
      description: 'text of the single XML element whose local name is params.tag (namespace prefix ignored); no value if absent or repeated',
      apply: ([doc], p) => {
        if (typeof p.tag !== 'string' || !p.tag) return undefined;
        const t = elementTexts(doc, p.tag);
        return t.length === 1 ? t[0] : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    if (looksXml(o.value)) return template(f);
    if (o.value.length < 6) return [];
    return leafCandidates(o, o.value, false).map((expr) => ({ expr, class: expr.op === 'concat' ? ('transformed' as const) : ('correlated' as const), note: 'XML element' }));
  },
  fixtures: [
    {
      name: 'scheme prefix + element of earlier XML response',
      field: 'header.authorization',
      runs: [
        { value: 'Basic dXNlcjE6cHcx', sources: { 'resp:POST /ws/{}#1:raw': '<E><B><ns2:R><ns2:id>7</ns2:id><ns2:cred>dXNlcjE6cHcx</ns2:cred></ns2:R></B></E>' } },
        { value: 'Basic dXNlcjI6cHcy', sources: { 'resp:POST /ws/{}#1:raw': '<E><B><ns2:R><ns2:id>9</ns2:id><ns2:cred>dXNlcjI6cHcy</ns2:cred></ns2:R></B></E>' } },
      ],
      expect: '"Basic " + xmlText(resp:POST /ws/{}#1:raw; {"tag":"cred"})',
    },
    {
      name: 'XML body: leaves from inputs and an earlier response element',
      field: 'body',
      runs: [
        { value: '<a><u>alice</u><id>471122</id><f>true</f></a>', inputs: { user: 'alice', opt: 'yes' }, sources: { 'resp:POST /ws/{}#0:raw': '<r><x:id>471122</x:id></r>' } },
        { value: '<a><u>bob</u><id>582233</id><f>false</f></a>', inputs: { user: 'bob', opt: 'no' }, sources: { 'resp:POST /ws/{}#0:raw': '<r><x:id>582233</x:id></r>' } },
      ],
      expect: '"<a><u>" + input.user + "</u><id>" + xmlText(resp:POST /ws/{}#0:raw; {"tag":"id"}) + "</id><f>" + toBool(input.opt) + "</f></a>"',
    },
    {
      name: 'XML body with one unexplained leaf stays flagged',
      field: 'body',
      runs: [
        { value: '<a><u>alice</u><n>q81zz</n></a>', inputs: { user: 'alice' } },
        { value: '<a><u>bob</u><n>k27yy</n></a>', inputs: { user: 'bob' } },
      ],
      expect: null,
    },
    {
      name: 'low-entropy leaf matching a document by coincidence is rejected',
      field: 'body',
      runs: [
        { value: '<a><u>alice</u><f>true</f></a>', inputs: { user: 'alice' }, sources: { 'resp:GET /cfg#0:raw': '<c><flag>true</flag></c>' } },
        { value: '<a><u>bob</u><f>false</f></a>', inputs: { user: 'bob' }, sources: { 'resp:GET /cfg#0:raw': '<c><flag>false</flag></c>' } },
      ],
      expect: null,
    },
    {
      name: 'repeated element name is not a unique source',
      field: 'header.authorization',
      runs: [
        { value: 'Bearer tokAAA111', sources: { 'resp:GET /x#0:raw': '<r><t>tokAAA111</t><t>other1</t></r>' } },
        { value: 'Bearer tokBBB222', sources: { 'resp:GET /x#0:raw': '<r><t>tokBBB222</t><t>other2</t></r>' } },
      ],
      expect: null,
    },
  ],
};
