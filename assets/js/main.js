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
// level = tingkat materi: 1 Dasar, 2 Menengah, 3 Lanjut.
const PAGES = [
  { slug: 'index', label: 'Beranda', file: 'index.html' },
  { slug: '01-memahami-im', label: 'Memahami IM', num: 1, level: 1, sep: 'Topik inti' },
  { slug: '02-setup-orientasi-sistem', label: 'Setup & Orientasi Sistem', num: 2, level: 1 },
  { slug: '03-tools-operasional', label: 'Tools Operasional', num: 3, level: 1 },
  { slug: 'tools-kobotoolbox', label: 'KoboToolbox', sub: true, level: 1 },
  { slug: 'tools-excel', label: 'Excel', sub: true, level: 1 },
  { slug: 'tools-qgis', label: 'QGIS', sub: true, level: 2 },
  { slug: 'tools-powerbi', label: 'Power BI', sub: true, level: 3 },
  { slug: '04-relawan-lokal', label: 'Peran Relawan Lokal', num: 4, level: 1 },
  { slug: '05-produk-im', label: 'Produk IM', num: 5, level: 2 },
  { slug: '06-analisis-kebutuhan', label: 'Analisis Kebutuhan', num: 6, level: 2 },
  { slug: '07-pin-prioritas', label: 'PIN & Prioritas', num: 7, level: 3 },
  { slug: '08-paket-data-renops', label: 'Paket Data & RenOps', num: 8, level: 3 },
  { slug: 'ojt-di-posko', label: 'OJT di Posko', sep: 'Panduan' },
  { slug: 'glosarium', label: 'Glosarium' },
];
const LEVELS = ['', 'Dasar', 'Menengah', 'Lanjut'];
// chip tingkat: 1-3 batang terisi + nama tingkat (dipakai juga di beranda, markup sama)
const levelChip = (n) => `<span class="level" data-level="${n}" title="Tingkat ${LEVELS[n]}"><i></i><i></i><i></i>${LEVELS[n]}</span>`;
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
    const done = p.num && isDone(p.slug);
    const num = p.num ? `<span class="nav-num">${done ? '✓' : String(p.num).padStart(2, '0')}</span>` : '';
    const sep = p.sep ? `<li class="sep"><span>${p.sep}</span></li>` : '';
    const current = active ? ' aria-current="page"' : '';
    const doneLabel = done ? '<span class="visually-hidden"> (selesai)</span>' : '';
    return `${sep}<li class="${p.sub ? 'sub ' : ''}${done ? 'done ' : ''}${active}"><a href="${pageHref(p)}"${current}>${num}<span class="nav-label">${escapeHtml(p.label)}</span>${doneLabel}</a></li>`;
  }).join('');
}

// === Navigasi Footer ===
// Tiga kolom tautan dari PAGES, jadi footer tidak perlu ditulis ulang di setiap halaman
function initFooterNav() {
  const nav = document.getElementById('footer-nav');
  if (!nav) return;
  // daftar topik sudah ada di sidebar; footer cukup tautan umum
  nav.innerHTML = `<ul>
    <li><a href="${pageHref(PAGES[0])}">Beranda</a></li>
    <li><a href="${pageHref(PAGES[0])}#kontribusi">Berkontribusi</a></li>
    <li><a href="https://github.com/indrautomoputra/elearning-im" target="_blank" rel="noopener">GitHub</a></li>
    <li><a href="https://github.com/indrautomoputra/elearning-im/issues" target="_blank" rel="noopener">Laporkan masalah</a></li>
  </ul>`;
}

// === Resolver path Markdown ===
// Mencari file .md berdasarkan slug halaman
function resolveMdPath(slug) {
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
  await renderSimSection(body, slug);
  await renderQuiz(body, slug);
  renderToc();
  renderBreadcrumb(slug);
  renderTopicNav(slug);
}

// === Struktur Konten ===
// Mengubah Markdown datar jadi: kepala halaman + bagian bernomor (<section class="sec">).
// data-kind dipakai CSS untuk memberi gaya per jenis bagian (eskalasi, ringkasan, dll).
const SECTION_KINDS = [
  // format modul (topik 01-08)
  ['tujuan belajar', 'goals'], ['kapan dipakai', 'intro'], ['pelajaran', 'lesson'], ['tugas ojt', 'task'],
  ['untuk pendamping', 'mentor'],
  // format lama (halaman tools)
  ['kapan topik', 'intro'], ['yang harus kamu bisa', 'goals'], ['langkah', 'steps'],
  ['contoh lapangan', 'example'], ['tugas praktik', 'task'], ['output minimum', 'output'],
  ['checklist', 'checklist'], ['kesalahan umum', 'mistakes'], ['eskalasi', 'escalate'],
  ['catatan untuk pendamping', 'mentor'], ['ringkasan', 'summary'], ['rujukan', 'refs'],
];

function structureContent(body, slug) {
  body.querySelectorAll(':scope > hr').forEach(hr => hr.remove());
  // klik di mana saja pada baris checklist ikut mencentang
  body.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    const cb = li?.querySelector(':scope > input[type="checkbox"]');
    if (cb && e.target !== cb && !e.target.closest('a')) cb.checked = !cb.checked;
  });

  // link ke situs luar (rujukan, tools) dibuka di tab baru agar halaman materi tidak tertutup
  body.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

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
    if (page?.level) eyebrow.insertAdjacentHTML('beforeend', levelChip(page.level));
    h1.before(head);
    const lead = h1.nextElementSibling;
    head.append(eyebrow, h1);
    if (lead?.tagName === 'P') { lead.className = 'page-lead'; head.append(lead); }
    const words = body.textContent.trim().split(/\s+/).length;
    const meta = document.createElement('p');
    meta.className = 'page-meta';
    // jumlah bagian tidak ditulis di sini: kuis ditambahkan belakangan, daftar isi sudah menampilkannya
    meta.textContent = `±${Math.max(1, Math.round(words / 200))} menit baca`;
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

  // panduan pendamping dilipat: ditujukan ke mentor, bukan bagian materi peserta
  body.querySelectorAll(':scope > .sec[data-kind="mentor"] > .sec-body').forEach(sb => {
    const d = document.createElement('details');
    d.className = 'mentor-box';
    d.innerHTML = '<summary>Buka panduan untuk pendamping</summary>';
    d.append(...sb.childNodes);
    sb.append(d);
  });
  wrapTables(body);
}

// Tabel digulir di dalam pembungkusnya, bukan halamannya; dipakai juga oleh sim.js
function wrapTables(root) {
  root.querySelectorAll('table').forEach(t => {
    if (t.closest('.table-wrap, .pin-table')) return;
    const w = document.createElement('div');
    w.className = 'table-wrap';
    w.tabIndex = 0;
    w.setAttribute('role', 'region');
    w.setAttribute('aria-label', 'Tabel: ' + (t.closest('.sec')?.querySelector('h2')?.textContent || 'data'));
    t.replaceWith(w);
    w.append(t);
  });
}

// === Progres belajar ===
// Topik selesai = kuis lulus (maksimal 1 salah) dan simulasi (kalau ada) sudah dikerjakan sampai akhir.
// Disimpan di localStorage peserta: quiz:<slug>, sim:<slug>, done:<slug>.
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
const isDone = (slug) => store.get('done:' + slug) === '1';
function updateDone(slug) {
  const qs = window.QUIZ?.[slug];
  if (!qs) return false;
  const quizOk = Number(store.get('quiz:' + slug) || 0) >= qs.length - 1;
  const simOk = !window.SIM?.[slug] || store.get('sim:' + slug) !== null;
  if (quizOk && simOk && !isDone(slug)) { store.set('done:' + slug, '1'); initSidebar(); }
  return isDone(slug);
}

// Beranda: bilah progres dan tanda selesai di kartu topik
function initProgress() {
  const topics = PAGES.filter(p => p.num);
  const done = topics.filter(p => isDone(p.slug)).length;
  document.querySelectorAll('a.topic-card').forEach(card => {
    const slug = card.getAttribute('href').split('/').pop().replace('.html', '');
    if (isDone(slug)) card.classList.add('is-done');
  });
  const el = document.getElementById('home-progress');
  if (!el || !done) return;
  el.hidden = false;
  el.innerHTML = `<span>Progres kamu: <strong>${done} dari ${topics.length}</strong> topik selesai</span><progress value="${done}" max="${topics.length}" aria-label="Topik selesai"></progress>`;
}

// === Kuis ===
// Soal ada di assets/js/quiz.js (dimuat hanya di halaman topik). Skor terbaik disimpan di localStorage.
const loadScript = (file) => new Promise(done => {
  const s = document.createElement('script');
  s.src = BASE_PATH + 'assets/js/' + file;
  s.onload = s.onerror = done;
  document.head.append(s);
});

// Section tambahan (Simulasi, Kuis) disisipkan setelah materi, sebelum Tugas OJT / Ringkasan / Pendamping / Rujukan
// (urutan modul: pelajaran -> latihan -> evaluasi -> penugasan), lalu semua nomor bagian dihitung ulang
function addSection(body, kind, id, title) {
  const sec = document.createElement('section');
  sec.className = 'sec';
  sec.dataset.kind = kind;
  sec.id = id;
  sec.innerHTML = `<div class="sec-head"><span class="sec-num"></span><h2>${escapeHtml(title)}</h2></div><div class="sec-body"></div>`;
  const after = body.querySelector(':scope > .sec:is([data-kind="task"], [data-kind="summary"], [data-kind="mentor"], [data-kind="refs"])');
  if (after) after.before(sec); else body.append(sec);
  body.querySelectorAll(':scope > .sec > .sec-head > .sec-num').forEach((n, i) => { n.textContent = String(i + 1).padStart(2, '0'); });
  return sec;
}

// === Simulasi kasus ===
// Mesin dan data di assets/js/sim.js; hanya topik yang punya window.SIM[slug] yang menampilkannya.
async function renderSimSection(body, slug) {
  if (!PAGES.find(p => p.slug === slug)?.num) return;
  if (!window.SIM) await loadScript('sim.js');
  if (!window.SIM?.[slug]) return;
  window.renderSim(addSection(body, 'sim', 'simulasi', window.SIM[slug].title), slug, escapeHtml);
}

async function renderQuiz(body, slug) {
  if (!PAGES.find(p => p.slug === slug)?.num) return;
  if (!window.QUIZ) await loadScript('quiz.js');
  const qs = window.QUIZ?.[slug];
  if (!qs) return;

  const key = 'quiz:' + slug;
  const sec = addSection(body, 'quiz', 'kuis', 'Kuis');
  const secBody = sec.querySelector('.sec-body');

  // urutan pilihan diacak tiap kali kuis digambar, agar posisi jawaban benar tidak bisa ditebak
  let order = [];
  const shuffle = (n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const draw = () => {
    order = qs.map(item => shuffle(item.o.length));
    let best = null;
    best = store.get(key);
    secBody.innerHTML = `
        <p class="quiz-intro">Cek pemahamanmu: ${qs.length} soal. Penjelasan muncul setelah kamu memilih jawaban.${best ? ` <span class="quiz-best">Skor terbaik: ${best}/${qs.length}</span>` : ''}</p>
        <ol class="quiz-list">${qs.map((item, i) => `
          <li class="quiz-item">
            <p class="quiz-q">${escapeHtml(item.q)}</p>
            <div class="quiz-options" role="group" aria-label="Pilihan jawaban soal ${i + 1}">${order[i].map((j, pos) =>
              `<button type="button" class="quiz-opt" data-q="${i}" data-o="${j}"><span class="quiz-key">${'ABCD'[pos]}</span><span>${escapeHtml(item.o[j])}</span></button>`).join('')}</div>
            <p class="quiz-why" hidden></p>
          </li>`).join('')}
        </ol>
        <div class="quiz-result" aria-live="polite"></div>`;
  };
  draw();

  let score = 0, answered = 0;
  sec.addEventListener('click', (e) => {
    if (e.target.closest('.quiz-retry')) { score = answered = 0; draw(); return; }
    const btn = e.target.closest('.quiz-opt');
    if (!btn || btn.disabled) return;
    const item = qs[btn.dataset.q], li = btn.closest('.quiz-item');
    const right = Number(btn.dataset.o) === item.a;
    li.querySelectorAll('.quiz-opt').forEach(b => {
      b.disabled = true;
      if (Number(b.dataset.o) === item.a) b.classList.add('is-correct');
    });
    if (!right) btn.classList.add('is-wrong');
    li.classList.add(right ? 'answered-right' : 'answered-wrong');
    const why = li.querySelector('.quiz-why');
    why.innerHTML = `<strong>${right ? 'Benar.' : 'Belum tepat.'}</strong> ${escapeHtml(item.why)}`;
    why.hidden = false;
    if (right) score++;
    if (++answered < qs.length) return;

    if (score > Number(store.get(key) || 0)) store.set(key, String(score));
    const pass = score >= qs.length - 1;
    const done = updateDone(slug);
    const msg = !pass ? 'Baca ulang bagian yang belum tepat, lalu coba lagi.'
      : done ? 'Lulus. Topik ini selesai, lanjut ke topik berikutnya.'
      : 'Lulus. Kerjakan juga simulasi di atas untuk menandai topik ini selesai.';
    sec.querySelector('.quiz-result').innerHTML = `
      <div class="quiz-score ${pass ? 'pass' : ''}"><strong>${score}/${qs.length}</strong>
      <span>${msg}</span>
      <button type="button" class="btn btn-ghost quiz-retry">Ulangi kuis</button></div>`;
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
    ? `<span aria-current="page">Beranda</span>`
    : `${home} <span class="breadcrumb-sep" aria-hidden="true">/</span> <span aria-current="page">${escapeHtml(page.label)}</span>`;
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
    const root = document.documentElement;
    const apply = () => {
      const dark = root.getAttribute('data-theme') !== 'dark';
      root.classList.add('theme-switching');
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      root.offsetWidth; // paksa warna baru dihitung selagi transisi dimatikan
      root.classList.remove('theme-switching');
      store.set('theme', dark ? 'dark' : 'light');
    };
    // Browser tanpa View Transitions langsung berganti tanpa memudar; klik cepat membatalkan pudaran sebelumnya
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply).ready.catch(() => {});
    else apply();
  });
}

// === Mobile Nav Toggle ===
// Slide sidebar di layar kecil
function initNavToggle() {
  const btn = document.getElementById('nav-toggle');
  const sidebar = document.getElementById('sidebar');
  if (!btn || !sidebar) return;

  const setOpen = (open) => {
    sidebar.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => setOpen(!sidebar.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) { setOpen(false); btn.focus(); }
  });

  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !btn.contains(e.target)) {
      setOpen(false);
    }
  });
}

// === Gerak ===
// Kartu beranda muncul sekali saat terlihat. Tanpa JS atau dengan pengurangan gerak, semuanya langsung tampil.
function initReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const waiting = new Map();
  const seen = new IntersectionObserver((entries) => {
    entries.filter(e => e.isIntersecting).forEach(({ target }, i) => {
      seen.unobserve(target);
      const anim = waiting.get(target);
      anim.effect.updateTiming({ delay: Math.min(i, 5) * 60 });
      anim.play();
      waiting.delete(target);
    });
  });
  document.querySelectorAll('.level-path li, .topic-card, .quick-link, .guide-steps li').forEach(el => {
    const anim = el.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { duration: 500, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' });
    anim.pause();
    waiting.set(el, anim);
    seen.observe(el);
  });
  addEventListener('beforeprint', () => waiting.forEach(a => a.finish())); // isi yang belum digulir tetap tercetak
}

// === Inisialisasi ===
// DOMContentLoaded: tema, sidebar, search, render
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSidebar();
  initFooterNav();
  initNavToggle();
  initProgress();
  initReveal();
  renderPage();
  initSearch();
});
