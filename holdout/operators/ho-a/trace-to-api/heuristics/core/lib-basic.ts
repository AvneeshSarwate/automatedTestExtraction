// Library: pure transforms, generator kinds and clock formats available to every explanation.
import crypto from 'node:crypto';
import type { Heuristic } from '../../engine/heuristic.ts';
import { registerFn, registerGen, registerClock } from '../../engine/expr.ts';

const ID = 'core.lib.basic';
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');
const unb64 = (s: string) => {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(s) || s.length % 4) return undefined;
  const out = Buffer.from(s, 'base64').toString('utf8');
  return /[\u0000-\u0008�]/.test(out) ? undefined : out;
};

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'library',
  description: 'Basic 1-argument string transforms, uuid/hex generators and common clock formats.',
  register() {
    const fn = (name: string, apply: (s: string) => string | undefined, description: string) =>
      registerFn({ name, arity: 1, apply: ([s]) => apply(s), description, heuristic: ID });
    fn('upper', (s) => s.toUpperCase(), 'uppercase');
    fn('lower', (s) => s.toLowerCase(), 'lowercase');
    fn('trim', (s) => s.trim(), 'trim whitespace');
    fn('urlencode', (s) => encodeURIComponent(s), 'encodeURIComponent');
    fn('urldecode', (s) => {
      try {
        return decodeURIComponent(s.replace(/\+/g, ' '));
      } catch {
        return undefined;
      }
    }, 'decodeURIComponent (+ as space)');
    fn('b64', b64, 'base64 encode (utf8)');
    fn('unb64', unb64, 'base64 decode (utf8)');
    fn('b64url', (s) => b64(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), 'base64url encode');
    fn('toNumber', (s) => (s.trim() !== '' && !isNaN(Number(s)) ? String(Number(s)) : undefined), 'numeric canonical form');
    fn('jsonString', (s) => JSON.stringify(s), 'JSON string literal');
    registerFn({
      name: 'between',
      arity: 1,
      description: 'substring between constant delimiters (params.before/params.after)',
      heuristic: ID,
      apply: ([s], p) => {
        const before = String(p.before ?? '');
        const after = String(p.after ?? '');
        const i = s.indexOf(before);
        if (i < 0) return undefined;
        const start = i + before.length;
        const j = after ? s.indexOf(after, start) : s.length;
        return j < 0 ? undefined : s.slice(start, j);
      },
    });

    registerGen({
      kind: 'uuid',
      description: 'RFC 4122 UUID (crypto.randomUUID)',
      heuristic: ID,
      test: (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v),
      make: () => crypto.randomUUID(),
    });
    for (const n of [4, 8, 12, 16, 20, 24, 32, 48, 64]) {
      registerGen({
        kind: 'hex:' + n,
        description: n + ' random bytes, hex',
        heuristic: ID,
        test: (v) => new RegExp('^[0-9a-f]{' + 2 * n + '}$', 'i').test(v),
        make: () => crypto.randomBytes(n).toString('hex'),
      });
    }

    const tol = 10 * 60 * 1000;
    registerClock({
      format: 'iso',
      heuristic: ID,
      toleranceMs: tol,
      parse: (v) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/.test(v) ? Date.parse(v) : undefined),
      make: (ms) => new Date(ms).toISOString(),
    });
    registerClock({
      format: 'epochMs',
      heuristic: ID,
      toleranceMs: tol,
      parse: (v) => (/^1\d{12}$/.test(v) ? Number(v) : undefined),
      make: (ms) => String(ms),
    });
    registerClock({
      format: 'epochS',
      heuristic: ID,
      toleranceMs: tol,
      parse: (v) => (/^1\d{9}$/.test(v) ? Number(v) * 1000 : undefined),
      make: (ms) => String(Math.floor(ms / 1000)),
    });
    registerClock({
      format: 'httpDate',
      heuristic: ID,
      toleranceMs: tol,
      parse: (v) => (/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(v) ? Date.parse(v) : undefined),
      make: (ms) => new Date(ms).toUTCString(),
    });
    registerClock({
      format: 'ymd',
      heuristic: ID,
      toleranceMs: 36 * 3600 * 1000,
      parse: (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? Date.parse(v + 'T12:00:00Z') : undefined),
      make: (ms) => new Date(ms).toISOString().slice(0, 10),
    });
  },
};
