// Ingestion: Playwright trace.zip (+ optional t2a-capture.json sidecar) -> normalized Run.
// Direct-ZIP adapter: reads *.network (HAR-like resource-snapshot lines) and resources/<sha1>.
import fs from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';
import crypto from 'node:crypto';
import type { Run, Req, CapEvent, InputVal, Body } from './types.ts';

export function findRunDirs(root: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    let ents: fs.Dirent[] = [];
    try {
      ents = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    if (ents.some((e) => e.isFile() && e.name === 'trace.zip')) out.push(d);
    for (const e of ents) if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.')) walk(path.join(d, e.name));
  };
  walk(root);
  return out.sort();
}

const hdrs = (a: any): [string, string][] => (Array.isArray(a) ? a.map((h: any) => [String(h.name).toLowerCase(), String(h.value)] as [string, string]) : []);

function readBody(zip: AdmZip, entry: any, mime: string): Body | null {
  if (!entry) return null;
  if (entry._file) {
    const e = zip.getEntry(entry._file);
    if (!e) return { mime, text: null };
    const buf = e.getData();
    return { mime, text: isTexty(mime, buf) ? buf.toString('utf8') : '[binary:' + buf.length + ']' };
  }
  if (typeof entry.text === 'string') {
    if (entry.encoding === 'base64') {
      const buf = Buffer.from(entry.text, 'base64');
      return { mime, text: isTexty(mime, buf) ? buf.toString('utf8') : '[binary:' + buf.length + ']' };
    }
    return { mime, text: entry.text };
  }
  return { mime, text: null };
}

function isTexty(mime: string, buf: Buffer) {
  if (/json|text|xml|html|javascript|x-www-form-urlencoded|graphql|multipart/i.test(mime)) return true;
  // sniff: no NUL bytes in the first 512 bytes
  return !buf.subarray(0, 512).includes(0);
}

export function ingestRun(dir: string): Run {
  const zip = new AdmZip(path.join(dir, 'trace.zip'));
  const warnings: string[] = [];
  const raw: { snap: any; api: boolean; t: number; actor: string }[] = [];
  // per trace file: wallTime/monotonicTime anchor from context-options -> sub-millisecond request times
  const anchors = new Map<string, { wall: number; mono: number }>();
  for (const e of zip.getEntries()) {
    if (!e.entryName.endsWith('.trace')) continue;
    const first = e.getData().toString('utf8').split('\n', 1)[0];
    try {
      const o = JSON.parse(first);
      if (o.type === 'context-options' && typeof o.wallTime === 'number' && typeof o.monotonicTime === 'number') anchors.set(e.entryName.replace(/\.trace$/, ''), { wall: o.wallTime, mono: o.monotonicTime });
    } catch {}
  }
  for (const e of zip.getEntries()) {
    if (!e.entryName.endsWith('.network')) continue;
    const anchor = anchors.get(e.entryName.replace(/\.network$/, ''));
    const text = e.getData().toString('utf8');
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      let ev: any;
      try {
        ev = JSON.parse(line);
      } catch {
        warnings.push('unparseable network line in ' + e.entryName);
        continue;
      }
      if (ev.type !== 'resource-snapshot' || !ev.snapshot) continue;
      const sn = ev.snapshot;
      const t = anchor && typeof sn._monotonicTime === 'number' ? anchor.wall + (sn._monotonicTime - anchor.mono) : Date.parse(sn.startedDateTime);
      raw.push({ snap: sn, api: !sn.pageref, t, actor: !sn.pageref ? 'api' : e.entryName.replace(/-trace\.network$/, '').replace(/^.*\//, '') });
    }
  }
  // capture sidecar (optional)
  let meta: any = null;
  let events: CapEvent[] = [];
  const capPath = path.join(dir, 't2a-capture.json');
  if (fs.existsSync(capPath)) {
    const cap = JSON.parse(fs.readFileSync(capPath, 'utf8'));
    meta = cap.meta;
    events = cap.events ?? [];
  } else warnings.push('no t2a-capture.json: inputs/outcomes/taps unavailable (trace-only mode)');

  raw.sort((a, b) => a.t - b.t);
  // values the TEST typed/selected, from Playwright's own action log (catches inputs not declared via cap.fill)
  const secretHashes = Object.entries((meta?.row?.inputs ?? {}) as Record<string, InputVal>).filter(([, v]) => v.secret && v.sha256);
  for (const e of zip.getEntries()) {
    if (!e.entryName.endsWith('.trace') || e.entryName === 'test.trace') continue;
    const anchor = anchors.get(e.entryName.replace(/\.trace$/, ''));
    if (!anchor) continue;
    for (const line of e.getData().toString('utf8').split('\n')) {
      if (!line.includes('"before"')) continue;
      let ev: any;
      try {
        ev = JSON.parse(line);
      } catch {
        continue;
      }
      if (ev.type !== 'before' || !['fill', 'type', 'pressSequentially', 'selectOption'].includes(ev.method)) continue;
      const p = ev.params ?? {};
      const vals: string[] = typeof p.value === 'string' ? [p.value] : typeof p.text === 'string' ? [p.text] : Array.isArray(p.options) ? p.options.map((o: any) => String(o.valueOrLabel ?? o.value ?? o.label ?? '')).filter(Boolean) : [];
      for (const v of vals) {
        const t = anchor.wall + (ev.startTime - anchor.mono);
        const h = crypto.createHash('sha256').update(v, 'utf8').digest('hex');
        const sec = secretHashes.find(([, iv]) => iv.sha256 === h);
        events.push(sec ? { kind: 'ui.typed', t, selector: String(p.selector ?? ''), secretInput: sec[0] } : { kind: 'ui.typed', t, selector: String(p.selector ?? ''), value: v });
      }
    }
  }
  events.sort((a, b) => a.t - b.t);
  const steps = stepIntervals(events);
  const mocks = events.filter((e) => e.kind === 'mock.fulfilled' || e.kind === 'mock.aborted');
  const actorOrder = [...new Set(raw.filter((r) => r.actor !== 'api').map((r) => r.actor))].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  const requests: Req[] = raw.map(({ snap, api, t, actor }, idx) => {
    const u = new URL(snap.request.url);
    const reqMime = snap.request.postData?.mimeType ?? headerOf(hdrs(snap.request.headers), 'content-type') ?? '';
    const respMime = snap.response?.content?.mimeType ?? '';
    const mocked = mocks.some((m) => m.url === snap.request.url && m.method === snap.request.method && Math.abs(m.t - t) < 5000);
    return {
      idx,
      t,
      dur: typeof snap.time === 'number' && snap.time >= 0 ? snap.time : 0,
      ttfb: ttfbOf(snap),
      actor: actor === 'api' ? 'api' : 'u' + (actorOrder.indexOf(actor) + 1),
      method: snap.request.method,
      url: snap.request.url,
      origin: u.origin,
      path: u.pathname,
      query: [...u.searchParams.entries()],
      reqHeaders: hdrs(snap.request.headers),
      reqBody: snap.request.postData ? readBody(zip, snap.request.postData, reqMime) : null,
      status: typeof snap.response?.status === 'number' ? snap.response.status : -1,
      respHeaders: hdrs(snap.response?.headers),
      respBody: snap.response?.content ? readBody(zip, snap.response.content, respMime) : null,
      resourceType: snap._resourceType ?? (api ? 'api' : 'other'),
      fromApiContext: api,
      mocked,
      step: stepAt(steps, t),
    };
  });
  // fill bodies the trace lost from the fixture's own copies (net.body), matched by method + URL + status,
  // nearest in time; each fixture copy is used once
  let recovered = 0, lost = 0;
  const copies = events.filter((e) => e.kind === 'net.body');
  const used = new Set<number>();
  for (const r of requests) {
    if (r.fromApiContext || (r.respBody && r.respBody.text != null)) continue;
    if (!['fetch', 'xhr', 'document'].includes(r.resourceType) || r.status === 204 || (r.status >= 300 && r.status < 400)) continue;
    let best = -1;
    copies.forEach((c, k) => {
      if (used.has(k) || c.method !== r.method || c.url !== r.url || c.status !== r.status) return;
      if (best < 0 || Math.abs(c.t - r.t) < Math.abs(copies[best].t - r.t)) best = k;
    });
    if (best >= 0) {
      used.add(best);
      r.respBody = { mime: String(copies[best].mime ?? r.respBody?.mime ?? ''), text: String(copies[best].text) };
      recovered++;
    } else lost++;
  }
  if (recovered) warnings.push(`${recovered} response bod${recovered === 1 ? 'y' : 'ies'} missing from the trace recovered from the capture fixture`);
  if (lost) warnings.push(`${lost} response bod${lost === 1 ? 'y is' : 'ies are'} missing from the trace (update the capture fixture to ≥1.1 to record them)`);
  const testId: string = meta?.testId ?? path.basename(dir);
  const rowId: string = meta?.row?.rowId ?? 'row?';
  const inputs: Record<string, InputVal> = meta?.row?.inputs ?? {};
  const doc = requests.find((r) => r.resourceType === 'document' && !r.fromApiContext);
  return {
    runId: path.basename(dir),
    dir,
    testId,
    flowId: flowIdOf(testId, rowId, inputs),
    rowId,
    inputs,
    repeat: meta?.repeatEachIndex ?? 0,
    status: meta?.status ?? 'unknown',
    appVersion: meta?.appVersion ?? null,
    docOrigin: doc ? doc.origin : requests[0]?.origin ?? null,
    requests,
    events,
    warnings,
  };
}

function ttfbOf(snap: any): number {
  const t = snap.timings;
  if (!t) return typeof snap.time === 'number' ? snap.time : 0;
  return ['blocked', 'dns', 'connect', 'send', 'wait'].reduce((a, k) => a + (typeof t[k] === 'number' && t[k] > 0 ? t[k] : 0), 0);
}

function headerOf(h: [string, string][], name: string) {
  return h.find(([k]) => k === name)?.[1];
}

/** Abstract the row out of the test title so all rows of one flow group together. */
export function flowIdOf(testId: string, rowId: string, inputs: Record<string, InputVal>): string {
  const cut = testId.lastIndexOf(' > ');
  const head = cut >= 0 ? testId.slice(0, cut + 3) : '';
  let f = cut >= 0 ? testId.slice(cut + 3) : testId;
  if (rowId && rowId !== 'row?' && rowId.length >= 2) f = f.split(rowId).join('{row}');
  const vals = Object.entries(inputs)
    .filter(([, v]) => !v.secret && v.value !== undefined && v.value !== null && String(v.value).length >= 3)
    .sort((a, b) => String(b[1].value).length - String(a[1].value).length);
  for (const [k, v] of vals) f = f.split(String(v.value)).join('{' + k + '}');
  return head + f;
}

interface Interval {
  name: string;
  start: number;
  end: number;
  depth: number;
}
function stepIntervals(events: CapEvent[]): Interval[] {
  const out: Interval[] = [];
  const stack: { name: string; start: number }[] = [];
  for (const e of events) {
    if (e.kind === 'step.start') stack.push({ name: String(e.name), start: e.t });
    else if (e.kind === 'step.end') {
      for (let i = stack.length - 1; i >= 0; i--)
        if (stack[i].name === e.name) {
          out.push({ name: stack[i].name, start: stack[i].start, end: e.t, depth: i });
          stack.splice(i, 1);
          break;
        }
    }
  }
  return out;
}
function stepAt(iv: Interval[], t: number): string | null {
  let best: Interval | null = null;
  for (const i of iv) if (t >= i.start - 5 && t <= i.end + 5 && (!best || i.depth > best.depth)) best = i;
  return best ? best.name : null;
}

export function ingestAll(roots: string[]): Run[] {
  const dirs = roots.flatMap((r) => findRunDirs(r));
  return dirs.map(ingestRun);
}
