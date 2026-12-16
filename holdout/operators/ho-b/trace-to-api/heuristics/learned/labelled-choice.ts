// Learned from: ho-b (a "choose one" HTML page lists several submit buttons sharing one name, each with an opaque
// value and a human label such as "Some Company (CODE)"; the user picks by the code from the grid and the form
// posts the button's opaque value). Pattern class: "pick the choice by a token of its visible label" — multi-option
// forms built from <button name=x value=id>label</button> or <label><input type=radio name=x value=id> label</label>.
// The replayed request must look the value up by the chosen key, not copy a recorded ID.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';
import { decodeEntities } from '../../engine/values.ts';
import type { SourceRef } from '../../engine/types.ts';

const ID = 'learned.explain.labelled-choice';

const attr = (attrs: string, name: string) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attrs);
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4]) : undefined;
};
const text = (html: string) => decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** all choices (button or radio) in the document: name, value, visible label */
function choices(html: string): { name: string; value: string; label: string }[] {
  const out: { name: string; value: string; label: string }[] = [];
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const name = attr(m[1], 'name'), value = attr(m[1], 'value');
    if (name && value !== undefined) out.push({ name, value, label: text(m[2]) });
  }
  for (const m of html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)) {
    const inp = /<input\b([^>]*)>/i.exec(m[1]);
    if (!inp || !/\btype\s*=\s*["']?radio/i.test(inp[1])) continue;
    const name = attr(inp[1], 'name'), value = attr(inp[1], 'value');
    if (name && value !== undefined) out.push({ name, value, label: text(m[1]) });
  }
  return out;
}

/** the key occurs in the label as a whole token (not inside a longer word/number) */
const hasToken = (label: string, key: string) => key.trim().length >= 2 && new RegExp(`(^|[^A-Za-z0-9])${esc(key.trim())}($|[^A-Za-z0-9])`).test(label);

function pick(html: string, key: string, name: string): string | undefined {
  const hit = choices(html).filter((c) => c.name === name && hasToken(c.label, key));
  return hit.length === 1 ? hit[0].value : undefined; // ambiguous or absent: no value (never guess)
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals the value of the HTML choice (submit button or radio sharing one name) whose visible label contains a grid input as a whole token, among >= 2 choices — the choice is looked up by that key at replay.',
  register() {
    registerFn({
      name: 'pickChoice',
      arity: 2,
      heuristic: ID,
      description: 'in HTML (arg 1) among buttons/radios named params.name, return the value of the one whose label contains token arg 2',
      apply: ([html, key], p) => (typeof p.name === 'string' ? pick(html, key, p.name) : undefined),
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const seen = new Set<string>();
    for (const o of f.obs) {
      const target = o.value;
      if (!target) continue;
      if (Object.values(o.run.inputs).some((iv) => !iv.secret && iv.value != null && String(iv.value) === target)) continue;
      for (const s of o.sources) {
        if (s.ref.kind !== 'resp' || s.ref.loc !== 'raw' || !s.value.includes(target)) continue;
        const ref: SourceRef = s.ref;
        const cs = choices(s.value);
        for (const c of cs.filter((x) => x.value === target)) {
          // a lookup only means something if the user had a choice among >= 2 options of that name (in some run)
          const hadChoice = f.obs.some((x) => {
            const doc = x.ctx.lookup(ref);
            return !!doc && choices(doc).filter((y) => y.name === c.name).length >= 2;
          });
          if (!hadChoice) continue;
          for (const [name, iv] of Object.entries(o.run.inputs)) {
            if (iv.secret || iv.value == null || !hasToken(c.label, String(iv.value))) continue;
            if (pick(s.value, String(iv.value), c.name) !== target) continue;
            const expr = { op: 'fn' as const, fn: 'pickChoice', args: [{ op: 'ref' as const, ref }, { op: 'input' as const, name }], params: { name: c.name } };
            const k = JSON.stringify(expr);
            if (!seen.has(k)) seen.add(k), out.push({ expr, class: 'correlated', note: 'choice picked by label token' });
          }
        }
      }
      if (out.length) break;
    }
    return out;
  },
  fixtures: [
    {
      name: 'submit button chosen by a code in its label',
      runs: [
        { value: 'a_91', inputs: { code: 'GLX' }, sources: { 'resp:GET /choose#0:raw': '<form><button name="acct" value="a_91">Globex (GLX)</button><button name="acct" value="a_22">Initech (INI)</button></form>' } },
        { value: 'a_22', inputs: { code: 'INI' }, sources: { 'resp:GET /choose#0:raw': '<form><button name="acct" value="a_91">Globex (GLX)</button><button name="acct" value="a_22">Initech (INI)</button></form>' } },
      ],
      expect: 'pickChoice(resp:GET /choose#0:raw, input.code; {"name":"acct"})',
    },
    {
      name: 'radio chosen by label token',
      runs: [
        { value: 'p1', inputs: { plan: 'Gold' }, sources: { 'resp:GET /plans#0:raw': '<label><input type="radio" name="plan" value="p1"> Gold plan</label><label><input type="radio" name="plan" value="p2"> Silver plan</label>' } },
        { value: 'p2', inputs: { plan: 'Silver' }, sources: { 'resp:GET /plans#0:raw': '<label><input type="radio" name="plan" value="p1"> Gold plan</label><label><input type="radio" name="plan" value="p2"> Silver plan</label>' } },
      ],
      expect: 'pickChoice(resp:GET /plans#0:raw, input.plan; {"name":"plan"})',
    },
    {
      name: 'a single button is not a choice: stays flagged',
      runs: [
        { value: 'x1', inputs: { code: 'GLX' }, sources: { 'resp:GET /choose#0:raw': '<button name="acct" value="x1">Globex (GLX)</button>' } },
        { value: 'x2', inputs: { code: 'INI' }, sources: { 'resp:GET /choose#0:raw': '<button name="acct" value="x2">Initech (INI)</button>' } },
      ],
      expect: null,
    },
    {
      name: 'key only inside a longer word: no match',
      runs: [
        { value: 'a_91', inputs: { code: 'LX' }, sources: { 'resp:GET /choose#0:raw': '<button name="acct" value="a_91">Globex (GLX)</button><button name="acct" value="a_22">Initech (INI)</button>' } },
        { value: 'a_22', inputs: { code: 'NI' }, sources: { 'resp:GET /choose#0:raw': '<button name="acct" value="a_91">Globex (GLX)</button><button name="acct" value="a_22">Initech (INI)</button>' } },
      ],
      expect: null,
    },
  ],
};
