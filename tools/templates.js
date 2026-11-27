// Membuat assets/templates/*.xlsx dan *.docx. Pakai: npm run templates
const ExcelJS = require('exceljs');
const D = require('docx');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const RED = 'FFC8102E', NAVY = 'FF1B2A41', GRAY = 'FFF3F4F6', LINE = 'FFD1D5DB', INPUT = 'FFFFF8E1', SLATE = 'FF4B5563';
const F = (o = {}) => ({ name: 'Arial', size: 10, ...o });
const thin = { style: 'thin', color: { argb: LINE } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
const fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });

const KAB = ['Kota Palu', 'Kab. Sigi', 'Kab. Poso', 'Kab. Parigi Moutong', 'Kab. Donggala'];
const SEKTOR = ['Akses & Infrastruktur', 'Kesehatan', 'Pendidikan', 'Pemerintahan', 'Permukiman', 'WASH', 'Ekonomi', 'Korban Jiwa'];
const SEKTOR_4W = ['WASH', 'Kesehatan', 'Shelter', 'Logistik', 'Dukungan Psikososial', 'RFL'];
const STATUS_4W = ['Rencana', 'Berjalan', 'Selesai', 'Tertunda'];
const STATUS_DATA = ['Valid', 'Perlu verifikasi', 'Duplikat'];
const PROV = 'Sulawesi Tengah';
const GM = cid => `https://maps.google.com/?cid=${cid}`;

// Format Impact Tracker IM PMI (16 kolom, urutan tetap). Kolom Lokasi = rumus dari Latitude, Longitude.
const IT_COLS = ['Lokasi', 'Latitude', 'Longitude', 'Nama Lokasi', 'Keterangan', 'Video', 'Foto', 'OpenStreetMap URL', 'Google Map URL', 'Kelurahan/Desa', 'Kecamatan', 'Kabupaten/Kota', 'Provinsi', 'Sumber', 'Kantor Berita', 'URL Sumber'];
// Kolom tambahan untuk analisis IM (dipakai Dashboard dan SitRep).
const AN_COLS = ['Sektor', 'Tingkat Kerusakan', 'Meninggal', 'Luka', 'Rumah Rusak Berat', 'Rumah Rusak Ringan', 'Tempat Ibadah Rusak', 'Status Data', 'Catatan Kualitas'];

// Data: "Gempa M6,7 Sulteng 16Jun2026 - Titik Terdampak (IMPMI).xlsx".
// Koordinat/URL yang kosong memang belum tersedia saat template dibuat (lihat Catatan Kualitas).
// [lat, lon, nama, ket, osm, gmaps, desa, kec, kab, sumber, kantorBerita] + [sektor, tingkat, mati, luka, RB, RR, ibadah, status, catatan]
const DAMPAK = [
  [-0.8925967, 119.861536, 'Jembatan III Palu', 'Retak struktur, ditutup sementara', '', GM('284950501866146942'), 'Baru', 'Palu Barat', 'Kota Palu', 'BPBD Sulteng', 'ANTARA',
    'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Valid', ''],
  [-0.8364322, 119.8936937, 'Universitas Tadulako (Auditorium)', 'Auditorium & beberapa gedung rusak; tidak ada korban', '', GM('17917857593799898249'), 'Tondo', 'Mantikulore', 'Kota Palu', 'Basarnas Palu', 'CNN Indonesia',
    'Pendidikan', 'Sedang', 0, 0, 0, 0, 0, 'Valid', ''],
  [-0.857844, 119.8840467, 'RSUD Undata Palu', 'Pasien sempat dievakuasi lalu kembali; layanan aman', '', GM('17794429446300055226'), 'Talise', 'Mantikulore', 'Kota Palu', 'Basarnas Palu', 'CNN Indonesia',
    'Kesehatan', 'Ringan', 0, 0, 0, 0, 0, 'Valid', ''],
  [-0.9186322, 119.9064404, 'Bandara Mutiara SIS Al-Jufri', 'Aman, terdapat keretakan di beberapa titik', '', GM('8719501832599540782'), 'Birobuli Utara', 'Palu Selatan', 'Kota Palu', 'Basarnas/BPBD', 'CNN Indonesia',
    'Akses & Infrastruktur', 'Ringan', 0, 0, 0, 0, 0, 'Valid', ''],
  [-1.0582262, 119.9527732, 'Kantor Bupati Sigi', 'Bangunan rusak', '', GM('11801570296729374471'), 'Bora', 'Sigi Biromaru', 'Kab. Sigi', 'Harian Mercusuar', 'Harian Mercusuar',
    'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Valid', 'Dilaporkan 3 sumber; 2 baris lain ditandai Duplikat'],
  [-1.1400463, 120.0585088, 'Jalan Penghubung Palolo', 'Akses jalan rusak (titik = pusat kecamatan, perlu verifikasi lapangan)', '', GM('4325445004986230574'), '', 'Palolo', 'Kab. Sigi', 'kumparan', 'Kumparan',
    'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Perlu verifikasi', 'Desa kosong; koordinat = pusat kecamatan'],
  [-1.3441435, 120.3350588, 'Akses jalan Napu', 'Akses jalan rusak (area Napu, perlu verifikasi lapangan)', '', GM('5490401085278532567'), 'Sedoa', 'Lore Utara', 'Kab. Poso', 'kumparan', 'Kumparan',
    'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Perlu verifikasi', 'Koordinat area, bukan titik pasti'],
  [-1.219112, 120.1416089, 'Longsor Gunung Kamarora', 'Longsor; saluran air terputus (dampak WASH)', '', GM('2013291876731471171'), 'Kamarora A', 'Nokilalaki', 'Kab. Sigi', 'BPBD Sulteng', 'Kumparan',
    'WASH', 'Berat', 0, 0, 0, 0, 0, 'Valid', ''],
  [-0.919826, 119.887392, 'Hotel Best Western Coco Palu', 'Plafon jatuh di beberapa ruang. Kerusakan ringan–sedang.', 'https://www.openstreetmap.org/node/8224533770', 'https://maps.app.goo.gl/mZFNn9VNwg5ucsaf6', 'Birobuli Utara', 'Palu Selatan', 'Kota Palu', 'BNPB', '',
    'Ekonomi', 'Ringan', 0, 0, 0, 0, 0, 'Valid', ''],
  [null, null, 'RS Samaritan Palu', 'Pasien dan keluarga panik dan dievakuasi ke halaman RS. Petugas RS dan sekuriti asistensi evakuasi termasuk pengguna kursi roda.', '', '', 'Tatura Selatan', 'Palu Selatan', 'Kota Palu', 'BMKG', '',
    'Kesehatan', 'Ringan', 0, 0, 0, 0, 0, 'Valid', 'Koordinat belum diisi'],
  [null, null, 'Kota Palu (umum)', '2 warga Kota Palu dilaporkan mengalami luka ringan. Detail lokasi kejadian belum dirinci BNPB.', '', '', '', '', 'Kota Palu', 'BNPB', '',
    'Korban Jiwa', '-', 0, 2, 0, 0, 0, 'Perlu verifikasi', 'Sumber menulis Kab/Kota "Kota Palu, Parigi Moutong, Sigi"; lokasi belum dirinci'],
  [null, null, 'Kantor Bupati Sigi', 'Plafon dan sebagian lantai bangunan retak. Kerusakan dikategorikan sedang oleh BMKG.', '', '', 'Bora', 'Sigi Biromaru', 'Kab. Sigi', 'BNPB', '',
    'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Duplikat', 'Sama dengan baris Kantor Bupati Sigi pertama'],
  [null, null, 'Kantor Bupati Sigi', 'Plafon dan sebagian lantai bangunan retak. Kerusakan dikategorikan sedang oleh BMKG.', '', '', 'Bora', 'Sigi Biromaru', 'Kab. Sigi', 'BMKG', '',
    'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Duplikat', 'Sama dengan baris Kantor Bupati Sigi pertama'],
  [null, null, 'Kecamatan Palolo, Kab. Sigi', 'Gempa M6,7 Nokilalaki merusak 15 rumah berat dan 12 ringan, 4 tempat ibadah rusak. Intensitas VII MMI, 6 luka akibat reruntuhan, 2 dirujuk RSUD Torabelo. Jalan Trans Napu tertutup longsor.', '', '', '', 'Palolo', 'Kab. Sigi', 'Pemkab Sigi', '',
    'Permukiman', 'Berat', 0, 6, 15, 12, 4, 'Perlu verifikasi', 'Angka identik dengan laporan Nokilalaki; kecamatan belum pasti'],
  [null, null, 'Kecamatan Nokilalaki, Kab. Sigi', '15 unit rumah rusak berat, 12 rusak ringan. Intensitas VII MMI. Empat tempat ibadah dan infrastruktur jalan rusak. Enam korban reruntuhan luka-luka, dua di antaranya dirujuk ke RSUD Torabelo.', '', '', '', 'Nokilalaki', 'Kab. Sigi', 'Polres Sigi', '',
    'Permukiman', 'Berat', 0, 6, 15, 12, 4, 'Duplikat', 'Dihitung sekali (lihat baris Palolo)'],
  [null, null, 'Kabupaten Sigi (umum)', 'Satu warga meninggal dunia di Kab. Sigi, dilaporkan BNPB pukul 19.00 WIB. Lokasi spesifik belum dirilis.', '', '', '', '', 'Kab. Sigi', 'BNPB', '',
    'Korban Jiwa', '-', 1, 0, 0, 0, 0, 'Perlu verifikasi', 'Lokasi spesifik belum ada'],
  [null, null, 'Kawasan Dongi-dongi, Jln Trans Napu, Kab. Poso', 'Akses jalan Trans Napu dilaporkan rusak di kawasan Dongi-dongi. Potensi hambatan distribusi bantuan ke wilayah pedalaman.', '', '', 'Winowanga', 'Lore Timur', 'Kab. Poso', 'BPBD Sulteng', '',
    'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Valid', 'Koordinat belum diisi'],
];

// CONTOH FIKTIF untuk latihan
const W4 = [
  ['PMI Kab. Sigi', 'Distribusi air bersih (truk tangki)', 'WASH', 'Kab. Sigi', 'Nokilalaki', 'Kamarora A', '2026-06-17', '2026-06-30', 450, 'Jiwa', 'Berjalan'],
  ['PMI Kab. Sigi', 'Pos kesehatan & pertolongan pertama', 'Kesehatan', 'Kab. Sigi', 'Palolo', '', '2026-06-17', '2026-06-24', 64, 'Orang', 'Berjalan'],
  ['PMI Prov. Sulteng', 'Distribusi kit kebersihan', 'WASH', 'Kab. Sigi', 'Palolo', '', '2026-06-18', '2026-06-18', 27, 'KK', 'Selesai'],
  ['PMI Kota Palu', 'Dukungan psikososial pasien RS', 'Dukungan Psikososial', 'Kota Palu', 'Palu Selatan', 'Tatura Selatan', '2026-06-17', '2026-06-19', 40, 'Orang', 'Selesai'],
  ['Dinas Sosial Sigi', 'Terpal & tenda keluarga', 'Shelter', 'Kab. Sigi', 'Palolo', '', '2026-06-18', '', 15, 'KK', 'Rencana'],
];

function head(ws, row, labels, widths, color = NAVY, from = 1) {
  const r = ws.getRow(row);
  labels.forEach((l, i) => {
    const c = r.getCell(from + i);
    c.value = l; c.font = F({ bold: true, color: { argb: 'FFFFFFFF' } }); c.fill = fill(color);
    c.alignment = { vertical: 'middle', wrapText: true }; c.border = box;
    if (widths) ws.getColumn(from + i).width = widths[i];
  });
  r.height = 30;
}
function title(ws, text, sub, span) {
  ws.mergeCells(1, 1, 1, span); ws.mergeCells(2, 1, 2, span);
  ws.getCell('A1').value = text; ws.getCell('A1').font = F({ size: 16, bold: true, color: { argb: NAVY } });
  ws.getCell('A2').value = sub; ws.getCell('A2').font = F({ size: 9, color: { argb: 'FF6B7280' } });
  ws.getRow(1).height = 26;
  for (let i = 1; i <= span; i++) ws.getCell(3, i).border = { top: { style: 'medium', color: { argb: RED } } };
}
const list = (ws, ref, items) => ws.dataValidations.add(ref, { type: 'list', allowBlank: true, formulae: [`"${items.join(',')}"`], showErrorMessage: true, errorTitle: 'Pilih dari daftar', error: 'Gunakan pilihan dari dropdown agar penulisan seragam.' });
const link = url => url ? { text: url, hyperlink: url } : null;

// Logo PNG dibuat dari assets/img/logo-*.svg (rasio PMI 236:120, IFRC 405:120).
const LOGO = { pmi: fs.readFileSync(path.join(__dirname, 'logo-pmi.png')), ifrc: fs.readFileSync(path.join(__dirname, 'logo-ifrc.png')) };
const LH = 48; // tinggi logo (px)
const LW = { pmi: Math.round(LH * 236 / 120), ifrc: Math.round(LH * 405 / 120) };
function logos(wb, ws, col) {
  ws.getRow(1).height = 40;
  ws.getRow(1).alignment = { vertical: 'middle' };
  const pmi = wb.addImage({ buffer: LOGO.pmi, extension: 'png' }), ifrc = wb.addImage({ buffer: LOGO.ifrc, extension: 'png' });
  ws.addImage(pmi, { tl: { col, row: 0.02 }, ext: { width: LW.pmi, height: LH }, editAs: 'absolute' });
  ws.addImage(ifrc, { tl: { col: colAfterPx(ws, col, LW.pmi + 12), row: 0.02 }, ext: { width: LW.ifrc, height: LH }, editAs: 'absolute' });
}
// Posisi gambar di ExcelJS dalam satuan kolom (pecahan); ubah jarak px ke kolom memakai lebar kolom (~7px per karakter + 5).
function colAfterPx(ws, col, px) {
  let c = col;
  for (;;) {
    const i = Math.floor(c), w = (ws.getColumn(i + 1).width || 8.43) * 7 + 5, left = (i + 1 - c) * w;
    if (px <= left) return c + px / w;
    px -= left; c = i + 1;
  }
}

async function excel() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IM Cell PMI'; wb.calcProperties.fullCalcOnLoad = true;

  // ---- Petunjuk
  const p = wb.addWorksheet('Petunjuk', { views: [{ showGridLines: false }] });
  p.getColumn(1).width = 4; p.getColumn(2).width = 28; p.getColumn(3).width = 90;
  title(p, 'Template IM Cell PMI: Impact Tracker, 4W, Dashboard', 'Contoh isi: Gempa M6,7 Sulawesi Tengah, 16 Juni 2026. Baris 4W bertanda CONTOH FIKTIF hanya untuk latihan.', 3);
  logos(wb, p, 2.45);
  const rows = [
    ['Cara pakai', ''],
    ['1. Impact_Tracker', 'Satu baris per titik/laporan dampak. Kolom A-P = format Impact Tracker IM PMI (urutan jangan diubah). Kolom Lokasi terisi otomatis dari Latitude dan Longitude.'],
    ['', 'Kolom Q-Y (header abu) = analisis IM: sektor, korban, rumah rusak, dan Status Data. Baris berstatus Duplikat tidak dihitung di Dashboard.'],
    ['2. 4W', 'Satu baris per aktivitas respons. Update maksimal 24 jam setelah aktivitas.'],
    ['3. Dashboard', 'Tidak perlu diisi. Semua angka dihitung dari Impact_Tracker dan 4W.'],
    ['', ''],
    ['Warna sel', ''],
    ['Kuning', 'Sel input: boleh diisi atau diubah.'],
    ['Putih / abu', 'Rumus: jangan ditimpa.'],
    ['Merah muda', 'Baris berstatus Perlu verifikasi. Baris Duplikat dicoret.'],
    ['', ''],
    ['Cek kualitas sebelum rilis (5 dimensi)', ''],
    ['Accuracy', 'Apakah data sesuai kenyataan? Cocokkan dengan sumber resmi (BNPB, BPBD) dan buka URL Sumber.'],
    ['Completeness', 'Apakah semua field terisi? Contoh: beberapa titik belum punya koordinat, desa, atau URL sumber.'],
    ['Timeliness', 'Apakah data masih relevan? Cantumkan tanggal update.'],
    ['Consistency', 'Apakah penulisan seragam? Data asli menulis "Sigi" dan "Kab. Sigi"; di sini Kabupaten/Kota memakai dropdown.'],
    ['Uniqueness', 'Apakah ada duplikasi? Contoh: Kantor Bupati Sigi dilaporkan 3 kali; angka Palolo dan Nokilalaki identik.'],
    ['', ''],
    ['Nama file', 'Simpan dengan format topik 02: YYYY-MM-DD_Tipe_Deskripsi_v{N}.xlsx, misal 2026-06-17_ImpactTracker_Gempa-Sulteng_v1.xlsx'],
  ];
  rows.forEach((r, i) => {
    const row = p.getRow(i + 5); row.getCell(2).value = r[0]; row.getCell(3).value = r[1];
    row.getCell(2).font = F({ bold: !r[1] || r[0].length < 20, color: { argb: !r[1] ? RED : NAVY } });
    row.getCell(3).font = F(); row.getCell(3).alignment = { wrapText: true, vertical: 'top' };
    if (r[0] === 'Kuning') row.getCell(2).fill = fill(INPUT);
    if (r[0] === 'Merah muda') row.getCell(2).fill = fill('FFFDECEC');
  });

  // ---- Impact_Tracker
  const d = wb.addWorksheet('Impact_Tracker', { views: [{ state: 'frozen', ySplit: 4, xSplit: 4 }] });
  title(d, 'Impact Tracker: Titik Terdampak', 'Sumber: Gempa M6,7 Sulteng 16Jun2026 - Titik Terdampak (IMPMI). Kolom A-P = format Impact Tracker; Q-Y = analisis IM. Angka hanya dihitung jika Status Data bukan Duplikat.', 25);
  head(d, 4, IT_COLS, [22, 11, 11, 32, 44, 10, 10, 24, 24, 16, 15, 16, 15, 16, 16, 24]);
  head(d, 4, AN_COLS, [20, 12, 10, 8, 11, 11, 11, 15, 40], SLATE, 17);
  logos(wb, d, 4.1);
  const DMAX = 300;
  for (let i = 0; i < DMAX - 4; i++) {
    const n = 5 + i, r = d.getRow(n), v = DAMPAK[i];
    const vals = v ? [null, v[0], v[1], v[2], v[3], null, null, link(v[4]), link(v[5]), v[6], v[7], v[8], PROV, v[9], v[10], null, ...v.slice(11)] : [];
    for (let c = 1; c <= 25; c++) {
      const cell = r.getCell(c);
      if (c === 1) cell.value = { formula: `IF(OR(B${n}="",C${n}=""),"",B${n}&", "&C${n})` };
      else if (vals[c - 1] !== undefined && vals[c - 1] !== '') cell.value = vals[c - 1];
      if (c > 1) cell.fill = fill(INPUT);
      cell.border = box; cell.font = (c === 8 || c === 9 || c === 16) && cell.value ? F({ color: { argb: 'FF1D4ED8' }, underline: true }) : F();
      cell.alignment = { vertical: 'top', wrapText: c === 5 || c === 25 };
      if (c === 2 || c === 3) cell.numFmt = '0.0000000';
      if (c >= 19 && c <= 23) cell.numFmt = '#,##0;-#,##0;-';
    }
  }
  list(d, `L5:L${DMAX}`, KAB); list(d, `Q5:Q${DMAX}`, SEKTOR);
  list(d, `R5:R${DMAX}`, ['Ringan', 'Sedang', 'Berat', '-']); list(d, `X5:X${DMAX}`, STATUS_DATA);
  d.dataValidations.add(`B5:B${DMAX}`, { type: 'decimal', operator: 'between', formulae: [-11, 6], allowBlank: true, showErrorMessage: true, error: 'Latitude Indonesia antara -11 dan 6.' });
  d.dataValidations.add(`C5:C${DMAX}`, { type: 'decimal', operator: 'between', formulae: [95, 141], allowBlank: true, showErrorMessage: true, error: 'Longitude Indonesia antara 95 dan 141.' });
  d.addConditionalFormatting({ ref: `A5:Y${DMAX}`, rules: [
    { type: 'expression', formulae: ['$X5="Duplikat"'], style: { font: { color: { argb: 'FF9CA3AF' }, strike: true } } },
    { type: 'expression', formulae: ['$X5="Perlu verifikasi"'], style: { fill: fill('FFFDECEC') } },
  ] });

  // ---- 4W
  const w = wb.addWorksheet('4W', { views: [{ state: 'frozen', ySplit: 4 }] });
  title(w, '4W Matrix: Who, What, Where, When', 'Baris 1-5 = CONTOH FIKTIF untuk latihan; hapus atau timpa saat dipakai. Update maksimal 24 jam setelah aktivitas.', 13);
  head(w, 4, ['No', 'Who (Organisasi)', 'What (Kegiatan)', 'Sektor', 'Where: Kab/Kota', 'Where: Kecamatan', 'Where: Desa', 'When: Mulai', 'When: Selesai', 'Jumlah Penerima Manfaat', 'Satuan', 'Status', 'Keterangan'],
    [6, 22, 34, 18, 16, 16, 16, 12, 12, 13, 9, 11, 22]);
  logos(wb, w, 3.3);
  const WMAX = 304;
  for (let i = 0; i < WMAX - 4; i++) {
    const r = w.getRow(5 + i), v = W4[i];
    r.getCell(1).value = i + 1; r.getCell(1).border = box; r.getCell(1).font = F({ color: { argb: 'FF6B7280' } });
    for (let c = 2; c <= 13; c++) {
      const cell = r.getCell(c), val = v ? (c === 13 ? 'CONTOH FIKTIF' : v[c - 2]) : null;
      cell.value = (c === 8 || c === 9) && val ? new Date(val) : (val === '' ? null : val);
      cell.fill = fill(INPUT); cell.border = box; cell.font = F();
      if (c === 8 || c === 9) cell.numFmt = 'dd mmm yyyy';
      if (c === 10) cell.numFmt = '#,##0';
    }
  }
  list(w, `D5:D${WMAX}`, SEKTOR_4W); list(w, `E5:E${WMAX}`, KAB); list(w, `L5:L${WMAX}`, STATUS_4W);
  list(w, `K5:K${WMAX}`, ['Jiwa', 'KK', 'Orang', 'Unit', 'Liter', 'Paket']);

  // ---- Dashboard
  const b = wb.addWorksheet('Dashboard', { views: [{ showGridLines: false }] });
  [3, 20, 13, 13, 13, 13, 3, 24, 13, 13].forEach((wd, i) => b.getColumn(i + 1).width = wd);
  b.mergeCells('B1:J1'); b.mergeCells('B2:J2');
  b.getCell('B1').value = 'Dashboard Gempa M6,7 Sulawesi Tengah'; b.getCell('B1').font = F({ size: 18, bold: true, color: { argb: NAVY } });
  b.getCell('B2').value = { formula: `"Kejadian 16 Juni 2026 · Dihitung dari "&COUNTA(Impact_Tracker!D5:D${DMAX})&" laporan, "&COUNTIF(Impact_Tracker!X5:X${DMAX},"Duplikat")&" duplikat tidak dihitung · Sumber: BNPB, BPBD, Basarnas, media"` };
  b.getCell('B2').font = F({ size: 9, color: { argb: 'FF6B7280' } });
  logos(wb, b, 7.05);
  const IT = c => `Impact_Tracker!$${c}$5:$${c}$${DMAX}`;
  const DD = `${IT('X')},"<>Duplikat"`;
  const kpi = [
    ['B', 'Titik terdampak', `COUNTIFS(${IT('D')},"<>",${DD})`, NAVY],
    ['C', 'Meninggal', `SUMIFS(${IT('S')},${DD})`, RED],
    ['D', 'Luka', `SUMIFS(${IT('T')},${DD})`, RED],
    ['E', 'Rumah rusak', `SUMIFS(${IT('U')},${DD})+SUMIFS(${IT('V')},${DD})`, NAVY],
    ['F', 'Perlu verifikasi', `COUNTIF(${IT('X')},"Perlu verifikasi")`, 'FFB45309'],
    ['H', 'Penerima manfaat (4W)', `SUM('4W'!$J$5:$J$${WMAX})`, NAVY],
  ];
  kpi.forEach(([col, label, f, color]) => {
    const l = b.getCell(`${col}4`), v = b.getCell(`${col}5`);
    l.value = label; l.font = F({ size: 9, color: { argb: 'FF6B7280' } });
    v.value = { formula: f }; v.font = F({ size: 22, bold: true, color: { argb: color } }); v.numFmt = '#,##0';
    [l, v].forEach(c => { c.fill = fill(GRAY); c.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 }; });
    v.border = { bottom: { style: 'thick', color: { argb: color } } };
  });
  b.getRow(5).height = 40;

  const section = (cell, text) => { const c = b.getCell(cell); c.value = text; c.font = F({ size: 11, bold: true, color: { argb: NAVY } }); };
  const thead = (row, cols, labels) => cols.forEach((c, i) => { const x = b.getCell(`${c}${row}`); x.value = labels[i]; x.font = F({ bold: true, size: 9, color: { argb: 'FF6B7280' } }); x.border = { bottom: thin }; });
  const cellsStyle = (n, cols) => cols.forEach(c => { const x = b.getCell(`${c}${n}`); x.font = F(); x.border = { bottom: thin }; if (c !== cols[0]) x.numFmt = '#,##0;-#,##0;-'; });
  const bar = (ref, color) => b.addConditionalFormatting({ ref, rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'max' }], color: { argb: color }, gradient: false }] });

  section('B8', 'Dampak per Kabupaten/Kota');
  thead(9, ['B', 'C', 'D', 'E', 'F'], ['Kab/Kota', 'Titik', 'Meninggal', 'Luka', 'Rumah rusak']);
  KAB.forEach((k, i) => {
    const n = 10 + i, crit = `${IT('L')},$B${n},${DD}`;
    b.getCell(`B${n}`).value = k;
    b.getCell(`C${n}`).value = { formula: `COUNTIFS(${crit})` };
    b.getCell(`D${n}`).value = { formula: `SUMIFS(${IT('S')},${crit})` };
    b.getCell(`E${n}`).value = { formula: `SUMIFS(${IT('T')},${crit})` };
    b.getCell(`F${n}`).value = { formula: `SUMIFS(${IT('U')},${crit})+SUMIFS(${IT('V')},${crit})` };
    cellsStyle(n, ['B', 'C', 'D', 'E', 'F']);
  });
  bar('C10:C14', NAVY); bar('F10:F14', RED);

  section('H8', 'Titik per Sektor');
  thead(9, ['H', 'I'], ['Sektor', 'Titik']);
  SEKTOR.forEach((s, i) => {
    const n = 10 + i;
    b.getCell(`H${n}`).value = s;
    b.getCell(`I${n}`).value = { formula: `COUNTIFS(${IT('Q')},$H${n},${DD})` };
    cellsStyle(n, ['H', 'I']);
  });
  bar('I10:I17', NAVY);

  section('B20', 'Respons per Sektor (4W)');
  thead(21, ['B', 'C', 'D', 'E'], ['Sektor', 'Aktivitas', 'Selesai', 'Penerima']);
  SEKTOR_4W.forEach((s, i) => {
    const n = 22 + i, rng = c => `'4W'!$${c}$5:$${c}$${WMAX}`;
    b.getCell(`B${n}`).value = s;
    b.getCell(`C${n}`).value = { formula: `COUNTIF(${rng('D')},$B${n})` };
    b.getCell(`D${n}`).value = { formula: `COUNTIFS(${rng('D')},$B${n},${rng('L')},"Selesai")` };
    b.getCell(`E${n}`).value = { formula: `SUMIFS(${rng('J')},${rng('D')},$B${n})` };
    cellsStyle(n, ['B', 'C', 'D', 'E']);
  });
  bar('E22:E27', NAVY);
  b.getCell('B29').value = 'Maksimal 5 warna (topik 08). Navy = jumlah, merah = korban/kerusakan, oranye = perlu verifikasi.';
  b.getCell('B29').font = F({ size: 8, italic: true, color: { argb: 'FF9CA3AF' } });

  wb.views = [{ activeTab: 3 }];
  await wb.xlsx.writeFile(path.join(OUT, 'Template_ImpactTracker_4W_Dashboard.xlsx'));
}

// ---- SitRep (Word)
async function word() {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, AlignmentType, Header, Footer, PageNumber, ImageRun, TabStopType } = D;
  const img = (k) => new ImageRun({ type: 'png', data: LOGO[k], transformation: { width: LW[k], height: LH } });
  const T = (text, o = {}) => new TextRun({ text, font: 'Arial', size: 20, ...o });
  const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [T(runs)], spacing: { after: 120 }, ...o });
  const H = (text) => new Paragraph({ children: [T(text, { bold: true, size: 26, color: '1B2A41' })], spacing: { before: 320, after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: 'C8102E', space: 4 } } });
  const fillIn = (text) => T(text, { color: '1B2A41', highlight: 'yellow' });
  const bullet = (runs) => new Paragraph({ children: Array.isArray(runs) ? runs : [T(runs)], bullet: { level: 0 }, spacing: { after: 60 } });
  const cell = (text, o = {}) => new TableCell({
    children: [new Paragraph({ children: [T(String(text), { bold: o.head, color: o.head ? 'FFFFFF' : undefined, size: 18 })], alignment: o.right ? AlignmentType.RIGHT : AlignmentType.LEFT })],
    shading: o.head ? { type: ShadingType.CLEAR, fill: '1B2A41' } : o.alt ? { type: ShadingType.CLEAR, fill: 'F3F4F6' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
  });
  const table = (headRow, rows, rightFrom = 99) => new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ tableHeader: true, children: headRow.map(h => cell(h, { head: true })) }),
      ...rows.map((r, i) => new TableRow({ children: r.map((v, j) => cell(v, { alt: i % 2, right: j >= rightFrom })) }))],
  });

  const doc = new Document({
    creator: 'IM Cell PMI', title: 'SitRep Gempa M6,7 Sulteng',
    styles: { default: { document: { run: { font: 'Arial', size: 20 } } } },
    sections: [{
      properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
      headers: { default: new Header({ children: [
        // halaman Letter 12240 twip - margin 2200 = 10040: logo IFRC rata kanan
        new Paragraph({ children: [img('pmi'), new TextRun({ text: '\t' }), img('ifrc')], tabStops: [{ type: TabStopType.RIGHT, position: 10040 }],
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: 'C8102E', space: 4 } } }),
      ] }) },
      footers: { default: new Footer({ children: [P([T('Kuning = isi/ganti sebelum distribusi. Review pendamping wajib sebelum kirim.  Hal. ', { size: 16, color: '6B7280' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, font: 'Arial', color: '6B7280' })])] }) },
      children: [
        P([T('LAPORAN SITUASI (SITREP)', { bold: true, size: 20, color: 'C8102E' })], { spacing: { after: 40 } }),
        P([T('Gempa M6,7 Sulawesi Tengah', { bold: true, size: 40, color: '1B2A41' })], { spacing: { after: 120 } }),
        table(['SitRep No.', 'Tanggal laporan', 'Periode', 'Disusun oleh'], [['01', '17 Juni 2026, 10.00 WITA', '16 Jun 19.00 – 17 Jun 08.00 WITA', '[Nama, IM Cell PMI]']]),
        P(''),
        H('1. Ringkasan Eksekutif'),
        P([T('Gempa M6,7 mengguncang Sulawesi Tengah pada 16 Juni 2026 dengan intensitas VII MMI di Kab. Sigi. Tercatat '), T('17 laporan dampak', { bold: true }), T(' di Kota Palu, Sigi, dan Poso; setelah duplikat dikeluarkan tersisa 14 titik. Korban: '), T('1 meninggal dan 8 luka', { bold: true }), T('. Kerusakan terberat di Kec. Palolo/Nokilalaki, Sigi: 15 rumah rusak berat, 12 rusak ringan, dan 4 tempat ibadah.')]),
        P([T('Akses Jalan Trans Napu (Palolo, Dongi-dongi, Napu) rusak dan tertutup longsor, sehingga distribusi bantuan ke wilayah pedalaman terhambat. Longsor di Gunung Kamarora memutus saluran air bersih. '), fillIn('[Tambah 1 kalimat: kebutuhan paling mendesak hari ini]')]),
        H('2. Situasi Terkini'),
        table(['Kab/Kota', 'Titik', 'Meninggal', 'Luka', 'Rumah rusak', 'Catatan'], [
          ['Kota Palu', '7', '0', '2', '0', 'Jembatan III ditutup; RS sempat evakuasi pasien'],
          ['Kab. Sigi', '5', '1', '6', '27', 'Terberat; WASH terputus di Kamarora'],
          ['Kab. Poso', '2', '0', '0', '0', 'Akses Trans Napu rusak'],
          ['Total', '14', '1', '8', '27', '3 laporan duplikat tidak dihitung'],
        ], 1),
        P([T('Sumber: BNPB, BPBD Sulteng, Basarnas, Pemkab Sigi, media; dibersihkan IM Cell. Lihat sheet Impact_Tracker.', { size: 16, color: '6B7280', italics: true })]),
        P([T('Belum terverifikasi: ', { bold: true }), T('lokasi korban meninggal di Sigi; kecamatan rumah rusak (Palolo atau Nokilalaki, angka kedua laporan identik); jumlah pengungsi belum ada data.')]),
        H('3. Respons PMI dan Aktor Lain'),
        P([T('CONTOH FIKTIF', { bold: true, color: 'C8102E' }), T(' untuk latihan; ganti dengan data dari sheet 4W.')]),
        table(['Who', 'What', 'Where', 'Penerima manfaat', 'Status'], W4.map(r => [r[0], r[1], `${r[4]}, ${r[3]}`, `${r[8]} ${r[9]}`, r[10]]), 3),
        H('4. Rencana 24–48 Jam ke Depan'),
        bullet([fillIn('[Assessment cepat WASH dan shelter di Palolo dan Nokilalaki]')]),
        bullet([fillIn('[Verifikasi lokasi korban dan rumah rusak bersama Pemkab Sigi]')]),
        bullet([fillIn('[Tambah truk tangki air ke Kamarora]')]),
        bullet([fillIn('[Koordinasi rute alternatif ke Napu dengan BPBD]')]),
        H('5. Tantangan'),
        bullet('Akses Trans Napu tertutup longsor: distribusi ke Lore Utara dan Lore Timur terhambat.'),
        bullet('Data ganda dan tidak seragam antar sumber (Kantor Bupati Sigi dilaporkan 3 kali).'),
        bullet('Data pengungsi dan kebutuhan per sektor belum tersedia.'),
        bullet([fillIn('[Tambah kendala lapangan lain]')]),
        H('Kontak'),
        P([T('IM Cell PMI: '), fillIn('[Nama · nomor HP · email]')]),
        P([T('Simpan sebagai: 2026-06-17_SitRep_Harian_v1.docx (format nama topik 02).', { size: 16, color: '6B7280', italics: true })]),
      ],
    }],
  });
  fs.writeFileSync(path.join(OUT, 'Template_SitRep.docx'), await Packer.toBuffer(doc));
}

// Cek: angka di teks SitRep harus sama dengan data.
const live = DAMPAK.filter(r => r[18] !== 'Duplikat');
const sum = k => live.reduce((a, r) => a + r[k], 0);
const byKab = k => live.filter(r => r[8] === k).length;
if (!(live.length === 14 && sum(13) === 1 && sum(14) === 8 && sum(15) + sum(16) === 27 && byKab('Kota Palu') === 7 && byKab('Kab. Sigi') === 5 && byKab('Kab. Poso') === 2))
  throw new Error('Angka SitRep tidak sama dengan DAMPAK');

(async () => { await excel(); await word(); console.log('ok'); })();
