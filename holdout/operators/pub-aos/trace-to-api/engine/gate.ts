// The gate: decides mechanically whether a candidate heuristic may join the library.
//   PASS requires: candidate fixtures (and all existing fixtures) pass with the candidate installed;
//   it settles something new on the corpus (GAIN); it changes/unsettles NOTHING that was settled before
//   (CHANGE/LOSS = conflicts) unless explicitly approved; and leave-one-row-out mispredictions do not increase.
//   SHADOW lists fields where the candidate also has a verified (different) answer but loses on precedence:
//   the overlap is reported so an operator can see where heuristics compete.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadLibrary, readRegistry, REGISTRY, SKILL_ROOT, type RegistryEntry } from './library.ts';
import { listCases, loadCase, settlementMap, writeGolden, cachedGolden } from './corpus.ts';
import type { PredictStats } from './predict.ts';
import { predict } from './predict.ts';
import { runFixtures } from './selftest.ts';
import type { Heuristic } from './heuristic.ts';

interface Diff {
  case: string;
  id: string;
  before: string;
  after: string;
}

export async function gateCommand(cmd: 'gate' | 'accept', flags: Record<string, string | true>) {
  const file = String(flags.candidate ?? '');
  const exp = String(flags.export ?? 'heuristic');
  if (!file || !fs.existsSync(file)) throw new Error('--candidate <file.ts> required');
  const abs = path.resolve(file);
  const mod = await import(pathToFileURL(abs).href);
  const h: Heuristic = mod[exp];
  if (!h) throw new Error(`export ${exp} not found in ${file}`);
  const problems: string[] = [];
  if (!/^learned\.[a-z0-9][a-z0-9.-]*$/.test(h.id)) problems.push(`id must look like "learned.<name>" (got ${h.id})`);
  if (!h.description || h.description.length < 20) problems.push('description must explain what pattern it settles (≥20 chars)');
  if ((h.kind === 'explainer' || h.kind === 'library') && !(h.fixtures && h.fixtures.length)) problems.push('explainer/library heuristics must ship ≥1 fixture (positive) — add a negative one too');
  const reg = readRegistry();
  if (reg.heuristics.some((e) => e.id === h.id) && cmd === 'gate') problems.push(`id ${h.id} already in the registry`);
  const before = typeof flags.before === 'string' ? flags.before : undefined;
  if (before && !reg.heuristics.some((e) => e.id === before)) problems.push(`--before ${before}: no such heuristic`);
  const entry: RegistryEntry = { id: h.id, module: abs, export: exp, origin: 'learned', before };

  // 1. fixtures with candidate installed
  const candLib = await loadLibrary({ candidate: entry });
  const fx = runFixtures(candLib);
  const fxFail = fx.filter((r) => !r.pass);

  // 2. corpus: base / candidate / candidate-first
  const cases = listCases();
  if (!cases.length) problems.push('corpus is empty — add the runs that motivated this heuristic with `t2a corpus add <results> --case <name>` first');
  const baseMaps: Record<string, Record<string, string>> = {};
  const basePred: Record<string, number> = {};
  const baseWrong: Record<string, string[]> = {}, candWrong: Record<string, string[]> = {};
  const drift: string[] = [];
  let lib = await loadLibrary();
  for (const c of cases) {
    // baseline = the stored golden when it was produced by exactly this engine + library (fingerprint match)
    const cached = cachedGolden(c, lib);
    if (cached) {
      baseMaps[c] = cached.settlement;
      baseWrong[c] = cached.pred.flatMap((s) => s.wrong);
      basePred[c] = cached.pred.reduce((a, s) => a + s.fields.wrong + s.steps.wrong + s.outcomes.wrong, 0);
      continue;
    }
    const { meta, runs, golden } = loadCase(c);
    baseMaps[c] = settlementMap(runs, lib, meta.allowOrigins);
    const bp = predict(runs, lib, { allowOrigins: meta.allowOrigins });
    baseWrong[c] = bp.flatMap((s) => s.wrong);
    basePred[c] = bp.reduce((a, s) => a + s.fields.wrong + s.steps.wrong + s.outcomes.wrong, 0);
    if (golden) for (const [k, v] of Object.entries(golden)) if (baseMaps[c][k] !== v) drift.push(`${c}: ${k} golden "${v}" now "${baseMaps[c][k] ?? '(gone)'}"`);
  }
  lib = await loadLibrary({ candidate: entry });
  const candMaps: Record<string, Record<string, string>> = {};
  const candPred: Record<string, number> = {};
  const candFull: Record<string, PredictStats[]> = {};
  for (const c of cases) {
    const { meta, runs } = loadCase(c);
    candMaps[c] = settlementMap(runs, lib, meta.allowOrigins);
    const cp = predict(runs, lib, { allowOrigins: meta.allowOrigins });
    candFull[c] = cp;
    candWrong[c] = cp.flatMap((s) => s.wrong);
    candPred[c] = cp.reduce((a, s) => a + s.fields.wrong + s.steps.wrong + s.outcomes.wrong, 0);
  }
  const firstOfKind = reg.heuristics.find((e) => kindOf(e.id) === h.kind)?.id;
  lib = await loadLibrary({ candidate: { ...entry, before: firstOfKind } });
  const firstMaps: Record<string, Record<string, string>> = {};
  for (const c of cases) {
    const { meta, runs } = loadCase(c);
    firstMaps[c] = settlementMap(runs, lib, meta.allowOrigins);
  }
  const gains: Diff[] = [], conflicts: Diff[] = [], shadows: Diff[] = [], resolved: Diff[] = [], excludedNow: Diff[] = [];
  for (const c of cases) {
    const ids = new Set([...Object.keys(baseMaps[c]), ...Object.keys(candMaps[c])]);
    for (const id of [...ids].sort()) {
      const b = baseMaps[c][id] ?? '(absent)';
      const a = candMaps[c][id] ?? '(absent)';
      if (a !== b) {
        const d = { case: c, id, before: b, after: a };
        if (!b.startsWith('settled') && a.startsWith('settled')) gains.push(d);
        else if (b === 'flagged' && a === '(absent)') resolved.push(d); // residue removed because the step is no longer replayed
        else if (a.startsWith('excluded') || (b.startsWith('settled') && a === '(absent)')) excludedNow.push(d);
        else conflicts.push(d);
      }
      const f = firstMaps[c][id] ?? '(absent)';
      if (a.startsWith('settled') && f.startsWith('settled') && f !== a) shadows.push({ case: c, id, before: a, after: f });
    }
  }
  const approve = typeof flags.approve === 'string' ? flags.approve : '';
  const approved = (d: Diff) => approve === 'all' || approve.split(',').includes(d.id);
  const unapproved = conflicts.filter((d) => !approved(d));
  const predWorse = cases.filter((c) => candPred[c] > basePred[c]);
  if (fxFail.length) problems.push(`${fxFail.length} fixture(s) fail with the candidate installed`);
  const fewerWrong = cases.some((c) => candPred[c] < basePred[c]);
  if (!gains.length && !resolved.length && !fewerWrong) problems.push('candidate settles or resolves nothing on the corpus (no GAIN/RESOLVED, no misprediction removed) — did you add the motivating runs to the corpus?');
  const ack = flags['ack-excluded'] === true;
  if (excludedNow.length && !ack) problems.push(`${excludedNow.length} item(s) stop being replayed (EXCLUDED) — check the list, then re-run with --ack-excluded`);
  if (unapproved.length) problems.push(`${unapproved.length} CONFLICT(s): previously settled items would change or unsettle — review, then fix the heuristic or re-run with --approve <ids|all>`);
  if (predWorse.length) problems.push(`leave-one-row-out mispredictions increase on: ${predWorse.map((c) => `${c} (${basePred[c]}→${candPred[c]})`).join(', ')}`);
  const pass = problems.length === 0;

  const L: string[] = [`# Gate report: \`${h.id}\` (${h.kind})`, '', `> ${h.description}`, '', `**Verdict: ${pass ? 'PASS' : 'FAIL'}**`, ''];
  if (problems.length) L.push(...problems.map((p) => '- ❌ ' + p), '');
  L.push(`Fixtures: ${fx.length - fxFail.length}/${fx.length} pass` + (fxFail.length ? '' : ' ✓'), '');
  for (const f of fxFail) L.push(`- FAIL ${f.heuristic} :: ${f.fixture} (expected ${f.expect}, got ${f.got})`);
  L.push('', '## Summary per corpus case', '', '| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |', '|---|---|---|---|---|---|');
  for (const c of cases) {
    const n = (xs: Diff[]) => xs.filter((d) => d.case === c).length;
    L.push(`| ${c} | ${n(gains)} | ${n(resolved)} | ${n(excludedNow)} | ${n(conflicts)} | ${n(shadows)} |`);
  }
  L.push('', `## GAIN — newly settled (${gains.length})`, '');
  for (const d of gains.slice(0, 60)) L.push(`- [${d.case}] \`${d.id}\`: ${d.before} → **${d.after}**`);
  if (gains.length > 60) L.push(`- … ${gains.length - 60} more`);
  L.push('', `## RESOLVED — residue removed because the step is no longer replayed (${resolved.length})`, '');
  for (const d of resolved.slice(0, 20)) L.push(`- [${d.case}] \`${d.id}\``);
  if (resolved.length > 20) L.push(`- … ${resolved.length - 20} more`);
  const exSteps = [...new Set(excludedNow.map((d) => d.case + ' ' + d.id.split('|')[1]))];
  L.push('', `## EXCLUDED — steps that will no longer be replayed (${exSteps.length} steps, ${excludedNow.length} items)`, '');
  for (const s of exSteps.slice(0, 40)) L.push(`- ${s}`);
  L.push('', `## CONFLICT — previously settled items that change (${conflicts.length})`, '');
  if (!conflicts.length) L.push('_none_');
  for (const d of conflicts.slice(0, 80)) L.push(`- ${approved(d) ? '(approved) ' : ''}[${d.case}] \`${d.id}\`: ${d.before} → **${d.after}**`);
  if (conflicts.length > 80) L.push(`- … ${conflicts.length - 80} more (all listed in the JSON report)`);
  L.push('', `## SHADOW — overlaps that precedence currently resolves (${shadows.length})`, '', '_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._', '');
  for (const d of shadows.slice(0, 50)) L.push(`- [${d.case}] \`${d.id}\`: keeps ${d.before}; candidate alone says ${d.after}`);
  L.push('', '## Leave-one-row-out mispredictions per case', '', '| Case | Before | After |', '|---|---|---|');
  for (const c of cases) L.push(`| ${c} | ${basePred[c]} | ${candPred[c]} |`);
  const newWrong = cases.flatMap((c) => candWrong[c].filter((w) => !baseWrong[c].includes(w)).map((w) => `[${c}] ${w}`));
  if (newWrong.length) {
    L.push('', `### New mispredictions with the candidate (${newWrong.length}) — false confidence it would introduce`, '');
    for (const w of newWrong.slice(0, 30)) L.push('- ' + w);
  }
  if (drift.length) L.push('', '## ⚠ Golden drift (library changed outside `t2a accept`)', '', ...drift.slice(0, 30).map((d) => '- ' + d));
  const report = L.join('\n') + '\n';
  const outDir = path.join(SKILL_ROOT, 'heuristics', 'gate-reports');
  fs.mkdirSync(outDir, { recursive: true });
  const rp = path.join(outDir, `${h.id}.${cmd}.md`);
  fs.writeFileSync(rp, report);
  fs.writeFileSync(rp.replace(/\.md$/, '.json'), JSON.stringify({ id: h.id, pass, problems, gains, resolved, excluded: excludedNow, conflicts, shadows, basePred, candPred, baseWrong, candWrong }, null, 1));
  console.log(report);
  console.log('report: ' + rp);
  if (cmd === 'gate' || !pass) return pass ? 0 : 2;

  // ---- accept
  const rationale = typeof flags.rationale === 'string' ? flags.rationale : '';
  if (rationale.length < 10) throw new Error('--rationale "<why this generalizes>" required for accept');
  const learnedDir = path.join(SKILL_ROOT, 'heuristics', 'learned');
  const dst = path.join(learnedDir, path.basename(abs));
  if (path.resolve(dst) !== abs) fs.copyFileSync(abs, dst);
  const newEntry: RegistryEntry & { kind: string } = { id: h.id, module: 'learned/' + path.basename(abs), export: exp, origin: 'learned', kind: h.kind, addedAt: new Date().toISOString(), rationale };
  const list = reg.heuristics.filter((e) => e.id !== h.id);
  const i = before ? list.findIndex((e) => e.id === before) : -1;
  if (i >= 0) list.splice(i, 0, newEntry);
  else list.push(newEntry);
  reg.heuristics = list;
  reg.libraryVersion += 1;
  fs.writeFileSync(REGISTRY, JSON.stringify(reg, null, 2) + '\n');
  const newLib = await loadLibrary();
  // the accepted library is exactly the gated candidate library: reuse its results as the new goldens
  const sameAsGated = JSON.stringify(newLib.entries.map((e) => e.id)) === JSON.stringify((await loadLibrary({ candidate: entry })).entries.map((e) => e.id));
  for (const c of cases) await writeGolden(c, newLib, sameAsGated ? { settlement: candMaps[c], pred: candFull[c] } : undefined);
  const cl = path.join(SKILL_ROOT, 'heuristics', 'CHANGELOG.md');
  const entryText = [
    `## v${reg.libraryVersion} — ${h.id} (${new Date().toISOString().slice(0, 10)})`,
    '',
    h.description,
    '',
    `- Rationale: ${rationale}`,
    `- Position: ${before ? 'before ' + before : 'end of list'}`,
    `- Gains: ${gains.length} settled, ${resolved.length} resolved by exclusion (${[...new Set([...gains, ...resolved].map((g) => g.case))].join(', ')})`,
    `- Excluded (acknowledged): ${excludedNow.length}`,
    `- Approved conflicts: ${conflicts.length}${conflicts.length ? ' — ' + conflicts.map((d) => d.id).join('; ') : ''}`,
    `- Shadow overlaps: ${shadows.length}`,
    '',
  ].join('\n');
  fs.appendFileSync(cl, (fs.existsSync(cl) ? '' : '# Heuristic library changelog\n\n') + entryText + '\n');
  console.log(`accepted ${h.id} → registry v${reg.libraryVersion}; goldens regenerated for ${cases.length} case(s); CHANGELOG updated`);
  return 0;
}

function kindOf(id: string): string {
  const e = readRegistry().heuristics.find((x) => x.id === id);
  if (e && e.origin === 'learned') return (e as any).kind ?? 'explainer';
  if (id.startsWith('core.lib')) return 'library';
  if (id.startsWith('core.request')) return 'request';
  if (id.startsWith('core.explain')) return 'explainer';
  if (id.startsWith('core.branch')) return 'branch';
  if (id.startsWith('core.poll')) return 'poll';
  return 'explainer';
}
