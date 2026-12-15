/* KimFis Lab — inti aplikasi: router, navigasi, dan fungsi bantu */
(function () {
  'use strict';
  const KF = (window.KF = { views: {}, util: {}, cleanup: null });
  const U = KF.util;
  KF.register = (id, def) => { KF.views[id] = def; };

  /* ---------- fungsi bantu umum ---------- */
  U.fmt = (x, d = 1) => {
    if (x === null || x === undefined || !isFinite(x)) return '–';
    return x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  U.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.mix = (c1, c2, t) => c1.map((v, i) => v + (c2[i] - v) * t);
  U.rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a === undefined ? (c[3] === undefined ? 1 : c[3]) : a})`;
  U.niceStep = (range, target = 6) => {
    const raw = range / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  };
  U.arrow = (ctx, x1, y1, x2, y2, color, w = 2) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    const a = Math.atan2(y2 - y1, x2 - x1), hl = Math.min(10, len * 0.5);
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(a - 0.4), y2 - hl * Math.sin(a - 0.4));
    ctx.lineTo(x2 - hl * Math.cos(a + 0.4), y2 - hl * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  U.roundRect = (ctx, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  };
  /* generator angka acak yang selalu sama untuk seed yang sama */
  U.rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  /* kanvas responsif (tajam di layar HiDPI) */
  U.canvas = (parent, aspect) => {
    const wrap = document.createElement('div');
    wrap.className = 'cv-wrap';
    const cv = document.createElement('canvas');
    wrap.appendChild(cv);
    parent.appendChild(wrap);
    const c = { cv, wrap, ctx: cv.getContext('2d'), W: 300, H: 300, aspect, onresize: null, ro: null };
    function resize() {
      const w = Math.max(160, wrap.clientWidth || 300);
      const h = Math.round(w * c.aspect);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.W = w; c.H = h;
      if (c.onresize) c.onresize();
    }
    resize();
    c.ro = new ResizeObserver(resize);
    c.ro.observe(wrap);
    c.destroy = () => c.ro.disconnect();
    /* posisi pointer relatif terhadap kanvas */
    c.pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (c.W / r.width), y: (e.clientY - r.top) * (c.H / r.height) }; };
    return c;
  };

  /* loop animasi; mengembalikan fungsi penghenti */
  U.loop = (fn) => {
    let id, last = performance.now(), on = true;
    const f = (t) => {
      if (!on) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      try { fn(dt, t / 1000); } catch (e) { console.error(e); on = false; return; }
      id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    return () => { on = false; cancelAnimationFrame(id); };
  };

  /* slider berlabel */
  U.slider = (id, label, min, max, step, val, unit = '', dec = null) => {
    const d = dec !== null ? dec : (String(step).split('.')[1] || '').length;
    return `<div class="srow"><label for="${id}">${label}</label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}" data-dec="${d}">
      <output for="${id}" id="${id}-o">${U.fmt(val, d)} ${unit}</output></div>`;
  };
  U.bind = (root, cb) => {
    root.querySelectorAll('input[type=range]').forEach((inp) => {
      const out = root.querySelector('#' + inp.id + '-o');
      const upd = () => { out.textContent = U.fmt(+inp.value, +inp.dataset.dec) + ' ' + inp.dataset.unit; };
      inp.addEventListener('input', () => { upd(); if (cb) cb(inp.id, +inp.value); });
    });
  };
  U.v = (root, id) => +root.querySelector('#' + id).value;

  /* ---------- indikator asam–basa (dipakai di beberapa halaman) ---------- */
  U.indicators = {
    pp:  { name: 'Fenolftalein (PP)', lo: 8.2, hi: 10.0, acid: [255, 255, 255, 0], base: [236, 64, 145, 0.95], acidName: 'tak berwarna', baseName: 'merah muda' },
    mm:  { name: 'Metil merah', lo: 4.4, hi: 6.2, acid: [226, 50, 50, 0.9], base: [250, 215, 60, 0.9], acidName: 'merah', baseName: 'kuning' },
    mo:  { name: 'Metil jingga', lo: 3.1, hi: 4.4, acid: [226, 70, 50, 0.9], base: [250, 175, 50, 0.9], acidName: 'merah', baseName: 'jingga–kuning' },
    btb: { name: 'Bromtimol biru (BTB)', lo: 6.0, hi: 7.6, acid: [250, 222, 60, 0.9], base: [50, 100, 215, 0.9], acidName: 'kuning', baseName: 'biru' }
  };
  U.indColor = (ind, pH) => {
    const t = U.clamp((pH - ind.lo) / (ind.hi - ind.lo), 0, 1);
    return U.mix(ind.acid, ind.base, t);
  };
  const UNI = [[0, [230, 30, 40]], [2, [230, 40, 40]], [3, [240, 90, 40]], [4, [245, 140, 40]], [5, [245, 190, 40]], [6, [235, 225, 50]],
    [7, [90, 190, 90]], [8, [50, 170, 150]], [9, [60, 120, 200]], [10, [80, 80, 190]], [11, [120, 70, 170]], [14, [140, 50, 150]]];
  U.uniColor = (pH) => {
    pH = U.clamp(pH, 0, 14);
    for (let i = 1; i < UNI.length; i++) {
      if (pH <= UNI[i][0]) {
        const a = UNI[i - 1], b = UNI[i];
        return U.mix(a[1], b[1], (pH - a[0]) / (b[0] - a[0]));
      }
    }
    return UNI[UNI.length - 1][1];
  };

  /* ---------- navigasi & router ---------- */
  const NAV = [
    { group: null, items: [['', 'Beranda', '🏠']] },
    { group: 'Simulasi Kimia', items: [['campuran', 'Campuran Zat', '⚗️'], ['titrasi', 'Titrasi Asam–Basa', '🧪'], ['periodik', 'Tabel Periodik', '⚛️']] },
    { group: 'Kimia & Fisika', items: [['gas', 'Gas Ideal', '🎈']] },
    { group: 'Simulasi Fisika', items: [['proyektil', 'Gerak Parabola', '🎯'], ['ayunan', 'Ayunan & Pegas', '⏱️'], ['gaya', 'Bidang Miring & Gaya', '📐'], ['listrik', 'Rangkaian Listrik', '🔌'], ['gelombang', 'Gelombang', '🌊']] },
    { group: 'Belajar', items: [['materi', 'Materi Bacaan', '📚']] }
  ];
  KF.NAV = NAV;

  function buildNav() {
    const nav = document.getElementById('sidebar');
    nav.innerHTML = NAV.map((g) =>
      (g.group ? `<h4>${g.group}</h4>` : '') +
      g.items.map(([id, label, ic]) => `<a href="#/${id}" data-id="${id}"><span>${ic}</span>${label}</a>`).join('')
    ).join('');
  }
  function highlight(id) {
    document.querySelectorAll('#sidebar a').forEach((a) => a.classList.toggle('on', a.dataset.id === id));
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    const id = parts[0] || '';
    const param = parts[1] || '';
    const view = KF.views[id] || KF.views[''];
    const vid = KF.views[id] ? id : '';
    if (KF.cleanup) { try { KF.cleanup(); } catch (e) { console.error(e); } KF.cleanup = null; }
    const root = document.getElementById('view');
    root.innerHTML = '';
    document.title = (view.title ? view.title + ' — ' : '') + 'KimFis Lab';
    highlight(vid);
    try {
      KF.cleanup = view.render(root, param) || null;
    } catch (e) {
      console.error(e);
      root.innerHTML = '<div class="card">Terjadi kesalahan saat memuat halaman ini. Coba muat ulang.</div>';
    }
    window.scrollTo(0, 0);
    document.body.classList.remove('nav-open');
    const mb = document.getElementById('menuBtn');
    if (mb) mb.setAttribute('aria-expanded', 'false');
  }

  KF.start = () => {
    buildNav();
    const mb = document.getElementById('menuBtn');
    mb.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    window.addEventListener('hashchange', route);
    route();
  };

  /* ---------- halaman beranda ---------- */
  const TILES = [
    ['campuran', '⚗️', 'Simulator Campuran Zat', 'Campurkan asam, basa, garam, dan logam. Lihat gelembung, endapan, perubahan warna, pH, dan suhu.'],
    ['titrasi', '🧪', 'Titrasi Asam–Basa', 'Teteskan NaOH dari buret, amati kurva pH dan warna indikator.'],
    ['periodik', '⚛️', 'Tabel Periodik Interaktif', '118 unsur dengan konfigurasi elektron, massa atom, dan sifat-sifatnya.'],
    ['gas', '🎈', 'Gas Ideal', 'Ubah suhu, volume, dan jumlah mol; lihat tekanan dan gerak partikel.'],
    ['proyektil', '🎯', 'Gerak Parabola', 'Atur kecepatan, sudut, tinggi, planet, dan hambatan udara.'],
    ['ayunan', '⏱️', 'Ayunan & Pegas', 'Selidiki periode, energi, dan getaran harmonik sederhana.'],
    ['gaya', '📐', 'Bidang Miring & Gaya', 'Hukum Newton, gaya normal, dan gesekan statis maupun kinetis.'],
    ['listrik', '🔌', 'Rangkaian Listrik', 'Hukum Ohm, rangkaian seri dan paralel dengan arus yang mengalir.'],
    ['gelombang', '🌊', 'Gelombang', 'Gelombang berjalan, bunyi, superposisi, dan gelombang berdiri.'],
    ['materi', '📚', 'Materi Bacaan', '14 materi ringkas kimia & fisika lengkap dengan rumus dan rujukan.']
  ];
  KF.register('', {
    title: '',
    render(root) {
      root.innerHTML = `
        <section class="hero">
          <h1>Belajar kimia &amp; fisika dengan <span style="color:var(--accent)">mencoba langsung</span></h1>
          <p class="lead">Campurkan zat, ubah variabel, lalu lihat hasilnya seketika. Setiap simulasi dilengkapi materi bacaan agar kamu paham <em>mengapa</em> hasilnya begitu.</p>
          <div class="row">
            <a class="btn" href="#/campuran">⚗️ Mulai mencampur zat</a>
            <a class="btn ghost" href="#/materi">📚 Baca materi</a>
          </div>
        </section>
        <h2 class="sec">Pilih simulasi</h2>
        <div class="grid3">${TILES.map(([id, ic, t, d]) => `<a class="tile" href="#/${id}"><span class="ic">${ic}</span><b>${t}</b><span>${d}</span></a>`).join('')}</div>
        <h2 class="sec">Cara belajar yang disarankan</h2>
        <div class="grid2">
          <div class="card"><h3>1 · Baca dulu, ringkas saja</h3><p class="hint">Buka satu materi, lalu klik tombol “Coba simulasi” di dalamnya. Materi dan simulasi saling terhubung.</p></div>
          <div class="card"><h3>2 · Buat prediksi sebelum menekan tombol</h3><p class="hint">Tebak dulu apa yang akan terjadi (warna? gas? endapan? suhu naik atau turun?), baru uji. Selisih tebakan dan hasil adalah bagian belajar yang paling berharga.</p></div>
        </div>
      `;
    }
  });
})();
