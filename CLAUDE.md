# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Gambaran Umum

Situs e-learning statis (bahasa Indonesia) untuk relawan Information Management Cell PMI, di-hosting di GitHub Pages (`.nojekyll`, tanpa proses build). HTML/CSS/JS vanilla; Markdown di-render di sisi klien dengan marked.js dari CDN. Situs: <https://indrautomoputra.github.io/elearning-im/>

## Menjalankan

Tidak ada script build, lint, atau test. Sajikan root repo lewat HTTP (fetch file `.md` gagal jika dibuka via `file://`):

```bash
python -m http.server 8000
```

`playwright` adalah satu-satunya dependency (di `package.json`) untuk pengecekan browser sesekali; belum ada file test di repo.

## Arsitektur

- **Halaman = shell HTML + sumber Markdown.** Setiap `topics/<slug>.html` adalah shell layout (header, sidebar, breadcrumb, footer). Saat runtime, [assets/js/main.js](assets/js/main.js) mengambil slug dari nama file HTML, melakukan fetch `topics/<slug>.md` (atau `index.md` untuk beranda), me-render-nya dengan marked, dan fallback ke salinan inline `<script type="text/markdown" data-slug="<slug>">` di HTML jika fetch gagal. **Mengubah konten berarti memperbarui file `.md` dan, jika ada, salinan fallback inline di `.html`** agar keduanya tidak berbeda. `ojt-di-posko.html` tidak punya `.md` dan hanya memakai konten inline.
- `BASE_PATH` (`./` atau `../`) dihitung dari lokasi `main.js`, sehingga halaman berfungsi di root maupun di `topics/`.
- Saat render, em dash (`—`) dihapus dan checkbox task-list GFM diaktifkan kembali. Lalu `structureContent()` menyusun ulang HTML: `---` dihapus, `# judul` + paragraf pertama jadi `.page-head`, dan setiap `## bagian` dibungkus `<section class="sec" data-kind="...">`. `data-kind` ditebak dari teks heading lewat `SECTION_KINDS` (mis. "Kapan Harus Eskalasi" → `escalate`) dan dipakai CSS untuk gaya per bagian. Mengganti judul heading standar bisa menghilangkan gayanya.
- **Satu daftar halaman: array `PAGES` di `main.js`.** Sidebar, breadcrumb, navigasi sebelum/berikutnya (hanya entri dengan `num`), dan pencarian (hanya mencocokkan judul) semuanya membacanya. Menambah halaman = tambah satu entri di sana.
- marked.js disimpan lokal di `assets/js/marked.min.js` (bukan CDN) agar fallback offline jalan. Setiap `<head>` punya skrip satu baris yang memasang tema gelap dari `localStorage` sebelum render (mencegah kedip putih); salin ke halaman baru.
- `404.html` memakai alamat absolut `/elearning-im/...` karena GitHub Pages menampilkannya di alamat bertingkat mana pun.
- **Grafik** adalah SVG di `assets/img/grafik-*.svg`, masing-masing dengan pasangan `-dark.svg`. Grafik disisipkan di Markdown topik tepat di bagian yang dijelaskannya, sebagai satu baris `<figure class="chart"><img class="chart-light" …><img class="chart-dark" …></figure>`. CSS `.chart` menampilkan versi yang sesuai tema; `structureContent()` membungkus tiap gambar dengan link ke SVG-nya (buka penuh/zoom di ponsel). Isi grafik harus sama dengan teks topiknya; kalau teks diubah, ubah `tools/charts.js` lalu `npm run charts` (menulis terang dan gelap sekaligus). Template unduhan dibuat ulang dengan `npm run templates` (`tools/templates.js`).
- **Template unduhan** ada di `assets/templates/` (SitRep .docx; 4W + Impact Tracker + Dashboard .xlsx, contoh data Gempa Sulteng 16 Jun 2026), ditautkan dari topik 06. Angka di SitRep harus sama dengan hasil rumus Dashboard (14 titik, 1 meninggal, 8 luka, 27 rumah rusak setelah duplikat dibuang).
- **Standar spasi** ada di `tokens.css`: skala `--space-1…16` (kelipatan 4px), `--section-gap` (jarak antar section: 48px, ponsel 32px), `--section-head-gap` (judul section → isi: 24px), `--gutter` (tepi: 32px, ponsel 16px). Pakai token ini, jangan angka bebas.
- CSS: `tokens.css` (design tokens: warna, font, spacing, shadow) → `main.css` (layout, header, sidebar, responsif) → `style.css` (komponen: kartu, kalkulator PIN, callout, hero). Gunakan tokens; pastikan mode terang dan gelap tetap terbaca (pilihan tema disimpan di localStorage).
- Kalkulator PIN: markup-nya di dalam Markdown `05-pin-prioritas.md`, sedangkan fungsi `pinCalc()` ada di `<script>` biasa di `05-pin-prioritas.html`. `pinCalc()` menulis ulang seluruh tabel, jadi input di dalam tabel harus memakai `onchange`, bukan `oninput` (kalau tidak, fokus hilang setiap ketikan). Sektor dengan `daily: true` dikali durasi; shelter/MCK tidak.

## Konvensi Konten

Halaman topik mengikuti kerangka tetap (lihat README): Kapan Topik Ini Dipakai, Yang Harus Kamu Bisa Lakukan, Gambaran Singkat, Langkah Kerja, Contoh Lapangan, Tugas Praktik OJT, Output Minimum, Checklist Cepat, Kesalahan Umum (tabel), Kapan Harus Eskalasi, Grafik atau Visual Terkait, Catatan untuk Pendamping, Ringkasan Cepat. Tulis dalam bahasa Indonesia yang sederhana dan praktis dari sudut pandang relawan di posko, jelaskan jargon, dan selalu sertakan kapan harus eskalasi ke IM senior. Setiap halaman HTML wajib punya aksesibilitas dasar (skip-link, HTML semantik).
