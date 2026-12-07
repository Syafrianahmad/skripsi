# Design System

Dokumen ini merangkum token dan aturan supaya kode tidak menebak. Tampilan yang berlaku adalah kode di `src/` (`styles.css` dan komponen).

**Dial (antislop):** ENERGY 2 / RHYTHM 3 / MOTION 2.
**Motif identitas:** pola kawung halus (titik emas dan elips tipis) di pita biru atas, logo berupa ubin amber dengan huruf Ra navy, dan aksara Jawa "ꦫꦶꦁꦏꦼꦱꦤ꧀" (ringkesan) di hero. Satu aksen: amber.

**Logo (`.brand-mark`):** SVG inline di `src/components/Header.tsx`, `viewBox` 0 0 256 256. Ubin `#F59E0B` dengan radius 56 (sekitar 22%), huruf Ra `#13294B` sebagai path (bukan teks font). Ukuran 34 px; 28 px di bawah 768 px; 26 px di bawah 360 px. Berkas `public/favicon.svg` dan `public/apple-touch-icon.png` memakai gambar yang sama.

## Alasan keputusan (satu baris tiap)

- **Biru tua + amber:** biru tua memberi kesan arsip/akademik; amber menandai satu hal penting per layar (soroti, aktif).
- **Terang sebagai awal, gelap tersedia:** penonton membaca teks panjang; gelap mengikuti sistem pengguna.
- **Tiga tipografi:** judul tegas (Schibsted Grotesk), isi sangat terbaca (Atkinson Hyperlegible), angka dan token model monospace (IBM Plex Mono) agar `<extra_id_0>` dan skor terlihat sebagai data.
- **Kartu putus-putus untuk baseline:** baseline bukan model, jadi bentuknya berbeda.
- **Hero gelap, konten terang yang menimpa hero (`--pull`, 48 sampai 72px sesuai lebar layar):** memberi titik fokus dan kedalaman tanpa dekorasi tambahan.

## Token warna

| Token | Terang | Gelap | Fungsi |
|---|---|---|---|
| `--bg` | `#F8FAFC` | `#0B1220` | latar halaman |
| `--surface` | `#FFFFFF` | `#111A2E` | kartu |
| `--surface-2` | `#F1F5F9` | `#0E1628` | panel sekunder, kolom keluaran |
| `--sel` | `#E9EEF5` | `#1E2A44` | item terpilih, trek tab |
| `--ink` | `#0F172A` | `#E2E8F0` | teks utama |
| `--ink-2` | `#334155` | `#CBD5E1` | teks sekunder |
| `--muted` | `#475569` | `#94A3B8` | keterangan |
| `--border` | `#CBD5E1` | `#2A3650` | garis kartu |
| `--border-soft` | `#E2E8F0` | `#1E293B` | pemisah halus |
| `--primary` | `#1E3A5F` | `#93C5FD` | tautan, seri Hybrid |
| `--hl-bg` / `--hl-line` | `#FFE4E6` / `#E11D48` | `rgba(244,63,94,.28)` / `#FB7185` | sorot bagian yang beda dari referensi |
| `--good` | `#166534` | `#4ADE80` | kenaikan positif |
| `--focus` | `#B45309` | `#F59E0B` | cincin fokus (amber `#F59E0B` hanya 2.15:1 di atas putih) |
| `--heat` | `#1E3A5F` | `#2563EB` | warna peta panas, dicampur ke `--surface` lewat `color-mix()` |
| `--series-murni` | `#EA580C` | `#FED7AA` | seri grafik Murni (garis putus-putus) |
| `--series-gtrans` | `#3B0764` | `#8250F2` | seri grafik GTrans (garis titik-titik) |

Tetap (tidak berubah per tema): hero `#13294B`, teks hero `#FFFFFF`/`#CBD5E1`, aksen `#F59E0B` (logo, fokus di dalam band biru) dan `#FBBF24` (angka kunci di hero).

Kontras seri (angka dari komentar di `src/styles.css`, bukan hasil ukur ulang dokumen ini): terang, Murni 3,56:1 dan GTrans 14,99:1 terhadap `#fff`, Murni terhadap GTrans 4,21:1. Gelap, Murni 12,8:1 dan GTrans 3,62:1 terhadap `#111a2e`, Murni terhadap GTrans 3,54:1. Murni dan GTrans memenuhi >= 3:1 terhadap permukaan di kedua tema. Keputusan audit: kontras Hybrid (`--primary`) terhadap seri lain boleh di bawah 3:1, karena pembedanya garis solid dan penanda segitiga. Tiga warna tidak mungkin saling >= 3:1 sekaligus di latar putih, jadi pola dan bentuk adalah pembeda wajib.

Aturan: maksimal 2-3 warna inti + 1 aksen. Warna tidak pernah menjadi satu-satunya pembeda: garis Murni putus-putus (`6 5`), GTrans titik-titik (`2 3`), Hybrid solid; penanda Murni lingkaran, GTrans kotak, Hybrid segitiga (`MODEL_DASH` dan `MODEL_SHAPE` di `src/components/models.ts`); label langsung di ujung garis. Sorotan beda (`--hl-bg`, `<mark class="diff">`) wajib punya penanda non-warna: garis bawah 2px (`inset 0 -2px`), dan `<span class="sr-only">` berisi `demo.diffMarker` ("(beda)") di setiap sorotan. Legenda di bawah kolom punya tambahan sr-only `demo.diffLegend`. Peta panas selalu mencetak angkanya di dalam sel; warna hanya mengulang angka itu.

## Tipografi

| Peran | Font | Ukuran | Catatan |
|---|---|---|---|
| H1 hero | Schibsted Grotesk 800 | `clamp(38px, 6vw, 54px)`, line-height 1.04, `-0.03em` | `max-width: 14ch` |
| H1 halaman Hasil | Schibsted Grotesk 800 | `clamp(34px, 7vw, 48px)`, line-height 1.05 | |
| H2 bagian | Schibsted Grotesk 800 | 34 (bagian), 22 (kartu grafik), 18 (panel) | `-0.02em` |
| Isi | Atkinson Hyperlegible 400/700 | 16/1.55, teks Jawa 16/1.75-1.8 | `lang="jv"` pada teks Jawa |
| Angka, token, skor | IBM Plex Mono 400/500 | 14-40 | |
| Aksara Jawa | Noto Sans Javanese 400 | 48 (hero) | hiasan, `aria-hidden` bila tidak bermakna. Logo tidak memakai font (lihat Motif) |

Panjang baris isi maksimal 70 karakter. Minimum teks 13px untuk keterangan; label sumbu grafik dan tag 12px (E2E memeriksa font SVG efektif >= 12px).

## Tata letak dan bentuk

- Lebar maksimum 1200px, padding samping 24px (`.container`). Di bawah 360px header memakai 16px; di bawah 480px `.chart-card`, `.side-card`, `.tool-col` memakai 20px dan `.picker` 16px 20px.
- Jarak antar bagian: `clamp(40px, 6vw, 72px)` (Demo, `--space-section`), 32px (Hasil).
- Radius: kartu 14-16px, tombol/tab 7-10px, chip dan sakelar 999px (hanya kontrol kecil). Tidak semua elemen pill.
- Elevasi: hanya kartu alat peringkas (`.tool`, `0 12px 32px -12px rgba(19,41,75,.28)`) dan kartu skor (`.score-card`, `0 10px 28px -14px rgba(19,41,75,.3)`) yang mengambang; sisanya border.
- Target tap minimal 44px.

### Breakpoint

Variabel CSS tidak bisa dipakai di kondisi `@media`, jadi nilainya ditulis literal di `src/styles.css` dan dicatat di sini. Daftar ini per 2026-10-14; tambahkan baris bila `@media` baru ditulis. Batas di bawah ditulis `767.98px` dan `479.98px`, `359.98px` (bukan 767, 479, 359) supaya pasangan `min-width` 768 dan 480 tidak menyisakan celah desimal.

| Kondisi `@media` | Dipakai untuk |
|---|---|
| `(max-width: 767.98px)` | tab model muncul dan hanya satu kartu model tampil; baris tabel temuan jadi kartu; pratinjau akordeon disembunyikan; header jadi dua baris di bawah 768px: baris 1 merek, bahasa, dan tema; baris 2 tiga tautan berbagi satu baris penuh (`.nav-links` menjadi `display: contents`). `.tool-body` satu kolom; `.tool-col-out` pindah ke bawah |
| `(max-width: 479.98px)` | padding `.chart-card`, `.side-card`, `.tool-col` 20px; `.picker` 16px 20px |
| `(max-width: 379.98px)` | teks `.tab` 13px, padding tabel tab grafik dirapatkan, baris Pengaturan jadi label di atas nilai (selain aturan header yang sudah ada) |
| `(max-width: 359.98px)` | header di 320px: padding samping 16px, merek 14px, logo 26px |
| `(min-width: 480px)` | `.score-cards` 2 kolom; `.heat-summary` 3 kolom (di bawah itu 1, tidak pernah 2) |
| `(min-width: 768px)` | `.hero-stats` 4 kolom (di bawah itu 2x2); `.config-groups` 2 kolom (2x2) |
| `(min-width: 1280px)` | `.score-cards` 4 kolom |
| `(hover: hover)` | efek hover (chip, `.picker-select`, pilihan di kotak cari, `.score-card`, tautan nav, baris tabel, `.stat-link`) hanya untuk pointer |
| `(forced-colors: active)` | tab terpilih memakai `Highlight`; chip, segmented, dan tombol bahasa terpilih mendapat outline; bar memakai outline |
| `(prefers-reduced-motion: reduce)` | matikan semua animasi dan transisi |

Aturan header mobile: di bawah 768px header dua baris (lihat tabel). Tinggi header diukur sekitar 105 px pada semua lebar di bawah 768px (ukuran audit, belum diukur ulang di dokumen ini). E2E menjaga batas 120 px untuk lebar 767 px ke bawah (`e2e/responsive.e2e.ts`, konstanta `HEADER_MAX`).

Tanpa breakpoint: halaman Hasil satu kolom penuh. Tabel temuan menjadi kartu di bawah 768px (CSS saja, satu DOM). Grafik punya lebar minimum di dalam `.chart-scroll` yang bisa digulir: 680px untuk kurva (viewBox 680), 640px untuk grafik latihan (viewBox 640). Peta panas sebaran punya `min-width: 560px` di dalam `.table-wrap`. Di bawah lebar itu isi tidak mengecil, cukup digulir.

## Komponen

| Komponen | Aturan |
|---|---|
| Header/nav | tautan hanya ke halaman/bagian yang ada; item aktif latar putih 12%; sakelar ID/EN `aria-pressed`; tombol tema ber-`aria-label` sesuai bahasa aktif (`t.nav.themeToLight` / `themeToDark`) |
| Skip link | `<button class="skip-link">` pertama di urutan tab; memfokus `<main id="main" tabIndex={-1}>`. Jangan `href="#main"`, itu merusak hash route |
| Pemilih cerita (`StoryPicker`) | judul, kotak cari 48px + tombol acak 44x44, baris CONTOH, filter di kanan (turun bila sempit). Kotak cari (`StorySearch`): `combobox` + `listbox`, panah, Enter, Escape; daftar mengikuti filter; tanpa hasil ada pesan di wilayah `aria-live`. Cerita aktif: judul di atas cuplikan dan `#story-current` |
| Pil contoh | `<input type="radio">` sr-only di dalam `label.chip`, semua di satu `role="radiogroup"`; tag best/mid/worst berwarna lembut (hijau, indigo, merah) lewat `light-dark()`, kontras teks >= 4,5:1 di kedua tema, selalu dengan teks, bukan warna saja |
| Tombol aksi | `.btn-dashed` (nama kelas lama) bergaris **utuh** `1px solid var(--muted)`; garis putus-putus hanya untuk baseline Lead-2. Hover lembut hanya di perangkat berpointer, tekan `scale(0.97)`, nonaktif `opacity: 0.5`. Salin tautan yang gagal juga tampil sebagai teks (`.copy-note`) |
| Kartu model | urutan Hybrid, GTrans, Murni; kartu Hybrid border 2px `--primary`; bar skor `scaleX` dengan transisi `transform` 300 ms; skor dua desimal. Dari 768px ketiganya tampil bersamaan; di bawahnya `TabList` (nama, skor, bar mini) memilih satu, dan peran `tabpanel` hanya dipasang saat tab tampil |
| Toggle kata beda | label tampil "Sorot kata yang beda dari" + `.segmented` `aria-pressed` Referensi / Model lain |
| CTA hero (`.btn-hero`) | tombol sekunder bergaris di bawah statistik; menggulir dan memfokus `#alat` tanpa mengubah hash |
| Hero | kalimat yang dibuang dalam `<del class="cut">` (dicoret, opacity 0.6, animasi `dim` mati saat reduced motion); kalimat yang dipertahankan disorot `.keep`; tiap `<del>` diawali penanda sr-only "(dibuang)" / "(dropped)" |
| Sorotan beda-referensi | `--hl-bg` + garis bawah `--hl-line` 2px; sr-only `(beda)` di setiap sorotan; legenda di bawah kolom |
| Tabel temuan | satu `<table>` temuan x model (`caption` sr-only, peran ditulis eksplisit karena `display` berubah di ponsel). Tint sel per model `color-mix()` 10%; angka yang bisa diklik berupa `.stat-link` bergaris, >= 44x44, nama aksesibel diawali angka lalu model dan temuan; sel kosong "–" + sr-only "tidak ada" |
| Di balik layar | 5 `<details name="behind">` tanpa nomor, item pertama terbuka; pratinjau satu kalimat `aria-hidden`; chevron berputar; summary >= 48px (56px desktop) |
| Kartu baseline | border putus-putus, latar `--surface-2`, label "tanpa model" |
| Tab (`TabList.tsx`) | `role="tablist"` bernama, thumb geser selebar `1 / --tab-count` (2 atau 3 tab), garis bawah 3px `--primary` pada tab terpilih; panah kiri/kanan, Home, End berpindah dan memindah fokus (`nextTab` di `src/lib/chart.ts`). Tab terpilih `tabIndex={0}`, lainnya `-1`. Tabpanel tidak fokus-able, kecuali Pengaturan yang tidak punya isi fokus-able |
| Kartu pertama Hasil | satu kartu penuh, tab Grafik, Tabel (3 skenario + baris lead-2), Pengaturan (4 grup: Data, Model, Pelatihan, Evaluasi). Catatan keterbatasan penuh tepat di bawahnya; masthead menyebut baseline masih unggul |
| Kartu kurva | metrik `ROUGE-L / Loss` memakai `.segmented` + `aria-pressed` (bukan tablist bersarang), tampilan Grafik / Tabel memakai `TabList`. Loss memakai sumbu log 0,1 sampai 10 (`yLossLog`, `YAxisLog`) dengan catatan di bawah grafik; label seri kanan dijaga berjarak 18px (`spreadLabels`) |
| Peta panas sebaran | `<table>` 3x10, dua baris `<thead>` (grup "di bawah 0,5" dan "0,5 ke atas", lalu batas bawah rentang dengan rentang lengkap `sr-only`). Porsi warna `heatPercent` (10 sampai 98% dari hitungan tertinggi); sel 0 memakai `--sel` + `--muted`. Tiga kartu ringkasan di bawahnya |
| Rincian skenario | ROUGE-1, ROUGE-2, ROUGE-L diwarnai relatif per kolom (`scenarioHeatPercent`, 10 sampai 90%); baris lead-2 tidak diwarnai. Kotak warna model di depan nama (putus-putus untuk lead-2). Selisih sebagai chip hijau (positif) atau netral (0); kolomnya tidak disembunyikan di layar sempit |
| Teks di sel panas | `--ink` (gelap: `#F8FAFC`), putih mulai 69% (`isHeatDark`). Di tema terang porsi 64 sampai 68% di bawah 4,5:1 dengan kedua warna teks; data saat ini tidak jatuh di sana dan dijaga `distribution.test.ts` |
| Grafik SVG | `role="img"` + `aria-label` ringkas, `<title>` per titik, label langsung. Pembeda selain warna: pola garis (`MODEL_DASH`) dan bentuk penanda (`MODEL_SHAPE`). Angkanya ada di tab Tabel kartu yang sama (`ChartTable`). Koordinat SVG tetap titik (bukan koma) |
| Tabel | `<caption>`, `<th scope>`, `.table-wrap` (`role="region"`, `tabindex="0"`, label unik) dengan scroll horizontal di dalam kartu |

## Motion

- Durasi: 100ms (tekan), 150ms (hover), 200-300ms (masuk), 900ms (garis grafik). Easing keluar `cubic-bezier(.16,1,.3,1)`.
- Animasi masuk (`rv`) berurutan 60-80ms; scroll-reveal hanya bila `animation-timeline: view()` didukung.
- Hero: kalimat yang dibuang meredup, yang dipertahankan disorot amber; ada tombol putar ulang (disembunyikan saat reduced motion). Baris kaki kartu masuk pada 350 ms dan 400 ms.
- Animasi gerak memakai `transform` dan `opacity`. Pengecualian yang ada di kode: garis grafik (`.line`, `stroke-dashoffset`), transisi warna pada chip, baris tabel, dan `.lang-btn`. `prefers-reduced-motion: reduce` mematikan semuanya.

## Aksesibilitas

- Kontras: teks normal >= 4.5:1, teks besar >= 3:1. Diuji di kedua tema lewat axe pada E2E; node yang axe tandai "incomplete" tidak dihitung gagal (lihat `TESTING.md`).
- Fokus: `outline: 2px solid var(--focus); outline-offset: 2px` pada semua kontrol. Di band biru (`.masthead`) memakai `--accent` (#F59E0B); Skip link (`<button class="skip-link">`) berlatar `--accent-soft` dengan teks gelap 11,2:1, dan saat fokus mendapat outline putih 3px plus cincin gelap 5px (`box-shadow`). Pengecualian `outline: none`: `main` dan `section[tabindex='-1']` (target fokus programatik untuk seluruh wilayah). Jangan tambah pengecualian lain tanpa pengganti fokus.
- Area yang bisa digulir (`.chart-scroll`, `.table-wrap`) adalah tab stop dan punya cincin fokus sendiri.
- Forced colors (`@media (forced-colors: active)`): chip terpilih, `segmented` aktif, dan tombol bahasa aktif mendapat `outline: 2px solid Highlight`; tab terpilih memakai bar `Highlight`; sel peta panas mendapat border `CanvasText` (sel 0 `GrayText`); `.bar-fill` memakai outline `CanvasText`. Diperiksa E2E lewat computed style `outline-style`, bukan dengan mode Windows High Contrast sungguhan.
- Grafik di layar sempit: lebar minimum 680 px (640 px untuk grafik latihan) dan digulir di dalam kartu (`.chart-scroll`, `tabindex="0"`), supaya teks sumbu tetap terbaca.
- `overflow: hidden` hanya dipakai di `.sr-only`. Kontainer konten tidak memotong (`.tool` sudah tidak memotong). Kontainer yang menggulir diberi `position: relative`, karena elemen `.sr-only` di dalamnya harus tetap terpotong di dalam wadah yang menggulir.
- Region `role="status"` (polite) hanya untuk pesan "Tautan disalin" dan hitungan (satu region di `Summarizer`). Ganti bahasa tidak boleh membunyikannya; pesan dikosongkan saat bahasa berganti.
- Tautan eksternal: `rel="noopener noreferrer"`.

**Keputusan aksesibilitas yang diterima (2026-10-14):** (a) judul cerita Jawa di wilayah `role="status"` tidak diberi `lang="jv"`, karena kamus bertipe string dan judul diperlakukan seperti nama diri (pengecualian WCAG 3.1.2); judul di chip dan opsi select tetap `lang="jv"`. (b) Kartu model (`article`) tidak diberi nama aksesibel, karena h3 di dalamnya sudah cukup. (c) Tab yang tidak aktif tidak di-mount. (d) Tiga seri tidak mungkin saling 3:1 di latar putih, jadi pola, dash, dan bentuk penanda adalah pembeda wajib (lihat "Kontras seri" di atas). (e) Node `incomplete` axe untuk kontras (29 di beranda, 54 di Hasil) dicek manual, bukan dihitung gagal; lihat `TESTING.md`.

## Dilarang (anti-slop)

Gradien ungu-biru, glassmorphism di banyak elemen, ikon sparkle/robot, badge "AI Powered", em dash di teks, statistik atau testimoni tanpa sumber, kartu fitur identik, loading palsu, CTA generik ("Get Started", "Learn More").
