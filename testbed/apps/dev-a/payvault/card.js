/* PayVault Elements — card field (runs on the PayVault origin inside an iframe) */
(function () {
  'use strict';
  var VERSION = 'payvault.js/3.4.1';
  var params = new URLSearchParams(location.search);
  var key = params.get('key');
  var parentOrigin = params.get('origin');
  var loadedAt = performance.now();
  var num = document.getElementById('pv-number');
  var exp = document.getElementById('pv-exp');
  var cvc = document.getElementById('pv-cvc');
  var errEl = document.getElementById('pv-error');

  function guid() {
    var g = null;
    try { g = localStorage.getItem('__pv_guid'); } catch (e) {}
    if (!g) {
      var b = new Uint8Array(16);
      crypto.getRandomValues(b);
      g = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      try { localStorage.setItem('__pv_guid', g); } catch (e) {}
    }
    return g;
  }
  function luhn(s) {
    var sum = 0, dbl = false;
    for (var i = s.length - 1; i >= 0; i--) {
      var d = +s[i];
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return sum % 10 === 0;
  }
  function post(msg) { parent.postMessage(msg, parentOrigin); }

  num.addEventListener('input', function () {
    var digits = num.value.replace(/\D/g, '').slice(0, 19);
    num.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    post({ type: 'pv:change', complete: digits.length >= 15 && luhn(digits), brand: /^4/.test(digits) ? 'visa' : /^5[1-5]/.test(digits) ? 'mastercard' : 'unknown' });
  });
  exp.addEventListener('input', function () {
    var d = exp.value.replace(/\D/g, '').slice(0, 4);
    exp.value = d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d;
  });

  function tokenize() {
    errEl.textContent = '';
    var number = num.value.replace(/\s/g, '');
    var e = exp.value.replace(/\D/g, '');
    if (!luhn(number) || number.length < 13) return fail({ code: 'incorrect_number', message: 'Your card number is incomplete or invalid.' });
    if (e.length !== 4) return fail({ code: 'invalid_expiry', message: 'Your card’s expiration date is incomplete.' });
    var body = new URLSearchParams();
    body.set('card[number]', number);
    body.set('card[exp_month]', String(parseInt(e.slice(0, 2), 10)));
    body.set('card[exp_year]', String(2000 + parseInt(e.slice(2), 10)));
    body.set('card[cvc]', cvc.value.trim());
    body.set('guid', guid());
    body.set('payment_user_agent', VERSION + '; card-element');
    body.set('time_on_page', String(Math.round(performance.now() - loadedAt)));
    fetch('/v1/tokens', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (r) {
        if (!r.ok) return fail(r.j.error);
        post({ type: 'pv:token', token: { id: r.j.id, card: { brand: r.j.card.brand, last4: r.j.card.last4 } } });
      })
      .catch(function () { fail({ code: 'network_error', message: 'Could not reach the payment service.' }); });
  }
  function fail(error) {
    errEl.textContent = error.message;
    post({ type: 'pv:error', error: { code: error.code, message: error.message } });
  }

  window.addEventListener('message', function (ev) {
    if (ev.origin !== parentOrigin) return;
    if (ev.data && ev.data.type === 'pv:tokenize') tokenize();
  });
  post({ type: 'pv:ready', version: VERSION });
})();
