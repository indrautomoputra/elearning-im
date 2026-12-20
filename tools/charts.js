// Generator grafik IM Cell PMI: satu gaya untuk semua SVG (800x500).
// Menghasilkan versi terang (grafik-xx.svg) dan gelap (grafik-xx-dark.svg).
// Isi grafik mengikuti teks Markdown topik terkait.
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

// Nilai mengikuti assets/css/tokens.css (redMid, redLine, invLine: turunan khusus grafik).
const LIGHT = {
  bg: '#FFFFFF', ink: '#011E41', text: '#3F3B38', muted: '#706964', faint: '#A8A29E',
  line: '#E7E5E4', line2: '#D6D3D1', surface: '#F5F5F4', red: '#D22730', redSoft: '#FBEEEE', redMid: '#E3737A', redLine: '#F1C4C7',
  green: '#166534', greenSoft: '#E8F0EB', orange: '#B45309', orangeSoft: '#FDF3E4',
  inv: '#011E41', onInv: '#FFFFFF', onInvMuted: '#C9C5C2', onInvAccent: '#FF8A80', invLine: '#1F3A5C', onRed: '#FFFFFF', onRedMuted: '#FFE4E5',
};
const DARK = {
  bg: '#121212', ink: '#F5F5F4', text: '#D0D0D0', muted: '#9A9A9A', faint: '#6E6E6E',
  line: '#2A2A2A', line2: '#3A3A3A', surface: '#181818', red: '#F45D6A', redSoft: '#2D1B1D', redMid: '#A8434D', redLine: '#55282D',
  green: '#4ADE80', greenSoft: '#192B1F', orange: '#FBBF24', orangeSoft: '#33280F',
  inv: '#F5F5F4', onInv: '#121212', onInvMuted: '#57534E', onInvAccent: '#D22730', invLine: '#D6D3D1', onRed: '#0C0C0C', onRedMuted: '#2D1B1D',
};
let C = LIGHT, SUFFIX = '';

const FONT = "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size || 13}" font-weight="${o.weight || 400}" fill="${o.fill || C.text}"` +
  `${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
const EYEBROW = (x, y, s, fill, anchor) => T(x, y, s.toUpperCase(), { size: 10.5, weight: 600, fill: fill || C.muted, ls: 1, anchor });
const R = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 10}" fill="${o.fill || C.bg}"` +
  `${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}/>`;
const L = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke || C.faint}" stroke-width="${o.sw || 1.5}"` +
  `${o.arrow ? ' marker-end="url(#arrow)"' : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
const P = (d, o = {}) =>
  `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.faint}" stroke-width="${o.sw || 1.5}"${o.arrow ? ` marker-end="url(#${o.arrow === 'red' ? 'arrowRed' : 'arrow'})"` : ''}/>`;
const BADGE = (cx, cy, n, o = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${o.r || 12}" fill="${o.fill || C.inv}"/>` +
  T(cx, cy + 4, n, { size: 11.5, weight: 700, fill: o.color || C.onInv, anchor: 'middle' });
const PILL = (x, y, s, fill, color, w) => {
  const width = w || s.length * 6.6 + 20;
  return R(x, y, width, 22, { r: 11, fill }) + T(x + width / 2, y + 15, s, { size: 11, weight: 600, fill: color, anchor: 'middle' });
};
const lines = (x, y, arr, o = {}) => arr.map((s, i) => T(x, y + i * (o.step || 18), s, o)).join('');
const bullets = (x, y, arr, o = {}) => arr.map((s, i) =>
  `<circle cx="${x + 3}" cy="${y + i * (o.step || 18) - 4}" r="2.2" fill="${o.dot || C.faint}"/>` +
  T(x + 12, y + i * (o.step || 18), s, { size: o.size || 12, fill: o.fill || C.text })).join('');

function svg(file, title, subtitle, body, source) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img" aria-label="${esc(title)}" font-family="${FONT}">
<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.faint}"/></marker><marker id="arrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.red}"/></marker></defs>
${R(0, 0, 800, 500, { r: 0, fill: C.bg })}
${T(40, 50, title, { size: 22, weight: 700, fill: C.ink })}
${subtitle ? T(40, 74, subtitle, { size: 13, fill: C.muted }) : ''}
${body}
${L(40, 466, 760, 466, { stroke: C.line, sw: 1 })}
${T(40, 486, source || 'IM Cell PMI', { size: 10.5, fill: C.muted })}
${T(760, 486, 'IM Cell PMI', { size: 10.5, weight: 600, fill: C.muted, anchor: 'end' })}
</svg>
`;
  fs.writeFileSync(path.join(OUT, file.replace('.svg', SUFFIX + '.svg')), s);
}

function build() {
  // 01 Siklus IM harian (topik 01)
  {
    const cx = 400, cy = 278, r = 140;
    const nodes = [['Pagi', 'Kumpulkan data'], ['Siang', 'Olah data'], ['Sore', 'Laporkan'], ['Malam', 'Backup & siapkan']];
    let b = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.line2}" stroke-width="1.5" stroke-dasharray="3 6"/>`;
    nodes.forEach((_, k) => {
      const a1 = (-90 + 90 * k + 38) * Math.PI / 180, a2 = (-90 + 90 * k + 52) * Math.PI / 180;
      const p = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      b += P(`M ${p(a1)} A ${r} ${r} 0 0 1 ${p(a2)}`, { stroke: C.red, sw: 2, arrow: 'red' });
    });
    b += `<circle cx="${cx}" cy="${cy}" r="62" fill="${C.redSoft}"/>`;
    b += T(cx, cy - 4, 'Siklus IM', { size: 15, weight: 700, fill: C.ink, anchor: 'middle' }) + T(cx, cy + 16, 'setiap hari', { size: 12, fill: C.muted, anchor: 'middle' });
    nodes.forEach(([eb, label], k) => {
      const a = (-90 + 90 * k) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      const w = 168, h = 58;
      b += R(x - w / 2, y - h / 2, w, h, { r: 12, stroke: C.line });
      b += EYEBROW(x, y - 6, `0${k + 1} · ${eb}`, C.muted, 'middle') + T(x, y + 15, label, { size: 14, weight: 600, fill: C.ink, anchor: 'middle' });
    });
    svg('grafik-01-siklus-im-harian.svg', 'Siklus IM harian', 'Empat tahap kerja IM Cell yang berulang setiap hari di posko.', b, 'Sumber: Topik 01 · Memahami IM');
  }

  // 02 Alur data menuju keputusan (topik 01)
  {
    const cols = [
      ['Input', 'Lapangan', 'Data mentah', ['Formulir', 'Wawancara', 'Observasi', 'Laporan'], 'Dari sektor & lapangan'],
      ['Proses', 'IM Cell', 'Verifikasi & analisis', ['Validasi', 'Triangulasi', 'Analisis', 'Visualisasi'], 'Output: informasi'],
      ['Output', 'Produk IM', 'SitRep, 4W, dashboard', ['Situation report', 'Matriks 4W', 'Dashboard', 'Peta'], 'Format: digital/cetak'],
      ['Dampak', 'Manajer operasi', 'Keputusan', ['Alokasi sumber daya', 'Prioritas', 'Skala respons', 'Evaluasi'], 'Aksi tepat waktu'],
    ];
    const w = 156, gap = 32, y = 120, h = 312;
    let b = '';
    cols.forEach(([stage, eb, title, items, foot], i) => {
      const x = 40 + i * (w + gap), last = i === cols.length - 1;
      b += T(x, y - 14, stage.toUpperCase(), { size: 10.5, weight: 600, fill: C.muted, ls: 1 });
      b += R(x, y, w, h, { r: 14, fill: last ? C.inv : C.bg, stroke: last ? null : C.line });
      b += BADGE(x + 26, y + 30, i + 1, { fill: last ? C.red : C.redSoft, color: last ? C.onRed : C.red });
      b += EYEBROW(x + 16, y + 74, eb, last ? C.onInvAccent : C.muted);
      const tl = title.length > 18 ? [title.split(' ').slice(0, 2).join(' '), title.split(' ').slice(2).join(' ')] : [title];
      b += lines(x + 16, y + 98, tl, { size: 15, weight: 700, fill: last ? C.onInv : C.ink, step: 20 });
      b += bullets(x + 16, y + 98 + tl.length * 20 + 18, items, { step: 24, size: 12.5, fill: last ? C.onInvMuted : C.text, dot: last ? C.redMid : C.faint });
      b += L(x + 16, y + h - 44, x + w - 16, y + h - 44, { stroke: last ? C.invLine : C.line, sw: 1 });
      b += T(x + 16, y + h - 20, foot, { size: 11.5, weight: 500, fill: last ? C.onInvAccent : C.muted });
      if (!last) b += L(x + w + 4, y + h / 2, x + w + gap - 4, y + h / 2, { arrow: true });
    });
    svg('grafik-02-alur-data-keputusan.svg', 'Alur data menuju keputusan', 'Dari data mentah di lapangan sampai aksi manajer operasi.', b, 'Sumber: Topik 01 · Memahami IM');
  }

  // 03 Tiga pilar analisis (topik 06): digambar sebagai bangunan berpilar
  {
    const pillars = [
      ['Situasi', 'Apa yang terjadi?', ['Dampak bencana', 'Korban & pengungsi', 'Kerusakan', 'Peta area terdampak']],
      ['Kapasitas respons', 'Apa yang sudah dilakukan?', ['4W dari semua aktor', 'Coverage per sektor', 'Area sudah terjangkau']],
      ['Kesenjangan', 'Apa yang kurang?', ['Gap = kebutuhan − respons', 'Prioritas penutupan gap', 'Rekomendasi aksi']],
    ];
    let b = '';
    // atap
    b += `<polygon points="400,92 80,148 720,148" fill="${C.inv}"/>`;
    b += T(400, 134, 'ANALISIS SITUASI DARURAT', { size: 12, weight: 700, fill: C.onInv, anchor: 'middle', ls: 1.5 });
    b += R(70, 148, 660, 14, { r: 3, fill: C.inv });
    // pilar
    const pw = 186, px = [107, 307, 507], top = 172, bottom = 404;
    pillars.forEach(([title, q, items], i) => {
      const x = px[i], key = i === 2;
      const body = key ? C.redSoft : C.surface;
      b += R(x - 8, top, pw + 16, 12, { r: 3, fill: key ? C.red : C.line2 }); // kapital
      b += R(x, top + 12, pw, bottom - top - 24, { r: 0, fill: body });
      [0.22, 0.5, 0.78].forEach((f) => { b += L(x + pw * f, top + 20, x + pw * f, bottom - 20, { stroke: key ? C.redLine : C.line, sw: 1 }); });
      b += R(x + 12, top + 26, pw - 24, bottom - top - 64, { r: 10, fill: C.bg });
      b += BADGE(x + 32, top + 50, i + 1, { fill: key ? C.red : C.inv, color: key ? C.onRed : C.onInv });
      b += T(x + 52, top + 55, title, { size: 14.5, weight: 700, fill: C.ink });
      b += T(x + 24, top + 82, q, { size: 11.5, fill: C.muted });
      b += bullets(x + 24, top + 110, items, { step: 21, size: 11.5, dot: key ? C.red : C.faint });
      b += R(x - 8, bottom - 12, pw + 16, 12, { r: 3, fill: key ? C.red : C.line2 }); // dasar pilar
    });
    // alas bertingkat
    b += R(70, 404, 660, 18, { r: 3, fill: C.line2 });
    b += R(52, 422, 696, 26, { r: 4, fill: C.inv });
    b += T(400, 440, 'Data: dampak, 4W, dan kebutuhan per sektor', { size: 11.5, weight: 600, fill: C.onInv, anchor: 'middle' });
    svg('grafik-03-tiga-pilar-analisis.svg', 'Tiga pilar analisis', 'Situasi → kapasitas respons → kesenjangan. Urutannya jangan terbalik.', b, 'Sumber: Topik 06 · Analisis Kebutuhan');
  }

  // 04 Piramida populasi (topik 07): segitiga utuh, 5 lapisan
  {
    const levels = [
      ['Populasi target', 'Yang akan dijangkau program'],
      ['Populasi rentan', 'Anak, lansia, difabel, ibu hamil'],
      ['Populasi terdampak parah', 'Kehilangan rumah atau mata pencaharian'],
      ['Populasi terdampak', 'Kena dampak bencana'],
      ['Total penduduk', 'Semua orang di area operasi'],
    ];
    const fills = [C.red, C.redMid, C.redLine, C.line2, C.surface];
    const textFill = [C.onRed, C.onRed, C.ink, C.ink, C.ink];
    const top = 96, bh = 64, gap = 5, cx = 230, H = 5 * bh + 4 * gap, base = 205;
    const hw = (y) => (y - top) * base / H;
    let b = '';
    levels.forEach(([title, desc], i) => {
      const y1 = top + i * (bh + gap), y2 = y1 + bh, my = i === 0 ? y1 + bh * 0.66 : (y1 + y2) / 2;
      const pts = i === 0
        ? `${cx},${y1} ${cx + hw(y2)},${y2} ${cx - hw(y2)},${y2}`
        : `${cx - hw(y1)},${y1} ${cx + hw(y1)},${y1} ${cx + hw(y2)},${y2} ${cx - hw(y2)},${y2}`;
      b += `<polygon points="${pts}" fill="${fills[i]}"/>`;
      b += T(cx, my + 5, String(5 - i), { size: 15, weight: 700, fill: textFill[i], anchor: 'middle' });
      const ly = (y1 + y2) / 2;
      b += L(cx + hw(ly) + 10, ly, 466, ly, { stroke: C.line2, sw: 1, dash: '2 4' });
      b += `<circle cx="466" cy="${ly}" r="3" fill="${i < 2 ? C.red : C.faint}"/>`;
      b += T(482, ly - 3, title, { size: 14, weight: 600, fill: C.ink });
      b += T(482, ly + 16, desc, { size: 12, fill: C.muted });
    });
    svg('grafik-04-piramida-populasi.svg', 'Lapisan data populasi', 'Dari total penduduk (dasar) sampai populasi target (puncak).', b, 'Sumber: Topik 07 · PIN & Prioritas');
  }

  // 06 Matriks dampak x urgensi (topik 07)
  {
    const gx = 110, gy = 100, cw = 321, ch = 162, g = 8;
    const quads = [
      [0, 0, 'Prioritas 2', 'Dampak tinggi · urgensi rendah', ['Pendidikan (rekonstruksi)', 'Sanitasi jangka panjang'], 'mid'],
      [1, 0, 'Prioritas 1', 'Dampak tinggi · urgensi tinggi', ['Kesehatan gawat darurat', 'Air bersih (krisis akut)', 'Shelter darurat'], 'high'],
      [0, 1, 'Pantau', 'Dampak rendah · urgensi rendah', ['Data pendukung rutin', 'Dokumentasi'], 'low'],
      [1, 1, 'Perlu diperhatikan', 'Dampak rendah · urgensi tinggi', ['Distribusi pangan lokal'], 'mid'],
    ];
    let b = '';
    quads.forEach(([c, r, eb, sub, items, st]) => {
      const x = gx + c * (cw + g), y = gy + r * (ch + g);
      const fill = st === 'high' ? C.red : st === 'mid' ? C.redSoft : C.surface;
      const hi = st === 'high';
      b += R(x, y, cw, ch, { r: 14, fill });
      b += T(x + 20, y + 32, eb, { size: 16, weight: 700, fill: hi ? C.onRed : C.ink });
      b += T(x + 20, y + 52, sub, { size: 11.5, fill: hi ? C.onRedMuted : C.muted });
      b += bullets(x + 20, y + 80, items, { step: 19, size: 12.5, fill: hi ? C.onRed : C.text, dot: hi ? C.onRedMuted : C.faint });
    });
    b += `<text x="70" y="${gy + ch + g / 2}" font-size="10.5" font-weight="600" fill="${C.muted}" letter-spacing="1" text-anchor="middle" transform="rotate(-90 70 ${gy + ch + g / 2})">DAMPAK →</text>`;
    b += T(92, gy + ch / 2 + 4, 'Tinggi', { size: 11, fill: C.muted, anchor: 'end' }) + T(92, gy + ch * 1.5 + g + 4, 'Rendah', { size: 11, fill: C.muted, anchor: 'end' });
    b += T(gx + cw / 2, gy + 2 * ch + g + 22, 'Rendah', { size: 11, fill: C.muted, anchor: 'middle' }) + T(gx + cw * 1.5 + g, gy + 2 * ch + g + 22, 'Tinggi', { size: 11, fill: C.muted, anchor: 'middle' });
    b += T(gx + cw + g / 2, gy + 2 * ch + g + 22, 'URGENSI →', { size: 10.5, weight: 600, fill: C.muted, anchor: 'middle', ls: 1 });
    svg('grafik-06-matriks-prioritas.svg', 'Matriks dampak × urgensi', 'Penempatan sektor hanya contoh; posisi sebenarnya mengikuti data operasi.', b, 'Sumber: Topik 07 · PIN & Prioritas');
  }

  // 07 Alur 4W (topik 05)
  {
    const ws = [['Who', 'Siapa'], ['What', 'Melakukan apa'], ['Where', 'Di mana'], ['When', 'Kapan']];
    const w = 165, gap = 20, y = 104, h = 74;
    let b = '';
    ws.forEach(([en, id], i) => {
      const x = 40 + i * (w + gap), mx = x + w / 2;
      b += R(x, y, w, h, { r: 12, stroke: C.line });
      b += BADGE(x + 28, y + h / 2, i + 1, { fill: C.redSoft, color: C.red });
      b += T(x + 50, y + 33, en.toUpperCase(), { size: 15, weight: 700, fill: C.ink, ls: 0.5 }) + T(x + 50, y + 52, id, { size: 12, fill: C.muted });
      b += L(mx, y + h, mx, y + h + 28, { stroke: C.line2, sw: 1.5 });
    });
    b += L(40 + w / 2, y + h + 28, 40 + 3 * (w + gap) + w / 2, y + h + 28, { stroke: C.line2, sw: 1.5 });
    b += L(400, y + h + 28, 400, 236, { arrow: true });
    b += R(170, 240, 460, 78, { r: 14, fill: C.redSoft });
    b += EYEBROW(400, 266, 'Analisis', C.red, 'middle') + T(400, 288, 'Gap & tumpang tindih', { size: 16, weight: 700, fill: C.ink, anchor: 'middle' });
    b += T(400, 306, 'Area/sektor yang belum terjangkau, dan yang dilayani lebih dari satu aktor', { size: 12, fill: C.muted, anchor: 'middle' });
    b += L(400, 318, 400, 346, { arrow: true });
    b += R(170, 350, 460, 78, { r: 14, fill: C.inv });
    b += EYEBROW(400, 376, 'Output', C.onInvAccent, 'middle') + T(400, 398, 'Bahan keputusan', { size: 16, weight: 700, fill: C.onInv, anchor: 'middle' });
    b += T(400, 416, 'Masuk ke SitRep, dashboard, dan paket data RenOps', { size: 12, fill: C.onInvMuted, anchor: 'middle' });
    svg('grafik-07-alur-4w.svg', 'Dari 4W ke keputusan', 'Who, What, Where, When: siapa melakukan apa, di mana, dan kapan.', b, 'Sumber: Topik 05 · Produk IM');
  }

  // 08 Paket data RenOps (topik 08)
  {
    const items = [
      ['Profil wilayah', 'Demografi, baseline, peta administrasi'],
      ['Data dampak', 'Korban, pengungsi, kerusakan'],
      ['Kapasitas respons', 'Sumber daya, 4W, inventaris'],
      ['Analisis', 'PIN, gap analysis, prioritas'],
      ['Rekomendasi', 'Target geografis, sektoral, timeline'],
    ];
    const hx = 170, hy = 280, rx = 330, rw = 430, rh = 58, gap = 9, y0 = 112;
    let b = `<circle cx="${hx}" cy="${hy}" r="108" fill="${C.redSoft}"/><circle cx="${hx}" cy="${hy}" r="72" fill="${C.red}"/>`;
    b += T(hx, hy - 4, 'Paket data', { size: 15, weight: 700, fill: C.onRed, anchor: 'middle' }) + T(hx, hy + 16, 'RenOps', { size: 15, weight: 700, fill: C.onRed, anchor: 'middle' });
    items.forEach(([t, d], i) => {
      const y = y0 + i * (rh + gap), my = y + rh / 2, key = i === 4;
      b += P(`M ${hx + 108} ${hy} C ${hx + 150} ${hy} ${rx - 40} ${my} ${rx - 2} ${my}`, { stroke: C.line2, sw: 1.5 });
      b += R(rx, y, rw, rh, { r: 12, fill: key ? C.inv : C.bg, stroke: key ? null : C.line });
      b += BADGE(rx + 28, my, i + 1, { fill: key ? C.red : C.inv, color: key ? C.onRed : C.onInv });
      b += T(rx + 52, my - 4, t, { size: 14, weight: 600, fill: key ? C.onInv : C.ink }) + T(rx + 52, my + 14, d, { size: 12, fill: key ? C.onInvMuted : C.muted });
    });
    svg('grafik-08-paket-data-renops.svg', 'Paket data RenOps', 'Lima komponen data dan analisis yang menjadi dasar Rencana Operasi.', b, 'Sumber: Topik 08 · Paket Data RenOps');
  }

  // 09 Struktur folder (topik 02)
  {
    const tree = [
      [0, 'IM-Cell /', 'root'],
      [1, '01_Data /', 'folder'], [2, 'Incoming /', 'folder'], [2, 'Cleaned /', 'folder'], [2, 'Archive /', 'folder'],
      [1, '02_Analysis /', 'folder'], [2, 'SitRep /', 'folder'],
    ];
    const notes = {
      'Incoming /': 'Data mentah dari sektor & lapangan. Jangan diedit.',
      'Cleaned /': 'Salinan yang sudah divalidasi & diformat.',
      'Archive /': 'Data lama dan final.',
      '02_Analysis /': 'Lembar kerja analisis.',
      'SitRep /': 'Bahan dan draf SitRep.',
    };
    const x0 = 64, y0 = 128, step = 44, ind = 34;
    let b = R(40, 98, 720, 356, { r: 14, fill: C.surface });
    const folder = (x, y, fill) => `<path d="M${x} ${y - 10} h7 l2.5 2.5 h10 a2 2 0 0 1 2 2 v9.5 a2 2 0 0 1 -2 2 h-17.5 a2 2 0 0 1 -2 -2 v-12 a2 2 0 0 1 2 -2z" fill="${fill}"/>`;
    const lastAt = {};
    tree.forEach(([lvl, name, kind], i) => {
      const y = y0 + i * step, x = x0 + lvl * ind;
      if (lvl > 0) b += P(`M ${x - ind + 10} ${lastAt[lvl - 1] + 8} V ${y - 4} H ${x - 6}`, { stroke: C.line2, sw: 1.2 });
      lastAt[lvl] = y;
      b += folder(x, y + 2, kind === 'root' ? C.red : C.inv);
      b += T(x + 28, y + 3, name, { size: 14, weight: 600, fill: C.ink });
      if (notes[name]) {
        b += L(x + 28 + name.length * 8.6 + 12, y - 1, 392, y - 1, { stroke: C.line2, sw: 1, dash: '2 4' });
        b += R(400, y - 18, 340, 34, { r: 8, fill: C.bg, stroke: C.line });
        b += T(414, y + 3, notes[name], { size: 12, fill: name === 'Incoming /' ? C.red : C.text, weight: name === 'Incoming /' ? 600 : 400 });
      }
    });
    svg('grafik-09-struktur-folder-im-cell.svg', 'Struktur folder IM Cell', 'Di SharePoint: satu tempat, satu pola nama untuk semua anggota tim.', b, 'Sumber: Topik 02 · Setup & Orientasi Sistem');
  }

  // 10 Alur upload (topik 02)
  {
    const stages = [
      ['Incoming', 'Data mentah', [['Terima data', 'Dari sektor & lapangan'], ['Sortir per sektor', 'Kelompokkan file'], ['Catat sumber', 'Asal & tanggal terima']]],
      ['Cleaned', 'Salinan dibersihkan', [['Validasi', 'Periksa konsistensi'], ['Triangulasi', 'Silang multi-sumber'], ['Format ulang', 'Template standar']]],
      ['Archive', 'Siap pakai & disimpan', [['SitRep', 'Laporan situasi'], ['Dashboard & peta', 'Visualisasi'], ['Referensi', 'Arsip data final']]],
    ];
    const w = 212, gap = 42, y = 100, h = 348;
    let b = '';
    stages.forEach(([name, sub, steps], i) => {
      const x = 40 + i * (w + gap), last = i === 2;
      b += R(x, y, w, h, { r: 14, fill: last ? C.redSoft : C.bg, stroke: last ? null : C.line });
      b += EYEBROW(x + 20, y + 30, `Tahap ${i + 1}`) + T(x + 20, y + 56, name, { size: 19, weight: 700, fill: C.ink }) + T(x + 20, y + 77, sub, { size: 12, fill: C.muted });
      steps.forEach(([t, d], j) => {
        const sy = y + 108 + j * 76;
        b += R(x + 14, sy, w - 28, 64, { r: 10, fill: last ? C.bg : C.surface });
        b += last ? `<circle cx="${x + 36}" cy="${sy + 32}" r="5" fill="${C.red}"/>` : BADGE(x + 36, sy + 32, j + 1, { r: 11 });
        b += T(x + 56, sy + 28, t, { size: 13, weight: 600, fill: C.ink }) + T(x + 56, sy + 46, d, { size: 11.5, fill: C.muted });
      });
      if (!last) {
        b += L(x + w + 6, y + h / 2, x + w + gap - 6, y + h / 2, { arrow: true });
        b += T(x + w + gap / 2, y + h / 2 - 12, i === 0 ? 'Salin' : 'Siap', { size: 10.5, weight: 600, fill: C.muted, anchor: 'middle' });
      }
    });
    svg('grafik-10-alur-upload.svg', 'Alur data: Incoming → Cleaned → Archive', 'File di Incoming tidak pernah diedit. Selalu salin dulu ke Cleaned.', b, 'Sumber: Topik 02 · Setup & Orientasi Sistem');
  }

  // 11 Matriks identifikasi gap (topik 06)
  {
    const rows = [
      ['Kesehatan', 'Jumlah korban luka', 'Ketersediaan obat & tenaga medis', true, 'RS rujukan, Poskesdes', 'ok'],
      ['Air bersih', 'Sumber air layak', 'Kapasitas distribusi harian', true, 'PDAM, sumur bor, tangki', 'ok'],
      ['Sanitasi', 'Akses jamban layak', 'Pengelolaan limbah', false, 'Belum ada data', 'search'],
      ['Shelter', 'Jumlah pengungsi', 'Kondisi hunian sementara', true, 'Posko, data BPBD', 'ok'],
      ['Pangan', 'Stok beras & lauk', 'Rantai pasok terganggu', false, 'Belum diverifikasi', 'critical'],
      ['Logistik', 'Ketersediaan transportasi', 'Gudang & distribusi', false, 'Data parsial', 'partial'],
    ];
    const status = {
      ok: ['Terpenuhi', C.greenSoft, C.green], search: ['Perlu dicari', C.redSoft, C.red],
      critical: ['Gap kritis', C.red, C.onRed], partial: ['Parsial', C.orangeSoft, C.orange],
    };
    const cols = [40, 150, 400, 490, 650], top = 96, hh = 32, rh = 52;
    let b = R(40, top, 720, hh, { r: 8, fill: C.surface });
    ['Sektor', 'Informasi dibutuhkan', 'Tersedia', 'Sumber', 'Status'].forEach((s, i) => { b += T(cols[i] + 14, top + 21, s.toUpperCase(), { size: 10, weight: 600, fill: C.muted, ls: 0.8 }); });
    rows.forEach(([sek, a, c, ok, src, st], i) => {
      const y = top + hh + i * rh;
      if (i) b += L(40, y, 760, y, { stroke: C.line, sw: 1 });
      b += T(cols[0] + 14, y + 31, sek, { size: 13, weight: 600, fill: C.ink });
      b += T(cols[1] + 14, y + 23, a, { size: 12, fill: C.text }) + T(cols[1] + 14, y + 40, c, { size: 12, fill: C.muted });
      b += `<circle cx="${cols[2] + 22}" cy="${y + 27}" r="8" fill="${ok ? C.greenSoft : C.redSoft}"/>` +
        T(cols[2] + 22, y + 31, ok ? '✓' : '✕', { size: 11, weight: 700, fill: ok ? C.green : C.red, anchor: 'middle' }) +
        T(cols[2] + 36, y + 31, ok ? 'Ya' : 'Tidak', { size: 12, fill: C.text });
      b += T(cols[3] + 14, y + 31, src, { size: 12, fill: ok ? C.text : C.muted });
      const [lbl, bg, fg] = status[st];
      b += PILL(cols[4] + 14, y + 15, lbl, bg, fg, 92);
    });
    svg('grafik-11-matriks-identifikasi-gap.svg', 'Contoh matriks identifikasi gap informasi', 'Cek per sektor: informasi apa yang sudah ada dan apa yang masih kurang.', b, 'Contoh ilustrasi · Topik 06. Hijau = tersedia · oranye = parsial · merah = gap.');
  }

  // 12 Standar kebutuhan (topik 07)
  {
    const cards = [
      ['Air bersih', '15', 'liter', 'per orang per hari', 'Sphere', true],
      ['Makanan', '2.100', 'kkal', 'per orang per hari', 'Sphere', true],
      ['MCK', '1 : 20', 'toilet', 'per orang', 'Sphere', false],
      ['Shelter', '1 : 5', 'unit', 'per orang (±1 KK)', 'Praktik lapangan*', false],
    ];
    const w = 168, gap = 16, y = 104, h = 250;
    let b = '';
    cards.forEach(([name, val, unit, per, src, daily], i) => {
      const x = 40 + i * (w + gap);
      b += R(x, y, w, h, { r: 14, fill: C.bg, stroke: C.line });
      b += EYEBROW(x + 20, y + 32, name);
      b += T(x + 20, y + 92, val, { size: 34, weight: 700, fill: C.ink, ls: -1 });
      b += T(x + 20, y + 118, unit, { size: 14, weight: 600, fill: C.ink }) + T(x + 20, y + 137, per, { size: 12, fill: C.muted });
      b += L(x + 20, y + 162, x + w - 20, y + 162, { stroke: C.line, sw: 1 });
      b += PILL(x + 20, y + 178, daily ? '× durasi operasi' : 'unit fisik', daily ? C.redSoft : C.surface, daily ? C.red : C.muted, daily ? 118 : 78);
      b += T(x + 20, y + 228, src, { size: 11.5, weight: 600, fill: src === 'Sphere' ? C.green : C.orange });
    });
    b += R(40, 372, 720, 72, { r: 12, fill: C.surface });
    b += T(60, 400, 'Total kebutuhan = populasi target × standar  (× durasi untuk kebutuhan harian)', { size: 13, weight: 600, fill: C.ink });
    b += T(60, 422, '*Sphere untuk shelter: minimal 3,5 m² ruang tertutup per orang. "1 unit per 5 orang" adalah kebiasaan lapangan.', { size: 11.5, fill: C.muted });
    svg('grafik-12-standar-kebutuhan.svg', 'Standar kebutuhan umum', 'Dipakai untuk menghitung total kebutuhan per sektor dari angka PIN.', b, 'Sumber: Topik 07 · PIN & Prioritas; Sphere Handbook');
  }

  // 13 Susunan SitRep (topik 05)
  {
    const px = 40, py = 92, pw = 720, ph = 362;
    let b = R(px, py, pw, ph, { r: 14, stroke: C.line });
    b += R(px, py, pw, 64, { r: 14, fill: C.surface }) + R(px, py + 50, pw, 14, { r: 0, fill: C.surface });
    b += R(px + 20, py + 12, 40, 40, { r: 8, fill: C.bg, stroke: C.line }) + T(px + 40, py + 36, 'Logo', { size: 9.5, fill: C.muted, anchor: 'middle' });
    b += EYEBROW(px + 74, py + 28, 'PMI · Situation report') + T(px + 74, py + 48, 'SitRep #01 · [Jenis bencana], [Lokasi]', { size: 15, weight: 700, fill: C.ink });
    b += T(px + pw - 20, py + 28, 'Tanggal · periode', { size: 11.5, fill: C.muted, anchor: 'end' }) + T(px + pw - 20, py + 46, 'Nomor urut laporan', { size: 11.5, fill: C.muted, anchor: 'end' });
    b += L(px, py + 64, px + pw, py + 64, { stroke: C.line, sw: 1 });
    const parts = [
      ['Ringkasan eksekutif', '2–3 paragraf situasi terkini untuk pembaca yang sibuk'],
      ['Situasi terkini', 'Korban, pengungsi, kerusakan, akses. Cantumkan sumber dan tanggal'],
      ['Respons', 'Yang sudah dilakukan PMI dan aktor lain (dari 4W)'],
      ['Rencana 24–48 jam', 'Kegiatan berikutnya dan target'],
      ['Tantangan & kendala', 'Hambatan di lapangan dan data yang belum tersedia'],
    ];
    parts.forEach(([t, d], i) => {
      const y = py + 64 + i * 59.6, my = y + 30;
      if (i) b += L(px + 20, y, px + pw - 20, y, { stroke: C.line, sw: 1 });
      b += BADGE(px + 36, my, i + 1, { fill: i === 0 ? C.red : C.redSoft, color: i === 0 ? C.onRed : C.red });
      b += T(px + 62, my - 3, t, { size: 14, weight: 600, fill: C.ink }) + T(px + 62, my + 15, d, { size: 12, fill: C.muted });
      // garis teks tiruan
      b += R(px + 470, my - 8, 210 - i * 18, 6, { r: 3, fill: C.surface }) + R(px + 470, my + 4, 160 - i * 10, 6, { r: 3, fill: C.surface });
    });
    svg('grafik-13-template-sitrep.svg', 'Susunan SitRep', 'Lima bagian wajib di setiap situation report.', b, 'Sumber: Topik 05 · Produk IM');
  }
}

for (const [pal, suf] of [[LIGHT, ''], [DARK, '-dark']]) { C = pal; SUFFIX = suf; build(); }
console.log('ok');
