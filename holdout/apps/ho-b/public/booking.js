/* Booking form: insurance premium lookup, hosted card tokenization */
(function () {
  var form = document.getElementById('booking-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var freight = Number(form.dataset.freightMinor);
  var holdId = form.dataset.holdId;
  var prepaid = form.dataset.terms === 'PREPAID';
  var premium = 0;
  var pending = false;
  $('client-tz').value = Intl.DateTimeFormat().resolvedOptions().timeZone || '';

  function renderTotal() { document.querySelector('[data-testid="grand-total"]').textContent = fp.money(freight + premium); }

  var quoteInsurance = fp.debounce(async function () {
    var raw = $('cargo-value').value.replace(/[,\s]/g, '');
    $('insurance-quote-id').value = '';
    premium = 0;
    if (!(Number(raw) > 0)) { document.querySelector('[data-testid="premium"]').textContent = '—'; renderTotal(); pending = false; return; }
    var r = await fp.api('GET', '/bff/v2/insurance/quote?holdId=' + encodeURIComponent(holdId) + '&insuredValue=' + encodeURIComponent(raw));
    pending = false;
    if (!r.ok) { document.querySelector('[data-testid="premium"]').textContent = r.data.error.message; renderTotal(); return; }
    premium = r.data.premiumMinor;
    $('insurance-quote-id').value = r.data.insuranceQuoteId;
    document.querySelector('[data-testid="premium"]').textContent = fp.money(premium);
    renderTotal();
  }, 350);

  $('insurance').addEventListener('change', function () {
    $('insurance-wrap').hidden = !$('insurance').checked;
    if ($('insurance').checked) { if ($('cargo-value').value) { pending = true; quoteInsurance(); } }
    else { premium = 0; $('insurance-quote-id').value = ''; renderTotal(); }
  });
  $('cargo-value').addEventListener('input', function () { pending = true; quoteInsurance(); });
  if ($('insurance').checked && $('cargo-value').value) { pending = true; quoteInsurance(); }

  var frame = $('card-frame');
  var payOrigin = frame ? new URL(frame.src).origin : null;
  var waiters = {};
  window.addEventListener('message', function (ev) {
    if (ev.origin !== payOrigin) return;
    var m = ev.data || {};
    if (m.requestId && waiters[m.requestId]) { waiters[m.requestId](m); delete waiters[m.requestId]; }
  });
  function tokenize() {
    return new Promise(function (resolve) {
      var id = 'req_' + Math.random().toString(36).slice(2, 10);
      waiters[id] = resolve;
      frame.contentWindow.postMessage({ type: 'paygate:tokenize', requestId: id }, payOrigin);
    });
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (pending) { setTimeout(function () { form.requestSubmit(); }, 300); return; }
    if ($('insurance').checked && !$('insurance-quote-id').value) { alert('Enter a valid insured value to add insurance.'); return; }
    $('book-btn').disabled = true;
    if (prepaid) {
      $('payment-error').hidden = true;
      var m = await tokenize();
      if (m.type !== 'paygate:token') {
        $('payment-error').textContent = (m.error && m.error.message) || 'Card could not be verified.';
        $('payment-error').hidden = false;
        $('book-btn').disabled = false;
        return;
      }
      $('payment-token').value = m.token.id;
      $('card-last4').value = m.token.card.last4;
    }
    form.submit();
  });
})();
