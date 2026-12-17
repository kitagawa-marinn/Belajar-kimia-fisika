/* KimFis Lab: inti aplikasi (router, pita indikator, fungsi bantu) */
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
    const raw = Math.max(range, 1e-9) / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  };
  U.rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  U.hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  U.C = { ink: '#142030', ink2: '#4d5b69', rule: '#cdd5d1', glass: '#ffffff', stage: '#e4e9e6' };
  U.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  U.hue = () => getComputedStyle(document.documentElement).getPropertyValue('--hue').trim() || '#d92d3f';

  /* subskrip dan superskrip Unicode → <sub>/<sup>, agar angka memakai font utama */
  const SUBM = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  const SUPM = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ⁿ': 'n' };
  const RE_SS = /[₀-₉]+|[⁰¹²³⁴-⁹⁺⁻ⁿ]+/;
  const RE_SSG = /([₀-₉]+)|([⁰¹²³⁴-⁹⁺⁻ⁿ]+)/g;
  U.typeset = (root) => {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const hits = [];
    let n;
    while ((n = w.nextNode())) {
      if (RE_SS.test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) hits.push(n);
    }
    hits.forEach((node) => {
      const frag = document.createDocumentFragment();
      const s = node.nodeValue;
      let last = 0, m;
      RE_SSG.lastIndex = 0;
      while ((m = RE_SSG.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        const el = document.createElement(m[1] ? 'sub' : 'sup');
        el.textContent = m[0].split('').map((c) => (m[1] ? SUBM[c] : SUPM[c])).join('');
        frag.appendChild(el);
        last = m.index + m[0].length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  };
  /* teks polos dari HTML hasil typeset tidak diperlukan; label kanvas memakai Unicode apa adanya */

  /* kanvas 2D responsif untuk grafik */
  U.canvas = (parent, aspect) => {
    const wrap = document.createElement('div');
    wrap.className = 'graph-wrap';
    const cv = document.createElement('canvas');
    cv.className = 'graph';
    wrap.appendChild(cv);
    parent.appendChild(wrap);
    const c = { cv, wrap, ctx: cv.getContext('2d'), W: 300, H: 200, aspect, ro: null };
    function resize() {
      const w = Math.max(160, wrap.clientWidth || 300);
      const h = Math.round(w * c.aspect);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.W = w; c.H = h;
    }
    resize();
    c.ro = new ResizeObserver(resize);
    c.ro.observe(wrap);
    c.destroy = () => c.ro.disconnect();
    return c;
  };

  /* loop animasi untuk kanvas 2D; mengembalikan fungsi penghenti */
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

  /* kontrol formulir */
  U.slider = (id, label, min, max, step, val, unit = '', dec = null) => {
    const d = dec !== null ? dec : (String(step).split('.')[1] || '').length;
    const p = ((val - min) / (max - min)) * 100;
    return `<div class="field"><label for="${id}">${label}</label>
      <output for="${id}" id="${id}-o">${U.fmt(val, d)} ${unit}</output>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}" data-dec="${d}" style="--p:${p}%"></div>`;
  };
  U.select = (id, label, opts, val) => `<div class="field sel"><label for="${id}">${label}</label>
      <select id="${id}">${opts.map((o) => `<option value="${o[0]}"${String(o[0]) === String(val) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div>`;
  U.bind = (root, cb) => {
    root.querySelectorAll('input[type=range]').forEach((inp) => {
      const out = root.querySelector('#' + inp.id + '-o');
      const upd = () => {
        const p = ((+inp.value - +inp.min) / (+inp.max - +inp.min)) * 100;
        inp.style.setProperty('--p', p + '%');
        if (out) out.textContent = U.fmt(+inp.value, +inp.dataset.dec) + ' ' + inp.dataset.unit;
      };
      inp.addEventListener('input', () => { upd(); if (cb) cb(inp.id, +inp.value); });
    });
  };
  U.v = (root, id) => +root.querySelector('#' + id).value;
  U.setSlider = (root, id, val) => {
    const s = root.querySelector('#' + id);
    s.value = val; s.dispatchEvent(new Event('input'));
  };

  /* ---------- indikator asam–basa (dipakai di beberapa halaman) ---------- */
  U.indicators = {
    pp:  { name: 'Fenolftalein (PP)', lo: 8.2, hi: 10.0, acid: [255, 255, 255, 0], base: [226, 52, 128, 0.95], acidName: 'tak berwarna', baseName: 'merah muda' },
    mm:  { name: 'Metil merah', lo: 4.4, hi: 6.2, acid: [220, 48, 48, 0.9], base: [250, 215, 60, 0.9], acidName: 'merah', baseName: 'kuning' },
    mo:  { name: 'Metil jingga', lo: 3.1, hi: 4.4, acid: [222, 66, 46, 0.9], base: [250, 175, 50, 0.9], acidName: 'merah', baseName: 'jingga–kuning' },
    btb: { name: 'Bromtimol biru (BTB)', lo: 6.0, hi: 7.6, acid: [250, 222, 60, 0.9], base: [40, 96, 214, 0.9], acidName: 'kuning', baseName: 'biru' }
  };
  U.indColor = (ind, pH) => U.mix(ind.acid, ind.base, U.clamp((pH - ind.lo) / (ind.hi - ind.lo), 0, 1));
  const UNI = [[0, [217, 45, 63]], [2, [217, 45, 63]], [3, [234, 100, 23]], [4, [242, 140, 30]], [5, [242, 190, 30]], [6, [220, 215, 40]],
    [7, [64, 168, 90]], [8, [30, 150, 140]], [9, [40, 120, 190]], [10, [60, 90, 190]], [11, [100, 70, 175]], [14, [120, 50, 150]]];
  U.uniColor = (pH) => {
    pH = U.clamp(pH, 0, 14);
    for (let i = 1; i < UNI.length; i++) {
      if (pH <= UNI[i][0]) { const a = UNI[i - 1], b = UNI[i]; return U.mix(a[1], b[1], (pH - a[0]) / (b[0] - a[0])); }
    }
    return UNI[UNI.length - 1][1];
  };

  /* ---------- pita indikator: navigasi ---------- */
  const RAMP = [
    ['campuran', 'Campuran zat', '#d92d3f', '#ffffff'],
    ['titrasi', 'Titrasi', '#ea6417', '#142030'],
    ['periodik', 'Tabel periodik', '#f2a81d', '#142030'],
    ['gas', 'Gas ideal', '#a8c32d', '#142030'],
    ['proyektil', 'Gerak parabola', '#35a05a', '#142030'],
    ['ayunan', 'Ayunan dan pegas', '#12968f', '#142030'],
    ['gaya', 'Bidang miring', '#1a78b4', '#ffffff'],
    ['listrik', 'Rangkaian listrik', '#3558c4', '#ffffff'],
    ['gelombang', 'Gelombang', '#6a43b8', '#ffffff'],
    ['kuis', 'Kuis', '#c2388a', '#ffffff'],
    ['materi', 'Materi', '#142030', '#ffffff']
  ];
  KF.RAMP = RAMP;
  KF.ramp = (id) => RAMP.find((r) => r[0] === id);

  function buildNav() {
    document.getElementById('ramp').innerHTML = RAMP.map(([id, label, c, t]) =>
      `<a href="#/${id}" data-id="${id}" style="--c:${c};--t:${t}">${label}</a>`).join('');
  }
  function highlight(id) {
    document.querySelectorAll('#ramp a').forEach((a) => {
      if (a.dataset.id === id) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
      else a.removeAttribute('aria-current');
    });
  }

  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const id = parts[0] || '';
    const param = parts[1] || '';
    const known = !!KF.views[id];
    const view = known ? KF.views[id] : KF.views[''];
    const vid = known ? id : '';
    if (KF.cleanup) { try { KF.cleanup(); } catch (e) { console.error(e); } KF.cleanup = null; }
    const root = document.getElementById('view');
    root.innerHTML = '';
    const r = KF.ramp(vid) || (view.nav && KF.ramp(view.nav));
    document.documentElement.style.setProperty('--hue', r ? r[2] : '#d92d3f');
    document.documentElement.style.setProperty('--on', r ? r[3] : '#ffffff');
    document.title = (view.title ? view.title + ' | ' : '') + 'KimFis Lab';
    highlight(view.nav || vid);
    try {
      KF.cleanup = view.render(root, param) || null;
    } catch (e) {
      console.error(e);
      root.innerHTML = '<div class="wrap"><p class="note warn">Halaman ini gagal dimuat. Muat ulang halaman, atau pilih simulasi lain dari pita di atas.</p></div>';
    }
    U.typeset(root);
    window.scrollTo(0, 0);
  }

  KF.start = () => {
    buildNav();
    /* sub/sup pada teks yang diperbarui dinamis (log, hasil hitungan) */
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; U.typeset(document.getElementById('view')); });
    }).observe(document.getElementById('view'), { childList: true, subtree: true, characterData: true });
    window.addEventListener('hashchange', route);
    route();
  };
})();
