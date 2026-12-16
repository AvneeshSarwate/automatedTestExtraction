/**
 * trace-to-api capture fixture (vendored file — copy it into your Playwright test
 * folder with `t2a install-fixture <dir>`; do NOT import it from the skill folder,
 * or Playwright will load two copies of @playwright/test).
 *
 * It only OBSERVES. It never changes application behaviour:
 *  - browser APIs are tapped (wrapped and passed through), never replaced;
 *  - the clock is not frozen; randomness is not seeded.
 *
 * Usage in a test:
 *   import { test, expect } from './t2a-capture';
 *   test('place order', async ({ page, cap }) => {
 *     cap.row(row, { secret: ['password'] });          // grid row = the run's inputs
 *     await cap.step('login', async () => {
 *       await cap.fill('username', page.getByLabel('User'), row.username);
 *       await cap.fill('password', page.getByLabel('Password'), row.password);
 *       await page.getByRole('button', { name: 'Sign in' }).click();
 *     });
 *     await cap.outcome('orderStatus', page.getByTestId('status'), 'Confirmed');
 *   });
 *
 * Output: <test output dir>/t2a-capture.json, next to Playwright's trace.zip.
 */
import { test as base, expect } from '@playwright/test';
import type { Locator, TestInfo } from '@playwright/test';
import * as fs from 'node:fs';
import * as crypto from 'node:crypto';

export { expect };

export const CAPTURE_SCHEMA_VERSION = '1.1.0'; // 1.1: net.body events (response bodies kept by the fixture)

export interface CapEvent {
  kind: string;
  t: number; // wall-clock epoch ms
  [k: string]: unknown;
}

export interface RowOptions {
  /** input names whose values are secrets: stored only as sha256 + length */
  secret?: string[];
}

const sha256 = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

/** Runs inside every page/frame before app code. Must stay self-contained. */
function browserTaps() {
  const w = window as any;
  if (w.__t2aTapped) return;
  w.__t2aTapped = true;
  const now = Date.now.bind(Date);
  const send = (e: any) => {
    try {
      e.t = now();
      w.__t2aCap(e);
    } catch {
      /* binding not ready / page closing: drop */
    }
  };
  const toBytes = (d: any): Uint8Array | null => {
    try {
      if (d instanceof ArrayBuffer) return new Uint8Array(d);
      if (ArrayBuffer.isView(d)) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    } catch {}
    return null;
  };
  const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  const b64 = (b: Uint8Array) => {
    let s = '';
    b.forEach((x) => (s += String.fromCharCode(x)));
    return btoa(s);
  };
  const utf8 = (b: Uint8Array) => {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(b);
    } catch {
      return null;
    }
  };
  const algName = (a: any) => (typeof a === 'string' ? a : a && (a.name + (a.hash ? ':' + (a.hash.name || a.hash) : ''))) || null;
  const stack = () => {
    const s = new Error().stack || '';
    return s.split('\n').slice(2, 8).join('\n');
  };

  // --- client-side generated values
  try {
    const c: any = w.crypto;
    if (c && c.randomUUID) {
      const f = c.randomUUID.bind(c);
      c.randomUUID = () => {
        const v = f();
        send({ kind: 'gen.uuid', value: v });
        return v;
      };
    }
    if (c && c.getRandomValues) {
      const f = c.getRandomValues.bind(c);
      c.getRandomValues = (a: any) => {
        const r = f(a);
        const b = toBytes(a);
        if (b && b.byteLength <= 128) send({ kind: 'gen.random', hex: hex(b), b64: b64(b) });
        return r;
      };
    }
    let mathCount = 0;
    const mr = Math.random;
    Math.random = function () {
      const v = mr();
      if (mathCount++ < 500) send({ kind: 'gen.mathRandom', value: v });
      return v;
    };
    // --- WebCrypto: keys, signatures, digests
    const s: any = c && c.subtle;
    if (s) {
      const keyIds = new WeakMap<object, number>();
      let keyN = 0;
      const imp = s.importKey.bind(s);
      s.importKey = async (fmt: any, data: any, alg: any, ext: any, uses: any) => {
        const k = await imp(fmt, data, alg, ext, uses);
        const id = ++keyN;
        keyIds.set(k, id);
        const b = toBytes(data);
        send({
          kind: 'crypto.importKey',
          keyId: id,
          format: fmt,
          alg: algName(alg),
          keyHex: b ? hex(b) : null,
          keyText: b ? utf8(b) : null,
          jwk: fmt === 'jwk' ? data : null,
        });
        return k;
      };
      const sign = s.sign.bind(s);
      s.sign = async (alg: any, key: any, data: any) => {
        const sig = new Uint8Array(await sign(alg, key, data));
        const b = toBytes(data);
        send({
          kind: 'crypto.sign',
          alg: algName(alg),
          keyId: keyIds.get(key) ?? null,
          dataText: b ? utf8(b) : null,
          dataHex: b ? hex(b) : null,
          sigHex: hex(sig),
          sigB64: b64(sig),
          stack: stack(),
        });
        return sig.buffer;
      };
      const digest = s.digest.bind(s);
      s.digest = async (alg: any, data: any) => {
        const out = new Uint8Array(await digest(alg, data));
        const b = toBytes(data);
        send({ kind: 'crypto.digest', alg: algName(alg), dataText: b ? utf8(b) : null, hex: hex(out), b64: b64(out) });
        return out.buffer;
      };
    }
  } catch {}

  // --- storage + JS-set cookies
  try {
    const si = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      let area = 'unknown';
      try {
        area = this === w.localStorage ? 'local' : this === w.sessionStorage ? 'session' : 'unknown';
      } catch {}
      send({ kind: 'storage.set', area, key: String(k), value: String(v) });
      return si.call(this, k, v);
    };
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    if (d && d.set && d.get) {
      Object.defineProperty(document, 'cookie', {
        configurable: true,
        get() {
          return d.get!.call(document);
        },
        set(v) {
          send({ kind: 'cookie.js', value: String(v) });
          d.set!.call(document, v);
        },
      });
    }
  } catch {}

  // --- request initiators (which code issued the call)
  try {
    const of = w.fetch;
    if (of) {
      w.fetch = function (input: any, init?: any) {
        const url = typeof input === 'string' ? input : input && input.url ? input.url : String(input);
        const method = (init && init.method) || (input && input.method) || 'GET';
        send({ kind: 'net.initiator', api: 'fetch', url: String(url), method: String(method).toUpperCase(), stack: stack() });
        return of.apply(this, arguments as any);
      };
    }
    const xo = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method: string, url: string) {
      send({ kind: 'net.initiator', api: 'xhr', url: String(url), method: String(method).toUpperCase(), stack: stack() });
      return (xo as any).apply(this, arguments as any);
    };
    const xs = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function (body?: any) {
      return (xs as any).apply(this, arguments as any);
    };
  } catch {}

  // --- websockets
  try {
    const WS = w.WebSocket;
    if (WS) {
      w.WebSocket = function (url: string, protocols?: any) {
        const ws = protocols === undefined ? new WS(url) : new WS(url, protocols);
        send({ kind: 'ws.open', url: String(url) });
        const ss = ws.send.bind(ws);
        ws.send = (data: any) => {
          send({ kind: 'ws.send', url: String(url), data: typeof data === 'string' ? data : '[binary]' });
          return ss(data);
        };
        ws.addEventListener('message', (ev: any) =>
          send({ kind: 'ws.recv', url: String(url), data: typeof ev.data === 'string' ? ev.data : '[binary]' }),
        );
        return ws;
      } as any;
      w.WebSocket.prototype = WS.prototype;
      Object.assign(w.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
    }
  } catch {}

  // --- postMessage between frames (e.g. embedded payment widgets)
  try {
    w.addEventListener('message', (ev: any) => {
      let data: any = ev.data;
      try {
        data = typeof data === 'string' ? data : JSON.stringify(data);
      } catch {
        data = '[unserializable]';
      }
      send({ kind: 'frame.message', origin: ev.origin, data: String(data).slice(0, 4000) });
    });
  } catch {}
}

export class Capture {
  readonly events: CapEvent[] = [];
  private rowInfo: { rowId: string; inputs: Record<string, unknown>; secret: string[] } | null = null;
  private secretNames = new Set<string>();
  constructor(private testInfo: TestInfo, private pageGetter: () => import('@playwright/test').Page) {}

  push(kind: string, data: Record<string, unknown> = {}) {
    this.events.push({ kind, t: Date.now(), ...data });
  }

  private enc(name: string, value: unknown) {
    const s = value === undefined || value === null ? '' : String(value);
    if (this.secretNames.has(name)) return { secret: true, sha256: sha256(s), length: s.length };
    return { value };
  }

  /** Declare this run's grid row (the inputs). Call once, first. `id` (or `dataId`) names the row. */
  row(row: Record<string, unknown>, opts: RowOptions = {}) {
    for (const s of opts.secret ?? []) this.secretNames.add(s);
    const rowId = String(row.id ?? row.dataId ?? row.rowId ?? 'row');
    const inputs: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) inputs[k] = this.enc(k, v);
    this.rowInfo = { rowId, inputs, secret: [...this.secretNames] };
    this.push('run.row', { rowId, inputs });
  }

  /** Type an input into a field. `name` should be the grid column name when it comes from the grid. */
  async fill(name: string, locator: Locator, value: unknown) {
    this.push('input.fill', { name, ...this.enc(name, value) });
    await locator.fill(value === undefined || value === null ? '' : String(value));
  }

  /** Select an <option>. */
  async select(name: string, locator: Locator, value: string) {
    this.push('input.select', { name, ...this.enc(name, value) });
    await locator.selectOption(value);
  }

  /** A choice the test makes by clicking (e.g. pick the row named X). Logs it as an input, then clicks. */
  async choose(name: string, value: unknown, locator: Locator) {
    this.push('input.choose', { name, ...this.enc(name, value) });
    await locator.click();
  }

  /** Record (and optionally assert) a business outcome visible in the UI. */
  async outcome(name: string, locator: Locator, expected?: string | RegExp) {
    if (expected !== undefined) await expect(locator).toHaveText(expected);
    const actual = ((await locator.innerText()) ?? '').trim();
    this.push('outcome', {
      name,
      actual,
      expected: expected === undefined ? null : expected instanceof RegExp ? { regex: expected.source, flags: expected.flags } : expected,
    });
  }

  /** Named business step (also shows in the Playwright report/trace). */
  async step<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.push('step.start', { name });
    try {
      return await base.step(name, fn);
    } finally {
      this.push('step.end', { name });
      await this.snapshotStorage(name);
    }
  }

  /** Free-form annotation, e.g. cap.note('transaction', { name: 'Checkout', boundary: 'start' }). */
  note(kind: string, data: Record<string, unknown> = {}) {
    this.push('note.' + kind, data);
  }

  async snapshotStorage(label: string) {
    try {
      const page = this.pageGetter();
      if (!page || page.isClosed()) return;
      const s = await page.evaluate(() => {
        const dump = (st: Storage) => {
          const o: Record<string, string> = {};
          for (let i = 0; i < st.length; i++) {
            const k = st.key(i)!;
            o[k] = st.getItem(k) ?? '';
          }
          return o;
        };
        return { local: dump(localStorage), session: dump(sessionStorage), url: location.href };
      });
      this.push('storage.snapshot', { label, ...s });
    } catch {
      /* navigation in progress etc. */
    }
  }

  meta() {
    const ti = this.testInfo;
    return {
      captureSchemaVersion: CAPTURE_SCHEMA_VERSION,
      testId: ti.titlePath.slice(1).join(' > '),
      testFile: ti.file,
      title: ti.title,
      project: ti.project.name,
      repeatEachIndex: ti.repeatEachIndex,
      retry: ti.retry,
      status: ti.status,
      appVersion: process.env.T2A_APP_VERSION ?? null,
      runLabel: process.env.T2A_RUN_LABEL ?? null,
      row: this.rowInfo,
    };
  }
}

type Fixtures = { cap: Capture };

export const test = base.extend<Fixtures>({
  cap: async ({ context, page }, use, testInfo) => {
    const cap = new Capture(testInfo, () => page);
    // browser -> node event channel
    await context.exposeBinding('__t2aCap', (_src, e: any) => {
      if (e && typeof e === 'object') cap.events.push({ ...e, kind: String(e.kind), t: Number(e.t) || Date.now() });
    });
    await context.addInitScript(browserTaps);
    // mocks: record every route handler and every fulfilled/aborted request
    const wrapRoute = (target: any, scope: string) => {
      const orig = target.route.bind(target);
      target.route = async (url: any, handler: any, opts?: any) => {
        cap.push('mock.route', { scope, pattern: String(url) });
        const wrapped = async (route: any, request: any) => {
          const f = route.fulfill.bind(route);
          route.fulfill = async (o: any) => {
            cap.push('mock.fulfilled', { url: request.url(), method: request.method(), status: o?.status ?? 200 });
            return f(o);
          };
          const a = route.abort.bind(route);
          route.abort = async (code?: any) => {
            cap.push('mock.aborted', { url: request.url(), method: request.method() });
            return a(code);
          };
          return handler(route, request);
        };
        return orig(url, wrapped, opts);
      };
    };
    wrapRoute(context, 'context');
    wrapRoute(page, 'page');
    // response bodies: Playwright traces sometimes drop bodies (observed in up to ~half the runs of a flow);
    // keep our own copy of fetch/XHR/document text bodies (≤1 MB) so correlations never depend on that luck
    const bodyJobs: Promise<void>[] = [];
    context.on('response', (resp: any) => {
      const req = resp.request();
      const rt = req.resourceType();
      if (!['fetch', 'xhr', 'document'].includes(rt)) return;
      const ct = String(resp.headers()['content-type'] ?? '');
      if (!/json|text|xml|html|x-www-form-urlencoded|graphql/i.test(ct)) return;
      const t = Date.now();
      bodyJobs.push(
        resp
          .text()
          .then((text: string) => {
            if (text.length <= 1_048_576) cap.push('net.body', { method: req.method(), url: req.url(), status: resp.status(), mime: ct, text, tResp: t });
          })
          .catch(() => {}),
      );
    });
    cap.push('run.start', {});
    await use(cap);
    await Promise.race([Promise.all(bodyJobs), new Promise((r) => setTimeout(r, 5000))]);
    cap.push('run.end', {});
    await cap.snapshotStorage('end');
    try {
      const cookies = await context.cookies();
      cap.push('cookies.snapshot', {
        cookies: cookies.map((c) => ({ name: c.name, domain: c.domain, path: c.path, httpOnly: c.httpOnly, valueSha256: sha256(c.value) })),
      });
    } catch {}
    const out = { meta: cap.meta(), events: cap.events.sort((a, b) => a.t - b.t) };
    fs.writeFileSync(testInfo.outputPath('t2a-capture.json'), JSON.stringify(out, null, 1));
  },
});
