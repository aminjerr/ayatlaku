# AyatLaku

Info produk masuk, ayat posting keluar.

Penjana posting produk untuk seller dan affiliate Malaysia. Paste link Shopee, Lazada atau TikTok Shop untuk cuba auto isi borang, jana versi berbeza untuk Facebook, TikTok, Threads, Instagram dan X, simpan draf, jadualkan dalam draf, guna idea ikut musim, dan edit gambar produk jadi PNG.

## Fail dalam pakej ini

- `index.html` - app penuh, satu fail, tiada build step
- `manifest.webmanifest` - PWA manifest
- `sw.js` - service worker, cache app shell sahaja, tidak cache respons AI
- `icon.svg`, `icon-192.png`, `icon-512.png` - ikon app
- `worker/index.js` - Cloudflare Worker v2.1 untuk Workers AI, endpoint `/generate` dan `/detect`
- `worker/wrangler.toml` - konfigurasi Worker dengan binding Workers AI
- `AUDIT.md` - laporan audit dan redesign

## Deploy ke GitHub Pages

1. Upload semua fail kecuali folder `worker` ke root repo `ayatlaku`.
2. GitHub repo, Settings, Pages, deploy dari branch `main`, folder `/ (root)`.
3. Buka `https://aminjerr.github.io/ayatlaku/`.

## Sambung enjin AI free

AyatLaku v2.1 guna Cloudflare Workers AI. Tiada API key luar, kad atau top-up diperlukan untuk setup asas ini, tertakluk pada kuota free Cloudflare.

1. Buka Worker `ayatlaku` dalam Cloudflare.
2. Settings, Bindings, pastikan ada Workers AI binding dengan variable name `AI`.
3. Settings, Variables and Secrets, pastikan `ALLOWED_ORIGINS` ialah `https://aminjerr.github.io`.
4. Paste kandungan `worker/index.js` dalam editor Worker dan Deploy.
5. Dalam AyatLaku, pergi Tetapan, tampal URL endpoint generate, contoh `https://ayatlaku.mynjer.workers.dev/generate`.
6. Fungsi Kesan produk akan guna endpoint `/detect` pada Worker yang sama secara automatik.

Secret lama OpenRouter seperti `AI_API_KEY` dan var `AI_MODEL` tidak diperlukan lagi untuk v2.1 dan boleh dipadam. Jangan padam `ALLOWED_ORIGINS` atau binding `AI`.

## Auto detect link produk

Paste link produk dalam borang Jana. App akan cuba kesan nama produk, harga, kategori, kelebihan, target pembeli dan cadangan hook, kemudian auto isi borang untuk disemak sebelum Jana.

Marketplace kadang-kadang bagi page umum atau block bacaan automatik, terutama link pendek dan page yang perlukan login atau captcha. Versi 2.1 menolak tajuk umum seperti "Shopee Malaysia" supaya borang tidak terisi data salah. Worker akan cuba redirect HEAD, beberapa user-agent, nama produk dalam URL dan endpoint data Shopee. Jika masih gagal, buka link produk, tekan Share, copy link penuh yang ada nama produk dalam URL dan paste semula. Harga hanya diisi jika page atau data produk bagi harga yang boleh dibaca; AI tidak dibenarkan teka harga.

## Nota jadual post

Post berjadual disimpan sebagai draf berjadual. App ini tidak auto post ke akaun sosial, kerana itu memerlukan kelulusan API platform dan kebenaran akaun. Bila sampai masa, draf ditanda "Dah sampai masa" untuk dipost secara manual.
