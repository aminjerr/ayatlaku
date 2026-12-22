# AyatLaku

AI copywriting generator untuk seller & affiliate Malaysia. Jana posting
Facebook, TikTok, Threads, Instagram dan X dalam Bahasa Melayu dari satu
borang produk.

Live: https://aminjerr.github.io/ayatlaku/ · Worker: https://ayatlaku.mynjer.workers.dev

## Ciri

- **Dashboard** — statistik sebenar dari peranti (posting dijana, draf,
  berjadual, diterbit), draf terbaru, idea dicadangkan, peringatan draf
  berjadual yang dah tiba masa.
- **Jana Posting** — kesan produk dari pautan, 6 nada (Santai, Soft-sell,
  Storytelling, Hard-sell, Viral, Formal), 5 platform, panjang ayat,
  1–3 variasi, arahan khas.
- **Kad hasil** — edit terus, kiraan aksara + had platform, salin, jana
  semula, simpan draf, kongsi (share sheet / intent X & Threads).
- **Idea Kandungan** — musim & kempen (gaji, Ramadan/Raya, 11.11/12.12),
  jualan, viral, soft-sell, harian. Klik idea → masuk terus ke borang.
- **Draf** — cari, tapis platform/status, edit, jadual (peringatan pos
  sendiri, bukan auto-post), tanda diterbit, padam dengan pengesahan.
- **Brand Voice** — nama brand, gaya bahasa, emoji, CTA kegemaran,
  perkataan digalakkan/dielakkan. Dipakai setiap janaan.
- **Alat bantu** — Hook Generator, CTA Generator, Hashtag Assistant,
  tulis semula ayat sedia ada, Pustaka Produk, templat penulisan.
- **Tetapan** — 7 tema warna (lalai Seri Indigo unisex; Lembut: Rose Milk,
  Lavender, Matcha Cream; Tegas: Midnight Navy, Carbon Amber, Espresso Gold),
  setiap satu ada mod Cerah/Gelap/Ikut sistem, kad Paparan boleh minimize,
  status AI ringkas, pasang PWA, eksport/import/padam data tempatan.

## Arkitektur

```
GitHub Pages (index.html, PWA) ──POST /generate, /detect──▶ Cloudflare Worker
                                                              ├─ Gemini (secret GEMINI_API_KEY)
                                                              └─ Workers AI (binding AI) — fallback
Kalau Worker gagal: retry sekali → mod tempatan (templat dalam app)
```

- URL Worker **embed dalam kod**, tiada tetapan URL untuk pengguna.
- API key hanya dalam Worker secret. Jangan letak dalam repo/frontend.
- CORS dihadkan kepada `https://aminjerr.github.io` + localhost.
- Data pengguna (draf, produk, templat, Brand Voice) dalam `localStorage`
  peranti. Draf versi lama dimigrasikan automatik.

## Deploy

**Frontend (GitHub Pages):** upload semua fail root repo ini
(`index.html`, `manifest.webmanifest`, `sw.js`, `logo-mark.png`,
`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) ke branch yang serve GitHub Pages.

**Worker (Cloudflare):** paste `worker/index.js` ke Worker `ayatlaku`,
pastikan binding `AI` dan secret `GEMINI_API_KEY` kekal, kemudian Deploy.
Semak `https://ayatlaku.mynjer.workers.dev/` — patut balas `ok:true`.
Frontend v3 serasi dengan Worker v2.6 sedia ada; v2.7 tambah sokongan
panjang ayat, Brand Voice, arahan khas dan rate limit.

## Nota jujur

- Tiada integrasi rasmi penerbitan platform: "jadual" ialah peringatan
  untuk pos sendiri, "kongsi" guna share sheet / intent. App tak pernah
  dakwa posting diterbit automatik.
- Kesan produk bergantung pada meta tag pautan; Shopee/TikTok Shop
  kadangkala sekat bot — borang tetap boleh isi manual.
- Semak harga, stok dan dakwaan sebelum pos. AI diarahkan jangan reka
  fakta, tapi semakan akhir tanggungjawab seller.
