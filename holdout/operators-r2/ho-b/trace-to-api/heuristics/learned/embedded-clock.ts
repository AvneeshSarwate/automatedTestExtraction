// Learned from: dev-b (a consent cookie written by page JavaScript as "<version>|<choice>|<epoch ms>", URL-encoded).
// Pattern class: a client-built value that embeds the current time inside constant text — consent strings,
// cache keys, "nonce:<ts>", client timestamps in composite ids. Replay regenerates the time part.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { CLOCKS } from '../../engine/expr.ts';

const ID = 'learned.explain.embedded-clock';

/** substrings that look like a timestamp: 13-digit epoch ms, 10-digit epoch s, ISO-8601 */
function stamps(v: string): { i: number; s: string; format: string }[] {
  const out: { i: number; s: string; format: string }[] = [];
  for (const m of v.matchAll(/(?<!\d)(\d{13})(?!\d)/g)) out.push({ i: m.index!, s: m[1], format: 'epochMs' });
  for (const m of v.matchAll(/(?<!\d)(\d{10})(?!\d)/g)) out.push({ i: m.index!, s: m[1], format: 'epochS' });
  for (const m of v.matchAll(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g)) out.push({ i: m.index!, s: m[0], format: 'iso' });
  return out;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A value is constant text with the current time embedded (epoch ms/s or ISO-8601), e.g. "v2|all|1795503670250" — explained as const + clock + const; the time part is regenerated at replay.',
  propose(f) {
    const o = f.obs[0];
    const out: Candidate[] = [];
    for (const st of stamps(o.value)) {
      if (st.s === o.value) continue; // a bare clock is the core clock explainer's job
      const c = CLOCKS.get(st.format);
      const ms = c?.parse(st.s);
      if (!c || ms === undefined || Math.abs(ms - o.req.t) > c.toleranceMs) continue;
      const pre = o.value.slice(0, st.i), suf = o.value.slice(st.i + st.s.length);
      out.push({
        expr: { op: 'concat', parts: [...(pre ? [{ op: 'const' as const, value: pre }] : []), { op: 'clock', format: st.format }, ...(suf ? [{ op: 'const' as const, value: suf }] : [])] },
        class: 'clock',
        note: 'time embedded in constant text',
      });
    }
    return out;
  },
  fixtures: [
    {
      name: 'consent string with epoch ms',
      runs: [
        { value: 'v2%7Call%7C1800000000000', t: 1800000000500 },
        { value: 'v2%7Call%7C1800000004000', t: 1800000004800 },
      ],
      expect: '"v2%7Call%7C" + clock:epochMs',
    },
    {
      name: 'old fixed timestamp in text is not a clock',
      runs: [
        { value: 'build-1500000000000', t: 1800000000500 },
        { value: 'build-1500000000000', t: 1800000004800 },
      ],
      expect: '"build-1500000000000"',
    },
  ],
};
