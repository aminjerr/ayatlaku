# AyatLaku

Penjana posting jualan untuk peniaga kecil Malaysia. Paste maklumat produk,
dapat 5 posting sekali gus: Facebook, TikTok, Threads, X (Twitter) dan Instagram.

## Model AI: akaun user sendiri (BYOK)

AyatLaku tiada API key pembangun dan tiada server AI. Dua mod:

1. **Mod asas**: generator templat dalam peranti. Percuma, tanpa akaun,
   dilabel jelas sebagai templat, bukan AI.
2. **Mod AI**: user sambung akaun OpenRouter dia sendiri (OAuth satu klik)
   atau paste API key OpenRouter / Claude dia sendiri. Permintaan pergi
   terus dari browser user ke provider. Kos, kuota dan rate limit semua
   atas akaun user. Key disimpan dalam peranti user sahaja.

Model preset: `openrouter/free` (percuma, ada had harian akaun),
Claude Haiku dan Claude Sonnet melalui OpenRouter (berbayar, akaun user),
atau custom model ID.

Bahagian **Edit Gambar Produk** ada editor manual dalam peranti dan
**Edit / Jana Gambar dengan AI**: user tulis prompt sendiri, AI edit gambar
yang dipilih atau jana gambar baharu dari prompt sahaja. Gambar AI guna
akaun OpenRouter user (model Gemini Flash Image secara lalai, Gemini Pro
Image untuk kualiti, atau custom model ID gambar) dan biasanya tolak kredit
ikut model. Claude API hanya untuk ayat. Prompt dan gambar yang dipilih
dihantar ke OpenRouter/provider hanya bila user tekan butang jana gambar.

## Share / post terus

Kad Facebook, Threads dan X ada butang **Post**. Threads dan X dibuka
melalui composer rasmi dengan ayat siap isi untuk user semak dan tekan Post.
Facebook dibuka melalui share sheet phone bila ada, supaya user boleh pilih
Facebook dan bawa teks serta gambar; pada desktop ayat disalin dan dialog
share link Facebook dibuka. Butang **Kongsi** pada setiap kad guna share
sheet peranti dan sertakan gambar produk semasa, sama ada hasil editor manual
atau gambar AI, bila peranti menyokong perkongsian fail. App tidak simpan
token akaun sosial dan tidak post secara automatik tanpa pengesahan user di
platform tujuan.

Tema (Sistem, Cerah, Gelap, Liquid Glass) dan akaun AI duduk dalam panel **Tetapan**
di penjuru atas app. Skrin utama terus fokus pada borang produk, dengan
satu baris status mod di bawah butang jana.

## Deploy ke GitHub Pages

1. Buat repo GitHub baharu, contoh nama `ayatlaku`.
2. Upload semua fail dalam pakej ini ke root repo:
   `index.html`, `manifest.webmanifest`, `sw.js`, folder `icons/`, `README.md`.
3. Dalam repo, pergi **Settings > Pages**.
4. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
5. Tunggu seminit dua. App hidup di `https://<username>.github.io/ayatlaku/`.

OAuth OpenRouter guna URL app itu sendiri sebagai callback, jadi tiada
setting tambahan diperlukan. User tekan **Tetapan > Sambung OpenRouter**, login,
dan dia balik ke app dengan key akaun dia.

## Nota

- Service worker hanya cache fail app. Panggilan AI tidak pernah dicache.
- CSP hanya benarkan sambungan ke `openrouter.ai` dan `api.anthropic.com`.
- Bila update app, naikkan versi cache dalam `sw.js` (`ayatlaku-v4` ke
   `ayatlaku-v5`) supaya user lama dapat fail baharu.
- Simpanan Safari dan PWA yang dipasang kadang-kadang berasingan, jadi
  user mungkin perlu sambung semula akaun AI selepas pasang ke home screen.
