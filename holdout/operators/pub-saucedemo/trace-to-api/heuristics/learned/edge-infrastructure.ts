// Learned from: pub-toolshop (first-party /cdn-cgi/rum beacons and /cdn-cgi/challenge-platform posts).
// Pattern class: CDN / edge-network infrastructure endpoints served on the APP's own origin (so the
// third-party telemetry rule does not catch them). They carry browser performance timings or bot-challenge
// payloads, never business data, and must not be replayed or load-tested.
import type { Heuristic } from '../../engine/heuristic.ts';

const EDGE_PATHS = [
  /^\/cdn-cgi\//i, // Cloudflare (rum, challenge-platform, trace, beacon)
  /^\/_vercel\/(insights|speed-insights)\//i,
  /^\/\.well-known\/(vercel|cf)\//i,
  /^\/akam\//i, // Akamai mPulse / bot manager beacons
  /^\/(_fs|_dd|_sentry)\//i,
];

export const heuristic: Heuristic = {
  id: 'learned.request.edge-infrastructure',
  version: 1,
  kind: 'request',
  description:
    'CDN/edge infrastructure endpoints served on the app origin (e.g. /cdn-cgi/* RUM beacons and bot-challenge posts, edge analytics paths) are infrastructure traffic, not business API calls: excluded from replay, kept as sources.',
  classifyRequest({ req }) {
    if (EDGE_PATHS.some((r) => r.test(req.path))) return { exclude: true, reason: 'edge/CDN infrastructure endpoint', keepAsSource: true };
    return undefined;
  },
};
