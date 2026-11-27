// Generates assets/templates/*.xlsx and *.docx. Usage: node templates.js <outDir>
const ExcelJS = require('exceljs');
const D = require('docx');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const RED = 'FFC8102E', NAVY = 'FF1B2A41', GRAY = 'FFF3F4F6', LINE = 'FFD1D5DB', INPUT = 'FFFFF8E1', BLUE = 'FF0000FF';
const F = (o = {}) => ({ name: 'Arial', size: 10, ...o });
const thin = { style: 'thin', color: { argb: LINE } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
const fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });

const KAB = ['Kota Palu', 'Sigi', 'Poso', 'Parigi Moutong', 'Donggala'];
const SEKTOR = ['Akses & Infrastruktur', 'Kesehatan', 'Pendidikan', 'Pemerintahan', 'Permukiman', 'WASH', 'Ekonomi', 'Korban Jiwa'];
const SEKTOR_4W = ['WASH', 'Kesehatan', 'Shelter', 'Logistik', 'Dukungan Psikososial', 'RFL'];
const STATUS_4W = ['Rencana', 'Berjalan', 'Selesai', 'Tertunda'];
const STATUS_DATA = ['Valid', 'Perlu verifikasi', 'Duplikat'];

// Cleaned from "Gempa M6,7 Sulteng 16Jun2026 - Titik Terdampak (IMPMI).xlsx"
// [lokasi, kec, kab, sektor, tingkat, meninggal, luka, RB, RR, ibadah, keterangan, sumber, status, catatan]
const DAMPAK = [
  ['Jembatan III Palu', 'Palu Barat', 'Kota Palu', 'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Retak struktur, ditutup sementara', 'BPBD Sulteng / ANTARA', 'Valid', ''],
  ['Universitas Tadulako (Auditorium)', 'Mantikulore', 'Kota Palu', 'Pendidikan', 'Sedang', 0, 0, 0, 0, 0, 'Auditorium & beberapa gedung rusak; tidak ada korban', 'Basarnas Palu / CNN Indonesia', 'Valid', ''],
  ['RSUD Undata Palu', 'Mantikulore', 'Kota Palu', 'Kesehatan', 'Ringan', 0, 0, 0, 0, 0, 'Pasien sempat dievakuasi lalu kembali; layanan aman', 'Basarnas Palu / CNN Indonesia', 'Valid', ''],
  ['Bandara Mutiara SIS Al-Jufri', 'Palu Selatan', 'Kota Palu', 'Akses & Infrastruktur', 'Ringan', 0, 0, 0, 0, 0, 'Aman, terdapat keretakan di beberapa titik', 'Basarnas/BPBD / CNN Indonesia', 'Valid', ''],
  ['Kantor Bupati Sigi', 'Sigi Biromaru', 'Sigi', 'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Bangunan rusak', 'Harian Mercusuar', 'Valid', 'Dilaporkan 3 sumber; 2 baris lain ditandai Duplikat'],
  ['Jalan Penghubung Palolo', 'Palolo', 'Sigi', 'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Akses jalan rusak', 'kumparan', 'Perlu verifikasi', 'Titik = pusat kecamatan; desa kosong'],
  ['Akses jalan Napu', 'Lore Utara', 'Poso', 'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Akses jalan rusak (area Napu)', 'kumparan', 'Perlu verifikasi', 'Koordinat area, bukan titik pasti'],
  ['Longsor Gunung Kamarora', 'Nokilalaki', 'Sigi', 'WASH', 'Berat', 0, 0, 0, 0, 0, 'Longsor; saluran air terputus', 'BPBD Sulteng / Kumparan', 'Valid', ''],
  ['Hotel Best Western Coco Palu', 'Palu Selatan', 'Kota Palu', 'Ekonomi', 'Ringan', 0, 0, 0, 0, 0, 'Plafon jatuh di beberapa ruang', 'BNPB', 'Valid', ''],
  ['RS Samaritan Palu', 'Palu Selatan', 'Kota Palu', 'Kesehatan', 'Ringan', 0, 0, 0, 0, 0, 'Pasien dievakuasi ke halaman RS', 'BMKG', 'Valid', ''],
  ['Kota Palu (umum)', '', 'Kota Palu', 'Korban Jiwa', '-', 0, 2, 0, 0, 0, '2 warga luka ringan', 'BNPB', 'Perlu verifikasi', 'Kab/Kota di sumber tertulis "Kota Palu, Parigi Moutong, Sigi"'],
  ['Kantor Bupati Sigi', 'Sigi Biromaru', 'Sigi', 'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Plafon dan sebagian lantai retak', 'BNPB', 'Duplikat', 'Sama dengan baris Kantor Bupati Sigi pertama'],
  ['Kantor Bupati Sigi', 'Sigi Biromaru', 'Sigi', 'Pemerintahan', 'Sedang', 0, 0, 0, 0, 0, 'Plafon dan sebagian lantai retak', 'BMKG', 'Duplikat', 'Sama dengan baris Kantor Bupati Sigi pertama'],
  ['Kecamatan Palolo', 'Palolo', 'Sigi', 'Permukiman', 'Berat', 0, 6, 15, 12, 4, '15 rumah RB, 12 RR, 4 tempat ibadah; 6 luka, 2 dirujuk RSUD Torabelo', 'Pemkab Sigi', 'Perlu verifikasi', 'Angka sama dengan laporan Nokilalaki; kecamatan belum pasti'],
  ['Kecamatan Nokilalaki', 'Nokilalaki', 'Sigi', 'Permukiman', 'Berat', 0, 6, 15, 12, 4, 'Angka identik dengan laporan Palolo', 'Polres Sigi', 'Duplikat', 'Dihitung sekali (lihat baris Palolo)'],
  ['Kabupaten Sigi (umum)', '', 'Sigi', 'Korban Jiwa', '-', 1, 0, 0, 0, 0, '1 warga meninggal; lokasi belum dirilis', 'BNPB', 'Perlu verifikasi', 'Lokasi spesifik belum ada'],
  ['Kawasan Dongi-dongi, Jln Trans Napu', 'Lore Timur', 'Poso', 'Akses & Infrastruktur', 'Sedang', 0, 0, 0, 0, 0, 'Jalan Trans Napu rusak; hambat distribusi', 'BPBD Sulteng', 'Valid', ''],
];

// CONTOH FIKTIF for training
const W4 = [
  ['PMI Kab. Sigi', 'Distribusi air bersih (truk tangki)', 'WASH', 'Jiwa terlayani air bersih', 'Sigi', 'Nokilalaki', 'Kamarora A', '2026-06-17', '2026-06-30', 450, 'Jiwa', 'Berjalan'],
  ['PMI Kab. Sigi', 'Pos kesehatan & pertolongan pertama', 'Kesehatan', 'Pasien dilayani pos kesehatan', 'Sigi', 'Palolo', '', '2026-06-17', '2026-06-24', 64, 'Orang', 'Berjalan'],
  ['PMI Prov. Sulteng', 'Distribusi kit kebersihan', 'WASH', 'KK menerima kit kebersihan', 'Sigi', 'Palolo', '', '2026-06-18', '2026-06-18', 27, 'KK', 'Selesai'],
  ['PMI Kota Palu', 'Dukungan psikososial pasien RS', 'Dukungan Psikososial', '', 'Kota Palu', 'Palu Selatan', 'Tatura Selatan', '2026-06-17', '2026-06-19', 40, 'Orang', 'Selesai'],
  ['Dinas Sosial Sigi', 'Terpal & tenda keluarga', 'Shelter', '', 'Sigi', 'Palolo', '', '2026-06-18', '', 15, 'KK', 'Rencana'],
];
const IND = [
  ['Jiwa terlayani air bersih', 'WASH', 'Jiwa', 1200],
  ['Pasien dilayani pos kesehatan', 'Kesehatan', 'Orang', 150],
  ['KK menerima kit kebersihan', 'WASH', 'KK', 27],
];

function head(ws, row, labels, widths) {
  const r = ws.getRow(row);
  labels.forEach((l, i) => {
    const c = r.getCell(i + 1);
    c.value = l; c.font = F({ bold: true, color: { argb: 'FFFFFFFF' } }); c.fill = fill(NAVY);
    c.alignment = { vertical: 'middle', wrapText: true }; c.border = box;
    if (widths) ws.getColumn(i + 1).width = widths[i];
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

async function excel() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IM Cell PMI'; wb.calcProperties.fullCalcOnLoad = true;

  // ---- Petunjuk
  const p = wb.addWorksheet('Petunjuk', { views: [{ showGridLines: false }] });
  p.getColumn(1).width = 4; p.getColumn(2).width = 28; p.getColumn(3).width = 90;
  title(p, 'Template IM Cell PMI: 4W, Impact Tracker, Dashboard', 'Contoh isi: Gempa M6,7 Sulawesi Tengah, 16 Juni 2026. Baris 4W dan target bertanda CONTOH adalah data fiktif untuk latihan.', 3);
  const rows = [
    ['Cara pakai', ''],
    ['1. Data_Dampak', 'Satu baris per laporan dampak. Isi Status data: Valid / Perlu verifikasi / Duplikat. Baris Duplikat tidak ikut dihitung di Dashboard.'],
    ['2. 4W', 'Satu baris per aktivitas. Update maksimal 24 jam setelah aktivitas. Kolom Indikator menghubungkan baris ini ke Impact Tracker.'],
    ['3. Impact_Tracker', 'Isi indikator, satuan, dan target (dari hitungan kebutuhan / PIN, topik 05). Realisasi terhitung otomatis dari 4W. Isi kolom Analisis deviasi.'],
    ['4. Dashboard', 'Tidak perlu diisi. Semua angka dihitung dari sheet lain.'],
    ['', ''],
    ['Warna sel', ''],
    ['Kuning', 'Sel input: boleh diisi atau diubah.'],
    ['Putih / abu', 'Rumus: jangan ditimpa.'],
    ['Merah di Impact Tracker', 'Deviasi lebih dari 30%: eskalasi ke pendamping (topik 06).'],
    ['', ''],
    ['Cek kualitas sebelum rilis (5 dimensi)', ''],
    ['Accuracy', 'Apakah data sesuai kenyataan? Cocokkan dengan sumber resmi (BNPB, BPBD).'],
    ['Completeness', 'Apakah semua field terisi? Contoh: lokasi Kabupaten Sigi (umum) belum punya kecamatan.'],
    ['Timeliness', 'Apakah data masih relevan? Cantumkan tanggal update.'],
    ['Consistency', 'Apakah penulisan seragam? Data asli menulis "Sigi" dan "Kab. Sigi"; di sini dipakai dropdown.'],
    ['Uniqueness', 'Apakah ada duplikasi? Contoh: Kantor Bupati Sigi dilaporkan 3 kali; angka Palolo dan Nokilalaki identik.'],
    ['', ''],
    ['Nama file', 'Simpan dengan format topik 02: YYYY-MM-DD_Tipe_Deskripsi_v{N}.xlsx, misal 2026-06-17_4W_Gempa-Sulteng_v1.xlsx'],
  ];
  rows.forEach((r, i) => {
    const row = p.getRow(i + 5); row.getCell(2).value = r[0]; row.getCell(3).value = r[1];
    row.getCell(2).font = F({ bold: !r[1] || r[0].length < 20, color: { argb: !r[1] ? RED : NAVY } });
    row.getCell(3).font = F(); row.getCell(3).alignment = { wrapText: true, vertical: 'top' };
    if (r[0] === 'Kuning') row.getCell(2).fill = fill(INPUT);
  });

  // ---- Data_Dampak
  const d = wb.addWorksheet('Data_Dampak', { views: [{ state: 'frozen', ySplit: 4, xSplit: 2 }] });
  title(d, 'Data Dampak per Titik', 'Sumber: Gempa M6,7 Sulteng 16Jun2026 - Titik Terdampak (IMPMI).xlsx, dibersihkan IM Cell. Angka korban dan rumah hanya dihitung jika Status data bukan Duplikat.', 15);
  head(d, 4, ['ID', 'Nama Lokasi', 'Kecamatan', 'Kab/Kota', 'Sektor', 'Tingkat Kerusakan', 'Meninggal', 'Luka', 'Rumah Rusak Berat', 'Rumah Rusak Ringan', 'Tempat Ibadah Rusak', 'Keterangan', 'Sumber', 'Status Data', 'Catatan Kualitas'],
    [7, 32, 15, 13, 20, 12, 10, 8, 11, 11, 11, 44, 24, 15, 40]);
  const DMAX = 200;
  for (let i = 0; i < DMAX - 4; i++) {
    const r = d.getRow(5 + i), v = DAMPAK[i];
    r.getCell(1).value = `D${String(i + 1).padStart(3, '0')}`;
    for (let c = 2; c <= 15; c++) {
      const cell = r.getCell(c);
      if (v) cell.value = v[c - 2] === '' ? null : v[c - 2];
      cell.fill = fill(INPUT); cell.border = box; cell.font = F();
      cell.alignment = { vertical: 'top', wrapText: c === 12 || c === 15 };
      if (c >= 7 && c <= 11) cell.numFmt = '#,##0;-#,##0;-';
    }
    r.getCell(1).font = F({ color: { argb: 'FF6B7280' } }); r.getCell(1).border = box;
  }
  list(d, `D5:D${DMAX}`, KAB); list(d, `E5:E${DMAX}`, SEKTOR);
  list(d, `F5:F${DMAX}`, ['Ringan', 'Sedang', 'Berat', '-']); list(d, `N5:N${DMAX}`, STATUS_DATA);
  d.addConditionalFormatting({ ref: `A5:O${DMAX}`, rules: [
    { type: 'expression', formulae: ['$N5="Duplikat"'], style: { font: { color: { argb: 'FF9CA3AF' }, strike: true } } },
    { type: 'expression', formulae: ['$N5="Perlu verifikasi"'], style: { fill: fill('FFFDECEC') } },
  ] });

  // ---- 4W
  const w = wb.addWorksheet('4W', { views: [{ state: 'frozen', ySplit: 4 }] });
  title(w, '4W Matrix: Who, What, Where, When', 'Baris 1-5 = CONTOH FIKTIF untuk latihan; hapus atau timpa saat dipakai. Update maksimal 24 jam setelah aktivitas.', 14);
  head(w, 4, ['No', 'Who (Organisasi)', 'What (Kegiatan)', 'Sektor', 'Indikator (untuk Impact Tracker)', 'Where: Kab/Kota', 'Where: Kecamatan', 'Where: Desa', 'When: Mulai', 'When: Selesai', 'Jumlah Penerima Manfaat', 'Satuan', 'Status', 'Keterangan'],
    [6, 22, 34, 18, 30, 14, 16, 16, 12, 12, 13, 9, 11, 22]);
  const WMAX = 304;
  for (let i = 0; i < WMAX - 4; i++) {
    const r = w.getRow(5 + i), v = W4[i];
    r.getCell(1).value = i + 1; r.getCell(1).border = box; r.getCell(1).font = F({ color: { argb: 'FF6B7280' } });
    for (let c = 2; c <= 14; c++) {
      const cell = r.getCell(c), val = v ? (c === 14 ? 'CONTOH FIKTIF' : v[c - 2]) : null;
      cell.value = (c === 9 || c === 10) && val ? new Date(val) : (val === '' ? null : val);
      cell.fill = fill(INPUT); cell.border = box; cell.font = F();
      if (c === 9 || c === 10) cell.numFmt = 'dd mmm yyyy';
      if (c === 11) cell.numFmt = '#,##0';
    }
  }
  list(w, `D5:D${WMAX}`, SEKTOR_4W); list(w, `F5:F${WMAX}`, KAB); list(w, `M5:M${WMAX}`, STATUS_4W);
  list(w, `L5:L${WMAX}`, ['Jiwa', 'KK', 'Orang', 'Unit', 'Liter', 'Paket']);
  w.dataValidations.add(`E5:E${WMAX}`, { type: 'list', allowBlank: true, formulae: ['Impact_Tracker!$A$5:$A$24'] });

  // ---- Impact_Tracker
  const t = wb.addWorksheet('Impact_Tracker', { views: [{ state: 'frozen', ySplit: 4 }] });
  title(t, 'Impact Tracker: Target vs Realisasi', 'Realisasi = jumlah penerima manfaat di sheet 4W dengan indikator yang sama. Target CONTOH FIKTIF; ganti dengan hasil hitungan kebutuhan / PIN (topik 05).', 9);
  head(t, 4, ['Indikator', 'Sektor', 'Satuan', 'Target', 'Realisasi', 'Capaian %', 'Deviasi %', 'Status', 'Analisis Deviasi (wajib diisi)'],
    [34, 14, 9, 11, 11, 11, 11, 13, 56]);
  for (let i = 0; i < 20; i++) {
    const n = 5 + i, r = t.getRow(n), v = IND[i] || [];
    [0, 1, 2, 3].forEach(k => { const c = r.getCell(k + 1); c.value = v[k] ?? null; c.fill = fill(INPUT); });
    r.getCell(5).value = { formula: `IF(A${n}="","",SUMIFS('4W'!$K$5:$K$${WMAX},'4W'!$E$5:$E$${WMAX},A${n}))` };
    r.getCell(6).value = { formula: `IF(OR(A${n}="",D${n}=""),"",IFERROR(E${n}/D${n},0))` };
    r.getCell(7).value = { formula: `IF(F${n}="","",F${n}-1)` };
    r.getCell(8).value = { formula: `IF(F${n}="","",IF(F${n}>=1,"Tercapai",IF(G${n}<-0.3,"Eskalasi","Berjalan")))` };
    r.getCell(9).value = i === 0 ? 'CONTOH: distribusi baru 1 desa; akses Trans Napu tertutup longsor sehingga truk tangki belum masuk desa lain.' : null;
    r.getCell(9).fill = fill(INPUT);
    for (let c = 1; c <= 9; c++) { const x = r.getCell(c); x.border = box; x.font = F(); x.alignment = { vertical: 'top', wrapText: c === 9 }; }
    r.getCell(4).numFmt = r.getCell(5).numFmt = '#,##0';
    r.getCell(6).numFmt = r.getCell(7).numFmt = '0%';
  }
  list(t, 'B5:B24', SEKTOR_4W);
  t.addConditionalFormatting({ ref: 'H5:H24', rules: [
    { type: 'containsText', operator: 'containsText', text: 'Eskalasi', style: { fill: fill('FFFDECEC'), font: { color: { argb: RED }, bold: true } } },
    { type: 'containsText', operator: 'containsText', text: 'Tercapai', style: { fill: fill('FFE7F6EC'), font: { color: { argb: 'FF15803D' }, bold: true } } },
  ] });
  t.addConditionalFormatting({ ref: 'F5:F24', rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'num', value: 1 }], color: { argb: 'FF1B2A41' }, gradient: false }] });

  // ---- Dashboard
  const b = wb.addWorksheet('Dashboard', { views: [{ showGridLines: false }] });
  [3, 18, 13, 13, 13, 13, 3, 30, 13, 13].forEach((wd, i) => b.getColumn(i + 1).width = wd);
  b.mergeCells('B1:J1'); b.mergeCells('B2:J2');
  b.getCell('B1').value = 'Dashboard Gempa M6,7 Sulawesi Tengah'; b.getCell('B1').font = F({ size: 18, bold: true, color: { argb: NAVY } });
  b.getCell('B2').value = { formula: `"Kejadian 16 Juni 2026 · Dihitung dari "&COUNTA(Data_Dampak!B5:B${DMAX})&" laporan, "&COUNTIF(Data_Dampak!N5:N${DMAX},"Duplikat")&" duplikat tidak dihitung · Sumber: BNPB, BPBD, Basarnas, media"` };
  b.getCell('B2').font = F({ size: 9, color: { argb: 'FF6B7280' } });
  b.getRow(1).height = 30;
  const DD = `Data_Dampak!$N$5:$N$${DMAX},"<>Duplikat"`;
  const kpi = [
    ['B', 'Titik terdampak', `COUNTIFS(Data_Dampak!$B$5:$B$${DMAX},"<>",${DD})`, NAVY],
    ['C', 'Meninggal', `SUMIFS(Data_Dampak!$G$5:$G$${DMAX},${DD})`, RED],
    ['D', 'Luka', `SUMIFS(Data_Dampak!$H$5:$H$${DMAX},${DD})`, RED],
    ['E', 'Rumah rusak', `SUMIFS(Data_Dampak!$I$5:$I$${DMAX},${DD})+SUMIFS(Data_Dampak!$J$5:$J$${DMAX},${DD})`, NAVY],
    ['F', 'Perlu verifikasi', `COUNTIF(Data_Dampak!$N$5:$N$${DMAX},"Perlu verifikasi")`, 'FFB45309'],
    ['H', 'Penerima manfaat (4W)', `SUM('4W'!$K$5:$K$${WMAX})`, NAVY],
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
  section('B8', 'Dampak per Kabupaten/Kota');
  thead(9, ['B', 'C', 'D', 'E', 'F'], ['Kab/Kota', 'Titik', 'Meninggal', 'Luka', 'Rumah rusak']);
  KAB.forEach((k, i) => {
    const n = 10 + i, crit = `Data_Dampak!$D$5:$D$${DMAX},$B${n},${DD}`;
    b.getCell(`B${n}`).value = k;
    b.getCell(`C${n}`).value = { formula: `COUNTIFS(${crit})` };
    b.getCell(`D${n}`).value = { formula: `SUMIFS(Data_Dampak!$G$5:$G$${DMAX},${crit})` };
    b.getCell(`E${n}`).value = { formula: `SUMIFS(Data_Dampak!$H$5:$H$${DMAX},${crit})` };
    b.getCell(`F${n}`).value = { formula: `SUMIFS(Data_Dampak!$I$5:$I$${DMAX},${crit})+SUMIFS(Data_Dampak!$J$5:$J$${DMAX},${crit})` };
    ['B', 'C', 'D', 'E', 'F'].forEach(c => { const x = b.getCell(`${c}${n}`); x.font = F(); x.border = { bottom: thin }; if (c !== 'B') x.numFmt = '#,##0;-#,##0;-'; });
  });
  b.addConditionalFormatting({ ref: 'C10:C14', rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'max' }], color: { argb: 'FF1B2A41' }, gradient: false }] });
  b.addConditionalFormatting({ ref: 'F10:F14', rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'max' }], color: { argb: RED }, gradient: false }] });

  section('H8', 'Titik per Sektor');
  thead(9, ['H', 'I'], ['Sektor', 'Titik']);
  SEKTOR.forEach((s, i) => {
    const n = 10 + i;
    b.getCell(`H${n}`).value = s;
    b.getCell(`I${n}`).value = { formula: `COUNTIFS(Data_Dampak!$E$5:$E$${DMAX},$H${n},${DD})` };
    ['H', 'I'].forEach(c => { b.getCell(`${c}${n}`).font = F(); b.getCell(`${c}${n}`).border = { bottom: thin }; });
  });
  b.addConditionalFormatting({ ref: 'I10:I17', rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'max' }], color: { argb: 'FF1B2A41' }, gradient: false }] });

  section('B20', 'Capaian Respons (Impact Tracker)');
  thead(21, ['B', 'E', 'F'], ['Indikator', 'Capaian', 'Status']);
  for (let i = 0; i < 6; i++) {
    const n = 22 + i, s = 5 + i;
    b.mergeCells(`B${n}:D${n}`);
    b.getCell(`B${n}`).value = { formula: `IF(Impact_Tracker!A${s}="","",Impact_Tracker!A${s})` };
    b.getCell(`E${n}`).value = { formula: `IF(Impact_Tracker!A${s}="","",Impact_Tracker!F${s})` }; b.getCell(`E${n}`).numFmt = '0%';
    b.getCell(`F${n}`).value = { formula: `IF(Impact_Tracker!A${s}="","",Impact_Tracker!H${s})` };
    ['B', 'E', 'F'].forEach(c => { b.getCell(`${c}${n}`).font = F(); b.getCell(`${c}${n}`).border = { bottom: thin }; });
  }
  b.addConditionalFormatting({ ref: 'E22:E27', rules: [{ type: 'dataBar', cfvo: [{ type: 'num', value: 0 }, { type: 'num', value: 1 }], color: { argb: 'FF1B2A41' }, gradient: false }] });
  b.addConditionalFormatting({ ref: 'F22:F27', rules: [
    { type: 'containsText', operator: 'containsText', text: 'Eskalasi', style: { font: { color: { argb: RED }, bold: true } } },
    { type: 'containsText', operator: 'containsText', text: 'Tercapai', style: { font: { color: { argb: 'FF15803D' }, bold: true } } },
  ] });
  b.getCell('B29').value = 'Maksimal 5 warna (topik 07). Navy = jumlah, merah = korban/kerusakan/eskalasi, hijau = tercapai.';
  b.getCell('B29').font = F({ size: 8, italic: true, color: { argb: 'FF9CA3AF' } });

  wb.views = [{ activeTab: 4 }];
  await wb.xlsx.writeFile(path.join(OUT, 'Template_4W_ImpactTracker_Dashboard.xlsx'));
}

// ---- SitRep (Word)
async function word() {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, AlignmentType, Header, Footer, PageNumber } = D;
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
      headers: { default: new Header({ children: [P([T('PALANG MERAH INDONESIA · IM CELL', { bold: true, size: 16, color: 'C8102E' }), T('     Template SitRep · topik 06 e-learning IM', { size: 16, color: '6B7280' })])] }) },
      footers: { default: new Footer({ children: [P([T('Kuning = isi/ganti sebelum distribusi. Review pendamping wajib sebelum kirim.  Hal. ', { size: 16, color: '6B7280' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, font: 'Arial', color: '6B7280' })])] }) },
      children: [
        P([T('LAPORAN SITUASI (SITREP)', { bold: true, size: 20, color: 'C8102E' })], { spacing: { after: 40 } }),
        P([T('Gempa M6,7 Sulawesi Tengah', { bold: true, size: 40, color: '1B2A41' })], { spacing: { after: 120 } }),
        table(['SitRep No.', 'Tanggal laporan', 'Periode', 'Disusun oleh'], [[ '01', '17 Juni 2026, 10.00 WITA', '16 Jun 19.00 – 17 Jun 08.00 WITA', '[Nama, IM Cell PMI]' ]]),
        P(''),
        H('1. Ringkasan Eksekutif'),
        P([T('Gempa M6,7 mengguncang Sulawesi Tengah pada 16 Juni 2026 dengan intensitas VII MMI di Kab. Sigi. Tercatat '), T('17 laporan dampak', { bold: true }), T(' di Kota Palu, Sigi, dan Poso; setelah duplikat dikeluarkan tersisa 14 titik. Korban: '), T('1 meninggal dan 8 luka', { bold: true }), T('. Kerusakan terberat di Kec. Palolo/Nokilalaki, Sigi: 15 rumah rusak berat, 12 rusak ringan, dan 4 tempat ibadah.')]),
        P([T('Akses Jalan Trans Napu (Palolo, Dongi-dongi, Napu) rusak dan tertutup longsor, sehingga distribusi bantuan ke wilayah pedalaman terhambat. Longsor di Gunung Kamarora memutus saluran air bersih. '), fillIn('[Tambah 1 kalimat: kebutuhan paling mendesak hari ini]')]),
        H('2. Situasi Terkini'),
        table(['Kab/Kota', 'Titik', 'Meninggal', 'Luka', 'Rumah rusak', 'Catatan'], [
          ['Kota Palu', '7', '0', '2', '0', 'Jembatan III ditutup; RS sempat evakuasi pasien'],
          ['Sigi', '5', '1', '6', '27', 'Terberat; WASH terputus di Kamarora'],
          ['Poso', '2', '0', '0', '0', 'Akses Trans Napu rusak'],
          ['Total', '14', '1', '8', '27', '3 laporan duplikat tidak dihitung'],
        ], 1),
        P([T('Sumber: BNPB, BPBD Sulteng, Basarnas, Pemkab Sigi, media; dibersihkan IM Cell. Lihat sheet Data_Dampak.', { size: 16, color: '6B7280', italics: true })]),
        P([T('Belum terverifikasi: ', { bold: true }), T('lokasi korban meninggal di Sigi; kecamatan rumah rusak (Palolo atau Nokilalaki, angka kedua laporan identik); jumlah pengungsi belum ada data.')]),
        H('3. Respons PMI dan Aktor Lain'),
        P([T('CONTOH FIKTIF', { bold: true, color: 'C8102E' }), T(' untuk latihan; ganti dengan data dari sheet 4W.')]),
        table(['Who', 'What', 'Where', 'Penerima manfaat', 'Status'], W4.map(r => [r[0], r[1], `${r[5]}, ${r[4]}`, `${r[9]} ${r[10]}`, r[11]]), 3),
        H('4. Rencana 24–48 Jam ke Depan'),
        bullet([fillIn('[Assessment cepat WASH dan shelter di Palolo dan Nokilalaki]')]),
        bullet([fillIn('[Verifikasi lokasi korban dan rumah rusak bersama Pemkab Sigi]')]),
        bullet([fillIn('[Tambah truk tangki air ke Kamarora; target 1.200 jiwa]')]),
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

// Self-check: dashboard totals used in SitRep text must match the data.
const live = DAMPAK.filter(r => r[12] !== 'Duplikat');
const sum = k => live.reduce((a, r) => a + r[k], 0);
console.assert(live.length === 14 && sum(5) === 1 && sum(6) === 8 && sum(7) + sum(8) === 27, 'SitRep numbers out of sync with DAMPAK');
['Kota Palu', 'Sigi', 'Poso'].forEach(k => console.log(k, live.filter(r => r[2] === k).length));

(async () => { await excel(); await word(); console.log('ok'); })();
