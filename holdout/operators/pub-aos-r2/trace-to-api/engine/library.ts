import crypto from 'node:crypto';
// Loads the heuristic library in registry precedence order (optionally with a candidate heuristic).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Heuristic } from './heuristic.ts';
import { FNS, GENS, GEN_FAMILIES, CLOCKS } from './expr.ts';

export const SKILL_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const REGISTRY = path.join(SKILL_ROOT, 'heuristics', 'registry.json');

export interface RegistryEntry {
  id: string;
  module: string;
  export: string;
  origin: 'core' | 'learned';
  addedAt?: string;
  addedBy?: string;
  rationale?: string;
  /** insert position hint used by accept: before this id */
  before?: string;
}
export interface Registry {
  comment?: string;
  libraryVersion: number;
  heuristics: RegistryEntry[];
}

export interface Library {
  heuristics: Heuristic[];
  version: string;
  entries: RegistryEntry[];
  /** hash of the engine sources + every heuristic module's content, in precedence order: equal fingerprint ⇒
   *  identical settlement results, so stored goldens can stand in for recomputation */
  fingerprint: string;
}

export function readRegistry(): Registry {
  return JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));
}

export async function loadLibrary(opts: { candidate?: RegistryEntry; without?: string[] } = {}): Promise<Library> {
  const reg = readRegistry();
  let entries = reg.heuristics.filter((e) => !(opts.without ?? []).includes(e.id));
  if (opts.candidate) {
    entries = entries.filter((e) => e.id !== opts.candidate!.id);
    const i = opts.candidate.before ? entries.findIndex((e) => e.id === opts.candidate!.before) : -1;
    if (i >= 0) entries.splice(i, 0, opts.candidate);
    else entries.push(opts.candidate);
  }
  FNS.clear();
  GENS.clear();
  GEN_FAMILIES.clear();
  CLOCKS.clear();
  const heuristics: Heuristic[] = [];
  for (const e of entries) {
    const modPath = path.isAbsolute(e.module) ? e.module : path.join(SKILL_ROOT, 'heuristics', e.module);
    const mod = await import(pathToFileURL(modPath).href);
    const h: Heuristic = mod[e.export];
    if (!h) throw new Error(`registry entry ${e.id}: export ${e.export} not found in ${e.module}`);
    if (h.id !== e.id) throw new Error(`registry entry ${e.id}: module exports heuristic with id ${h.id}`);
    heuristics.push(h);
  }
  for (const h of heuristics) h.register?.();
  const hash = crypto.createHash('sha256');
  const engineDir = path.join(SKILL_ROOT, 'engine');
  for (const f of fs.readdirSync(engineDir).filter((f) => f.endsWith('.ts')).sort()) hash.update(f + '\0' + fs.readFileSync(path.join(engineDir, f)));
  for (const e of entries) {
    const modPath = path.isAbsolute(e.module) ? e.module : path.join(SKILL_ROOT, 'heuristics', e.module);
    hash.update(e.id + '\0' + e.export + '\0' + fs.readFileSync(modPath));
  }
  const fingerprint = hash.digest('hex').slice(0, 16);
  const version = reg.libraryVersion + '+' + entries.map((e) => e.id).length + (opts.candidate ? '+candidate:' + opts.candidate.id : '');
  return { heuristics, version, entries, fingerprint };
}
