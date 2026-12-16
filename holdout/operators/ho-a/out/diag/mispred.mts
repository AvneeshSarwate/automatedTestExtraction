// operator diagnostic: list leave-one-row-out mispredictions per corpus case with a candidate installed (read-only)
import path from 'node:path';
const root = process.argv[2], cand = process.argv[3], before = process.argv[4];
const { loadLibrary } = await import(path.join(root, 'engine/library.ts'));
const { listCases, loadCase } = await import(path.join(root, 'engine/corpus.ts'));
const { predict, predictReport } = await import(path.join(root, 'engine/predict.ts'));
const id = cand ? (await import(path.resolve(cand))).heuristic.id : '';
const lib = await loadLibrary(cand ? { candidate: { id, module: path.resolve(cand), export: 'heuristic', origin: 'learned', before } } : {});
for (const c of listCases()) {
  const { meta, runs } = loadCase(c);
  const rep = predictReport(predict(runs, lib, { allowOrigins: meta.allowOrigins }));
  const m = rep.split('\n').filter((l) => l.startsWith('- ['));
  console.log('## ' + c + ' (' + m.length + ')'); for (const l of m) console.log(l.slice(0, 400));
}
