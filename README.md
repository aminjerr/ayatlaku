# AyatLaku

Info produk masuk, ayat posting keluar.

Penjana posting produk untuk seller dan affiliate Malaysia. Paste link Shopee, Lazada atau TikTok Shop untuk auto isi borang, jana versi berbeza untuk Facebook, TikTok, Threads, Instagram dan X, simpan draf, jadualkan dalam draf, guna idea ikut musim, dan edit gambar produk jadi PNG.

## Versi 2.5

- Enjin AI utama Gemini free tier melalui Secret `GEMINI_API_KEY` dalam Cloudflare Worker. Jika Gemini habis kuota atau gagal, Worker cuba Gemini Flash-Lite kemudian Workers AI sebagai backup. Nama Secret lama `Gemini` juga disokong.
- Nada Storytelling: ayat bermula dengan situasi harian dan masalah kecil, produk masuk sebagai titik perubahan, kemudian CTA lembut. Tiada testimoni peribadi rekaan.
- Field harga dibuang dari borang dan ayat tidak menyebut harga.
- Threads dan X boleh dipilih pecah kepada 1, 2, 3 atau 4 posting sebelum Jana. Default 3 posting, link hanya dalam posting terakhir.
- Threads ada button Post berangkai: salin semua ayat bersih, buka Threads, paste sekali dan teks panjang auto pecah jadi posting berangkai.
- Button Kosongkan borang untuk clear data produk dan hasil lama.
- Auto detect menolak page umum marketplace dan guna nama produk dari slug URL jika page disekat.

## Fail dalam pakej ini

- `index.html` - app penuh, satu fail, tiada build step
- `manifest.webmanifest` - PWA manifest
- `sw.js` - service worker, cache app shell sahaja, tidak cache respons AI
- `icon.svg`, `icon-192.png`, `icon-512.png` - ikon app
- `worker/index.js` - Cloudflare Worker v2.5 untuk Gemini, Workers AI backup dan auto detect produk
- `worker/wrangler.toml` - konfigurasi Worker
- `AUDIT.md` - laporan audit dan redesign

## Deploy ke GitHub Pages

1. Upload fail app ke root repo `ayatlaku`.
2. GitHub repo, Settings, Pages, deploy dari branch `main`, folder `/ (root)`.
3. Buka `https://aminjerr.github.io/ayatlaku/`.

## Sambung enjin AI

Tanpa Worker, app berjalan dalam mod asas tempatan dan dilabel dengan jelas.

1. Deploy `worker/index.js` ke Cloudflare Workers.
2. Tambah binding Workers AI dengan variable name `AI` sebagai backup.
3. Set variable `ALLOWED_ORIGINS` kepada `https://aminjerr.github.io`.
4. Tambah Secret `GEMINI_API_KEY` dengan key dari Google AI Studio. Jangan letak key dalam app atau GitHub.
5. Dalam AyatLaku, pergi Tetapan, tampal URL penuh endpoint `/generate`.

## Nota jadual post

Post berjadual disimpan sebagai draf berjadual. App ini tidak auto post ke akaun sosial. Bila sampai masa, draf ditanda "Dah sampai masa" untuk dipost secara manual.
