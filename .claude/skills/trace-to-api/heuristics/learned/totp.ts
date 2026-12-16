// Learned from: dev-b (MFA step: a 6-digit one-time code typed by the test, derived from a secret grid input).
// Pattern class: RFC 6238 TOTP codes (authenticator apps; HMAC-SHA1/256/512 over a time step) computed from a
// secret seed. Offline verification needs the seed's plaintext — supplied in memory via `--grid` (never persisted);
// without it the field stays flagged. Replay computes the code from the secret at send time.
import crypto from 'node:crypto';
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.totp';

function base32(s: string): Buffer | undefined {
  const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = s.toUpperCase().replace(/[\s=-]/g, '');
  if (!/^[A-Z2-7]+$/.test(clean)) return undefined;
  let bits = '';
  for (const c of clean) bits += a.indexOf(c).toString(2).padStart(5, '0');
  const out: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(out);
}

export function totp(secret: string, ms: number, p: { period?: number; digits?: number; algo?: string; enc?: string } = {}): string | undefined {
  const key = p.enc === 'ascii' ? Buffer.from(secret, 'utf8') : p.enc === 'hex' ? Buffer.from(secret, 'hex') : base32(secret);
  if (!key || !key.length) return undefined;
  const period = p.period ?? 30, digits = p.digits ?? 6;
  const ctr = Buffer.alloc(8);
  ctr.writeBigUInt64BE(BigInt(Math.floor(ms / 1000 / period)));
  const h = crypto.createHmac(p.algo ?? 'sha1', key).update(ctr).digest();
  const o = h[h.length - 1] & 15;
  const code = ((h.readUInt32BE(o) & 0x7fffffff) % 10 ** digits).toString().padStart(digits, '0');
  return code;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A 6–8 digit field is a TOTP one-time code (RFC 6238) of a secret grid input at the request time. Needs the secret in memory (`--grid`) to verify; replay computes it live.',
  register() {
    registerFn({
      name: 'totp',
      arity: 2,
      heuristic: ID,
      description: 'TOTP code of secret (arg 2) at time (arg 1, epoch ms); params {period, digits, algo, enc}',
      apply: ([ms, secret], p) => (/^\d+(\.\d+)?$/.test(ms) ? totp(secret, Number(ms), p as any) : undefined),
    });
  },
  propose(f) {
    const o = f.obs[0];
    if (!/^\d{6,8}$/.test(o.value)) return [];
    const out: Candidate[] = [];
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      // secret seeds need their plaintext unsealed from the grid; a seed given as a plain grid value works directly
      const plain = iv.secret ? (iv as { plain?: string }).plain : iv.value == null ? undefined : String(iv.value);
      if (plain === undefined || plain.length < 8) continue;
      for (const algo of ['sha1', 'sha256', 'sha512'])
        for (const enc of ['base32', 'ascii', 'hex'])
          for (const period of [30, 60]) {
            const p = { period, digits: o.value.length, algo, enc };
            // the code is produced when the test reads it, shortly before the request: allow one step back
            const hit = [0, -1].find((k) => totp(plain, o.req.t + k * period * 1000, p) === o.value);
            if (hit === undefined) continue;
            out.push({
              expr: { op: 'fn', fn: 'totp', args: [{ op: 'clock', format: 'epochMs', offsetMs: hit * period * 1000 }, { op: 'input', name }], params: p },
              class: 'clock',
              note: 'one-time code from secret ' + name,
            });
          }
    }
    return out;
  },
  fixtures: [
    {
      name: 'RFC 6238 test vector (SHA1, 8 digits, T=59s)',
      runs: [
        { value: '94287082', inputs: { seed: '12345678901234567890' }, t: 59000 },
        { value: '07081804', inputs: { seed: '12345678901234567890' }, t: 1111111109000 },
      ],
      expect: 'totp(clock:epochMs, input.seed; {"period":30,"digits":8,"algo":"sha1","enc":"ascii"})',
    },
    {
      name: 'random digits are not a code of the seed',
      runs: [
        { value: '12345678', inputs: { seed: '12345678901234567890' }, t: 59000 },
        { value: '87654321', inputs: { seed: '12345678901234567890' }, t: 1111111109000 },
      ],
      expect: null,
    },
  ],
};
