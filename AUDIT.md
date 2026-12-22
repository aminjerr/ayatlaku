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


## v3.1 — bugfix hasil QA browser sebenar (Chromium, klik sebenar)

Dijumpai melalui test automatik, bukan andaian:

| Bug | Punca | Pembaikan |
|---|---|---|
| Buka app (PWA) skrin kosong, cuma nav | Routing init hantar `go("")` bila tiada `#hash` | `go(location.hash.slice(1))` + validasi ID, manifest `start_url` ke `#dashboard` |
| Butang pasang masih ada lepas install | CSS `.btn{display:inline-flex}` override atribut `hidden` | `[hidden]{display:none!important}` + status "App dah dipasang", butang disembunyi bila standalone/installed |
| Butang tengah bottom nav tak boleh tekan | Toast tak nampak duduk atas nav, tangkap klik | Toast `pointer-events:none` + `visibility:hidden` |
| Link Shopee gagal kesan | Shopee sekat bot; slug fallback kotor (`I.123.456`) dan dibuang bila Worker gagal | Slug bersih jadi fallback utama, Worker ikut redirect short link dan pulang `finalUrl`, cuba Shopee item API, tolak tajuk generik/captcha |
| Tampal ayat share Shopee tak jalan | Input `type=url` + regex https sahaja | `extractUrl()` ambil pautan dari ayat share, input jadi text |
| Jadual lari 8 jam bila buka semula | `toISOString()` tukar ke UTC | Format masa tempatan `toLocalInput()` |
| Back button / tukar hash view tak ikut | Tiada `hashchange` listener | Listener + `pushState` |
| Borang & hasil hilang bila refresh | Tiada autosave | Autosave borang dan hasil terakhir |
| Label menu collapse salah lepas reload | Label tak disync masa init | Sync masa init |
| Versi lama kekal lepas update | SW lama terus kawal page | Cache v3.1, `reg.update()`, reload sekali bila controller bertukar |
| Ayat tempatan pelik ("tengah cari yang berbaloi tengah cari") | Target lalai bertindih dengan opener | Opener dibaiki |

QA v3.1: 24 semakan automatik (navigasi klik sebenar, back button, Shopee
pautan penuh/pendek/ayat share, jadual 20:30 round-trip, persistence,
status installed, overflow 320px/mobile/desktop) — semua lulus selepas
pembaikan `[hidden]`.


## v3.2 / Worker v2.9 — pautan pendek Shopee

Kes sebenar: `s.shopee.com.my/...` masih gagal. Pautan pendek Shopee
redirect ke `universal-link/product/<shop>/<item>` (tiada nama produk)
dan/atau halaman login, jadi slug dari URL akhir kosong dan Shopee API
disekat. Pembaikan Worker v2.9:

- Ikut redirect langkah demi langkah, simpan semua hop; ambil slug dan
  shop/item id dari mana-mana hop, bukan URL akhir sahaja.
- Cuba User-Agent crawler preview link (facebookexternalhit, WhatsApp,
  Twitterbot) yang biasanya masih diberi og tags oleh Shopee.
- Parse canonical link dan JSON-LD selain og tags.
- Cuba varian halaman produk `/product/<shop>/<item>` dan `/-i.<shop>.<item>`.
- Ambil nama dan harga dari ayat share Shopee itu sendiri
  ("Check out ... for RM...") di frontend dan Worker, jadi tampal ayat
  penuh Share > Copy tetap berjaya walaupun Shopee sekat semuanya.

Disahkan dengan simulasi redirect Shopee (short link -> universal-link
-> login, crawler og; slug hop -> captcha; ayat share; semua disekat)
dan test frontend Chromium.
