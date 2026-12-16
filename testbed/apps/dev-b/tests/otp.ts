// Test-side soft token: computes the same codes as the users' hardware tokens.
import * as crypto from 'node:crypto';

function b32decode(s: string): Buffer {
  const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const c of s.replace(/=+$/, '').toUpperCase()) {
    const v = a.indexOf(c);
    if (v >= 0) bits += v.toString(2).padStart(5, '0');
  }
  const out: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(out);
}
function hotp(key: Buffer, msg: Buffer, digits: number): string {
  const h = crypto.createHmac('sha1', key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const bin = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}
/** RFC 6238 TOTP, SHA-1, 30 s, 6 digits */
export function totp(secret: string, now = Date.now()): string {
  const b = Buffer.alloc(8);
  b.writeBigUInt64BE(BigInt(Math.floor(now / 30000)));
  return hotp(b32decode(secret), b, 6);
}
/** Token "SIGN" mode: HOTP over the ASCII challenge, 8 digits */
export function signChallenge(secret: string, challenge: string): string {
  return hotp(b32decode(secret), Buffer.from(challenge, 'ascii'), 8);
}
