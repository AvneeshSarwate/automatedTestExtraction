/* Quote widget: location lookup, rate request, async pricing, offer hold */
(function () {
  var boot = JSON.parse(document.getElementById('fp-boot').textContent);
  var API = boot.apiBase;
  var $ = function (id) { return document.getElementById(id); };
  var KIND = { FCL: 'sea', LCL: 'sea', AIR: 'air' };
  var selected = { origin: null, destination: null };

  function setupCombo(key) {
    var input = $(key + '-input'), list = $(key + '-list');
    var lookup = fp.debounce(async function () {
      var q = input.value.trim();
      var mode = $('mode').value;
      if (q.length < 2) { list.hidden = true; return; }
      var url = API + '/locations?q=' + encodeURIComponent(q) + (mode ? '&kind=' + KIND[mode] : '') + '&limit=8';
      var r = await fp.api('GET', url);
      if (input.value.trim() !== q) return; // stale
      list.innerHTML = '';
      (r.data.items || []).forEach(function (loc) {
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.dataset.id = loc.id;
        li.textContent = loc.name + ' (' + loc.locode + ')';
        li.addEventListener('mousedown', function (e) { e.preventDefault(); });
        li.addEventListener('click', function () {
          selected[key] = loc;
          input.value = li.textContent;
          list.hidden = true;
          input.setAttribute('aria-expanded', 'false');
        });
        list.appendChild(li);
      });
      if (!r.data.items.length) { var e = document.createElement('li'); e.className = 'muted'; e.textContent = 'No matching locations'; list.appendChild(e); }
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }, 250);
    input.addEventListener('input', function () { selected[key] = null; lookup(); });
  }
  setupCombo('origin');
  setupCombo('destination');

  function readyDate() {
    // default cargo-ready date: two days out, rolled forward to Monday if it lands on a weekend
    var d = new Date();
    d.setDate(d.getDate() + 2);
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    var mm = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }
  $('ready-date').value = readyDate();

  function num(id) { var v = $(id).value.replace(',', '.').trim(); return v === '' ? NaN : Number(v); }
  function chargeable() {
    var w = num('weight'), v = num('volume'), mode = $('mode').value;
    if (!(w > 0) || !(v > 0)) return null;
    if (mode === 'AIR') return { chargeableWeightKg: Math.ceil(Math.max(w, v * 167) * 2) / 2 };
    if (mode === 'LCL') return { revenueTons: Math.round(Math.max(w / 1000, v) * 1000) / 1000 };
    return null;
  }
  function updateHint() {
    var c = chargeable();
    $('chargeable-hint').textContent = !c ? '' : c.chargeableWeightKg ? 'Chargeable weight: ' + c.chargeableWeightKg + ' kg' : 'Revenue tons (W/M): ' + c.revenueTons;
  }
  $('weight').addEventListener('input', updateHint);
  $('volume').addEventListener('input', updateHint);
  $('mode').addEventListener('change', function () {
    var m = $('mode').value;
    $('fcl-section').hidden = m !== 'FCL';
    $('cargo-section').hidden = !(m === 'LCL' || m === 'AIR');
    ['origin', 'destination'].forEach(function (k) {
      if (selected[k] && selected[k].kind !== KIND[m]) { selected[k] = null; $(k + '-input').value = ''; }
    });
    updateHint();
  });
  $('hazmat').addEventListener('change', function () { $('un-wrap').hidden = !$('hazmat').checked; });

  function showError(msg) { var e = $('quote-error'); e.textContent = msg; e.hidden = !msg; }

  function buildRequest() {
    var mode = $('mode').value;
    if (!mode) throw new Error('Choose a transport mode.');
    if (!selected.origin) throw new Error('Choose an origin from the list.');
    if (!selected.destination) throw new Error('Choose a destination from the list.');
    var body = {
      mode: mode,
      originLocationId: selected.origin.id,
      destinationLocationId: selected.destination.id,
      incoterm: $('incoterm').value,
      cargoReadyDate: $('ready-date').value,
    };
    if (mode === 'FCL') {
      body.equipment = [{ type: $('container-type').value, quantity: parseInt($('container-count').value, 10) }];
    } else {
      var c = chargeable();
      if (!c) throw new Error('Enter weight and volume.');
      body.cargo = Object.assign({ grossWeightKg: num('weight'), volumeCbm: num('volume') }, c);
    }
    if ($('hazmat').checked) {
      var un = $('un-number').value.trim().toUpperCase().replace(/\s+/g, '');
      if (/^\d{4}$/.test(un)) un = 'UN' + un;
      if (!/^UN\d{4}$/.test(un)) throw new Error('Enter a valid UN number.');
      body.dangerousGoods = { unNumber: un };
    } else {
      body.dangerousGoods = null;
    }
    return body;
  }

  var current = null;
  $('quote-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    showError('');
    var body;
    try { body = buildRequest(); } catch (err) { showError(err.message); return; }
    $('get-rates').disabled = true;
    $('offers-panel').hidden = false;
    $('offers').innerHTML = '';
    $('pricing-status').textContent = 'Fetching live rates from carriers…';
    try {
      var r = await fp.api('POST', API + '/quote-requests', { body: body, headers: { 'Idempotency-Key': crypto.randomUUID() } });
      if (!r.ok) {
        var d = (r.data && r.data.error) || {};
        throw new Error((d.details && d.details[0] && d.details[0].message) || d.message || 'Could not request rates');
      }
      var id = r.data.quoteRequestId, wait = r.data.pollIntervalMs || 500, res;
      for (var i = 0; i < 40; i++) {
        await fp.sleep(wait);
        res = await fp.api('GET', API + '/quote-requests/' + encodeURIComponent(id));
        if (res.data.status !== 'PRICING') break;
      }
      if (!res || res.data.status !== 'PRICED') throw new Error('Rating timed out, please retry.');
      current = res.data;
      renderOffers(res.data);
    } catch (err) {
      $('pricing-status').textContent = '';
      showError(err.message);
    } finally {
      $('get-rates').disabled = false;
    }
  });

  function renderOffers(q) {
    $('pricing-status').textContent = q.offers.length + ' rate(s) found';
    var box = $('offers');
    q.offers.forEach(function (o) {
      var el = document.createElement('article');
      el.className = 'offer';
      el.dataset.service = o.service;
      el.innerHTML = '<h3></h3><p class="carrier"></p><p class="transit"></p><ul class="breakdown"></ul><p class="price"><strong class="offer-total"></strong></p><button type="button" class="primary"></button>';
      el.querySelector('h3').textContent = o.serviceLabel;
      el.querySelector('.carrier').textContent = o.carrier;
      el.querySelector('.transit').textContent = o.transitDays + ' days transit';
      o.breakdown.forEach(function (l) { var li = document.createElement('li'); li.textContent = l.label + ': ' + fp.money(l.amountMinor); el.querySelector('.breakdown').appendChild(li); });
      el.querySelector('.offer-total').textContent = fp.money(o.totalMinor);
      var btn = el.querySelector('button');
      btn.textContent = 'Select ' + o.serviceLabel;
      btn.addEventListener('click', function () { hold(o, btn); });
      box.appendChild(el);
    });
  }

  async function hold(o, btn) {
    btn.disabled = true;
    var r = await fp.api('POST', API + '/offers/' + encodeURIComponent(o.offerId) + '/hold', { body: { quoteRequestId: current.quoteRequestId } });
    if (!r.ok) { btn.disabled = false; showError((r.data && r.data.error && r.data.error.message) || 'Could not hold rate'); return; }
    try {
      sessionStorage.setItem('fp.lastQuote', JSON.stringify({ quoteRequestId: current.quoteRequestId, offerId: o.offerId, service: o.service, holdId: r.data.holdId }));
    } catch (e) {}
    location.assign(r.data.bookingUrl);
  }
})();
