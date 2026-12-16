// Human-readable reports.
import type { Model, FieldSettlement } from './types.ts';
import type { ResidueItem } from './settle.ts';
import { exprStr } from './expr.ts';
import { predStr } from './settle.ts';

export function settleReport(model: Model, residue: ResidueItem[]): string {
  const L: string[] = [];
  L.push('# trace-to-api settlement report', '');
  L.push(`Heuristic library: \`${model.heuristicsVersion}\` · runs: ${model.createdFrom.length}`, '');
  const tot = { fields: 0, settled: 0 };
  for (const f of model.flows) for (const s of f.steps) if (!s.excludedReason) for (const x of s.fields) {
    tot.fields++;
    if (x.status === 'settled') tot.settled++;
  }
  L.push(`**Fields settled: ${tot.settled}/${tot.fields}** · residue items: ${residue.length}`, '');
  for (const f of model.flows) {
    L.push(`## Flow \`${f.flowId}\``, '', `Runs: ${f.runs.length} · rows: ${f.rows.join(', ')}`, '');
    for (const w of (f as any).warnings ?? []) L.push(`> ⚠ ${w}`, '');
    L.push('| # | Step | Status codes | Condition | Poll | Fields settled |', '|---|---|---|---|---|---|');
    f.steps.forEach((s, i) => {
      const cond = !s.condition || s.condition.status === 'always' ? 'always' : s.condition.status === 'settled' ? 'if ' + predStr(s.condition.predicate) : '⚠ ' + s.condition.reason;
      const poll = s.poll ? `${s.poll.minCount}–${s.poll.maxCount}×${s.poll.until ? ' until ' + predStr(s.poll.until) : ''}` : '';
      const fs = s.fields.filter((x) => x.status === 'settled').length;
      L.push(`| ${i + 1} | \`${s.id}\`${s.excludedReason ? ' (setup)' : ''} | ${s.responseStatus.join(',')} | ${cond} | ${poll} | ${fs}/${s.fields.length} |`);
      for (const [k, v] of (s.variants ?? []).entries())
        L.push(`|  | ↳ body shape ${k + 1} (${v.runs} runs) |  | ${v.when.status === 'settled' ? 'if ' + predStr(v.when.predicate) : '⚠ ' + v.when.reason.slice(0, 80)} |  |  |`);
    });
    L.push('');
    for (const s of f.steps) {
      L.push(`### \`${s.id}\``, '');
      if (s.excludedReason) L.push(`_${s.excludedReason}_`, '');
      L.push('| Field | Status | Explanation | Class | By | Runs | Distinct |', '|---|---|---|---|---|---|---|');
      for (const x of s.fields) L.push(fieldRow(x));
      L.push('');
    }
    if (f.outcomes.length) {
      L.push('### Outcomes (UI assertions → API assertions)', '', '| Outcome | Status | Source |', '|---|---|---|');
      for (const o of f.outcomes) L.push(`| ${o.name} | ${o.status} | ${o.source ? '`' + exprStr(o.source) + '`' : esc(o.reason ?? '')} |`);
      L.push('');
    }
    if (f.excluded.length) {
      L.push('### Not replayed', '', '| Request | Reason | Count |', '|---|---|---|');
      for (const e of f.excluded) L.push(`| \`${e.step}\` | ${esc(e.reason)} | ${e.count} |`);
      L.push('');
    }
  }
  L.push('## Residue (needs a heuristic, more grid rows, or an operator decision)', '');
  if (!residue.length) L.push('_None — everything settled._');
  for (const r of residue) L.push(`- **${r.kind}** \`${r.id}\` — ${esc(r.reason)}${r.samples ? ' · samples: ' + r.samples.map((s) => '`' + trunc(s) + '`').join(', ') : ''}`);
  return L.join('\n') + '\n';
}

function fieldRow(x: FieldSettlement) {
  const e = x.explanation;
  return `| \`${x.field}\` | ${x.status === 'settled' ? '✓' : '⚠ ' + esc(x.reason ?? '')} | ${e ? '`' + esc(exprStr(e.expr)) + '`' + (e.note ? ' — ' + esc(e.note) : '') + (e.alternatives ? ` (+${e.alternatives} alt)` : '') : ''} | ${e?.class ?? ''} | ${e?.heuristic ?? ''} | ${x.runs} | ${x.distinct} |`;
}
const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
const trunc = (s: string) => (s.length > 50 ? s.slice(0, 47) + '…' : s).replace(/`/g, "'");
