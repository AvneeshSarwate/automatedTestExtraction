/* Booking confirmation: poll carrier confirmation status (conditional GET) */
(function () {
  var el = document.getElementById('booking');
  if (!el) return;
  var ref = el.dataset.bookingRef;
  var etag = null;
  async function poll() {
    for (var i = 0; i < 60; i++) {
      var h = etag ? { 'If-None-Match': etag } : {};
      var r = await fp.api('GET', '/bff/v2/bookings/' + encodeURIComponent(ref), { headers: h });
      if (r.status === 200) {
        etag = r.headers.get('ETag');
        document.querySelector('[data-testid="booking-status"]').textContent = r.data.statusLabel;
        document.getElementById('status-reason').textContent = r.data.statusReason || '';
        document.querySelector('[data-testid="carrier-ref"]').textContent = r.data.carrierBookingNo || 'Awaiting carrier';
        if (r.data.terminal) return;
      }
      await fp.sleep(i < 10 ? 600 : 2000);
    }
  }
  poll();
})();
