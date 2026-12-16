import { setDecisions } from './settle.ts';
import { unsealSecrets } from './secrets.ts';
// Offline generalization check: leave one grid ROW out, settle on the rest, predict the held-out runs.
// "wrong" = a settled explanation that predicts a different value than the UI actually sent. That is the
// failure that matters most (false confidence). "unpredicted" = flagged in the model (honest gap).
import fs from 'node:fs';
import path from 'node:path';
import type { Run, Model, FlowModel } from './types.ts';
import type { Library } from './library.ts';
import { settle, align, RunIndex, ctxFor, evalPredicate, predStr } from './settle.ts';
import { evaluate, matches, exprStr } from './expr.ts';
import { requestFields } from './values.ts';
import { ingestAll } from './ingest.ts';
import { loadLibrary } from './library.ts';

export interface PredictStats {
  flowId: string;
  rows: number;
  heldOutRuns: number;
  fields: { correct: number; wrong: number; unpredicted: number; missing: number };
  steps: { correct: number; wrong: number; unknown: number; unmodeled: number };
  novelRuns: number; // held-out runs whose path no training row took (not scorable)
  outcomes: { correct: number; wrong: number; unpredicted: number };
  wrong: string[];
  note?: string;
}

export function predict(runs: Run[], lib: Library, opts: { allowOrigins?: string[] } = {}): PredictStats[] {
  const cached = (r: Run) => {
    let c = cache.get(r.runId);
    if (!c) {
      const inst = align(r, lib, opts);
      c = { inst, idx: new RunIndex(r, inst) };
      cache.set(r.runId, c);
    }
    return c;
  };
  const flows = new Map<string, Run[]>();
  for (const r of runs.filter((r) => r.status === 'passed')) (flows.get(r.flowId) ?? flows.set(r.flowId, []).get(r.flowId)!).push(r);
  const out: PredictStats[] = [];
  // alignment and source index depend only on the run (+ library/options): build once, reuse in every fold
  const cache = new Map<string, { inst: ReturnType<typeof align>; idx: RunIndex }>();
  opts = { ...opts, cache } as typeof opts;
  for (const [flowId, fr] of [...flows.entries()].sort()) {
    const rows = [...new Set(fr.map((r) => r.rowId))].sort();
    const st: PredictStats = {
      flowId,
      rows: rows.length,
      heldOutRuns: 0,
      fields: { correct: 0, wrong: 0, unpredicted: 0, missing: 0 },
      steps: { correct: 0, wrong: 0, unknown: 0, unmodeled: 0 },
      novelRuns: 0,
      outcomes: { correct: 0, wrong: 0, unpredicted: 0 },
      wrong: [],
    };
    if (rows.length < 3) {
      st.note = 'fewer than 3 grid rows — leave-one-row-out needs ≥3';
      out.push(st);
      continue;
    }
    for (const row of rows) {
      const train = fr.filter((r) => r.rowId !== row);
      const test = fr.filter((r) => r.rowId === row);
      const res = settle(train, lib, opts);
      const flow = res.model.flows.find((f) => f.flowId === flowId);
      if (!flow) continue;
      const sig = (r: Run) => cached(r).inst.filter((i) => i.role !== 'source').map((i) => i.stepId).join(' ');
      const trainSigs = new Set(train.map(sig));
      for (const run of test) {
        st.heldOutRuns++;
        if (!trainSigs.has(sig(run))) {
          st.novelRuns++;
          continue;
        }
        scoreRun(run, flow, cached(run), st);
      }
    }
    out.push(st);
  }
  return out;
}

function scoreRun(run: Run, flow: FlowModel, c: { inst: ReturnType<typeof align>; idx: RunIndex }, st: PredictStats) {
  const { inst, idx } = c;
  const modeled = new Set(flow.steps.map((s) => s.id));
  for (const i of inst) if (i.role !== 'source' && !modeled.has(i.stepId)) {
    st.steps.unmodeled++;
    st.wrong.length < 50 && st.wrong.push(`[${run.runId}] unmodeled step ${i.stepId} (never seen in training rows)`);
  }
  const prior: typeof flow.steps = [];
  for (const s of flow.steps) {
    const me = inst.find((i) => i.stepId === s.id && i.role !== 'source');
    const actual = !!me;
    let predicted: boolean | undefined = true;
    if (s.condition?.status === 'settled') {
      const t = me ? me.attempts[0].t : nextT(inst, prior, run);
      predicted = evalPredicate(s.condition.predicate, ctxFor(idx, t));
    } else if (s.condition?.status === 'flagged') predicted = undefined;
    if (predicted === undefined) st.steps.unknown++;
    else if (predicted === actual) st.steps.correct++;
    else {
      st.steps.wrong++;
      st.wrong.push(`[${run.runId}] step ${s.id}: predicted ${predicted ? 'present' : 'absent'}, was ${actual ? 'present' : 'absent'}${s.condition?.status === 'settled' ? ' (' + predStr(s.condition.predicate) + ')' : ''}`);
    }
    prior.push(s);
    if (!me) continue;
    const req = me.attempts[0];
    const fields = new Map(requestFields(req).map((f) => [f.field, f.value]));
    const ctx = ctxFor(idx, req.t, req.actor);
    for (const f of s.fields) {
      if (!fields.has(f.field)) {
        st.fields.missing++;
        continue;
      }
      if (f.status !== 'settled' || !f.explanation) {
        st.fields.unpredicted++;
        continue;
      }
      const r = evaluate(f.explanation.expr, ctx);
      const actual = fields.get(f.field)!;
      if (!matches(r, actual) && f.explanation.expr.op === 'cookieJar' && !idx.sourcesBefore(req.t).some((x) => x.ref.kind === 'resp' && x.value === actual)) {
        st.fields.unpredicted++; // cookie value changed with no captured Set-Cookie: trace gap, not a wrong explanation
        continue;
      }
      if (r.kind === 'missing' && r.why.startsWith('unknown: ')) {
        st.fields.unpredicted++; // outside a learned dictionary's domain: honest unknown
        continue;
      }
      if (matches(r, actual)) st.fields.correct++;
      else {
        st.fields.wrong++;
        st.wrong.push(`[${run.runId}] ${s.id} ${f.field}: ${exprStr(f.explanation.expr)} → ${r.kind === 'value' ? JSON.stringify(r.v.slice(0, 60)) : r.kind === 'missing' ? '(missing: ' + r.why + ')' : '(check failed)'} but UI sent ${JSON.stringify(fields.get(f.field)!.slice(0, 60))}`);
      }
    }
  }
  for (const o of flow.outcomes) {
    const e = run.events.find((x) => x.kind === 'outcome' && x.name === o.name);
    if (!e) continue;
    if (o.status !== 'settled' || !o.source) {
      st.outcomes.unpredicted++;
      continue;
    }
    const r = evaluate(o.source, ctxFor(idx, e.t));
    if (r.kind === 'missing' && r.why.startsWith('unknown: ')) st.outcomes.unpredicted++;
    else if (matches(r, String(e.actual))) st.outcomes.correct++;
    else {
      st.outcomes.wrong++;
      st.wrong.push(`[${run.runId}] outcome ${o.name}: ${exprStr(o.source)} → ${r.kind === 'value' ? JSON.stringify(r.v) : r.kind} but UI showed ${JSON.stringify(e.actual)}`);
    }
  }
}

function nextT(inst: ReturnType<typeof align>, prior: { id: string }[], run: Run) {
  const ids = new Set(prior.map((p) => p.id));
  const lastPrior = [...inst].reverse().find((i) => ids.has(i.stepId) && i.role !== 'source');
  const after = inst.find((i) => i.role !== 'source' && !ids.has(i.stepId) && (!lastPrior || i.order > lastPrior.order));
  if (after) return after.attempts[0].t;
  const last = run.requests[run.requests.length - 1];
  return last ? last.t + last.dur + 1 : Infinity;
}

export function predictReport(stats: PredictStats[]): string {
  const L = ['# Leave-one-row-out prediction', '', 'Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.', ''];
  L.push('Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.', '');
  L.push('| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const s of stats)
    L.push(`| \`${s.flowId}\` | ${s.rows} | ${s.heldOutRuns} | ${s.novelRuns} | ${s.fields.correct} | **${s.fields.wrong}** | ${s.fields.unpredicted} | ${s.steps.correct}/${s.steps.wrong}/${s.steps.unknown} | ${s.steps.unmodeled} | ${s.outcomes.correct}/${s.outcomes.wrong}/${s.outcomes.unpredicted} |${s.note ? ' ' + s.note : ''}`);
  const wrong = stats.flatMap((s) => s.wrong);
  L.push('', wrong.length ? '## Mispredictions (fix these first — they are false confidence)' : '## No mispredictions', '');
  for (const w of wrong.slice(0, 200)) L.push('- ' + w);
  return L.join('\n') + '\n';
}

export async function predictCommand(pos: string[], flags: Record<string, string | true>) {
  const out = String(flags.out ?? 't2a-out');
  const runs = ingestAll(pos);
  if (typeof flags.decisions === 'string') setDecisions(JSON.parse(fs.readFileSync(flags.decisions, 'utf8')));
  if (typeof flags.grid === 'string') console.error(`secrets unsealed from grid (in memory only): ${unsealSecrets(runs, flags.grid)}`);
  const lib = await loadLibrary();
  const allow = typeof flags['allow-origin'] === 'string' ? (flags['allow-origin'] as string).split(',') : [];
  const stats = predict(runs, lib, { allowOrigins: allow });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'prediction.json'), JSON.stringify(stats, null, 1));
  fs.writeFileSync(path.join(out, 'prediction.md'), predictReport(stats));
  const wrong = stats.reduce((a, s) => a + s.fields.wrong + s.steps.wrong + s.outcomes.wrong, 0);
  for (const s of stats) console.log(`${s.flowId}: novel ${s.novelRuns}/${s.heldOutRuns} · fields ✓${s.fields.correct} ✗${s.fields.wrong} ?${s.fields.unpredicted} · steps ✓${s.steps.correct} ✗${s.steps.wrong} ?${s.steps.unknown} new${s.steps.unmodeled} · outcomes ✓${s.outcomes.correct} ✗${s.outcomes.wrong} ?${s.outcomes.unpredicted}${s.note ? ' · ' + s.note : ''}`);
  console.log(`wrote ${out}/prediction.md`);
  return wrong ? 2 : 0;
}

export type { Model };
