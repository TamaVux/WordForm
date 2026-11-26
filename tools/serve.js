// Small static web server for trying WordForm on a phone over Wi-Fi (or on this PC via localhost).
// Usage: node tools/serve.js [port]      (or double-click serve-phone.bat)
// Serves the WordForm folder read-only. Stop with Ctrl+C.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..');
const PORT = +process.argv[2] || 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

http.createServer((req, res) => {
  const who = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  console.log(new Date().toLocaleTimeString() + '  ' + who.padEnd(16) + req.method + ' ' + req.url.slice(0, 80)); // shows whether the phone reaches this PC
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === '/') { res.writeHead(302, { Location: '/WordForm.html?app=run' }); return res.end(); }
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT + path.sep) || req.method !== 'GET') { res.writeHead(403); return res.end(); } // no access outside the folder
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const headers = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' };
    // project files download on the phone (then: Import project › pick it from Downloads)
    if (/\.wordform\.json$/i.test(file)) headers['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(path.basename(file))}`;
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, '0.0.0.0', () => {
  const ips = Object.entries(os.networkInterfaces()).filter(([name]) => !/vmware|virtualbox|vethernet|hyper-v|loopback/i.test(name))
    .flatMap(([name, list]) => list.filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')).map(a => a.address + '   (' + name + ')'));
  console.log('WordForm is being served from ' + ROOT + '\n');
  console.log('  On this PC:     http://localhost:' + PORT + '/WordForm.html');
  for (const ip of ips) { const [addr, nic] = ip.split('   '); console.log('  On the phone:   http://' + addr + ':' + PORT + '/   ' + nic); }
  console.log('  (use the address of the network your phone is on - normally Wi-Fi)');
  console.log('\nOver plain http the phone app works (camera app photos, Word download, Print),');
  console.log('but "Install app", offline use and the live camera view need https hosting.');
  console.log('If Windows Firewall asks, allow access on private networks. Press Ctrl+C to stop.');
  console.log('Phone cannot connect? In Windows set your home Wi-Fi to "Private network"');
  console.log('(Settings > Network & internet > Wi-Fi > your network > Network profile type).\n');
});
