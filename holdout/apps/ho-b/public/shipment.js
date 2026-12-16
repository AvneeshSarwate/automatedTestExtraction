/* Shipment page: tracking timeline + document upload (presigned direct-to-storage) */
(function () {
  var root = document.getElementById('shipment');
  if (!root) return;
  var id = root.dataset.shipmentId;
  var $ = function (x) { return document.getElementById(x); };
  var fmtDate = function (iso) { return new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; };

  fp.api('GET', '/bff/v2/shipments/' + encodeURIComponent(id) + '/milestones').then(function (r) {
    var ol = $('milestones');
    r.data.milestones.forEach(function (m) {
      var li = document.createElement('li');
      li.textContent = fmtDate(m.at) + ' — ' + m.label + ', ' + m.locationName;
      ol.appendChild(li);
    });
    var last = r.data.milestones[r.data.milestones.length - 1];
    document.querySelector('[data-testid="last-milestone"]').textContent = last ? last.label + ' — ' + last.locationName : 'No events yet';
  });

  function hexOf(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  function err(msg) { $('doc-error').textContent = msg; $('doc-error').hidden = !msg; }
  var STATUS = { ACCEPTED: 'Accepted', REJECTED: 'Rejected', SCANNING: 'Scanning' };

  $('doc-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    err('');
    $('doc-result').hidden = true;
    var type = $('doc-type').value;
    var file = $('doc-file').files[0];
    if (!type) return err('Choose a document type.');
    if (!file) return err('Choose a file to upload.');
    var isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) return err('Only PDF files are accepted.');
    if (file.size > 10 * 1024 * 1024) return err('File is larger than 10 MB.');
    $('doc-upload').disabled = true;
    try {
      $('doc-progress').textContent = 'Preparing upload…';
      var bytes = await file.arrayBuffer();
      var sha = hexOf(await crypto.subtle.digest('SHA-256', bytes));
      var c = await fp.api('POST', '/bff/v2/shipments/' + encodeURIComponent(id) + '/documents', {
        body: { docType: type, fileName: file.name, contentType: 'application/pdf', sizeBytes: file.size, sha256: sha },
      });
      if (!c.ok) throw new Error(c.data.error.message);
      $('doc-progress').textContent = 'Uploading…';
      var put = await fetch(c.data.upload.url, { method: c.data.upload.method, headers: c.data.upload.headers, body: bytes });
      if (!put.ok) throw new Error('Upload to storage failed (' + put.status + ')');
      var etag = put.headers.get('ETag');
      var fin = await fp.api('POST', '/bff/v2/shipments/' + encodeURIComponent(id) + '/documents/' + encodeURIComponent(c.data.documentId) + '/finalize', { body: { etag: etag } });
      if (!fin.ok) throw new Error(fin.data.error.message);
      $('doc-progress').textContent = 'Scanning document…';
      var d;
      for (var i = 0; i < 30; i++) {
        await fp.sleep(500);
        d = await fp.api('GET', fin.data.links.self);
        if (d.data.status !== 'SCANNING') break;
      }
      $('doc-progress').textContent = '';
      document.querySelector('[data-testid="doc-status"]').textContent = STATUS[d.data.status] || d.data.status;
      document.querySelector('[data-testid="doc-message"]').textContent = d.data.reason || '';
      $('doc-result').hidden = false;
      var nd = $('no-docs'); if (nd) nd.remove();
      var li = document.createElement('li');
      li.textContent = $('doc-type').selectedOptions[0].textContent + ' — ' + d.data.fileName + ' ' + d.data.status;
      $('doc-list').appendChild(li);
    } catch (ex) {
      $('doc-progress').textContent = '';
      err(ex.message);
    } finally {
      $('doc-upload').disabled = false;
    }
  });
})();
