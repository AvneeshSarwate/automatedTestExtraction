// Learned from: ho-b (a "choose one of several" HTML page renders one <button type=submit name=N value=ID> per
// record; the user clicks the button whose visible label contains the grid key, and the form posts N=ID).
// Pattern class: "record chosen by clicking the submit button whose label carries the key" — a sibling of
// keyed-lookup's <select> option lookup, for button lists (account / tenant / workspace pickers, plan pickers).
// The label usually holds more than the key (e.g. "Some Name (CODE)"), so the key must appear as a whole token.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';
import { decodeEntities } from '../../engine/values.ts';
import type { SourceRef } from '../../engine/types.ts';

const ID = 'learned.explain.submit-choice';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (s: string) => decodeEntities(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** all <button name=N value=V>label</button> with the given name */
function buttons(html: string, name: string): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1];
    const n = /\bname\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    const v = /\bvalue\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    if (!n || !v) continue;
    if ((n[2] ?? n[3] ?? n[4]) !== name) continue;
    out.push({ value: decodeEntities(v[2] ?? v[3] ?? v[4] ?? ''), label: clean(m[2]) });
  }
  return out;
}
const hasToken = (label: string, key: string) => key.length >= 2 && new RegExp(`(^|[^A-Za-z0-9])${esc(key)}([^A-Za-z0-9]|$)`).test(label);

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals the value of one of several same-named HTML submit buttons; the chosen button is the only one whose visible label contains a grid input as a whole token — looked up by that key at replay instead of copied.',
  register() {
    registerFn({
      name: 'pickButton',
      arity: 2,
      partial: true,
      heuristic: ID,
      description: 'in HTML (arg 1) among <button name=params.name>, return the value of the only one whose label contains arg 2 as a whole token',
      apply: ([html, key], p) => {
        if (typeof p.name !== 'string' || !key) return undefined;
        const hit = buttons(html, p.name).filter((b) => hasToken(b.label, key));
        return hit.length === 1 ? hit[0].value : undefined;
      },
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const seen = new Set<string>();
    for (const o of f.obs.slice(0, 3)) {
      const target = o.value;
      if (!target) continue;
      // the value IS a grid input: a plain input explanation is simpler
      if (Object.values(o.run.inputs).some((iv) => !iv.secret && iv.value != null && String(iv.value) === target)) return [];
      const docs = new Map<string, SourceRef>();
      for (const s of o.sources) if (s.ref.kind === 'resp' && s.ref.loc === 'raw' && s.value.includes(target) && !docs.has(s.ref.step)) docs.set(s.ref.step, s.ref);
      for (const ref of docs.values()) {
        const html = o.ctx.lookup(ref) ?? '';
        for (const nm of html.matchAll(/<button\b[^>]*\bname\s*=\s*["']?([^"'\s>]+)/gi)) {
          const all = buttons(html, nm[1]);
          if (all.length < 2) continue; // no choice, no lookup
          const chosen = all.filter((b) => b.value === target);
          if (chosen.length !== 1) continue;
          for (const [name, iv] of Object.entries(o.run.inputs)) {
            if (iv.secret || iv.value == null) continue;
            const key = String(iv.value);
            if (!hasToken(chosen[0].label, key)) continue;
            if (all.filter((b) => hasToken(b.label, key)).length !== 1) continue;
            const c: Candidate = { expr: { op: 'fn', fn: 'pickButton', args: [{ op: 'ref', ref }, { op: 'input', name }], params: { name: nm[1] } }, class: 'correlated', note: 'submit button chosen by label' };
            const k = JSON.stringify(c.expr);
            if (!seen.has(k)) seen.add(k), out.push(c);
          }
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'button chosen by key token in its label',
      runs: [
        { value: 'a_1', inputs: { code: 'GX' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_1">Globe Corp (GX)</button><button name="acc" value="a_2">Init Co (IN)</button></form>' } },
        { value: 'a_2', inputs: { code: 'IN' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_1">Globe Corp (GX)</button><button name="acc" value="a_2">Init Co (IN)</button></form>' } },
      ],
      expect: 'pickButton(resp:GET /pick#0:raw, input.code; {"name":"acc"})',
    },
    {
      name: 'a single button is not a choice: stays flagged',
      runs: [
        { value: 'a_1', inputs: { code: 'GX' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_1">Globe Corp (GX)</button></form>' } },
        { value: 'a_2', inputs: { code: 'IN' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_2">Init Co (IN)</button></form>' } },
      ],
      expect: null,
    },
    {
      name: 'key that is only a substring of a word does not count',
      runs: [
        { value: 'a_1', inputs: { code: 'GLO' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_1">Globex</button><button name="acc" value="a_2">Init Co</button></form>' } },
        { value: 'a_2', inputs: { code: 'INI' }, sources: { 'resp:GET /pick#0:raw': '<form><button name="acc" value="a_1">Globex</button><button name="acc" value="a_2">Initech</button></form>' } },
      ],
      expect: null,
    },
  ],
};
