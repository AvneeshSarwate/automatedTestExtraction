// Harbor Clinic — front-desk scheduling SPA
const CLIENT_VERSION = '2.14.0';
const $app = document.getElementById('app');

const store = {
  csrf: document.querySelector('meta[name="csrf-token"]')?.content || null,
  user: null,
  ref: new Map(), // reference-data cache (lives for the page lifetime)
  etags: new Map(), // appointmentId -> last seen ETag
};

// ------------------------------------------------------------------ api client
class ApiError extends Error {
  constructor(status, body) {
    super((body && body.message) || `Request failed (${status})`);
    this.status = status;
    this.body = body || {};
  }
}

async function api(method, url, { body, headers = {} } = {}) {
  const h = {
    Accept: 'application/json',
    'X-Request-ID': crypto.randomUUID(),
    'X-Client-Version': CLIENT_VERSION,
    ...headers,
  };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  if (method !== 'GET' && store.csrf) h['X-CSRF-Token'] = store.csrf;
  const res = await fetch(url, {
    method,
    headers: h,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (res.status === 401 && !url.startsWith('/api/v1/auth/') && !url.startsWith('/api/v1/session')) {
    store.user = null;
    navigate('/login', { replace: true });
  }
  if (!res.ok) throw new ApiError(res.status, data);
  return { data, res };
}

function refData(key, url) {
  if (!store.ref.has(key)) {
    const p = api('GET', url).then(({ data }) => data.items);
    p.catch(() => store.ref.delete(key));
    store.ref.set(key, p);
  }
  return store.ref.get(key);
}
const getPractitioners = () => refData('practitioners', '/api/v1/practitioners');
const getVisitTypes = () => refData('visitTypes', '/api/v1/visit-types');
const getPlans = () => refData('plans', '/api/v1/insurance-plans');

// ------------------------------------------------------------------ utils
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const money = (cents) => '$' + (cents / 100).toFixed(2);
const fmtDay = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const fmtWhen = (iso) => `${fmtDay(new Date(iso))} · ${fmtTime(iso)}`;
const fmtDob = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Next N clinic days (Mon–Fri), starting tomorrow, in the browser's local calendar. */
function upcomingClinicDays(n = 10) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
  }
  return out;
}

/** US phone -> E.164 */
function normalizePhone(raw) {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  return digits.length === 10 ? '+1' + digits : null;
}

/** MM/DD/YYYY -> YYYY-MM-DD */
function parseUsDate(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [mm, dd, yyyy] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return `${m[3]}-${m[1]}-${m[2]}`;
}

function maskDate(input) {
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    let out = digits.slice(0, 2);
    if (digits.length > 2) out += '/' + digits.slice(2, 4);
    if (digits.length > 4) out += '/' + digits.slice(4);
    input.value = out;
  });
}

function rememberRecentPatient(p) {
  try {
    const key = 'hc.recentPatients';
    const list = JSON.parse(localStorage.getItem(key) || '[]').filter((x) => x.id !== p.id);
    list.unshift({ id: p.id, name: `${p.firstName} ${p.lastName}`, mrn: p.mrn });
    localStorage.setItem(key, JSON.stringify(list.slice(0, 8)));
  } catch {
    /* storage unavailable */
  }
}
function recentPatients() {
  try {
    return JSON.parse(localStorage.getItem('hc.recentPatients') || '[]');
  } catch {
    return [];
  }
}

const STATUS_LABEL = {
  pending_eligibility: 'Verifying insurance',
  confirmed: 'Confirmed',
  insurance_review: 'Insurance review',
  cancelled: 'Cancelled',
};
const RESCHEDULE_REASONS = [
  ['patient_request', 'Patient request'],
  ['practitioner_unavailable', 'Practitioner unavailable'],
  ['scheduling_error', 'Scheduling error'],
];
const CANCEL_REASONS = [
  ['patient_request', 'Patient request'],
  ['illness', 'Patient illness'],
  ['clinic_initiated', 'Clinic initiated'],
  ['no_longer_needed', 'No longer needed'],
];

// ------------------------------------------------------------------ router
let renderSeq = 0;
const routes = [
  [/^\/login$/, viewLogin, { public: true }],
  [/^\/$/, () => navigate('/patients', { replace: true })],
  [/^\/patients$/, viewPatientSearch],
  [/^\/patients\/new$/, viewNewPatient],
  [/^\/patients\/([^/]+)$/, viewPatient],
  [/^\/patients\/([^/]+)\/book$/, viewBook],
  [/^\/appointments\/([^/]+)$/, viewAppointment],
];

function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState({}, '', path);
  else history.pushState({}, '', path);
  render();
}
window.addEventListener('popstate', render);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    navigate(a.getAttribute('href'));
  }
});

function layout(inner) {
  return `<header class="top"><span class="brand">Harbor Clinic</span>
    <nav><a href="/patients" data-link>Patients</a><a href="/patients/new" data-link>New patient</a></nav>
    <span class="who">${esc(store.user?.name)} · ${esc(store.user?.role?.replace('_', ' '))}<button id="logout">Sign out</button></span></header>
    <main>${inner}</main>`;
}

async function render() {
  const seq = ++renderSeq;
  const path = location.pathname;
  for (const [re, view, opts = {}] of routes) {
    const m = re.exec(path);
    if (!m) continue;
    if (!opts.public && !store.user) return navigate('/login', { replace: true });
    const alive = () => seq === renderSeq;
    try {
      await view({ params: m.slice(1), alive });
    } catch (e) {
      if (alive() && !(e instanceof ApiError && e.status === 401)) {
        $app.innerHTML = layout(`<div class="card err">Something went wrong: ${esc(e.message)}</div>`);
      }
    }
    const lo = document.getElementById('logout');
    if (lo) lo.onclick = logout;
    return;
  }
  $app.innerHTML = layout('<div class="card">Page not found.</div>');
}

async function logout() {
  try {
    await api('POST', '/api/v1/auth/logout');
  } catch {}
  location.href = '/login';
}

// ------------------------------------------------------------------ views
async function viewLogin() {
  if (store.user) return navigate('/patients', { replace: true });
  $app.innerHTML = `<div class="login card"><h1>Staff sign in</h1>
    <form id="f" novalidate>
      <label for="email">Email</label><input id="email" type="email" autocomplete="username">
      <label for="password">Password</label><input id="password" type="password" autocomplete="current-password">
      <div id="msg"></div>
      <div class="actions"><button class="primary" type="submit">Sign in</button></div>
    </form></div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const msg = document.getElementById('msg');
    msg.innerHTML = '';
    try {
      const { data } = await api('POST', '/api/v1/auth/login', {
        body: { email: document.getElementById('email').value.trim(), password: document.getElementById('password').value },
      });
      store.user = data.user;
      store.csrf = data.csrfToken;
      const next = sessionStorage.getItem('hc.returnTo') || '/patients';
      sessionStorage.removeItem('hc.returnTo');
      navigate(next, { replace: true });
    } catch (err) {
      msg.innerHTML = `<div class="err" role="alert">${esc(err.message)}</div>`;
    }
  };
}

async function viewPatientSearch({ alive }) {
  const recent = recentPatients();
  $app.innerHTML = layout(`<div class="card"><h1>Find a patient</h1>
    <label for="q">Search by name or MRN</label><input id="q" type="search" placeholder="e.g. Nguyen or HC1048001" autocomplete="off">
    <div id="results" class="muted" style="margin-top:12px">Type at least 2 characters.</div></div>
    ${recent.length ? `<div class="card"><h2>Recently viewed</h2>${recent.map((r) => `<div><a href="/patients/${esc(r.id)}" data-link>${esc(r.name)}</a> <span class="muted">${esc(r.mrn)}</span></div>`).join('')}</div>` : ''}`);
  const q = document.getElementById('q');
  const results = document.getElementById('results');
  let timer = null;
  let latest = 0;
  q.addEventListener('input', () => {
    clearTimeout(timer);
    const term = q.value.trim();
    if (term.length < 2) {
      results.textContent = 'Type at least 2 characters.';
      return;
    }
    timer = setTimeout(async () => {
      const mine = ++latest;
      results.textContent = 'Searching…';
      const { data } = await api('GET', `/api/v1/patients?q=${encodeURIComponent(term)}&limit=20`);
      if (mine !== latest || !alive()) return;
      if (!data.items.length) {
        results.innerHTML = 'No patients found. <a href="/patients/new" data-link>Register a new patient</a>';
        return;
      }
      results.classList.remove('muted');
      results.innerHTML = `<table data-testid="patient-results"><thead><tr><th>Name</th><th>Date of birth</th><th>MRN</th><th>Coverage</th></tr></thead><tbody>
        ${data.items
          .map(
            (p) => `<tr><td><a href="/patients/${esc(p.id)}" data-link>${esc(p.lastName)}, ${esc(p.firstName)}</a></td><td>${fmtDob(p.dateOfBirth)}</td><td>${esc(p.mrn)}</td>
          <td>${p.coverage.type === 'insurance' ? esc(p.coverage.planName) : 'Self-pay'}</td></tr>`,
          )
          .join('')}</tbody></table><p class="muted">${data.total} match${data.total === 1 ? '' : 'es'}</p>`;
    }, 300);
  });
}

async function viewNewPatient({ alive }) {
  const plans = await getPlans();
  if (!alive()) return;
  $app.innerHTML = layout(`<div class="card"><h1>Register new patient</h1><form id="f" novalidate>
    <div class="row"><div><label for="firstName">First name</label><input id="firstName" type="text"></div>
      <div><label for="lastName">Last name</label><input id="lastName" type="text"></div></div>
    <div class="row3"><div><label for="dob">Date of birth</label><input id="dob" type="text" inputmode="numeric" placeholder="MM/DD/YYYY"></div>
      <div><label for="sex">Sex</label><select id="sex"><option value="">Select…</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option><option value="unknown">Prefer not to say</option></select></div>
      <div><label for="phone">Mobile phone</label><input id="phone" type="text" inputmode="tel"></div></div>
    <label for="email">Email (optional)</label><input id="email" type="email">
    <fieldset style="border:0;padding:0;margin:14px 0 0"><legend style="font-weight:600;font-size:13px">Coverage</legend>
      <div class="radios"><label><input type="radio" name="coverage" value="insurance" checked> Insurance</label><label><input type="radio" name="coverage" value="self_pay"> Self-pay</label></div></fieldset>
    <div id="ins" class="row"><div><label for="plan">Insurance plan</label><select id="plan"><option value="">Select…</option>${plans.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div>
      <div><label for="memberId">Member ID</label><input id="memberId" type="text"></div></div>
    <div id="msg"></div>
    <div class="actions"><button class="primary" type="submit">Register patient</button></div></form></div>`);
  maskDate(document.getElementById('dob'));
  const ins = document.getElementById('ins');
  const covVal = () => document.querySelector('input[name=coverage]:checked').value;
  document.querySelectorAll('input[name=coverage]').forEach((r) => (r.onchange = () => (ins.style.display = covVal() === 'insurance' ? '' : 'none')));
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const v = (id) => document.getElementById(id).value;
    const msg = document.getElementById('msg');
    const errs = [];
    const dateOfBirth = parseUsDate(v('dob'));
    if (!dateOfBirth) errs.push('Date of birth must be MM/DD/YYYY');
    const phone = normalizePhone(v('phone'));
    if (!phone) errs.push('Enter a 10-digit US phone number');
    const coverage = covVal() === 'insurance' ? { type: 'insurance', planId: v('plan'), memberId: v('memberId').trim().toUpperCase() } : { type: 'self_pay' };
    if (coverage.type === 'insurance' && (!coverage.planId || !coverage.memberId)) errs.push('Insurance plan and member ID are required');
    if (errs.length) {
      msg.innerHTML = `<div class="err" role="alert">${errs.map(esc).join('<br>')}</div>`;
      return;
    }
    const email = v('email').trim().toLowerCase();
    try {
      const { data } = await api('POST', '/api/v1/patients', {
        body: { firstName: v('firstName').trim(), lastName: v('lastName').trim(), dateOfBirth, sex: v('sex'), phone, email: email || null, coverage },
      });
      rememberRecentPatient(data);
      navigate(`/patients/${data.id}`);
    } catch (err) {
      const fields = err.body?.fields ? Object.entries(err.body.fields).map(([k, m]) => `${k}: ${m}`) : [];
      msg.innerHTML = `<div class="err" role="alert">${esc(err.message)}${fields.length ? '<br>' + fields.map(esc).join('<br>') : ''}</div>`;
    }
  };
}

async function viewPatient({ params: [id], alive }) {
  const [{ data: p }, { data: appts }] = await Promise.all([
    api('GET', `/api/v1/patients/${encodeURIComponent(id)}`),
    api('GET', `/api/v1/patients/${encodeURIComponent(id)}/appointments?scope=upcoming`),
  ]);
  if (!alive()) return;
  rememberRecentPatient(p);
  $app.innerHTML = layout(`<div class="card"><h1 data-testid="patient-name">${esc(p.firstName)} ${esc(p.lastName)}</h1>
    <dl class="kv"><dt>MRN</dt><dd data-testid="patient-mrn">${esc(p.mrn)}</dd><dt>Date of birth</dt><dd>${fmtDob(p.dateOfBirth)}</dd>
    <dt>Phone</dt><dd>${esc(p.phone)}</dd><dt>Email</dt><dd>${esc(p.email || '—')}</dd>
    <dt>Coverage</dt><dd data-testid="patient-coverage">${p.coverage.type === 'insurance' ? `${esc(p.coverage.planName)} (•••• ${esc(p.coverage.memberIdLast4)})` : 'Self-pay'}</dd></dl>
    <div class="actions"><a href="/patients/${esc(p.id)}/book" data-link><button class="primary" type="button">Book appointment</button></a></div></div>
    <div class="card"><h2>Upcoming appointments</h2>${
      appts.items.length
        ? `<table><thead><tr><th>When</th><th>Practitioner</th><th>Visit</th><th>Status</th></tr></thead><tbody>${appts.items
            .map((a) => `<tr><td><a href="/appointments/${esc(a.id)}" data-link>${esc(fmtWhen(a.startsAt))}</a></td><td>${esc(a.practitioner.name)}</td><td>${esc(a.visitType.name)}</td><td><span class="badge ${a.status}">${STATUS_LABEL[a.status]}</span></td></tr>`)
            .join('')}</tbody></table>`
        : '<p class="muted">No upcoming appointments.</p>'
    }</div>`);
}

/**
 * Day strip + slot list. Calls onPick(slot) when a slot is clicked.
 * Returns { reload } to refresh the currently selected day.
 */
function mountSlotPicker(el, { practitionerId, visitTypeId, ignoreAppointment = null, onPick, alive }) {
  const days = upcomingClinicDays(10);
  const extra = ignoreAppointment ? `&ignoreAppointment=${encodeURIComponent(ignoreAppointment)}` : '';
  let selectedDate = null;
  el.innerHTML = `<label>Date</label><div class="days" data-testid="day-strip">${days
    .map((d, i) => `<button type="button" data-testid="day-${i + 1}" data-date="${isoDate(d)}">${esc(fmtDay(d))}<small>…</small></button>`)
    .join('')}</div><div data-testid="slot-area"></div>`;
  const area = el.querySelector('[data-testid=slot-area]');
  (async () => {
    const { data } = await api(
      'GET',
      `/api/v1/availability?practitionerId=${encodeURIComponent(practitionerId)}&visitTypeId=${encodeURIComponent(visitTypeId)}&from=${isoDate(days[0])}&to=${isoDate(days[days.length - 1])}${extra}`,
    );
    if (!alive()) return;
    const byDate = new Map(data.days.map((d) => [d.date, d.openSlots]));
    el.querySelectorAll('.days button').forEach((b) => {
      const n = byDate.get(b.dataset.date) ?? 0;
      b.querySelector('small').textContent = n ? `${n} open` : 'Full';
      if (!n) b.disabled = true;
    });
  })().catch(() => {});

  async function loadDay(date) {
    selectedDate = date;
    el.querySelectorAll('.days button').forEach((b) => b.classList.toggle('sel', b.dataset.date === date));
    area.innerHTML = '<p class="muted">Loading times…</p>';
    const { data } = await api('GET', `/api/v1/slots?practitionerId=${encodeURIComponent(practitionerId)}&visitTypeId=${encodeURIComponent(visitTypeId)}&date=${date}${extra}`);
    if (!alive() || selectedDate !== date) return;
    const section = (period, title) => {
      const list = data.slots.filter((s) => s.period === period);
      return `<h2>${title}</h2><div class="slots" data-testid="slots-${period}">${
        list.length
          ? list.map((s) => `<button type="button" data-slot="${esc(s.slotId)}" ${s.available ? '' : 'disabled'}>${esc(fmtTime(s.startsAt))}</button>`).join('')
          : '<span class="muted">No times</span>'
      }</div>`;
    };
    area.innerHTML = section('morning', 'Morning') + section('afternoon', 'Afternoon');
    area.querySelectorAll('button[data-slot]').forEach((b) => {
      b.onclick = () => {
        area.querySelectorAll('button[data-slot]').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        const slot = data.slots.find((s) => s.slotId === b.dataset.slot);
        onPick(slot, b);
      };
    });
  }
  el.querySelectorAll('.days button').forEach((b) => (b.onclick = () => loadDay(b.dataset.date)));
  return { reload: () => selectedDate && loadDay(selectedDate) };
}

async function viewBook({ params: [patientId], alive }) {
  const [{ data: p }, practitioners, visitTypes] = await Promise.all([api('GET', `/api/v1/patients/${encodeURIComponent(patientId)}`), getPractitioners(), getVisitTypes()]);
  if (!alive()) return;
  const vtById = new Map(visitTypes.map((v) => [v.id, v]));
  $app.innerHTML = layout(`<div class="card"><h1>Book appointment</h1><p class="muted">Patient: <strong>${esc(p.firstName)} ${esc(p.lastName)}</strong> · ${esc(p.mrn)} · ${
    p.coverage.type === 'insurance' ? esc(p.coverage.planName) : 'Self-pay'
  }</p>
    <div class="row"><div><label for="practitioner">Practitioner</label><select id="practitioner"><option value="">Select…</option>${practitioners
      .map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`)
      .join('')}</select><div class="muted" id="spec"></div></div>
    <div><label for="visitType">Visit type</label><select id="visitType" disabled><option value="">Select…</option></select></div></div>
    <div id="picker"></div><div id="slotMsg"></div><div id="confirm"></div></div>`);
  const prSel = document.getElementById('practitioner');
  const vtSel = document.getElementById('visitType');
  const picker = document.getElementById('picker');
  const slotMsg = document.getElementById('slotMsg');
  const confirmEl = document.getElementById('confirm');
  const draft = { hold: null, idempotencyKey: null };
  let countdown = null;

  const releaseHold = () => {
    clearInterval(countdown);
    if (draft.hold) {
      api('DELETE', `/api/v1/slot-holds/${encodeURIComponent(draft.hold.holdToken)}`).catch(() => {});
      draft.hold = null;
    }
    confirmEl.innerHTML = '';
  };

  prSel.onchange = () => {
    releaseHold();
    picker.innerHTML = '';
    const pr = practitioners.find((x) => x.id === prSel.value);
    document.getElementById('spec').textContent = pr ? pr.specialty : '';
    vtSel.innerHTML = '<option value="">Select…</option>' + (pr ? pr.visitTypeIds.map((id) => `<option value="${id}" data-duration="${vtById.get(id).durationMin}">${esc(vtById.get(id).name)}</option>`).join('') : '');
    vtSel.disabled = !pr;
  };
  let slotPicker = null;
  vtSel.onchange = () => {
    releaseHold();
    if (!prSel.value || !vtSel.value) return (picker.innerHTML = '');
    slotPicker = mountSlotPicker(picker, { practitionerId: prSel.value, visitTypeId: vtSel.value, alive, onPick: pickSlot });
  };

  async function pickSlot(slot) {
    slotMsg.innerHTML = '';
    clearInterval(countdown);
    confirmEl.innerHTML = '<p class="muted">Holding this time…</p>';
    try {
      const { data } = await api('POST', '/api/v1/slot-holds', { body: { slotId: slot.slotId, visitTypeId: vtSel.value } });
      draft.hold = data;
      draft.idempotencyKey = crypto.randomUUID();
    } catch (err) {
      draft.hold = null;
      confirmEl.innerHTML = '';
      slotMsg.innerHTML = `<div class="err" role="alert" data-testid="slot-error">${esc(err.body?.message || err.message)}. Please pick another time.</div>`;
      slotPicker?.reload();
      return;
    }
    if (!alive()) return;
    const exp = new Date(draft.hold.expiresAt).getTime();
    confirmEl.innerHTML = `<div class="hold" data-testid="hold-status">Holding <strong>${esc(fmtWhen(draft.hold.startsAt))}</strong> for ${esc(
      prSel.selectedOptions[0].textContent,
    )} — <span id="cd"></span> left to confirm</div>
      <label for="reason">Reason for visit</label><textarea id="reason" rows="2" maxlength="200"></textarea>
      <fieldset style="border:0;padding:0;margin:12px 0 0"><legend style="font-weight:600;font-size:13px">Appointment reminders</legend>
      <div class="radios"><label><input type="radio" name="reminder" value="sms" checked> Text message (SMS)</label><label><input type="radio" name="reminder" value="email" ${p.email ? '' : 'disabled'}> Email</label></div></fieldset>
      <div id="bookMsg"></div><div class="actions"><button class="primary" id="bookBtn" type="button">Confirm booking</button></div>`;
    const cd = document.getElementById('cd');
    const tick = () => {
      const left = Math.max(0, exp - Date.now());
      cd.textContent = `${Math.floor(left / 60000)}:${pad(Math.floor((left % 60000) / 1000))}`;
      if (!left) clearInterval(countdown);
    };
    tick();
    countdown = setInterval(tick, 1000);
    document.getElementById('bookBtn').onclick = submitBooking;
  }

  async function submitBooking() {
    const btn = document.getElementById('bookBtn');
    const msg = document.getElementById('bookMsg');
    const reason = document.getElementById('reason').value.trim();
    if (!reason) {
      msg.innerHTML = '<div class="err" role="alert">Reason for visit is required</div>';
      return;
    }
    btn.disabled = true;
    msg.innerHTML = '';
    try {
      const { data, res } = await api('POST', '/api/v1/appointments', {
        headers: { 'Idempotency-Key': draft.idempotencyKey },
        body: {
          patientId: p.id,
          practitionerId: prSel.value,
          visitTypeId: vtSel.value,
          holdToken: draft.hold.holdToken,
          reason,
          reminderChannel: document.querySelector('input[name=reminder]:checked').value,
        },
      });
      clearInterval(countdown);
      const etag = res.headers.get('ETag');
      if (etag) store.etags.set(data.id, etag);
      navigate(`/appointments/${data.id}`);
    } catch (err) {
      btn.disabled = false;
      msg.innerHTML = `<div class="err" role="alert">${esc(err.body?.message || err.message)}</div>`;
    }
  }
}

function appointmentCard(a) {
  const amount =
    a.status === 'cancelled'
      ? '—'
      : a.amountDue
        ? `${money(a.amountDue.amountCents)}${a.amountDue.basis === 'self_pay' ? ' (self-pay)' : ' copay'}`
        : a.status === 'pending_eligibility'
          ? 'Calculating…'
          : 'To be determined';
  return `<div class="card"><h1>Appointment <span class="muted" data-testid="confirmation-code">${esc(a.confirmationCode)}</span></h1>
    <p><span class="badge ${a.status}" data-testid="appointment-status">${a.status === 'pending_eligibility' ? '<span class="spinner"></span>' : ''}${STATUS_LABEL[a.status]}</span>
    ${a.rescheduleCount ? '<span class="badge" style="background:#eef" data-testid="rescheduled-badge">Rescheduled</span>' : ''}</p>
    <dl class="kv"><dt>Patient</dt><dd><a href="/patients/${esc(a.patient.id)}" data-link>${esc(a.patient.name)}</a> · ${esc(a.patient.mrn)}</dd>
    <dt>When</dt><dd data-testid="appointment-time">${esc(fmtWhen(a.startsAt))} – ${esc(fmtTime(a.endsAt))}</dd>
    <dt>Practitioner</dt><dd>${esc(a.practitioner.name)} (${esc(a.practitioner.specialty)})</dd>
    <dt>Visit</dt><dd>${esc(a.visitType.name)}</dd><dt>Reason</dt><dd>${esc(a.reason)}</dd>
    <dt>Coverage</dt><dd>${a.coverage.type === 'insurance' ? `${esc(a.coverage.planName)} — ${a.coverage.eligibility === 'eligible' ? 'eligibility verified' : a.coverage.eligibility === 'pending' ? 'checking eligibility' : 'could not verify eligibility'}` : 'Self-pay'}</dd>
    <dt>Due at visit</dt><dd data-testid="amount-due">${amount}</dd>
    ${a.cancellation ? `<dt>Cancellation fee</dt><dd data-testid="cancellation-fee">${a.cancellation.feeCents ? money(a.cancellation.feeCents) : 'Waived'}</dd>` : ''}
    </dl>${a.status === 'insurance_review' ? '<p class="err">Eligibility could not be verified. Billing will contact the patient before the visit.</p>' : ''}
    <div id="changeResult"></div>
    ${a.status === 'confirmed' || a.status === 'insurance_review' ? '<div class="actions" id="acts"><button class="secondary" id="reschedBtn" type="button">Reschedule</button><button class="danger" id="cancelBtn" type="button">Cancel appointment</button></div>' : ''}
    <div id="panel"></div></div>`;
}

async function viewAppointment({ params: [id], alive }) {
  let a;
  // poll while the payer eligibility check is running
  for (let attempt = 0; ; attempt++) {
    const { data, res } = await api('GET', `/api/v1/appointments/${encodeURIComponent(id)}`);
    if (!alive()) return;
    a = data;
    store.etags.set(a.id, res.headers.get('ETag'));
    paint();
    if (a.status !== 'pending_eligibility' || attempt >= 30) break;
    const ra = Number(res.headers.get('Retry-After'));
    await sleep((Number.isFinite(ra) && ra > 0 ? ra : 1) * 1000);
    if (!alive()) return;
  }

  function paint(banner = '') {
    $app.innerHTML = layout(appointmentCard(a));
    if (banner) document.getElementById('changeResult').innerHTML = banner;
    const r = document.getElementById('reschedBtn');
    const c = document.getElementById('cancelBtn');
    if (r) r.onclick = openReschedule;
    if (c) c.onclick = openCancel;
  }

  function openReschedule() {
    const panel = document.getElementById('panel');
    panel.innerHTML = `<h2 style="margin-top:18px">Pick a new time</h2><div id="rpicker"></div>
      <label for="changeReason">Reason for change</label><select id="changeReason"><option value="">Select…</option>${RESCHEDULE_REASONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
      <div id="rmsg"></div><div class="actions"><button class="primary" id="rconfirm" type="button" disabled>Confirm new time</button></div>`;
    let picked = null;
    const btn = document.getElementById('rconfirm');
    const sync = () => (btn.disabled = !(picked && document.getElementById('changeReason').value));
    document.getElementById('changeReason').onchange = sync;
    const sp = mountSlotPicker(document.getElementById('rpicker'), {
      practitionerId: a.practitioner.id,
      visitTypeId: a.visitType.id,
      ignoreAppointment: a.id,
      alive,
      onPick: (slot) => {
        picked = slot;
        sync();
      },
    });
    btn.onclick = async () => {
      const rmsg = document.getElementById('rmsg');
      rmsg.innerHTML = '';
      btn.disabled = true;
      try {
        const { data, res } = await api('PATCH', `/api/v1/appointments/${encodeURIComponent(a.id)}`, {
          headers: { 'If-Match': store.etags.get(a.id) },
          body: { slotId: picked.slotId, changeReason: document.getElementById('changeReason').value },
        });
        a = data;
        store.etags.set(a.id, res.headers.get('ETag'));
        paint(`<div class="notice" data-testid="change-result">Appointment moved to ${esc(fmtWhen(a.startsAt))}</div>`);
      } catch (err) {
        if (err.status === 412) {
          const { data, res } = await api('GET', `/api/v1/appointments/${encodeURIComponent(a.id)}`);
          a = data;
          store.etags.set(a.id, res.headers.get('ETag'));
        }
        picked = null;
        rmsg.innerHTML = `<div class="err" role="alert" data-testid="change-error">${esc(err.body?.message || err.message)}. Pick another time.</div>`;
        sp.reload();
        sync();
      }
    };
  }

  function openCancel() {
    const panel = document.getElementById('panel');
    panel.innerHTML = `<h2 style="margin-top:18px">Cancel appointment</h2>
      <label for="cancelReason">Cancellation reason</label><select id="cancelReason"><option value="">Select…</option>${CANCEL_REASONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
      <p class="muted">A late-cancellation fee applies unless the cancellation is due to illness or initiated by the clinic.</p>
      <div id="cmsg"></div><div class="actions"><button class="danger" id="cconfirm" type="button">Confirm cancellation</button></div>`;
    document.getElementById('cconfirm').onclick = async () => {
      const reasonCode = document.getElementById('cancelReason').value;
      const cmsg = document.getElementById('cmsg');
      if (!reasonCode) return (cmsg.innerHTML = '<div class="err" role="alert">Choose a reason</div>');
      try {
        const { data, res } = await api('POST', `/api/v1/appointments/${encodeURIComponent(a.id)}/cancel`, {
          headers: { 'If-Match': store.etags.get(a.id) },
          body: { reasonCode },
        });
        a = data;
        store.etags.set(a.id, res.headers.get('ETag'));
        paint(`<div class="notice" data-testid="change-result">Appointment cancelled. ${a.cancellation.feeCents ? `Late-cancellation fee of ${money(a.cancellation.feeCents)} applied.` : 'No fee charged.'}</div>`);
      } catch (err) {
        cmsg.innerHTML = `<div class="err" role="alert">${esc(err.body?.message || err.message)}</div>`;
      }
    };
  }
}

// ------------------------------------------------------------------ boot
(async function boot() {
  try {
    const { data } = await api('GET', '/api/v1/session');
    store.user = data.user;
    store.csrf = data.csrfToken;
  } catch {
    store.user = null;
    if (location.pathname !== '/login' && location.pathname !== '/') sessionStorage.setItem('hc.returnTo', location.pathname);
  }
  render();
})();
