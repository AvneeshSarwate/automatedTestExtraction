// Harborline Broker Portal — quote-and-bind API + SPA host (port 4601)
// PayVault (payment tokenization provider, separate origin) — port 4602
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_PORT = 4601;
const PAY_PORT = 4602;
const APP_ORIGIN = 'http://localhost:4601';
const PAY_ORIGIN = 'http://127.0.0.1:4602';
const CLIENT_BUILD = '2026.11.3-r42';
const PAY_PUBLISHABLE_KEY = 'pk_test_51HbLnPortal7f3c9e2d1a';
const DOC_SIGNING_KEY = crypto.randomBytes(32);
const SESSION_IDLE_MS = 30 * 60 * 1000;

// ---------------------------------------------------------------- utilities
const rhex = (n = 16) => crypto.randomBytes(n).toString('hex');
const round2 = (x) => Math.round(x * 100) / 100;
const pad = (n, w = 2) => String(n).padStart(w, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISODate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isoDate(d) === s ? d : null;
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addYears = (d, n) => new Date(d.getFullYear() + n, d.getMonth(), d.getDate());
const today = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function send(res, status, body, headers = {}) {
  const isStr = typeof body === 'string' || Buffer.isBuffer(body);
  const payload = body === null || body === undefined ? '' : isStr ? body : JSON.stringify(body);
  const h = { 'Cache-Control': 'no-store', ...headers };
  if (!isStr && body !== null && body !== undefined && !h['Content-Type']) h['Content-Type'] = 'application/json; charset=utf-8';
  res.writeHead(status, h);
  res.end(payload);
}
const err = (res, status, code, message, extra = {}, headers = {}) =>
  send(res, status, { error: { code, message, ...extra } }, headers);

function readBody(req, limit = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('too_large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
async function readJson(req) {
  const raw = await readBody(req);
  if (!raw) return {};
  const ct = req.headers['content-type'] || '';
  if (!ct.includes('application/json') && !ct.includes('text/plain')) throw Object.assign(new Error('unsupported_media_type'), { status: 415 });
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('invalid_json'), { status: 400 });
  }
}

// ---------------------------------------------------------------- reference data
const AGENCIES = {
  A100: { name: 'Gulf Coast Risk Partners', states: ['TX', 'FL', 'GA'], commission: { GL: 0.125, BOP: 0.15 } },
  A220: { name: 'Desert Pacific Insurance Group', states: ['CA', 'NV', 'AZ'], commission: { GL: 0.12, BOP: 0.14 } },
  A310: { name: 'Empire Northeast Brokerage', states: ['NY', 'NJ', 'PA', 'IL'], commission: { GL: 0.1, BOP: 0.15 } },
};

const USERS = {
  jmorgan: {
    id: 'usr_7Q2K9M',
    username: 'jmorgan',
    displayName: 'Jordan Morgan',
    email: 'jordan.morgan@gulfcoastrisk.example',
    password: 'Brok3r!2026',
    memberships: [
      { agencyCode: 'A100', producerCode: 'P100-07', role: 'PRODUCER' },
      { agencyCode: 'A220', producerCode: 'P220-03', role: 'PRODUCER' },
    ],
  },
  pkhan: {
    id: 'usr_3H8T1C',
    username: 'pkhan',
    displayName: 'Priya Khan',
    email: 'priya.khan@empirenortheast.example',
    password: 'Quote#Bind9',
    memberships: [{ agencyCode: 'A310', producerCode: 'P310-11', role: 'PRODUCER' }],
  },
};
// store only password hashes
for (const u of Object.values(USERS)) {
  u.salt = crypto.randomBytes(16);
  u.hash = crypto.scryptSync(u.password, u.salt, 32);
  delete u.password;
}

const ZIPS = {
  '78701': { city: 'Austin', county: 'Travis', state: 'TX', territory: 'T2' },
  '77002': { city: 'Houston', county: 'Harris', state: 'TX', territory: 'T4' },
  '75201': { city: 'Dallas', county: 'Dallas', state: 'TX', territory: 'T3' },
  '33101': { city: 'Miami', county: 'Miami-Dade', state: 'FL', territory: 'T5' },
  '32801': { city: 'Orlando', county: 'Orange', state: 'FL', territory: 'T3' },
  '30303': { city: 'Atlanta', county: 'Fulton', state: 'GA', territory: 'T3' },
  '94105': { city: 'San Francisco', county: 'San Francisco', state: 'CA', territory: 'T4' },
  '90012': { city: 'Los Angeles', county: 'Los Angeles', state: 'CA', territory: 'T5' },
  '89101': { city: 'Las Vegas', county: 'Clark', state: 'NV', territory: 'T3' },
  '85004': { city: 'Phoenix', county: 'Maricopa', state: 'AZ', territory: 'T2' },
  '10001': { city: 'New York', county: 'New York', state: 'NY', territory: 'T5' },
  '14604': { city: 'Rochester', county: 'Monroe', state: 'NY', territory: 'T2' },
  '07102': { city: 'Newark', county: 'Essex', state: 'NJ', territory: 'T4' },
  '19103': { city: 'Philadelphia', county: 'Philadelphia', state: 'PA', territory: 'T4' },
  '60601': { city: 'Chicago', county: 'Cook', state: 'IL', territory: 'T4' },
};
const TERRITORY_FACTOR = { T1: 0.9, T2: 1.0, T3: 1.1, T4: 1.2, T5: 1.35 };
const STATE_TAX = { TX: 0.0485, FL: 0.05, GA: 0.04, CA: 0.03, NV: 0.035, AZ: 0.03, NY: 0.036, NJ: 0.05, PA: 0.03, IL: 0.035 };
const POLICY_FEE = 150;

const PRODUCTS = {
  GL: { code: 'GL', name: 'Commercial General Liability', ratingVersion: 'GL-2026.2', minPremium: 500, excludedStates: [] },
  BOP: { code: 'BOP', name: "Businessowners Policy (BOP)", ratingVersion: 'BOP-2026.1', minPremium: 750, excludedStates: ['CA'] },
};
const CLASSES = {
  GL: [
    { classCode: '41677', description: 'Consultants — management/business', hazard: 'A', rate: 1.1 },
    { classCode: '10073', description: 'Retail — clothing and apparel', hazard: 'A', rate: 1.45 },
    { classCode: '16910', description: 'Restaurants — no liquor', hazard: 'B', rate: 2.6 },
    { classCode: '91342', description: 'Landscape gardening', hazard: 'B', rate: 4.2 },
    { classCode: '92478', description: 'Electrical work — within buildings', hazard: 'B', rate: 4.8 },
    { classCode: '98483', description: 'Plumbing — commercial and residential', hazard: 'B', rate: 5.1 },
    { classCode: '91581', description: 'Roofing — commercial', hazard: 'C', rate: 14.5 },
  ],
  BOP: [
    { classCode: '65121', description: 'Office — professional services', hazard: 'A', rate: 0.45, propRate: 0.18 },
    { classCode: '59988', description: 'Florist', hazard: 'A', rate: 0.7, propRate: 0.24 },
    { classCode: '51217', description: 'Bakery — retail', hazard: 'A', rate: 0.9, propRate: 0.28 },
    { classCode: '56900', description: 'Hardware store', hazard: 'B', rate: 1.1, propRate: 0.3 },
    { classCode: '09341', description: 'Restaurant — family style', hazard: 'B', rate: 1.6, propRate: 0.42 },
    { classCode: '18501', description: 'Auto repair — garage', hazard: 'C', rate: 2.8, propRate: 0.55 },
  ],
};
const TIERS = [
  { code: 'BASIC', label: 'Basic', factor: 1.0, perOccurrence: 1000000, aggregate: 2000000, endorsements: [] },
  { code: 'STANDARD', label: 'Standard', factor: 1.18, perOccurrence: 1000000, aggregate: 2000000, endorsements: ['BLANKET_AI'] },
  { code: 'PREMIUM', label: 'Premium', factor: 1.42, perOccurrence: 2000000, aggregate: 4000000, endorsements: ['BLANKET_AI', 'WAIVER'] },
];
const DEDUCTIBLE_FACTOR = { 500: 1.04, 1000: 1.0, 2500: 0.93, 5000: 0.86 };
const PLANS = { ANNUAL: { n: 1, fee: 0 }, QUARTERLY: { n: 4, fee: 5 }, MONTHLY: { n: 10, fee: 7 } };

// ---------------------------------------------------------------- state
const preAuthTokens = new Map(); // xsrf token -> createdAt
const sessions = new Map(); // sid -> { userKey, csrf, lastSeen }
const idempotency = new Map(); // userId:key -> { fingerprint, status, body, headers }
const submissions = new Map();
const ratingJobs = new Map();
const quotes = new Map();
const policies = new Map();
const policyByNumber = new Map();
const certificates = new Map(); // policyId -> [cert]
const payTokens = new Map(); // tok -> {...}
const charges = [];
let submissionSeq = 4100;
let referralSeq = 300001;
let policySeq = 200001;
const telemetry = [];

function seedPolicies() {
  const eff = addDays(today(), -60);
  const seeds = [
    ['A100', 'GL-TX-100101', 'Lone Star Plumbing LLC', 'GL', 'TX', ['BLANKET_AI', 'WAIVER']],
    ['A100', 'BOP-FL-100102', 'Coral Gables Bakery Inc', 'BOP', 'FL', []],
    ['A220', 'GL-CA-100201', 'Bay Area Movers Co', 'GL', 'CA', ['BLANKET_AI']],
    ['A220', 'BOP-AZ-100202', 'Sonoran Office Suites LLC', 'BOP', 'AZ', []],
    ['A310', 'GL-NY-100301', 'Hudson Electric Corp', 'GL', 'NY', ['WAIVER']],
    ['A310', 'BOP-IL-100302', 'Lakeview Florist LLC', 'BOP', 'IL', ['BLANKET_AI']],
  ];
  for (const [agencyCode, policyNumber, insuredName, product, state, endorsements] of seeds) {
    const p = {
      policyId: crypto.randomUUID(),
      policyNumber,
      agencyCode,
      insuredName,
      product,
      state,
      status: 'ACTIVE',
      effectiveDate: isoDate(eff),
      expirationDate: isoDate(addYears(eff, 1)),
      endorsements,
      totalPremium: 0,
      documents: [],
      docsReadyAt: 0,
    };
    policies.set(p.policyId, p);
    policyByNumber.set(policyNumber, p);
  }
}
seedPolicies();

// ---------------------------------------------------------------- session / request guards
function cookieHeader(name, value, { httpOnly = false, maxAge } = {}) {
  let c = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`;
  if (httpOnly) c += '; HttpOnly';
  if (maxAge !== undefined) c += `; Max-Age=${maxAge}`;
  return c;
}

function getSession(req) {
  const sid = parseCookies(req).qb_sid;
  if (!sid) return null;
  const s = sessions.get(sid);
  if (!s) return null;
  if (Date.now() - s.lastSeen > SESSION_IDLE_MS) {
    sessions.delete(sid);
    return null;
  }
  s.lastSeen = Date.now();
  return { sid, ...s, user: USERS[s.userKey] };
}

/** Common guard for authenticated API calls. Returns ctx or null (after responding). */
function guard(req, res, { agency = true } = {}) {
  const sess = getSession(req);
  if (!sess) {
    err(res, 401, 'unauthenticated', 'Your session has expired. Please sign in again.');
    return null;
  }
  const ver = req.headers['x-client-version'];
  if (!ver) {
    err(res, 400, 'client_version_required', 'X-Client-Version header is required.');
    return null;
  }
  if (ver !== CLIENT_BUILD) {
    err(res, 409, 'client_outdated', 'A newer version of the portal is available. Please reload.', { currentBuild: CLIENT_BUILD });
    return null;
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    const header = req.headers['x-xsrf-token'];
    const cookie = parseCookies(req)['XSRF-TOKEN'];
    if (!header || header !== cookie || header !== sess.csrf) {
      err(res, 403, 'csrf_failed', 'Request verification failed.');
      return null;
    }
  }
  let membership = null;
  if (agency) {
    const code = req.headers['x-agency-code'];
    membership = sess.user.memberships.find((m) => m.agencyCode === code);
    if (!membership) {
      err(res, 403, 'agency_forbidden', 'You are not authorized for the selected agency.');
      return null;
    }
  }
  return { sess, user: sess.user, membership, agencyCode: membership?.agencyCode };
}

/** Idempotency-Key handling for create-type POSTs. */
function idem(req, res, ctx, body) {
  const key = req.headers['idempotency-key'];
  if (!key || !UUID_RE.test(key)) {
    err(res, 400, 'idempotency_key_required', 'A UUID Idempotency-Key header is required.');
    return { done: true };
  }
  const k = `${ctx.user.id}:${key}`;
  const fp = sha256(req.method + ' ' + req.url.split('?')[0] + ' ' + JSON.stringify(body));
  const prior = idempotency.get(k);
  if (prior) {
    if (prior.fingerprint !== fp) {
      err(res, 422, 'idempotency_key_reused', 'Idempotency-Key was already used with a different request.');
      return { done: true };
    }
    send(res, prior.status, prior.body, { ...prior.headers, 'Idempotent-Replayed': 'true' });
    return { done: true };
  }
  return {
    done: false,
    respond(status, payload, headers = {}) {
      idempotency.set(k, { fingerprint: fp, status, body: payload, headers });
      send(res, status, payload, headers);
    },
  };
}

// ---------------------------------------------------------------- rating
function rateOption(sub, tier, deductible) {
  const product = PRODUCTS[sub.product];
  const cls = CLASSES[sub.product].find((c) => c.classCode === sub.classCode);
  const rev = sub.exposures.annualRevenue;
  let base = (rev / 1000) * cls.rate;
  if (sub.product === 'BOP') base = (rev / 1000) * cls.rate + (sub.exposures.buildingLimit / 100) * cls.propRate;
  const terr = TERRITORY_FACTOR[ZIPS[sub.location.zip].territory];
  const yrs = sub.insured.yearsInBusiness;
  const exp = yrs < 3 ? 1.15 : yrs < 10 ? 1.0 : 0.92;
  const claims = [0.95, 1.1, 1.3][sub.priorClaims] ?? 1.3;
  const premium = Math.max(product.minPremium, Math.round(base * terr * exp * claims * tier.factor * DEDUCTIBLE_FACTOR[deductible]));
  const taxes = round2(premium * STATE_TAX[sub.insured.state]);
  return {
    code: tier.code,
    label: tier.label,
    limits: { perOccurrence: tier.perOccurrence, aggregate: tier.aggregate },
    endorsements: tier.endorsements.filter((e) => !(e === 'WAIVER' && sub.product !== 'GL')),
    premium,
    taxes,
    policyFee: POLICY_FEE,
    total: round2(premium + taxes + POLICY_FEE),
  };
}

function underwrite(sub) {
  const cls = CLASSES[sub.product].find((c) => c.classCode === sub.classCode);
  if (sub.priorClaims >= 3) return { decision: 'DECLINED', reasons: ['Loss history outside appetite: 3 or more claims in the past 5 years.'] };
  const reasons = [];
  if (cls.hazard === 'C') reasons.push('Class of business requires underwriter review.');
  if (sub.exposures.annualRevenue > 5000000) reasons.push('Annual revenue exceeds $5,000,000 binding authority.');
  if (sub.product === 'BOP' && sub.exposures.buildingLimit > 3000000) reasons.push('Building limit exceeds $3,000,000 binding authority.');
  if (sub.insured.yearsInBusiness < 1) reasons.push('New venture (less than 1 year in business).');
  if (reasons.length) return { decision: 'REFERRED', reasons };
  return { decision: 'QUOTED', reasons: [] };
}

function buildQuote(sub) {
  const uw = underwrite(sub);
  const q = {
    quoteId: crypto.randomUUID(),
    submissionId: sub.submissionId,
    agencyCode: sub.agencyCode,
    userId: sub.userId,
    status: uw.decision,
    version: 1,
    createdAt: new Date().toISOString(),
    quoteExpiresAt: isoDate(addDays(today(), 30)),
    deductible: 1000,
    selectedOption: null,
    options: [],
    underwriting: { decision: uw.decision, reasons: uw.reasons, referralNumber: null },
    sub,
    boundPolicyId: null,
  };
  if (uw.decision === 'QUOTED') q.options = TIERS.map((t) => rateOption(sub, t, q.deductible));
  if (uw.decision === 'REFERRED') q.underwriting.referralNumber = `UW-${referralSeq++}`;
  quotes.set(q.quoteId, q);
  return q;
}

const etagOf = (q) => `"${sha256(q.quoteId + ':' + q.version).slice(0, 20)}"`;
function quoteView(q) {
  const s = q.sub;
  return {
    quoteId: q.quoteId,
    submissionId: q.submissionId,
    status: q.boundPolicyId ? 'BOUND' : q.status,
    version: q.version,
    product: s.product,
    ratingVersion: PRODUCTS[s.product].ratingVersion,
    insuredName: s.insured.name,
    state: s.insured.state,
    classCode: s.classCode,
    effectiveDate: s.effectiveDate,
    expirationDate: s.expirationDate,
    quoteExpiresAt: q.quoteExpiresAt,
    deductible: q.deductible,
    selectedOption: q.selectedOption,
    options: q.options,
    underwriting: q.underwriting,
  };
}

function installments(total, plan) {
  const { n, fee } = PLANS[plan];
  const base = Math.floor((total * 100) / n) / 100;
  const first = round2(total - base * (n - 1));
  return { count: n, dueToday: first, subsequentAmount: n > 1 ? round2(base + fee) : 0, installmentFee: fee };
}

// ---------------------------------------------------------------- documents
const signDoc = (docId, expires) => crypto.createHmac('sha256', DOC_SIGNING_KEY).update(`${docId}.${expires}`).digest('hex').slice(0, 32);
function signedDocUrl(doc) {
  const expires = Math.floor(Date.now() / 1000) + 300;
  return `/api/documents/${doc.docId}?expires=${expires}&sig=${signDoc(doc.docId, expires)}`;
}
const docsById = new Map();
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function renderDoc(doc) {
  const p = policies.get(doc.policyId);
  const title = { DECLARATIONS: 'Declarations Page', POLICY_FORMS: 'Policy Forms Schedule', PAYMENT_RECEIPT: 'Payment Receipt', AGENCY_BILL_STATEMENT: 'Agency Bill Statement' }[doc.type];
  return `<article class="doc doc-${doc.type.toLowerCase()}">
<h3>${title}</h3>
<dl>
<dt>Policy number</dt><dd data-testid="dec-policy-number">${escHtml(p.policyNumber)}</dd>
<dt>Named insured</dt><dd data-testid="dec-insured">${escHtml(p.insuredName)}</dd>
<dt>Policy period</dt><dd data-testid="dec-period">${p.effectiveDate} to ${p.expirationDate}</dd>
<dt>Total premium</dt><dd data-testid="dec-total">${money(p.totalPremium)}</dd>
</dl>
</article>`;
}

// ---------------------------------------------------------------- validation
function validateSubmission(b, ctx) {
  const f = {};
  const product = PRODUCTS[b?.product];
  const agency = AGENCIES[ctx.agencyCode];
  const ins = b?.insured || {};
  const loc = b?.location || {};
  const ex = b?.exposures || {};
  if (!product) f.product = 'Unknown product.';
  const name = typeof ins.name === 'string' ? ins.name.trim() : '';
  if (name.length < 2 || name.length > 120) f['insured.name'] = 'Insured name is required.';
  if (!agency.states.includes(ins.state)) f['insured.state'] = 'Agency is not licensed in this state.';
  else if (product && product.excludedStates.includes(ins.state)) f.product = 'Product not available in state.';
  const z = ZIPS[loc.zip];
  if (!z) f['location.zip'] = 'Unknown ZIP code.';
  else {
    if (z.state !== ins.state) f['location.zip'] = 'ZIP is not in the risk state.';
    if (loc.territoryCode !== z.territory) f['location.territoryCode'] = 'Territory does not match ZIP.';
  }
  if (product && !CLASSES[b.product].some((c) => c.classCode === b.classCode)) f.classCode = 'Invalid class code for product.';
  if (!Number.isInteger(ex.annualRevenue) || ex.annualRevenue < 10000 || ex.annualRevenue > 100000000) f['exposures.annualRevenue'] = 'Revenue must be a whole number between 10,000 and 100,000,000.';
  if (b?.product === 'BOP') {
    if (!Number.isInteger(ex.buildingLimit) || ex.buildingLimit < 50000 || ex.buildingLimit > 25000000) f['exposures.buildingLimit'] = 'Building limit is required for BOP.';
  } else if (ex.buildingLimit !== undefined && ex.buildingLimit !== null) f['exposures.buildingLimit'] = 'Building limit applies to BOP only.';
  if (!Number.isInteger(ins.yearsInBusiness) || ins.yearsInBusiness < 0 || ins.yearsInBusiness > 150) f['insured.yearsInBusiness'] = 'Invalid years in business.';
  if (!Number.isInteger(b?.priorClaims) || b.priorClaims < 0 || b.priorClaims > 20) f.priorClaims = 'Invalid prior claims count.';
  const eff = parseISODate(b?.effectiveDate);
  if (!eff) f.effectiveDate = 'Invalid effective date.';
  else if (eff < today() || eff > addDays(today(), 90)) f.effectiveDate = 'Effective date must be within the next 90 days.';
  if (b?.producerCode !== ctx.membership.producerCode) f.producerCode = 'Producer code does not match agency membership.';
  return f;
}

// ---------------------------------------------------------------- static
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
function serveStatic(res, root, rel, extraHeaders = {}) {
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
  fs.readFile(file, (e, data) => {
    if (e) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    const ext = path.extname(file);
    send(res, 200, data, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300', ...extraHeaders });
  });
}

// ---------------------------------------------------------------- app routes
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, pattern, handler });

route('GET', /^\/api\/health$/, (req, res) => send(res, 200, { ok: true, build: CLIENT_BUILD }));

route('GET', /^\/api\/config$/, (req, res) =>
  send(res, 200, {
    build: CLIENT_BUILD,
    environment: 'uat',
    payments: { provider: 'payvault', origin: PAY_ORIGIN, publishableKey: PAY_PUBLISHABLE_KEY },
    features: { certificates: true, agencyBill: true },
  }, { 'Cache-Control': 'private, max-age=60' }),
);

route('GET', /^\/api\/session$/, (req, res) => {
  const sess = getSession(req);
  if (sess) return send(res, 200, { authenticated: true, user: { id: sess.user.id, username: sess.user.username, displayName: sess.user.displayName } });
  const existing = parseCookies(req)['XSRF-TOKEN'];
  const headers = {};
  if (!existing || !preAuthTokens.has(existing)) {
    const t = rhex(24);
    preAuthTokens.set(t, Date.now());
    headers['Set-Cookie'] = cookieHeader('XSRF-TOKEN', t);
  }
  send(res, 200, { authenticated: false }, headers);
});

route('POST', /^\/api\/auth\/login$/, async (req, res) => {
  const cookieTok = parseCookies(req)['XSRF-TOKEN'];
  const hdr = req.headers['x-xsrf-token'];
  if (!hdr || hdr !== cookieTok || !preAuthTokens.has(hdr)) return err(res, 403, 'csrf_failed', 'Request verification failed. Reload the page and try again.');
  const b = await readJson(req);
  const u = USERS[String(b.username || '').trim().toLowerCase()];
  const ok = u && typeof b.password === 'string' && crypto.timingSafeEqual(crypto.scryptSync(b.password, u.salt, 32), u.hash);
  if (!ok) return err(res, 401, 'invalid_credentials', 'Invalid username or password.');
  preAuthTokens.delete(hdr);
  const sid = rhex(32);
  const csrf = rhex(24);
  sessions.set(sid, { userKey: u.username, csrf, lastSeen: Date.now() });
  send(res, 200, {
    user: { id: u.id, username: u.username, displayName: u.displayName },
    requiresAgencySelection: u.memberships.length > 1,
  }, { 'Set-Cookie': [cookieHeader('qb_sid', sid, { httpOnly: true }), cookieHeader('XSRF-TOKEN', csrf)] });
});

route('POST', /^\/api\/auth\/logout$/, (req, res) => {
  const ctx = guard(req, res, { agency: false });
  if (!ctx) return;
  sessions.delete(ctx.sess.sid);
  send(res, 204, null, { 'Set-Cookie': [cookieHeader('qb_sid', '', { httpOnly: true, maxAge: 0 }), cookieHeader('XSRF-TOKEN', '', { maxAge: 0 })] });
});

route('GET', /^\/api\/me$/, (req, res) => {
  const ctx = guard(req, res, { agency: false });
  if (!ctx) return;
  const u = ctx.user;
  send(res, 200, {
    user: { id: u.id, username: u.username, displayName: u.displayName, email: u.email },
    memberships: u.memberships.map((m) => ({
      agencyCode: m.agencyCode,
      agencyName: AGENCIES[m.agencyCode].name,
      producerCode: m.producerCode,
      role: m.role,
      licensedStates: AGENCIES[m.agencyCode].states,
      commissionRates: AGENCIES[m.agencyCode].commission,
    })),
  });
});

route('GET', /^\/api\/dashboard$/, (req, res) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const qs = [...quotes.values()].filter((q) => q.agencyCode === ctx.agencyCode);
  send(res, 200, {
    agencyCode: ctx.agencyCode,
    openQuotes: qs.filter((q) => q.status === 'QUOTED' && !q.boundPolicyId).length,
    referrals: qs.filter((q) => q.status === 'REFERRED').length,
    activePolicies: [...policies.values()].filter((p) => p.agencyCode === ctx.agencyCode).length,
    asOf: new Date().toISOString(),
  });
});

route('GET', /^\/api\/products$/, (req, res, m, url) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const state = url.searchParams.get('state');
  if (!AGENCIES[ctx.agencyCode].states.includes(state)) return err(res, 400, 'invalid_state', 'State is required and must be licensed for the agency.');
  send(res, 200, {
    state,
    products: Object.values(PRODUCTS)
      .filter((p) => !p.excludedStates.includes(state))
      .map((p) => ({ code: p.code, name: p.name, ratingVersion: p.ratingVersion })),
  });
});

route('GET', /^\/api\/products\/(GL|BOP)\/classes$/, (req, res, m, url) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const state = url.searchParams.get('state');
  if (!AGENCIES[ctx.agencyCode].states.includes(state)) return err(res, 400, 'invalid_state', 'State is required.');
  send(res, 200, { product: m[1], state, classes: CLASSES[m[1]].map((c) => ({ classCode: c.classCode, description: c.description, hazardGrade: c.hazard })) });
});

route('GET', /^\/api\/geo\/zip\/(\d{5})$/, (req, res, m) => {
  const ctx = guard(req, res, { agency: false });
  if (!ctx) return;
  const z = ZIPS[m[1]];
  if (!z) return err(res, 404, 'zip_not_found', 'ZIP code not found.');
  send(res, 200, { zip: m[1], city: z.city, county: z.county, state: z.state, territoryCode: z.territory }, { 'Cache-Control': 'private, max-age=3600' });
});

route('POST', /^\/api\/submissions$/, async (req, res) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const b = await readJson(req);
  const id = idem(req, res, ctx, b);
  if (id.done) return;
  const fields = validateSubmission(b, ctx);
  if (Object.keys(fields).length) return id.respond(422, { error: { code: 'validation_failed', message: 'Please correct the highlighted fields.', fields } });
  const eff = parseISODate(b.effectiveDate);
  const sub = {
    submissionId: `SUB-${new Date().getFullYear()}-${pad(submissionSeq++, 6)}`,
    agencyCode: ctx.agencyCode,
    userId: ctx.user.id,
    producerCode: b.producerCode,
    product: b.product,
    classCode: b.classCode,
    insured: { name: b.insured.name.trim(), state: b.insured.state, yearsInBusiness: b.insured.yearsInBusiness },
    location: { zip: b.location.zip, territoryCode: b.location.territoryCode },
    exposures: { annualRevenue: b.exposures.annualRevenue, buildingLimit: b.product === 'BOP' ? b.exposures.buildingLimit : null },
    priorClaims: b.priorClaims,
    effectiveDate: b.effectiveDate,
    expirationDate: isoDate(addYears(eff, 1)),
    status: 'DRAFT',
    createdAt: new Date().toISOString(),
  };
  submissions.set(sub.submissionId, sub);
  id.respond(201, { submissionId: sub.submissionId, status: sub.status, effectiveDate: sub.effectiveDate, expirationDate: sub.expirationDate, createdAt: sub.createdAt }, { Location: `/api/submissions/${sub.submissionId}` });
});

route('POST', /^\/api\/submissions\/(SUB-\d{4}-\d{6})\/rate$/, async (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  await readBody(req);
  const sub = submissions.get(m[1]);
  if (!sub || sub.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Submission not found.');
  const job = { jobId: 'rj_' + rhex(10), submissionId: sub.submissionId, createdAt: Date.now(), readyAt: Date.now() + 1100 + Math.floor(Math.random() * 500), quoteId: null, agencyCode: ctx.agencyCode };
  ratingJobs.set(job.jobId, job);
  sub.status = 'RATING';
  send(res, 202, { jobId: job.jobId, status: 'QUEUED', pollAfterMs: 400 }, { Location: `/api/rating-jobs/${job.jobId}` });
});

route('GET', /^\/api\/rating-jobs\/(rj_[0-9a-f]{20})$/, (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const job = ratingJobs.get(m[1]);
  if (!job || job.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Rating job not found.');
  const now = Date.now();
  if (now < job.readyAt) {
    const status = now - job.createdAt < 350 ? 'QUEUED' : 'RUNNING';
    const progress = Math.min(95, Math.round(((now - job.createdAt) / (job.readyAt - job.createdAt)) * 100));
    return send(res, 200, { jobId: job.jobId, status, progress, pollAfterMs: 400 });
  }
  if (!job.quoteId) {
    const sub = submissions.get(job.submissionId);
    const q = buildQuote(sub);
    sub.status = 'RATED';
    job.quoteId = q.quoteId;
  }
  send(res, 200, { jobId: job.jobId, status: 'COMPLETE', progress: 100, quoteId: job.quoteId });
});

route('GET', /^\/api\/quotes\/([0-9a-f-]{36})$/, (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const q = quotes.get(m[1]);
  if (!q || q.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Quote not found.');
  send(res, 200, quoteView(q), { ETag: etagOf(q) });
});

route('PATCH', /^\/api\/quotes\/([0-9a-f-]{36})$/, async (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const q = quotes.get(m[1]);
  if (!q || q.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Quote not found.');
  const b = await readJson(req);
  const ifMatch = req.headers['if-match'];
  if (!ifMatch) return err(res, 428, 'precondition_required', 'If-Match header is required.');
  if (ifMatch !== etagOf(q)) return err(res, 412, 'precondition_failed', 'The quote was modified. Reload and try again.', {}, { ETag: etagOf(q) });
  if (q.status !== 'QUOTED' || q.boundPolicyId) return err(res, 409, 'not_modifiable', 'Quote can no longer be modified.');
  if (b.selectedOption !== undefined && !TIERS.some((t) => t.code === b.selectedOption)) return err(res, 422, 'validation_failed', 'Invalid option.', { fields: { selectedOption: 'Invalid option.' } });
  if (b.deductible !== undefined && !(b.deductible in DEDUCTIBLE_FACTOR)) return err(res, 422, 'validation_failed', 'Invalid deductible.', { fields: { deductible: 'Invalid deductible.' } });
  if (b.selectedOption !== undefined) q.selectedOption = b.selectedOption;
  if (b.deductible !== undefined) {
    q.deductible = Number(b.deductible);
    q.options = TIERS.map((t) => rateOption(q.sub, t, q.deductible));
  }
  q.version++;
  send(res, 200, quoteView(q), { ETag: etagOf(q) });
});

route('POST', /^\/api\/quotes\/([0-9a-f-]{36})\/bind$/, async (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const b = await readJson(req);
  const id = idem(req, res, ctx, b);
  if (id.done) return;
  const q = quotes.get(m[1]);
  if (!q || q.agencyCode !== ctx.agencyCode) return id.respond(404, { error: { code: 'not_found', message: 'Quote not found.' } });
  if (q.boundPolicyId) return id.respond(409, { error: { code: 'already_bound', message: 'This quote has already been bound.' } });
  if (q.status !== 'QUOTED') return id.respond(409, { error: { code: 'not_bindable', message: 'Quote is not eligible to bind.' } });
  if (parseISODate(q.quoteExpiresAt) < today()) return id.respond(409, { error: { code: 'quote_expired', message: 'Quote has expired.' } });
  if (!q.selectedOption || b.selectedOption !== q.selectedOption) return id.respond(409, { error: { code: 'selection_mismatch', message: 'Selected option does not match the quote.' } });
  const opt = q.options.find((o) => o.code === q.selectedOption);
  if (typeof b.acceptedTotal !== 'number' || round2(b.acceptedTotal) !== opt.total) return id.respond(409, { error: { code: 'price_changed', message: 'The premium has changed since it was presented.', currentTotal: opt.total } });
  const fields = {};
  if (!PLANS[b.paymentPlan]) fields.paymentPlan = 'Invalid payment plan.';
  const method = b.billing?.method;
  if (!['AGENCY', 'DIRECT'].includes(method)) fields['billing.method'] = 'Invalid billing method.';
  if (method === 'DIRECT' && !/^tok_[A-Za-z0-9]{24}$/.test(b.billing?.paymentToken || '')) fields['billing.paymentToken'] = 'Payment token required for direct bill.';
  if (method === 'AGENCY' && b.billing?.paymentToken) fields['billing.paymentToken'] = 'Agency bill does not take a payment token.';
  const sig = b.signature || {};
  if (typeof sig.name !== 'string' || sig.name.trim().length < 2) fields['signature.name'] = 'Signer name is required.';
  if (sig.consent !== true) fields['signature.consent'] = 'Consent is required.';
  const at = Date.parse(sig.acceptedAt || '');
  if (!at || Math.abs(Date.now() - at) > 10 * 60 * 1000) fields['signature.acceptedAt'] = 'Signature timestamp is invalid or stale.';
  if (Object.keys(fields).length) return id.respond(422, { error: { code: 'validation_failed', message: 'Please correct the highlighted fields.', fields } });

  const inst = installments(opt.total, b.paymentPlan);
  let payment;
  if (method === 'DIRECT') {
    const r = payvaultCharge(b.billing.paymentToken, Math.round(inst.dueToday * 100), `Down payment ${q.quoteId}`);
    if (!r.ok) return id.respond(402, { error: { code: r.code, message: r.message, declineCode: r.declineCode || null } });
    payment = { status: 'SUCCEEDED', chargeId: r.chargeId, amount: inst.dueToday, card: { brand: r.brand, last4: r.last4 } };
  } else {
    payment = { status: 'AGENCY_BILLED', amount: inst.dueToday };
  }
  const s = q.sub;
  const p = {
    policyId: crypto.randomUUID(),
    policyNumber: `${s.product}-${s.insured.state}-${policySeq++}`,
    agencyCode: q.agencyCode,
    quoteId: q.quoteId,
    insuredName: s.insured.name,
    product: s.product,
    state: s.insured.state,
    status: 'ACTIVE',
    effectiveDate: s.effectiveDate,
    expirationDate: s.expirationDate,
    endorsements: opt.endorsements,
    coverage: { option: opt.code, limits: opt.limits, deductible: q.deductible },
    premium: opt.premium,
    taxes: opt.taxes,
    policyFee: opt.policyFee,
    totalPremium: opt.total,
    paymentPlan: b.paymentPlan,
    billingMethod: method,
    installments: inst,
    signature: { name: sig.name.trim(), acceptedAt: sig.acceptedAt },
    docsReadyAt: Date.now() + 1300 + Math.floor(Math.random() * 600),
    documents: [],
  };
  for (const type of ['DECLARATIONS', 'POLICY_FORMS', method === 'DIRECT' ? 'PAYMENT_RECEIPT' : 'AGENCY_BILL_STATEMENT']) {
    const doc = { docId: 'doc_' + rhex(12), policyId: p.policyId, type };
    docsById.set(doc.docId, doc);
    p.documents.push(doc);
  }
  policies.set(p.policyId, p);
  policyByNumber.set(p.policyNumber, p);
  q.boundPolicyId = p.policyId;
  id.respond(201, {
    policyId: p.policyId,
    policyNumber: p.policyNumber,
    status: 'BOUND',
    effectiveDate: p.effectiveDate,
    expirationDate: p.expirationDate,
    totalPremium: p.totalPremium,
    paymentPlan: p.paymentPlan,
    billingMethod: method,
    installments: inst,
    payment,
    documentsUrl: `/api/policies/${p.policyId}/documents`,
  }, { Location: `/api/policies/${p.policyId}` });
});

route('GET', /^\/api\/policies\/([0-9a-f-]{36})\/documents$/, (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const p = policies.get(m[1]);
  if (!p || p.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Policy not found.');
  if (Date.now() < p.docsReadyAt) return send(res, 200, { policyId: p.policyId, status: 'GENERATING', retryAfterMs: 500 });
  send(res, 200, {
    policyId: p.policyId,
    status: 'READY',
    documents: p.documents.map((d) => ({
      docId: d.docId,
      type: d.type,
      title: { DECLARATIONS: 'Declarations Page', POLICY_FORMS: 'Policy Forms Schedule', PAYMENT_RECEIPT: 'Payment Receipt', AGENCY_BILL_STATEMENT: 'Agency Bill Statement' }[d.type],
      url: signedDocUrl(d),
    })),
  });
});

route('GET', /^\/api\/documents\/(doc_[0-9a-f]{24})$/, (req, res, m, url) => {
  const doc = docsById.get(m[1]);
  const expires = Number(url.searchParams.get('expires'));
  const sig = url.searchParams.get('sig') || '';
  if (!doc) return err(res, 404, 'not_found', 'Document not found.');
  const expect = signDoc(doc.docId, expires);
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return err(res, 403, 'invalid_signature', 'Invalid document link.');
  if (expires < Date.now() / 1000) return err(res, 403, 'link_expired', 'Document link has expired.');
  send(res, 200, renderDoc(doc), { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, max-age=60' });
});

function policySummary(p) {
  return { policyId: p.policyId, policyNumber: p.policyNumber, insuredName: p.insuredName, product: p.product, state: p.state, status: p.status, effectiveDate: p.effectiveDate, expirationDate: p.expirationDate };
}

route('GET', /^\/api\/policies$/, (req, res, m, url) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const status = url.searchParams.get('status') || 'ACTIVE';
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize')) || 20));
  if (q.length < 3) return err(res, 400, 'query_too_short', 'Enter at least 3 characters.');
  const all = [...policies.values()]
    .filter((p) => p.agencyCode === ctx.agencyCode && p.status === status)
    .filter((p) => p.policyNumber.toLowerCase().startsWith(q) || p.insuredName.toLowerCase().includes(q))
    .sort((a, b) => a.policyNumber.localeCompare(b.policyNumber));
  send(res, 200, { items: all.slice((page - 1) * pageSize, page * pageSize).map(policySummary), page, pageSize, total: all.length });
});

route('GET', /^\/api\/policies\/([0-9a-f-]{36})$/, (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const p = policies.get(m[1]);
  if (!p || p.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Policy not found.');
  send(res, 200, { ...policySummary(p), endorsements: p.endorsements, totalPremium: p.totalPremium, billingMethod: p.billingMethod || null, paymentPlan: p.paymentPlan || null });
});

route('GET', /^\/api\/policies\/([0-9a-f-]{36})\/certificates$/, (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const p = policies.get(m[1]);
  if (!p || p.agencyCode !== ctx.agencyCode) return err(res, 404, 'not_found', 'Policy not found.');
  send(res, 200, { items: (certificates.get(p.policyId) || []).slice().reverse() });
});

route('POST', /^\/api\/policies\/([0-9a-f-]{36})\/certificates$/, async (req, res, m) => {
  const ctx = guard(req, res);
  if (!ctx) return;
  const b = await readJson(req);
  const id = idem(req, res, ctx, b);
  if (id.done) return;
  const p = policies.get(m[1]);
  if (!p || p.agencyCode !== ctx.agencyCode) return id.respond(404, { error: { code: 'not_found', message: 'Policy not found.' } });
  const h = b.holder || {};
  const fields = {};
  if (typeof h.name !== 'string' || h.name.trim().length < 2) fields['holder.name'] = 'Certificate holder name is required.';
  if (typeof h.address !== 'string' || h.address.trim().length < 5) fields['holder.address'] = 'Holder address is required.';
  if (!/^\d{5}$/.test(h.zip || '')) fields['holder.zip'] = 'Holder ZIP must be 5 digits.';
  if (h.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(h.email)) fields['holder.email'] = 'Invalid email.';
  if (typeof b.additionalInsured !== 'boolean') fields.additionalInsured = 'Required.';
  if (typeof b.waiverOfSubrogation !== 'boolean') fields.waiverOfSubrogation = 'Required.';
  else if (b.waiverOfSubrogation && p.product !== 'GL') fields.waiverOfSubrogation = 'Waiver of subrogation applies to GL policies only.';
  if (Object.keys(fields).length) return id.respond(422, { error: { code: 'validation_failed', message: 'Please correct the highlighted fields.', fields } });
  const reviewReasons = [];
  if (b.additionalInsured && !p.endorsements.includes('BLANKET_AI')) reviewReasons.push('Policy has no blanket additional insured endorsement.');
  if (b.waiverOfSubrogation && !p.endorsements.includes('WAIVER')) reviewReasons.push('Policy has no blanket waiver of subrogation endorsement.');
  const list = certificates.get(p.policyId) || [];
  const seq = p.policyNumber.split('-').pop();
  const cert = {
    certificateId: crypto.randomUUID(),
    certificateNumber: `COI-${seq}-${pad(list.length + 1, 3)}`,
    status: reviewReasons.length ? 'PENDING_REVIEW' : 'ISSUED',
    holderName: h.name.trim(),
    additionalInsured: b.additionalInsured,
    waiverOfSubrogation: b.waiverOfSubrogation,
    validFrom: isoDate(today()),
    validThrough: p.expirationDate,
    reviewReasons,
    createdAt: new Date().toISOString(),
  };
  list.push(cert);
  certificates.set(p.policyId, list);
  id.respond(201, cert, { Location: `/api/certificates/${cert.certificateId}` });
});

route('POST', /^\/api\/telemetry$/, async (req, res) => {
  const raw = await readBody(req, 16 * 1024);
  try {
    const e = JSON.parse(raw);
    telemetry.push({ ...e, receivedAt: Date.now() });
    if (telemetry.length > 5000) telemetry.splice(0, 1000);
  } catch {}
  send(res, 204, null);
});

// ---------------------------------------------------------------- app server
const PUBLIC_DIR = path.join(__dirname, 'public');
const APP_CSP = `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src ${PAY_ORIGIN}; frame-ancestors 'none'`;

const appServer = http.createServer(async (req, res) => {
  const url = new URL(req.url, APP_ORIGIN);
  try {
    if (url.pathname.startsWith('/api/')) {
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = r.pattern.exec(url.pathname);
        if (m) return await r.handler(req, res, m, url);
      }
      const anyPath = routes.some((r) => r.pattern.test(url.pathname));
      return anyPath ? err(res, 405, 'method_not_allowed', 'Method not allowed.') : err(res, 404, 'not_found', 'No such endpoint.');
    }
    if (req.method !== 'GET') return send(res, 405, 'Method not allowed', { 'Content-Type': 'text/plain' });
    if (url.pathname === '/' || url.pathname === '/index.html') return serveStatic(res, PUBLIC_DIR, 'index.html', { 'Content-Security-Policy': APP_CSP });
    return serveStatic(res, PUBLIC_DIR, url.pathname.slice(1));
  } catch (e) {
    if (res.headersSent) return res.end();
    if (e.status) return err(res, e.status, e.message, 'Bad request.');
    console.error(e);
    err(res, 500, 'internal_error', 'Something went wrong.');
  }
});

// ---------------------------------------------------------------- PayVault (third-party payments, separate origin)
const PAYVAULT_DIR = path.join(__dirname, 'payvault');
const luhn = (num) => {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
};
const brandOf = (n) => (/^4/.test(n) ? 'visa' : /^5[1-5]/.test(n) ? 'mastercard' : /^3[47]/.test(n) ? 'amex' : 'unknown');
const ALNUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const randAlnum = (n) => Array.from(crypto.randomBytes(n), (b) => ALNUM[b % ALNUM.length]).join('');

/** Server-to-server charge (the portal backend calling PayVault with its secret key). */
function payvaultCharge(tokenId, amountCents, description) {
  const t = payTokens.get(tokenId);
  if (!t) return { ok: false, code: 'invalid_payment_token', message: 'Payment token not recognized.' };
  if (t.used) return { ok: false, code: 'token_already_used', message: 'Payment token has already been used.' };
  if (Date.now() - t.created > 10 * 60 * 1000) return { ok: false, code: 'token_expired', message: 'Payment token expired.' };
  if (t.key !== PAY_PUBLISHABLE_KEY) return { ok: false, code: 'invalid_payment_token', message: 'Payment token not recognized.' };
  t.used = true;
  if (t.number === '4000000000000002') return { ok: false, code: 'card_declined', message: 'The card was declined by the issuer.', declineCode: 'generic_decline' };
  if (t.number === '4000000000009995') return { ok: false, code: 'card_declined', message: 'The card has insufficient funds.', declineCode: 'insufficient_funds' };
  const ch = { chargeId: 'ch_' + randAlnum(24), amountCents, description, brand: t.brand, last4: t.last4 };
  charges.push(ch);
  return { ok: true, ...ch };
}

const payServer = http.createServer(async (req, res) => {
  const url = new URL(req.url, PAY_ORIGIN);
  try {
    if (req.method === 'GET' && url.pathname === '/elements/card') {
      const key = url.searchParams.get('key');
      if (key !== PAY_PUBLISHABLE_KEY) return send(res, 400, 'Invalid publishable key', { 'Content-Type': 'text/plain' });
      return serveStatic(res, PAYVAULT_DIR, 'card.html', { 'Content-Security-Policy': `default-src 'self'; frame-ancestors ${APP_ORIGIN}` });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/elements/') && /\.(js|css)$/.test(url.pathname)) {
      return serveStatic(res, PAYVAULT_DIR, url.pathname.slice('/elements/'.length));
    }
    if (req.method === 'POST' && url.pathname === '/v1/tokens') {
      const auth = req.headers.authorization || '';
      if (auth !== `Bearer ${PAY_PUBLISHABLE_KEY}`) return send(res, 401, { error: { type: 'invalid_request_error', code: 'invalid_api_key', message: 'Invalid API key provided.' } });
      if (!(req.headers['content-type'] || '').startsWith('application/x-www-form-urlencoded')) return send(res, 415, { error: { type: 'invalid_request_error', message: 'Expected form-encoded body.' } });
      const form = new URLSearchParams(await readBody(req, 8192));
      const number = (form.get('card[number]') || '').replace(/\s+/g, '');
      const expMonth = Number(form.get('card[exp_month]'));
      const expYear = Number(form.get('card[exp_year]'));
      const cvc = form.get('card[cvc]') || '';
      const now = new Date();
      if (!/^\d{13,19}$/.test(number) || !luhn(number)) return send(res, 402, { error: { type: 'card_error', code: 'incorrect_number', param: 'card[number]', message: 'Your card number is incorrect.' } });
      if (!(expMonth >= 1 && expMonth <= 12) || !(expYear >= 2000) || expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1))
        return send(res, 402, { error: { type: 'card_error', code: 'invalid_expiry', param: 'card[exp_month]', message: "Your card's expiration date is invalid." } });
      if (!/^\d{3,4}$/.test(cvc)) return send(res, 402, { error: { type: 'card_error', code: 'invalid_cvc', param: 'card[cvc]', message: "Your card's security code is invalid." } });
      if (!/^[0-9a-f]{32}$/.test(form.get('guid') || '')) return send(res, 400, { error: { type: 'invalid_request_error', code: 'missing_guid', message: 'Missing device identifier.' } });
      const tok = {
        id: 'tok_' + randAlnum(24),
        key: PAY_PUBLISHABLE_KEY,
        number,
        brand: brandOf(number),
        last4: number.slice(-4),
        expMonth,
        expYear,
        guid: form.get('guid'),
        created: Date.now(),
        used: false,
      };
      payTokens.set(tok.id, tok);
      return send(res, 200, {
        id: tok.id,
        object: 'token',
        type: 'card',
        livemode: false,
        created: Math.floor(tok.created / 1000),
        card: { brand: tok.brand, last4: tok.last4, exp_month: expMonth, exp_year: expYear, funding: 'credit' },
        client_ip: req.socket.remoteAddress,
      });
    }
    send(res, 404, { error: { type: 'invalid_request_error', message: 'Unrecognized request URL.' } });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: { type: 'api_error', message: 'Internal error.' } });
  }
});

appServer.listen(APP_PORT, () => console.log(`Broker portal listening on ${APP_ORIGIN}`));
payServer.listen(PAY_PORT, () => console.log(`PayVault listening on ${PAY_ORIGIN}`));
