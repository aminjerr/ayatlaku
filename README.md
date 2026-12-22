# AyatLaku

Info produk masuk, ayat posting keluar.

Penjana posting produk untuk seller dan affiliate Malaysia. Jana versi berbeza untuk Facebook, TikTok, Threads, Instagram dan X, simpan draf, jadualkan dalam draf, dan guna idea ikut musim.

## Versi 2.6.0

- URL Worker AI dibenam terus dalam app: `https://ayatlaku.mynjer.workers.dev`
- Medan URL Worker dibuang dari Tetapan.
- Jika Worker gagal, app cuba semula sekali, lepas tu guna mod asas tempatan dan tunjuk sebab kegagalan.
- Icon dan logo AyatLaku baharu untuk header, favicon dan PWA.
- Editor gambar dibuang.
- Worker ada endpoint semakan `GET /health`.

## Fail dalam pakej ini

- `index.html` - app penuh, satu fail, tiada build step
- `manifest.webmanifest` - PWA manifest
- `sw.js` - service worker, cache app shell sahaja, tidak cache respons AI
- `logo.svg`, `logo-horizontal.svg`, `logo-horizontal-dark.svg`, `logo-icon.svg`, `logo-monochrome.svg`, `favicon.svg` - sistem identiti logo
- `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icons/icon-maskable-512.png` - fail pemasangan app
- `worker/index.js` - Cloudflare Worker untuk enjin AI
- `worker/wrangler.toml` - konfigurasi Worker
- `AUDIT.md` - laporan audit dan redesign

## Deploy ke GitHub Pages

1. Upload semua fail kecuali folder `worker` ke root repo `ayatlaku`.
2. GitHub repo, Settings, Pages, deploy dari branch `main`, folder `/ (root)`.
3. Buka `https://aminjerr.github.io/ayatlaku/`.

## Worker AI

App sudah guna Worker `https://ayatlaku.mynjer.workers.dev/generate` dan `/detect` secara automatik. Pengguna tidak perlu isi URL dalam Tetapan.

Untuk update Worker, paste `worker/index.js` ke Cloudflare Worker bernama `ayatlaku`, kemudian Deploy. Binding Workers AI bernama `AI` dan secret `GEMINI_API_KEY` kekal seperti sedia ada. Domain `https://aminjerr.github.io` dibenarkan secara asal dalam kod Worker.

Semak status Worker di `https://ayatlaku.mynjer.workers.dev/health`.

Jangan sesekali letak API key dalam `index.html`.

## Nota jadual post

Post berjadual disimpan sebagai draf berjadual. App ini tidak auto post ke akaun sosial, kerana itu memerlukan kelulusan API platform dan kebenaran akaun. Bila sampai masa, draf ditanda "Dah sampai masa" untuk dipost secara manual.
