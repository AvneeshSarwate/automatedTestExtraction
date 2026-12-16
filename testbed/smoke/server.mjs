import http from 'node:http';
const html = `<!doctype html><html><body>
<input id=name><button id=go>Go</button><div id=out></div>
<script>
document.getElementById('go').onclick = async () => {
  const v = document.getElementById('name').value;
  localStorage.setItem('k', 'v-' + v);
  const id = crypto.randomUUID();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('abc'), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('data:' + v));
  const r = await fetch('/api/echo', {method:'POST', headers:{'content-type':'application/json','x-id':id}, body: JSON.stringify({v})});
  document.getElementById('out').textContent = (await r.json()).v;
};
</script></body></html>`;
http.createServer((q, s) => {
  if (q.url === '/api/echo') { let b=''; q.on('data', c => b += c); q.on('end', () => { s.setHeader('content-type','application/json'); s.end(b); }); return; }
  s.setHeader('content-type', 'text/html'); s.end(html);
}).listen(4599);
