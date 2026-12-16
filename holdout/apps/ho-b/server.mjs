// FreightPoint customer portal — server-rendered portal + JSON BFF (/bff/v2) for the
// interactive widgets. A second listener on :4712 emulates the third-party services the
// portal integrates with (hosted card fields / payments, and object storage for documents).
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 4711;
const EXT_PORT = 4712;
const EXT_ORIGIN = `http://127.0.0.1:${EXT_PORT}`;
const BUILD = '2026.11.3';
const APP_SECRET = crypto.randomBytes(32);
const STORE_SECRET = crypto.randomBytes(32); // shared with the storage provider (presign key)
const PAY_PK = 'pk_test_fp51Hx7QmN2vKd8RtY';
const PAY_SK = 'sk_test_fp51Hx7Qm' + crypto.randomBytes(6).toString('hex');
const SESSION_TTL_MS = 30 * 60 * 1000;

// ---------------------------------------------------------------- helpers
const hex = (n) => crypto.randomBytes(n).toString('hex');
const rid = (prefix, n = 8) => `${prefix}_${hex(n)}`;
const hmac = (key, s) => crypto.createHmac('sha256', key).update(s).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (minor, cur = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(minor / 100);
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const b32 = (n) => Array.from(crypto.randomBytes(n), (b) => B32[b % 32]).join('');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function readBody(req, limit = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
const parseForm = (buf) => Object.fromEntries(new URLSearchParams(buf.toString('utf8')));
function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}
function sendHtml(res, status, body, headers = {}) {
  send(res, status, body, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    ...headers,
  });
}
function sendJson(res, status, obj, headers = {}) {
  send(res, status, obj === undefined ? '' : JSON.stringify(obj), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
}
const redirect = (res, status, location, headers = {}) => send(res, status, '', { Location: location, ...headers });
const apiError = (res, status, code, message, extra = {}) => sendJson(res, status, { error: { code, message, ...extra } });

// ---------------------------------------------------------------- reference data
const ACCOUNTS = {
  ACM: { id: rid('acct', 6), code: 'ACM', name: 'Acme Industrial Supply', terms: 'CREDIT', creditLimitMinor: 5_000_000 },
  NWT: { id: rid('acct', 6), code: 'NWT', name: 'Northwind Traders', terms: 'PREPAID' },
  GLX: { id: rid('acct', 6), code: 'GLX', name: 'Globex Corporation', terms: 'CREDIT', creditLimitMinor: 800_000 },
  INI: { id: rid('acct', 6), code: 'INI', name: 'Initech Components', terms: 'PREPAID' },
};
const accountById = (id) => Object.values(ACCOUNTS).find((a) => a.id === id);

function hashPw(pw, salt) {
  return crypto.scryptSync(pw, salt, 32).toString('hex');
}
const USERS = {};
for (const [username, pw, displayName, accounts] of [
  ['acme.ops', 'Harbor#2026', 'Dana Ortiz', ['ACM']],
  ['northwind.ship', 'Nw!freight9', 'Sam Keller', ['NWT']],
  ['broker.lee', 'Br0ker$Lee', 'Lee Hartmann', ['GLX', 'INI']],
]) {
  const salt = hex(8);
  USERS[username] = { username, salt, hash: hashPw(pw, salt), displayName, accounts };
}

// [locode, name, aliases, lat, lon, kind]
const LOCATION_DATA = [
  ['NLRTM', 'Rotterdam', '', 51.95, 4.14, 'sea'],
  ['DEHAM', 'Hamburg', '', 53.54, 9.98, 'sea'],
  ['CNSHA', 'Shanghai', '', 31.23, 121.47, 'sea'],
  ['SGSIN', 'Singapore', '', 1.26, 103.84, 'sea'],
  ['USLAX', 'Los Angeles', 'long beach', 33.74, -118.27, 'sea'],
  ['USNYC', 'New York', 'newark', 40.68, -74.04, 'sea'],
  ['GBFXT', 'Felixstowe', 'london', 51.96, 1.35, 'sea'],
  ['BEANR', 'Antwerp', 'antwerpen', 51.26, 4.4, 'sea'],
  ['INNSA', 'Nhava Sheva (Mumbai)', 'mumbai jnpt', 18.95, 72.95, 'sea'],
  ['BRSSZ', 'Santos', 'sao paulo', -23.96, -46.3, 'sea'],
  ['AEJEA', 'Jebel Ali (Dubai)', 'dubai', 25.01, 55.06, 'sea'],
  ['HKHKG', 'Hong Kong', '', 22.3, 114.17, 'sea'],
  ['DEFRA', 'Frankfurt Airport', 'frankfurt', 50.03, 8.57, 'air'],
  ['USORD', "Chicago O'Hare", 'chicago', 41.98, -87.9, 'air'],
  ['HKHKG', 'Hong Kong Intl Airport', 'chek lap kok', 22.31, 113.92, 'air'],
  ['CNPVG', 'Shanghai Pudong Airport', 'shanghai', 31.14, 121.81, 'air'],
  ['DEHAM', 'Hamburg Airport', 'hamburg', 53.63, 9.99, 'air'],
  ['USJFK', 'New York JFK', 'new york', 40.64, -73.78, 'air'],
];
const LOCATIONS = LOCATION_DATA.map(([locode, name, aliases, lat, lon, kind]) => ({
  id: rid('loc', 5),
  locode,
  name,
  aliases,
  lat,
  lon,
  kind,
  country: locode.slice(0, 2),
}));
const locById = (id) => LOCATIONS.find((l) => l.id === id);

function distanceKm(a, b) {
  const R = 6371;
  const toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLon = toR(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const MODE_KIND = { FCL: 'sea', LCL: 'sea', AIR: 'air' };
const EQUIPMENT = { '20GP': 1, '40GP': 1.6, '40HC': 1.75, '40RF': 2.6 };
const INCOTERMS = ['EXW', 'FCA', 'FOB', 'CIF', 'DAP', 'DDP'];
const SERVICE_MULT = { ECONOMY: 0.85, STANDARD: 1, EXPRESS: 1.35 };
const CARRIERS = {
  sea: { ECONOMY: 'Pacific Meridian Shipping', STANDARD: 'Nordline Container Lines', EXPRESS: 'Nordline Priority' },
  lcl: { ECONOMY: 'Atlas Consolidators', STANDARD: 'Atlas Consolidators Direct' },
  air: { ECONOMY: 'Orion Air Cargo (Deferred)', STANDARD: 'Orion Air Cargo', EXPRESS: 'Skybridge Express' },
};
const DOC_TYPES = { CI: 'Commercial invoice', PL: 'Packing list', DGD: 'Dangerous goods declaration', POD: 'Proof of delivery' };

// ---------------------------------------------------------------- in-memory state
const preSessions = new Map(); // fp_pre -> createdAt
const sessions = new Map(); // sid -> session
const idempotency = new Map(); // `${account}:${key}` -> {hash, status, body}
const quoteRequests = new Map();
const offers = new Map();
const holds = new Map();
const insuranceQuotes = new Map();
const submissions = new Map(); // submissionId -> {sid, holdId, used}
const bookings = new Map(); // ref -> booking
const documents = new Map();
const shipments = new Map();

// seeded shipments per account
const seed = [
  ['SHP-ACM-24017', 'ACM', 'FCL', 'NLRTM', 'USNYC', 'IN_TRANSIT', false, [
    ['BKD', 'Booking confirmed', 'NLRTM', '2026-10-28T09:12:00Z'],
    ['GIN', 'Gate in at origin terminal', 'NLRTM', '2026-11-03T14:40:00Z'],
    ['DEP', 'Vessel departed', 'NLRTM', '2026-11-06T22:05:00Z'],
  ]],
  ['SHP-ACM-24022', 'ACM', 'LCL', 'DEHAM', 'USNYC', 'DELIVERED', false, [
    ['BKD', 'Booking confirmed', 'DEHAM', '2026-09-30T08:00:00Z'],
    ['DEP', 'Vessel departed', 'DEHAM', '2026-10-09T18:30:00Z'],
    ['ARR', 'Vessel arrived', 'USNYC', '2026-10-21T06:10:00Z'],
    ['DLV', 'Delivered to consignee', 'USNYC', '2026-10-27T15:45:00Z'],
  ]],
  ['SHP-ACM-24031', 'ACM', 'FCL', 'CNSHA', 'DEHAM', 'BOOKED', true, [
    ['BKD', 'Booking confirmed', 'CNSHA', '2026-11-18T03:20:00Z'],
  ]],
  ['SHP-NWT-11008', 'NWT', 'AIR', 'HKHKG', 'DEFRA', 'IN_TRANSIT', false, [
    ['BKD', 'Booking confirmed', 'HKHKG', '2026-11-19T02:00:00Z'],
    ['RCS', 'Received from shipper', 'HKHKG', '2026-11-20T07:15:00Z'],
    ['DEP', 'Flight departed', 'HKHKG', '2026-11-21T16:50:00Z'],
  ]],
  ['SHP-NWT-11012', 'NWT', 'LCL', 'SGSIN', 'GBFXT', 'AT_CUSTOMS', false, [
    ['BKD', 'Booking confirmed', 'SGSIN', '2026-10-12T05:00:00Z'],
    ['DEP', 'Vessel departed', 'SGSIN', '2026-10-17T11:00:00Z'],
    ['ARR', 'Vessel arrived', 'GBFXT', '2026-11-14T04:30:00Z'],
    ['CUS', 'Held for customs inspection', 'GBFXT', '2026-11-16T09:00:00Z'],
  ]],
  ['SHP-GLX-30551', 'GLX', 'FCL', 'BEANR', 'BRSSZ', 'IN_TRANSIT', false, [
    ['BKD', 'Booking confirmed', 'BEANR', '2026-11-02T10:00:00Z'],
    ['DEP', 'Vessel departed', 'BEANR', '2026-11-10T20:00:00Z'],
  ]],
  ['SHP-GLX-30560', 'GLX', 'LCL', 'INNSA', 'NLRTM', 'DELIVERED', false, [
    ['BKD', 'Booking confirmed', 'INNSA', '2026-09-01T06:00:00Z'],
    ['DEP', 'Vessel departed', 'INNSA', '2026-09-08T12:00:00Z'],
    ['ARR', 'Vessel arrived', 'NLRTM', '2026-10-02T07:00:00Z'],
    ['DLV', 'Delivered to consignee', 'NLRTM', '2026-10-06T13:20:00Z'],
  ]],
  ['SHP-INI-77002', 'INI', 'FCL', 'AEJEA', 'INNSA', 'BOOKED', true, [
    ['BKD', 'Booking confirmed', 'AEJEA', '2026-11-20T08:45:00Z'],
  ]],
];
for (const [ref, acct, mode, o, d, status, hazmat, ms] of seed) {
  const id = rid('shp', 6);
  shipments.set(id, {
    id, ref, accountCode: acct, mode, origin: o, destination: d, status, hazmat,
    milestones: ms.map(([code, label, loc, at]) => ({ code, label, locode: loc, at })),
    documents: [],
  });
}
const STATUS_LABEL = {
  BOOKED: 'Booked', IN_TRANSIT: 'In transit', AT_CUSTOMS: 'At customs', DELIVERED: 'Delivered',
  SUBMITTED: 'Submitted', CONFIRMED: 'Confirmed', ON_HOLD: 'On hold', PENDING_CREDIT_REVIEW: 'Pending credit review',
};

// ---------------------------------------------------------------- sessions
function getSession(req) {
  const sid = parseCookies(req).fp_sess;
  if (!sid) return null;
  const s = sessions.get(sid);
  if (!s) return null;
  if (Date.now() - s.lastSeen > SESSION_TTL_MS) {
    sessions.delete(sid);
    return null;
  }
  s.lastSeen = Date.now();
  return s;
}
const sessionAccount = (s) => (s && s.accountCode ? ACCOUNTS[s.accountCode] : null);
const safeNext = (n) => (typeof n === 'string' && /^\/portal(\/|$|\?)/.test(n) ? n : '/portal/shipments');

function requirePortal(req, res, url) {
  const s = getSession(req);
  const here = url.pathname + url.search;
  if (!s) {
    redirect(res, 302, '/login?next=' + encodeURIComponent(here));
    return null;
  }
  if (!s.accountCode) {
    redirect(res, 302, '/select-account?next=' + encodeURIComponent(here));
    return null;
  }
  return s;
}

function requireApi(req, res, url) {
  const s = getSession(req);
  if (!s || !s.accountCode) {
    apiError(res, 401, 'unauthenticated', 'Session expired. Please sign in again.');
    return null;
  }
  const dev = req.headers['x-device-id'];
  if (!dev || !UUID_RE.test(dev)) {
    apiError(res, 400, 'device_id_required', 'X-Device-Id header missing or malformed');
    return null;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = req.headers.origin;
    if (origin && origin !== `http://${req.headers.host}`) {
      apiError(res, 403, 'bad_origin', 'Cross-origin request rejected');
      return null;
    }
    if (!safeEq(req.headers['x-csrf-token'], s.csrf)) {
      apiError(res, 403, 'csrf', 'Invalid or missing CSRF token');
      return null;
    }
  }
  s.deviceId = dev;
  return s;
}

// ---------------------------------------------------------------- layout
function layout({ title, session, body, scripts = [], csrf = '', boot = null, wide = false }) {
  const acct = sessionAccount(session);
  const user = session ? USERS[session.username] : null;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · FreightPoint</title>
${csrf ? `<meta name="csrf-token" content="${esc(csrf)}">` : ''}
<link rel="stylesheet" href="/assets/portal.css?v=${BUILD}">
</head><body>
<header class="topbar">
  <a class="brand" href="/portal/shipments">FreightPoint<span>Portal</span></a>
  ${acct ? `<nav><a href="/portal/shipments">Shipments</a><a href="/portal/quotes/new">New quote</a></nav>
  <div class="who"><span data-testid="account-name">${esc(acct.name)} (${esc(acct.code)})</span> · ${esc(user.displayName)}
    <form method="post" action="/logout" class="inline"><input type="hidden" name="_csrf" value="${esc(session.csrf)}"><button class="link">Sign out</button></form></div>` : ''}
</header>
<main class="${wide ? 'wide' : ''}">${body}</main>
<footer>FreightPoint Logistics · build ${BUILD}</footer>
${boot ? `<script type="application/json" id="fp-boot">${JSON.stringify(boot).replace(/</g, '\\u003c')}</script>` : ''}
${scripts.map((s) => `<script src="/assets/${s}?v=${BUILD}" defer></script>`).join('\n')}
</body></html>`;
}

// ---------------------------------------------------------------- auth pages
function loginPage(res, { next = '', error = '', username = '', pre }) {
  const token = hmac(APP_SECRET, 'login:' + pre);
  const body = `<section class="card narrow">
  <h1>Sign in</h1>
  ${error ? `<div class="alert error" role="alert">${esc(error)}</div>` : ''}
  <form method="post" action="/login" autocomplete="on">
    <input type="hidden" name="_csrf" value="${token}">
    <input type="hidden" name="next" value="${esc(next)}">
    <label for="username">Username</label><input id="username" name="username" value="${esc(username)}" autocomplete="username" required>
    <label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required>
    <button type="submit" class="primary">Sign in</button>
  </form></section>`;
  return body;
}

function handleLoginGet(req, res, url) {
  let pre = parseCookies(req).fp_pre;
  const headers = {};
  if (!pre || !preSessions.has(pre)) {
    pre = hex(16);
    preSessions.set(pre, Date.now());
    headers['Set-Cookie'] = `fp_pre=${pre}; Path=/; HttpOnly; SameSite=Lax`;
  }
  sendHtml(res, 200, layout({ title: 'Sign in', body: loginPage(res, { next: url.searchParams.get('next') || '', pre }) }), headers);
}

async function handleLoginPost(req, res) {
  const f = parseForm(await readBody(req));
  const pre = parseCookies(req).fp_pre;
  if (!pre || !preSessions.has(pre) || !safeEq(f._csrf, hmac(APP_SECRET, 'login:' + pre))) {
    return sendHtml(res, 403, layout({ title: 'Session expired', body: `<section class="card narrow"><h1>Your sign-in form expired</h1><p><a href="/login">Try again</a></p></section>` }));
  }
  const u = USERS[String(f.username || '').trim().toLowerCase()];
  if (!u || !safeEq(hashPw(String(f.password || ''), u.salt), u.hash)) {
    return sendHtml(res, 401, layout({ title: 'Sign in', body: loginPage(res, { next: f.next, error: 'Incorrect username or password.', username: f.username, pre }) }));
  }
  preSessions.delete(pre);
  const sid = hex(24);
  const s = { sid, username: u.username, csrf: crypto.randomBytes(24).toString('base64url'), accountCode: null, createdAt: Date.now(), lastSeen: Date.now() };
  if (u.accounts.length === 1) s.accountCode = u.accounts[0];
  sessions.set(sid, s);
  const cookies = [
    `fp_sess=${sid}; Path=/; HttpOnly; SameSite=Lax`,
    `fp_pre=; Path=/; Max-Age=0`,
  ];
  const next = safeNext(f.next);
  if (!s.accountCode) return redirect(res, 302, '/select-account?next=' + encodeURIComponent(next), { 'Set-Cookie': cookies });
  redirect(res, 302, next, { 'Set-Cookie': cookies });
}

function handleSelectAccountGet(req, res, url) {
  const s = getSession(req);
  if (!s) return redirect(res, 302, '/login');
  const u = USERS[s.username];
  const next = safeNext(url.searchParams.get('next'));
  const items = u.accounts
    .map((c) => ACCOUNTS[c])
    .map(
      (a) => `<li><button type="submit" name="accountId" value="${a.id}" class="account-btn">${esc(a.name)} (${a.code})</button>
      <small>${a.terms === 'CREDIT' ? 'Invoiced (credit terms)' : 'Prepaid by card'}</small></li>`,
    )
    .join('');
  sendHtml(res, 200, layout({
    title: 'Choose account', session: s,
    body: `<section class="card narrow"><h1>Choose a customer account</h1>
    <p>You have access to several customer accounts. Pick the one you want to work in.</p>
    <form method="post" action="/session/account"><input type="hidden" name="_csrf" value="${esc(s.csrf)}"><input type="hidden" name="next" value="${esc(next)}">
    <ul class="accounts">${items}</ul></form></section>`,
  }));
}

async function handleSelectAccountPost(req, res) {
  const s = getSession(req);
  if (!s) return redirect(res, 302, '/login');
  const f = parseForm(await readBody(req));
  if (!safeEq(f._csrf, s.csrf)) return sendHtml(res, 403, 'Forbidden');
  const a = accountById(f.accountId);
  if (!a || !USERS[s.username].accounts.includes(a.code)) return sendHtml(res, 403, 'Account not available');
  s.accountCode = a.code;
  redirect(res, 303, safeNext(f.next));
}

// ---------------------------------------------------------------- portal pages
function quotePage(req, res, s) {
  const acct = sessionAccount(s);
  const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
  const locField = (key, label) => `<div class="field combo" data-combo="${key}">
      <label for="${key}-input">${label}</label>
      <input id="${key}-input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${key}-list" autocomplete="off" placeholder="City, port or UN/LOCODE">
      <ul id="${key}-list" role="listbox" aria-label="${label} suggestions" hidden></ul>
    </div>`;
  const body = `<section class="card">
  <h1>New quote</h1>
  <p class="muted">Instant rates for ${esc(acct.name)}. Quotes are valid for 72 hours.</p>
  <form id="quote-form" novalidate>
    <div class="grid2">
      <div class="field"><label for="mode">Transport mode</label>
        <select id="mode">${opt('', 'Select…')}${opt('FCL', 'Ocean – full container (FCL)')}${opt('LCL', 'Ocean – less than container (LCL)')}${opt('AIR', 'Air freight')}</select></div>
      <div class="field"><label for="incoterm">Incoterm</label>
        <select id="incoterm">${INCOTERMS.map((i) => opt(i, i)).join('')}</select></div>
    </div>
    <div class="grid2">${locField('origin', 'Origin')}${locField('destination', 'Destination')}</div>
    <fieldset id="fcl-section" hidden><legend>Equipment</legend>
      <div class="grid2"><div class="field"><label for="container-type">Container type</label>
        <select id="container-type">${opt('20GP', "20' standard")}${opt('40GP', "40' standard")}${opt('40HC', "40' high cube")}${opt('40RF', "40' reefer")}</select></div>
      <div class="field"><label for="container-count">Number of containers</label><input id="container-count" type="number" min="1" max="20" value="1"></div></div>
    </fieldset>
    <fieldset id="cargo-section" hidden><legend>Cargo</legend>
      <div class="grid2"><div class="field"><label for="weight">Gross weight (kg)</label><input id="weight" inputmode="decimal"></div>
      <div class="field"><label for="volume">Volume (m³)</label><input id="volume" inputmode="decimal"></div></div>
      <p class="muted" id="chargeable-hint"></p>
    </fieldset>
    <div class="grid2">
      <div class="field"><label class="check"><input type="checkbox" id="hazmat"> Dangerous goods (hazmat)</label>
        <div id="un-wrap" hidden><label for="un-number">UN number</label><input id="un-number" placeholder="e.g. 1263"></div></div>
      <div class="field"><label for="ready-date">Cargo ready date</label><input id="ready-date" type="date" readonly></div>
    </div>
    <div class="alert error" id="quote-error" role="alert" hidden></div>
    <button type="submit" class="primary" id="get-rates">Get rates</button>
  </form>
  </section>
  <section class="card" id="offers-panel" hidden aria-live="polite">
    <h2>Available rates</h2>
    <p id="pricing-status" class="muted"></p>
    <div id="offers" class="offers"></div>
  </section>`;
  sendHtml(res, 200, layout({
    title: 'New quote', session: s, csrf: s.csrf, body, scripts: ['common.js', 'quote.js'],
    boot: { account: acct.code, terms: acct.terms, apiBase: '/bff/v2', build: BUILD, features: { holdOffers: true, instantRates: true } },
  }));
}

function routeLabel(locId) {
  const l = locById(locId);
  return l ? `${l.name} (${l.locode})` : '?';
}

function bookingFormPage(res, s, hold, { values = {}, error = '', status = 200, host }) {
  const acct = sessionAccount(s);
  const offer = offers.get(hold.offerId);
  const qr = quoteRequests.get(offer.quoteRequestId);
  const submissionId = rid('sub', 10);
  submissions.set(submissionId, { sid: s.sid, holdId: hold.id, used: false });
  const prepaid = acct.terms === 'PREPAID';
  const v = (k) => esc(values[k] ?? '');
  const cargoDesc =
    qr.mode === 'FCL'
      ? `${qr.equipment[0].quantity} × ${qr.equipment[0].type}`
      : `${qr.cargo.grossWeightKg} kg / ${qr.cargo.volumeCbm} m³`;
  const body = `<section class="card">
  <h1>Book shipment</h1>
  ${error ? `<div class="alert error" role="alert" data-testid="booking-error">${esc(error)}</div>` : ''}
  <dl class="summary">
    <dt>Route</dt><dd>${esc(routeLabel(qr.originLocationId))} → ${esc(routeLabel(qr.destinationLocationId))}</dd>
    <dt>Service</dt><dd data-testid="summary-service">${esc(offer.serviceLabel)} · ${esc(offer.carrier)}</dd>
    <dt>Cargo</dt><dd>${esc(qr.mode)} · ${esc(cargoDesc)}${qr.dangerousGoods ? ` · DG ${esc(qr.dangerousGoods.unNumber)}` : ''}</dd>
    <dt>Freight</dt><dd data-testid="freight-total">${money(offer.totalMinor)}</dd>
    <dt>Rate held until</dt><dd>${new Date(hold.expiresAt).toISOString().slice(11, 16)} UTC</dd>
  </dl>
  <form method="post" action="/portal/bookings" id="booking-form" data-freight-minor="${offer.totalMinor}" data-hold-id="${hold.id}" data-terms="${acct.terms}">
    <input type="hidden" name="_csrf" value="${esc(s.csrf)}">
    <input type="hidden" name="submissionId" value="${submissionId}">
    <input type="hidden" name="holdId" value="${hold.id}">
    <div class="grid2">
      <div class="field"><label for="po">Customer reference (PO)</label><input id="po" name="poNumber" value="${v('poNumber')}" required></div>
      <div class="field"><label for="consignee">Consignee name</label><input id="consignee" name="consigneeName" value="${v('consigneeName')}" required></div>
    </div>
    <div class="field"><label for="goods">Goods description</label><input id="goods" name="goodsDescription" value="${v('goodsDescription')}" required></div>
    <fieldset><legend>Cargo insurance</legend>
      <label class="check"><input type="checkbox" id="insurance" name="insurance" ${values.insurance === 'on' ? 'checked' : ''}> Add all-risk cargo insurance</label>
      <div id="insurance-wrap" ${values.insurance === 'on' ? '' : 'hidden'}>
        <label for="cargo-value">Insured cargo value (USD)</label><input id="cargo-value" name="cargoValue" inputmode="decimal" value="${v('cargoValue')}">
        <p class="muted">Premium: <span data-testid="premium">—</span></p>
      </div>
      <input type="hidden" name="insuranceQuoteId" id="insurance-quote-id" value="">
    </fieldset>
    ${prepaid ? `<fieldset><legend>Payment</legend>
      <p class="muted">This account is prepaid. Your card is charged when the booking is placed.</p>
      <iframe id="card-frame" title="Secure card payment" src="${EXT_ORIGIN}/elements/v1/card?pk=${PAY_PK}&amp;parent=${encodeURIComponent('http://' + host)}&amp;locale=en" width="100%" height="150"></iframe>
      <div class="alert error" id="payment-error" role="alert" hidden></div>
      <input type="hidden" name="paymentToken" id="payment-token" value="">
      <input type="hidden" name="cardLast4" id="card-last4" value="">
    </fieldset>` : `<p class="muted">Invoiced to ${esc(acct.name)} on NET30 terms.</p>`}
    <input type="hidden" name="clientTz" id="client-tz" value="">
    <p class="total">Total due: <strong data-testid="grand-total">${money(offer.totalMinor)}</strong></p>
    <label class="check"><input type="checkbox" name="acceptTerms" id="accept-terms"> I accept the FreightPoint standard trading conditions</label>
    <button type="submit" class="primary" id="book-btn">${prepaid ? 'Pay and book' : 'Confirm booking'}</button>
  </form></section>`;
  sendHtml(res, status, layout({ title: 'Book shipment', session: s, csrf: s.csrf, body, scripts: ['common.js', 'booking.js'] }));
}

function handleBookingNew(req, res, url, s) {
  const hold = holds.get(url.searchParams.get('hold') || '');
  if (!hold || hold.accountCode !== s.accountCode) {
    return sendHtml(res, 404, layout({ title: 'Not found', session: s, body: `<section class="card"><h1>Rate hold not found</h1><p><a href="/portal/quotes/new">Start a new quote</a></p></section>` }));
  }
  if (hold.expiresAt < Date.now() || hold.consumed) {
    return sendHtml(res, 410, layout({ title: 'Expired', session: s, body: `<section class="card"><h1>This rate hold has expired</h1><p><a href="/portal/quotes/new">Get a fresh quote</a></p></section>` }));
  }
  bookingFormPage(res, s, hold, { host: req.headers.host });
}

const normalizeAmount = (s) => {
  const n = Number(String(s ?? '').replace(/[,\s]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};

async function payCharge({ amountMinor, token, description, idemKey, account }) {
  const body = new URLSearchParams({ amount: String(amountMinor), currency: 'usd', source: token, description, 'metadata[account]': account });
  const r = await fetch(`${EXT_ORIGIN}/v1/charges`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${PAY_SK}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Idempotency-Key': idemKey },
    body,
  });
  return { ok: r.ok, status: r.status, data: await r.json() };
}

async function handleBookingPost(req, res, s) {
  const f = parseForm(await readBody(req));
  const acct = sessionAccount(s);
  if (!safeEq(f._csrf, s.csrf)) return sendHtml(res, 403, layout({ title: 'Forbidden', session: s, body: '<section class="card"><h1>Form expired</h1></section>' }));
  const sub = submissions.get(f.submissionId || '');
  if (!sub || sub.sid !== s.sid || sub.holdId !== f.holdId) return sendHtml(res, 400, layout({ title: 'Bad request', session: s, body: '<section class="card"><h1>Invalid form submission</h1></section>' }));
  if (sub.used) {
    if (sub.bookingRef) return redirect(res, 303, `/portal/bookings/${sub.bookingRef}`);
    return sendHtml(res, 409, layout({ title: 'Duplicate', session: s, body: '<section class="card"><h1>This form was already submitted</h1></section>' }));
  }
  sub.used = true;
  const hold = holds.get(f.holdId);
  if (!hold || hold.accountCode !== s.accountCode || hold.consumed || hold.expiresAt < Date.now()) {
    return sendHtml(res, 410, layout({ title: 'Expired', session: s, body: '<section class="card"><h1>This rate hold has expired</h1></section>' }));
  }
  const offer = offers.get(hold.offerId);
  const qr = quoteRequests.get(offer.quoteRequestId);
  const host = req.headers.host;
  const fail = (msg, status = 422) => bookingFormPage(res, s, hold, { values: f, error: msg, status, host });

  const po = String(f.poNumber || '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9\-/]{2,29}$/.test(po)) return fail('Customer reference must be 3–30 letters, digits, "-" or "/".');
  if (!String(f.consigneeName || '').trim()) return fail('Consignee name is required.');
  if (!String(f.goodsDescription || '').trim()) return fail('Goods description is required.');
  if (f.acceptTerms !== 'on') return fail('You must accept the trading conditions.');

  let premiumMinor = 0;
  let insurance = null;
  if (f.insurance === 'on') {
    const iq = insuranceQuotes.get(f.insuranceQuoteId || '');
    const valueMinor = normalizeAmount(f.cargoValue);
    if (!iq || iq.holdId !== hold.id || iq.expiresAt < Date.now() || valueMinor !== iq.insuredValueMinor) {
      return fail('Insurance quote is missing or out of date. Re-enter the insured value.');
    }
    premiumMinor = iq.premiumMinor;
    insurance = { insuranceQuoteId: iq.id, insuredValueMinor: iq.insuredValueMinor, premiumMinor };
  }
  const totalMinor = offer.totalMinor + premiumMinor;
  const ref = `FBK-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${b32(5)}`;

  let payment = null;
  if (acct.terms === 'PREPAID') {
    if (!/^tok_[0-9a-f]{24}$/.test(f.paymentToken || '')) return fail('Card details are required for prepaid accounts.');
    let ch;
    try {
      ch = await payCharge({ amountMinor: totalMinor, token: f.paymentToken, description: `FreightPoint booking ${ref}`, idemKey: f.submissionId, account: acct.code });
    } catch {
      return fail('Payment provider unavailable, please retry.', 502);
    }
    if (!ch.ok) return fail(`Payment failed: ${ch.data?.error?.message || 'unknown error'}`, 402);
    payment = { chargeId: ch.data.id, last4: ch.data.source_last4, amountMinor: totalMinor };
  }

  hold.consumed = true;
  const booking = {
    ref, accountCode: acct.code, status: 'SUBMITTED', version: 1, createdAt: Date.now(),
    offerId: offer.offerId, quoteRequestId: qr.id, mode: qr.mode, service: offer.service, carrier: offer.carrier,
    origin: qr.originLocationId, destination: qr.destinationLocationId, hazmat: !!qr.dangerousGoods,
    poNumber: po, consigneeName: String(f.consigneeName).trim(), goodsDescription: String(f.goodsDescription).trim(),
    freightMinor: offer.totalMinor, insurance, totalMinor, payment, clientTz: f.clientTz || null,
    carrierBookingNo: null, statusReason: null,
  };
  bookings.set(ref, booking);
  sub.bookingRef = ref;
  // carrier confirmation happens asynchronously (EDI round-trip)
  setTimeout(() => {
    if (booking.mode === 'AIR' && booking.hazmat) {
      booking.status = 'ON_HOLD';
      booking.statusReason = 'Dangerous goods acceptance pending airline review';
    } else if (acct.terms === 'CREDIT' && totalMinor > acct.creditLimitMinor) {
      booking.status = 'PENDING_CREDIT_REVIEW';
      booking.statusReason = 'Booking value exceeds the per-booking credit limit';
    } else {
      booking.status = 'CONFIRMED';
      booking.carrierBookingNo = `${offer.carrier.slice(0, 3).toUpperCase()}${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;
    }
    booking.version++;
  }, 1400);
  redirect(res, 303, `/portal/bookings/${ref}`);
}

function handleBookingDetail(req, res, s, ref) {
  const b = bookings.get(ref);
  if (!b || b.accountCode !== s.accountCode) return sendHtml(res, 404, layout({ title: 'Not found', session: s, body: '<section class="card"><h1>Booking not found</h1></section>' }));
  const body = `<section class="card" id="booking" data-booking-ref="${esc(b.ref)}">
  <h1>Booking <span data-testid="booking-ref">${esc(b.ref)}</span></h1>
  <dl class="summary">
    <dt>Status</dt><dd><span data-testid="booking-status" class="badge">${esc(STATUS_LABEL[b.status])}</span> <span id="status-reason" class="muted">${esc(b.statusReason || '')}</span></dd>
    <dt>Carrier reference</dt><dd data-testid="carrier-ref">${esc(b.carrierBookingNo || 'Awaiting carrier')}</dd>
    <dt>Route</dt><dd>${esc(routeLabel(b.origin))} → ${esc(routeLabel(b.destination))}</dd>
    <dt>Service</dt><dd>${esc(b.carrier)}</dd>
    <dt>Customer reference</dt><dd data-testid="booking-po">${esc(b.poNumber)}</dd>
    <dt>Total</dt><dd data-testid="booking-total">${money(b.totalMinor)}</dd>
    ${b.payment ? `<dt>Paid with</dt><dd>Card ending ${esc(b.payment.last4)}</dd>` : ''}
  </dl></section>`;
  sendHtml(res, 200, layout({ title: `Booking ${b.ref}`, session: s, csrf: s.csrf, body, scripts: ['common.js', 'booking-status.js'] }));
}

function handleShipmentsList(req, res, url, s) {
  const q = (url.searchParams.get('q') || '').trim().toUpperCase();
  const status = url.searchParams.get('status') || '';
  const list = [...shipments.values()].filter(
    (x) => x.accountCode === s.accountCode && (!q || x.ref.includes(q)) && (!status || x.status === status),
  );
  const rows = list
    .map((x) => `<tr><td><a href="/portal/shipments/${x.id}">${esc(x.ref)}</a></td><td>${esc(x.mode)}</td><td>${esc(x.origin)} → ${esc(x.destination)}</td><td>${esc(STATUS_LABEL[x.status])}</td></tr>`)
    .join('');
  const recent = [...bookings.values()].filter((b) => b.accountCode === s.accountCode).length;
  const body = `<section class="card">
  <h1>Shipments</h1>
  <form method="get" action="/portal/shipments" class="search" role="search">
    <label for="q">Search shipments</label><input id="q" name="q" value="${esc(url.searchParams.get('q') || '')}" placeholder="Shipment reference">
    <select name="status" aria-label="Status filter"><option value="">All statuses</option>${['BOOKED', 'IN_TRANSIT', 'AT_CUSTOMS', 'DELIVERED'].map((k) => `<option value="${k}" ${status === k ? 'selected' : ''}>${STATUS_LABEL[k]}</option>`).join('')}</select>
    <button type="submit">Search</button>
  </form>
  <table class="list"><thead><tr><th>Reference</th><th>Mode</th><th>Route</th><th>Status</th></tr></thead>
  <tbody>${rows || '<tr><td colspan="4" class="muted">No shipments match your search.</td></tr>'}</tbody></table>
  <p class="muted">${recent} booking(s) placed in this session window.</p>
  </section>`;
  sendHtml(res, 200, layout({ title: 'Shipments', session: s, csrf: s.csrf, body, scripts: ['common.js'] }));
}

function handleShipmentDetail(req, res, s, id) {
  const x = shipments.get(id);
  if (!x || x.accountCode !== s.accountCode) return sendHtml(res, 404, layout({ title: 'Not found', session: s, body: '<section class="card"><h1>Shipment not found</h1></section>' }));
  const docs = x.documents
    .map((d) => documents.get(d))
    .map((d) => `<li>${esc(DOC_TYPES[d.docType])} — ${esc(d.fileName)} <span class="badge">${esc(d.status)}</span></li>`)
    .join('');
  const body = `<section class="card" id="shipment" data-shipment-id="${x.id}">
  <h1>Shipment <span data-testid="shipment-ref">${esc(x.ref)}</span></h1>
  <dl class="summary"><dt>Status</dt><dd data-testid="shipment-status">${esc(STATUS_LABEL[x.status])}</dd>
  <dt>Mode</dt><dd>${esc(x.mode)}${x.hazmat ? ' · Dangerous goods' : ''}</dd>
  <dt>Route</dt><dd>${esc(x.origin)} → ${esc(x.destination)}</dd>
  <dt>Latest event</dt><dd data-testid="last-milestone">Loading…</dd></dl>
  <h2>Tracking</h2><ol id="milestones" class="timeline"></ol>
  </section>
  <section class="card"><h2>Documents</h2>
  <ul id="doc-list">${docs || '<li class="muted" id="no-docs">No documents yet.</li>'}</ul>
  <form id="doc-form">
    <div class="grid2"><div class="field"><label for="doc-type">Document type</label>
      <select id="doc-type"><option value="">Select…</option>${Object.entries(DOC_TYPES).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
    <div class="field"><label for="doc-file">File (PDF, max 10 MB)</label><input id="doc-file" type="file" accept="application/pdf,.pdf"></div></div>
    <button type="submit" class="primary" id="doc-upload">Upload</button>
    <p id="doc-progress" class="muted"></p>
    <div id="doc-result" hidden><span>Document status: </span><strong data-testid="doc-status"></strong> <span data-testid="doc-message" class="muted"></span></div>
    <div class="alert error" id="doc-error" role="alert" hidden></div>
  </form></section>`;
  sendHtml(res, 200, layout({ title: x.ref, session: s, csrf: s.csrf, body, scripts: ['common.js', 'shipment.js'] }));
}

// ---------------------------------------------------------------- BFF: quotes
function todayUtc(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function priceOffers(qr) {
  const o = locById(qr.originLocationId);
  const d = locById(qr.destinationLocationId);
  const dist = distanceKm(o, d);
  const c = (usd) => Math.round(usd * 100);
  const services = qr.mode === 'LCL' ? ['ECONOMY', 'STANDARD'] : ['ECONOMY', 'STANDARD', 'EXPRESS'];
  return services.map((service) => {
    const mult = SERVICE_MULT[service];
    const lines = [];
    let transitDays;
    if (qr.mode === 'FCL') {
      const eq = qr.equipment[0];
      lines.push({ code: 'OCF', label: 'Ocean freight', amountMinor: c((450 + 0.11 * dist) * EQUIPMENT[eq.type] * eq.quantity * mult) });
      lines.push({ code: 'BAF', label: 'Bunker adjustment', amountMinor: Math.round(lines[0].amountMinor * 0.12) });
      if (qr.dangerousGoods) lines.push({ code: 'DGS', label: 'Dangerous goods surcharge', amountMinor: c(275 * eq.quantity) });
      transitDays = Math.round(dist / 711) + 4;
    } else if (qr.mode === 'LCL') {
      const wm = Math.max(1, qr.cargo.revenueTons);
      lines.push({ code: 'OCF', label: 'Ocean freight (W/M)', amountMinor: c(wm * (35 + 0.012 * dist) * mult) });
      lines.push({ code: 'BAF', label: 'Bunker adjustment', amountMinor: Math.round(lines[0].amountMinor * 0.12) });
      if (qr.dangerousGoods) lines.push({ code: 'DGS', label: 'Dangerous goods surcharge', amountMinor: c(275) });
      transitDays = Math.round(dist / 711) + 9;
    } else {
      const rate = 2.1 + (dist / 10000) * 1.5;
      lines.push({ code: 'AFR', label: 'Air freight', amountMinor: c(Math.max(150, qr.cargo.chargeableWeightKg * rate * mult)) });
      lines.push({ code: 'FSC', label: 'Fuel surcharge', amountMinor: Math.round(lines[0].amountMinor * 0.12) });
      if (qr.dangerousGoods) lines.push({ code: 'DGS', label: 'Dangerous goods surcharge', amountMinor: c(180) });
      transitDays = 3 + (dist > 8000 ? 1 : 0);
    }
    if (service === 'ECONOMY') transitDays += qr.mode === 'AIR' ? 2 : 6;
    if (service === 'EXPRESS') transitDays = Math.max(1, transitDays - (qr.mode === 'AIR' ? 2 : 3));
    if (qr.incoterm === 'EXW') {
      lines.push({ code: 'PUP', label: 'Origin pickup', amountMinor: c(180) });
      lines.push({ code: 'ECL', label: 'Export clearance', amountMinor: c(95) });
    }
    if (qr.incoterm === 'FCA') lines.push({ code: 'ECL', label: 'Export clearance', amountMinor: c(95) });
    if (qr.incoterm === 'DAP' || qr.incoterm === 'DDP') lines.push({ code: 'DLV', label: 'Destination delivery', amountMinor: c(220) });
    if (qr.incoterm === 'DDP') lines.push({ code: 'DTH', label: 'Duties & taxes handling', amountMinor: c(140) });
    lines.push({ code: 'DOC', label: 'Documentation fee', amountMinor: c(45) });
    const carrierSet = qr.mode === 'AIR' ? CARRIERS.air : qr.mode === 'LCL' ? CARRIERS.lcl : CARRIERS.sea;
    return {
      offerId: rid('ofr', 8),
      service,
      serviceLabel: service[0] + service.slice(1).toLowerCase(),
      carrier: carrierSet[service],
      transitDays,
      currency: 'USD',
      breakdown: lines,
      totalMinor: lines.reduce((a, l) => a + l.amountMinor, 0),
      validUntil: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    };
  });
}

function validateQuote(b) {
  const errs = [];
  if (!MODE_KIND[b.mode]) errs.push({ field: 'mode', message: 'Unsupported mode' });
  const o = locById(b.originLocationId);
  const d = locById(b.destinationLocationId);
  if (!o) errs.push({ field: 'originLocationId', message: 'Unknown origin' });
  if (!d) errs.push({ field: 'destinationLocationId', message: 'Unknown destination' });
  if (o && d && o.id === d.id) errs.push({ field: 'destinationLocationId', message: 'Origin and destination must differ' });
  if (o && MODE_KIND[b.mode] && o.kind !== MODE_KIND[b.mode]) errs.push({ field: 'originLocationId', message: 'Location not served by this mode' });
  if (d && MODE_KIND[b.mode] && d.kind !== MODE_KIND[b.mode]) errs.push({ field: 'destinationLocationId', message: 'Location not served by this mode' });
  if (!INCOTERMS.includes(b.incoterm)) errs.push({ field: 'incoterm', message: 'Unknown incoterm' });
  if (typeof b.cargoReadyDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.cargoReadyDate) || b.cargoReadyDate < todayUtc(-1) || b.cargoReadyDate > todayUtc(90))
    errs.push({ field: 'cargoReadyDate', message: 'Cargo ready date must be within the next 90 days' });
  if (b.mode === 'FCL') {
    const eq = Array.isArray(b.equipment) ? b.equipment[0] : null;
    if (!eq || !EQUIPMENT[eq.type] || !Number.isInteger(eq.quantity) || eq.quantity < 1 || eq.quantity > 20)
      errs.push({ field: 'equipment', message: 'Invalid equipment' });
  } else if (b.mode === 'LCL' || b.mode === 'AIR') {
    const cg = b.cargo || {};
    if (!(cg.grossWeightKg > 0) || !(cg.volumeCbm > 0)) errs.push({ field: 'cargo', message: 'Weight and volume are required' });
    else if (b.mode === 'LCL') {
      const rt = Math.round(Math.max(cg.grossWeightKg / 1000, cg.volumeCbm) * 1000) / 1000;
      if (cg.revenueTons !== rt) errs.push({ field: 'cargo.revenueTons', message: `Revenue tons mismatch (expected ${rt})` });
      if (cg.grossWeightKg > 15000) errs.push({ field: 'cargo.grossWeightKg', message: 'LCL max 15 t' });
    } else {
      const ch = Math.ceil(Math.max(cg.grossWeightKg, cg.volumeCbm * 167) * 2) / 2;
      if (cg.chargeableWeightKg !== ch) errs.push({ field: 'cargo.chargeableWeightKg', message: `Chargeable weight mismatch (expected ${ch})` });
    }
  }
  if (b.dangerousGoods != null && !/^UN\d{4}$/.test(b.dangerousGoods?.unNumber || '')) errs.push({ field: 'dangerousGoods.unNumber', message: 'UN number must look like UN1234' });
  return errs;
}

async function bffCreateQuote(req, res, s) {
  const key = req.headers['idempotency-key'];
  if (!key || !UUID_RE.test(key)) return apiError(res, 400, 'idempotency_key_required', 'Idempotency-Key header (UUID) is required');
  const raw = await readBody(req);
  let b;
  try {
    b = JSON.parse(raw.toString('utf8'));
  } catch {
    return apiError(res, 400, 'bad_json', 'Malformed JSON');
  }
  const ikey = `${s.accountCode}:${key}`;
  const bodyHash = crypto.createHash('sha256').update(raw).digest('hex');
  const prev = idempotency.get(ikey);
  if (prev) {
    if (prev.hash !== bodyHash) return apiError(res, 422, 'idempotency_conflict', 'Idempotency-Key reused with a different payload');
    return sendJson(res, prev.status, prev.body, { 'Idempotent-Replayed': 'true', Location: prev.body.links.self });
  }
  const errs = validateQuote(b);
  if (errs.length) return apiError(res, 422, 'validation_failed', 'Quote request is invalid', { details: errs });
  const qr = {
    id: rid('qr', 8), accountCode: s.accountCode, status: 'PRICING', createdAt: Date.now(),
    mode: b.mode, originLocationId: b.originLocationId, destinationLocationId: b.destinationLocationId,
    incoterm: b.incoterm, cargoReadyDate: b.cargoReadyDate, equipment: b.mode === 'FCL' ? [b.equipment[0]] : null,
    cargo: b.mode === 'FCL' ? null : b.cargo, dangerousGoods: b.dangerousGoods || null, offers: null,
  };
  quoteRequests.set(qr.id, qr);
  // rating engine runs out-of-band
  setTimeout(() => {
    qr.offers = priceOffers(qr);
    for (const of of qr.offers) offers.set(of.offerId, { ...of, quoteRequestId: qr.id, accountCode: qr.accountCode });
    qr.status = 'PRICED';
  }, 900 + Math.floor(Math.random() * 600));
  const out = { quoteRequestId: qr.id, status: qr.status, pollIntervalMs: 500, links: { self: `/bff/v2/quote-requests/${qr.id}` } };
  idempotency.set(ikey, { hash: bodyHash, status: 202, body: out });
  sendJson(res, 202, out, { Location: out.links.self });
}

function bffGetQuote(req, res, s, id) {
  const qr = quoteRequests.get(id);
  if (!qr || qr.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Quote request not found');
  if (qr.status === 'PRICING') return sendJson(res, 200, { quoteRequestId: qr.id, status: 'PRICING' }, { 'Retry-After': '1' });
  sendJson(res, 200, {
    quoteRequestId: qr.id,
    status: qr.status,
    offers: qr.offers.map((o) => ({ offerId: o.offerId, service: o.service, serviceLabel: o.serviceLabel, carrier: o.carrier, transitDays: o.transitDays, currency: o.currency, totalMinor: o.totalMinor, breakdown: o.breakdown, validUntil: o.validUntil })),
  });
}

async function bffHoldOffer(req, res, s, offerId) {
  let b = {};
  try {
    b = JSON.parse((await readBody(req)).toString('utf8') || '{}');
  } catch {
    return apiError(res, 400, 'bad_json', 'Malformed JSON');
  }
  const of = offers.get(offerId);
  if (!of || of.accountCode !== s.accountCode || of.quoteRequestId !== b.quoteRequestId) return apiError(res, 404, 'not_found', 'Offer not found');
  if (Date.parse(of.validUntil) < Date.now()) return apiError(res, 409, 'offer_expired', 'Offer has expired');
  const hold = { id: rid('hld', 8), offerId, accountCode: s.accountCode, expiresAt: Date.now() + 20 * 60 * 1000, consumed: false };
  holds.set(hold.id, hold);
  sendJson(res, 201, { holdId: hold.id, expiresAt: new Date(hold.expiresAt).toISOString(), bookingUrl: `/portal/bookings/new?hold=${hold.id}` });
}

function bffInsuranceQuote(req, res, url, s) {
  const hold = holds.get(url.searchParams.get('holdId') || '');
  if (!hold || hold.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Hold not found');
  const v = normalizeAmount(url.searchParams.get('insuredValue'));
  if (!v) return apiError(res, 422, 'validation_failed', 'insuredValue must be a positive number');
  if (v > 500_000_00) return apiError(res, 422, 'over_limit', 'Insured value above USD 500,000 requires manual underwriting');
  const premiumMinor = Math.max(4500, Math.round(v * 0.0035));
  const q = { id: rid('insq', 8), holdId: hold.id, insuredValueMinor: v, premiumMinor, expiresAt: Date.now() + 15 * 60 * 1000 };
  insuranceQuotes.set(q.id, q);
  sendJson(res, 200, { insuranceQuoteId: q.id, insuredValueMinor: v, premiumMinor, currency: 'USD', rate: 0.0035, minimumPremiumMinor: 4500 });
}

function bffBookingStatus(req, res, s, ref) {
  const b = bookings.get(ref);
  if (!b || b.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Booking not found');
  const etag = `W/"${b.ref}-v${b.version}"`;
  if (req.headers['if-none-match'] === etag) return send(res, 304, '', { ETag: etag, 'Cache-Control': 'no-cache' });
  sendJson(res, 200, {
    bookingRef: b.ref, status: b.status, statusLabel: STATUS_LABEL[b.status], statusReason: b.statusReason,
    carrierBookingNo: b.carrierBookingNo, totalMinor: b.totalMinor, terminal: b.status !== 'SUBMITTED',
  }, { ETag: etag, 'Cache-Control': 'no-cache' });
}

// ---------------------------------------------------------------- BFF: shipments & documents
function bffMilestones(req, res, s, id) {
  const x = shipments.get(id);
  if (!x || x.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Shipment not found');
  const items = x.milestones.map((m) => {
    const l = LOCATIONS.find((z) => z.locode === m.locode);
    return { ...m, locationName: l ? l.name : m.locode };
  });
  sendJson(res, 200, { shipmentId: x.id, ref: x.ref, status: x.status, milestones: items });
}

function presign(key, contentType, checksumB64, expires) {
  return hmac(STORE_SECRET, `PUT\n${key}\n${contentType}\n${checksumB64}\n${expires}`);
}

async function bffCreateDocument(req, res, s, shipmentId) {
  const x = shipments.get(shipmentId);
  if (!x || x.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Shipment not found');
  let b;
  try {
    b = JSON.parse((await readBody(req)).toString('utf8'));
  } catch {
    return apiError(res, 400, 'bad_json', 'Malformed JSON');
  }
  if (!DOC_TYPES[b.docType]) return apiError(res, 422, 'validation_failed', 'Unknown document type');
  if (b.contentType !== 'application/pdf') return apiError(res, 415, 'unsupported_type', 'Only PDF documents are accepted');
  if (!Number.isInteger(b.sizeBytes) || b.sizeBytes <= 0 || b.sizeBytes > 10 * 1024 * 1024) return apiError(res, 422, 'validation_failed', 'File must be 1 byte – 10 MB');
  if (!/^[0-9a-f]{64}$/.test(b.sha256 || '')) return apiError(res, 422, 'validation_failed', 'sha256 (hex) required');
  const fileName = String(b.fileName || 'document.pdf').replace(/[^\w.\-]+/g, '_').slice(0, 80);
  const doc = {
    id: rid('doc', 8), shipmentId, accountCode: s.accountCode, docType: b.docType, fileName, sizeBytes: b.sizeBytes,
    sha256: b.sha256, status: 'AWAITING_UPLOAD', reason: null, objectKey: null, createdAt: Date.now(),
  };
  doc.objectKey = `${s.accountCode.toLowerCase()}/${x.ref}/${doc.id}/${fileName}`;
  documents.set(doc.id, doc);
  const checksum = Buffer.from(b.sha256, 'hex').toString('base64');
  const expires = Math.floor(Date.now() / 1000) + 300;
  const sig = presign(doc.objectKey, 'application/pdf', checksum, expires);
  const uploadUrl = `${EXT_ORIGIN}/store/fp-docs/${doc.objectKey.split('/').map(encodeURIComponent).join('/')}?X-Expires=${expires}&X-Signature=${sig}`;
  sendJson(res, 201, {
    documentId: doc.id,
    status: doc.status,
    upload: { method: 'PUT', url: uploadUrl, headers: { 'Content-Type': 'application/pdf', 'x-checksum-sha256': checksum }, expiresAt: new Date(expires * 1000).toISOString() },
  });
}

async function bffFinalizeDocument(req, res, s, shipmentId, docId) {
  const doc = documents.get(docId);
  if (!doc || doc.accountCode !== s.accountCode || doc.shipmentId !== shipmentId) return apiError(res, 404, 'not_found', 'Document not found');
  let b;
  try {
    b = JSON.parse((await readBody(req)).toString('utf8'));
  } catch {
    return apiError(res, 400, 'bad_json', 'Malformed JSON');
  }
  if (doc.status !== 'AWAITING_UPLOAD') return apiError(res, 409, 'already_finalized', 'Document already finalized');
  const obj = objectStore.get(doc.objectKey);
  if (!obj) return apiError(res, 409, 'upload_missing', 'Object not found in storage');
  if (b.etag !== obj.etag) return apiError(res, 409, 'etag_mismatch', 'ETag does not match stored object');
  doc.status = 'SCANNING';
  const x = shipments.get(shipmentId);
  x.documents.push(doc.id);
  setTimeout(() => {
    const head = obj.body.subarray(0, 5).toString('latin1');
    if (head !== '%PDF-') {
      doc.status = 'REJECTED';
      doc.reason = 'File is not a valid PDF document';
    } else if (doc.docType === 'DGD' && !x.hazmat) {
      doc.status = 'REJECTED';
      doc.reason = 'Not applicable: shipment has no dangerous goods';
    } else if (doc.docType === 'POD' && x.status !== 'DELIVERED') {
      doc.status = 'REJECTED';
      doc.reason = 'Proof of delivery can only be filed after delivery';
    } else {
      doc.status = 'ACCEPTED';
      doc.reason = null;
    }
  }, 700 + Math.floor(Math.random() * 500));
  sendJson(res, 202, { documentId: doc.id, status: doc.status, links: { self: `/bff/v2/documents/${doc.id}` } });
}

function bffGetDocument(req, res, s, docId) {
  const doc = documents.get(docId);
  if (!doc || doc.accountCode !== s.accountCode) return apiError(res, 404, 'not_found', 'Document not found');
  sendJson(res, 200, { documentId: doc.id, docType: doc.docType, fileName: doc.fileName, status: doc.status, reason: doc.reason });
}

function bffLocations(req, res, url) {
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const kind = url.searchParams.get('kind');
  const limit = Math.min(20, Number(url.searchParams.get('limit')) || 8);
  if (q.length < 2) return sendJson(res, 200, { items: [] });
  const items = LOCATIONS.filter((l) => (!kind || l.kind === kind) && (l.name.toLowerCase().includes(q) || l.locode.toLowerCase().startsWith(q) || l.aliases.includes(q)))
    .slice(0, limit)
    .map((l) => ({ id: l.id, locode: l.locode, name: l.name, country: l.country, kind: l.kind }));
  sendJson(res, 200, { items }, { 'Cache-Control': 'private, max-age=60' });
}

// ---------------------------------------------------------------- main app router
const STATIC_TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
function serveStatic(res, name) {
  if (!/^[\w.-]+$/.test(name)) return send(res, 404, 'not found');
  const p = path.join(__dirname, 'public', name);
  fs.readFile(p, (err, data) => {
    if (err) return send(res, 404, 'not found');
    send(res, 200, data, { 'Content-Type': STATIC_TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=300' });
  });
}

async function app(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  const m = req.method;
  let mm;
  if (p === '/healthz') return sendJson(res, 200, { ok: true, build: BUILD });
  if (p.startsWith('/assets/')) return serveStatic(res, p.slice(8));
  if (p === '/favicon.ico') return send(res, 204, '');
  if (p === '/' && m === 'GET') return redirect(res, 302, getSession(req) ? '/portal/shipments' : '/login');
  if (p === '/login' && m === 'GET') return handleLoginGet(req, res, url);
  if (p === '/login' && m === 'POST') return handleLoginPost(req, res);
  if (p === '/select-account' && m === 'GET') return handleSelectAccountGet(req, res, url);
  if (p === '/session/account' && m === 'POST') return handleSelectAccountPost(req, res);
  if (p === '/logout' && m === 'POST') {
    const s = getSession(req);
    const f = parseForm(await readBody(req));
    if (s && safeEq(f._csrf, s.csrf)) sessions.delete(s.sid);
    return redirect(res, 303, '/login', { 'Set-Cookie': 'fp_sess=; Path=/; Max-Age=0' });
  }

  if (p.startsWith('/portal')) {
    const s = requirePortal(req, res, url);
    if (!s) return;
    if (p === '/portal' || p === '/portal/') return redirect(res, 302, '/portal/shipments');
    if (p === '/portal/quotes/new' && m === 'GET') return quotePage(req, res, s);
    if (p === '/portal/bookings/new' && m === 'GET') return handleBookingNew(req, res, url, s);
    if (p === '/portal/bookings' && m === 'POST') return handleBookingPost(req, res, s);
    if ((mm = p.match(/^\/portal\/bookings\/(FBK-[\w-]+)$/)) && m === 'GET') return handleBookingDetail(req, res, s, mm[1]);
    if (p === '/portal/shipments' && m === 'GET') return handleShipmentsList(req, res, url, s);
    if ((mm = p.match(/^\/portal\/shipments\/(shp_[0-9a-f]+)$/)) && m === 'GET') return handleShipmentDetail(req, res, s, mm[1]);
    return sendHtml(res, 404, layout({ title: 'Not found', session: s, body: '<section class="card"><h1>Page not found</h1></section>' }));
  }

  if (p.startsWith('/bff/v2/')) {
    const s = requireApi(req, res, url);
    if (!s) return;
    const r = p.slice('/bff/v2'.length);
    if (r === '/locations' && m === 'GET') return bffLocations(req, res, url);
    if (r === '/quote-requests' && m === 'POST') return bffCreateQuote(req, res, s);
    if ((mm = r.match(/^\/quote-requests\/(qr_[0-9a-f]+)$/)) && m === 'GET') return bffGetQuote(req, res, s, mm[1]);
    if ((mm = r.match(/^\/offers\/(ofr_[0-9a-f]+)\/hold$/)) && m === 'POST') return bffHoldOffer(req, res, s, mm[1]);
    if (r === '/insurance/quote' && m === 'GET') return bffInsuranceQuote(req, res, url, s);
    if ((mm = r.match(/^\/bookings\/(FBK-[\w-]+)$/)) && m === 'GET') return bffBookingStatus(req, res, s, mm[1]);
    if ((mm = r.match(/^\/shipments\/(shp_[0-9a-f]+)\/milestones$/)) && m === 'GET') return bffMilestones(req, res, s, mm[1]);
    if ((mm = r.match(/^\/shipments\/(shp_[0-9a-f]+)\/documents$/)) && m === 'POST') return bffCreateDocument(req, res, s, mm[1]);
    if ((mm = r.match(/^\/shipments\/(shp_[0-9a-f]+)\/documents\/(doc_[0-9a-f]+)\/finalize$/)) && m === 'POST') return bffFinalizeDocument(req, res, s, mm[1], mm[2]);
    if ((mm = r.match(/^\/documents\/(doc_[0-9a-f]+)$/)) && m === 'GET') return bffGetDocument(req, res, s, mm[1]);
    return apiError(res, 404, 'not_found', 'No such endpoint');
  }
  send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
}

// ================================================================ third-party services (:4712)
// "PayGate" hosted card fields + charges API, and "Blobstore" object storage.
const payTokens = new Map();
const payCharges = new Map();
const chargeIdem = new Map();
const objectStore = new Map();

const luhn = (num) => {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};
const brandOf = (n) => (/^4/.test(n) ? 'visa' : /^5[1-5]/.test(n) ? 'mastercard' : /^3[47]/.test(n) ? 'amex' : 'unknown');

function cardElementPage(url) {
  const parent = url.searchParams.get('parent') || '';
  return `<!doctype html><html><head><meta charset="utf-8"><title>PayGate secure card field</title>
<style>body{font:14px system-ui,sans-serif;margin:0;padding:8px;background:#fbfbfd}label{display:block;font-size:12px;color:#445;margin-top:6px}
input{width:100%;box-sizing:border-box;padding:7px;border:1px solid #c9ccd6;border-radius:4px;font-size:14px}.row{display:flex;gap:8px}.row>div{flex:1}
.badge{font-size:11px;color:#778}</style></head><body>
<div><label for="cardnumber">Card number</label><input id="cardnumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234"></div>
<div class="row"><div><label for="exp">Expiry (MM/YY)</label><input id="exp" autocomplete="cc-exp" placeholder="MM/YY"></div>
<div><label for="cvc">CVC</label><input id="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123"></div></div>
<p class="badge">Secured by PayGate</p>
<script>window.__PG_CONFIG=${JSON.stringify({ pk: url.searchParams.get('pk'), parent, v: '1.4.2' }).replace(/</g, '\\u003c')};</script>
<script src="/elements/v1/card.js"></script></body></html>`;
}

const CARD_JS = `(function(){
  var cfg = window.__PG_CONFIG;
  var muid = (function(){ try { var m = sessionStorage.getItem('__pg_muid'); if (m) return m; m = crypto.randomUUID(); sessionStorage.setItem('__pg_muid', m); return m; } catch(e) { return crypto.randomUUID(); } })();
  var sid = crypto.randomUUID();
  function q(id){ return document.getElementById(id); }
  window.addEventListener('message', function(ev){
    if (ev.origin !== cfg.parent) return;
    var msg = ev.data || {};
    if (msg.type !== 'paygate:tokenize') return;
    var parts = q('exp').value.split('/');
    var mm = (parts[0]||'').trim(), yy = (parts[1]||'').trim();
    var body = new URLSearchParams();
    body.set('card[number]', q('cardnumber').value.replace(/[\\s-]/g, ''));
    body.set('card[exp_month]', String(parseInt(mm, 10) || ''));
    body.set('card[exp_year]', yy.length === 2 ? '20' + yy : yy);
    body.set('card[cvc]', q('cvc').value.trim());
    body.set('muid', muid); body.set('sid', sid);
    body.set('payment_user_agent', 'paygate.js/' + cfg.v + '; card-element');
    body.set('time_on_page', String(Math.round(performance.now())));
    fetch('/v1/tokens', { method: 'POST', headers: { 'Authorization': 'Bearer ' + cfg.pk, 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        if (res.ok) parent.postMessage({ type: 'paygate:token', requestId: msg.requestId, token: { id: res.j.id, card: res.j.card } }, cfg.parent);
        else parent.postMessage({ type: 'paygate:error', requestId: msg.requestId, error: res.j.error }, cfg.parent);
      })
      .catch(function(){ parent.postMessage({ type: 'paygate:error', requestId: msg.requestId, error: { message: 'Network error' } }, cfg.parent); });
  });
  parent.postMessage({ type: 'paygate:ready', v: cfg.v }, cfg.parent);
})();`;

const STORE_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'PUT, GET, HEAD',
  'Access-Control-Allow-Headers': 'content-type, x-checksum-sha256',
  'Access-Control-Expose-Headers': 'ETag, x-request-id',
  'Access-Control-Max-Age': '600',
};

async function ext(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  const m = req.method;
  if (p === '/healthz') return sendJson(res, 200, { ok: true });
  if (p === '/elements/v1/card' && m === 'GET') {
    if (url.searchParams.get('pk') !== PAY_PK) return send(res, 400, 'invalid publishable key');
    return send(res, 200, cardElementPage(url), { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': `frame-ancestors ${url.searchParams.get('parent') || "'none'"}` });
  }
  if (p === '/elements/v1/card.js') return send(res, 200, CARD_JS, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
  if (p === '/v1/tokens' && m === 'POST') {
    const auth = req.headers.authorization || '';
    if (auth !== `Bearer ${PAY_PK}`) return sendJson(res, 401, { error: { type: 'invalid_request_error', message: 'Invalid API key provided' } });
    const f = parseForm(await readBody(req));
    const num = String(f['card[number]'] || '');
    const em = Number(f['card[exp_month]']);
    const ey = Number(f['card[exp_year]']);
    const cvc = String(f['card[cvc]'] || '');
    const err = (code, message, param) => sendJson(res, 402, { error: { type: 'card_error', code, message, param } });
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) return err('incorrect_number', 'Your card number is incorrect.', 'number');
    const now = new Date();
    if (!(em >= 1 && em <= 12) || !(ey >= 2000) || ey < now.getUTCFullYear() || (ey === now.getUTCFullYear() && em < now.getUTCMonth() + 1))
      return err('invalid_expiry', "Your card's expiration date is invalid.", 'exp');
    if (!/^\d{3,4}$/.test(cvc)) return err('invalid_cvc', "Your card's security code is invalid.", 'cvc');
    if (!f.muid) return sendJson(res, 400, { error: { type: 'invalid_request_error', message: 'Missing muid' } });
    const tok = { id: 'tok_' + hex(12), object: 'token', used: false, number: num, created: Math.floor(Date.now() / 1000), card: { brand: brandOf(num), last4: num.slice(-4), exp_month: em, exp_year: ey } };
    payTokens.set(tok.id, tok);
    return sendJson(res, 200, { id: tok.id, object: 'token', created: tok.created, livemode: false, card: tok.card });
  }
  if (p === '/v1/charges' && m === 'POST') {
    if ((req.headers.authorization || '') !== `Bearer ${PAY_SK}`) return sendJson(res, 401, { error: { type: 'invalid_request_error', message: 'Invalid API key provided' } });
    const idem = req.headers['idempotency-key'];
    if (idem && chargeIdem.has(idem)) {
      const prev = chargeIdem.get(idem);
      return sendJson(res, prev.status, prev.body);
    }
    const f = parseForm(await readBody(req));
    const tok = payTokens.get(f.source || '');
    let status;
    let body;
    if (!tok) {
      status = 400;
      body = { error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such token.' } };
    } else if (tok.used) {
      status = 400;
      body = { error: { type: 'invalid_request_error', code: 'token_already_used', message: 'You cannot use a token more than once.' } };
    } else {
      tok.used = true;
      if (tok.number === '4000000000000002') {
        status = 402;
        body = { error: { type: 'card_error', code: 'card_declined', decline_code: 'generic_decline', message: 'Your card was declined.' } };
      } else {
        const ch = { id: 'ch_' + hex(12), amount: Number(f.amount), currency: f.currency, status: 'succeeded', source_last4: tok.card.last4, description: f.description };
        payCharges.set(ch.id, ch);
        status = 200;
        body = ch;
      }
    }
    if (idem) chargeIdem.set(idem, { status, body });
    return sendJson(res, status, body);
  }
  if (p.startsWith('/store/fp-docs/')) {
    if (m === 'OPTIONS') return send(res, 204, '', STORE_CORS);
    const key = p.slice('/store/fp-docs/'.length).split('/').map(decodeURIComponent).join('/');
    if (m === 'PUT') {
      const expires = Number(url.searchParams.get('X-Expires'));
      const sig = url.searchParams.get('X-Signature') || '';
      const ct = req.headers['content-type'] || '';
      const sum = req.headers['x-checksum-sha256'] || '';
      const xml = (code, msg) => `<?xml version="1.0" encoding="UTF-8"?><Error><Code>${code}</Code><Message>${msg}</Message></Error>`;
      if (!expires || expires * 1000 < Date.now()) return send(res, 403, xml('AccessDenied', 'Request has expired'), { ...STORE_CORS, 'Content-Type': 'application/xml' });
      if (!safeEq(sig, presign(key, ct, sum, expires))) return send(res, 403, xml('SignatureDoesNotMatch', 'The request signature we calculated does not match the signature you provided'), { ...STORE_CORS, 'Content-Type': 'application/xml' });
      const body = await readBody(req);
      if (crypto.createHash('sha256').update(body).digest('base64') !== sum) return send(res, 400, xml('BadDigest', 'The checksum you specified did not match what we received'), { ...STORE_CORS, 'Content-Type': 'application/xml' });
      const etag = `"${crypto.createHash('md5').update(body).digest('hex')}"`;
      objectStore.set(key, { body, etag, contentType: ct, storedAt: Date.now() });
      return send(res, 200, '', { ...STORE_CORS, ETag: etag, 'x-request-id': hex(8) });
    }
    return send(res, 405, '', STORE_CORS);
  }
  send(res, 404, 'not found');
}

function wrap(handler) {
  return (req, res) =>
    Promise.resolve(handler(req, res)).catch((e) => {
      console.error(e);
      if (!res.headersSent) send(res, 500, 'Internal error');
      else res.end();
    });
}

const extServer = http.createServer(wrap(ext));
extServer.listen(EXT_PORT, () => {
  http.createServer(wrap(app)).listen(PORT, () => console.log(`FreightPoint portal on http://localhost:${PORT} (third-party services on ${EXT_ORIGIN})`));
});
