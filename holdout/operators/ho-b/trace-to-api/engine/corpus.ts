// Regression corpus: normalized, sanitized runs + the settlement the current library produced (golden).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Run } from './types.ts';
import { SKILL_ROOT, loadLibrary, type Library } from './library.ts';
import { ingestAll } from './ingest.ts';
import { settle } from './settle.ts';
import { predict } from './predict.ts';
import { sha256, exprStr } from './expr.ts';
import { predStr } from './settle.ts';

export const CORPUS = path.join(SKILL_ROOT, 'corpus');

export interface CaseMeta {
  name: string;
  addedAt: string;
  runs: number;
  allowOrigins: string[];
  note?: string;
}

/** Flatten a settlement into comparable items: id -> "settled: <expr>" | "flagged" */
export function settlementMap(runs: Run[], lib: Library, allowOrigins: string[]): Record<string, string> {
  const res = settle(runs, lib, { allowOrigins });
  const m: Record<string, string> = {};
  for (const f of res.model.flows) {
    for (const s of f.steps) {
      for (const x of s.fields) m[`${f.flowId}|${s.id}|${x.field}`] = x.status === 'settled' ? 'settled: ' + exprStr(x.explanation!.expr) : 'flagged';
      if (s.condition && s.condition.status !== 'always') m[`${f.flowId}|${s.id}|<branch>`] = s.condition.status === 'settled' ? 'settled: ' + predStr(s.condition.predicate) : 'flagged';
      if (s.poll) m[`${f.flowId}|${s.id}|<poll>`] = s.poll.until ? 'settled: ' + predStr(s.poll.until) : s.poll.heuristic === 'fixed-repeat' ? 'settled: fixed ' + s.poll.minCount : 'flagged';
    }
    for (const o of f.outcomes) m[`${f.flowId}|<outcome>|${o.name}`] = o.status === 'settled' ? 'settled: ' + exprStr(o.source!) : 'flagged';
    for (const e of f.excluded) m[`${f.flowId}|${e.step}|<excluded>`] = 'excluded: ' + e.reason.replace(/ \[.*\]$/, '');
  }
  return m;
}

export function loadCase(name: string): { meta: CaseMeta; runs: Run[]; golden: Record<string, string> | null; goldenPrediction: any } {
  const dir = path.join(CORPUS, name);
  const meta: CaseMeta = JSON.parse(fs.readFileSync(path.join(dir, 'case.json'), 'utf8'));
  const runs: Run[] = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, 'runs.json.gz'))).toString('utf8'));
  const g = path.join(dir, 'golden.json');
  const golden = fs.existsSync(g) ? JSON.parse(fs.readFileSync(g, 'utf8')) : null;
  const gp = path.join(dir, 'golden-prediction.json');
  return { meta, runs, golden: golden?.settlement ?? null, goldenPrediction: fs.existsSync(gp) ? JSON.parse(fs.readFileSync(gp, 'utf8')) : null };
}

export function listCases(): string[] {
  if (!fs.existsSync(CORPUS)) return [];
  return fs.readdirSync(CORPUS).filter((d) => fs.existsSync(path.join(CORPUS, d, 'case.json'))).sort();
}

/** Replace plaintext secrets (identified via the capture's sha256) with stable placeholders. */
export function sanitize(run: Run): Run {
  const r: Run = JSON.parse(JSON.stringify(run));
  const secrets = Object.entries(r.inputs).filter(([, v]) => v.secret && v.sha256);
  if (!secrets.length) return r;
  const found = new Map<string, string>(); // plaintext -> placeholder
  const scan = (s: string | null | undefined) => {
    if (!s) return;
    const tokens = new Set<string>([s, ...s.split(/[&=;,"'\s:{}\[\]]+/)]);
    for (const tok of tokens) {
      for (const cand of [tok, safeDecode(tok)])
        for (const [name, v] of secrets) if (cand && sha256(cand) === v.sha256) found.set(cand, '«secret:' + name + '»');
    }
  };
  for (const q of r.requests) {
    scan(q.reqBody?.text);
    q.query.forEach(([, v]) => scan(v));
    q.reqHeaders.forEach(([, v]) => scan(v));
  }
  if (!found.size) return r;
  const rep = (s: string) => {
    let out = s;
    for (const [plain, ph] of found) out = out.split(plain).join(ph).split(encodeURIComponent(plain)).join(ph);
    return out;
  };
  for (const q of r.requests) {
    if (q.reqBody?.text) q.reqBody.text = rep(q.reqBody.text);
    q.query = q.query.map(([k, v]) => [k, rep(v)]);
    q.reqHeaders = q.reqHeaders.map(([k, v]) => [k, rep(v)]);
    q.url = rep(q.url);
    if (q.respBody?.text) q.respBody.text = rep(q.respBody.text);
  }
  for (const [name, v] of secrets) {
    const ph = [...found.values()].find((p) => p === '«secret:' + name + '»');
    if (ph) r.inputs[name] = { secret: true, sha256: sha256(ph), length: ph.length };
  }
  return r;
}
const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Trim very large bodies (e.g. JS bundles) to keep the corpus small; they stay usable as sources up to the cap. */
function slim(run: Run): Run {
  for (const q of run.requests) if (q.respBody?.text && q.respBody.text.length > 262144) q.respBody.text = q.respBody.text.slice(0, 262144);
  return run;
}

export async function writeGolden(name: string, lib: Library) {
  const { meta, runs } = loadCase(name);
  const settlement = settlementMap(runs, lib, meta.allowOrigins);
  fs.writeFileSync(path.join(CORPUS, name, 'golden.json'), JSON.stringify({ library: lib.entries.map((e) => e.id), settlement }, null, 1));
  const pred = predict(runs, lib, { allowOrigins: meta.allowOrigins }).map(({ wrong, ...s }) => ({ ...s, wrongCount: wrong.length }));
  fs.writeFileSync(path.join(CORPUS, name, 'golden-prediction.json'), JSON.stringify(pred, null, 1));
}

export async function corpusCommand(pos: string[], flags: Record<string, string | true>) {
  const sub = pos[0];
  if (sub === 'list') {
    for (const c of listCases()) {
      const { meta } = loadCase(c);
      console.log(`${c}\t${meta.runs} runs\tadded ${meta.addedAt}${meta.note ? '\t' + meta.note : ''}`);
    }
    return 0;
  }
  if (sub === 'add') {
    const name = String(flags.case ?? '');
    if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name)) throw new Error('--case <name> required (letters, digits, . _ -)');
    const runs = ingestAll(pos.slice(1)).map(sanitize).map(slim);
    if (!runs.length) throw new Error('no runs found');
    const dir = path.join(CORPUS, name);
    fs.mkdirSync(dir, { recursive: true });
    for (const r of runs) r.dir = 'corpus:' + name + '/' + r.runId;
    fs.writeFileSync(path.join(dir, 'runs.json.gz'), zlib.gzipSync(JSON.stringify(runs)));
    const meta: CaseMeta = { name, addedAt: new Date().toISOString(), runs: runs.length, allowOrigins: typeof flags['allow-origin'] === 'string' ? (flags['allow-origin'] as string).split(',') : [], note: typeof flags.note === 'string' ? flags.note : undefined };
    fs.writeFileSync(path.join(dir, 'case.json'), JSON.stringify(meta, null, 1));
    await writeGolden(name, await loadLibrary());
    console.log(`corpus case ${name}: ${runs.length} runs (secrets replaced by placeholders); golden written with current library`);
    return 0;
  }
  if (sub === 'regolden') {
    const reason = typeof flags.reason === 'string' ? flags.reason : '';
    if (reason.length < 10) throw new Error('--reason "<what changed in the core and why>" required');
    const lib = await loadLibrary();
    for (const c of listCases()) {
      const before = loadCase(c).golden ?? {};
      await writeGolden(c, lib);
      const after = loadCase(c).golden ?? {};
      const changed = Object.keys({ ...before, ...after }).filter((k) => before[k] !== after[k]);
      console.log(`${c}: ${changed.length} golden item(s) changed`);
      for (const k of changed.slice(0, 15)) console.log(`  ${k}: ${before[k] ?? '(absent)'} → ${after[k] ?? '(absent)'}`);
    }
    const cl = path.join(SKILL_ROOT, 'heuristics', 'CHANGELOG.md');
    fs.appendFileSync(cl, (fs.existsSync(cl) ? '' : '# Heuristic library changelog\n\n') + `## core change — ${new Date().toISOString().slice(0, 10)}\n\n${reason}\n\n`);
    return 0;
  }
  console.log('usage: t2a corpus add <results-dir> --case <name> [--allow-origin o] [--note "..."] | t2a corpus list');
  return 1;
}
