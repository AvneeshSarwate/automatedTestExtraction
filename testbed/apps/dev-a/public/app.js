/* Harborline Broker Portal — SPA client (no build step) */
(function () {
  'use strict';

  const BUILD = document.querySelector('meta[name="app-build"]').content;
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');
  const $who = document.getElementById('whoami');

  const state = {
    config: null,
    user: null,
    me: null,
    membership: null,
    quote: null,
    quoteEtag: null,
    bindResult: null,
    timers: [],
  };

  // ------------------------------------------------------------ helpers
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const round2 = (x) => Math.round(x * 100) / 100;
  const pad = (n) => String(n).padStart(2, '0');
  const isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (sel, root = document) => root.querySelector(sel);

  function getCookie(name) {
    const hit = document.cookie.split('; ').find((c) => c.startsWith(name + '='));
    return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
  }

  function deviceId() {
    let id = localStorage.getItem('qb.deviceId');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('qb.deviceId', id);
    }
    return id;
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2500);
  }

  function track(event, props = {}) {
    try {
      const payload = JSON.stringify({
        deviceId: deviceId(),
        event,
        route: location.hash.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, ':id'),
        build: BUILD,
        ts: Date.now(),
        ...props,
      });
      navigator.sendBeacon('/api/telemetry', new Blob([payload], { type: 'application/json' }));
    } catch (_) {
      /* telemetry is best-effort */
    }
  }

  class ApiError extends Error {
    constructor(status, body) {
      super((body && body.error && body.error.message) || 'Request failed (' + status + ')');
      this.status = status;
      this.body = body;
      this.code = body && body.error && body.error.code;
    }
  }

  async function api(method, path, opts = {}) {
    const headers = {
      Accept: 'application/json',
      'X-Request-ID': crypto.randomUUID(),
      'X-Client-Version': BUILD,
    };
    const agency = localStorage.getItem('qb.agencyCode');
    if (agency && !opts.noAgency) headers['X-Agency-Code'] = agency;
    if (method !== 'GET') {
      const xsrf = getCookie('XSRF-TOKEN');
      if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;
    }
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;
    if (opts.ifMatch) headers['If-Match'] = opts.ifMatch;
    const res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
    const ct = res.headers.get('content-type') || '';
    const data = res.status === 204 ? null : ct.includes('application/json') ? await res.json() : await res.text();
    if (res.status === 401 && !path.startsWith('/api/auth/')) {
      state.user = null;
      go('#/login');
    }
    if (!res.ok) throw new ApiError(res.status, data);
    return { data, headers: res.headers, status: res.status };
  }

  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function setChrome() {
    $nav.hidden = !(state.user && state.membership);
    $who.textContent = state.user
      ? `${state.user.displayName}${state.membership ? ' · ' + state.membership.agencyName + ' (' + state.membership.agencyCode + ')' : ''}`
      : '';
  }

  function selectAgency(code) {
    const m = state.me.memberships.find((x) => x.agencyCode === code);
    state.membership = m;
    localStorage.setItem('qb.agencyCode', m.agencyCode);
    setChrome();
  }

  // ------------------------------------------------------------ views
  function viewLogin() {
    $app.innerHTML = `
      <section class="card" style="max-width:420px;margin:40px auto">
        <h1>Sign in</h1>
        <form id="login" novalidate>
          <label for="username">Username</label>
          <input id="username" name="username" autocomplete="username" required>
          <label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="current-password" required>
          <div id="login-error" class="error" role="alert"></div>
          <button type="submit">Sign in</button>
        </form>
      </section>`;
    $('#login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.submitter || $('#login button');
      btn.disabled = true;
      $('#login-error').textContent = '';
      try {
        const { data } = await api('POST', '/api/auth/login', {
          body: { username: $('#username').value.trim(), password: $('#password').value },
          noAgency: true,
        });
        state.user = data.user;
        await loadMe();
        track('login', { multiAgency: data.requiresAgencySelection });
        if (state.me.memberships.length > 1) {
          localStorage.removeItem('qb.agencyCode');
          go('#/agency');
        } else {
          selectAgency(state.me.memberships[0].agencyCode);
          go('#/dashboard');
        }
      } catch (err) {
        $('#login-error').textContent = err.message;
        btn.disabled = false;
      }
    });
  }

  async function loadMe() {
    const { data } = await api('GET', '/api/me', { noAgency: true });
    state.me = data;
    const saved = localStorage.getItem('qb.agencyCode');
    state.membership = data.memberships.find((m) => m.agencyCode === saved) || null;
    setChrome();
  }

  function viewAgency() {
    $app.innerHTML = `
      <section class="card">
        <h1>Choose agency</h1>
        <p class="muted">You are appointed with more than one agency. Choose the agency you are working for in this session.</p>
        <div id="agencies">
          ${state.me.memberships
            .map((m) => `<div><button type="button" class="secondary" data-code="${esc(m.agencyCode)}">${esc(m.agencyName)} (${esc(m.agencyCode)})</button>
               <span class="muted">Producer ${esc(m.producerCode)} · ${m.licensedStates.join(', ')}</span></div>`)
            .join('')}
        </div>
      </section>`;
    $app.querySelectorAll('[data-code]').forEach((b) =>
      b.addEventListener('click', () => {
        selectAgency(b.dataset.code);
        track('agency_selected');
        go('#/dashboard');
      }),
    );
  }

  async function viewDashboard() {
    $app.innerHTML = `<section class="card"><h1>Dashboard</h1><div id="dash" class="muted">Loading…</div></section>`;
    const here = location.hash;
    const { data } = await api('GET', '/api/dashboard');
    if (location.hash !== here) return;
    $('#dash').innerHTML = `
      <dl>
        <dt>Open quotes</dt><dd>${data.openQuotes}</dd>
        <dt>Referred to underwriting</dt><dd>${data.referrals}</dd>
        <dt>Active policies</dt><dd>${data.activePolicies}</dd>
      </dl>
      <p><a href="#/quotes/new">Start a new quote</a> · <a href="#/policies">Find a policy</a></p>`;
  }

  // ---------- new quote
  const EFFECTIVE_OPTIONS = [
    ['TODAY', 'Today'],
    ['FIRST_OF_NEXT_MONTH', 'First of next month'],
    ['IN_30_DAYS', '30 days from today'],
  ];
  function effectiveDateFor(opt) {
    const now = new Date();
    if (opt === 'TODAY') return isoLocal(now);
    if (opt === 'FIRST_OF_NEXT_MONTH') return isoLocal(new Date(now.getFullYear(), now.getMonth() + 1, 1));
    if (opt === 'IN_30_DAYS') return isoLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30));
    return null;
  }
  const parseAmount = (s) => {
    const clean = String(s || '').replace(/[$,\s]/g, '');
    return /^\d+$/.test(clean) ? Number(clean) : NaN;
  };

  function viewNewQuote() {
    const m = state.membership;
    if (!sessionStorage.getItem('qb.submission.idem')) sessionStorage.setItem('qb.submission.idem', crypto.randomUUID());
    let zipInfo = null;
    $app.innerHTML = `
      <section class="card">
        <h1>New submission</h1>
        <form id="sub" novalidate>
          <div class="row">
            <div>
              <label for="state">Risk state</label>
              <select id="state"><option value="">Select state…</option>${m.licensedStates.map((s) => `<option value="${s}">${s}</option>`).join('')}</select>
            </div>
            <div>
              <label for="product">Product</label>
              <select id="product" disabled><option value="">Select product…</option></select>
            </div>
          </div>
          <label for="classCode">Class of business</label>
          <select id="classCode" disabled><option value="">Select class…</option></select>
          <label for="insuredName">Insured legal name</label>
          <input id="insuredName" autocomplete="off">
          <div class="row">
            <div>
              <label for="zip">Location ZIP</label>
              <input id="zip" inputmode="numeric" maxlength="5" autocomplete="off">
              <div id="zip-info" data-testid="zip-info" data-status="empty" class="muted"></div>
            </div>
            <div>
              <label for="yearsInBusiness">Years in business</label>
              <input id="yearsInBusiness" inputmode="numeric">
            </div>
          </div>
          <div class="row">
            <div>
              <label for="annualRevenue">Annual revenue</label>
              <input id="annualRevenue" inputmode="numeric" placeholder="$">
            </div>
            <div>
              <label for="priorClaims">Prior claims (5 years)</label>
              <input id="priorClaims" inputmode="numeric">
            </div>
          </div>
          <div id="bop-fields" hidden>
            <label for="buildingLimit">Building limit</label>
            <input id="buildingLimit" inputmode="numeric" placeholder="$">
          </div>
          <fieldset style="border:0;padding:0;margin-top:12px">
            <legend style="font-weight:600">Effective date</legend>
            ${EFFECTIVE_OPTIONS.map(([v, l]) => `<label class="radio"><input type="radio" name="effective" value="${v}" id="eff-${v}"> ${l} <span class="muted">(${effectiveDateFor(v)})</span></label>`).join('')}
          </fieldset>
          <div id="sub-error" class="error" role="alert"></div>
          <button type="submit" id="get-quote">Get quote</button>
          <div id="rating" data-testid="rating-progress"></div>
        </form>
      </section>`;

    const $state = $('#state');
    const $product = $('#product');
    const $class = $('#classCode');
    const $zip = $('#zip');
    const $zipInfo = $('#zip-info');

    $state.addEventListener('change', async () => {
      $product.disabled = true;
      $class.disabled = true;
      $product.innerHTML = '<option value="">Select product…</option>';
      $class.innerHTML = '<option value="">Select class…</option>';
      if (!$state.value) return;
      const { data } = await api('GET', '/api/products?' + new URLSearchParams({ state: $state.value }));
      $product.innerHTML = '<option value="">Select product…</option>' + data.products.map((p) => `<option value="${p.code}" data-rating-version="${p.ratingVersion}">${esc(p.name)}</option>`).join('');
      $product.disabled = false;
      checkZipState();
    });
    $product.addEventListener('change', async () => {
      $('#bop-fields').hidden = $product.value !== 'BOP';
      $class.disabled = true;
      $class.innerHTML = '<option value="">Select class…</option>';
      if (!$product.value) return;
      const { data } = await api('GET', `/api/products/${encodeURIComponent($product.value)}/classes?` + new URLSearchParams({ state: $state.value }));
      $class.innerHTML = '<option value="">Select class…</option>' + data.classes.map((c) => `<option value="${c.classCode}">${c.classCode} — ${esc(c.description)}</option>`).join('');
      $class.disabled = false;
    });
    function checkZipState() {
      if (zipInfo && $state.value && zipInfo.state !== $state.value) {
        $zipInfo.className = 'error';
        $zipInfo.dataset.status = 'mismatch';
        $zipInfo.textContent = `ZIP ${zipInfo.zip} is in ${zipInfo.state}, not ${$state.value}.`;
        return false;
      }
      if (zipInfo) {
        $zipInfo.className = 'muted';
        $zipInfo.dataset.status = 'ok';
        $zipInfo.textContent = `${zipInfo.city}, ${zipInfo.county} County · territory ${zipInfo.territoryCode}`;
      }
      return true;
    }
    let zipSeq = 0;
    $zip.addEventListener('input', async () => {
      const z = $zip.value.trim();
      zipInfo = null;
      if (!/^\d{5}$/.test(z)) {
        $zipInfo.dataset.status = 'empty';
        $zipInfo.textContent = '';
        return;
      }
      const my = ++zipSeq;
      $zipInfo.dataset.status = 'loading';
      $zipInfo.textContent = 'Looking up ZIP…';
      try {
        const { data } = await api('GET', `/api/geo/zip/${z}`);
        if (my !== zipSeq) return;
        zipInfo = data;
        checkZipState();
      } catch (err) {
        if (my !== zipSeq) return;
        $zipInfo.className = 'error';
        $zipInfo.dataset.status = 'error';
        $zipInfo.textContent = err.message;
      }
    });

    $('#sub').addEventListener('submit', async (e) => {
      e.preventDefault();
      const $err = $('#sub-error');
      $err.textContent = '';
      const effOpt = ($('input[name=effective]:checked') || {}).value;
      const revenue = parseAmount($('#annualRevenue').value);
      const building = parseAmount($('#buildingLimit').value);
      const years = parseAmount($('#yearsInBusiness').value);
      const claims = parseAmount($('#priorClaims').value);
      const problems = [];
      if (!$state.value) problems.push('risk state');
      if (!$product.value) problems.push('product');
      if (!$class.value) problems.push('class of business');
      if ($('#insuredName').value.trim().length < 2) problems.push('insured name');
      if (!zipInfo || !checkZipState()) problems.push('location ZIP');
      if (Number.isNaN(revenue)) problems.push('annual revenue');
      if (Number.isNaN(years)) problems.push('years in business');
      if (Number.isNaN(claims)) problems.push('prior claims');
      if ($product.value === 'BOP' && Number.isNaN(building)) problems.push('building limit');
      if (!effOpt) problems.push('effective date');
      if (problems.length) {
        $err.textContent = 'Please complete: ' + problems.join(', ') + '.';
        return;
      }
      const body = {
        product: $product.value,
        classCode: $class.value,
        producerCode: state.membership.producerCode,
        insured: {
          name: $('#insuredName').value.trim().replace(/\s+/g, ' '),
          state: $state.value,
          yearsInBusiness: years,
        },
        location: { zip: zipInfo.zip, city: zipInfo.city, county: zipInfo.county, territoryCode: zipInfo.territoryCode },
        exposures: { annualRevenue: revenue, buildingLimit: $product.value === 'BOP' ? building : null },
        priorClaims: claims,
        effectiveDate: effectiveDateFor(effOpt),
      };
      const btn = $('#get-quote');
      btn.disabled = true;
      const $rating = $('#rating');
      try {
        const { data: sub } = await api('POST', '/api/submissions', { body, idempotencyKey: sessionStorage.getItem('qb.submission.idem') });
        sessionStorage.removeItem('qb.submission.idem');
        sessionStorage.setItem('qb.lastSubmissionId', sub.submissionId);
        track('submission_created', { product: body.product });
        $rating.innerHTML = `<p><span class="spinner"></span> Submission ${esc(sub.submissionId)} created. Rating in progress…</p>`;
        const { data: job } = await api('POST', `/api/submissions/${sub.submissionId}/rate`);
        const quoteId = await pollRating(job, $rating);
        go('#/quotes/' + quoteId);
      } catch (err) {
        btn.disabled = false;
        const fields = err.body && err.body.error && err.body.error.fields;
        $err.textContent = err.message + (fields ? ' ' + Object.values(fields).join(' ') : '');
        $rating.textContent = '';
      }
    });
  }

  async function pollRating(job, $rating) {
    const started = Date.now();
    let wait = job.pollAfterMs || 500;
    for (;;) {
      await sleep(wait);
      const { data } = await api('GET', `/api/rating-jobs/${job.jobId}`);
      if (data.status === 'COMPLETE') return data.quoteId;
      if (data.status === 'FAILED') throw new Error('Rating failed. Please contact underwriting.');
      $rating.innerHTML = `<p><span class="spinner"></span> Rating ${data.status.toLowerCase()}… ${data.progress}%</p>`;
      wait = data.pollAfterMs || 500;
      if (Date.now() - started > 30000) throw new Error('Rating is taking longer than expected.');
    }
  }

  // ---------- quote
  const STATUS_TEXT = { QUOTED: 'Quoted', REFERRED: 'Referred to underwriting', DECLINED: 'Declined', BOUND: 'Bound' };
  const fmtLimit = (n) => '$' + n / 1000000 + 'M';

  async function loadQuote(id) {
    const { data, headers } = await api('GET', `/api/quotes/${id}`);
    state.quote = data;
    state.quoteEtag = headers.get('ETag');
    return data;
  }

  async function viewQuote(id) {
    $app.innerHTML = `<section class="card"><p class="muted">Loading quote…</p></section>`;
    const here = location.hash;
    const q = state.quote && state.quote.quoteId === id ? state.quote : await loadQuote(id);
    if (location.hash !== here) return;
    renderQuote(q);
  }

  function renderQuote(q, busy = false) {
    const m = state.membership;
    const sel = q.options.find((o) => o.code === q.selectedOption);
    const rate = m.commissionRates[q.product];
    let body = '';
    if (q.status === 'REFERRED') {
      body = `<p>This submission is outside your binding authority and has been referred to an underwriter.</p>
        <dl><dt>Referral number</dt><dd data-testid="referral-number">${esc(q.underwriting.referralNumber)}</dd></dl>
        <ul data-testid="uw-reasons">${q.underwriting.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`;
    } else if (q.status === 'DECLINED') {
      body = `<p data-testid="decline-reason" class="error">${esc(q.underwriting.reasons.join(' '))}</p>`;
    } else if (q.status === 'QUOTED') {
      body = `
        <div class="options">
          ${q.options
            .map(
              (o) => `<div class="option ${o.code === q.selectedOption ? 'selected' : ''}">
                <h3>${esc(o.label)}</h3>
                <div class="muted">${fmtLimit(o.limits.perOccurrence)} per occurrence / ${fmtLimit(o.limits.aggregate)} aggregate</div>
                <div class="muted">${o.endorsements.length ? 'Includes: ' + o.endorsements.map((e) => ({ BLANKET_AI: 'Blanket additional insured', WAIVER: 'Blanket waiver of subrogation' })[e]).join(', ') : 'Core coverage'}</div>
                <div class="price" data-testid="option-premium-${o.code}">${money(o.premium)}</div>
                <button type="button" data-option="${o.code}" ${busy ? 'disabled' : ''}>Select ${esc(o.label)}</button>
              </div>`,
            )
            .join('')}
        </div>
        <label for="deductible">Deductible</label>
        <select id="deductible" ${busy ? 'disabled' : ''}>
          ${[500, 1000, 2500, 5000].map((d) => `<option value="${d}" ${d === q.deductible ? 'selected' : ''}>${money(d).replace('.00', '')}</option>`).join('')}
        </select>
        <div id="quote-summary" data-testid="quote-summary" class="card" style="margin-top:16px" aria-busy="${busy}">
          <h2>Summary</h2>
          ${
            sel
              ? `<dl>
              <dt>Selected option</dt><dd data-testid="selected-option">${esc(sel.label)}</dd>
              <dt>Deductible</dt><dd data-testid="summary-deductible">${money(q.deductible).replace('.00', '')}</dd>
              <dt>Premium</dt><dd data-testid="quote-premium">${money(sel.premium)}</dd>
              <dt>Taxes &amp; surcharges</dt><dd>${money(sel.taxes)}</dd>
              <dt>Policy fee</dt><dd>${money(sel.policyFee)}</dd>
              <dt>Total due</dt><dd data-testid="quote-total">${money(sel.total)}</dd>
              <dt>Your commission (${round2(rate * 100)}%)</dt><dd data-testid="commission">${money(round2(sel.premium * rate))}</dd>
            </dl>`
              : `<p class="muted">Select a coverage option.</p>`
          }
          <div id="quote-error" class="error" role="alert"></div>
          <button type="button" id="to-bind" ${sel && !busy ? '' : 'disabled'}>Continue to bind</button>
        </div>`;
    } else if (q.status === 'BOUND') {
      body = `<p>This quote has been bound.</p>`;
    }
    $app.innerHTML = `
      <section class="card">
        <h1>Quote for ${esc(q.insuredName)}</h1>
        <p><span class="badge ${q.status}" data-testid="quote-status">${STATUS_TEXT[q.status]}</span>
           <span class="muted">${esc(q.product)} · ${esc(q.state)} · class ${esc(q.classCode)} · effective ${esc(q.effectiveDate)} · rating ${esc(q.ratingVersion)} · ref ${esc(q.submissionId)}</span></p>
        ${body}
      </section>`;
    if (q.status !== 'QUOTED') return;
    $app.querySelectorAll('[data-option]').forEach((b) => b.addEventListener('click', () => patchQuote({ selectedOption: b.dataset.option })));
    $('#deductible').addEventListener('change', (e) => patchQuote({ deductible: Number(e.target.value) }));
    $('#to-bind').addEventListener('click', () => go(`#/quotes/${q.quoteId}/bind`));
  }

  async function patchQuote(change) {
    const q = state.quote;
    renderQuote(q, true);
    try {
      const { data, headers } = await api('PATCH', `/api/quotes/${q.quoteId}`, { body: change, ifMatch: state.quoteEtag });
      state.quote = data;
      state.quoteEtag = headers.get('ETag');
      renderQuote(data);
    } catch (err) {
      if (err.status === 412) {
        await loadQuote(q.quoteId);
        toast('Quote was updated elsewhere; refreshed.');
      }
      renderQuote(state.quote);
      $('#quote-error').textContent = err.message;
    }
  }

  // ---------- bind
  function installmentPreview(total, plan) {
    const P = { ANNUAL: [1, 0], QUARTERLY: [4, 5], MONTHLY: [10, 7] }[plan];
    const [n, fee] = P;
    const base = Math.floor((total * 100) / n) / 100;
    return { n, first: round2(total - base * (n - 1)), next: n > 1 ? round2(base + fee) : 0 };
  }

  let payFrame = null;
  function mountCardElement(container) {
    const cfg = state.config.payments;
    const src = `${cfg.origin}/elements/card?` + new URLSearchParams({ key: cfg.publishableKey, origin: location.origin, locale: navigator.language || 'en-US' });
    container.innerHTML = `<iframe class="payframe" title="Secure card payment input frame" src="${esc(src)}"></iframe>`;
    const frame = container.querySelector('iframe');
    const ctl = { frame, ready: false, waiters: [], pending: null };
    ctl.readyPromise = new Promise((r) => ctl.waiters.push(r));
    payFrame = ctl;
    return ctl;
  }
  window.addEventListener('message', (ev) => {
    if (!state.config || ev.origin !== state.config.payments.origin || !payFrame) return;
    const msg = ev.data || {};
    if (msg.type === 'pv:ready') {
      payFrame.ready = true;
      payFrame.waiters.forEach((w) => w());
    } else if (msg.type === 'pv:token' && payFrame.pending) {
      payFrame.pending.resolve(msg.token);
      payFrame.pending = null;
    } else if (msg.type === 'pv:error' && payFrame.pending) {
      payFrame.pending.reject(new Error(msg.error.message));
      payFrame.pending = null;
    }
  });
  async function tokenizeCard() {
    const ctl = payFrame;
    if (!ctl.ready) await ctl.readyPromise;
    return new Promise((resolve, reject) => {
      ctl.pending = { resolve, reject };
      ctl.frame.contentWindow.postMessage({ type: 'pv:tokenize' }, state.config.payments.origin);
      setTimeout(() => {
        if (ctl.pending) {
          ctl.pending = null;
          reject(new Error('Payment form did not respond.'));
        }
      }, 15000);
    });
  }

  async function viewBind(id) {
    const q = state.quote && state.quote.quoteId === id ? state.quote : await loadQuote(id);
    const sel = q.options.find((o) => o.code === q.selectedOption);
    if (q.status !== 'QUOTED' || !sel) return go('#/quotes/' + id);
    payFrame = null;
    $app.innerHTML = `
      <section class="card">
        <h1>Bind ${esc(q.insuredName)}</h1>
        <dl>
          <dt>Coverage</dt><dd>${esc(sel.label)} · deductible ${money(q.deductible).replace('.00', '')}</dd>
          <dt>Policy period</dt><dd>${esc(q.effectiveDate)} to ${esc(q.expirationDate)}</dd>
          <dt>Total premium</dt><dd data-testid="bind-total">${money(sel.total)}</dd>
        </dl>
        <label for="plan">Payment plan</label>
        <select id="plan">
          <option value="ANNUAL">Paid in full</option>
          <option value="QUARTERLY">Quarterly (4 installments)</option>
          <option value="MONTHLY">Monthly (10 installments)</option>
        </select>
        <p id="plan-preview" class="muted" data-testid="plan-preview"></p>
        <fieldset style="border:0;padding:0">
          <legend style="font-weight:600">Billing</legend>
          <label class="radio"><input type="radio" name="billing" value="AGENCY" id="bill-agency"> Agency bill (agency collects premium)</label>
          <label class="radio"><input type="radio" name="billing" value="DIRECT" id="bill-direct"> Direct bill — pay down payment by card</label>
        </fieldset>
        <div id="card-element"></div>
        <label for="signer">Authorized signer name</label>
        <input id="signer" autocomplete="name">
        <label class="check"><input type="checkbox" id="consent"> I confirm the insured has reviewed the application and authorizes binding.</label>
        <div id="bind-error" class="error" role="alert" data-testid="bind-error"></div>
        <button type="button" id="bind">Bind policy</button>
      </section>`;
    const $plan = $('#plan');
    const preview = () => {
      const p = installmentPreview(sel.total, $plan.value);
      $('#plan-preview').textContent = p.n === 1 ? `Due today: ${money(p.first)}` : `Due today: ${money(p.first)}, then ${p.n - 1} × ${money(p.next)} (includes installment fee)`;
    };
    preview();
    $plan.addEventListener('change', preview);
    document.querySelectorAll('input[name=billing]').forEach((r) =>
      r.addEventListener('change', () => {
        const c = $('#card-element');
        if (r.value === 'DIRECT' && r.checked) mountCardElement(c);
        else if (r.checked) {
          c.innerHTML = '';
          payFrame = null;
        }
      }),
    );
    $('#bind').addEventListener('click', async () => {
      const $err = $('#bind-error');
      $err.textContent = '';
      const billing = ($('input[name=billing]:checked') || {}).value;
      if (!billing) return ($err.textContent = 'Choose a billing method.');
      if ($('#signer').value.trim().length < 2) return ($err.textContent = 'Enter the authorized signer name.');
      if (!$('#consent').checked) return ($err.textContent = 'Confirm the insured authorization.');
      const btn = $('#bind');
      btn.disabled = true;
      btn.textContent = 'Binding…';
      const keyName = 'qb.bind.idem.' + q.quoteId;
      try {
        let paymentToken;
        if (billing === 'DIRECT') {
          const tok = await tokenizeCard();
          paymentToken = tok.id;
        }
        if (!sessionStorage.getItem(keyName)) sessionStorage.setItem(keyName, crypto.randomUUID());
        const body = {
          selectedOption: q.selectedOption,
          acceptedTotal: sel.total,
          paymentPlan: $plan.value,
          billing: billing === 'DIRECT' ? { method: 'DIRECT', paymentToken } : { method: 'AGENCY' },
          signature: { name: $('#signer').value.trim(), consent: true, acceptedAt: new Date().toISOString() },
        };
        const { data } = await api('POST', `/api/quotes/${q.quoteId}/bind`, { body, idempotencyKey: sessionStorage.getItem(keyName) });
        sessionStorage.removeItem(keyName);
        state.bindResult = data;
        state.quote = null;
        track('policy_bound', { product: q.product, plan: data.paymentPlan });
        go(`#/policies/${data.policyId}/confirmation`);
      } catch (err) {
        sessionStorage.removeItem(keyName);
        btn.disabled = false;
        btn.textContent = 'Bind policy';
        $err.textContent = err.code === 'card_declined' ? `Payment declined: ${err.message}` : err.message;
        if (err.code === 'card_declined' || err.code === 'token_already_used') mountCardElement($('#card-element'));
      }
    });
  }

  // ---------- confirmation + documents
  async function viewConfirmation(policyId) {
    const b = state.bindResult && state.bindResult.policyId === policyId ? state.bindResult : null;
    if (!b) return go('#/policies/' + policyId);
    const inst = b.installments;
    $app.innerHTML = `
      <section class="card">
        <h1>Policy bound</h1>
        <dl>
          <dt>Policy number</dt><dd data-testid="policy-number">${esc(b.policyNumber)}</dd>
          <dt>Status</dt><dd><span class="badge BOUND" data-testid="policy-status">${STATUS_TEXT[b.status]}</span></dd>
          <dt>Policy period</dt><dd>${esc(b.effectiveDate)} to ${esc(b.expirationDate)}</dd>
          <dt>Total premium</dt><dd data-testid="policy-total">${money(b.totalPremium)}</dd>
          <dt>${b.billingMethod === 'DIRECT' ? 'Charged today' : 'Due today (agency bill)'}</dt><dd data-testid="due-today">${money(inst.dueToday)}</dd>
          <dt>Installments</dt><dd data-testid="installments">${inst.count === 1 ? 'Paid in full' : `${inst.count - 1} × ${money(inst.subsequentAmount)}`}</dd>
          ${b.payment.card ? `<dt>Card</dt><dd>${esc(b.payment.card.brand)} •••• ${esc(b.payment.card.last4)}</dd>` : ''}
        </dl>
      </section>
      <section class="card">
        <h2>Documents</h2>
        <p data-testid="docs-status"><span class="spinner"></span> Generating documents…</p>
        <ul id="docs"></ul>
        <div id="doc-preview" data-testid="doc-preview"></div>
      </section>`;
    pollDocuments(b.documentsUrl);
  }

  async function pollDocuments(url) {
    const route = location.hash;
    for (let i = 0; i < 40; i++) {
      const { data } = await api('GET', url);
      if (location.hash !== route) return;
      if (data.status === 'READY') {
        $('[data-testid=docs-status]').textContent = `Documents ready (${data.documents.length})`;
        $('#docs').innerHTML = data.documents.map((d, i) => `<li>${esc(d.title)} <button type="button" class="secondary" data-doc="${i}">View ${esc(d.title.split(' ')[0].toLowerCase())}</button></li>`).join('');
        $('#docs').querySelectorAll('[data-doc]').forEach((btn) =>
          btn.addEventListener('click', async () => {
            const d = data.documents[Number(btn.dataset.doc)];
            const res = await fetch(d.url, { credentials: 'same-origin' });
            $('#doc-preview').innerHTML = res.ok ? await res.text() : `<p class="error">Could not open document (${res.status}).</p>`;
          }),
        );
        return;
      }
      await sleep(data.retryAfterMs || 1000);
    }
    $('[data-testid=docs-status]').textContent = 'Documents are delayed; check back later.';
  }

  // ---------- policies + certificates
  function viewPolicySearch() {
    $app.innerHTML = `
      <section class="card">
        <h1>Policies</h1>
        <label for="policy-search">Search policies</label>
        <input id="policy-search" type="text" placeholder="Policy number or insured name" autocomplete="off">
        <p class="muted" id="search-hint">Enter at least 3 characters.</p>
        <table><thead><tr><th>Policy</th><th>Insured</th><th>Product</th><th>Term</th></tr></thead><tbody id="results"></tbody></table>
      </section>`;
    const $in = $('#policy-search');
    let t = null;
    let seq = 0;
    $in.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        const qv = $in.value.trim();
        if (qv.length < 3) return;
        const my = ++seq;
        const { data } = await api('GET', '/api/policies?' + new URLSearchParams({ q: qv, status: 'ACTIVE', page: '1', pageSize: '20' }));
        if (my !== seq) return;
        $('#search-hint').textContent = `${data.total} result${data.total === 1 ? '' : 's'}`;
        $('#results').innerHTML = data.items
          .map((p) => `<tr><td><a href="#/policies/${p.policyId}">${esc(p.policyNumber)}</a></td><td>${esc(p.insuredName)}</td><td>${esc(p.product)}</td><td>${esc(p.effectiveDate)} – ${esc(p.expirationDate)}</td></tr>`)
          .join('');
      }, 350);
    });
  }

  const CERT_STATUS = { ISSUED: 'Issued', PENDING_REVIEW: 'Pending underwriter review' };

  async function viewPolicy(policyId) {
    $app.innerHTML = `<section class="card"><p class="muted">Loading policy…</p></section>`;
    const here = location.hash;
    const [{ data: p }, { data: certs }] = await Promise.all([api('GET', `/api/policies/${policyId}`), api('GET', `/api/policies/${policyId}/certificates`)]);
    if (location.hash !== here) return;
    const endorsementText = { BLANKET_AI: 'Blanket additional insured', WAIVER: 'Blanket waiver of subrogation' };
    $app.innerHTML = `
      <section class="card">
        <h1>${esc(p.policyNumber)}</h1>
        <dl>
          <dt>Named insured</dt><dd data-testid="policy-insured">${esc(p.insuredName)}</dd>
          <dt>Product</dt><dd>${esc(p.product)} · ${esc(p.state)}</dd>
          <dt>Policy period</dt><dd>${esc(p.effectiveDate)} to ${esc(p.expirationDate)}</dd>
          <dt>Endorsements</dt><dd>${p.endorsements.length ? p.endorsements.map((e) => endorsementText[e]).join(', ') : 'None'}</dd>
        </dl>
      </section>
      <section class="card">
        <h2>Issue certificate of insurance</h2>
        <form id="coi" novalidate>
          <label for="holderName">Certificate holder name</label>
          <input id="holderName" autocomplete="off">
          <label for="holderAddress">Holder street address</label>
          <input id="holderAddress" autocomplete="off">
          <div class="row">
            <div><label for="holderZip">Holder ZIP</label><input id="holderZip" inputmode="numeric" maxlength="5"></div>
            <div><label for="holderEmail">Holder email (optional)</label><input id="holderEmail" type="email"></div>
          </div>
          <label class="check"><input type="checkbox" id="ai"> Add holder as additional insured</label>
          ${p.product === 'GL' ? `<label class="check"><input type="checkbox" id="wos"> Waiver of subrogation in favor of holder</label>` : ''}
          <label for="ops">Description of operations</label>
          <textarea id="ops" rows="2">Operations of the named insured.</textarea>
          <div id="coi-error" class="error" role="alert"></div>
          <button type="submit" id="issue">Issue certificate</button>
        </form>
        <div id="coi-result"></div>
      </section>
      <section class="card">
        <h2>Certificates</h2>
        <table><thead><tr><th>Number</th><th>Holder</th><th>Status</th><th>Valid through</th></tr></thead><tbody id="cert-list"></tbody></table>
      </section>`;
    const renderCerts = (items) =>
      ($('#cert-list').innerHTML = items.length
        ? items.map((c) => `<tr><td>${esc(c.certificateNumber)}</td><td>${esc(c.holderName)}</td><td>${CERT_STATUS[c.status]}</td><td>${esc(c.validThrough)}</td></tr>`).join('')
        : `<tr><td colspan="4" class="muted">No certificates issued.</td></tr>`);
    renderCerts(certs.items);
    let idemKey = null;
    let lastBody = null;
    $('#coi').addEventListener('submit', async (e) => {
      e.preventDefault();
      const $err = $('#coi-error');
      $err.textContent = '';
      const email = $('#holderEmail').value.trim();
      const body = {
        holder: {
          name: $('#holderName').value.trim(),
          address: $('#holderAddress').value.trim(),
          zip: $('#holderZip').value.trim(),
          ...(email ? { email } : {}),
        },
        additionalInsured: $('#ai').checked,
        waiverOfSubrogation: $('#wos') ? $('#wos').checked : false,
        operationsDescription: $('#ops').value.trim(),
      };
      const sig = JSON.stringify(body);
      if (sig !== lastBody) {
        idemKey = crypto.randomUUID();
        lastBody = sig;
      }
      $('#issue').disabled = true;
      try {
        const { data: c } = await api('POST', `/api/policies/${policyId}/certificates`, { body, idempotencyKey: idemKey });
        track('certificate_issued', { status: c.status });
        $('#coi-result').innerHTML = `
          <div class="card">
            <dl>
              <dt>Certificate number</dt><dd data-testid="cert-number">${esc(c.certificateNumber)}</dd>
              <dt>Status</dt><dd><span class="badge ${c.status}" data-testid="cert-status">${CERT_STATUS[c.status]}</span></dd>
              <dt>Valid through</dt><dd data-testid="cert-valid-through">${esc(c.validThrough)}</dd>
              ${c.reviewReasons.length ? `<dt>Review notes</dt><dd>${c.reviewReasons.map(esc).join(' ')}</dd>` : ''}
            </dl>
          </div>`;
        const { data: list } = await api('GET', `/api/policies/${policyId}/certificates`);
        renderCerts(list.items);
        $('#coi-result').dataset.loaded = 'true';
      } catch (err) {
        const fields = err.body && err.body.error && err.body.error.fields;
        $err.textContent = err.message + (fields ? ' ' + Object.values(fields).join(' ') : '');
      } finally {
        $('#issue').disabled = false;
      }
    });
  }

  // ------------------------------------------------------------ router
  const ROUTES = [
    [/^#\/login$/, viewLogin, false],
    [/^#\/agency$/, viewAgency, 'user'],
    [/^#\/dashboard$/, viewDashboard, 'agency'],
    [/^#\/quotes\/new$/, viewNewQuote, 'agency'],
    [/^#\/quotes\/([0-9a-f-]{36})$/, viewQuote, 'agency'],
    [/^#\/quotes\/([0-9a-f-]{36})\/bind$/, viewBind, 'agency'],
    [/^#\/policies$/, viewPolicySearch, 'agency'],
    [/^#\/policies\/([0-9a-f-]{36})\/confirmation$/, viewConfirmation, 'agency'],
    [/^#\/policies\/([0-9a-f-]{36})$/, viewPolicy, 'agency'],
  ];

  async function render() {
    clearTimers();
    const hash = location.hash || '#/dashboard';
    for (const [re, view, need] of ROUTES) {
      const m = re.exec(hash);
      if (!m) continue;
      if (need && !state.user) return go('#/login');
      if (need === 'agency' && !state.membership) return go('#/agency');
      track('page_view');
      try {
        await view(...m.slice(1));
      } catch (err) {
        if (err.status !== 401) $app.innerHTML = `<section class="card"><p class="error">${esc(err.message)}</p></section>`;
      }
      return;
    }
    go(state.user ? '#/dashboard' : '#/login');
  }

  async function boot() {
    deviceId();
    const [{ data: config }, { data: session }] = await Promise.all([api('GET', '/api/config', { noAgency: true }), api('GET', '/api/session', { noAgency: true })]);
    state.config = config;
    if (config.build !== BUILD) console.warn('Portal build mismatch; a reload may be required.');
    if (session.authenticated) {
      state.user = session.user;
      await loadMe();
    }
    window.addEventListener('hashchange', render);
    render();
  }

  boot().catch((e) => {
    $app.innerHTML = `<section class="card"><p class="error">Portal failed to load: ${esc(e.message)}</p></section>`;
  });
})();
