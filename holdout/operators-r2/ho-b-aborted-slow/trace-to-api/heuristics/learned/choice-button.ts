// Learned from: ho-b-20261124 (a server-rendered chooser page offers several <button type="submit" name=X value=ID>
// elements; the user clicks the one whose visible label mentions the grid value, e.g. "Some Company (CODE)", and the
// form posts X=ID). Pattern class: "submit button chosen by its label" — the HTML twin of keyed-lookup's <select>
// option lookup. IDs differ per environment/data set, so the record is looked up by its label at replay time.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';
import { decodeEntities } from '../../engine/values.ts';
import type { SourceRef } from '../../engine/types.ts';

const ID = 'learned.explain.choice-button';
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** all <button name=N value=V>label</button> in the document */
function buttons(html: string, name: string): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1];
    const n = /\bname\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    const v = /\bvalue\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    if (!n || !v) continue;
    if (decodeEntities(n[2] ?? n[3] ?? n[4]) !== name) continue;
    out.push({ value: decodeEntities(v[2] ?? v[3] ?? v[4]), label: decodeEntities(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() });
  }
  return out;
}

/** label mentions key as a whole token (case-insensitive), e.g. "Acme Ltd (ACM)" mentions "ACM" */
const mentions = (label: string, key: string) => key.trim().length >= 2 && new RegExp(`(^|[^A-Za-z0-9])${esc(key.trim())}($|[^A-Za-z0-9])`, 'i').test(label);

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A form field equals the value of the submit <button name=field> whose visible label mentions a grid input as a whole token; the button is looked up by that label at replay time (only when the page offers >= 2 such buttons, i.e. a real choice).',
  register() {
    registerFn({
      name: 'pickButton',
      arity: 2,
      heuristic: ID,
      description: 'in HTML (arg 1) find the <button name=params.name> whose label mentions arg 2 as a token; return its value (exactly one match, else no value)',
      apply: ([html, key], p) => {
        if (typeof p.name !== 'string') return undefined;
        const hit = buttons(html, p.name).filter((b) => mentions(b.label, key));
        return hit.length === 1 ? hit[0].value : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (target.length < 1) return [];
    const name = f.field.startsWith('form.') ? f.field.slice(5) : undefined;
    if (!name) return [];
    const out: Candidate[] = [];
    const seen = new Set<string>();
    for (const s of o.sources) {
      if (s.ref.kind !== 'resp' || s.ref.loc !== 'raw' || !s.value.includes(target)) continue;
      const ref = s.ref as SourceRef;
      const bs = buttons(s.value, name);
      if (bs.length < 2) continue; // no choice offered
      const mine = bs.filter((b) => b.value === target);
      if (mine.length !== 1) continue;
      for (const [inp, iv] of Object.entries(o.run.inputs)) {
        if (iv.secret || iv.value == null) continue;
        const key = String(iv.value);
        if (!mentions(mine[0].label, key)) continue;
        if (bs.filter((b) => mentions(b.label, key)).length !== 1) continue;
        const k = JSON.stringify([ref, inp]);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ expr: { op: 'fn', fn: 'pickButton', args: [{ op: 'ref', ref }, { op: 'input', name: inp }], params: { name } }, class: 'correlated', note: 'submit button chosen by label' });
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'button chosen by a code in its label',
      field: 'form.acct',
      runs: [
        { value: 'a_1', inputs: { code: 'AAA' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="a_1">Alpha Corp (AAA)</button><button name="acct" value="b_2">Beta Inc (BBB)</button></form>' } },
        { value: 'b_9', inputs: { code: 'BBB' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="a_8">Alpha Corp (AAA)</button><button name="acct" value="b_9">Beta Inc (BBB)</button></form>' } },
      ],
      expect: 'pickButton(resp:GET /pick#0:raw, input.code; {"name":"acct"})',
    },
    {
      name: 'single button is not a choice',
      field: 'form.acct',
      runs: [
        { value: 'a_1', inputs: { code: 'AAA' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="a_1">Alpha Corp (AAA)</button></form>' } },
        { value: 'b_9', inputs: { code: 'BBB' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="b_9">Beta Inc (BBB)</button></form>' } },
      ],
      expect: null,
    },
    {
      name: 'label does not mention the input',
      field: 'form.acct',
      runs: [
        { value: 'a_1', inputs: { code: 'ZZZ' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="a_1">Alpha Corp (AAA)</button><button name="acct" value="b_2">Beta Inc (BBB)</button></form>' } },
        { value: 'b_2', inputs: { code: 'YYY' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acct" value="a_1">Alpha Corp (AAA)</button><button name="acct" value="b_2">Beta Inc (BBB)</button></form>' } },
      ],
      expect: null,
    },
  ],
};
