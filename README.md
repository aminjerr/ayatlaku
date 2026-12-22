# AyatLaku

Info produk masuk, ayat posting keluar.

Penjana posting produk untuk seller dan affiliate Malaysia. Jana versi berbeza untuk Facebook, TikTok, Threads, Instagram dan X, simpan draf, jadualkan dalam draf, guna idea ikut musim, dan edit gambar produk jadi PNG.

## Fail dalam pakej ini

- `index.html` - app penuh, satu fail, tiada build step
- `manifest.webmanifest` - PWA manifest
- `sw.js` - service worker, cache app shell sahaja, tidak cache respons AI
- `icon.svg`, `icon-192.png`, `icon-512.png` - ikon app
- `worker/index.js` - Cloudflare Worker untuk enjin AI
- `worker/wrangler.toml` - konfigurasi Worker
- `AUDIT.md` - laporan audit dan redesign

## Deploy ke GitHub Pages

1. Upload semua fail kecuali folder `worker` ke root repo `ayatlaku`.
2. GitHub repo, Settings, Pages, deploy dari branch `main`, folder `/ (root)`.
3. Buka `https://aminjerr.github.io/ayatlaku/`.

## Sambung enjin AI

Tanpa Worker, app berjalan dalam mod asas tempatan dan dilabel dengan jelas.

1. Deploy folder `worker` ke Cloudflare Workers.
2. Set secret `AI_API_KEY`, var `AI_MODEL`, dan `ALLOWED_ORIGINS` kepada origin GitHub Pages kau.
3. Dalam AyatLaku, pergi Tetapan, tampal URL penuh endpoint, contoh `https://ayatlaku-api.subdomain.workers.dev/generate`.
4. Set had kredit rendah pada API key. Tambah rate limit dan Turnstile sebelum buka kepada orang awam.

Jangan sesekali letak API key dalam `index.html`.

## Nota jadual post

Post berjadual disimpan sebagai draf berjadual. App ini tidak auto post ke akaun sosial, kerana itu memerlukan kelulusan API platform dan kebenaran akaun. Bila sampai masa, draf ditanda "Dah sampai masa" untuk dipost secara manual.
