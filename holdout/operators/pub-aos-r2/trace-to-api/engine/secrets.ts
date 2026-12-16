// Optional, in-memory only: plaintext secrets from the team's own grid file, matched to the captured sha256.
// Lets the engine VERIFY secret-derived values (one-time codes, signatures keyed by a password) offline.
// The plaintext is attached as a NON-enumerable property, so it is never written to model/report/corpus files.
import fs from 'node:fs';
import type { Run } from './types.ts';
import { sha256 } from './expr.ts';

export function loadGridRows(file: string): Record<string, unknown>[] {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : Object.values(j).filter(Array.isArray).flat();
}

/** returns how many secret inputs were unsealed */
export function unsealSecrets(runs: Run[], gridFile: string): number {
  const rows = loadGridRows(gridFile);
  let n = 0;
  for (const run of runs)
    for (const [name, iv] of Object.entries(run.inputs)) {
      if (!iv.secret || !iv.sha256) continue;
      for (const row of rows) {
        const v = row[name];
        if (typeof v === 'string' && sha256(v) === iv.sha256) {
          Object.defineProperty(iv, 'plain', { value: v, enumerable: false });
          n++;
          break;
        }
      }
    }
  return n;
}

export const plainOf = (iv: unknown): string | undefined => (iv as { plain?: string }).plain;
