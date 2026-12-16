import { setDecisions } from './settle.ts';
import { unsealSecrets } from './secrets.ts';
// Evidence dump for one residue item — what the agent reads before proposing a heuristic.
import fs from 'node:fs';
import { ingestAll } from './ingest.ts';
import { loadLibrary } from './library.ts';
import { settle, ctxFor } from './settle.ts';
import { requestFields } from './values.ts';
import { refStr } from './expr.ts';
import { findSecrets, maskText } from './corpus.ts';

export async function explainCommand(pos: string[], flags: Record<string, string | true>) {
  const item = String(flags.item ?? '');
  if (!item) throw new Error('usage: t2a explain <results-dir>... --item "<flow>|<step>|<field>"');
  const runs = ingestAll(pos);
  if (typeof flags.decisions === 'string') setDecisions(JSON.parse(fs.readFileSync(flags.decisions, 'utf8')));
  if (typeof flags.grid === 'string') console.error(`secrets unsealed from grid (in memory only): ${unsealSecrets(runs, flags.grid)}`);
  const lib = await loadLibrary();
  const allow = typeof flags['allow-origin'] === 'string' ? (flags['allow-origin'] as string).split(',') : [];
  const res = settle(runs, lib, { allowOrigins: allow });
  const parts = item.split('|');
  const [flowId, stepId] = parts;
  // residue ids for outcomes are "<flow>|<outcome>|<name>"; the evidence field is "outcome.<name>"
  const field = stepId === '<outcome>' && parts[2] && !parts[2].startsWith('outcome.') ? 'outcome.' + parts[2] : parts[2];
  const flow = res.model.flows.find((f) => f.flowId === flowId);
  if (!flow) throw new Error('flow not found: ' + flowId + '\nflows: ' + res.model.flows.map((f) => f.flowId).join(', '));
  const out: any = { item, flowId, stepId, field, runs: [] as any[] };
  const target = res.residue.find((r) => r.id === item || r.id === `${flowId}|${stepId}|${(field ?? '').replace(/^outcome\./, '')}`);
  if (!target) console.error(`warning: "${item}" is not a residue id of this settlement (see residue.json); evidence may be empty`);
  out.reason = target?.reason ?? '(not in residue)';
  for (const run of res.runs.filter((r) => r.flowId === flowId)) {
    const inst = res.instances.get(run.runId)!;
    const idx = res.index.get(run.runId)!;
    const rinfo: any = { runId: run.runId, rowId: run.rowId, repeat: run.repeat, inputs: run.inputs };
    if (stepId === '<outcome>') {
      const e = run.events.find((x) => x.kind === 'outcome' && 'outcome.' + x.name === field);
      if (!e) continue;
      rinfo.value = e.actual;
      rinfo.related = related(String(e.actual), idx.sourcesBefore(e.t));
    } else if (field === '<branch>') {
      const me = inst.find((i) => i.stepId === stepId);
      rinfo.present = !!me;
      rinfo.stepsInRun = inst.filter((i) => i.role !== 'source').map((i) => i.stepId);
    } else if (field === '<poll>') {
      const me = inst.find((i) => i.stepId === stepId);
      rinfo.attempts = me?.attempts.map((a) => ({ status: a.status, body: (a.respBody?.text ?? '').slice(0, 400) }));
    } else {
      const me = inst.find((i) => i.stepId === stepId);
      if (!me) {
        rinfo.present = false;
        out.runs.push(rinfo);
        continue;
      }
      const req = me.attempts[0];
      const fields = requestFields(req);
      const f = fields.find((x) => x.field === field);
      rinfo.url = req.url;
      rinfo.value = f?.value;
      rinfo.siblings = Object.fromEntries(fields.filter((x) => x.field !== field).map((x) => [x.field, x.value.length > 120 ? x.value.slice(0, 117) + '…' : x.value]));
      if (field === '<shape>') rinfo.bodyFields = fields.filter((x) => /^(body|form\.|part\.)/.test(x.field)).map((x) => x.field);
      else if (f) {
        rinfo.related = related(f.value, idx.sourcesBefore(req.t));
        rinfo.captureEvents = run.events
          .filter((e) => e.t <= req.t + 50 && /^(gen\.|crypto\.|storage\.set|cookie\.js|ws\.|frame\.)/.test(e.kind))
          .slice(-30)
          .map((e) => ({ ...e, stack: undefined }));
      }
    }
    out.runs.push(rinfo);
  }
  // evidence files are shared with agents: mask every secret grid input (and Basic credentials containing one)
  const found = new Map<string, string>();
  for (const run of res.runs.filter((r) => r.flowId === flowId)) for (const [k, v] of findSecrets(run)) found.set(k, v);
  const text = maskText(JSON.stringify(out, null, 1), found);
  if (typeof flags.out === 'string') fs.writeFileSync(flags.out, text);
  console.log(text.length > 60000 && typeof flags.out !== 'string' ? text.slice(0, 60000) + '\n… (truncated; use --out file)' : text);
  return 0;
}

/** sources that share a substring / are a prefix / suffix / same length as the value: hints, not explanations */
function related(value: string, sources: { ref: any; value: string }[]) {
  const hits: any[] = [];
  const v = value;
  for (const s of sources) {
    const sv = s.value;
    if (!sv || sv.length > 4000) continue;
    let how = '';
    if (sv === v) how = 'equal';
    else if (v.length >= 3 && sv.includes(v)) how = 'source contains value';
    else if (sv.length >= 3 && v.includes(sv)) how = 'value contains source';
    else if (sv.toLowerCase() === v.toLowerCase()) how = 'equal ignoring case';
    else if (!isNaN(Number(sv)) && !isNaN(Number(v)) && sv.trim() && v.trim() && Number(sv) !== 0 && (Number(v) / Number(sv)) % 1 === 0) how = 'numeric multiple x' + Number(v) / Number(sv);
    if (how) hits.push({ ref: refStr(s.ref), how, value: sv.length > 200 ? sv.slice(0, 197) + '…' : sv });
    if (hits.length >= 40) break;
  }
  return hits;
}

export { ctxFor };
