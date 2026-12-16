// Request classification: static assets, telemetry, external origins.
import type { Heuristic } from '../../engine/heuristic.ts';

const STATIC_TYPES = new Set(['script', 'stylesheet', 'image', 'font', 'media', 'manifest', 'texttrack']);
const STATIC_EXT = /\.(js|mjs|css|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|otf|eot|map|mp4|webm|mp3|wasm)$/i;

export const staticAssets: Heuristic = {
  id: 'core.request.static',
  version: 1,
  kind: 'request',
  description: 'Static assets (scripts, styles, images, fonts, media) are not replayed, but stay available as value sources.',
  classifyRequest({ req }) {
    if (STATIC_TYPES.has(req.resourceType) || (req.method === 'GET' && STATIC_EXT.test(req.path)))
      return { exclude: true, reason: 'static asset (' + req.resourceType + ')', keepAsSource: true };
    return undefined;
  },
};

const VENDOR = /(google-analytics\.com|googletagmanager\.com|doubleclick\.net|analytics\.google\.com|segment\.(io|com)|mixpanel\.com|hotjar\.(com|io)|sentry\.io|nr-data\.net|newrelic\.com|datadoghq\.(com|eu)|browser-intake|clarity\.ms|facebook\.(net|com)\/tr|bat\.bing\.com|fullstory\.com|amplitude\.com|heap(analytics)?\.(io|com)|optimizely\.com|launchdarkly\.com\/(events|bulk)|cloudflareinsights\.com)/i;
const TELEMETRY_PATH = /\/(collect|beacon|telemetry|analytics|track(ing)?|events?|metrics|rum|log|logs|pixel)(\/|$)/i;

export const telemetry: Heuristic = {
  id: 'core.request.telemetry',
  version: 1,
  kind: 'request',
  description: 'Analytics/telemetry beacons (known vendors, sendBeacon pings, telemetry paths on non-first-party origins) are excluded.',
  classifyRequest({ req, firstParty }) {
    if (req.resourceType === 'ping') return { exclude: true, reason: 'telemetry (beacon/ping)' };
    if (VENDOR.test(req.url)) return { exclude: true, reason: 'telemetry (known vendor host)' };
    if (!firstParty(req.origin, req.path) && TELEMETRY_PATH.test(req.path)) return { exclude: true, reason: 'telemetry (third-party ' + req.origin + ')' };
    return undefined;
  },
};

export const external: Heuristic = {
  id: 'core.request.external',
  version: 1,
  kind: 'request',
  description: 'Requests to non-first-party origins are not replayed by default (D-71). Their responses stay visible as sources so dependencies on them get flagged.',
  classifyRequest({ req, firstParty }) {
    if (!firstParty(req.origin, req.path)) return { exclude: true, reason: 'external origin ' + req.origin + ' (not replayed by default)', keepAsSource: true };
    return undefined;
  },
};

export const mocked: Heuristic = {
  id: 'core.request.mocked',
  version: 1,
  kind: 'request',
  description: 'Requests fulfilled by test route mocks are not real backend behaviour and are never used.',
  classifyRequest({ req }) {
    if (req.mocked) return { exclude: true, reason: 'fulfilled by a test mock (page.route)', flag: true };
    return undefined;
  },
};
