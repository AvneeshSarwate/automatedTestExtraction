// Field extraction (requests) and source extraction (responses, inputs, capture events).
import type { Req, FieldObs, Body } from './types.ts';

/** Headers the browser/HTTP stack manages; never part of the API contract. */
export const BROWSER_MANAGED = new Set([
  'user-agent', 'accept-encoding', 'accept-language', 'connection', 'host', 'content-length', 'upgrade-insecure-requests',
  'cache-control', 'pragma', 'priority', 'dnt', 'te', 'keep-alive', 'if-none-match', 'if-modified-since', 'purpose',
  'sec-purpose', 'accept', 'referer',
]);
export const isBrowserManaged = (h: string) => BROWSER_MANAGED.has(h) || h.startsWith('sec-') || h.startsWith(':');

export function canon(v: unknown): { value: string; jsonType: FieldObs['jsonType'] } {
  if (v === null) return { value: 'null', jsonType: 'null' };
  if (typeof v === 'string') return { value: v, jsonType: 'string' };
  if (typeof v === 'number') return { value: String(v), jsonType: 'number' };
  if (typeof v === 'boolean') return { value: String(v), jsonType: 'boolean' };
  return { value: JSON.stringify(v), jsonType: 'raw' };
}

const ident = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
export const ptrKey = (k: string) => (ident.test(k) ? '.' + k : '[' + JSON.stringify(k) + ']');

/** Flatten JSON into pointer -> leaf. Empty objects/arrays become leaves ('{}' / '[]'). */
export function flattenJson(v: unknown, prefix = '$', out: [string, unknown][] = []): [string, unknown][] {
  if (Array.isArray(v)) {
    if (v.length === 0) out.push([prefix, v]);
    v.forEach((x, i) => flattenJson(x, prefix + '[' + i + ']', out));
  } else if (v && typeof v === 'object') {
    const ks = Object.keys(v as object);
    if (ks.length === 0) out.push([prefix, v]);
    for (const k of ks) flattenJson((v as any)[k], prefix + ptrKey(k), out);
  } else out.push([prefix, v]);
  return out;
}

export function tryJson(text: string | null | undefined): { ok: true; v: unknown } | { ok: false } {
  if (text == null) return { ok: false };
  const s = text.trim();
  if (!s || !(s.startsWith('{') || s.startsWith('[') || s.startsWith('"'))) return { ok: false };
  try {
    return { ok: true, v: JSON.parse(s) };
  } catch {
    return { ok: false };
  }
}

export function bodyKind(b: Body | null, contentType = ''): 'none' | 'json' | 'form' | 'text' | 'multipart' | 'other' {
  if (!b || b.text == null || b.text === '') return 'none';
  const m = (b.mime || contentType).toLowerCase();
  if (m.includes('multipart/form-data')) return 'multipart';
  if (m.includes('x-www-form-urlencoded')) return 'form';
  if (m.includes('json') || m.includes('graphql') || tryJson(b.text).ok) return tryJson(b.text).ok ? 'json' : 'text';
  if (m.startsWith('text/') || m.includes('xml')) return 'text';
  return 'other';
}

export function parseCookieHeader(v: string): [string, string][] {
  return v
    .split(/;\s*/)
    .filter(Boolean)
    .map((p) => {
      const i = p.indexOf('=');
      return i < 0 ? [p.trim(), ''] : [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    }) as [string, string][];
}

export function parseMultipart(text: string, contentType: string): [string, string][] {
  const m = /boundary=("?)([^";]+)\1/i.exec(contentType);
  if (!m) return [];
  const parts = text.split('--' + m[2]);
  const out: [string, string][] = [];
  for (const p of parts) {
    const i = p.indexOf('\r\n\r\n') >= 0 ? p.indexOf('\r\n\r\n') : p.indexOf('\n\n');
    if (i < 0) continue;
    const head = p.slice(0, i);
    const name = /name="([^"]*)"/i.exec(head)?.[1];
    if (!name) continue;
    const file = /filename="([^"]*)"/i.exec(head);
    let val = p.slice(i).replace(/^\r?\n\r?\n/, '').replace(/\r?\n$/, '');
    out.push([file ? name + '#file' : name, file ? '[file:' + file[1] + ']' : val]);
  }
  return out;
}

/** All contract fields of a request. */
export function requestFields(r: Req): FieldObs[] {
  const out: FieldObs[] = [];
  const segs = r.path.split('/').slice(1);
  segs.forEach((s, i) => out.push({ field: 'path[' + i + ']', value: safeDecode(s), jsonType: 'string' }));
  const qc: Record<string, number> = {};
  for (const [k, v] of r.query) {
    const n = (qc[k] = (qc[k] ?? -1) + 1);
    out.push({ field: 'query.' + k + (n ? '[' + n + ']' : ''), value: v, jsonType: 'string' });
  }
  for (const [k, v] of r.reqHeaders) {
    if (k === 'cookie') {
      for (const [ck, cv] of parseCookieHeader(v)) out.push({ field: 'cookie.' + ck, value: cv, jsonType: 'string' });
      continue;
    }
    if (isBrowserManaged(k)) continue;
    out.push({ field: 'header.' + k, value: v, jsonType: 'string' });
  }
  const ct = r.reqHeaders.find(([k]) => k === 'content-type')?.[1] ?? '';
  const kind = bodyKind(r.reqBody, ct);
  const text = r.reqBody?.text ?? '';
  if (kind === 'json') {
    const j = tryJson(text);
    if (j.ok) for (const [p, v] of flattenJson(j.v)) out.push({ field: 'body' + p, ...canon(v) });
  } else if (kind === 'form') {
    const fc: Record<string, number> = {};
    for (const [k, v] of new URLSearchParams(text)) {
      const n = (fc[k] = (fc[k] ?? -1) + 1);
      out.push({ field: 'form.' + k + (n ? '[' + n + ']' : ''), value: v, jsonType: 'string' });
    }
  } else if (kind === 'multipart') {
    for (const [k, v] of parseMultipart(text, ct || r.reqBody?.mime || '')) out.push({ field: 'part.' + k, value: v, jsonType: 'string' });
  } else if (kind === 'text' || kind === 'other') out.push({ field: 'body', value: text, jsonType: 'string' });
  return out;
}

export function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Values a response makes available: loc -> value. */
export function responseValues(r: Req): [string, string][] {
  const out: [string, string][] = [];
  for (const [k, v] of r.respHeaders) {
    if (k === 'set-cookie') {
      for (const line of v.split('\n')) {
        const first = line.split(';')[0];
        const i = first.indexOf('=');
        if (i > 0) out.push(['setcookie.' + first.slice(0, i).trim(), first.slice(i + 1).trim()]);
      }
      continue;
    }
    if (k === 'location') {
      try {
        const u = new URL(v, r.url);
        u.pathname.split('/').slice(1).forEach((s, i) => out.push(['location.path[' + i + ']', safeDecode(s)]));
        for (const [qk, qv] of u.searchParams) out.push(['location.query.' + qk, qv]);
      } catch {}
    }
    if (['date', 'content-length', 'connection', 'keep-alive', 'expires', 'age'].includes(k)) continue;
    out.push(['header.' + k, v]);
  }
  const text = r.respBody?.text;
  if (text == null) return out;
  const mime = (r.respBody?.mime ?? '').toLowerCase();
  const j = tryJson(text);
  if (j.ok) {
    for (const [p, v] of flattenJson(j.v)) if (v !== null && typeof v !== 'object') out.push(['body' + p, canon(v).value]);
    if (typeof j.v === 'object' && j.v !== null) out.push(['json', text.length > 524288 ? text.slice(0, 524288) : text]); // whole document, for record lookups
  } else if (mime.includes('html') || /^\s*</.test(text)) {
    out.push(...htmlValues(text));
    out.push(['raw', text.length > 524288 ? text.slice(0, 524288) : text]);
  } else if (mime.includes('x-www-form-urlencoded')) {
    for (const [k, v] of new URLSearchParams(text)) out.push(['form.' + k, v]);
  } else if (text.length <= 2048) out.push(['text', text.trim()]);
  return out;
}

const attr = (tag: string, name: string) => {
  const m = new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag);
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? '') : null;
};
export function decodeEntities(s: string) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, '&');
}

export function htmlValues(html: string): [string, string][] {
  const out: [string, string][] = [];
  for (const m of html.matchAll(/<input\b[^>]*>/gi)) {
    const tag = m[0];
    const name = attr(tag, 'name') ?? attr(tag, 'id');
    const value = attr(tag, 'value');
    if (name && value !== null) out.push(['html.input.' + name, value]);
  }
  for (const m of html.matchAll(/<option\b[^>]*>/gi)) {
    const value = attr(m[0], 'value');
    if (value && /selected/i.test(m[0])) out.push(['html.selected', value]);
  }
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const name = attr(m[0], 'name') ?? attr(m[0], 'property');
    const content = attr(m[0], 'content');
    if (name && content !== null) out.push(['html.meta.' + name, content]);
  }
  for (const m of html.matchAll(/\s(?:href|action|src)\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    const v = decodeEntities(m[2] ?? m[3] ?? '');
    try {
      const u = new URL(v, 'http://x.invalid');
      for (const [k, qv] of u.searchParams) out.push(['html.link.query.' + k, qv]);
      u.pathname.split('/').slice(1).forEach((s, i) => s && out.push(['html.link.path[' + i + ']', safeDecode(s)]));
    } catch {}
  }
  for (const m of html.matchAll(/\sdata-([a-z0-9-]+)\s*=\s*("([^"]*)"|'([^']*)')/gi)) out.push(['html.data.' + m[1], decodeEntities(m[3] ?? m[4] ?? '')]);
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/(?:ld\+)?json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const j = tryJson(m[1]);
    if (j.ok) for (const [p, v] of flattenJson(j.v)) if (v !== null && typeof v !== 'object') out.push(['html.json' + p, canon(v).value]);
  }
  // repeated keys get a positional suffix (#n); positional sources are only trusted if stable across runs
  const seen: Record<string, number> = {};
  return out.map(([k, v]) => {
    const n = (seen[k] = (seen[k] ?? -1) + 1);
    return [n ? k + '#' + n : k, v] as [string, string];
  });
}
