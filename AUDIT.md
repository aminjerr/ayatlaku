# AUDIT — AyatLaku Redesign v3.0 (22 Dis 2026)

## v3.17 — Baiki tab bawah hilang (frontend sahaja, Worker 2.18 kekal)

- Rule bekas `.bottomnav` telefon dan `.topbar{display:none}` desktop terbuang sekali masa buang CSS butang Idea dalam v3.16 (kongsi baris yang sama), menyebabkan tab bawah Dashboard/Jana/Draf hilang. Kedua-duanya dipulihkan, tab bawah kekal safe-area kiri/kanan/bawah.
- Cache service worker `ayatlaku-v3.17`.

## v3.16 — Warna atas sewarna, buang butang Idea, notch iPhone (frontend sahaja, Worker 2.18 kekal)

- Header telefon (topbar) jadi warna solid `--top` ikut tema, sama tepat dengan `theme-color` bar status untuk mod Cerah dan Gelap. Gradient kekal pada hero dan sidebar desktop sahaja. Meta awal dalam head ikut tema tersimpan elak flash.
- Butang Idea terapung dibuang terus (HTML, CSS, JS heret, kunci localStorage). Idea Kandungan masih boleh dibuka dari Dashboard (butang Cari idea kandungan + Idea dicadangkan) dan sidebar desktop.
- Notch iPhone dilengkapkan: `viewport-fit=cover` dan safe-area atas/bawah sedia ada, tambah meta Apple (`apple-mobile-web-app-capable`, `black-translucent`, tajuk app) dan safe-area kiri/kanan untuk landscape. Header penuh sampai bawah notch, kandungan tak tertindih.
- Cache service worker `ayatlaku-v3.16`.

## v3.15 — Tema warna + Paparan boleh minimize (frontend sahaja, Worker 2.18 kekal)

- 7 tema warna dalam kad Paparan: lalai **Seri Indigo** (unisex, indigo-violet dengan sentuhan rose dan aksen amber), Lembut (Rose Milk, Lavender, Matcha Cream), Tegas (Midnight Navy, Carbon Amber, Espresso Gold). Peach Sorbet dan Racing Emerald dibuang.
- Setiap tema ada token warna penuh untuk mod Cerah dan Gelap (latar, permukaan, teks, gradient header/hero/butang, chip, nav, input, butang Idea). Warna biru-ungu hardcoded lama diganti pemboleh ubah CSS. Pilihan disimpan di `ayatlaku.v3.colorTheme`, dipakai awal dalam head elak flash, dan `theme-color` bar telefon ikut tema + mod.
- Kad Paparan jadi panel boleh minimize ikut corak panel Gaya/Alat: chevron, ringkasan tema + mod semasa di sebelah tajuk bila tertutup, keadaan diingat dalam `ayatlaku.v3.panels` (kunci `paparan`), lalai terbuka.
- Manifest `theme_color`/`background_color` ikut Seri Indigo. Cache service worker `ayatlaku-v3.15`.

## v3.14 — Tetapan gaya sheet (frontend sahaja, Worker 2.18 kekal)

- Tetapan satu lajur gaya sheet: header dengan butang X (balik ke paparan sebelum), kad besar bucu 24px, kotak ringkasan enjin berwarna lembut, medan input besar 58px.
- Tema jadi dropdown dalam kad Paparan. Medan API key/model hanya tunjuk ikut enjin dipilih.
- Susunan kad: Paparan, Enjin AI, Brand Voice, Pasang sebagai app, Data tempatan.
- Bar atas telefon: logo + nama di kiri, tema + **Tetapan** di kanan. **Idea** jadi butang terapung kuning boleh heret: lepas jari dia melekat tepi kiri/kanan, kedudukan diingat dalam localStorage (`ayatlaku.v3.ideaFab`), masa scroll dia kecut jadi ikon sahaja, dan dia sorok bila paparan Idea dibuka. Tekan sekali buka Idea, heret tak terbuka (ambang 8px). Petunjuk sekali sahaja melalui toast.
- Konsep paparan baharu ikut gaya Kalendar Malaysia, versi lebih terang: header/sidebar teal pekat dengan butang kotak (Idea kiri, tema + Tetapan kanan), hero Dashboard gradient teal ke hijau dengan aksen amber, kad putih bucu 22px atas latar putih kehijauan, bar bawah pill aktif dengan garis amber. Logo belum ditukar.
- Medan pautan produk: butang X dalam medan untuk kosongkan sekali tekan, tekan medan pilih semua pautan lama, dan tampal pautan baharu terus ganti yang lama (bukan selit di tengah) siap kesan automatik bila pautan berbeza. Bila pautan tukar, nama/harga dari slug atau ayat share ganti maklumat produk lama; kalau kesan gagal dapat nama baharu, mesej ingatkan maklumat lama masih kekal.
- Tukar pautan ke produk lain (cara smart): kelebihan utama dan ayat Baiki ayat sedia ada (sekali hasil alat bantu) dikosongkan automatik; penerangan/kategori/harga/nama diganti bila kesan dapat data baharu dan dikosongkan bila tak dapat, kecuali medan yang user baru edit sendiri lepas tukar pautan. Sasaran pembeli, kempen/musim dan arahan khas kekal tapi bertanda chip kuning "data lama · semak" sampai diedit, dikosongkan atau lepas jana sekali. Toast "Buat asal" 7 saat pulihkan data yang dikosongkan. Butang X kecil dalam medan kelebihan/sasaran/kempen/arahan/baiki ayat. Hasil janaan lama ditanda stale dengan mesej produk dah berubah. Pautan sama (termasuk beza parameter tracking saja) tak kosongkan apa-apa.
- Bar bawah telefon kini 3 tab sahaja: Dashboard, Jana, Draf. Tetapan dari bar atas, Idea dari butang terapung; sidebar desktop kekal 5 menu (butang terapung hanya telefon).
- Logo baharu dipakai (bubble A biru-ungu + badge pautan kuning): `logo-mark.png`, ikon PWA 192/512 + maskable. Warna UI disesuaikan ikut logo: header/sidebar/hero gradient cyan-biru-ungu, latar `#EEF3FF`, aksen kuning `#FFC400`, mod gelap biru pekat. Ikon Tetapan ditukar kepada slider supaya tak keliru dengan butang tema.

## v3.13 — Panel boleh lipat (frontend sahaja, Worker 2.18 kekal)

- **2 · Gaya penulisan** dan **Alat bantu ayat** kini panel boleh lipat/buka dengan chevron; keadaan buka/lipat diingat dalam localStorage.
- Lalai: Gaya penulisan terbuka di desktop, tertutup di telefon; Alat bantu ayat tertutup. Tajuk Gaya penulisan papar ringkasan nada · platform · panjang semasa dilipat.

## v3.12 / Worker v2.18 — Gemini 503 cuba model sandaran

- Ralat sementara Gemini (429, 500, 502, 503 high demand, 504) dan kegagalan sambungan kini cuba model sandaran `gemini-3.5-flash-lite` dulu sebelum jatuh ke Llama.
- Bila semua model Gemini sesak, terus ke Llama tanpa retry plain satu-satu platform.
- Nota 503/429 dipendekkan dalam Bahasa Melayu; tanda `.,` pada nota dibuang.

## v3.11 / Worker v2.17 — Model Gemini 3.8

- Model Gemini lalai ditukar ke `gemini-3.8-flash`; model bersara (2.0-flash, 2.5-flash, 2.5-pro) yang tersimpan dalam Tetapan ditukar automatik.
- `thinkingConfig` ikut generasi model: 2.5 guna `thinkingBudget`, 3.x guna `thinkingLevel: "low"`.
- Model sandaran: `gemini-3.5-flash-lite`.

## v3.10 / Worker v2.16 — Ralat Gemini jelas

- Nota fallback kini papar mesej sebenar provider (cth. API key not valid), bukan kod status sahaja.
- Gemini cuba model sandaran walaupun model diset dalam Tetapan; ralat API key terus berhenti dengan panduan semak key.
- Placeholder key Gemini ditukar ke AQ. (key baharu Google AI Studio); key lama AIza mungkin ditolak Google.

## v3.9 / Worker v2.15 — Auto deploy Workers Builds

- Worker deploy automatik dari GitHub: root directory `worker`, include paths `worker/*`, deploy command `npx wrangler deploy --keep-vars`.
- `keep_vars = true` dalam `worker/wrangler.toml` supaya variable dashboard (ALLOWED_ORIGINS) tidak dipadam semasa deploy.
- Tiada perubahan fungsi; bump versi untuk sahkan build pertama berjaya (semak `/` Worker papar `version: "2.15.0"`).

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


## v3.4 / Worker v2.11 — "Respons AI kosong", jatuh ke mod tempatan

Screenshot pengguna: mesej "AI tak dapat dicapai (Respons AI kosong.)",
tag TEMPATAN, ayat template 1,251 aksara. Punca: JSON AI untuk beberapa
platform mudah terpotong atau rosak (newline literal dalam string),
Gemini 2.5 thinking makan bajet token output, had token Workers AI
kecil, dan parser lama terus anggap kosong lalu frontend guna template.

Pembaikan Worker v2.11:

- Gemini: thinkingBudget 0, maxOutputTokens 8192, tapis thought parts.
- Workers AI: max_tokens 4096, terima respons berbentuk objek.
- Parser JSON tahan rosak: baiki newline literal, trailing comma,
  kunci huruf besar, sarang results/data, dan selamatkan nilai platform
  dari JSON terpotong.
- Platform yang hilang atau terpotong diisi semula dengan panggilan
  teks biasa satu platform; kalau JSON gagal terus, semua platform
  dijana sebagai teks biasa selari.
- Ralat kini spesifik, contoh "gemini: Gemini 429; workers-ai: respons
  kosong", bukan "Respons AI kosong" generik.
- Frontend: satu panggilan 60 saat (Worker ada fallback dalaman),
  mod tempatan potong nama produk panjang dan penerangan kepada 260
  aksara supaya template tidak didominasi teks yang sama.


## v3.5 — penanda AI tidak bertukar selepas generate

Penanda Status AI hanya disemak semasa app dibuka. Generate berjaya
atau gagal tidak mengemas kini penanda, jadi ia boleh terus papar
"Mod tempatan" walaupun kad hasil bertag AI. Pembaikan frontend:

- `setAIStatus()` dipanggil selepas generate dan jana semula, berjaya
  atau gagal; status disemak semula bila buka Dashboard/Tetapan
  (throttle 30 saat).
- Chip pilihan yang aktif kini ada tanda ✓ supaya penanda pilihan
  nada/platform jelas bertukar.
- Ayat AI dipotong ikut had platform (Threads 500, X 280) dengan
  pautan di hujung dikekalkan; kes screenshot 656/500 aksara.


## v3.6 / Worker v2.12 — output tak logik, bahasa Indonesia

Contoh pengguna: tisu muka ditulis tentang gaji dan cucian baju,
perkataan "uang", "biaya", "bakal". Punca: arahan sampingan (gaji)
dipaksa jadi teras posting, suhu model tinggi (0.95/0.9), dan model
fallback Llama 8B lemah Bahasa Melayu.

Pembaikan:

- Prompt: Bahasa Melayu Malaysia wajib dengan senarai perkataan
  Indonesia dilarang dan penggantinya; struktur logik wajib
  (masalah berkaitan produk, nama produk, manfaat dari data, CTA);
  jangan tukar kegunaan produk; contoh ayat Threads yang betul;
  sudut kreatif dan arahan sampingan hanya jika relevan, topik
  sampingan maksimum satu ayat; semakan sendiri sebelum pulangkan.
- Suhu Gemini 0.75, Workers AI 0.6.
- Fallback Workers AI naik ke Llama 3.3 70B, 8B jadi sandaran.
- Pembersih perkataan Indonesia sebagai jaring keselamatan.
- Frontend: tag kad tunjuk enjin, "AI · Gemini" atau "AI · Llama".


## v3.7 / Worker v2.13 — Gemini gagal senyap, dakwaan rekaan

Ayat sudah logik dan Bahasa Melayu, tetapi tag sentiasa AI · LLAMA:
Gemini gagal dan sebabnya disembunyikan apabila fallback berjaya.
Juga nama produk Shopee penuh berulang dan dakwaan rekaan
("mesra alam", "hidung berdarah").

- Worker pulangkan `notes` dengan ralat enjin terdahulu walaupun
  fallback berjaya; frontend paparkan nota itu pada mesej hasil.
- Gemini cuba model sandaran gemini-2.0-flash jika 2.5 balas 400/404.
- Prompt: guna nama pendek produk, buang awalan [6 pcs], jangan
  reka dakwaan kesihatan/mesra alam atau situasi melampau.


## v3.8 / Worker v2.14 — Llama lalai, BYOK Gemini/Claude/Grok, paparan token

Keputusan produk: Llama (Workers AI) enjin percuma lalai. Gemini,
Claude dan Grok pilihan dalam Tetapan dengan API key pengguna
sendiri (BYOK) dan model boleh diubah. Key disimpan dalam
localStorage peranti sahaja, dihantar ke Worker semasa generate,
tidak disimpan di server. Enjin pilihan gagal (kuota/key) automatik
fallback ke Llama dengan nota sebab. Kunci Gemini server tidak lagi
digunakan secara lalai.

Paparan token: Worker pulangkan usage sebenar dari Gemini
(usageMetadata), Claude (usage) dan Grok (usage); Llama anggaran
aksara/4. Frontend tunjuk token setiap generate pada mesej hasil
dan jumlah terkumpul setiap enjin dalam Tetapan, boleh reset.
Baki kuota sebenar provider tidak boleh disemak dengan API key
biasa, jadi paparan ialah penggunaan melalui app ini.
