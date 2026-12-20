// Simulasi kasus: peserta MEMBUAT produk dari topik itu langkah demi langkah.
// Data per topik di window.SIM[slug]; mesin di window.renderSim. Dimuat oleh main.js di halaman topik.
// Jenis langkah: pick (klik baris tabel), form (isi kolom lewat pilihan), choice (pilih tindakan),
// number (hitung), order (urutkan). Skor = langkah yang benar saat dicek.
// Semua kasus memakai Gempa M6,7 Sulawesi Tengah (16 Juni 2026), sama dengan template di topik 05.
// `visual` (opsional) di setiap langkah = grafik pendukung yang tampil di atas soal; dibuat dengan helper V.

// Grafik kecil berbasis HTML/CSS (ikut tema terang/gelap). tone: 'hi' merah (masalah), 'ok' hijau, 'mute' abu.
const V = {
  num: (n) => Number(n).toLocaleString('id-ID'),
  bars(title, rows, o = {}) {
    const max = o.max || Math.max(...rows.map(r => r[1]));
    return `<figure class="sim-chart"><figcaption>${title}</figcaption>${rows.map(([label, v, tone]) =>
      `<div class="sim-bar-row ${tone || ''}"><span class="lbl">${label}</span><span class="track"><i style="width:${Math.max(2, (v / max) * 100)}%"></i></span><span class="val">${V.num(v)}${o.unit || ''}</span></div>`).join('')}${
      o.note ? `<p class="sim-chart-note">${o.note}</p>` : ''}</figure>`;
  },
  donut(title, value, total, label) {
    const r = 34, c = 2 * Math.PI * r, pct = value / total;
    return `<figure class="sim-chart sim-donut"><figcaption>${title}</figcaption><div class="sim-donut-row"><svg viewBox="0 0 80 80" width="104" height="104" role="img" aria-label="${value} dari ${total}"><circle cx="40" cy="40" r="${r}" class="d-bg"/><circle cx="40" cy="40" r="${r}" class="d-fg" stroke-dasharray="${(pct * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle">${Math.round(pct * 100)}%</text></svg><p>${label}</p></div></figure>`;
  },
  kpis(items) {
    return `<div class="sim-kpis">${items.map(([label, v, tone]) => `<div class="sim-kpi ${tone || ''}"><strong>${typeof v === 'number' ? V.num(v) : v}</strong><span>${label}</span></div>`).join('')}</div>`;
  },
  flow(items) {
    return `<div class="sim-flow">${items.map(t => `<span>${t}</span>`).join('<i aria-hidden="true">→</i>')}</div>`;
  },
  board(cols, card, at) {
    return `<figure class="sim-chart"><figcaption>Papan Kanban</figcaption><div class="sim-board">${cols.map((c, k) =>
      `<div class="col"><b>${c}</b>${k === at ? `<span class="card">${card}</span>` : ''}</div>`).join('')}</div></figure>`;
  },
};

window.SIM = {
  '01-memahami-im': {
    title: 'Simulasi: Hari Pertama di IM Cell',
    intro: 'Hari pertamamu di IM Cell posko gempa Sulteng. Laporan pengungsi berdatangan dari banyak sumber. Tugasmu: atur rutinitas, cek data, dan putuskan angka mana yang aman dipakai.',
    steps: [
      { part: 'Rutinitas', type: 'order', title: 'Susun siklus kerja harian',
        brief: 'Pendamping minta kamu menuliskan rutinitas IM Cell di papan posko. Urutkan dari pagi ke malam.',
        items: ['Pagi: kumpulkan data dari sektor', 'Siang: olah dan cek data', 'Sore: susun dan kirim laporan', 'Malam: backup data'],
        why: 'Siklus harian IM: kumpulkan pagi, olah siang, laporkan sore, backup malam. Backup penting karena listrik dan laptop di posko sering bermasalah.' },
      { part: 'Cek data', type: 'pick', title: 'Temukan red flags',
        visual: V.bars('Pengungsi per lokasi, laporan pagi ini', [['Posko Bora', 1000], ['Posko Tondo', 347], ['Desa Kamarora A', 2000], ['Posko Talise', 512], ['Kec. Palolo', 5000]], { unit: ' jiwa', note: 'Bandingkan angkanya, lalu lihat juga kolom Update dan Sumber di tabel.' }),
        brief: 'Ini rekap pengungsi yang masuk pagi ini. Klik semua baris yang mencurigakan (red flag).',
        cols: ['Lokasi', 'Pengungsi', 'Update', 'Sumber'],
        rows: [
          ['Posko Bora', '1.000 jiwa', 'Angkanya sama sejak 4 hari', 'Satu sumber'],
          ['Posko Tondo', '347 jiwa', 'Tadi pagi', 'Posko + kantor desa'],
          ['Desa Kamarora A', '2.000 jiwa', 'Tanpa tanggal', 'Pesan berantai WhatsApp'],
          ['Posko Talise', '512 jiwa', 'Kemarin sore', 'Posko + BPBD'],
          ['Kec. Palolo', '5.000 jiwa', 'Hari ini', 'Satu sumber; data desa hanya 2.100'],
        ],
        a: [0, 2, 4],
        why: 'Red flag: angka bulat yang tidak berubah berhari-hari (Bora), tanpa tanggal dan sumber tidak jelas (Kamarora A), dan angka jauh di atas data wilayah sekitarnya dari satu sumber (Palolo).' },
      { part: 'Cek data', type: 'choice', title: 'Triangulasi',
        visual: V.bars('Posko Tondo menurut 3 sumber', [['BPBD', 1500], ['Posko', 1450], ['Kecamatan', 1520]], { unit: ' jiwa' }),
        brief: 'Data pengungsi Posko Tondo dari tiga sumber: BPBD 1.500 jiwa, posko 1.450 jiwa, kecamatan 1.520 jiwa. Selisih terbesarnya sekitar 4,8%.',
        o: ['Pakai, selisihnya di bawah 5%', 'Jangan pakai, tunggu angkanya sama persis', 'Pakai angka tertinggi supaya aman', 'Eskalasi ke pendamping'],
        a: 0, why: 'Selisih di bawah 5% antar 3 sumber berarti datanya konsisten. Pakai, dan tulis sumbernya. Investigasi baru perlu kalau selisihnya di atas 20%.' },
      { part: 'Cek data', type: 'choice', title: 'Angka yang bertentangan',
        visual: V.bars('Kec. Palolo menurut 2 sumber', [['Sumber A', 5000, 'hi'], ['Sumber B', 2000]], { unit: ' jiwa', note: 'Selisihnya 3.000 jiwa, lebih dari dua kali lipat.' }),
        brief: 'Untuk Kec. Palolo, satu sumber bilang 5.000 pengungsi, sumber lain 2.000. SitRep harus terkirim sore ini.',
        o: ['Pakai 5.000 karena lebih aman berlebih', 'Ambil rata-ratanya, 3.500', 'Jangan dipakai dulu; tulis "belum terverifikasi" dan eskalasi ke pendamping', 'Hapus Palolo dari laporan'],
        a: 2, why: 'Selisih di atas 20% tidak boleh langsung dipakai, apalagi dirata-rata. Tulis bahwa angkanya belum terverifikasi dan eskalasi, karena ini tanda data perlu dicek ulang.' },
      { part: 'Data pribadi', type: 'choice', title: 'Permintaan wartawan',
        brief: 'Seorang wartawan minta daftar pengungsi Posko Talise, lengkap dengan nama dan nomor HP, untuk liputan.',
        o: ['Kirim, kan untuk informasi publik', 'Kirim tanpa kolom nomor HP', 'Jangan berikan data mentah; tawarkan angka ringkasan dan tanya pendamping', 'Suruh wartawan foto sendiri di posko'],
        a: 2, why: 'Data berisi nama dan nomor HP pengungsi tidak boleh keluar dari IM Cell. Untuk publik cukup angka ringkasan. Kalau ragu, tanya pendamping atau IM Coordinator.' },
    ],
    product: V.bars('Pengungsi per lokasi: status verifikasi', [['Posko Tondo', 1500, 'ok'], ['Posko Talise', 512, 'ok'], ['Posko Bora', 1000, 'hi'], ['Desa Kamarora A', 2000, 'hi'], ['Kec. Palolo (?)', 5000, 'hi']], { unit: ' jiwa', note: 'Hijau = terverifikasi, merah = red flag / belum terverifikasi.' }) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>CATATAN VERIFIKASI</span><span>17 Juni 2026</span></div>
        <h4>Data pengungsi pagi ini</h4>
        <table><thead><tr><th>Lokasi</th><th>Angka</th><th>Status</th></tr></thead><tbody>
          <tr><td>Posko Tondo</td><td>±1.500 jiwa (3 sumber)</td><td>Terverifikasi</td></tr>
          <tr><td>Posko Talise</td><td>512 jiwa</td><td>Terverifikasi</td></tr>
          <tr><td>Posko Bora</td><td>1.000 jiwa</td><td>Red flag: cek ulang ke posko</td></tr>
          <tr><td>Desa Kamarora A</td><td>2.000 jiwa</td><td>Red flag: cari sumber resmi</td></tr>
          <tr><td>Kec. Palolo</td><td>2.000 atau 5.000?</td><td>Belum terverifikasi, sudah dieskalasi</td></tr>
        </tbody></table>
        <p><strong>Rutinitas:</strong> pagi kumpulkan · siang olah · sore laporkan · malam backup.</p>
      </div>`,
  },

  '02-setup-orientasi-sistem': {
    title: 'Simulasi: Menata Folder di Hari Pertama',
    intro: 'Kamu baru dapat akses SharePoint IM Cell. Folder latihanmu masih berantakan. Rapikan nama file dan simpan setiap file di tempat yang benar.',
    steps: [
      { part: 'Nama file', type: 'choice', title: 'Beri nama file SitRep',
        brief: 'Kamu menyimpan SitRep harian tanggal 17 Juni 2026, versi pertama. Nama file mana yang benar?',
        o: ['SitRep final banget.docx', '2026-06-17_SitRep_Harian_v1.docx', 'sitrep_17juni(2).docx', 'Harian-SitRep-terbaru.docx'],
        a: 1, why: 'Format standar: YYYY-MM-DD_Tipe_Deskripsi_v{N}.ext. Tanggal di depan membuat file urut otomatis, dan nomor versi mencegah "final", "final2", "final banget".' },
      { part: 'Folder', type: 'form', title: 'Simpan file di folder yang tepat',
        brief: 'Ada 4 file di desktopmu. Pilih folder untuk masing-masing.',
        fields: [
          { label: 'Data pengungsi kiriman sektor kesehatan (belum dicek)', o: ['01_Data/Incoming', '01_Data/Cleaned', '01_Data/Archive', '02_Analysis/SitRep'], a: 0 },
          { label: 'Data pengungsi yang sudah kamu bersihkan', o: ['01_Data/Incoming', '01_Data/Cleaned', '01_Data/Archive', '02_Analysis/SitRep'], a: 1 },
          { label: 'Data minggu lalu yang sudah tidak dipakai', o: ['01_Data/Incoming', '01_Data/Cleaned', '01_Data/Archive', '02_Analysis/SitRep'], a: 2 },
          { label: 'SitRep harian hari ini', o: ['01_Data/Incoming', '01_Data/Cleaned', '01_Data/Archive', '02_Analysis/SitRep'], a: 3 },
        ],
        why: 'Incoming = data mentah apa adanya, Cleaned = sudah dibersihkan dan siap olah, Archive = data lama. Laporan jadi disimpan di 02_Analysis.' },
      { part: 'Folder', type: 'choice', title: 'Membersihkan data',
        brief: 'File di Incoming banyak salah ketik nama desa. Kamu mau memperbaikinya.',
        o: ['Edit langsung di folder Incoming', 'Salin ke Cleaned dulu, lalu perbaiki salinannya', 'Hapus file lalu minta kirim ulang', 'Pindahkan ke Archive'],
        a: 1, why: 'Jangan edit file di Incoming. Data mentah harus tetap utuh, supaya kalau ada kesalahan saat membersihkan, kamu bisa mulai lagi dari aslinya.' },
      { part: 'Tugas', type: 'order', title: 'Gerakkan kartu tugas',
        brief: 'Kamu mengerjakan kartu "Update 4W Matrix" di GitHub Kanban. Urutkan kolom yang dilewati kartu ini.',
        items: ['To Do', 'In Progress', 'Review', 'Done'],
        why: 'Kartu bergerak dari To Do → In Progress (sedang dikerjakan) → Review (dicek pendamping) → Done. Jangan langsung ke Done tanpa review.' },
      { part: 'Tugas', type: 'choice', title: 'Akses belum ada',
        brief: 'Sudah 1x24 jam, akses SharePoint-mu belum juga aktif.',
        o: ['Tunggu saja', 'Pinjam akun teman', 'Eskalasi ke pendamping', 'Simpan semua file di laptop pribadi'],
        a: 2, why: 'Akses yang belum aktif setelah 1x24 jam adalah alasan eskalasi. Meminjam akun teman melanggar keamanan data.' },
    ],
    product: V.board(['To Do', 'In Progress', 'Review', 'Done'], 'Update 4W Matrix', 3) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>STRUKTUR FOLDER</span><span>SharePoint IM Cell</span></div>
        <pre class="sim-tree">IM-Cell/
├── 01_Data/
│   ├── Incoming/   ← 2026-06-17_Pengungsi_Kesehatan_v1.xlsx
│   ├── Cleaned/    ← 2026-06-17_Pengungsi_Bersih_v1.xlsx
│   └── Archive/    ← 2026-06-10_Pengungsi_v3.xlsx
└── 02_Analysis/
    └── SitRep/     ← 2026-06-17_SitRep_Harian_v1.docx</pre>
        <p><strong>Kanban:</strong> Update 4W Matrix → To Do → In Progress → Review → Done.</p>
      </div>`,
  },

  '03-tools-operasional': {
    title: 'Simulasi: Triase Data dan Pilih Alat',
    intro: 'Pagi ini masuk beberapa data sekaligus, dan kamu cuma punya waktu sampai siang. Tentukan mana yang diolah duluan, lalu pilih alat yang tepat untuk tiap tugas.',
    steps: [
      { part: 'Triase', type: 'form', title: 'Tentukan prioritas data',
        brief: 'Beri prioritas untuk setiap data yang masuk.',
        fields: [
          { label: 'Data pengungsi hari ini dari posko, lengkap 5 kecamatan', o: ['Prioritas 1', 'Prioritas 2', 'Prioritas 3'], a: 0 },
          { label: 'Data sekolah rusak dari dinas, kemarin, baru 3 dari 5 kecamatan', o: ['Prioritas 1', 'Prioritas 2', 'Prioritas 3'], a: 1 },
          { label: 'Data jumlah penduduk BPS tahun 2020', o: ['Prioritas 1', 'Prioritas 2', 'Prioritas 3'], a: 2 },
        ],
        why: 'Cek relevansi, aktualitas, kredibilitas, dan kelengkapan. Data pengungsi hari ini relevan dan lengkap: olah segera. Data sekolah belum lengkap: setelahnya. Data BPS 2020 tidak baru tapi berguna sebagai pembanding: simpan sebagai referensi.' },
      { part: 'Pilih alat', type: 'form', title: 'Alat untuk setiap tugas',
        brief: 'Pilih alat yang paling tepat.',
        fields: [
          { label: 'Membuat formulir survei pengungsi untuk enumerator', o: ['KoboToolbox', 'Excel', 'QGIS', 'Power BI'], a: 0 },
          { label: 'Membersihkan dan merekap data per kecamatan', o: ['KoboToolbox', 'Excel', 'QGIS', 'Power BI'], a: 1 },
          { label: 'Peta sebaran posko dan buffer 1 km dari sungai', o: ['KoboToolbox', 'Excel', 'QGIS', 'Power BI'], a: 2 },
          { label: 'Dashboard untuk briefing Manajer Operasi', o: ['KoboToolbox', 'Excel', 'QGIS', 'Power BI'], a: 3 },
        ],
        why: 'Kobo untuk mengumpulkan data, Excel untuk mengolah, QGIS untuk peta dan analisis spasial, Power BI untuk dashboard.' },
      { part: 'Alur', type: 'order', title: 'Alur data antar alat',
        brief: 'Urutkan perjalanan data dari lapangan sampai jadi dashboard.',
        items: ['KoboToolbox: data masuk dari lapangan', 'Excel: data dibersihkan dan diolah', 'QGIS: data dipetakan', 'Power BI: data jadi dashboard'],
        why: 'Data masuk lewat Kobo, dibersihkan di Excel, dipetakan di QGIS, lalu ditampilkan di Power BI.' },
      { part: 'Alur', type: 'choice', title: 'Rancang dashboard',
        brief: 'Manajer Operasi minta dashboard untuk briefing pagi. Rancangan mana yang paling tepat?',
        o: ['Semua data dalam satu halaman agar lengkap', 'Satu dashboard untuk satu tujuan: situasi pengungsi hari ini', 'Banyak warna supaya menarik', 'Tabel mentah tanpa grafik'],
        a: 1, why: 'Satu dashboard = satu tujuan. Pembaca di briefing hanya punya beberapa detik untuk menangkap pesannya.' },
    ],
    product: V.flow(['KoboToolbox<small>kumpulkan</small>', 'Excel<small>olah</small>', 'QGIS<small>petakan</small>', 'Power BI<small>tampilkan</small>']) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>RENCANA KERJA HARI INI</span><span>17 Juni 2026</span></div>
        <table><thead><tr><th>Data / tugas</th><th>Prioritas</th><th>Alat</th></tr></thead><tbody>
          <tr><td>Rekap pengungsi 5 kecamatan</td><td>1</td><td>Excel</td></tr>
          <tr><td>Peta sebaran posko</td><td>1</td><td>QGIS</td></tr>
          <tr><td>Dashboard briefing pagi</td><td>1</td><td>Power BI</td></tr>
          <tr><td>Data sekolah rusak</td><td>2</td><td>Excel</td></tr>
          <tr><td>Data penduduk BPS 2020</td><td>3 (referensi)</td><td>-</td></tr>
        </tbody></table>
      </div>`,
  },

  '04-relawan-lokal': {
    title: 'Simulasi: Sehari Jadi Penghubung Data',
    intro: 'Kamu relawan lokal di Kab. Sigi. Tim IM Pusat bekerja dari jauh dan mengandalkanmu untuk data dari lapangan hari ini.',
    steps: [
      { part: 'Rutinitas', type: 'order', title: 'Atur harimu',
        brief: 'Urutkan tugasmu hari ini dari pagi sampai malam.',
        items: ['Pagi: cek pesan tim IM Pusat, data apa yang dibutuhkan', 'Siang: koordinasi enumerator di lapangan', 'Sore: kumpulkan data, cek kelengkapan, kirim', 'Malam: laporkan kendala ke tim IM Pusat'],
        why: 'Mulai dari kebutuhan tim IM, pastikan enumerator bekerja, kirim data sore hari, dan tutup dengan laporan kendala.' },
      { part: 'Cek data', type: 'pick', title: 'Cek kelengkapan data',
        brief: 'Tim IM Pusat mengirim file rekap per desa. Klik semua baris yang belum lengkap.',
        cols: ['Desa', 'KK', 'Jiwa', 'Kebutuhan utama'],
        rows: [
          ['Bora', '120', '480', 'Air bersih'],
          ['Kamarora A', '85', '', 'Tenda'],
          ['Tondo', '', '310', 'Makanan'],
          ['Talise', '64', '256', 'Air bersih'],
          ['Sedoa', '40', '160', ''],
        ],
        a: [1, 2, 4],
        why: 'Kamarora A tanpa jumlah jiwa, Tondo tanpa jumlah KK, dan Sedoa tanpa kebutuhan utama. Catat kolom yang kosong dan laporkan ke tim IM.' },
      { part: 'Kirim data', type: 'number', title: 'Hitung progres',
        visual: V.donut('Progres pengumpulan data', 60, 75, '60 dari 75 data sudah masuk dari enumerator.'),
        brief: 'Sore hari, 60 data sudah masuk dari target 75. Berapa data yang belum masuk?',
        a: 15, unit: 'data',
        why: '75 − 60 = 15 data. Laporkan angka ini beserta desa mana yang belum lengkap.' },
      { part: 'Kirim data', type: 'choice', title: 'Kirim sekarang atau tunggu?',
        brief: 'Tim IM Pusat butuh data jam 17.00. Data baru 60 dari 75.',
        o: ['Tunggu sampai 75 baru kirim', 'Kirim yang ada sekarang, dengan catatan desa mana yang belum lengkap', 'Isi sendiri 15 data yang kurang', 'Tidak usah lapor'],
        a: 1, why: 'Jangan menunggu data sempurna. Kirim yang ada tepat waktu, dan jelaskan kekurangannya.' },
      { part: 'Data pribadi', type: 'choice', title: 'Permintaan di grup WhatsApp',
        brief: 'Di grup WhatsApp posko, seseorang minta daftar pengungsi lengkap dengan nama dan NIK.',
        o: ['Kirim ke grup agar semua tahu', 'Kirim langsung ke tim IM saja; ke grup cukup angka ringkasan', 'Kirim tangkapan layar', 'Unggah ke media sosial'],
        a: 1, why: 'Data pribadi pengungsi hanya dikirim langsung ke tim IM. Grup umum cukup menerima angka ringkasan.' },
    ],
    product: V.donut('Progres hari ini', 60, 75, '80% data terkirim. Sisa 15 data dikejar besok pagi.') + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>PESAN KE TIM IM PUSAT</span><span>17 Juni 2026, 17.00</span></div>
        <p>Update data pengungsi Kab. Sigi: <strong>60 dari 75 data masuk (80%)</strong>. File terlampir, file asli tidak diubah.</p>
        <p><strong>Belum lengkap:</strong> Kamarora A (jumlah jiwa), Tondo (jumlah KK), Sedoa (kebutuhan utama).</p>
        <p><strong>Kendala:</strong> 15 data belum masuk, enumerator di Sedoa susah sinyal. Daftar nama pengungsi dikirim lewat jalur pribadi ke tim IM, tidak lewat grup.</p>
      </div>`,
  },

  '05-produk-im': {
    title: 'Simulasi: Laporan Hari Pertama Gempa Sulteng',
    intro: 'Kamu relawan IM di posko gempa M6,7 Sulawesi Tengah, 17 Juni 2026. Hari ini kamu harus merapikan Impact Tracker, mengisi 4W, lalu mengirim SitRep sebelum jam 12.00. Datanya sama dengan template di atas.',
    steps: [
      { part: 'Impact Tracker', type: 'pick', title: 'Tandai laporan duplikat',
        brief: 'Pukul 07.00 kamu buka Impact Tracker. Ini 6 laporan terbaru. Klik semua baris yang <strong>duplikat</strong>, yaitu kejadian yang sudah tercatat di baris lain, supaya tidak dihitung dua kali.',
        cols: ['Nama Lokasi', 'Keterangan', 'Sumber'],
        rows: [
          ['Jembatan III Palu', 'Retak struktur, ditutup sementara', 'BPBD Sulteng'],
          ['Kantor Bupati Sigi', 'Bangunan rusak', 'Harian Mercusuar'],
          ['Kantor Bupati Sigi', 'Plafon dan sebagian lantai retak', 'BNPB'],
          ['Kantor Bupati Sigi', 'Plafon dan sebagian lantai retak', 'BMKG'],
          ['Kecamatan Palolo', '15 rumah rusak berat, 12 ringan, 6 luka', 'Pemkab Sigi'],
          ['Kecamatan Nokilalaki', '15 rumah rusak berat, 12 ringan, 6 luka', 'Polres Sigi'],
        ],
        a: [2, 3, 5],
        why: 'Kantor Bupati Sigi dilaporkan 3 sumber: hitung satu, dua lainnya duplikat. Laporan Nokilalaki angkanya sama persis dengan Palolo, jadi ditandai duplikat sambil diverifikasi kecamatan mana yang benar.' },
      { part: 'Impact Tracker', type: 'form', title: 'Catat laporan baru',
        brief: 'Pesan masuk dari relawan PMI Sigi: <q>Masjid Al-Ikhlas di Desa Bora, Kec. Sigi Biromaru, Kab. Sigi, dindingnya retak. Titiknya -1.0571, 119.9512.</q> Isi kolom Impact Tracker-nya.',
        fields: [
          { label: 'Latitude', o: ['-1.0571', '119.9512'], a: 0 },
          { label: 'Longitude', o: ['-1.0571', '119.9512'], a: 1 },
          { label: 'Kelurahan/Desa', o: ['Bora', 'Sigi Biromaru', 'Kab. Sigi'], a: 0 },
          { label: 'Kecamatan', o: ['Bora', 'Sigi Biromaru', 'Kab. Sigi'], a: 1 },
          { label: 'Kabupaten/Kota', o: ['Sigi', 'Kab. Sigi', 'Kabupaten Sigi'], a: 1 },
          { label: 'Sumber', o: ['Relawan PMI Sigi', 'BNPB', 'Tidak perlu diisi'], a: 0 },
        ],
        why: 'Latitude = utara-selatan (di Sulteng sekitar -1), Longitude = barat-timur (sekitar 119-120). Kabupaten/Kota ditulis dengan satu bentuk baku, "Kab. Sigi", sesuai dropdown di template. Sumber wajib diisi agar laporan bisa dicek ulang.' },
      { part: '4W', type: 'form', title: 'Isi baris 4W',
        brief: 'Laporan kegiatan: <q>Hari ini, 17 Juni, PMI Kab. Sigi mulai distribusi air bersih pakai truk tangki di Desa Kamarora A, Kec. Nokilalaki. Sudah 450 jiwa terlayani. Distribusi lanjut sampai akhir bulan.</q>',
        fields: [
          { label: 'Who', o: ['PMI Kab. Sigi', 'Warga Kamarora A', 'Truk tangki'], a: 0 },
          { label: 'What', o: ['Truk tangki', 'Distribusi air bersih', 'Longsor Kamarora'], a: 1 },
          { label: 'Where (desa)', o: ['Kab. Sigi', 'Nokilalaki', 'Kamarora A'], a: 2 },
          { label: 'When (mulai)', o: ['16 Juni 2026', '17 Juni 2026', '30 Juni 2026'], a: 1 },
          { label: 'Penerima manfaat', o: ['17 jiwa', '450 jiwa', '1.200 jiwa'], a: 1 },
          { label: 'Status', o: ['Rencana', 'Berjalan', 'Selesai'], a: 1 },
        ],
        why: 'Who = organisasi pelaksana, What = kegiatannya (bukan alatnya), Where sampai desa, When = tanggal mulai. Distribusi masih lanjut sampai akhir bulan, jadi statusnya Berjalan.' },
      { part: '4W', type: 'choice', title: 'Kegiatan aktor lain',
        brief: 'Di rapat koordinasi, Dinas Sosial bilang besok akan membagikan 15 tenda keluarga di Palolo. Bagaimana kamu mencatatnya di 4W?',
        o: ['Tidak usah dicatat, itu bukan kegiatan PMI', 'Catat sekarang dengan status Rencana', 'Tunggu sampai tendanya dibagikan', 'Catat dengan status Selesai'],
        a: 1, why: '4W mencatat kegiatan semua aktor, bukan hanya PMI. Kegiatan yang sudah pasti tapi belum jalan dicatat sebagai Rencana, lalu diupdate maksimal 24 jam setelah terlaksana.' },
      { part: 'SitRep', type: 'number', title: 'Hitung titik terdampak',
        visual: V.bars('Isi Impact Tracker hari ini', [['Laporan masuk', 17], ['Ditandai duplikat', 3, 'hi']], { unit: ' laporan' }),
        brief: 'Impact Tracker berisi 17 laporan, dan 3 di antaranya sudah kamu tandai duplikat. Berapa titik terdampak yang kamu tulis di SitRep?',
        a: 14, unit: 'titik',
        why: '17 laporan − 3 duplikat = 14 titik. Duplikat tidak ikut dihitung supaya angka di SitRep tidak membengkak.' },
      { part: 'SitRep', type: 'order', title: 'Susun kerangka SitRep',
        brief: 'Urutkan 5 bagian SitRep dari atas ke bawah. Pakai tombol panah untuk memindahkan.',
        items: ['Ringkasan eksekutif', 'Situasi terkini', 'Respons PMI dan aktor lain', 'Rencana 24-48 jam', 'Tantangan'],
        why: 'Pembaca sibuk membaca ringkasan dulu, lalu detail situasi, apa yang sudah dilakukan, rencana ke depan, dan kendala. Pakai urutan yang sama setiap hari.' },
      { part: 'SitRep', type: 'choice', title: 'Tulis ringkasan eksekutif',
        visual: V.kpis([['Titik terdampak', 14], ['Meninggal', 1, 'hi'], ['Luka', 8, 'hi'], ['Rumah rusak', 27]]),
        brief: 'Pilih kalimat pembuka ringkasan eksekutif yang paling tepat.',
        o: [
          'Gempa menyebabkan banyak kerusakan di berbagai wilayah dan masyarakat membutuhkan bantuan.',
          'Gempa M6,7 pada 16 Juni 2026 berdampak di 17 titik dengan 1 meninggal dan 14 luka.',
          'Gempa M6,7 pada 16 Juni 2026 berdampak di 14 titik di Kota Palu, Kab. Sigi, dan Kab. Poso: 1 meninggal, 8 luka, 27 rumah rusak. Sebagian data belum terverifikasi.',
          'Situasi terkendali, tidak ada kebutuhan mendesak.',
        ],
        a: 2, why: 'Ringkasan yang baik memuat angka kunci setelah duplikat dibuang, wilayahnya, dan jujur soal data yang belum terverifikasi. Kalimat kedua masih menghitung duplikat (17 titik, 14 luka).' },
      { part: 'SitRep', type: 'choice', title: 'Tenggat jam 12.00',
        brief: 'Pukul 11.30. SitRep harus terkirim jam 12.00, tapi data sektor WASH belum masuk.',
        o: ['Tunggu sampai data WASH masuk, walau terlambat', 'Kirim tepat waktu, tulis "data WASH belum tersedia", dan eskalasi ke pendamping', 'Isi angka WASH dengan perkiraan sendiri', 'Hapus bagian WASH tanpa keterangan'],
        a: 1, why: 'Jangan menunggu data sempurna dan jangan mengarang angka. Kirim tepat waktu dengan catatan keterbatasan data, dan eskalasi karena data sektor belum masuk saat jam distribusi.' },
    ],
    product: V.kpis([['Titik terdampak', 14], ['Meninggal', 1, 'hi'], ['Luka', 8, 'hi'], ['Rumah rusak', 27], ['Penerima air bersih', 450, 'ok']]) + V.bars('Titik terdampak per kabupaten/kota', [['Kota Palu', 7], ['Kab. Sigi', 5], ['Kab. Poso', 2]], { unit: ' titik' }) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>SITREP No. 01</span><span>17 Juni 2026, 12.00 WITA</span></div>
        <h4>Gempa M6,7 Sulawesi Tengah</h4>
        <p><strong>1. Ringkasan eksekutif.</strong> Gempa M6,7 pada 16 Juni 2026 berdampak di 14 titik di Kota Palu, Kab. Sigi, dan Kab. Poso: 1 meninggal, 8 luka, 27 rumah rusak. Sebagian data belum terverifikasi.</p>
        <p><strong>2. Situasi terkini.</strong></p>
        <table><thead><tr><th>Kab/Kota</th><th>Titik</th><th>Meninggal</th><th>Luka</th><th>Rumah rusak</th></tr></thead>
        <tbody><tr><td>Kota Palu</td><td>7</td><td>0</td><td>2</td><td>0</td></tr><tr><td>Kab. Sigi</td><td>5</td><td>1</td><td>6</td><td>27</td></tr><tr><td>Kab. Poso</td><td>2</td><td>0</td><td>0</td><td>0</td></tr><tr><td><strong>Total</strong></td><td><strong>14</strong></td><td><strong>1</strong></td><td><strong>8</strong></td><td><strong>27</strong></td></tr></tbody></table>
        <p><strong>3. Respons.</strong> PMI Kab. Sigi: distribusi air bersih di Kamarora A, 450 jiwa (berjalan). Dinas Sosial: 15 tenda keluarga di Palolo (rencana).</p>
        <p><strong>4. Rencana 24-48 jam.</strong> Verifikasi data rumah rusak Palolo/Nokilalaki; assessment WASH.</p>
        <p><strong>5. Tantangan.</strong> Data WASH belum tersedia; akses Trans Napu tertutup longsor.</p>
      </div>
      <p class="sim-doc-label">Baris yang kamu tambahkan</p>
      <table class="sim-rows"><thead><tr><th>Produk</th><th>Isi</th></tr></thead><tbody>
        <tr><td>Impact Tracker</td><td>Masjid Al-Ikhlas · -1.0571, 119.9512 · Bora, Sigi Biromaru, Kab. Sigi · Relawan PMI Sigi</td></tr>
        <tr><td>4W</td><td>PMI Kab. Sigi · Distribusi air bersih · Kamarora A · 17 Juni 2026 · 450 jiwa · Berjalan</td></tr>
        <tr><td>4W</td><td>Dinas Sosial · Tenda keluarga (15) · Palolo · besok · Rencana</td></tr>
      </tbody></table>`,
  },

  '06-analisis-kebutuhan': {
    title: 'Simulasi: Analisis Awal Minggu Pertama',
    intro: 'Minggu pertama operasi. Manajer Operasi minta analisis awal untuk Kab. Sigi: apa yang terjadi, apa yang sudah ditangani, dan apa yang masih bolong.',
    steps: [
      { part: 'Tiga Pilar', type: 'form', title: 'Pilah informasi ke tiga pilar',
        brief: 'Masukkan setiap informasi ke pilar yang tepat.',
        fields: [
          { label: '27 rumah rusak di Kec. Palolo', o: ['Situasi', 'Kapasitas respons', 'Kesenjangan'], a: 0 },
          { label: 'PMI mendistribusikan air untuk 450 jiwa di Kamarora A', o: ['Situasi', 'Kapasitas respons', 'Kesenjangan'], a: 1 },
          { label: '750 jiwa di Kamarora A belum mendapat air bersih', o: ['Situasi', 'Kapasitas respons', 'Kesenjangan'], a: 2 },
          { label: 'Jalan Trans Napu tertutup longsor', o: ['Situasi', 'Kapasitas respons', 'Kesenjangan'], a: 0 },
        ],
        why: 'Situasi = dampak yang terjadi. Kapasitas respons = apa yang sudah dilakukan aktor. Kesenjangan = kebutuhan yang belum terpenuhi.' },
      { part: 'Tiga Pilar', type: 'number', title: 'Hitung gap air bersih',
        visual: V.bars('Air bersih di Kamarora A', [['Kebutuhan', 1200], ['Sudah terlayani', 450, 'ok']], { unit: ' jiwa' }),
        brief: 'Kebutuhan air bersih di Kamarora A: 1.200 jiwa. Yang sudah terlayani: 450 jiwa. Berapa gap-nya?',
        a: 750, unit: 'jiwa',
        why: 'Gap = kebutuhan − respons = 1.200 − 450 = 750 jiwa.' },
      { part: 'Info gap', type: 'form', title: 'Klasifikasikan info gap',
        brief: 'Kamu menemukan beberapa informasi yang belum ada. Tentukan tingkatnya.',
        fields: [
          { label: 'Data WASH kosong sama sekali di 2 kecamatan', o: ['Kritis', 'Sedang', 'Rendah'], a: 0 },
          { label: 'Data sekolah rusak baru dari 3 dari 5 kecamatan', o: ['Kritis', 'Sedang', 'Rendah'], a: 1 },
          { label: 'Data harga sembako di pasar belum ada', o: ['Kritis', 'Sedang', 'Rendah'], a: 2 },
        ],
        why: 'Tanpa data WASH, kebutuhan air dan sanitasi tidak diketahui sama sekali: kritis. Data sekolah sebagian sudah ada: sedang. Harga pasar berguna tapi tidak mendesak di minggu pertama: rendah.' },
      { part: 'Info gap', type: 'choice', title: 'Tindak lanjut gap kritis',
        brief: 'Apa yang kamu lakukan untuk gap kritis data WASH di 2 kecamatan?',
        o: ['Abaikan, fokus ke data yang sudah ada', 'Anggap kebutuhan WASH nol', 'Usulkan tim assessment WASH ke sana, sementara pakai data proksi dari kecamatan terdekat', 'Tulis bahwa WASH aman'],
        a: 2, why: 'Setiap gap kritis harus punya rencana aksi. Sambil menunggu data asli, data proksi dari wilayah mirip bisa dipakai, dengan catatan.' },
      { part: 'KII', type: 'choice', title: 'Buka wawancara informan kunci',
        brief: 'Kamu mewawancarai kepala desa Kamarora A. Pertanyaan pembuka mana yang paling tepat?',
        o: ['Berapa liter air yang warga dapat per hari?', 'Bagaimana kondisi warga sejak gempa?', 'Bantuan PMI sudah bagus, kan?', 'Siapa yang salah soal air yang terputus?'],
        a: 1, why: 'Mulai dari pertanyaan umum, lalu gali lebih dalam. Hindari pertanyaan yang menggiring ("sudah bagus, kan?") atau menyalahkan.' },
    ],
    product: V.bars('Air bersih Kamarora A', [['Kebutuhan', 1200], ['Kapasitas respons', 450, 'ok'], ['Kesenjangan', 750, 'hi']], { unit: ' jiwa' }) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>LEMBAR ANALISIS TIGA PILAR</span><span>Kab. Sigi · minggu 1</span></div>
        <table><thead><tr><th>Situasi</th><th>Kapasitas respons</th><th>Kesenjangan</th></tr></thead><tbody>
          <tr><td>27 rumah rusak di Palolo; Trans Napu tertutup longsor</td><td>Air bersih PMI: 450 jiwa di Kamarora A</td><td>750 jiwa belum dapat air bersih</td></tr>
        </tbody></table>
        <p class="sim-doc-label">Matriks info gap</p>
        <table><thead><tr><th>Info gap</th><th>Tingkat</th><th>Rencana aksi</th></tr></thead><tbody>
          <tr><td>Data WASH di 2 kecamatan</td><td>Kritis</td><td>Assessment WASH; sementara pakai proksi</td></tr>
          <tr><td>Data sekolah rusak</td><td>Sedang</td><td>Minta dinas lengkapi 2 kecamatan</td></tr>
          <tr><td>Harga sembako</td><td>Rendah</td><td>Tanyakan di KII berikutnya</td></tr>
        </tbody></table>
      </div>`,
  },

  '07-pin-prioritas': {
    title: 'Simulasi: Hitung Kebutuhan Kecamatan X',
    intro: 'Kecamatan X berpenduduk 50.000 jiwa. Data registrasi pengungsi belum lengkap, jadi kamu harus memperkirakan PIN, menghitung kebutuhan air, lalu menyusun prioritas untuk RenOps.',
    steps: [
      { part: 'PIN', type: 'choice', title: 'Pilih metode',
        brief: 'Data registrasi pengungsi baru dari 2 dari 6 desa. Metode PIN apa yang kamu pakai?',
        o: ['Direct count: jumlahkan data registrasi yang ada', 'Metode proporsi: total populasi × persentase terdampak', 'Tebak dari berita', 'Tunggu sampai semua desa lengkap'],
        a: 1, why: 'Direct count hanya akurat kalau datanya lengkap. Data baru 2 dari 6 desa, jadi pakai metode proporsi dulu, lalu perbarui saat data registrasi lengkap.' },
      { part: 'PIN', type: 'number', title: 'Hitung persentase terdampak',
        visual: V.bars('Indikator dampak Kecamatan X', [['Rumah rusak', 35], ['Kehilangan akses air', 45], ['Kehilangan mata pencaharian', 30], ['Mengungsi', 25]], { unit: '%', max: 100 }),
        brief: 'Indikator dampak: 35% rumah rusak, 45% kehilangan akses air, 30% kehilangan mata pencaharian, 25% mengungsi. Berapa rata-ratanya (dalam %)?',
        a: 33.75, unit: '%',
        why: '(35 + 45 + 30 + 25) ÷ 4 = 33,75%.' },
      { part: 'PIN', type: 'number', title: 'Hitung PIN',
        brief: 'Populasi 50.000 jiwa, persentase terdampak 33,75%. Berapa PIN-nya?',
        a: 16875, unit: 'jiwa',
        why: 'PIN = 50.000 × 33,75% = 16.875 jiwa. Sajikan sebagai perkiraan, dengan rentang dan metodenya.' },
      { part: 'Kebutuhan', type: 'number', title: 'Hitung kebutuhan air per hari',
        brief: 'Standar Sphere minimal 15 liter per orang per hari. Berapa liter air yang dibutuhkan 16.875 jiwa setiap hari?',
        a: 253125, unit: 'liter/hari',
        why: '16.875 × 15 liter = 253.125 liter per hari. Untuk 30 hari, kalikan lagi dengan 30.' },
      { part: 'Kebutuhan', type: 'number', title: 'Hitung gap air bersih',
        visual: V.bars('Air bersih Kecamatan X', [['PIN', 16875], ['Sudah terlayani', 5000, 'ok']], { unit: ' jiwa' }),
        brief: 'Dari 16.875 jiwa, baru 5.000 jiwa yang mendapat air bersih. Berapa jiwa yang belum terlayani?',
        a: 11875, unit: 'jiwa',
        why: 'Gap = kebutuhan − respons = 16.875 − 5.000 = 11.875 jiwa.' },
      { part: 'Prioritas', type: 'form', title: 'Isi matriks prioritas',
        visual: V.bars('Gap per sektor', [['Air bersih', 11875], ['Makanan', 3000], ['Shelter', 2000]], { unit: ' jiwa' }),
        brief: 'Gap per sektor: air bersih 11.875 jiwa, makanan 3.000 jiwa, shelter 2.000 jiwa. Tentukan prioritasnya.',
        fields: [
          { label: 'Air bersih (gap 11.875)', o: ['Tinggi', 'Sedang', 'Rendah'], a: 0 },
          { label: 'Makanan (gap 3.000)', o: ['Tinggi', 'Sedang', 'Rendah'], a: 1 },
          { label: 'Shelter (gap 2.000)', o: ['Tinggi', 'Sedang', 'Rendah'], a: 2 },
        ],
        why: 'Gap air bersih paling besar dan dampaknya paling cepat terasa, jadi prioritas tinggi. Makanan dan shelter menyusul sesuai besar gap-nya.' },
    ],
    product: V.bars('Gap per sektor (bahan matriks prioritas)', [['Air bersih · Tinggi', 11875, 'hi'], ['Makanan · Sedang', 3000], ['Shelter · Rendah', 2000, 'mute']], { unit: ' jiwa' }) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>ANALISIS KEBUTUHAN</span><span>Kecamatan X</span></div>
        <p><strong>PIN:</strong> 16.875 jiwa (metode proporsi: 50.000 × 33,75%). Perkiraan; diperbarui saat data registrasi lengkap.</p>
        <p><strong>Kebutuhan air:</strong> 253.125 liter per hari (standar 15 liter/orang/hari).</p>
        <table><thead><tr><th>Sektor</th><th>PIN</th><th>Terbantu</th><th>Gap</th><th>Prioritas</th></tr></thead><tbody>
          <tr><td>Air bersih</td><td>16.875</td><td>5.000</td><td>11.875</td><td>Tinggi</td></tr>
          <tr><td>Makanan</td><td>15.000</td><td>12.000</td><td>3.000</td><td>Sedang</td></tr>
          <tr><td>Shelter</td><td>10.000</td><td>8.000</td><td>2.000</td><td>Rendah</td></tr>
        </tbody></table>
        <p><strong>Rekomendasi:</strong> tambah distribusi air bersih ke desa yang belum terjangkau.</p>
      </div>`,
  },

  '08-paket-data-renops': {
    title: 'Simulasi: Menyiapkan Paket Data RenOps',
    intro: 'Manajer Operasi minta paket data untuk RenOps minggu depan. Semua file sudah ada, tapi tercecer. Susun paketnya sampai siap diserahkan.',
    steps: [
      { part: 'Folder', type: 'form', title: 'Masukkan file ke 5 komponen',
        brief: 'Pilih folder yang tepat untuk setiap file.',
        fields: [
          { label: 'Peta_Administrasi.pdf', o: ['01_Profil_Wilayah', '02_Data_Dampak', '03_Kapasitas', '04_Analisis', '05_Rekomendasi'], a: 0 },
          { label: 'Data_Pengungsi.xlsx', o: ['01_Profil_Wilayah', '02_Data_Dampak', '03_Kapasitas', '04_Analisis', '05_Rekomendasi'], a: 1 },
          { label: '4W_Matrix.xlsx', o: ['01_Profil_Wilayah', '02_Data_Dampak', '03_Kapasitas', '04_Analisis', '05_Rekomendasi'], a: 2 },
          { label: 'PIN_Calculation.xlsx', o: ['01_Profil_Wilayah', '02_Data_Dampak', '03_Kapasitas', '04_Analisis', '05_Rekomendasi'], a: 3 },
          { label: 'Rekomendasi_RenOps.docx', o: ['01_Profil_Wilayah', '02_Data_Dampak', '03_Kapasitas', '04_Analisis', '05_Rekomendasi'], a: 4 },
        ],
        why: 'Paket data RenOps = profil wilayah + data dampak + kapasitas (4W, inventaris) + analisis (PIN, gap) + rekomendasi.' },
      { part: 'Folder', type: 'choice', title: 'File wajib di folder utama',
        brief: 'File apa yang wajib ada di folder utama paket?',
        o: ['Foto dokumentasi', 'README yang menjelaskan isi setiap folder', 'Daftar hadir rapat', 'Template SitRep'],
        a: 1, why: 'README membuat paket bisa dipakai orang lain tanpa penjelasan lisan.' },
      { part: 'Visual', type: 'form', title: 'Pilih visual yang tepat',
        brief: 'Tentukan jenis visual untuk setiap kebutuhan.',
        fields: [
          { label: 'Tren jumlah pengungsi per hari', o: ['Line chart', 'Bar chart', 'Peta'], a: 0 },
          { label: 'Perbandingan gap antar sektor', o: ['Line chart', 'Bar chart', 'Peta'], a: 1 },
          { label: 'Sebaran posko per desa', o: ['Line chart', 'Bar chart', 'Peta'], a: 2 },
        ],
        why: 'Tren → line chart, perbandingan → bar chart, geografis → peta. Maksimal 5 warna per visual.' },
      { part: 'Rekomendasi', type: 'choice', title: 'Tulis rekomendasi',
        brief: 'Gap air bersih terbesar ada di Kec. Palolo dan Kec. Nokilalaki. Rekomendasi mana yang paling bisa dipakai?',
        o: ['Tingkatkan bantuan di semua wilayah', 'Fokuskan distribusi air bersih ke Kec. Palolo dan Nokilalaki (gap terbesar) dalam 7 hari ke depan', 'Tunggu data lengkap sebelum memberi rekomendasi', 'Serahkan ke Manajer Operasi untuk memutuskan sendiri'],
        a: 1, why: 'Rekomendasi yang baik menyebut target geografis, target sektor, dan waktu, serta berdasarkan data gap.' },
      { part: 'Rekomendasi', type: 'choice', title: 'Sebelum diserahkan',
        brief: 'Paket sudah lengkap. Apa langkah terakhir sebelum dikirim ke Manajer Operasi?',
        o: ['Langsung kirim agar cepat', 'Minta review pendamping (peer review), lalu kirim', 'Kompres jadi satu file ZIP tanpa README', 'Kirim lewat grup WhatsApp'],
        a: 1, why: 'Peer review menangkap kesalahan yang terlewat. Mata segar melihat yang tidak kamu lihat.' },
    ],
    product: V.flow(['Profil wilayah', 'Data dampak', 'Kapasitas', 'Analisis', 'Rekomendasi']) + `
      <div class="sim-doc">
        <div class="sim-doc-head"><span>PAKET DATA RENOPS</span><span>IM-Cell/02_Analysis/Paket_RenOps/</span></div>
        <pre class="sim-tree">Paket Data RenOps/
├── 01_Profil_Wilayah/  Peta_Administrasi.pdf
├── 02_Data_Dampak/     Data_Pengungsi.xlsx
├── 03_Kapasitas/       4W_Matrix.xlsx
├── 04_Analisis/        PIN_Calculation.xlsx
├── 05_Rekomendasi/     Rekomendasi_RenOps.docx
└── README.txt</pre>
        <p><strong>Rekomendasi utama:</strong> fokuskan distribusi air bersih ke Kec. Palolo dan Nokilalaki dalam 7 hari ke depan.</p>
        <p><strong>Status:</strong> sudah direview pendamping, siap diserahkan.</p>
      </div>`,
  },
};

window.renderSim = function (sec, slug, esc) {
  const sim = window.SIM[slug];
  const key = 'sim:' + slug;
  const steps = sim.steps;
  let i = 0, score = 0, checked = false, orderNow = [], results = [];

  const shuffled = (n) => { // urutan acak yang pasti berbeda dari urutan benar
    let a;
    do { a = [...Array(n).keys()].sort(() => Math.random() - 0.5); } while (a.every((v, k) => v === k));
    return a;
  };
  // angka bulat: titik/koma dianggap pemisah ribuan (16.875 = 16875); desimal: koma = titik desimal
  const parseNum = (v, a) => Number(Number.isInteger(a) ? v.replace(/[.,\s]/g, '') : v.replace(/\s/g, '').replace(',', '.'));
  const fmt = (n) => n.toLocaleString('id-ID');

  const body = () => {
    const s = steps[i];
    if (s.type === 'pick') return `<table class="sim-pick"><thead><tr><th></th>${s.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
      s.rows.map((r, k) => `<tr data-k="${k}" tabindex="0" role="checkbox" aria-checked="false"><td><span class="sim-box"></span></td>${r.map(c => `<td>${esc(c) || '<span class="sim-empty">kosong</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (s.type === 'form') return `<div class="sim-form">${s.fields.map((f, k) => `<label class="sim-field"><span>${esc(f.label)}</span><select data-k="${k}"><option value="">Pilih...</option>${f.o.map((o, j) => `<option value="${j}">${esc(o)}</option>`).join('')}</select></label>`).join('')}</div>`;
    if (s.type === 'choice') return `<div class="quiz-options">${s.o.map((o, j) => `<button type="button" class="quiz-opt sim-choice" data-j="${j}"><span class="quiz-key">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    if (s.type === 'number') return `<label class="sim-number"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Jawaban"> <span>${esc(s.unit || '')}</span></label>`;
    if (s.type === 'order') return `<ol class="sim-order">${orderNow.map((j, pos) => `<li data-j="${j}"><span class="sim-order-text">${esc(s.items[j])}</span><span class="sim-order-btns"><button type="button" data-move="-1" aria-label="Naikkan" ${pos === 0 ? 'disabled' : ''}>↑</button><button type="button" data-move="1" aria-label="Turunkan" ${pos === orderNow.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('')}</ol>`;
    return '';
  };

  // daftar semua langkah: selesai (✓ benar / ✗ salah), sedang dikerjakan, dan yang akan datang
  const stepper = () => `<ol class="sim-steps" aria-label="Langkah simulasi">${steps.map((x, k) => {
    const state = k < i ? (results[k] ? 'ok' : 'no') : k === i ? 'on' : '';
    const mark = k < i ? (results[k] ? '✓' : '✗') : k + 1;
    return `<li class="${state}"${k === i ? ' aria-current="step"' : ''}><span class="n">${mark}</span><span class="t"><small>${esc(x.part)}</small>${esc(x.title)}</span></li>`;
  }).join('')}</ol>`;

  const draw = () => {
    if (i >= steps.length) return drawEnd();
    const s = steps[i];
    if (s.type === 'order' && !checked && !orderNow.length) orderNow = shuffled(s.items.length);
    sec.querySelector('.sim-stage').innerHTML = `
      <div class="sim-progress">${stepper()}</div>
      <div class="sim-card">
        <p class="sim-count">Langkah ${i + 1} dari ${steps.length} · ${esc(s.part)}</p>
        <h3>${esc(s.title)}</h3>
        <p class="sim-brief">${s.brief}</p>
        ${s.visual || ''}
        <div class="sim-work">${body()}</div>
        <div class="sim-feedback" aria-live="polite"></div>
        <div class="sim-actions"><button type="button" class="btn btn-primary sim-check">Cek jawaban</button></div>
      </div>`;
    wrapTables(sec);
  };

  const drawEnd = () => {
    let best = score;
    try { best = Math.max(score, Number(localStorage.getItem(key) || 0)); localStorage.setItem(key, String(best)); } catch {}
    const done = window.updateDone?.(slug);
    const good = score >= steps.length - 1;
    sec.querySelector('.sim-stage').innerHTML = `
      <div class="sim-progress">${stepper()}</div>
      <div class="sim-card sim-end">
        <h3>Selesai. Ini hasil kerjamu.</h3>
        <p class="sim-brief">Benar: <strong>${score}/${steps.length}</strong> langkah${best > score ? ` (terbaik ${best}/${steps.length})` : ''}. ${good ? 'Kamu siap mengerjakan ini di posko.' : 'Ulangi simulasinya, lalu baca lagi pelajaran yang terasa sulit.'} ${done ? '<strong>Topik ini selesai.</strong>' : 'Lanjutkan ke kuis di bawah.'}</p>
        ${sim.product}
        <div class="sim-actions"><button type="button" class="btn btn-ghost sim-restart">Ulangi simulasi</button></div>
      </div>`;
    wrapTables(sec);
  };

  const check = () => {
    const s = steps[i], w = sec.querySelector('.sim-work');
    let ok = false, reveal = '';
    if (s.type === 'pick') {
      const picked = [...w.querySelectorAll('tr.on')].map(r => Number(r.dataset.k));
      if (!picked.length) return hint('Klik minimal satu baris dulu.');
      ok = picked.length === s.a.length && s.a.every(k => picked.includes(k));
      w.querySelectorAll('tbody tr').forEach(r => { const k = Number(r.dataset.k); r.classList.add(s.a.includes(k) ? 'is-correct' : r.classList.contains('on') ? 'is-wrong' : 'is-dim'); });
    } else if (s.type === 'form') {
      const sel = [...w.querySelectorAll('select')];
      if (sel.some(x => x.value === '')) return hint('Isi semua kolom dulu.');
      ok = sel.every((x, k) => Number(x.value) === s.fields[k].a);
      sel.forEach((x, k) => { const f = s.fields[k]; const right = Number(x.value) === f.a; x.closest('.sim-field').classList.add(right ? 'is-correct' : 'is-wrong'); if (!right) x.closest('.sim-field').insertAdjacentHTML('beforeend', `<em>Benar: ${esc(f.o[f.a])}</em>`); });
    } else if (s.type === 'choice') {
      const on = w.querySelector('.sim-choice.on');
      if (!on) return hint('Pilih satu jawaban dulu.');
      ok = Number(on.dataset.j) === s.a;
      w.querySelectorAll('.sim-choice').forEach(b => { if (Number(b.dataset.j) === s.a) b.classList.add('is-correct'); else if (b === on) b.classList.add('is-wrong'); });
    } else if (s.type === 'number') {
      const v = w.querySelector('input').value.trim();
      if (v === '') return hint('Isi angkanya dulu.');
      const n = parseNum(v, s.a);
      if (Number.isNaN(n)) return hint('Isi dengan angka saja.');
      ok = Math.abs(n - s.a) < 0.01;
      if (!ok) reveal = `Jawaban yang benar: <strong>${fmt(s.a)} ${esc(s.unit || '')}</strong>. `;
    } else if (s.type === 'order') {
      ok = orderNow.every((j, pos) => j === pos);
      w.querySelectorAll('li').forEach((li, pos) => li.classList.add(Number(li.dataset.j) === pos ? 'is-correct' : 'is-wrong'));
      if (!ok) reveal = `Urutan yang benar: ${s.items.map(esc).join(' → ')}. `;
    }
    if (ok) score++;
    results[i] = ok;
    checked = true;
    w.querySelectorAll('select, input, button').forEach(x => { x.disabled = true; });
    w.classList.add('locked');
    sec.querySelector('.sim-feedback').innerHTML = `<p class="${ok ? 'ok' : 'no'}"><strong>${ok ? 'Tepat.' : 'Belum tepat.'}</strong> ${reveal}${esc(s.why)}</p>`;
    sec.querySelector('.sim-actions').innerHTML = `<button type="button" class="btn btn-primary sim-next">${i === steps.length - 1 ? 'Lihat hasil kerjamu' : 'Langkah berikutnya'}</button>`;
  };
  const hint = (t) => { sec.querySelector('.sim-feedback').innerHTML = `<p class="hint">${esc(t)}</p>`; };

  sec.querySelector('.sec-body').innerHTML = `<p class="sim-intro">${esc(sim.intro)}</p><div class="sim-stage"></div>`;
  draw();

  sec.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('.sim-check')) return check();
    if (t.closest('.sim-next')) { i++; checked = false; orderNow = []; draw(); sec.querySelector('.sim-progress')?.scrollIntoView({ block: 'start' }); return; }
    if (t.closest('.sim-restart')) { i = 0; score = 0; checked = false; orderNow = []; results = []; draw(); sec.querySelector('.sim-progress')?.scrollIntoView({ block: 'start' }); return; }
    if (checked) return;
    const row = t.closest('.sim-pick tbody tr');
    if (row) { row.classList.toggle('on'); row.setAttribute('aria-checked', row.classList.contains('on')); return; }
    const ch = t.closest('.sim-choice');
    if (ch) { sec.querySelectorAll('.sim-choice').forEach(b => b.classList.toggle('on', b === ch)); return; }
    const mv = t.closest('[data-move]');
    if (mv) {
      const pos = [...sec.querySelectorAll('.sim-order li')].indexOf(mv.closest('li')), to = pos + Number(mv.dataset.move);
      [orderNow[pos], orderNow[to]] = [orderNow[to], orderNow[pos]];
      sec.querySelector('.sim-work').innerHTML = body();
      sec.querySelectorAll('.sim-order li')[to]?.querySelector(`[data-move="${mv.dataset.move}"]:not(:disabled)`)?.focus();
    }
  });
  // baris tabel bisa dipilih dengan keyboard (Spasi/Enter); Enter di kotak angka = cek jawaban
  sec.addEventListener('keydown', (e) => {
    const row = e.target.closest?.('.sim-pick tbody tr');
    if (row && !checked && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); row.click(); }
    if (e.target.matches?.('.sim-number input') && e.key === 'Enter' && !checked) { e.preventDefault(); check(); }
  });
};
