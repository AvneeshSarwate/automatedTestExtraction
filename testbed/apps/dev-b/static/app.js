/* Northgate Business Online - progressive enhancement (v3.14.2) */
(function () {
  'use strict';
  var body = document.body;
  var pageId = body.getAttribute('data-page');
  var csrfMeta = document.querySelector('meta[name="csrf-token"]');

  function getCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) {
      return null;
    }
  }
  function xhrHeaders(extra) {
    var h = { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' };
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }
  function formatAmount(v) {
    var s = String(v || '').replace(/[£,\s]/g, '');
    if (!/^\d+(\.\d{0,2})?$/.test(s)) return v;
    var n = Number(s);
    return n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // ---- cookie consent
  var banner = document.getElementById('consent-banner');
  if (banner) {
    banner.addEventListener('click', function (e) {
      var level = e.target && e.target.getAttribute('data-consent');
      if (!level) return;
      document.cookie = 'ng_consent=' + encodeURIComponent('v2|' + level + '|' + Date.now()) + '; path=/; max-age=31536000; SameSite=Lax';
      banner.parentNode.removeChild(banner);
      analytics();
    });
  }

  // ---- third-party analytics (only with consent)
  function analytics() {
    var c = getCookie('ng_consent');
    if (!c || c.indexOf('|all|') < 0) return;
    var vid = store('ng_vid');
    if (!vid) {
      vid = 'v1.' + Math.floor(Math.random() * 1e10) + '.' + Math.floor(Date.now() / 1000);
      store('ng_vid', vid);
    }
    var payload = JSON.stringify({ vid: vid, page: pageId, path: location.pathname, ref: document.referrer ? 'internal' : '', ts: Date.now() });
    var endpoint = body.getAttribute('data-analytics');
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(endpoint, payload);
    } catch (e) {}
  }
  analytics();

  // ---- login: device binding
  if (pageId === 'login') {
    var lf = document.getElementById('login-form');
    lf.addEventListener('submit', function () {
      var id = store('ng.deviceId');
      if (!id) {
        id = crypto.randomUUID();
        store('ng.deviceId', id);
      }
      document.getElementById('deviceId').value = id;
    });
  }

  // ---- new payee: sort code lookup
  if (pageId === 'payee-new') {
    var sc = document.getElementById('sortCode');
    var out = document.getElementById('bank-name');
    var last = '';
    var lookup = function () {
      var digits = sc.value.replace(/\D/g, '');
      if (digits.length !== 6) {
        out.textContent = '';
        last = '';
        return;
      }
      if (digits === last) return;
      last = digits;
      fetch('/api/sortcodes/' + digits, { headers: xhrHeaders(), credentials: 'same-origin' })
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (d) {
          out.textContent = d ? d.bank + ', ' + d.branch : 'We do not recognise this sort code';
          out.className = d ? 'hint ok' : 'hint warn';
        })
        .catch(function () {});
    };
    sc.addEventListener('input', lookup);
    sc.addEventListener('blur', function () {
      var d = sc.value.replace(/\D/g, '');
      if (d.length === 6) sc.value = d.slice(0, 2) + '-' + d.slice(2, 4) + '-' + d.slice(4);
    });
  }

  // ---- payment form
  if (pageId === 'payment-new') {
    var form = document.getElementById('payment-form');
    var from = document.getElementById('fromAccount');
    var payee = document.getElementById('payee');
    var amount = document.getElementById('amount');
    var ref = document.getElementById('reference');
    var date = document.getElementById('executionDate');
    var quote = document.getElementById('quote');
    var showAvail = function () {
      var o = from.options[from.selectedIndex];
      var b = o && o.getAttribute('data-balance');
      document.getElementById('available').textContent = b ? 'Available: £' + (Number(b) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 }) : '';
    };
    var showPayee = function () {
      var o = payee.options[payee.selectedIndex];
      document.getElementById('payee-detail').textContent = (o && o.getAttribute('data-mask')) || '';
    };
    var requestQuote = function () {
      if (!payee.value || !/\d/.test(amount.value)) return;
      fetch('/api/payments/quote', {
        method: 'POST',
        credentials: 'same-origin',
        headers: xhrHeaders({ 'Content-Type': 'application/json', 'X-CSRF-Token': csrfMeta.content }),
        body: JSON.stringify({ fromAccount: from.value, payee: payee.value, amount: amount.value.replace(/[£\s]/g, ''), executionDate: date.value }),
      })
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (q) {
          if (!q) return;
          quote.textContent = q.feeLabel + '. ' + q.arrival + '.' + (q.requiresAuthorisation ? ' This payment will need to be authorised by a second user.' : '');
        })
        .catch(function () {});
    };
    from.addEventListener('change', function () {
      showAvail();
      requestQuote();
    });
    payee.addEventListener('change', function () {
      showPayee();
      requestQuote();
    });
    amount.addEventListener('blur', function () {
      amount.value = formatAmount(amount.value);
      requestQuote();
    });
    date.addEventListener('change', requestQuote);
    form.addEventListener('submit', function () {
      amount.value = formatAmount(amount.value);
      ref.value = ref.value.trim().toUpperCase();
    });
    showAvail();
    showPayee();
  }

  // ---- prevent double submission of confirmation forms
  ['confirm-form', 'decision-form'].forEach(function (id) {
    var f = document.getElementById(id);
    if (!f) return;
    f.addEventListener('submit', function () {
      setTimeout(function () {
        Array.prototype.forEach.call(f.querySelectorAll('button'), function (b) {
          b.disabled = true;
        });
      }, 0);
    });
  });

  // ---- approval: reveal rejection reason
  if (pageId === 'approval-review') {
    var grp = document.getElementById('reason-group');
    document.querySelectorAll('input[name="decision"]').forEach(function (r) {
      r.addEventListener('change', function () {
        grp.className = r.value === 'reject' && r.checked ? '' : 'js-hidden';
      });
    });
  }

  // ---- payment status polling
  if (pageId === 'payment-detail') {
    var panel = document.querySelector('.status-panel');
    if (panel && panel.getAttribute('data-poll') === '1') {
      var id = panel.getAttribute('data-payment-id');
      var el = document.getElementById('payment-status');
      var tries = 0;
      var poll = function () {
        tries++;
        fetch('/api/payments/' + id + '/status', { headers: xhrHeaders(), credentials: 'same-origin', cache: 'no-store' })
          .then(function (r) {
            return r.ok ? r.json() : null;
          })
          .then(function (d) {
            if (d) {
              el.textContent = d.statusLabel;
              el.className = 'status s-' + d.status.toLowerCase();
              if (d.status !== 'PROCESSING') return;
            }
            if (tries < 60) setTimeout(poll, 1000);
          })
          .catch(function () {
            if (tries < 60) setTimeout(poll, 2000);
          });
      };
      setTimeout(poll, 1000);
    }
  }
})();
