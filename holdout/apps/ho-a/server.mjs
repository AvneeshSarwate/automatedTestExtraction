// Harbor Clinic — scheduling service (front-desk SPA backend)
// Node 22, standard library only. In-memory state.
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 4701);
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');

const HOLD_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SLOT_STEP_MIN = 15;
const BLOCKS = [
  { period: 'morning', start: 8 * 60, end: 12 * 60 },
  { period: 'afternoon', start: 13 * 60, end: 17 * 60 },
];

// ---------------------------------------------------------------- seed data
const STAFF = [
  { id: 'usr_01HQ3J', email: 'jlee@harborclinic.test', name: 'Jordan Lee', role: 'scheduler', pw: 'Sched!2026' },
  { id: 'usr_01HQ7M', email: 'mortiz@harborclinic.test', name: 'Maria Ortiz', role: 'front_desk', pw: 'FrontDesk#88' },
  { id: 'usr_01HQ9P', email: 'kpatel@harborclinic.test', name: 'Kiran Patel', role: 'supervisor', pw: 'Superv1sor$' },
].map((u) => {
  const salt = crypto.randomBytes(16);
  return { ...u, salt, hash: crypto.scryptSync(u.pw, salt, 32), pw: undefined };
});

const VISIT_TYPES = [
  { id: 'vt_fu15', name: 'Follow-up visit', durationMin: 15, category: 'office', selfPayCents: 9500, cancelFeeCents: 2500 },
  { id: 'vt_np30', name: 'New patient consult', durationMin: 30, category: 'office', selfPayCents: 18000, cancelFeeCents: 5000 },
  { id: 'vt_ann30', name: 'Annual physical', durationMin: 30, category: 'preventive', selfPayCents: 22000, cancelFeeCents: 5000 },
  { id: 'vt_proc45', name: 'Minor procedure', durationMin: 45, category: 'procedure', selfPayCents: 32000, cancelFeeCents: 7500 },
];
const PRACTITIONERS = [
  { id: 'prc_4kT9mZ2a', name: 'Dr. Amara Okafor', specialty: 'Family Medicine', specialist: false, visitTypeIds: ['vt_fu15', 'vt_np30', 'vt_ann30'] },
  { id: 'prc_8bW1xQ7c', name: 'Dr. Daniel Reyes', specialty: 'Internal Medicine', specialist: false, visitTypeIds: ['vt_fu15', 'vt_np30', 'vt_ann30'] },
  { id: 'prc_2nH6vL3d', name: 'Dr. Priya Raman', specialty: 'Dermatology', specialist: true, visitTypeIds: ['vt_fu15', 'vt_np30', 'vt_proc45'] },
  { id: 'prc_9cJ5rT8e', name: 'Sam Whitfield, DPT', specialty: 'Physical Therapy', specialist: true, visitTypeIds: ['vt_fu15', 'vt_np30'] },
];
const PLANS = [
  { id: 'pln_bcx01', name: 'BlueCross PPO', payer: 'BlueCross', copays: { primary: 2500, specialist: 5000, procedure: 10000, preventive: 0 } },
  { id: 'pln_aet02', name: 'Aetna HMO', payer: 'Aetna', copays: { primary: 2000, specialist: 4000, procedure: 7500, preventive: 0 } },
  { id: 'pln_mcr03', name: 'Medicare Part B', payer: 'CMS', copays: { primary: 0, specialist: 0, procedure: 2000, preventive: 0 } },
  { id: 'pln_uhc04', name: 'UnitedHealthcare Choice', payer: 'UnitedHealthcare', copays: { primary: 3000, specialist: 6000, procedure: 12500, preventive: 0 } },
];
const RESCHEDULE_REASONS = { patient_request: 'Patient request', practitioner_unavailable: 'Practitioner unavailable', scheduling_error: 'Scheduling error' };
const CANCEL_REASONS = { patient_request: 'Patient request', illness: 'Patient illness', clinic_initiated: 'Clinic initiated', no_longer_needed: 'No longer needed' };
const FEE_WAIVED_REASONS = new Set(['illness', 'clinic_initiated']);

const byId = (arr) => new Map(arr.map((x) => [x.id, x]));
const vtById = byId(VISIT_TYPES);
const prById = byId(PRACTITIONERS);
const planById = byId(PLANS);

const patients = new Map();
const appointments = new Map();
const holds = new Map(); // token -> hold
const sessions = new Map(); // sid -> session
const idempotency = new Map(); // sid:key -> { fingerprint, status, body, headers }
let mrnSeq = 1048000;

function seedPatient(p) {
  const id = 'pat_' + p.key;
  patients.set(id, {
    id,
    mrn: 'HC' + String(++mrnSeq),
    firstName: p.firstName,
    lastName: p.lastName,
    dateOfBirth: p.dob,
    sex: p.sex,
    phone: p.phone,
    email: p.email,
    coverage: p.coverage,
    createdAt: new Date('2024-03-01T15:00:00Z').toISOString(),
  });
}
[
  { key: 'k3Vd8sQw2L', firstName: 'Linh', lastName: 'Nguyen', dob: '1985-06-02', sex: 'female', phone: '+13125550110', email: 'linh.nguyen@example.net', coverage: { type: 'insurance', planId: 'pln_bcx01', memberId: 'BCX7719042238517' } },
  { key: 'p9Rt2mXe4A', firstName: 'Thomas', lastName: 'Nguyen', dob: '1962-11-19', sex: 'male', phone: '+13125550111', email: 'tnguyen62@example.net', coverage: { type: 'insurance', planId: 'pln_mcr03', memberId: '1002938475618' } },
  { key: 'b2Lw7nYc1F', firstName: 'Rosa', lastName: 'Delgado', dob: '1990-02-27', sex: 'female', phone: '+17735550112', email: 'rosa.delgado@example.net', coverage: { type: 'self_pay' } },
  { key: 'h6Qs1zKd8M', firstName: 'Marcus', lastName: 'Bell', dob: '1978-09-05', sex: 'male', phone: '+16305550113', email: 'mbell@example.net', coverage: { type: 'insurance', planId: 'pln_aet02', memberId: 'AET-8803125574209' } },
  { key: 'w4Ej9cPa3T', firstName: 'Hannah', lastName: 'Bell', dob: '2001-04-12', sex: 'female', phone: '+16305550114', email: 'hannah.bell@example.net', coverage: { type: 'insurance', planId: 'pln_uhc04', memberId: 'UHC5629183341073' } },
  { key: 'm1Gx5vRb7N', firstName: 'Olu', lastName: 'Adeyemi', dob: '1955-01-30', sex: 'male', phone: '+18475550115', email: 'olu.adeyemi@example.net', coverage: { type: 'insurance', planId: 'pln_mcr03', memberId: '3014472659836' } },
].forEach(seedPatient);

// ---------------------------------------------------------------- helpers
const b64url = (buf) => Buffer.from(buf).toString('base64url');
const randToken = (n = 24) => b64url(crypto.randomBytes(n));
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const randId = (prefix, n = 10) => prefix + Array.from(crypto.randomBytes(n), (b) => B62[b % 62]).join('');
const CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const confirmationCode = () => 'HC-' + Array.from(crypto.randomBytes(6), (b) => CODE_ALPHA[b % 32]).join('');

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function parseDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}
const atMinute = (dateStr, minutes) => {
  const d = parseDate(dateStr);
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
};
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;

function luhnValid(digits) {
  if (digits.length < 8) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function encodeSlotId(practitionerId, dateStr, minutes) {
  return b64url(`${practitionerId}|${dateStr}|${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
}
function decodeSlotId(slotId) {
  if (typeof slotId !== 'string' || slotId.length > 80) return null;
  let raw;
  try {
    raw = Buffer.from(slotId, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const m = /^(prc_[A-Za-z0-9]+)\|(\d{4}-\d{2}-\d{2})\|(\d{2}):(\d{2})$/.exec(raw);
  if (!m) return null;
  const minutes = Number(m[3]) * 60 + Number(m[4]);
  if (!prById.has(m[1]) || !parseDate(m[2])) return null;
  const block = BLOCKS.find((b) => minutes >= b.start && minutes < b.end);
  if (!block || (minutes - block.start) % SLOT_STEP_MIN) return null;
  return { practitionerId: m[1], date: m[2], minutes, block };
}

class HttpError extends Error {
  constructor(status, code, message, extra) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function newSession(userId = null) {
  const s = { sid: randToken(32), userId, csrf: randToken(32), createdAt: Date.now(), lastSeen: Date.now() };
  sessions.set(s.sid, s);
  return s;
}
function getSession(req) {
  const sid = parseCookies(req).hc_sid;
  const s = sid && sessions.get(sid);
  if (!s) return null;
  if (Date.now() - s.lastSeen > SESSION_TTL_MS) {
    sessions.delete(sid);
    return null;
  }
  s.lastSeen = Date.now();
  return s;
}
const sessionCookie = (s) => `hc_sid=${s.sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}`;

function send(res, status, body, headers = {}) {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(payload);
}

async function readJson(req) {
  const ct = req.headers['content-type'] || '';
  if (!ct.startsWith('application/json')) throw new HttpError(415, 'unsupported_media_type', 'Expected application/json');
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 64 * 1024) throw new HttpError(413, 'payload_too_large');
    chunks.push(c);
  }
  try {
    const v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error();
    return v;
  } catch {
    throw new HttpError(400, 'invalid_json', 'Request body is not valid JSON');
  }
}

const fieldErr = (errors) => new HttpError(422, 'validation_failed', 'One or more fields are invalid', { fields: errors });

// ---------------------------------------------------------------- serializers
function serializePatient(p) {
  const plan = p.coverage.type === 'insurance' ? planById.get(p.coverage.planId) : null;
  return {
    id: p.id,
    mrn: p.mrn,
    firstName: p.firstName,
    lastName: p.lastName,
    dateOfBirth: p.dateOfBirth,
    sex: p.sex,
    phone: p.phone,
    email: p.email,
    coverage:
      p.coverage.type === 'insurance'
        ? { type: 'insurance', planId: plan.id, planName: plan.name, memberIdLast4: p.coverage.memberId.slice(-4) }
        : { type: 'self_pay' },
    createdAt: p.createdAt,
  };
}
function serializeAppointment(a) {
  const pr = prById.get(a.practitionerId);
  const vt = vtById.get(a.visitTypeId);
  const p = patients.get(a.patientId);
  return {
    id: a.id,
    confirmationCode: a.confirmationCode,
    status: a.status,
    patient: { id: p.id, mrn: p.mrn, name: `${p.firstName} ${p.lastName}` },
    practitioner: { id: pr.id, name: pr.name, specialty: pr.specialty },
    visitType: { id: vt.id, name: vt.name, durationMin: vt.durationMin },
    startsAt: a.start.toISOString(),
    endsAt: a.end.toISOString(),
    reason: a.reason,
    reminderChannel: a.reminderChannel,
    coverage: a.coverage,
    amountDue: a.amountDue,
    rescheduleCount: a.rescheduleCount,
    cancellation: a.cancellation,
    version: a.version,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}
const etagOf = (a) => `W/"${a.id}.${a.version}"`;

// ---------------------------------------------------------------- availability engine
function overlaps(s1, e1, s2, e2) {
  return s1 < e2 && s2 < e1;
}
function isFree(practitionerId, start, end, { ignoreAppointmentId = null, sid = null } = {}) {
  if (start.getTime() <= Date.now()) return false;
  for (const a of appointments.values()) {
    if (a.practitionerId !== practitionerId || a.status === 'cancelled' || a.id === ignoreAppointmentId) continue;
    if (overlaps(start, end, a.start, a.end)) return false;
  }
  const now = Date.now();
  for (const [tok, h] of holds) {
    if (h.expiresAt <= now) {
      holds.delete(tok);
      continue;
    }
    if (h.practitionerId !== practitionerId || h.sid === sid) continue;
    if (overlaps(start, end, h.start, h.end)) return false;
  }
  return true;
}
function slotsFor(practitionerId, visitType, dateStr, opts) {
  const out = [];
  if (isWeekend(parseDate(dateStr))) return out;
  for (const b of BLOCKS) {
    for (let m = b.start; m + visitType.durationMin <= b.end; m += SLOT_STEP_MIN) {
      const start = atMinute(dateStr, m);
      const end = new Date(start.getTime() + visitType.durationMin * 60000);
      out.push({
        slotId: encodeSlotId(practitionerId, dateStr, m),
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        period: b.period,
        available: isFree(practitionerId, start, end, opts),
      });
    }
  }
  return out;
}
function requirePractitionerVisit(practitionerId, visitTypeId) {
  const pr = prById.get(practitionerId);
  if (!pr) throw new HttpError(404, 'practitioner_not_found');
  const vt = vtById.get(visitTypeId);
  if (!vt) throw new HttpError(404, 'visit_type_not_found');
  if (!pr.visitTypeIds.includes(vt.id)) throw new HttpError(422, 'visit_type_not_offered', `${pr.name} does not offer ${vt.name}`);
  return { pr, vt };
}
function checkBookableDate(dateStr) {
  const d = parseDate(dateStr);
  if (!d) throw fieldErr({ date: 'must be YYYY-MM-DD' });
  const diffDays = Math.round((d - startOfToday()) / 86400000);
  if (diffDays < 0 || diffDays > 60) throw fieldErr({ date: 'must be within the next 60 days' });
  return d;
}

// ---------------------------------------------------------------- eligibility (async payer check)
function computeAmountDue(a) {
  const vt = vtById.get(a.visitTypeId);
  const pr = prById.get(a.practitionerId);
  if (a.coverage.type === 'self_pay') return { amountCents: vt.selfPayCents, currency: 'USD', basis: 'self_pay' };
  const plan = planById.get(a.coverage.planId);
  const key = vt.category === 'preventive' ? 'preventive' : vt.category === 'procedure' ? 'procedure' : pr.specialist ? 'specialist' : 'primary';
  return { amountCents: plan.copays[key], currency: 'USD', basis: 'copay' };
}
function scheduleEligibility(aptId) {
  const delay = 1200 + Math.floor(Math.random() * 1300);
  setTimeout(() => {
    const a = appointments.get(aptId);
    if (!a || a.status !== 'pending_eligibility') return;
    const p = patients.get(a.patientId);
    const digits = p.coverage.memberId.replace(/\D/g, '');
    const ok = luhnValid(digits);
    a.coverage = { ...a.coverage, eligibility: ok ? 'eligible' : 'not_verified', checkedAt: new Date().toISOString() };
    a.status = ok ? 'confirmed' : 'insurance_review';
    a.amountDue = ok ? computeAmountDue(a) : null;
    a.version++;
    a.updatedAt = new Date().toISOString();
  }, delay);
}

// ---------------------------------------------------------------- handlers
const routes = [];
const route = (method, pattern, opts, fn) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$');
  routes.push({ method, re, keys, fn, ...opts });
};

route('GET', '/api/v1/session', { auth: false }, ({ session }) => {
  if (!session || !session.userId) throw new HttpError(401, 'unauthenticated');
  const u = STAFF.find((x) => x.id === session.userId);
  return [200, { user: { id: u.id, name: u.name, email: u.email, role: u.role }, csrfToken: session.csrf }];
});

route('POST', '/api/v1/auth/login', { auth: false }, async ({ req, session, body }) => {
  if (!session) throw new HttpError(403, 'csrf_failed', 'Session missing; reload the page');
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const u = STAFF.find((x) => x.email === email);
  const ok = u && crypto.timingSafeEqual(crypto.scryptSync(password, u.salt, 32), u.hash);
  if (!ok) throw new HttpError(401, 'invalid_credentials', 'Email or password is incorrect');
  sessions.delete(session.sid); // rotate on privilege change
  const s = newSession(u.id);
  return [200, { user: { id: u.id, name: u.name, email: u.email, role: u.role }, csrfToken: s.csrf }, { 'Set-Cookie': sessionCookie(s) }];
});

route('POST', '/api/v1/auth/logout', {}, ({ session }) => {
  sessions.delete(session.sid);
  return [204, undefined, { 'Set-Cookie': 'hc_sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }];
});

route('GET', '/api/v1/practitioners', {}, () => [200, { items: PRACTITIONERS }]);
route('GET', '/api/v1/visit-types', {}, () => [200, { items: VISIT_TYPES.map(({ cancelFeeCents, ...v }) => ({ ...v, cancellationFeeCents: cancelFeeCents })) }]);
route('GET', '/api/v1/insurance-plans', {}, () => [200, { items: PLANS.map(({ id, name, payer }) => ({ id, name, payer })) }]);

route('GET', '/api/v1/patients', {}, ({ url }) => {
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 20), 1), 50);
  if (q.length < 2) throw fieldErr({ q: 'at least 2 characters' });
  const items = [...patients.values()]
    .filter((p) => {
      const first = p.firstName.toLowerCase();
      const last = p.lastName.toLowerCase();
      return last.startsWith(q) || first.startsWith(q) || `${first} ${last}`.startsWith(q) || `${last}, ${first}`.startsWith(q) || p.mrn.toLowerCase() === q;
    })
    .sort((a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName) || a.dateOfBirth.localeCompare(b.dateOfBirth));
  return [200, { items: items.slice(0, limit).map(serializePatient), total: items.length }];
});

route('POST', '/api/v1/patients', { csrf: true }, ({ body }) => {
  const errors = {};
  const name = (k) => {
    const v = typeof body[k] === 'string' ? body[k].trim() : '';
    if (!v || v.length > 50 || !/^[\p{L}][\p{L} '\-.]*$/u.test(v)) errors[k] = 'required, letters only';
    return v;
  };
  const firstName = name('firstName');
  const lastName = name('lastName');
  const dob = parseDate(body.dateOfBirth);
  if (!dob || dob >= startOfToday() || dob.getFullYear() < 1900) errors.dateOfBirth = 'must be a past date (YYYY-MM-DD)';
  if (!['female', 'male', 'other', 'unknown'].includes(body.sex)) errors.sex = 'invalid';
  if (typeof body.phone !== 'string' || !/^\+1[2-9]\d{9}$/.test(body.phone)) errors.phone = 'must be E.164 US number';
  let email = null;
  if (body.email != null && body.email !== '') {
    if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) errors.email = 'invalid';
    else email = body.email;
  }
  let coverage = null;
  const c = body.coverage || {};
  if (c.type === 'self_pay') coverage = { type: 'self_pay' };
  else if (c.type === 'insurance') {
    if (!planById.has(c.planId)) errors['coverage.planId'] = 'unknown plan';
    if (typeof c.memberId !== 'string' || !/^[A-Za-z0-9-]{6,20}$/.test(c.memberId)) errors['coverage.memberId'] = '6-20 letters, digits or dashes';
    coverage = { type: 'insurance', planId: c.planId, memberId: String(c.memberId || '').toUpperCase() };
  } else errors['coverage.type'] = 'insurance or self_pay';
  if (Object.keys(errors).length) throw fieldErr(errors);
  const p = {
    id: randId('pat_'),
    mrn: 'HC' + String(++mrnSeq),
    firstName,
    lastName,
    dateOfBirth: body.dateOfBirth,
    sex: body.sex,
    phone: body.phone,
    email,
    coverage,
    createdAt: new Date().toISOString(),
  };
  patients.set(p.id, p);
  return [201, serializePatient(p), { Location: `/api/v1/patients/${p.id}` }];
});

route('GET', '/api/v1/patients/:id', {}, ({ params }) => {
  const p = patients.get(params.id);
  if (!p) throw new HttpError(404, 'patient_not_found');
  return [200, serializePatient(p)];
});

route('GET', '/api/v1/patients/:id/appointments', {}, ({ params, url }) => {
  if (!patients.has(params.id)) throw new HttpError(404, 'patient_not_found');
  const scope = url.searchParams.get('scope') || 'upcoming';
  const now = Date.now();
  const items = [...appointments.values()]
    .filter((a) => a.patientId === params.id && (scope === 'all' || (a.status !== 'cancelled' && a.end.getTime() > now)))
    .sort((a, b) => a.start - b.start)
    .map(serializeAppointment);
  return [200, { items }];
});

route('GET', '/api/v1/availability', {}, ({ url, session }) => {
  const sp = url.searchParams;
  const { vt } = requirePractitionerVisit(sp.get('practitionerId'), sp.get('visitTypeId'));
  const from = checkBookableDate(sp.get('from'));
  const to = checkBookableDate(sp.get('to'));
  if (to < from || (to - from) / 86400000 > 31) throw fieldErr({ to: 'range must be 0-31 days' });
  const days = [];
  for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
    if (isWeekend(d)) continue;
    const ds = isoDate(d);
    const slots = slotsFor(sp.get('practitionerId'), vt, ds, { ignoreAppointmentId: sp.get('ignoreAppointment'), sid: session.sid });
    days.push({ date: ds, openSlots: slots.filter((s) => s.available).length });
  }
  return [200, { practitionerId: sp.get('practitionerId'), visitTypeId: vt.id, days }];
});

route('GET', '/api/v1/slots', {}, ({ url, session }) => {
  const sp = url.searchParams;
  const { vt } = requirePractitionerVisit(sp.get('practitionerId'), sp.get('visitTypeId'));
  const date = sp.get('date');
  checkBookableDate(date);
  const slots = slotsFor(sp.get('practitionerId'), vt, date, { ignoreAppointmentId: sp.get('ignoreAppointment'), sid: session.sid });
  return [200, { date, practitionerId: sp.get('practitionerId'), visitTypeId: vt.id, durationMin: vt.durationMin, slots }];
});

route('POST', '/api/v1/slot-holds', { csrf: true }, ({ body, session }) => {
  const slot = decodeSlotId(body.slotId);
  if (!slot) throw fieldErr({ slotId: 'invalid' });
  const { vt } = requirePractitionerVisit(slot.practitionerId, body.visitTypeId);
  if (slot.minutes + vt.durationMin > slot.block.end) throw new HttpError(409, 'slot_unavailable', 'Visit does not fit in this slot');
  const start = atMinute(slot.date, slot.minutes);
  const end = new Date(start.getTime() + vt.durationMin * 60000);
  for (const [tok, h] of holds) if (h.sid === session.sid) holds.delete(tok); // one active hold per session
  if (!isFree(slot.practitionerId, start, end, { sid: session.sid })) throw new HttpError(409, 'slot_unavailable', 'That time is no longer available');
  const h = { token: 'hld_' + randToken(18), sid: session.sid, slotId: body.slotId, practitionerId: slot.practitionerId, visitTypeId: vt.id, start, end, expiresAt: Date.now() + HOLD_TTL_MS };
  holds.set(h.token, h);
  return [201, { holdToken: h.token, slotId: h.slotId, startsAt: start.toISOString(), endsAt: end.toISOString(), expiresAt: new Date(h.expiresAt).toISOString() }];
});

route('DELETE', '/api/v1/slot-holds/:token', { csrf: true }, ({ params, session }) => {
  const h = holds.get(params.token);
  if (h && h.sid === session.sid) holds.delete(params.token);
  return [204, undefined];
});

route('POST', '/api/v1/appointments', { csrf: true, idempotent: true }, ({ body, session }) => {
  const errors = {};
  const p = patients.get(body.patientId);
  if (!p) errors.patientId = 'unknown patient';
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (!reason || reason.length > 200) errors.reason = 'required (max 200 chars)';
  if (!['sms', 'email'].includes(body.reminderChannel)) errors.reminderChannel = 'sms or email';
  else if (p && body.reminderChannel === 'email' && !p.email) errors.reminderChannel = 'patient has no email on file';
  if (Object.keys(errors).length) throw fieldErr(errors);
  const h = holds.get(body.holdToken);
  if (!h || h.sid !== session.sid || h.expiresAt <= Date.now()) throw new HttpError(409, 'hold_expired', 'The slot hold has expired. Pick the time again.');
  if (h.visitTypeId !== body.visitTypeId || h.practitionerId !== body.practitionerId) throw new HttpError(422, 'hold_mismatch', 'Hold does not match practitioner/visit type');
  holds.delete(h.token);
  const now = new Date().toISOString();
  const plan = p.coverage.type === 'insurance' ? planById.get(p.coverage.planId) : null;
  const a = {
    id: randId('apt_', 12),
    confirmationCode: confirmationCode(),
    patientId: p.id,
    practitionerId: h.practitionerId,
    visitTypeId: h.visitTypeId,
    start: h.start,
    end: h.end,
    reason,
    reminderChannel: body.reminderChannel,
    coverage: plan ? { type: 'insurance', planId: plan.id, planName: plan.name, eligibility: 'pending' } : { type: 'self_pay' },
    status: plan ? 'pending_eligibility' : 'confirmed',
    amountDue: null,
    rescheduleCount: 0,
    cancellation: null,
    version: 1,
    createdAt: now,
    updatedAt: now,
    bookedBy: session.userId,
  };
  if (!plan) a.amountDue = computeAmountDue(a);
  appointments.set(a.id, a);
  if (plan) scheduleEligibility(a.id);
  return [201, serializeAppointment(a), { Location: `/api/v1/appointments/${a.id}`, ETag: etagOf(a) }];
});

function loadAppointment(id) {
  const a = appointments.get(id);
  if (!a) throw new HttpError(404, 'appointment_not_found');
  return a;
}
function checkIfMatch(req, a) {
  const im = req.headers['if-match'];
  if (!im) throw new HttpError(428, 'precondition_required', 'If-Match header is required');
  if (im !== etagOf(a)) throw new HttpError(412, 'precondition_failed', 'Appointment was modified; reload and try again');
}

route('GET', '/api/v1/appointments/:id', {}, ({ params }) => {
  const a = loadAppointment(params.id);
  const h = { ETag: etagOf(a) };
  if (a.status === 'pending_eligibility') h['Retry-After'] = '1';
  return [200, serializeAppointment(a), h];
});

route('PATCH', '/api/v1/appointments/:id', { csrf: true }, ({ req, params, body, session }) => {
  const a = loadAppointment(params.id);
  checkIfMatch(req, a);
  if (a.status === 'cancelled' || a.status === 'pending_eligibility') throw new HttpError(409, 'invalid_state', `Cannot reschedule an appointment that is ${a.status}`);
  if (!(body.changeReason in RESCHEDULE_REASONS)) throw fieldErr({ changeReason: 'invalid' });
  const slot = decodeSlotId(body.slotId);
  if (!slot) throw fieldErr({ slotId: 'invalid' });
  if (slot.practitionerId !== a.practitionerId) throw new HttpError(422, 'practitioner_change_not_allowed');
  const vt = vtById.get(a.visitTypeId);
  if (slot.minutes + vt.durationMin > slot.block.end) throw new HttpError(409, 'slot_unavailable');
  const start = atMinute(slot.date, slot.minutes);
  const end = new Date(start.getTime() + vt.durationMin * 60000);
  if (start.getTime() === a.start.getTime()) throw new HttpError(422, 'same_time', 'Pick a different time');
  if (!isFree(a.practitionerId, start, end, { ignoreAppointmentId: a.id, sid: session.sid })) throw new HttpError(409, 'slot_unavailable', 'That time was just booked');
  a.previous = [...(a.previous || []), { startsAt: a.start.toISOString(), reason: body.changeReason }];
  a.start = start;
  a.end = end;
  a.rescheduleCount++;
  a.version++;
  a.updatedAt = new Date().toISOString();
  return [200, serializeAppointment(a), { ETag: etagOf(a) }];
});

route('POST', '/api/v1/appointments/:id/cancel', { csrf: true }, ({ req, params, body }) => {
  const a = loadAppointment(params.id);
  checkIfMatch(req, a);
  if (a.status === 'cancelled') throw new HttpError(409, 'invalid_state', 'Already cancelled');
  if (!(body.reasonCode in CANCEL_REASONS)) throw fieldErr({ reasonCode: 'invalid' });
  const vt = vtById.get(a.visitTypeId);
  const fee = FEE_WAIVED_REASONS.has(body.reasonCode) ? 0 : vt.cancelFeeCents;
  a.status = 'cancelled';
  a.cancellation = { reasonCode: body.reasonCode, feeCents: fee, currency: 'USD', cancelledAt: new Date().toISOString() };
  a.version++;
  a.updatedAt = a.cancellation.cancelledAt;
  return [200, serializeAppointment(a), { ETag: etagOf(a) }];
});

// ---------------------------------------------------------------- idempotency
function fingerprint(body) {
  return crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');
}

// ---------------------------------------------------------------- static + SPA shell
const MIME = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const shellTemplate = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');

function serveShell(req, res) {
  let s = getSession(req);
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
  if (!s) {
    s = newSession(null);
    headers['Set-Cookie'] = sessionCookie(s);
  }
  res.writeHead(200, headers);
  res.end(shellTemplate.replace('{{CSRF_TOKEN}}', s.csrf));
}

function serveAsset(res, pathname) {
  const rel = pathname.replace(/^\/assets\//, '');
  if (rel.includes('..')) return send(res, 404, { error: 'not_found' });
  const file = path.join(PUBLIC, rel);
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'not_found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

// ---------------------------------------------------------------- dispatcher
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;
  try {
    if (pathname === '/healthz') return send(res, 200, { ok: true });
    if (pathname.startsWith('/assets/')) return serveAsset(res, pathname);
    if (pathname === '/favicon.ico') {
      res.writeHead(204);
      return res.end();
    }
    if (!pathname.startsWith('/api/')) {
      if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
      return serveShell(req, res);
    }
    let match = null;
    let methodMismatch = false;
    for (const r of routes) {
      const m = r.re.exec(pathname);
      if (!m) continue;
      if (r.method !== req.method) {
        methodMismatch = true;
        continue;
      }
      match = { r, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
      break;
    }
    if (!match) throw new HttpError(methodMismatch ? 405 : 404, methodMismatch ? 'method_not_allowed' : 'not_found');
    const { r, params } = match;
    const session = getSession(req);
    const mutating = req.method !== 'GET';
    if (mutating) {
      const origin = req.headers.origin;
      if (origin && origin !== `http://${req.headers.host}`) throw new HttpError(403, 'bad_origin');
    }
    if (r.auth !== false && (!session || !session.userId)) throw new HttpError(401, 'unauthenticated', 'Sign in required');
    if (mutating) {
      // all state-changing requests (incl. login) require the session-bound CSRF token
      if (!session || req.headers['x-csrf-token'] !== session.csrf) throw new HttpError(403, 'csrf_failed', 'Invalid CSRF token');
    }
    const hasBody = Number(req.headers['content-length'] || 0) > 0 || !!req.headers['transfer-encoding'];
    const body = ['POST', 'PATCH', 'PUT'].includes(req.method) && hasBody ? await readJson(req) : {};
    let idemKey = null;
    if (r.idempotent) {
      idemKey = req.headers['idempotency-key'];
      if (!idemKey || !/^[A-Za-z0-9-]{16,64}$/.test(idemKey)) throw new HttpError(400, 'idempotency_key_required', 'Idempotency-Key header is required');
      const prior = idempotency.get(session.sid + ':' + idemKey);
      if (prior) {
        if (prior.fingerprint !== fingerprint(body)) throw new HttpError(422, 'idempotency_key_reused', 'Idempotency-Key reused with a different payload');
        return send(res, prior.status, prior.body, { ...prior.headers, 'Idempotent-Replayed': 'true' });
      }
    }
    const [status, out, headers = {}] = await r.fn({ req, res, url, params, session, body });
    if (idemKey && status < 500) idempotency.set(session.sid + ':' + idemKey, { fingerprint: fingerprint(body), status, body: out, headers });
    return send(res, status, out, headers);
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.code, message: e.message, ...(e.extra || {}) });
    console.error(e);
    return send(res, 500, { error: 'internal_error' });
  }
});

server.listen(PORT, () => console.log(`Harbor Clinic scheduling listening on http://localhost:${PORT}`));
