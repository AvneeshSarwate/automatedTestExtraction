// Learned from: ho-a (optimistic-concurrency writes). Pattern class: a conditional request header
// (If-Match / If-None-Match / If-Unmodified-Since style precondition) echoes the validator the server handed out
// on an earlier response for the resource (ETag / Last-Modified). The validator usually *looks* like
// "<id>.<version>" or similar, so the core correlator can also explain it as "constant prefix + id + constant
// suffix" — which is only a coincidence while every training row happens to have the same version number, and
// breaks as soon as the resource has a different version. The HTTP semantics say the header carries the
// validator, so the validator source is proposed first.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';

const ID = 'learned.explain.etag-precondition';
const PRECONDITION: Record<string, string[]> = {
  'header.if-match': ['header.etag'],
  'header.if-none-match': ['header.etag'],
  'header.if-unmodified-since': ['header.last-modified'],
  'header.if-modified-since': ['header.last-modified'],
};

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A conditional-request header (If-Match / If-None-Match / If-(Un)Modified-Since) equals the validator (ETag / Last-Modified header) of an earlier response — proposed ahead of the generic correlator so a coincidental "id + constant version suffix" never wins.',
  propose(f) {
    const locs = PRECONDITION[f.field];
    if (!locs) return [];
    const o = f.obs[0];
    const out: Candidate[] = [];
    const seen = new Set<string>();
    for (const s of o.sources) {
      if (s.ref.kind !== 'resp' || !locs.includes(s.ref.loc) || s.value !== o.value) continue;
      const k = JSON.stringify(s.ref);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ expr: { op: 'ref', ref: s.ref }, class: 'correlated', note: 'precondition echoes the resource validator' });
    }
    return out;
  },
  fixtures: [
    {
      name: 'If-Match = ETag, even when id + constant suffix also fits',
      field: 'header.if-match',
      runs: [
        { value: 'W/"a_1.2"', sources: { 'resp:GET /r/{}#0:header.etag': 'W/"a_1.2"', 'resp:GET /r/{}#0:body$.id': 'a_1' } },
        { value: 'W/"a_7.2"', sources: { 'resp:GET /r/{}#0:header.etag': 'W/"a_7.2"', 'resp:GET /r/{}#0:body$.id': 'a_7' } },
      ],
      expect: 'resp:GET /r/{}#0:header.etag',
    },
    {
      name: 'not a precondition header: left to the generic correlator',
      field: 'header.x-version',
      runs: [
        { value: 'v-a_1', sources: { 'resp:GET /r/{}#0:header.etag': 'v-a_1' } },
        { value: 'v-a_7', sources: { 'resp:GET /r/{}#0:header.etag': 'v-a_7' } },
      ],
      expect: 'resp:GET /r/{}#0:header.etag',
    },
    {
      name: 'If-Match that matches no validator stays flagged',
      field: 'header.if-match',
      runs: [
        { value: '"zz1"', sources: { 'resp:GET /r/{}#0:header.etag': '"q1"' } },
        { value: '"zz9"', sources: { 'resp:GET /r/{}#0:header.etag': '"q2"' } },
      ],
      expect: null,
    },
  ],
};
