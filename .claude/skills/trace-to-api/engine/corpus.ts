// Regression corpus: normalized, sanitized runs + the settlement the current library produced (golden).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Run } from './types.ts';
import { SKILL_ROOT, loadLibrary, type Library } from './library.ts';
import { ingestAll } from './ingest.ts';
import { settle } from './settle.ts';
import { predict, type PredictStats } from './predict.ts';
import { sha256, exprStr } from './expr.ts';
import { predStr, setDecisions, type Decisions } from './settle.ts';
import { unsealSecrets } from './secrets.ts';

export const CORPUS = path.join(SKILL_ROOT, 'corpus');

export interface CaseMeta {
  name: string;
  addedAt: string;
  runs: number;
  allowOrigins: string[];
  note?: string;
  /** path to the team's grid file (NOT copied): lets gate/regolden verify secret-derived values in memory */
  gridFile?: string;
  /** operator decisions.json content in force for this case */
  decisions?: Decisions;
}

/** Flatten a settlement into comparable items: id -> "settled: <expr>" | "flagged" */
export function settlementMap(runs: Run[], lib: Library, allowOrigins: string[]): Record<string, string> {
  const res = settle(runs, lib, { allowOrigins });
  const m: Record<string, string> = {};
  for (const f of res.model.flows) {
    for (const s of f.steps) {
      for (const x of s.fields) m[`${f.flowId}|${s.id}|${x.field}`] = x.status === 'settled' ? 'settled: ' + exprStr(x.explanation!.expr) : 'flagged';
      if (s.condition && s.condition.status !== 'always') m[`${f.flowId}|${s.id}|<branch>`] = s.condition.status === 'settled' ? 'settled: ' + predStr(s.condition.predicate) : 'flagged';
      for (const [k, v] of (s.variants ?? []).entries()) m[`${f.flowId}|${s.id}|<shape ${k + 1}>`] = v.when.status === 'settled' ? 'settled: ' + predStr(v.when.predicate) : 'flagged';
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
  const m0: CaseMeta = JSON.parse(fs.readFileSync(path.join(dir, 'case.json'), 'utf8'));
  if (m0.gridFile && fs.existsSync(m0.gridFile)) unsealSecrets(runs, m0.gridFile);
  setDecisions(m0.decisions ?? {}); // the case's computations run right after loading it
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
/** plaintext → placeholder for every secret grid input found in a run's traffic (matched by its captured sha256;
 *  also inside Basic credentials) plus any plaintext unsealed from the grid */
export function findSecrets(run: Run): Map<string, string> {
  const secrets = Object.entries(run.inputs).filter(([, v]) => v.secret && v.sha256);
  const found = new Map<string, string>();
  for (const [name, iv] of secrets) {
    const plain = (iv as { plain?: string }).plain;
    if (plain) found.set(plain, '«secret:' + name + '»');
  }
  if (!secrets.length) return found;
  const scan = (s: string | null | undefined) => {
    if (!s) return;
    const tokens = new Set<string>([s, ...s.split(/[&=;,"'\s:{}\[\]<>]+/)]);
    for (const tok of tokens) {
      for (const cand of [tok, safeDecode(tok)])
        for (const [name, v] of secrets) if (cand && sha256(cand) === v.sha256) found.set(cand, '«secret:' + name + '»');
    }
  };
  for (const q of run.requests) {
    scan(q.reqBody?.text);
    for (const [, v] of new URLSearchParams(q.reqBody?.text ?? '')) scan(v); // form-encoded secrets (+, %21 …)
    q.query.forEach(([, v]) => scan(v));
    q.reqHeaders.forEach(([, v]) => {
      scan(v);
      const b = /^Basic\s+(\S+)/i.exec(v); // user:password inside base64
      if (b) scan(Buffer.from(b[1], 'base64').toString('utf8'));
    });
  }
  return found;
}

/** replace whole tokens only (raw / URL-encoded / form-encoded): a short secret (e.g. a 3-digit CVC) must not be
 *  replaced inside an unrelated id. Basic credentials that contain a secret are replaced as a whole. */
export function maskText(s: string, found: Map<string, string>): string {
  if (!found.size) return s;
  let out = s.replace(/\bBasic\s+([A-Za-z0-9+\/=]{4,})/g, (m, b64) => {
    const dec = Buffer.from(b64, 'base64').toString('utf8');
    return [...found.keys()].some((p) => dec.split(':').includes(p)) ? 'Basic «secret:credentials»' : m;
  });
  for (const [plain, ph] of found)
    for (const form of new Set([plain, encodeURIComponent(plain), new URLSearchParams({ x: plain }).toString().slice(2)])) {
      const esc = form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, 'g'), ph);
    }
  return out;
}

export function sanitize(run: Run): Run {
  const r: Run = JSON.parse(JSON.stringify(run)); // (unsealed plaintext secrets are non-enumerable: never copied)
  const secrets = Object.entries(r.inputs).filter(([, v]) => v.secret && v.sha256);
  if (!secrets.length) return r;
  const found = findSecrets(run);
  if (!found.size) return r;
  const rep = (s: string) => maskText(s, found);
  for (const q of r.requests) {
    if (q.reqBody?.text) q.reqBody.text = rep(q.reqBody.text);
    q.query = q.query.map(([k, v]) => [k, rep(v)]);
    q.reqHeaders = q.reqHeaders.map(([k, v]) => [k, rep(v)]);
    q.url = rep(q.url);
    if (q.respBody?.text) q.respBody.text = rep(q.respBody.text);
  }
  for (const [name] of secrets) {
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

/** Card numbers (Luhn-valid 13–19 digits, optionally grouped) are masked even when the test did not declare them
 *  secret — keeping the last 4 digits and length so formats stay recognisable. */
export function maskPans(run: Run): Run {
  const luhn = (d: string) => {
    let sum = 0;
    for (let i = 0; i < d.length; i++) {
      let n = Number(d[d.length - 1 - i]);
      if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
      sum += n;
    }
    return sum % 10 === 0;
  };
  const mask = (s: string) =>
    s.replace(/(?<![\d])(\d[ -]?){12,18}\d(?![\d])/g, (m) => {
      const d = m.replace(/[ -]/g, '');
      if (d.length < 13 || d.length > 19 || !luhn(d) || /^(\d)\1+$/.test(d) || /^1[5-9]\d{11}$/.test(d)) return m; // skip epoch-ms-like
      let k = 0;
      return m.replace(/\d/g, (c) => (k++ < d.length - 4 ? '0' : c));
    });
  for (const q of run.requests) {
    if (q.reqBody?.text) q.reqBody.text = mask(q.reqBody.text);
    if (q.respBody?.text) q.respBody.text = mask(q.respBody.text);
    q.url = mask(q.url);
    q.query = q.query.map(([k, v]) => [k, mask(v)]);
  }
  for (const iv of Object.values(run.inputs)) if (!iv.secret && typeof iv.value === 'string') iv.value = mask(iv.value);
  for (const e of run.events) for (const k of Object.keys(e)) if (typeof (e as any)[k] === 'string') (e as any)[k] = mask((e as any)[k]);
  return run;
}

/** Trim very large bodies (e.g. JS bundles) to keep the corpus small; they stay usable as sources up to the cap. */
function slim(run: Run): Run {
  for (const q of run.requests) if (q.respBody?.text && q.respBody.text.length > 262144) q.respBody.text = q.respBody.text.slice(0, 262144);
  return run;
}

/** golden = settlement + leave-one-row-out prediction of a case under one library (identified by fingerprint).
 *  `pre` lets a caller that already computed them (the gate) write them without recomputing. */
export async function writeGolden(name: string, lib: Library, pre?: { settlement: Record<string, string>; pred: PredictStats[] }) {
  let settlement = pre?.settlement, pred = pre?.pred;
  if (!settlement || !pred) {
    const { meta, runs } = loadCase(name);
    settlement = settlementMap(runs, lib, meta.allowOrigins);
    pred = predict(runs, lib, { allowOrigins: meta.allowOrigins });
  }
  fs.writeFileSync(path.join(CORPUS, name, 'golden.json'), JSON.stringify({ library: lib.entries.map((e) => e.id), fingerprint: lib.fingerprint, settlement }, null, 1));
  fs.writeFileSync(path.join(CORPUS, name, 'golden-prediction.json'), JSON.stringify(pred.map(slimPred), null, 1));
}
/** stored prediction form: counts + the misprediction texts (needed by the gate's "new mispredictions" list) */
export const slimPred = ({ wrong, ...s }: PredictStats) => ({ ...s, wrongCount: wrong.length, wrong });

/** the stored golden if it was produced by exactly this engine + library, else null */
export function cachedGolden(name: string, lib: Library): { settlement: Record<string, string>; pred: ReturnType<typeof slimPred>[] } | null {
  const dir = path.join(CORPUS, name);
  try {
    const g = JSON.parse(fs.readFileSync(path.join(dir, 'golden.json'), 'utf8'));
    const p = JSON.parse(fs.readFileSync(path.join(dir, 'golden-prediction.json'), 'utf8'));
    if (g.fingerprint !== lib.fingerprint || !Array.isArray(p) || p.some((x: any) => !Array.isArray(x.wrong))) return null;
    return { settlement: g.settlement, pred: p };
  } catch {
    return null;
  }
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
    const runs = ingestAll(pos.slice(1)).map(sanitize).map(maskPans).map(slim);
    if (!runs.length) throw new Error('no runs found');
    const dir = path.join(CORPUS, name);
    fs.mkdirSync(dir, { recursive: true });
    for (const r of runs) r.dir = 'corpus:' + name + '/' + r.runId;
    fs.writeFileSync(path.join(dir, 'runs.json.gz'), zlib.gzipSync(JSON.stringify(runs)));
    const meta: CaseMeta = { name, addedAt: new Date().toISOString(), runs: runs.length, allowOrigins: typeof flags['allow-origin'] === 'string' ? (flags['allow-origin'] as string).split(',') : [], note: typeof flags.note === 'string' ? flags.note : undefined, gridFile: typeof flags.grid === 'string' ? path.resolve(flags.grid) : undefined, decisions: typeof flags.decisions === 'string' ? JSON.parse(fs.readFileSync(flags.decisions, 'utf8')) : undefined };
    fs.writeFileSync(path.join(dir, 'case.json'), JSON.stringify(meta, null, 1));
    await writeGolden(name, await loadLibrary());
    console.log(`corpus case ${name}: ${runs.length} runs (secrets replaced by placeholders); golden written with current library`);
    return 0;
  }
  if (sub === 'verify') {
    // the current engine + library must reproduce every stored golden exactly (use after refactors/optimizations)
    const lib = await loadLibrary();
    let bad = 0;
    for (const c of listCases()) {
      const t0 = Date.now();
      const { meta, runs, golden, goldenPrediction } = loadCase(c);
      const now = settlementMap(runs, lib, meta.allowOrigins);
      const diff = Object.keys({ ...golden, ...now }).filter((k) => (golden ?? {})[k] !== now[k]);
      const t1 = Date.now();
      const pred = predict(runs, lib, { allowOrigins: meta.allowOrigins }).map(slimPred);
      const strip = (xs: any[]) => JSON.stringify((xs ?? []).map(({ wrong, ...r }: any) => r));
      const predSame = strip(pred) === strip(goldenPrediction);
      console.log(`${c}: settlement ${diff.length ? diff.length + ' item(s) differ' : 'identical'} (${t1 - t0} ms) · prediction ${predSame ? 'identical' : 'DIFFERS'} (${Date.now() - t1} ms)`);
      for (const k of diff.slice(0, 10)) console.log(`  ${k}: ${(golden ?? {})[k] ?? '(absent)'} → ${now[k] ?? '(absent)'}`);
      if (diff.length || !predSame) bad++;
    }
    return bad ? 2 : 0;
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
  console.log('usage: t2a corpus add <results-dir> --case <name> [--allow-origin o] [--grid grid.json] [--decisions decisions.json] [--note "..."] | t2a corpus list | t2a corpus regolden --reason "..."');
  return 1;
}
