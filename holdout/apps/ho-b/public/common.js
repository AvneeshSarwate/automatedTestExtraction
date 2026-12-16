/* FreightPoint portal — shared client helpers (BFF client) */
(function () {
  var meta = document.querySelector('meta[name="csrf-token"]');
  function deviceId() {
    var id = null;
    try { id = localStorage.getItem('fp.deviceId'); } catch (e) {}
    if (!id) {
      id = crypto.randomUUID();
      try { localStorage.setItem('fp.deviceId', id); } catch (e) {}
    }
    return id;
  }
  function requestId() {
    var b = new Uint8Array(8);
    crypto.getRandomValues(b);
    return Array.prototype.map.call(b, function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }
  async function api(method, path, opts) {
    opts = opts || {};
    var h = Object.assign({ 'Accept': 'application/json', 'X-Device-Id': deviceId(), 'X-Request-Id': requestId() }, opts.headers || {});
    if (method !== 'GET' && meta) h['X-CSRF-Token'] = meta.content;
    var init = { method: method, headers: h, credentials: 'same-origin' };
    if (opts.body !== undefined) { h['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    var r = await fetch(path, init);
    if (r.status === 401) {
      location.assign('/login?next=' + encodeURIComponent(location.pathname + location.search));
      throw new Error('unauthenticated');
    }
    var data = null;
    if ((r.headers.get('content-type') || '').indexOf('json') >= 0) data = await r.json();
    return { status: r.status, ok: r.ok, data: data, headers: r.headers };
  }
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  function money(minor) { return fmt.format(minor / 100); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); }; }
  deviceId();
  window.fp = { api: api, money: money, sleep: sleep, debounce: debounce, deviceId: deviceId };
})();
