// Northgate Business Online - payments module (payees, payments, authorisations)
// Classic server-rendered app: form posts, PRG redirects, server-side sessions.
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 4611);
const ANALYTICS_PORT = Number(process.env.ANALYTICS_PORT || 4612);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const SESSION_COOKIE = 'NGSESSID';
const SESSION_IDLE_MS = 20 * 60 * 1000;

// ---------------------------------------------------------------- utilities
const rid = (prefix, bytes = 6) => prefix + crypto.randomBytes(bytes).toString('hex');
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (p) =>
  '£' + (p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ymd(d);
};
const longDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const REF_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const displayRef = () => {
  const b = crypto.randomBytes(8);
  let s = '';
  for (let i = 0; i < 8; i++) s += REF_ALPHA[b[i] % REF_ALPHA.length];
  return `NGP-${s.slice(0, 4)}-${s.slice(4)}`;
};
const safeEq = (a, b) => {
  const A = Buffer.from(String(a ?? ''));
  const B = Buffer.from(String(b ?? ''));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

// RFC 4648 base32 / RFC 4226 HOTP / RFC 6238 TOTP
function b32decode(s) {
  const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const c of s.replace(/=+$/, '').toUpperCase()) {
    const v = a.indexOf(c);
    if (v >= 0) bits += v.toString(2).padStart(5, '0');
  }
  const out = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(out);
}
function hotp(key, msg, digits) {
  const h = crypto.createHmac('sha1', key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const bin = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}
function totpAt(secret, counter) {
  const b = Buffer.alloc(8);
  b.writeBigUInt64BE(BigInt(counter));
  return hotp(b32decode(secret), b, 6);
}
function verifyTotp(secret, code) {
  const c = Math.floor(Date.now() / 30000);
  return [-1, 0, 1].some((w) => safeEq(totpAt(secret, c + w), code));
}
// challenge/response signing (token "SIGN" mode): HOTP over the ASCII challenge, 8 digits
const signResponse = (secret, challenge) => hotp(b32decode(secret), Buffer.from(challenge, 'ascii'), 8);

function hashPw(pw, salt) {
  return crypto.scryptSync(pw, salt, 32).toString('hex');
}

function parseAmount(raw) {
  const s = String(raw ?? '').trim().replace(/^£/, '');
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(s)) return null;
  const [w, f = ''] = s.replace(/,/g, '').split('.');
  return Number(w) * 100 + Number((f + '00').slice(0, 2));
}

function lev(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// ---------------------------------------------------------------- reference data
const COMPANY = 'Northgate Logistics Ltd';

const USERS = {};
for (const u of [
  { username: 'dmorgan', name: 'Dana Morgan', role: 'Administrator', password: 'Harbour#2291', totp: 'KRUGS4ZANFZSA3TPOQQGCIDTMVRXEZLU', sendLimit: 2500000, approveLimit: 2500000, approver: true },
  { username: 'rpatel', name: 'Ravi Patel', role: 'Finance Director', password: 'Anchor&Vale406', totp: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', sendLimit: 10000000, approveLimit: 25000000, approver: true },
  { username: 'lchen', name: 'Li Chen', role: 'Payments Officer', password: 'Quay!Lantern58', totp: null, sendLimit: 500000, approveLimit: 0, approver: false },
  { username: 'tokafor', name: 'Tobi Okafor', role: 'Accounts Clerk', password: 'Ledger$Pine73', totp: null, sendLimit: 0, approveLimit: 0, approver: false },
]) {
  const salt = crypto.randomBytes(16).toString('hex');
  USERS[u.username] = { ...u, id: rid('usr_', 4), salt, pwHash: hashPw(u.password, salt), devices: new Set() };
  delete USERS[u.username].password;
}
const userById = (id) => Object.values(USERS).find((u) => u.id === id);

const ACCOUNTS = [
  { id: rid('acc_'), name: 'Business Current', last4: '4417', sortCode: '30-94-57', balance: 245000000 },
  { id: rid('acc_'), name: 'Payroll', last4: '9032', sortCode: '30-94-57', balance: 380000000 },
  { id: rid('acc_'), name: 'Petty Cash', last4: '1186', sortCode: '30-94-57', balance: 24000 },
];
const accLabel = (a) => `${a.name} - ${a.last4}`;

const BANKS = {
  '309089': { bank: 'Lloyds Bank', branch: 'Leeds City' },
  '401162': { bank: 'HSBC UK', branch: 'Manchester Spring Gardens' },
  '200000': { bank: 'Barclays Bank UK', branch: 'London Corporate' },
  '608371': { bank: 'Starling Bank', branch: 'Head Office' },
  '070116': { bank: 'Nationwide Building Society', branch: 'Swindon' },
};

// Confirmation-of-Payee directory (other banks' account holders)
const DIRECTORY = [
  { sortCode: '401162', accountNumber: '70218845', name: 'Kestrel Freight Services Ltd', type: 'business' },
  { sortCode: '200000', accountNumber: '55102938', name: 'Hannah Whitlock', type: 'personal' },
  { sortCode: '608371', accountNumber: '13579246', name: 'Old Mill Joinery', type: 'business', closed: true },
  { sortCode: '309089', accountNumber: '88001234', name: 'Northside Utilities', type: 'business' },
  { sortCode: '309089', accountNumber: '41762209', name: 'Brightwater Office Supplies Ltd', type: 'business' },
  { sortCode: '401162', accountNumber: '30551874', name: 'Corran Engineering Ltd', type: 'business' },
  { sortCode: '200000', accountNumber: '62014475', name: 'Priya Raman', type: 'personal' },
  { sortCode: '608371', accountNumber: '90817263', name: 'Talbot & Hale LLP', type: 'business' },
];

const PAYEES = new Map();
for (const d of DIRECTORY.slice(0, 4)) {
  const p = { id: rid('pye_'), name: d.name, sortCode: d.sortCode, accountNumber: d.accountNumber, type: d.type, cop: 'MATCH', createdAt: Date.now() - 86400000 * 90 };
  PAYEES.set(p.id, p);
}

const PAYMENTS = new Map();

const STATUS_LABEL = {
  PENDING_AUTH: 'Awaiting authorisation',
  PROCESSING: 'Processing',
  COMPLETED: 'Completed',
  FAILED: 'Failed - returned by beneficiary bank',
  SCHEDULED: 'Scheduled',
  REJECTED: 'Rejected',
};

function normName(s) {
  return s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
function stripName(s) {
  return normName(s).replace(/\b(ltd|limited|plc|llp)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
function confirmationOfPayee(sortCode, accountNumber, name, type) {
  const e = DIRECTORY.find((d) => d.sortCode === sortCode && d.accountNumber === accountNumber);
  if (!e) return { result: 'NO_MATCH', reason: 'ACCOUNT_NOT_FOUND' };
  if (normName(e.name) === normName(name)) {
    if (e.type !== type) return { result: 'CLOSE_MATCH', reason: 'ACCOUNT_TYPE', suggestion: e.name, actualType: e.type };
    return { result: 'MATCH', suggestion: e.name };
  }
  const a = stripName(e.name), b = stripName(name);
  if (a === b || lev(a, b) <= 2) return { result: 'CLOSE_MATCH', reason: 'NAME', suggestion: e.name, actualType: e.type };
  return { result: 'NO_MATCH', reason: 'NAME' };
}

// asynchronous clearing simulation
function sendToScheme(p) {
  p.status = 'PROCESSING';
  p.updatedAt = Date.now();
  const delay = 1500 + Math.floor(Math.random() * 1500);
  setTimeout(() => {
    const payee = PAYEES.get(p.payeeId);
    const dir = DIRECTORY.find((d) => d.sortCode === payee.sortCode && d.accountNumber === payee.accountNumber);
    const acc = ACCOUNTS.find((a) => a.id === p.fromAccountId);
    if (dir && dir.closed) {
      p.status = 'FAILED';
      acc.balance += p.amount; // returned funds
    } else {
      p.status = 'COMPLETED';
    }
    p.updatedAt = Date.now();
  }, delay);
}
function release(p) {
  const acc = ACCOUNTS.find((a) => a.id === p.fromAccountId);
  acc.balance -= p.amount;
  if (p.executionDate > today()) {
    p.status = 'SCHEDULED';
    p.updatedAt = Date.now();
  } else sendToScheme(p);
}

// ---------------------------------------------------------------- sessions
const SESSIONS = new Map();
function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function newSession(res) {
  const s = { sid: crypto.randomBytes(24).toString('base64url'), csrf: crypto.randomBytes(24).toString('base64url'), seen: Date.now(), drafts: {}, copChecks: {}, challenges: {}, flash: null };
  SESSIONS.set(s.sid, s);
  res.cookies.push(`${SESSION_COOKIE}=${s.sid}; Path=/; HttpOnly; SameSite=Lax`);
  return s;
}
function getSession(req, res, create) {
  const sid = parseCookies(req)[SESSION_COOKIE];
  let s = sid && SESSIONS.get(sid);
  if (s && Date.now() - s.seen > SESSION_IDLE_MS) {
    SESSIONS.delete(s.sid);
    s = null;
  }
  if (s) {
    s.seen = Date.now();
    return s;
  }
  return create ? newSession(res) : null;
}
// session-fixation protection: new id + new CSRF token on every privilege change
function rotate(s, res) {
  SESSIONS.delete(s.sid);
  s.sid = crypto.randomBytes(24).toString('base64url');
  s.csrf = crypto.randomBytes(24).toString('base64url');
  SESSIONS.set(s.sid, s);
  res.cookies.push(`${SESSION_COOKIE}=${s.sid}; Path=/; HttpOnly; SameSite=Lax`);
}

// ---------------------------------------------------------------- rendering
function layout(req, s, { title, body, page, nav = true }) {
  const user = s && s.userId ? userById(s.userId) : null;
  const consent = parseCookies(req).ng_consent;
  const flash = s ? s.flash : null;
  if (s) s.flash = null;
  const pending = user && user.approver ? [...PAYMENTS.values()].filter((p) => p.status === 'PENDING_AUTH' && p.createdBy !== user.id).length : 0;
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} - Northgate Business Online</title>
${s ? `<meta name="csrf-token" content="${esc(s.csrf)}">` : ''}
<link rel="stylesheet" href="/static/app.css?v=3.14.2">
<script src="/static/app.js?v=3.14.2" defer></script>
</head><body data-page="${esc(page)}" data-analytics="http://localhost:${ANALYTICS_PORT}/collect">
${consent ? '' : `<div class="consent" id="consent-banner" role="region" aria-label="Cookie consent"><p>We use essential cookies to make this service work, and optional analytics cookies to improve it.</p><button type="button" class="btn" data-consent="all">Accept all cookies</button> <button type="button" class="btn secondary" data-consent="essential">Essential only</button></div>`}
<header class="top"><div class="brand">Northgate <span>Business Online</span></div>
${user && nav ? `<nav aria-label="Main"><a href="/accounts">Accounts</a><a href="/payments">Payments</a>${user.approver ? `<a href="/approvals">Approvals${pending ? ` <span class="badge">${pending}</span>` : ''}</a>` : ''}</nav>
<div class="who">${esc(user.name)} &middot; ${esc(COMPANY)}<form method="post" action="/logout" class="inline"><input type="hidden" name="_csrf" value="${esc(s.csrf)}"><button type="submit" class="link">Sign out</button></form></div>` : ''}
</header>
<main>
${flash ? `<div class="flash" role="status" data-testid="flash">${flash}</div>` : ''}
${body}
</main><footer>Northgate Bank plc. Authorised by the Prudential Regulation Authority.</footer></body></html>`;
}
function errorSummary(errors) {
  if (!errors || !errors.length) return '';
  return `<div class="error-summary" role="alert" data-testid="error-summary"><h2>There is a problem</h2><ul>${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
}

// ---------------------------------------------------------------- http plumbing
function send(res, status, body, headers = {}) {
  if (res.cookies.length) res.setHeader('Set-Cookie', res.cookies);
  res.writeHead(status, { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}
const html = (res, body, status = 200) => send(res, status, body, { 'Content-Type': 'text/html; charset=utf-8' });
const json = (res, obj, status = 200) => send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json' });
const redirect = (res, loc, status = 303) => send(res, status, '', { Location: loc });

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let n = 0;
    req.on('data', (c) => {
      n += c.length;
      if (n > 65536) reject(new Error('too large'));
      else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
function parseForm(str) {
  const o = {};
  for (const [k, v] of new URLSearchParams(str)) o[k] = v;
  return o;
}

function csrfFail(req, res, s) {
  html(res, layout(req, s, { title: 'Session expired', page: 'error', body: `<h1>Your session has expired</h1><p>For your security, this request could not be completed. <a href="/accounts">Return to your accounts</a>.</p>` }), 403);
}

// ---------------------------------------------------------------- pages
function loginPage(req, s, { error, username = '', signedOut } = {}) {
  return layout(req, s, {
    title: 'Sign in',
    page: 'login',
    nav: false,
    body: `<h1>Sign in to Business Online</h1>
${signedOut ? '<p class="notice" data-testid="signed-out">You have signed out securely.</p>' : ''}
${error ? errorSummary([error]) : ''}
<form method="post" action="/login" id="login-form" autocomplete="off">
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<input type="hidden" name="deviceId" id="deviceId" value="">
<label for="username">User ID</label><input id="username" name="username" value="${esc(username)}" autocapitalize="none">
<label for="password">Password</label><input id="password" name="password" type="password">
<button type="submit" class="btn">Sign in</button>
</form>`,
  });
}

function otpPage(req, s, error) {
  const u = userById(s.pendingUserId);
  return layout(req, s, {
    title: 'Verify it’s you',
    page: 'otp',
    nav: false,
    body: `<h1>Verify it’s you</h1>
${error ? errorSummary([error]) : ''}
<p>Hello ${esc(u.name)}. Enter the 6-digit code shown on your Northgate security token.</p>
<form method="post" action="/login/verify">
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<label for="otp">Security code</label><input id="otp" name="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code">
<button type="submit" class="btn">Verify</button>
</form>`,
  });
}

function accountsPage(req, s) {
  const u = userById(s.userId);
  return layout(req, s, {
    title: 'Accounts',
    page: 'accounts',
    body: `<h1>Accounts</h1>
${s.newDevice ? '<p class="notice">You signed in from a new device. If this wasn’t you, call us on 0345 000 0000.</p>' : ''}
<p class="muted">Signed in as ${esc(u.name)} (${esc(u.role)})</p>
<table class="grid"><thead><tr><th>Account</th><th>Sort code</th><th class="num">Available balance</th></tr></thead><tbody>
${ACCOUNTS.map((a) => `<tr><td>${esc(accLabel(a))}</td><td>${esc(a.sortCode)}</td><td class="num">${money(a.balance)}</td></tr>`).join('')}
</tbody></table>
<p><a class="btn" href="/payments/new">Make a payment</a></p>`,
  });
}

function paymentsListPage(req, s) {
  const list = [...PAYMENTS.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, 15);
  return layout(req, s, {
    title: 'Payments',
    page: 'payments',
    body: `<h1>Payments</h1>
<p class="actions"><a class="btn" href="/payments/new">Make a payment</a> <a class="btn secondary" href="/payees/new">Pay someone new</a></p>
<h2>Recent payments</h2>
${list.length ? `<table class="grid"><thead><tr><th>Payment ID</th><th>Payee</th><th>Date</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>
${list.map((p) => `<tr><td><a href="/payments/${p.id}">${esc(p.ref)}</a></td><td>${esc(PAYEES.get(p.payeeId).name)}</td><td>${esc(longDate(p.executionDate))}</td><td class="num">${money(p.amount)}</td><td>${esc(STATUS_LABEL[p.status])}</td></tr>`).join('')}
</tbody></table>` : '<p class="muted">No payments yet.</p>'}`,
  });
}

function paymentFormPage(req, s, { values = {}, errors = [] } = {}) {
  const payees = [...PAYEES.values()].sort((a, b) => a.name.localeCompare(b.name));
  return layout(req, s, {
    title: 'Make a payment',
    page: 'payment-new',
    body: `<h1>Make a payment</h1>
${errorSummary(errors)}
<form method="post" action="/payments/new" id="payment-form" novalidate>
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<label for="fromAccount">Pay from</label>
<select id="fromAccount" name="fromAccount"><option value="">Select an account</option>
${ACCOUNTS.map((a) => `<option value="${a.id}" data-balance="${a.balance}"${values.fromAccount === a.id ? ' selected' : ''}>${esc(accLabel(a))}</option>`).join('')}
</select>
<p class="hint" id="available"></p>
<label for="payee">Pay to</label>
<select id="payee" name="payee"><option value="">Select a payee</option>
${payees.map((p) => `<option value="${p.id}" data-mask="${esc(p.sortCode.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3'))} ${esc('••' + p.accountNumber.slice(-4))}"${values.payee === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}
</select>
<p class="hint" id="payee-detail"></p>
<p><a href="/payees/new">Pay someone new</a></p>
<label for="amount">Amount (£)</label><input id="amount" name="amount" inputmode="decimal" value="${esc(values.amount || '')}">
<label for="reference">Reference <span class="hint">(shown on their statement, max 18 characters)</span></label><input id="reference" name="reference" maxlength="18" value="${esc(values.reference || '')}">
<label for="executionDate">Payment date</label><input id="executionDate" name="executionDate" type="date" min="${today()}" max="${addDays(365)}" value="${esc(values.executionDate || today())}">
<div class="quote" id="quote" aria-live="polite"></div>
<button type="submit" class="btn">Continue</button>
</form>`,
  });
}

function validatePayment(s, f) {
  const errors = [];
  const acc = ACCOUNTS.find((a) => a.id === f.fromAccount);
  const payee = PAYEES.get(f.payee);
  const amount = parseAmount(f.amount);
  const ref = String(f.reference || '').trim().toUpperCase();
  const date = String(f.executionDate || '');
  if (!acc) errors.push('Select an account to pay from');
  if (!payee) errors.push('Select who you want to pay');
  if (amount === null || amount <= 0) errors.push('Enter an amount, like 125.50');
  else if (amount > 25000000) errors.push('The maximum single payment is £250,000.00');
  else if (acc && amount > acc.balance) errors.push(`The amount is more than the available balance in ${accLabel(acc)}`);
  if (!ref) errors.push('Enter a payment reference');
  else if (ref.length > 18 || !/^[A-Z0-9 \-./&]+$/.test(ref)) errors.push('Reference must be 18 characters or fewer and contain only letters, numbers, spaces and - . / &');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today() || date > addDays(365)) errors.push('Enter a payment date between today and one year from today');
  return { errors, acc, payee, amount, ref, date };
}

function reviewPage(req, s, d, errors = []) {
  const u = userById(s.userId);
  const acc = ACCOUNTS.find((a) => a.id === d.fromAccountId);
  const payee = PAYEES.get(d.payeeId);
  const canSend = d.amount <= u.sendLimit;
  return layout(req, s, {
    title: 'Check your payment',
    page: 'payment-review',
    body: `<h1>Check your payment</h1>
${errorSummary(errors)}
<dl class="summary">
<dt>From</dt><dd>${esc(accLabel(acc))}</dd>
<dt>To</dt><dd>${esc(payee.name)}<br><span class="muted">${esc(payee.sortCode.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3'))} &middot; ${esc(payee.accountNumber)}</span></dd>
<dt>Amount</dt><dd data-testid="review-amount">${money(d.amount)}</dd>
<dt>Reference</dt><dd>${esc(d.reference)}</dd>
<dt>Payment date</dt><dd>${d.executionDate === today() ? 'Today' : esc(longDate(d.executionDate))}</dd>
</dl>
${canSend ? '' : `<p class="notice" data-testid="auth-notice">${u.sendLimit === 0 ? 'Your user profile can create payments but cannot send them.' : `This payment is above your limit of ${money(u.sendLimit)}.`} It will be sent to an authoriser.</p>`}
<form method="post" action="/payments/new/confirm" id="confirm-form">
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<input type="hidden" name="draft" value="${esc(d.id)}">
<input type="hidden" name="nonce" value="${esc(d.nonce)}">
${canSend ? '<button type="submit" class="btn" name="action" value="send">Send payment</button> ' : ''}
<button type="submit" class="btn ${canSend ? 'secondary' : ''}" name="action" value="submit">Submit for authorisation</button>
<a href="/payments/new?draft=${esc(d.id)}">Change details</a>
</form>`,
  });
}

function paymentDetailPage(req, s, p) {
  const payee = PAYEES.get(p.payeeId);
  const acc = ACCOUNTS.find((a) => a.id === p.fromAccountId);
  const maker = userById(p.createdBy);
  const auth = p.decidedBy ? userById(p.decidedBy) : null;
  const poll = p.status === 'PROCESSING';
  const body = `<h1>Payment ${esc(p.ref)}</h1>
<div class="status-panel" data-payment-id="${p.id}" data-poll="${poll ? '1' : '0'}">
<p>Status: <strong class="status s-${p.status.toLowerCase()}" data-testid="payment-status" id="payment-status">${esc(STATUS_LABEL[p.status])}</strong></p>
</div>
<dl class="summary">
<dt>Payment ID</dt><dd data-testid="payment-ref">${esc(p.ref)}</dd>
<dt>From</dt><dd>${esc(accLabel(acc))}</dd>
<dt>To</dt><dd>${esc(payee.name)}</dd>
<dt>Amount</dt><dd data-testid="payment-amount">${money(p.amount)}</dd>
<dt>Reference</dt><dd>${esc(p.reference)}</dd>
<dt>Payment date</dt><dd>${esc(longDate(p.executionDate))}</dd>
<dt>Created by</dt><dd>${esc(maker.name)}</dd>
${auth ? `<dt>${p.status === 'REJECTED' ? 'Rejected' : 'Authorised'} by</dt><dd>${esc(auth.name)}</dd>` : ''}
${p.rejectReason ? `<dt>Reason</dt><dd>${esc(p.rejectReason)}</dd>` : ''}
</dl>
<p><a href="/payments">Back to payments</a></p>`;
  return layout(req, s, { title: `Payment ${p.ref}`, page: 'payment-detail', body });
}

function payeeFormPage(req, s, { values = {}, errors = [] } = {}) {
  const t = values.accountType || '';
  return layout(req, s, {
    title: 'Pay someone new',
    page: 'payee-new',
    body: `<h1>Pay someone new</h1>
${errorSummary(errors)}
<form method="post" action="/payees/new" id="payee-form" novalidate>
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<fieldset><legend>Account type</legend>
<label class="radio"><input type="radio" name="accountType" value="business"${t === 'business' ? ' checked' : ''}> Business account</label>
<label class="radio"><input type="radio" name="accountType" value="personal"${t === 'personal' ? ' checked' : ''}> Personal account</label>
</fieldset>
<label for="payeeName">Name on the account</label><input id="payeeName" name="payeeName" maxlength="40" value="${esc(values.payeeName || '')}">
<label for="sortCode">Sort code</label><input id="sortCode" name="sortCode" inputmode="numeric" maxlength="8" value="${esc(values.sortCode || '')}">
<p class="hint" id="bank-name" data-testid="bank-name"></p>
<label for="accountNumber">Account number</label><input id="accountNumber" name="accountNumber" inputmode="numeric" maxlength="10" value="${esc(values.accountNumber || '')}">
<button type="submit" class="btn">Continue</button> <a href="/payments">Cancel</a>
</form>`,
  });
}

function copCheckPage(req, s, c, errors = []) {
  const isClose = c.cop.result === 'CLOSE_MATCH';
  const typeWord = (t) => (t === 'business' ? 'business' : 'personal');
  let explain;
  if (isClose && c.cop.reason === 'ACCOUNT_TYPE')
    explain = `<p>The name matches, but this is a <strong>${typeWord(c.cop.actualType)}</strong> account, not a ${typeWord(c.accountType)} account.</p>`;
  else if (isClose) explain = `<p>The name on the account is <strong data-testid="cop-suggestion">${esc(c.cop.suggestion)}</strong>.</p>`;
  else explain = `<p>The details you entered do not match the account holder's name, or we could not confirm the name with their bank. If you continue, you may not be able to get your money back if this turns out to be a scam.</p>`;
  return layout(req, s, {
    title: 'Check the account name',
    page: 'payee-check',
    body: `<h1>${isClose ? 'The name you entered is a close match' : 'The name you entered does not match'}</h1>
${errorSummary(errors)}
<p class="cop-tag" data-testid="cop-result">${isClose ? 'Close match' : 'No match'}</p>
<p>You entered: <strong>${esc(c.payeeName)}</strong> &middot; ${esc(c.sortCode.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3'))} &middot; ${esc(c.accountNumber)}</p>
${explain}
<form method="post" action="/payees/new/check">
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<input type="hidden" name="check" value="${esc(c.id)}">
${isClose ? '' : '<label class="checkbox"><input type="checkbox" name="acknowledgeRisk" value="yes"> I understand the risk and want to continue</label>'}
${isClose && c.cop.reason === 'NAME' ? `<button type="submit" class="btn" name="copAction" value="use_suggested">Use ${esc(c.cop.suggestion)}</button> ` : ''}
<button type="submit" class="btn secondary" name="copAction" value="continue">Continue with the details I entered</button>
<button type="submit" class="btn link" name="copAction" value="cancel">Cancel</button>
</form>`,
  });
}

function approvalsPage(req, s) {
  const u = userById(s.userId);
  const list = [...PAYMENTS.values()].filter((p) => p.status === 'PENDING_AUTH').sort((a, b) => a.createdAt - b.createdAt);
  return layout(req, s, {
    title: 'Approvals',
    page: 'approvals',
    body: `<h1>Payments awaiting authorisation</h1>
${list.length ? `<table class="grid" data-testid="approvals"><thead><tr><th>Payment ID</th><th>Payee</th><th>Created by</th><th class="num">Amount</th><th>Date</th><th></th></tr></thead><tbody>
${list.map((p) => `<tr data-ref="${esc(p.ref)}"><td>${esc(p.ref)}</td><td>${esc(PAYEES.get(p.payeeId).name)}</td><td>${esc(userById(p.createdBy).name)}</td><td class="num">${money(p.amount)}</td><td>${esc(longDate(p.executionDate))}</td><td>${p.createdBy === u.id ? '<span class="muted">Needs another authoriser</span>' : `<a href="/approvals/${p.id}">Review</a>`}</td></tr>`).join('')}
</tbody></table>` : '<p class="muted">There are no payments waiting for you.</p>'}`,
  });
}

function approvalReviewPage(req, s, p, { errors = [], values = {} } = {}) {
  const payee = PAYEES.get(p.payeeId);
  const acc = ACCOUNTS.find((a) => a.id === p.fromAccountId);
  // issue a fresh signing challenge every time the page is rendered
  const ch = { id: rid('chl_', 8), paymentId: p.id, challenge: String(crypto.randomInt(10000000, 100000000)), exp: Date.now() + 5 * 60000 };
  s.challenges[ch.id] = ch;
  const dec = values.decision || '';
  return layout(req, s, {
    title: `Authorise ${p.ref}`,
    page: 'approval-review',
    body: `<h1>Review payment ${esc(p.ref)}</h1>
${errorSummary(errors)}
<dl class="summary">
<dt>From</dt><dd>${esc(accLabel(acc))}</dd>
<dt>To</dt><dd>${esc(payee.name)} &middot; ${esc(payee.sortCode.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3'))} &middot; ${esc(payee.accountNumber)}</dd>
<dt>Amount</dt><dd data-testid="approval-amount">${money(p.amount)}</dd>
<dt>Reference</dt><dd>${esc(p.reference)}</dd>
<dt>Payment date</dt><dd>${esc(longDate(p.executionDate))}</dd>
<dt>Created by</dt><dd>${esc(userById(p.createdBy).name)}</dd>
</dl>
<form method="post" action="/approvals/${p.id}" id="decision-form">
<input type="hidden" name="_csrf" value="${esc(s.csrf)}">
<input type="hidden" name="challengeId" value="${esc(ch.id)}">
<fieldset><legend>Your decision</legend>
<label class="radio"><input type="radio" name="decision" value="approve"${dec === 'approve' ? ' checked' : ''}> Authorise</label>
<label class="radio"><input type="radio" name="decision" value="reject"${dec === 'reject' ? ' checked' : ''}> Reject</label>
</fieldset>
<div id="reason-group" class="${dec === 'reject' ? '' : 'js-hidden'}"><label for="reason">Reason for rejection</label><textarea id="reason" name="reason" maxlength="140">${esc(values.reason || '')}</textarea></div>
<div class="signing"><p>Press <strong>SIGN</strong> on your security token and enter this challenge:</p>
<p class="challenge" data-testid="signing-challenge">${ch.challenge}</p>
<label for="response">Response code from your token</label><input id="response" name="response" inputmode="numeric" maxlength="8" autocomplete="off"></div>
<button type="submit" class="btn">Confirm decision</button> <a href="/approvals">Back</a>
</form>`,
  });
}

// ---------------------------------------------------------------- router
async function handle(req, res) {
  res.cookies = [];
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;
  const m = req.method;

  if (m === 'GET' && p.startsWith('/static/')) {
    const f = path.join(DIR, 'static', path.basename(p));
    if (!fs.existsSync(f)) return send(res, 404, 'Not found');
    const type = f.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/css; charset=utf-8';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
    return res.end(fs.readFileSync(f));
  }
  if (p === '/favicon.ico') return send(res, 204, '');
  if (m === 'GET' && p === '/healthz') return json(res, { ok: true });

  let form = {};
  let raw = '';
  if (m === 'POST') {
    raw = await readBody(req);
    if ((req.headers['content-type'] || '').startsWith('application/x-www-form-urlencoded')) form = parseForm(raw);
  }

  // ---------------- public
  if (p === '/' && m === 'GET') {
    const s = getSession(req, res, false);
    return redirect(res, s && s.userId ? '/accounts' : '/login', 302);
  }
  if (p === '/login' && m === 'GET') {
    const s = getSession(req, res, true);
    if (s.userId) return redirect(res, '/accounts', 302);
    return html(res, loginPage(req, s, { signedOut: url.searchParams.get('signedOut') === '1' }));
  }
  if (p === '/login' && m === 'POST') {
    const s = getSession(req, res, false);
    if (!s || !safeEq(form._csrf, s.csrf)) return csrfFail(req, res, s);
    const u = USERS[String(form.username || '').trim().toLowerCase()];
    const ok = u && safeEq(hashPw(String(form.password || ''), u.salt), u.pwHash);
    if (!/^[0-9a-f-]{36}$/.test(form.deviceId || '')) return html(res, loginPage(req, s, { error: 'Your browser could not be identified. Please enable JavaScript and try again.', username: form.username }));
    if (!ok) return html(res, loginPage(req, s, { error: 'The User ID or password you entered is incorrect', username: form.username }));
    rotate(s, res);
    s.deviceId = form.deviceId;
    if (u.totp) {
      s.pendingUserId = u.id;
      return redirect(res, '/login/verify');
    }
    s.userId = u.id;
    s.newDevice = !u.devices.has(form.deviceId);
    u.devices.add(form.deviceId);
    return redirect(res, '/accounts');
  }
  if (p === '/login/verify') {
    const s = getSession(req, res, false);
    if (!s || !s.pendingUserId) return redirect(res, '/login', 302);
    if (m === 'GET') return html(res, otpPage(req, s));
    if (m === 'POST') {
      if (!safeEq(form._csrf, s.csrf)) return csrfFail(req, res, s);
      const u = userById(s.pendingUserId);
      const code = String(form.otp || '').trim();
      if (!/^\d{6}$/.test(code) || !verifyTotp(u.totp, code)) return html(res, otpPage(req, s, 'The security code is incorrect or has expired'));
      rotate(s, res);
      delete s.pendingUserId;
      s.userId = u.id;
      s.newDevice = !u.devices.has(s.deviceId);
      u.devices.add(s.deviceId);
      return redirect(res, '/accounts');
    }
  }
  if (p === '/logout' && m === 'POST') {
    const s = getSession(req, res, false);
    if (s) {
      if (!safeEq(form._csrf, s.csrf)) return csrfFail(req, res, s);
      SESSIONS.delete(s.sid);
    }
    res.cookies.push(`${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    return redirect(res, '/login?signedOut=1');
  }

  // ---------------- authenticated
  const s = getSession(req, res, false);
  const isApi = p.startsWith('/api/');
  if (!s || !s.userId) {
    if (isApi) return json(res, { error: 'unauthenticated' }, 401);
    return redirect(res, '/login', 302);
  }
  const user = userById(s.userId);
  if (m === 'POST' && !isApi && !safeEq(form._csrf, s.csrf)) return csrfFail(req, res, s);

  if (isApi) {
    if (req.headers['x-requested-with'] !== 'XMLHttpRequest') return json(res, { error: 'bad_request' }, 400);
    let mm;
    if (m === 'GET' && (mm = p.match(/^\/api\/sortcodes\/(\d{6})$/))) {
      const b = BANKS[mm[1]];
      return b ? json(res, { sortCode: mm[1], ...b, fasterPayments: true }) : json(res, { error: 'not_found' }, 404);
    }
    if (m === 'GET' && (mm = p.match(/^\/api\/payments\/([0-9a-f-]{36})\/status$/))) {
      const pay = PAYMENTS.get(mm[1]);
      if (!pay) return json(res, { error: 'not_found' }, 404);
      return json(res, { id: pay.id, ref: pay.ref, status: pay.status, statusLabel: STATUS_LABEL[pay.status], updatedAt: new Date(pay.updatedAt).toISOString() });
    }
    if (m === 'POST' && p === '/api/payments/quote') {
      if (!safeEq(req.headers['x-csrf-token'], s.csrf)) return json(res, { error: 'csrf' }, 403);
      let b;
      try {
        b = JSON.parse(raw);
      } catch {
        return json(res, { error: 'bad_json' }, 400);
      }
      const amount = parseAmount(b.amount);
      const payee = PAYEES.get(b.payee);
      if (amount === null || !payee) return json(res, { error: 'incomplete' }, 422);
      const date = b.executionDate || today();
      return json(res, {
        fee: 0,
        feeLabel: 'No fee',
        arrival: date === today() ? 'Usually arrives within 2 hours' : `Leaves your account on ${longDate(date)}`,
        requiresAuthorisation: amount > user.sendLimit,
      });
    }
    return json(res, { error: 'not_found' }, 404);
  }

  if (p === '/accounts' && m === 'GET') {
    const out = accountsPage(req, s);
    s.newDevice = false;
    return html(res, out);
  }
  if (p === '/payments' && m === 'GET') return html(res, paymentsListPage(req, s));

  if (p === '/payments/new' && m === 'GET') {
    const values = {};
    const d = url.searchParams.get('draft') && s.drafts[url.searchParams.get('draft')];
    if (d) Object.assign(values, { fromAccount: d.fromAccountId, payee: d.payeeId, amount: (d.amount / 100).toFixed(2), reference: d.reference, executionDate: d.executionDate });
    if (url.searchParams.get('payee')) values.payee = url.searchParams.get('payee');
    return html(res, paymentFormPage(req, s, { values }));
  }
  if (p === '/payments/new' && m === 'POST') {
    const v = validatePayment(s, form);
    if (v.errors.length) return html(res, paymentFormPage(req, s, { values: form, errors: v.errors }));
    const d = { id: crypto.randomBytes(12).toString('hex'), fromAccountId: v.acc.id, payeeId: v.payee.id, amount: v.amount, reference: v.ref, executionDate: v.date, nonce: crypto.randomBytes(16).toString('base64url'), createdAt: Date.now() };
    s.drafts[d.id] = d;
    return redirect(res, `/payments/new/review?draft=${d.id}`);
  }
  if (p === '/payments/new/review' && m === 'GET') {
    const d = s.drafts[url.searchParams.get('draft') || ''];
    if (!d) return redirect(res, '/payments/new', 302);
    return html(res, reviewPage(req, s, d));
  }
  if (p === '/payments/new/confirm' && m === 'POST') {
    const d = s.drafts[form.draft || ''];
    if (!d) {
      return html(res, layout(req, s, { title: 'Payment not found', page: 'error', body: '<h1>This payment has expired</h1><p><a href="/payments/new">Start again</a></p>' }), 410);
    }
    if (d.paymentId) return redirect(res, `/payments/${d.paymentId}`); // double submit
    if (!safeEq(form.nonce, d.nonce)) return csrfFail(req, res, s);
    const action = form.action === 'send' ? 'send' : form.action === 'submit' ? 'submit' : null;
    if (!action) return html(res, reviewPage(req, s, d, ['Choose how to continue']));
    if (action === 'send' && d.amount > user.sendLimit) return html(res, reviewPage(req, s, d, ['You are not allowed to send this payment without authorisation']), 403);
    const acc = ACCOUNTS.find((a) => a.id === d.fromAccountId);
    if (d.amount > acc.balance) return html(res, reviewPage(req, s, d, [`The amount is more than the available balance in ${accLabel(acc)}`]));
    const pay = { id: crypto.randomUUID(), ref: displayRef(), fromAccountId: d.fromAccountId, payeeId: d.payeeId, amount: d.amount, reference: d.reference, executionDate: d.executionDate, createdBy: user.id, createdAt: Date.now(), updatedAt: Date.now(), status: 'PENDING_AUTH' };
    PAYMENTS.set(pay.id, pay);
    d.paymentId = pay.id;
    if (action === 'send') {
      release(pay);
      s.flash = pay.status === 'SCHEDULED' ? 'Your payment has been scheduled.' : 'Your payment has been sent.';
    } else s.flash = 'Your payment has been submitted for authorisation.';
    return redirect(res, `/payments/${pay.id}`);
  }
  let mm;
  if (m === 'GET' && (mm = p.match(/^\/payments\/([0-9a-f-]{36})$/))) {
    const pay = PAYMENTS.get(mm[1]);
    if (!pay) return html(res, layout(req, s, { title: 'Not found', page: 'error', body: '<h1>Payment not found</h1>' }), 404);
    return html(res, paymentDetailPage(req, s, pay));
  }

  if (p === '/payees/new' && m === 'GET') return html(res, payeeFormPage(req, s));
  if (p === '/payees/new' && m === 'POST') {
    const errors = [];
    const type = form.accountType;
    const name = String(form.payeeName || '').trim().replace(/\s+/g, ' ');
    const sc = String(form.sortCode || '').replace(/[\s-]/g, '');
    const an = String(form.accountNumber || '').replace(/\s/g, '');
    if (type !== 'business' && type !== 'personal') errors.push('Select the account type');
    if (!name) errors.push('Enter the name on the account');
    else if (!/^[A-Za-z0-9 &'.,\-/]{2,40}$/.test(name)) errors.push('Name must be 2 to 40 characters');
    if (!/^\d{6}$/.test(sc)) errors.push('Enter a valid 6-digit sort code');
    else if (!BANKS[sc]) errors.push('This sort code is not recognised');
    if (!/^\d{8}$/.test(an)) errors.push('Enter a valid 8-digit account number');
    if (errors.length) return html(res, payeeFormPage(req, s, { values: form, errors }));
    const cop = confirmationOfPayee(sc, an, name, type);
    if (cop.result === 'MATCH') {
      const py = { id: rid('pye_'), name, sortCode: sc, accountNumber: an, type, cop: 'MATCH', createdAt: Date.now(), createdBy: user.id };
      PAYEES.set(py.id, py);
      s.flash = `<span data-testid="cop-result">Match</span> &ndash; ${esc(name)} has been added as a payee.`;
      return redirect(res, `/payments/new?payee=${py.id}`);
    }
    const c = { id: crypto.randomBytes(10).toString('hex'), accountType: type, payeeName: name, sortCode: sc, accountNumber: an, cop };
    s.copChecks[c.id] = c;
    return redirect(res, `/payees/new/check?ref=${c.id}`);
  }
  if (p === '/payees/new/check' && m === 'GET') {
    const c = s.copChecks[url.searchParams.get('ref') || ''];
    if (!c) return redirect(res, '/payees/new', 302);
    return html(res, copCheckPage(req, s, c));
  }
  if (p === '/payees/new/check' && m === 'POST') {
    const c = s.copChecks[form.check || ''];
    if (!c) return redirect(res, '/payees/new');
    const action = form.copAction;
    if (action === 'cancel') {
      delete s.copChecks[c.id];
      return redirect(res, '/payments');
    }
    let name;
    if (action === 'use_suggested' && c.cop.result === 'CLOSE_MATCH' && c.cop.reason === 'NAME') name = c.cop.suggestion;
    else if (action === 'continue') {
      if (c.cop.result === 'NO_MATCH' && form.acknowledgeRisk !== 'yes') return html(res, copCheckPage(req, s, c, ['Confirm that you understand the risk before continuing']));
      name = c.payeeName;
    } else return html(res, copCheckPage(req, s, c, ['Choose how to continue']));
    delete s.copChecks[c.id];
    const py = { id: rid('pye_'), name, sortCode: c.sortCode, accountNumber: c.accountNumber, type: c.accountType, cop: c.cop.result, createdAt: Date.now(), createdBy: user.id };
    PAYEES.set(py.id, py);
    s.flash = `${esc(name)} has been added as a payee.`;
    return redirect(res, `/payments/new?payee=${py.id}`);
  }

  if (p === '/approvals' && m === 'GET') {
    if (!user.approver) return html(res, layout(req, s, { title: 'Not allowed', page: 'error', body: '<h1>You do not have access to approvals</h1>' }), 403);
    return html(res, approvalsPage(req, s));
  }
  if ((mm = p.match(/^\/approvals\/([0-9a-f-]{36})$/))) {
    if (!user.approver) return html(res, layout(req, s, { title: 'Not allowed', page: 'error', body: '<h1>You do not have access to approvals</h1>' }), 403);
    const pay = PAYMENTS.get(mm[1]);
    if (!pay) return html(res, layout(req, s, { title: 'Not found', page: 'error', body: '<h1>Payment not found</h1>' }), 404);
    if (m === 'GET') {
      if (pay.status !== 'PENDING_AUTH') return redirect(res, `/payments/${pay.id}`, 302);
      return html(res, approvalReviewPage(req, s, pay));
    }
    if (m === 'POST') {
      const ch = s.challenges[form.challengeId || ''];
      const values = { decision: form.decision, reason: form.reason };
      if (!ch || ch.paymentId !== pay.id || ch.exp < Date.now()) return html(res, approvalReviewPage(req, s, pay, { values, errors: ['The signing challenge has expired. Use the new challenge below.'] }));
      delete s.challenges[ch.id]; // single use
      const errors = [];
      if (form.decision !== 'approve' && form.decision !== 'reject') errors.push('Choose whether to authorise or reject this payment');
      const reason = String(form.reason || '').trim();
      if (form.decision === 'reject' && !reason) errors.push('Enter a reason for rejecting this payment');
      const resp = String(form.response || '').trim();
      if (!/^\d{8}$/.test(resp)) errors.push('Enter the 8-digit response code from your security token');
      else if (!safeEq(resp, signResponse(user.totp, ch.challenge))) errors.push('The response code is incorrect. Use the new challenge below.');
      if (pay.status !== 'PENDING_AUTH') errors.push('This payment is no longer awaiting authorisation');
      if (pay.createdBy === user.id) errors.push('You cannot authorise a payment you created');
      if (!errors.length && form.decision === 'approve') {
        if (pay.amount > user.approveLimit) errors.push(`This payment is above your authorisation limit of ${money(user.approveLimit)}`);
        else if (pay.amount > ACCOUNTS.find((a) => a.id === pay.fromAccountId).balance) errors.push('There is not enough money in the account to authorise this payment');
      }
      if (errors.length) return html(res, approvalReviewPage(req, s, pay, { values, errors }));
      pay.decidedBy = user.id;
      pay.decidedAt = Date.now();
      if (form.decision === 'approve') {
        release(pay);
        s.flash = `Payment ${esc(pay.ref)} has been authorised.`;
      } else {
        pay.status = 'REJECTED';
        pay.rejectReason = reason;
        pay.updatedAt = Date.now();
        s.flash = `Payment ${esc(pay.ref)} has been rejected.`;
      }
      return redirect(res, `/payments/${pay.id}`);
    }
  }

  return html(res, layout(req, s, { title: 'Page not found', page: 'error', body: '<h1>Page not found</h1>' }), 404);
}

http
  .createServer((req, res) => {
    handle(req, res).catch((e) => {
      console.error(e);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal error');
      }
    });
  })
  .listen(PORT, () => console.log(`Northgate Business Online listening on http://localhost:${PORT}`));

// ---------------------------------------------------------------- third-party analytics collector
const HITS = [];
http
  .createServer(async (req, res) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type' };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      return res.end();
    }
    if (req.method === 'POST' && req.url.startsWith('/collect')) {
      const b = await readBody(req).catch(() => '');
      HITS.push({ t: Date.now(), b: b.slice(0, 2000) });
      if (HITS.length > 5000) HITS.shift();
      res.writeHead(204, cors);
      return res.end();
    }
    res.writeHead(404, cors);
    res.end();
  })
  .listen(ANALYTICS_PORT, () => console.log(`analytics collector on http://localhost:${ANALYTICS_PORT}`));
