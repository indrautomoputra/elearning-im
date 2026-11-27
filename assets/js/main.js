// === Konfigurasi base path ===
// Menentukan BASE_PATH berdasarkan lokasi file HTML (untuk relative path ke assets)
const scriptSrc = document.querySelector('script[src$="main.js"]')?.src || '';
const baseUrl = scriptSrc.replace(/\/assets\/js\/main\.js.*$/, '');
const relativePath = location.href.replace(/[?#].*/, '').substring(baseUrl.length).replace(/^\//, '');
const BASE_PATH = relativePath.includes('/') ? '../' : './';

// === Inisialisasi marked.js ===
// Konfigurasi Markdown renderer: GFM, tanpa line break
const markedLib = window.marked;
if (markedLib) {
  markedLib.use({
    gfm: true,
    breaks: false,
  });
}

// === Daftar Halaman ===
// Satu-satunya daftar halaman: dipakai sidebar, breadcrumb, navigasi topik, dan pencarian.
// num = topik inti bernomor (ikut navigasi sebelum/berikutnya), sub = sub-menu, sep = judul grup sebelum halaman ini.
const PAGES = [
  { slug: 'index', label: 'Beranda', file: 'index.html' },
  { slug: '01-memahami-im', label: 'Memahami IM', num: 1, sep: 'Topik inti' },
  { slug: '02-setup-orientasi-sistem', label: 'Setup & Orientasi Sistem', num: 2 },
  { slug: '03-tools-operasional', label: 'Tools Operasional', num: 3 },
  { slug: 'tools-kobotoolbox', label: 'KoboToolbox', sub: true },
  { slug: 'tools-excel', label: 'Excel', sub: true },
  { slug: 'tools-qgis', label: 'QGIS', sub: true },
  { slug: 'tools-powerbi', label: 'Power BI', sub: true },
  { slug: '04-analisis-kebutuhan', label: 'Analisis Kebutuhan', num: 4 },
  { slug: '05-pin-prioritas', label: 'PIN & Prioritas', num: 5 },
  { slug: '06-produk-im', label: 'Produk IM', num: 6 },
  { slug: '07-paket-data-renops', label: 'Paket Data & RenOps', num: 7 },
  { slug: '08-relawan-lokal', label: 'Peran Relawan Lokal', num: 8 },
  { slug: 'ojt-di-posko', label: 'OJT di Posko', sep: 'Panduan' },
];
const pageHref = (p) => BASE_PATH + (p.file || 'topics/' + p.slug + '.html');
// Slug dari URL; mendukung "clean URL" tanpa .html (npx serve, sebagian hosting)
const currentSlug = () => {
  const last = location.pathname.split('/').pop().replace(/\.html$/, '');
  return !last || last === 'index' ? 'index' : last;
};
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// === Sidebar Navigasi ===
// Membangun menu sidebar dari PAGES
function initSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  const slug = currentSlug();
  nav.innerHTML = PAGES.map((p) => {
    const active = p.slug === slug ? 'active' : '';
    const num = p.num ? `<span class="nav-num">${String(p.num).padStart(2, '0')}</span>` : '';
    const sep = p.sep ? `<li class="sep"><span>${p.sep}</span></li>` : '';
    const current = active ? ' aria-current="page"' : '';
    return `${sep}<li class="${p.sub ? 'sub ' : ''}${active}"><a href="${pageHref(p)}"${current}>${num}<span class="nav-label">${escapeHtml(p.label)}</span></a></li>`;
  }).join('');
}

// === Navigasi Footer ===
// Tiga kolom tautan dari PAGES, jadi footer tidak perlu ditulis ulang di setiap halaman
function initFooterNav() {
  const nav = document.getElementById('footer-nav');
  if (!nav) return;
  const link = (href, label) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`;
  const col = (title, items) => `<div class="footer-col"><h3>${title}</h3><ul>${items.join('')}</ul></div>`;
  nav.innerHTML =
    col('Topik inti', PAGES.filter(p => p.num).map(p => link(pageHref(p), `${String(p.num).padStart(2, '0')} ${p.label}`))) +
    col('Panduan', PAGES.filter(p => p.sub || p.sep === 'Panduan').map(p => link(pageHref(p), p.label))) +
    col('Lainnya', [
      link(pageHref(PAGES[0]), 'Beranda'),
      link(pageHref(PAGES[0]) + '#kontribusi', 'Berkontribusi'),
      '<li><a href="https://github.com/indrautomoputra/elearning-im" target="_blank" rel="noopener">GitHub</a></li>',
      '<li><a href="https://github.com/indrautomoputra/elearning-im/issues" target="_blank" rel="noopener">Laporkan masalah</a></li>',
    ]);
}

// === Resolver path Markdown ===
// Mencari file .md berdasarkan slug halaman
function resolveMdPath(slug) {
  if (slug === 'index') return BASE_PATH + 'index.md';
  return BASE_PATH + 'topics/' + slug + '.md';
}

// === Render Halaman ===
// Fungsi utama: fetch markdown -> render marked.js -> TOC, breadcrumb, topic nav
async function renderPage() {
  const body = document.getElementById('content-body');
  if (!body) return;

  const slug = currentSlug();

  // fallback ke konten inline di <script type="text/markdown">
  const fallbackEl = document.querySelector('script[type="text/markdown"][data-slug="' + slug + '"]');
  let md = '';

  try {
    const res = await fetch(resolveMdPath(slug));
    if (!res.ok) throw new Error('fetch failed');
    md = await res.text();
  } catch {
    md = fallbackEl?.textContent || '';
  }

  if (!md || !markedLib) {
    body.innerHTML = '<p>Konten tidak tersedia. <a href="' + BASE_PATH + 'index.html">Kembali ke Beranda</a>.</p>';
    return;
  }

  body.innerHTML = markedLib.parse(md).replace(/—/g, '');
  body.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.removeAttribute('disabled'));
  structureContent(body, slug);
  renderToc();
  renderBreadcrumb(slug);
  renderTopicNav(slug);
}

// === Struktur Konten ===
// Mengubah Markdown datar jadi: kepala halaman + bagian bernomor (<section class="sec">).
// data-kind dipakai CSS untuk memberi gaya per jenis bagian (eskalasi, ringkasan, dll).
const SECTION_KINDS = [
  ['kapan topik', 'intro'], ['yang harus kamu bisa', 'goals'], ['langkah', 'steps'],
  ['contoh lapangan', 'example'], ['tugas praktik', 'task'], ['output minimum', 'output'],
  ['checklist', 'checklist'], ['kesalahan umum', 'mistakes'], ['eskalasi', 'escalate'],
  ['catatan untuk pendamping', 'mentor'], ['ringkasan cepat', 'summary'],
];

function structureContent(body, slug) {
  body.querySelectorAll(':scope > hr').forEach(hr => hr.remove());
  // klik di mana saja pada baris checklist ikut mencentang
  body.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    const cb = li?.querySelector(':scope > input[type="checkbox"]');
    if (cb && e.target !== cb && !e.target.closest('a')) cb.checked = !cb.checked;
  });

  // grafik kecil di ponsel: bungkus dengan link ke SVG aslinya agar bisa dibuka penuh dan di-zoom
  body.querySelectorAll('figure.chart img').forEach(img => {
    const a = document.createElement('a');
    a.href = img.getAttribute('src'); a.target = '_blank'; a.rel = 'noopener';
    a.className = img.className; a.title = 'Buka grafik ukuran penuh';
    img.className = ''; img.replaceWith(a); a.appendChild(img);
  });

  const h1 = body.querySelector(':scope > h1');
  if (h1) {
    const page = PAGES.find(p => p.slug === slug);
    const total = PAGES.filter(p => p.num).length;
    const pad = (n) => String(n).padStart(2, '0');
    const head = document.createElement('header');
    head.className = 'page-head';
    const eyebrow = document.createElement('p');
    eyebrow.className = 'page-eyebrow';
    eyebrow.textContent = page?.num ? `Topik ${pad(page.num)} / ${pad(total)}` : page?.sub ? 'Panduan Tools' : 'Panduan';
    h1.before(head);
    const lead = h1.nextElementSibling;
    head.append(eyebrow, h1);
    if (lead?.tagName === 'P') { lead.className = 'page-lead'; head.append(lead); }
    const words = body.textContent.trim().split(/\s+/).length;
    const meta = document.createElement('p');
    meta.className = 'page-meta';
    meta.textContent = `±${Math.max(1, Math.round(words / 200))} menit baca · ${body.querySelectorAll(':scope > h2').length} bagian`;
    head.append(meta);
  }

  body.querySelectorAll(':scope > h2').forEach((h2, i) => {
    const text = h2.textContent.toLowerCase();
    const sec = document.createElement('section');
    sec.className = 'sec';
    sec.dataset.kind = (SECTION_KINDS.find(([k]) => text.includes(k)) || [, 'default'])[1];
    const secHead = document.createElement('div');
    secHead.className = 'sec-head';
    const secBody = document.createElement('div');
    secBody.className = 'sec-body';
    // pindahkan semua elemen setelah h2 sampai h2 berikutnya ke dalam secBody
    let el = h2.nextSibling;
    while (el && el.nodeName !== 'H2') { const next = el.nextSibling; secBody.append(el); el = next; }
    h2.before(sec);
    const num = document.createElement('span');
    num.className = 'sec-num';
    num.textContent = String(i + 1).padStart(2, '0');
    secHead.append(num, h2);
    sec.append(secHead, secBody);
  });
}

// === Daftar Isi (TOC) ===
// Membuat collapsible daftar isi dari heading h2/h3
function renderToc() {
  const body = document.getElementById('content-body');
  if (!body) return;

  // hanya bagian utama (h2); nomornya sama dengan .sec-num
  const headings = body.querySelectorAll('h2');
  if (headings.length < 3) return;

  const used = new Set([...document.querySelectorAll('[id]')].map(el => el.id));
  const open = window.innerWidth > 768 ? ' open' : ''; // di ponsel tertutup agar konten langsung terlihat
  let html = `<details${open}><summary><span class="toc-title">Daftar isi</span><span class="toc-count">${headings.length} bagian</span></summary><ol class="toc-list" style="--toc-rows:${Math.ceil(headings.length / 2)}">`;
  headings.forEach((h, i) => {
    if (!h.id) {
      const base = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'bagian';
      let id = base;
      for (let n = 2; used.has(id); n++) id = base + '-' + n; // heading kembar tetap dapat id unik
      used.add(id);
      h.id = id;
    }
    html += `<li><a href="#${h.id}"><span class="toc-num">${String(i + 1).padStart(2, '0')}</span><span>${escapeHtml(h.textContent)}</span></a></li>`;
  });
  html += '</ol></details>';

  const wrapper = document.createElement('nav');
  wrapper.className = 'toc';
  wrapper.setAttribute('aria-label', 'Daftar isi');
  wrapper.innerHTML = html;
  const head = body.querySelector('.page-head');
  if (head) head.after(wrapper); else body.insertBefore(wrapper, body.firstChild);
}

// === Breadcrumb ===
// Menampilkan navigasi hirarki: Beranda > Nama Halaman
function renderBreadcrumb(slug) {
  const el = document.getElementById('breadcrumb');
  if (!el) return;
  const page = PAGES.find(p => p.slug === slug);
  const home = `<a href="${pageHref(PAGES[0])}">Beranda</a>`;
  el.innerHTML = slug === 'index' || !page
    ? `<span>Beranda</span>`
    : `${home} <span class="breadcrumb-sep">/</span> <span>${escapeHtml(page.label)}</span>`;
}

// === Navigasi Previous/Next ===
// Tombol navigasi antar topik inti bernomor
function renderTopicNav(slug) {
  const nav = document.getElementById('topic-nav');
  if (!nav) return;
  const topics = PAGES.filter(p => p.num);
  const idx = topics.findIndex(p => p.slug === slug);
  if (idx < 0) { nav.innerHTML = ''; nav.style.display = 'none'; return; }
  const prev = topics[idx - 1];
  const next = topics[idx + 1];
  const p = prev ? `<a href="${pageHref(prev)}" class="nav-prev">&larr; ${escapeHtml(prev.label)}</a>` : '';
  const n = next ? `<a href="${pageHref(next)}" class="nav-next">${escapeHtml(next.label)} &rarr;</a>` : '';
  nav.innerHTML = p + n;
  nav.style.display = 'flex';
}

// === Pencarian Global (client-side) ===
// Mencocokkan judul halaman dengan debounce input, dropdown hasil
function initSearch() {
  const input = document.getElementById('global-search');
  const results = document.getElementById('search-results');
  if (!input || !results) return;

  let debounceTimer;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.innerHTML = '';
        results.classList.remove('visible');
        return;
      }

      const hits = PAGES.filter(p => p.label.toLowerCase().includes(q));
      results.innerHTML = hits.length
        ? hits.map(h => `<a href="${pageHref(h)}" class="search-item"><strong>${escapeHtml(h.label)}</strong></a>`).join('')
        : '<div class="search-empty">Tidak ditemukan</div>';
      results.classList.add('visible');
    }, 150); // debounce 150ms agar tidak terlalu sering query
  });

  // Dipasang di input DAN hasil, karena fokus pindah ke hasil setelah panah pertama
  const onKey = (e) => {
    if (e.key === 'Enter' && e.target === input) {
      const first = results.querySelector('.search-item');
      if (first) { first.click(); e.preventDefault(); }
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = [...results.querySelectorAll('.search-item')];
      const idx = items.indexOf(document.activeElement?.closest('.search-item'));
      const next = e.key === 'ArrowDown' ? idx + 1 : idx - 1;
      if (items[next]) items[next].focus();
      else if (next < 0) input.focus();
      e.preventDefault();
    }
    if (e.key === 'Escape') { results.classList.remove('visible'); input.focus(); }
  };
  input.addEventListener('keydown', onKey);
  results.addEventListener('keydown', onKey);

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !results.contains(e.target)) {
      results.classList.remove('visible');
    }
  });
}

// === Toggle Tema (dark/light) ===
// Tema awal sudah dipasang oleh skrip kecil di <head> (mencegah kedip putih); di sini hanya tombolnya.
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    try { localStorage.setItem('theme', isDark ? 'light' : 'dark'); } catch {}
  });
}

// === Mobile Nav Toggle ===
// Slide sidebar di layar kecil
function initNavToggle() {
  const btn = document.getElementById('nav-toggle');
  const sidebar = document.getElementById('sidebar');
  if (!btn || !sidebar) return;

  btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

// === Inisialisasi ===
// DOMContentLoaded: tema, sidebar, search, render
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSidebar();
  initFooterNav();
  initNavToggle();
  renderPage();
  initSearch();
});
