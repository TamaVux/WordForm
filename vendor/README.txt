WordForm offline bundle
=======================
Keep this "vendor" folder next to WordForm.html. With it, QR reading and local OCR work with no internet,
also when WordForm.html is opened by double-click (file://). Without it, the app downloads the same libraries from the CDN.

tesseract.js 5.1.1, tesseract.js-core 5.1.1, jsQR 1.4.0, language data vie + eng (4.0.0_best_int).
Local change: tesseract-worker.js has a one-line fix in initialize() so languages can be supplied as {code, data}.
AI vision (Claude) is not part of this bundle: it always needs internet.
Rebuild: node build-vendor.js <path-to>/vendor   (in a folder with the npm packages installed)
