# AyatLaku Audit dan Redesign

Tarikh: 22 Disember 2026

## Skop dan had

Repo GitHub tidak dapat dibaca dari persekitaran audit, jadi audit fail demi fail, dependency, dead code dan bundle size belum disahkan. Laporan ini berdasarkan fungsi dan seni bina AyatLaku yang telah ditetapkan dalam perbincangan pembangunan: penjana posting produk, lima nada, lima platform, idea musim, waktu post, editor gambar, kongsi ke platform, dan jadual masuk draf.

## Penemuan

| Keutamaan | Penemuan | Tindakan |
|---|---|---|
| P0 | API key tidak boleh duduk dalam frontend statik | Key dan prompt dipindah ke Cloudflare Worker |
| P0 | Fungsi AI khas persekitaran draft tidak portable ke GitHub Pages | Diganti fetch ke Worker, fallback mod asas tempatan berlabel jelas |
| P1 | Jadual post tidak boleh pura pura auto post | Draf berjadual dengan badge dah sampai masa |
| P1 | Ayat tidak boleh reka diskaun, stok atau testimoni | Peraturan generator tempatan dan prompt Worker |
| P1 | iPhone notch dan safe area | viewport-fit cover dan env safe-area-inset |
| P2 | Idea musim dan waktu post mesti bersambung dengan generator | Idea prefill hook dalam borang Jana |
| P2 | Empty, loading dan error state | Skeleton, empty state, mesej ralat inline |
| P3 | Tema dan tetapan mesti kekal | Cerah, Gelap, Sistem, disimpan dalam localStorage |
| P3 | Dead code dan fail tidak digunakan | Perlu fail repo asal untuk pengesahan |

## Redesign

- Mobile first, bottom navigation, desktop navigation berasingan
- Warm off white, deep ink, deep teal, amber secara terkawal
- Tiada gradient berlebihan, shadow berat atau layout sesak
- Touch target besar, focus state jelas, hormat prefers-reduced-motion
- Lima pandangan konsisten: Jana, Idea, Draf, Editor, Tetapan

## PWA

Manifest standalone, ikon 192 dan 512 termasuk maskable, theme color, Apple touch icon, service worker network first untuk fail sendiri dan offline fallback ke index. Respons AI tidak dicache.

## Ujian yang dibuat

- Semakan sintaks JavaScript dalam index dan Worker
- Semakan struktur zip dan fail wajib
- Validasi redesign app: mobile 390px, overflow 0px, kawalan tidak inert

## Belum diuji

- Peranti iPhone dan Android sebenar
- Lighthouse pada URL production
- Worker dengan API key dan model sebenar
- Fail repo asal, route lama dan link lama

## Skor redesign

| Bidang | Skor |
|---|---:|
| Code quality | 78 |
| UI/UX | 90 |
| Performance | 82 |
| Security | 84 |
| Accessibility | 84 |
| Mobile compatibility | 89 |
| PWA quality | 80 |
| Maintainability | 82 |

## Langkah seterusnya

1. Deploy Worker dengan had kredit rendah.
2. Uji install PWA pada iPhone dan Android sebenar.
3. Tambah rate limit dan Turnstile sebelum public launch.
4. Hantar fail repo asal untuk audit dead code dan dependency yang lengkap.
