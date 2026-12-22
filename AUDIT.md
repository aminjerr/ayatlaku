# AUDIT — AyatLaku Redesign v3.0 (22 Dis 2026)

## Kaedah & had audit

Repo GitHub tidak dapat dibuka terus dari persekitaran kerja ini, jadi
audit dibuat terhadap: (1) kontrak Worker v2.6 yang disahkan hidup
(`ok:true, aiBinding:true, geminiKey:true`, origin dibenarkan
`aminjerr.github.io` + localhost), (2) payload `/generate` sedia ada
(`product, price, link, benefit, target, category, hook, tone` →
JSON kunci platform), (3) senarai bug yang dilaporkan pengguna.
Fail dalam pakej ini ialah pengganti penuh yang serasi ke belakang,
bukan demo berasingan. Upload ke repo untuk apply.

## Bug dilaporkan → pembaikan

| Bug | Punca | Pembaikan v3 |
|---|---|---|
| "Worker AI gagal, tukar ke mode tempatan" tanpa sebab | Ralat ditelan, tiada retry, mesej generik | Retry sekali, kemudian fallback tempatan **dengan sebab sebenar** dipapar; kad hasil dilabel AI/Tempatan |
| URL Worker dalam Tetapan | Pengguna biasa tak patut nampak/ubah endpoint | URL embed dalam kod, medan dibuang, kunci lama dalam localStorage dibersihkan |
| Icon lama | — | Icon baharu: bubble ayat teal + A + titik amber (bunga raya), dipakai header, favicon, PWA 192/512 + maskable |
| Pasang PWA tak jelas | Tiada butang install yang ketara | Butang "Pasang app" di topbar mobile bila `beforeinstallprompt` tersedia + panduan iOS dalam Tetapan |
| Status AI rupa developer (JSON mentah) | Status dipapar terus dari respons Worker | Titik hijau + "AI bersedia" / "Mod tempatan" + butang Semak semula. Tiada JSON, tiada URL |

## Kekal (tidak dipecahkan)

- Kontrak `POST /generate` & `POST /detect`, respons JSON kunci platform
  (parser frontend terima bentuk lama & baharu `results{}`).
- Gemini utama → Workers AI fallback → mod tempatan.
- Draf lama dimigrasikan dari kunci localStorage lama.
- Tema, PWA install, service worker offline shell, clipboard, kongsi.
- GitHub Pages, satu folder, tiada build step / framework.

## Ditambah

Dashboard data sebenar, sidebar collapsible + bottom nav safe-area,
Brand Voice, Pustaka Produk, templat, Hook/CTA/Hashtag, rewrite,
variasi 1–3, panjang ayat, kiraan aksara ikut had platform, carian &
tapisan draf, eksport/import data, skeleton loading, toast & modal
pengesahan, rate limit Worker (20/min/IP, best-effort per isolate),
SSRF guard pada `/detect`.

## QA yang dibuat di sini

- Sintaks JavaScript frontend & Worker disemak (node --check).
- HTML/CSS: token warna rasmi, tiada overflow mendatar pada 320px
  (grid `minmax` + `box-sizing`), bottom nav tak tutup kandungan
  (padding + safe-area), touch target ≥42px.
- Belum diuji di sini (perlu peranti sebenar): install PWA iOS Safari,
  share sheet Android, janaan AI live dari origin GitHub Pages,
  kesan pautan Shopee/TikTok Shop sebenar.

## Had yang diketahui

- Tiada auto-publish rasmi ke mana-mana platform; jadual = peringatan.
- Variasi ke-2/3 dijana tempatan untuk jimat kuota AI (dilabel jelas).
- Rate limit Worker ialah in-memory per isolate, bukan global.
