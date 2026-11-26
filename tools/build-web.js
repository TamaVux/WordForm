// Builds the app for publishing. Only the app itself - projects (.wordform.json), records, output/ are never included.
// Usage: node tools/build-web.js [version]
//   web/            -> the phone site (GitHub Pages) and the Android app (Capacitor webDir)
//   dist/WordForm/  -> the PC version (zipped by the release workflow): open WordForm.html, works offline
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const VERSION = (process.argv[2] || 'dev').replace(/^v/, '');
const APP = ['WordForm.html', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  ...['jsQR.js', 'tesseract.min.js', 'tesseract-worker.js', 'tesseract-core-simd-lstm.js', 'tesseract-core-lstm.js',
    'lang-vie.js', 'lang-eng.js', 'LICENSES.txt'].map(f => 'vendor/' + f)];

function build(out, files, extra) {
  fs.rmSync(out, { recursive: true, force: true });
  let bytes = 0;
  for (const f of files) {
    const dst = path.join(out, f);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), dst); bytes += fs.statSync(dst).size;
  }
  const html = path.join(out, 'WordForm.html'), src = fs.readFileSync(html, 'utf8');
  const marker = "const APP_VERSION='dev';";
  if (!src.includes(marker)) throw new Error('APP_VERSION marker not found in WordForm.html');
  fs.writeFileSync(html, src.replace(marker, `const APP_VERSION='${VERSION}';`));
  for (const [name, text] of Object.entries(extra)) fs.writeFileSync(path.join(out, name), text);
  console.log(`${path.relative(ROOT, out)}/ ready: ${files.length + Object.keys(extra).length} files, ${(bytes / 1048576).toFixed(1)} MB, version ${VERSION}`);
}

// phone site + Android app: the site address opens the phone (Run) app directly
build(path.join(ROOT, 'web'), [...APP, 'sw.js', 'manifest.webmanifest'], {
  'index.html': '<!doctype html><meta charset="utf-8"><title>WordForm</title>' +
    '<script>location.replace("WordForm.html?app=run")</script><a href="WordForm.html?app=run">Open WordForm</a>\n',
  '.nojekyll': '',
});

// PC version: full app with Edit mode, opened straight from the folder (file://)
build(path.join(ROOT, 'dist', 'WordForm'), APP, {
  'README.txt': `WordForm ${VERSION} - PC version\r\n\r\n` +
    `Open WordForm.html in Edge or Chrome (double-click). Everything works offline, including OCR.\r\n` +
    `Keep the vendor and icons folders next to WordForm.html.\r\n` +
    `Your projects and records are stored in the browser on this PC: use "Export project" and the record export to back them up.\r\n`,
});
