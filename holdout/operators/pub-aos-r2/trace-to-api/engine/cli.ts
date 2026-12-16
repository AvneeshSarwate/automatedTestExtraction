import { setDecisions } from './settle.ts';
import { unsealSecrets } from './secrets.ts';
// t2a command line. All commands are deterministic and non-interactive; exit code 0 = ok, 2 = needs attention.
import fs from 'node:fs';
import path from 'node:path';
import { ingestAll } from './ingest.ts';
import { loadLibrary, SKILL_ROOT, type RegistryEntry } from './library.ts';
import { settle } from './settle.ts';
import { settleReport } from './report.ts';

function args(argv: string[]) {
  const pos: string[] = [];
  const flags: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const n = argv[i + 1];
      if (n !== undefined && !n.startsWith('--')) {
        // a flag given twice accumulates (comma-joined), e.g. --runs a --runs b
        flags[k] = typeof flags[k] === 'string' ? flags[k] + ',' + n : n;
        i++;
      } else flags[k] = true;
    } else pos.push(a);
  }
  return { pos, flags };
}
const list = (v: string | true | undefined) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

const HELP = `t2a — trace-to-api (deterministic UI-trace → API-test settling)

  t2a install-fixture <tests-dir>                 copy the capture fixture into your Playwright tests (as t2a-capture.ts)
  t2a settle <results-dir>... --out <dir>         settle runs → model.json, report.md, residue.json
        [--allow-origin <o1,o2>]                  treat extra origins as first-party (e.g. a separate API host)
        [--grid <grid.json>]                      verify secret-derived values (OTP etc.) using the grid's secrets, in memory only
        [--decisions <decisions.json>]            operator choices among verified explanations / conditions
  t2a predict <results-dir>... --out <dir> [--grid ..] [--decisions ..] [--allow-origin ..]
                                                  leave-one-row-out offline prediction check → prediction.md/json
  t2a replay --model <model.json> --grid <grid.json> --runs <results-dir> --out <dir>
        [--base-url <url>]                        send to this origin instead of the recorded one (other envs)
        [--map-origin <from=to,...>] [--rows <id,id>] [--secrets <file.json>] [--poll-delay <ms>]
        [--pace-ms <ms>]                          delay before each request (default 0 on localhost, 500 elsewhere)
                                                  run the API scenario (no browser) per grid row, compare with the UI runs
  t2a explain <results-dir>... --item <residue id> --out <ev.json> [--grid ..]   evidence for one residue item
  t2a selftest                                    run every heuristic's fixtures
  t2a gate --candidate <file.ts> --export <name> [--before <id>] [--ack-excluded]   check a new heuristic against the corpus
  t2a accept --candidate <file.ts> --export <name> [--before <id>] --rationale "<why>" [--approve <ids|all>] [--ack-excluded]
  t2a corpus add <results-dir> --case <name> [--allow-origin ..] [--grid ..] [--decisions ..] [--note ".."]
                                                  add runs to the regression corpus (secrets/cards scrubbed)
  t2a corpus list | t2a corpus regolden --reason "<engine change>"
`;

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, flags } = args(rest);
  switch (cmd) {
    case 'install-fixture': {
      const dir = pos[0];
      if (!dir) throw new Error('usage: t2a install-fixture <tests-dir>');
      fs.mkdirSync(dir, { recursive: true });
      const dst = path.join(dir, 't2a-capture.ts');
      fs.copyFileSync(path.join(SKILL_ROOT, 'capture', 'fixture.ts'), dst);
      console.log('installed ' + dst + "\nimport { test, expect } from './t2a-capture'; — see references/capture-fixture.md");
      return 0;
    }
    case 'settle': {
      const out = String(flags.out ?? 't2a-out');
      const runs = ingestAll(pos);
      if (typeof flags.decisions === 'string') setDecisions(JSON.parse(fs.readFileSync(flags.decisions, 'utf8')));
      if (typeof flags.grid === 'string') console.error(`secrets unsealed from grid (in memory only): ${unsealSecrets(runs, flags.grid)}`);
      if (!runs.length) throw new Error('no runs (trace.zip) found under ' + pos.join(', '));
      const lib = await loadLibrary();
      const res = settle(runs, lib, { allowOrigins: list(flags['allow-origin']) });
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'model.json'), JSON.stringify(res.model, null, 1));
      fs.writeFileSync(path.join(out, 'residue.json'), JSON.stringify(res.residue, null, 1));
      fs.writeFileSync(path.join(out, 'report.md'), settleReport(res.model, res.residue));
      const fields = res.model.flows.flatMap((f) => f.steps.filter((s) => !s.excludedReason).flatMap((s) => s.fields));
      const settled = fields.filter((f) => f.status === 'settled').length;
      console.log(`runs ${runs.length} · flows ${res.model.flows.length} · fields settled ${settled}/${fields.length} · residue ${res.residue.length}`);
      console.log(`wrote ${out}/model.json, report.md, residue.json`);
      return res.residue.length ? 2 : 0;
    }
    case 'predict': {
      const { predictCommand } = await import('./predict.ts');
      return predictCommand(pos, flags);
    }
    case 'replay': {
      const { replayCommand } = await import('./replay.ts');
      return replayCommand(flags);
    }
    case 'explain': {
      const { explainCommand } = await import('./explain.ts');
      return explainCommand(pos, flags);
    }
    case 'selftest': {
      const { selftest } = await import('./selftest.ts');
      return selftest();
    }
    case 'gate':
    case 'accept': {
      const { gateCommand } = await import('./gate.ts');
      return gateCommand(cmd, flags);
    }
    case 'corpus': {
      const { corpusCommand } = await import('./corpus.ts');
      return corpusCommand(pos, flags);
    }
    default:
      console.log(HELP);
      return cmd ? 1 : 0;
  }
}

main().then(
  (code) => process.exit(code ?? 0),
  (e) => {
    console.error('t2a error: ' + (e?.stack ?? e));
    process.exit(1);
  },
);

export type { RegistryEntry };
