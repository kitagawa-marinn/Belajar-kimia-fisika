/* Simulator Campuran Zat: mesin reaksi sederhana berbasis mol dan pereaksi pembatas, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;

  /* ---------- data zat ----------
     n nama, f rumus, ph fase, H/OH jumlah H⁺/OH⁻ kuat per mol, M massa molar (g/mol)
     g kelompok di rak, amt mol per porsi, vol mL per porsi, col warna */
  const SP = {
    hcl:     { n: 'Asam klorida', f: 'HCl', ph: 'aq', H: 1, M: 36.46, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M, asam kuat' },
    h2so4:   { n: 'Asam sulfat', f: 'H₂SO₄', ph: 'aq', H: 2, M: 98.08, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M, asam kuat, melepas 2 H⁺' },
    ch3cooh: { n: 'Asam asetat (cuka)', f: 'CH₃COOH', ph: 'aq', M: 60.05, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M, asam lemah (komponen cuka dapur)' },
    naoh:    { n: 'Natrium hidroksida', f: 'NaOH', ph: 'aq', OH: 1, M: 40.0, g: 'Basa', amt: 0.01, vol: 10, tip: 'Larutan 1 M, basa kuat, korosif' },
    nahco3:  { n: 'Soda kue', f: 'NaHCO₃', ph: 'aq', M: 84.01, g: 'Garam & larutan', amt: 0.01, vol: 0.5, tip: 'Padatan ≈ 0,84 g, larut dalam air' },
    na2co3:  { n: 'Natrium karbonat', f: 'Na₂CO₃', ph: 'aq', M: 105.99, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (soda abu)' },
    nacl:    { n: 'Natrium klorida', f: 'NaCl', ph: 'aq', M: 58.44, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (garam dapur)' },
    cuso4:   { n: 'Tembaga(II) sulfat', f: 'CuSO₄', ph: 'aq', M: 159.61, g: 'Garam & larutan', amt: 0.01, vol: 10, col: [40, 120, 235], tint: 5, tip: 'Larutan 1 M, biru (terusi)' },
    agno3:   { n: 'Perak nitrat', f: 'AgNO₃', ph: 'aq', M: 169.87, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M, menodai kulit', warn: true },
    bacl2:   { n: 'Barium klorida', f: 'BaCl₂', ph: 'aq', M: 208.23, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Beracun (senyawa barium larut)', warn: true },
    pbno3:   { n: 'Timbal(II) nitrat', f: 'Pb(NO₃)₂', ph: 'aq', M: 331.2, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Beracun (timbal)', warn: true },
    ki:      { n: 'Kalium iodida', f: 'KI', ph: 'aq', M: 166.0, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M' },
    fecl3:   { n: 'Besi(III) klorida', f: 'FeCl₃', ph: 'aq', M: 162.2, g: 'Garam & larutan', amt: 0.01, vol: 10, col: [214, 156, 38], tint: 4, tip: 'Larutan 1 M, kuning kecokelatan, asam' },
    kscn:    { n: 'Kalium tiosianat', f: 'KSCN', ph: 'aq', M: 97.18, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M' },
    h2o2:    { n: 'Hidrogen peroksida', f: 'H₂O₂', ph: 'aq', M: 34.01, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (≈ 3%), pemutih ringan' },
    zn:      { n: 'Seng', f: 'Zn', ph: 's', M: 65.38, g: 'Logam & padatan', amt: 0.01, vol: 0.2, col: [150, 158, 172], tip: 'Butiran ≈ 0,65 g' },
    mg:      { n: 'Magnesium', f: 'Mg', ph: 's', M: 24.31, g: 'Logam & padatan', amt: 0.01, vol: 0.2, col: [200, 206, 214], tip: 'Pita ≈ 0,24 g' },
    caco3:   { n: 'Kapur / marmer', f: 'CaCO₃', ph: 's', M: 100.09, g: 'Logam & padatan', amt: 0.01, vol: 0.3, col: [236, 236, 230], tip: 'Serbuk ≈ 1,0 g, tak larut dalam air' },
    pp:      { n: 'Fenolftalein', f: 'PP', ph: 'aq', M: 318.3, g: 'Indikator', amt: 0.00002, vol: 0.3, ind: 'pp', tip: 'Beberapa tetes, tak berwarna → merah muda (pH 8,2–10)' },
    uni:     { n: 'Indikator universal', f: 'Univ.', ph: 'aq', M: 0, g: 'Indikator', amt: 0.00002, vol: 0.3, ind: 'uni', tip: 'Beberapa tetes, warna berubah sesuai pH' },

    /* ---- hasil reaksi ---- */
    h2o:    { n: 'Air', f: 'H₂O', ph: 'l', M: 18.02 },
    nano3:  { n: 'Natrium nitrat', f: 'NaNO₃', ph: 'aq', M: 84.99 },
    na2so4: { n: 'Natrium sulfat', f: 'Na₂SO₄', ph: 'aq', M: 142.04 },
    ch3coona: { n: 'Natrium asetat', f: 'CH₃COONa', ph: 'aq', M: 82.03 },
    cacl2:  { n: 'Kalsium klorida', f: 'CaCl₂', ph: 'aq', M: 110.98 },
    caac2:  { n: 'Kalsium asetat', f: 'Ca(CH₃COO)₂', ph: 'aq', M: 158.17 },
    zncl2:  { n: 'Seng klorida', f: 'ZnCl₂', ph: 'aq', M: 136.3 },
    znso4:  { n: 'Seng sulfat', f: 'ZnSO₄', ph: 'aq', M: 161.47 },
    mgcl2:  { n: 'Magnesium klorida', f: 'MgCl₂', ph: 'aq', M: 95.21 },
    mgso4:  { n: 'Magnesium sulfat', f: 'MgSO₄', ph: 'aq', M: 120.37 },
    kno3:   { n: 'Kalium nitrat', f: 'KNO₃', ph: 'aq', M: 101.1 },
    bano32: { n: 'Barium nitrat', f: 'Ba(NO₃)₂', ph: 'aq', M: 261.34 },
    fescn:  { n: 'Kompleks besi(III)–tiosianat', f: '[Fe(SCN)]²⁺', ph: 'aq', M: 114.0, col: [185, 22, 34], tint: 14 },
    co2:    { n: 'Karbon dioksida', f: 'CO₂', ph: 'g', M: 44.01 },
    h2:     { n: 'Hidrogen', f: 'H₂', ph: 'g', M: 2.016 },
    o2:     { n: 'Oksigen', f: 'O₂', ph: 'g', M: 32.0 },
    baso4:  { n: 'Barium sulfat', f: 'BaSO₄', ph: 's', M: 233.39, col: [247, 247, 242] },
    agcl:   { n: 'Perak klorida', f: 'AgCl', ph: 's', M: 143.32, col: [240, 240, 234] },
    cuoh2:  { n: 'Tembaga(II) hidroksida', f: 'Cu(OH)₂', ph: 's', M: 97.56, col: [96, 150, 240] },
    cu:     { n: 'Tembaga', f: 'Cu', ph: 's', M: 63.55, col: [192, 108, 58] },
    pbi2:   { n: 'Timbal(II) iodida', f: 'PbI₂', ph: 's', M: 461.0, col: [250, 214, 28] },
    baco3:  { n: 'Barium karbonat', f: 'BaCO₃', ph: 's', M: 197.34, col: [244, 244, 238] },
    feoh3:  { n: 'Besi(III) hidroksida', f: 'Fe(OH)₃', ph: 's', M: 106.87, col: [158, 74, 34] }
  };
  const PHL = { aq: 'aq', s: 's', l: 'l', g: 'g' };

  /* ---------- daftar reaksi (urutan = prioritas) ---------- */
  const RX = [
    { n: 'Netralisasi (asam kuat + basa kuat)', re: { hcl: 1, naoh: 1 }, pr: { nacl: 1, h2o: 1 }, dH: -57, obs: 'Larutan tetap bening dan terasa hangat. Asam dan basa saling menetralkan menjadi garam dan air.' },
    { n: 'Netralisasi (asam sulfat + basa kuat)', re: { h2so4: 1, naoh: 2 }, pr: { na2so4: 1, h2o: 2 }, dH: -114, obs: 'Larutan tetap bening dan menghangat. Satu H₂SO₄ membutuhkan dua NaOH.' },
    { n: 'Netralisasi (asam lemah + basa kuat)', re: { ch3cooh: 1, naoh: 1 }, pr: { ch3coona: 1, h2o: 1 }, dH: -55, obs: 'Tidak ada perubahan warna; larutan menghangat. Garam yang terbentuk bersifat sedikit basa.' },
    { n: 'Asam + soda kue', re: { hcl: 1, nahco3: 1 }, pr: { nacl: 1, h2o: 1, co2: 1 }, dH: 12, obs: 'Muncul gelembung gas CO₂ (berbuih). Suhu cenderung turun karena reaksi ini menyerap kalor.' },
    { n: 'Asam sulfat + soda kue', re: { h2so4: 1, nahco3: 2 }, pr: { na2so4: 1, h2o: 2, co2: 2 }, dH: 25, obs: 'Berbuih hebat karena gas CO₂; suhu sedikit turun.' },
    { n: 'Cuka + soda kue', re: { ch3cooh: 1, nahco3: 1 }, pr: { ch3coona: 1, h2o: 1, co2: 1 }, dH: 13, obs: 'Berbuih (gas CO₂) — “gunung berapi” klasik. Suhu cenderung turun.' },
    { n: 'Asam + karbonat', re: { hcl: 2, na2co3: 1 }, pr: { nacl: 2, h2o: 1, co2: 1 }, dH: -3, obs: 'Timbul gelembung gas CO₂.' },
    { n: 'Asam + batu kapur', re: { hcl: 2, caco3: 1 }, pr: { cacl2: 1, h2o: 1, co2: 1 }, dH: -15, obs: 'Serbuk kapur perlahan larut sambil mengeluarkan gelembung CO₂.' },
    { n: 'Cuka + batu kapur', re: { ch3cooh: 2, caco3: 1 }, pr: { caac2: 1, h2o: 1, co2: 1 }, dH: -10, obs: 'Gelembung CO₂ muncul lebih lambat karena cuka adalah asam lemah.' },
    { n: 'Logam seng + asam klorida', re: { hcl: 2, zn: 1 }, pr: { zncl2: 1, h2: 1 }, dH: -154, obs: 'Gelembung gas hidrogen muncul dari permukaan logam. Gas H₂ mudah terbakar.' },
    { n: 'Logam seng + asam sulfat', re: { h2so4: 1, zn: 1 }, pr: { znso4: 1, h2: 1 }, dH: -154, obs: 'Gelembung gas hidrogen muncul dari permukaan logam.' },
    { n: 'Logam magnesium + asam klorida', re: { hcl: 2, mg: 1 }, pr: { mgcl2: 1, h2: 1 }, dH: -467, obs: 'Reaksi cepat: gelembung H₂ banyak dan larutan menjadi panas.' },
    { n: 'Logam magnesium + asam sulfat', re: { h2so4: 1, mg: 1 }, pr: { mgso4: 1, h2: 1 }, dH: -467, obs: 'Reaksi cepat dengan gelembung H₂ dan kalor yang dilepaskan.' },
    { n: 'Pengendapan barium sulfat', re: { h2so4: 1, bacl2: 1 }, pr: { baso4: 1, hcl: 2 }, dH: -26, obs: 'Terbentuk endapan putih BaSO₄ yang tidak larut. Larutan menjadi keruh lalu endapan mengendap.' },
    { n: 'Pengendapan perak klorida', re: { agno3: 1, nacl: 1 }, pr: { agcl: 1, nano3: 1 }, dH: -65, obs: 'Terbentuk endapan putih AgCl seperti susu (tes klorida klasik).' },
    { n: 'Pengendapan perak klorida', re: { agno3: 2, bacl2: 1 }, pr: { agcl: 2, bano32: 1 }, dH: -131, obs: 'Terbentuk endapan putih AgCl.' },
    { n: 'Pengendapan tembaga(II) hidroksida', re: { cuso4: 1, naoh: 2 }, pr: { cuoh2: 1, na2so4: 1 }, dH: -55, obs: 'Larutan biru berubah keruh; terbentuk endapan biru muda Cu(OH)₂.' },
    { n: 'Pengendapan besi(III) hidroksida', re: { fecl3: 1, naoh: 3 }, pr: { feoh3: 1, nacl: 3 }, dH: -85, obs: 'Terbentuk endapan cokelat kemerahan Fe(OH)₃ (karat basah).' },
    { n: 'Pengendapan timbal(II) iodida', re: { pbno3: 1, ki: 2 }, pr: { pbi2: 1, kno3: 2 }, dH: -63, obs: 'Terbentuk endapan kuning cerah PbI₂ — dikenal sebagai “hujan emas”.' },
    { n: 'Pengendapan barium karbonat', re: { bacl2: 1, na2co3: 1 }, pr: { baco3: 1, nacl: 2 }, dH: -2, obs: 'Terbentuk endapan putih BaCO₃.' },
    { n: 'Reaksi pergeseran logam', re: { cuso4: 1, zn: 1 }, pr: { znso4: 1, cu: 1 }, dH: -219, obs: 'Warna biru memudar dan logam tembaga cokelat kemerahan menempel. Seng lebih reaktif daripada tembaga.' },
    { n: 'Reaksi pergeseran logam', re: { cuso4: 1, mg: 1 }, pr: { mgso4: 1, cu: 1 }, dH: -532, obs: 'Warna biru memudar, tembaga cokelat kemerahan mengendap, larutan menjadi panas.' },
    { n: 'Pembentukan kompleks berwarna', re: { fecl3: 1, kscn: 1 }, pr: { fescn: 1 }, dH: 0, obs: 'Larutan berubah menjadi merah darah karena terbentuk ion kompleks [Fe(SCN)]²⁺.' },
    { n: 'Penguraian H₂O₂ dengan katalis KI', re: { h2o2: 2 }, pr: { h2o: 2, o2: 1 }, cat: 'ki', dH: -196, obs: 'Berbuih hebat karena gas oksigen dan larutan menghangat. KI mempercepat reaksi tetapi tidak ikut habis (katalis).' }
  ];

  function term(id, c) { const s = SP[id]; return (c > 1 ? c + ' ' : '') + s.f + '(' + PHL[s.ph] + ')'; }
  function eqText(r) {
    const L = Object.keys(r.re).map((k) => term(k, r.re[k])).join(' + ');
    const R = Object.keys(r.pr).map((k) => term(k, r.pr[k])).join(' + ');
    return L + (r.cat ? '  —[' + SP[r.cat].f + ']→  ' : '  →  ') + R;
  }

  /* ---------- eksperimen cepat ---------- */
  const PRESETS = [
    ['Netralisasi + indikator', ['uni', 'hcl', 'naoh'], 'Indikator universal merah → hijau saat asam dinetralkan'],
    ['Fenolftalein', ['pp', 'hcl', 'naoh', 'naoh'], 'Tak berwarna sampai basa berlebih → merah muda'],
    ['Gunung berapi cuka + soda', ['ch3cooh', 'nahco3'], 'Gas CO₂ dan suhu turun'],
    ['Hujan emas', ['pbno3', 'ki', 'ki'], 'Endapan kuning PbI₂'],
    ['Tembaga tergeser', ['cuso4', 'zn'], 'Biru memudar, tembaga cokelat muncul'],
    ['Biru → endapan', ['cuso4', 'naoh', 'naoh'], 'Endapan biru Cu(OH)₂'],
    ['Merah darah', ['fecl3', 'kscn'], 'Ion kompleks berwarna merah'],
    ['Endapan susu', ['agno3', 'nacl'], 'AgCl putih'],
    ['Logam + asam', ['hcl', 'hcl', 'mg'], 'Gelembung H₂ dan kalor'],
    ['Pasta gigi gajah (versi H₂O₂)', ['h2o2', 'ki'], 'Katalis mempercepat penguraian']
  ];

  /* ---------- mesin ---------- */
  function fresh() { return { n: {}, vol: 0, Q: 0, fizz: 0, turbid: 0, pour: null, turbCol: [240, 240, 240] }; }

  function react(st) {
    const events = [];
    let guard = 0, changed = true;
    while (changed && guard++ < 80) {
      changed = false;
      for (const r of RX) {
        if (r.cat && !(st.n[r.cat] > 1e-9)) continue;
        let xi = Infinity;
        for (const k in r.re) xi = Math.min(xi, (st.n[k] || 0) / r.re[k]);
        if (!(xi > 1e-9)) continue;
        for (const k in r.re) { st.n[k] -= xi * r.re[k]; if (st.n[k] < 1e-10) delete st.n[k]; }
        for (const k in r.pr) { if (SP[k].ph !== 'g') st.n[k] = (st.n[k] || 0) + xi * r.pr[k]; }
        st.Q += -r.dH * xi * 1000;
        events.push({ r, xi });
        changed = true;
        break;
      }
    }
    return events;
  }

  function calcPH(st) {
    if (st.vol < 1) return null;
    const V = st.vol / 1000;
    let H = 0, OH = 0;
    for (const id in st.n) { const s = SP[id]; if (s.H) H += s.H * st.n[id]; if (s.OH) OH += s.OH * st.n[id]; }
    const net = H - OH;
    if (net > 1e-6) return U.clamp(-Math.log10(net / V), 0, 14);
    if (net < -1e-6) return U.clamp(14 + Math.log10(-net / V), 0, 14);
    const nA = st.n.ch3cooh || 0, nB = st.n.ch3coona || 0;
    if (nA > 1e-6 && nB > 1e-6) return 4.76 + Math.log10(nB / nA);
    if (nA > 1e-6) return U.clamp(0.5 * (4.76 - Math.log10(nA / V)), 0, 14);
    if ((st.n.na2co3 || 0) > 1e-6) return 11.6;
    if (nB > 1e-6) return 8.7;
    if ((st.n.nahco3 || 0) > 1e-6) return 8.3;
    if ((st.n.fecl3 || 0) > 1e-6) return 2.0;
    if ((st.n.fescn || 0) > 1e-6) return 2.5;
    if ((st.n.cuso4 || 0) > 1e-6) return 4.5;
    return 7.0;
  }
  const temperature = (st) => U.clamp(25 + st.Q / (Math.max(st.vol, 10) * 4.18), -5, 100);

  function solids(st) {
    return Object.keys(st.n).filter((id) => SP[id].ph === 's' && st.n[id] > 1e-6);
  }

  function liquidColor(st) {
    const V = Math.max(st.vol, 5) / 1000;
    let wsum = 0, r = 0, g = 0, b = 0;
    for (const id in st.n) {
      const s = SP[id];
      if (s.ph === 'aq' && s.col) {
        const w = Math.min(0.9, (st.n[id] / V) * (s.tint || 5) * 0.2);
        r += s.col[0] * w; g += s.col[1] * w; b += s.col[2] * w; wsum += w;
      }
    }
    let col = [205, 232, 245], a = 0.3;
    if (wsum > 0) { col = [r / wsum, g / wsum, b / wsum]; a = Math.min(0.92, 0.3 + wsum * 0.9); }
    const pH = calcPH(st);
    let ic = null;
    if (pH !== null) {
      if (st.n.uni > 0) ic = U.uniColor(pH).concat([0.9]);
      else if (st.n.pp > 0) ic = U.indColor(U.indicators.pp, pH);
    }
    if (ic && ic[3] > 0.04) {
      const k = 0.75 * ic[3];
      col = U.mix(col, ic, k);
      a = Math.max(a, 0.35 + 0.55 * ic[3]);
    }
    if (st.turbid > 0) {
      col = U.mix(col, st.turbCol, 0.75 * st.turbid);
      a = Math.max(a, 0.5 + 0.4 * st.turbid);
    }
    return [col[0], col[1], col[2], a];
  }

  
  /* ---------- tampilan 3D ---------- */
  const K = KF.k3, T = window.THREE;

  function dotTexture() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const g = cv.getContext('2d');
    g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    return new T.CanvasTexture(cv);
  }

  KF.register('campuran', {
    title: 'Campuran zat',
    render(root) {
      const groups = ['Asam', 'Basa', 'Garam & larutan', 'Logam & padatan', 'Indikator'];
      const shelf = groups.map((g) => {
        const ids = Object.keys(SP).filter((id) => SP[id].g === g);
        return `<h3>${g}</h3><div class="chips">${ids.map((id) =>
          `<button class="chem${SP[id].warn ? ' warn' : ''}" data-id="${id}" title="${SP[id].tip}"><b>${SP[id].f}</b><span>${SP[id].n}</span></button>`).join('')}</div>`;
      }).join('');
      const scale = Array.from({ length: 14 }, (_, i) => `<i style="--c:${U.rgba(U.uniColor(i + 0.5), 1)}"></i>`).join('');

      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Campuran zat</h1>
          <p>Tuang bahan ke gelas kimia dan lihat apa yang terjadi: gas, endapan, perubahan warna, pH, dan suhu dihitung dari jumlah mol dan pereaksi pembatas.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow">
              <div><dt>pH larutan</dt><dd id="r-ph">–</dd></div>
              <div><dt>Suhu, perkiraan</dt><dd id="r-t">25,0<small>°C</small></dd></div>
              <div><dt>Volume</dt><dd id="r-v">0<small>mL</small></dd></div>
            </dl>
            <div class="phscale" aria-hidden="true">${scale}<b id="phmark" style="left:50%"></b></div>
            <div class="phnum" aria-hidden="true"><span>0</span><span>7</span><span>14</span></div>
          </div>
          <aside class="panel">
            <section class="shelf">
              <h2>Rak bahan</h2>
              <p>Satu klik menuang satu porsi: 10 mL larutan 1 M, setara 0,01 mol.</p>
              ${shelf}
            </section>
            <section>
              <h2>Eksperimen cepat</h2>
              <div class="chips" id="presets">${PRESETS.map((p, i) => `<button class="chip" data-i="${i}" title="${p[2]}">${p[0]}</button>`).join('')}</div>
            </section>
            <section>
              <h2>Gelas</h2>
              <div class="row">
                <button class="btn line sm" id="b-water">Tambah air 10 mL</button>
                <button class="btn line sm" id="b-reset">Kosongkan gelas</button>
              </div>
              <label class="check"><input type="checkbox" id="stir"> Aduk dengan pengaduk magnet</label>
            </section>
          </aside>
        </div>
        <div class="below">
          <section><h2>Isi gelas</h2><div id="contents"><p>Gelas masih kosong.</p></div></section>
          <section><h2>Catatan reaksi</h2><div id="log"><p>Tuang bahan untuk memulai. Catatan terbaru ada di atas.</p></div></section>
        </div>
        <p class="note warn">Simulasi ini disederhanakan: konsentrasi dianggap 1 M, volume dianggap aditif, dan suhu hanya perkiraan kasar. Timbal, barium, perak, dan basa kuat berbahaya di dunia nyata. Jangan menirukannya tanpa pengawasan guru di laboratorium.</p>
        <div class="next-read"><p>Belum paham pereaksi pembatas atau pH?</p><a class="btn line sm" href="#/materi/stoikiometri">Baca materi stoikiometri</a></div>
      </div>`;

      /* ----- panggung 3D ----- */
      const S = K.stage(root.querySelector('#stage'), {
        pos: [7.6, 6.2, 10.4], target: [0, 2.3, 0], minD: 6, maxD: 20, shadow: 6, floorY: -0.4,
        label: 'Gelas kimia 3D di atas pengaduk magnet. Seret untuk memutar.'
      });
      const scene = S.scene;
      const B = K.beaker();
      const { ri, floor: flo, mL: mLv, R, H } = B.userData;
      scene.add(B);

      /* pelat pengaduk magnet */
      const plate = new T.Mesh(new T.CylinderGeometry(2.75, 2.85, 0.4, 72), K.mat(0xf7f8f6, { roughness: 0.4 }));
      plate.position.y = -0.2; plate.receiveShadow = true; plate.castShadow = true;
      scene.add(plate);
      const ringM = new T.Mesh(new T.RingGeometry(2.3, 2.4, 72), new T.MeshBasicMaterial({ color: 0x142030 }));
      ringM.rotation.x = -Math.PI / 2; ringM.position.y = 0.003;
      scene.add(ringM);
      const knob = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.16, 24), K.mat(0x142030, { roughness: 0.5 }));
      knob.rotation.x = Math.PI / 2; knob.position.set(0, -0.2, 2.86);
      scene.add(knob);
      const led = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), new T.MeshBasicMaterial({ color: 0xb9c3be }));
      led.position.set(0.8, -0.2, 2.82);
      scene.add(led);

      /* cairan */
      const liqMat = K.liquid([205, 232, 245, 0.3]);
      const liq = new T.Mesh(new T.CylinderGeometry(ri, ri, 1, 56, 1), liqMat);
      liq.renderOrder = 1; liq.castShadow = true; liq.visible = false;
      scene.add(liq);
      const surf = new T.Mesh(new T.CircleGeometry(ri, 56), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, envMapIntensity: 1.4 }));
      surf.rotation.x = -Math.PI / 2; surf.renderOrder = 2; surf.visible = false;
      scene.add(surf);

      /* lapisan padatan di dasar */
      const beds = [];
      const chunkGeo = new T.IcosahedronGeometry(1, 0);
      for (let i = 0; i < 4; i++) {
        const body = new T.Mesh(new T.CylinderGeometry(ri - 0.02, ri - 0.02, 1, 48), K.mat(0xffffff, { roughness: 0.9 }));
        body.visible = false; body.receiveShadow = true;
        const chunks = K.instances(chunkGeo, K.mat(0xffffff, { roughness: 0.85 }), 110);
        chunks.visible = false;
        scene.add(body, chunks);
        beds.push({ body, chunks, id: null, h: -1, y0: -1 });
      }
      function placeChunks(bed, id, y0, h) {
        const metal = id === 'zn' || id === 'mg' || id === 'cu';
        const rnd = U.rng(id.length * 977 + id.charCodeAt(0) * 31);
        for (let i = 0; i < 110; i++) {
          const r = Math.sqrt(rnd()) * (ri - 0.14), a = rnd() * K.TAU;
          const s = metal ? 0.1 + rnd() * 0.14 : 0.04 + rnd() * 0.07;
          K.setInst(bed.chunks, i, Math.cos(a) * r, y0 + h + (rnd() - 0.5) * 0.06, Math.sin(a) * r, s);
        }
        bed.chunks.instanceMatrix.needsUpdate = true;
      }

      /* gelembung gas */
      const NB = 320;
      const bubMat = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false, envMapIntensity: 1.6 });
      const bubMesh = K.instances(new T.SphereGeometry(1, 10, 8), bubMat, NB);
      bubMesh.renderOrder = 3;
      scene.add(bubMesh);
      const bub = Array.from({ length: NB }, () => ({ on: false, x: 0, y: 0, z: 0, vy: 0, r: 0.05, ph: 0, pop: 0 }));
      let spawnAcc = 0;

      /* endapan melayang */
      const NS = 380;
      const sPos = new Float32Array(NS * 3);
      const susp = [];
      const srnd = U.rng(4242);
      for (let i = 0; i < NS; i++) {
        const r = Math.sqrt(srnd()) * (ri - 0.1), a = srnd() * 6.2832;
        susp.push({ r, a, y: srnd(), v: 0.18 + srnd() * 0.3 });
      }
      const sGeo = new T.BufferGeometry();
      sGeo.setAttribute('position', new T.BufferAttribute(sPos, 3));
      const dotTex = dotTexture();
      const sMat = new T.PointsMaterial({ size: 0.09, map: dotTex, transparent: true, opacity: 0, depthWrite: false, alphaTest: 0.05 });
      const sPts = new T.Points(sGeo, sMat);
      sPts.frustumCulled = false; sPts.renderOrder = 3;
      scene.add(sPts);

      /* aliran tuangan */
      const streamMat = new T.MeshStandardMaterial({ color: 0xcde8f5, transparent: true, opacity: 0.85, roughness: 0.1, depthWrite: false });
      const stream = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 1, 12), streamMat);
      stream.visible = false; stream.renderOrder = 3;
      scene.add(stream);
      const grainPos = new Float32Array(24 * 3);
      const grainGeo = new T.BufferGeometry();
      grainGeo.setAttribute('position', new T.BufferAttribute(grainPos, 3));
      const grainMat = new T.PointsMaterial({ size: 0.12, map: dotTex, transparent: true, depthWrite: false, alphaTest: 0.05 });
      const grains = new T.Points(grainGeo, grainMat);
      grains.frustumCulled = false; grains.visible = false;
      scene.add(grains);
      const topY = H + 2.4;

      /* termometer */
      const th = new T.Group();
      th.position.set(0.75, 0.16, -0.7); th.rotation.z = -0.15;
      const tube = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 5.2, 16), K.glass({ opacity: 0.35, color: 0xffffff }));
      tube.position.y = 2.6; tube.renderOrder = 5;
      const bulb = new T.Mesh(new T.SphereGeometry(0.14, 16, 12), K.mat(0xd92d3f, { roughness: 0.3 }));
      bulb.position.y = 0.14;
      const colm = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 1, 10), K.mat(0xd92d3f, { roughness: 0.3 }));
      th.add(tube, bulb, colm);
      for (let v = 0; v <= 100; v += 20) {
        const tick = new T.Mesh(new T.BoxGeometry(0.2, 0.012, 0.012), K.mat(0x4d5b69));
        tick.position.set(0.1, 0.4 + (v / 100) * 4.2, 0.06);
        th.add(tick);
      }
      const tLab = K.label('25,0 °C', { h: 0.34, px: 52, color: '#142030', bg: 'rgba(255,255,255,0.88)' });
      tLab.position.set(0, 5.75, 0);
      th.add(tLab);
      scene.add(th);

      /* pengaduk magnet */
      const bar = new T.Group();
      const barBody = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.9, 14), K.mat(0xffffff, { roughness: 0.3 }));
      barBody.rotation.z = Math.PI / 2;
      const barRing = new T.Mesh(new T.TorusGeometry(0.1, 0.02, 8, 16), K.mat(0xb9c3be));
      barRing.rotation.y = Math.PI / 2;
      bar.add(barBody, barRing);
      bar.position.y = flo + 0.11; bar.visible = false;
      scene.add(bar);

      /* ----- keadaan ----- */
      let st = fresh();
      let seqTimer = null;
      let stirring = false, stirSpin = 0;
      const logHost = root.querySelector('#log');
      let logs = [];
      const elPH = root.querySelector('#r-ph'), elT = root.querySelector('#r-t'), elV = root.querySelector('#r-v');
      const mark = root.querySelector('#phmark');

      const fmtMol = (x) => U.fmt(x * 1000, x * 1000 < 10 ? 2 : 1) + ' mmol';

      function refresh() {
        const pH = calcPH(st);
        elPH.textContent = pH === null ? '–' : U.fmt(pH, 1);
        mark.style.left = (pH === null ? 50 : U.clamp(pH / 14, 0, 1) * 100) + '%';
        elT.innerHTML = U.fmt(temperature(st), 1) + '<small>°C</small>';
        elV.innerHTML = U.fmt(st.vol, 1) + '<small>mL</small>';
        const ids = Object.keys(st.n).filter((id) => st.n[id] > 1e-7).sort((a, b) => st.n[b] - st.n[a]);
        const ct = root.querySelector('#contents');
        if (!ids.length) { ct.innerHTML = '<p>Gelas masih kosong.</p>'; return; }
        ct.innerHTML = '<table class="tbl"><thead><tr><th>Zat</th><th>Jumlah</th><th>Massa</th><th>Fase</th></tr></thead><tbody>' +
          ids.map((id) => {
            const s = SP[id], n = st.n[id];
            const ph = { aq: 'larutan', s: 'padat', l: 'cair' }[s.ph];
            return `<tr><td>${s.f}</td><td>${fmtMol(n)}</td><td>${s.M ? U.fmt(n * s.M, 2) + ' g' : '–'}</td><td><span class="badge">${ph}</span></td></tr>`;
          }).join('') + '</tbody></table>';
      }
      function renderLog() {
        logHost.innerHTML = logs.length ? '<ul class="log">' + logs.slice(0, 40).join('') + '</ul>' : '<p>Tuang bahan untuk memulai. Catatan terbaru ada di atas.</p>';
      }

      function add(id) {
        const s = SP[id];
        if (st.vol + s.vol > 100) {
          logs.unshift('<li class="quiet">Gelas hampir penuh (maksimal 100 mL). Kosongkan gelas dulu.</li>'); renderLog(); return;
        }
        st.n[id] = (st.n[id] || 0) + s.amt;
        st.vol += s.vol;
        const pc = s.col || (s.ph === 'aq' ? [205, 232, 245] : [220, 220, 220]);
        st.pour = { t: 0, col: pc, solid: s.ph === 's' };
        const evs = react(st);
        let html = `<li${evs.length ? '' : ' class="quiet"'}><div>Tambah 1 porsi <b>${s.f}</b> (${s.n})</div>`;
        if (!evs.length) html += '<div class="obs">Tidak ada reaksi yang terlihat dengan isi gelas saat ini.</div>';
        evs.forEach((ev) => {
          const r = ev.r;
          let gasTxt = '', ppt = null;
          Object.keys(r.pr).forEach((k) => {
            const p = SP[k];
            if (p.ph === 'g') { st.fizz = Math.min(1, st.fizz + 0.35 + ev.xi * r.pr[k] * 25); gasTxt += ` Gas ${p.f} sekitar ${U.fmt(ev.xi * r.pr[k] * 24500, 0)} mL (25 °C, 1 atm).`; }
            if (p.ph === 's') ppt = p.col;
          });
          if (ppt) { st.turbid = 1; st.turbCol = ppt; }
          const heat = r.dH < -1 ? ' Melepas kalor (eksoterm).' : r.dH > 1 ? ' Menyerap kalor (endoterm).' : '';
          html += `<div style="margin-top:8px"><b>${r.n}</b> (${U.fmt(ev.xi * 1000, 1)} mmol)<div class="eq">${eqText(r)}</div><div class="obs">${r.obs}${gasTxt}${heat}</div></div>`;
        });
        html += '</li>';
        logs.unshift(html);
        renderLog(); refresh();
      }
      function reset() {
        if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
        st = fresh(); logs = [];
        bub.forEach((b) => { b.on = false; });
        renderLog(); refresh();
      }

      root.querySelectorAll('.chem').forEach((b) => b.addEventListener('click', () => add(b.dataset.id)));
      root.querySelector('#b-water').addEventListener('click', () => {
        if (st.vol + 10 > 100) return;
        st.vol += 10; st.pour = { t: 0, col: [205, 232, 245], solid: false };
        logs.unshift('<li class="quiet">Tambah 10 mL air. Larutan lebih encer dan suhu bergerak mendekati suhu ruang.</li>');
        renderLog(); refresh();
      });
      root.querySelector('#b-reset').addEventListener('click', reset);
      root.querySelector('#stir').addEventListener('change', (e) => { stirring = e.target.checked; });
      root.querySelector('#presets').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const seq = PRESETS[+b.dataset.i][1].slice();
        reset();
        (function step() {
          if (!seq.length) return;
          add(seq.shift());
          seqTimer = setTimeout(step, 1500);
        })();
      });
      /* untuk pengujian dan tombol cepat */
      root.__sim = { add, reset, get st() { return st; } };

      /* ----- per bingkai ----- */
      let simT = 0;
      S.tick((dt) => {
        simT += dt;
        st.fizz *= Math.exp(-dt / 1.6); if (st.fizz < 0.01) st.fizz = 0;
        st.turbid = Math.max(0, st.turbid - dt * 0.12);
        if (st.pour) { st.pour.t += dt; if (st.pour.t > 1) st.pour = null; }
        const has = st.vol > 0.4;
        const lvl = flo + st.vol * mLv;
        /* cairan */
        liq.visible = surf.visible = has;
        if (has) {
          const h = Math.max(0.02, lvl - flo);
          liq.scale.y = h; liq.position.y = flo + h / 2;
          surf.position.y = lvl;
          const lc = liquidColor(st);
          liqMat.color.copy(K.col(lc));
          liqMat.opacity = Math.min(0.96, 0.18 + lc[3] * 0.82);
        }
        /* padatan */
        const sol = solids(st);
        let cur = flo;
        beds.forEach((bd, i) => {
          const id = sol[i];
          if (!id) { bd.body.visible = bd.chunks.visible = false; bd.id = null; return; }
          const hh = Math.max(0.1, 1.15 * (1 - Math.exp(-st.n[id] * 45)));
          bd.body.visible = bd.chunks.visible = true;
          bd.body.scale.y = hh; bd.body.position.y = cur + hh / 2;
          if (bd.id !== id) {
            const col = SP[id].col;
            bd.body.material.color.copy(K.col(col));
            bd.chunks.material.color.copy(K.col(col).multiplyScalar(0.92));
            const metal = id === 'zn' || id === 'mg' || id === 'cu';
            bd.chunks.material.metalness = metal ? 0.7 : 0; bd.chunks.material.roughness = metal ? 0.38 : 0.85;
            bd.chunks.material.envMapIntensity = metal ? 1 : 0.35;
            bd.id = id; bd.h = -1;
          }
          if (Math.abs(bd.h - hh) > 0.004 || Math.abs(bd.y0 - cur) > 0.004) { placeChunks(bd, id, cur, hh); bd.h = hh; bd.y0 = cur; }
          cur += hh;
        });
        const bedTop = cur;
        /* gelembung */
        if (st.fizz > 0 && has) {
          spawnAcc += st.fizz * 150 * dt;
          while (spawnAcc >= 1) {
            spawnAcc -= 1;
            const b = bub.find((q) => !q.on);
            if (!b) break;
            const r = Math.sqrt(Math.random()) * (ri - 0.15), a = Math.random() * 6.2832;
            b.on = true; b.pop = 0; b.x = Math.cos(a) * r; b.z = Math.sin(a) * r; b.y = bedTop + 0.05;
            b.vy = 1.1 + Math.random() * 1.6; b.r = 0.035 + Math.random() * 0.06; b.ph = Math.random() * 6.2832;
          }
        }
        for (let i = 0; i < NB; i++) {
          const b = bub[i];
          if (!b.on) { if (b.shown) { K.setInst(bubMesh, i, 0, -99, 0, 0.0001); b.shown = false; } continue; }
          if (b.pop > 0) { b.pop -= dt; if (b.pop <= 0) { b.on = false; continue; } K.setInst(bubMesh, i, b.x, lvl, b.z, b.r * 1.15); b.shown = true; continue; }
          b.y += b.vy * dt; b.x += Math.sin(b.ph + b.y * 3) * 0.12 * dt; b.z += Math.cos(b.ph + b.y * 2.6) * 0.12 * dt;
          if (stirring) { const a = 2.2 * dt, c = Math.cos(a), s = Math.sin(a), x = b.x * c - b.z * s; b.z = b.x * s + b.z * c; b.x = x; }
          if (!has || b.y >= lvl - b.r) { b.y = lvl - b.r; b.pop = 0.35 + Math.random() * 0.4; }
          K.setInst(bubMesh, i, b.x, b.y, b.z, b.r); b.shown = true;
        }
        bubMesh.instanceMatrix.needsUpdate = true;
        /* endapan melayang */
        const sa = Math.min(1, st.turbid * 1.2);
        sMat.opacity = has ? sa * 0.9 : 0;
        if (sa > 0.01 && has) {
          sMat.color.copy(K.col(st.turbCol));
          const span = Math.max(0.1, lvl - bedTop - 0.05);
          const swirl = stirring ? 1.6 : 0.12;
          for (let i = 0; i < NS; i++) {
            const p = susp[i];
            p.y -= p.v * dt * 0.35 / Math.max(span, 0.5);
            if (p.y < 0) p.y += 1;
            p.a += swirl * dt;
            sPos[i * 3] = Math.cos(p.a) * p.r; sPos[i * 3 + 1] = bedTop + 0.05 + p.y * span; sPos[i * 3 + 2] = Math.sin(p.a) * p.r;
          }
          sGeo.attributes.position.needsUpdate = true;
        }
        /* aliran tuangan */
        if (st.pour && st.pour.t < 0.8) {
          const k = st.pour.t / 0.8, end = has ? lvl : flo + 0.02;
          if (st.pour.solid) {
            stream.visible = false; grains.visible = true;
            grainMat.color.copy(K.col(st.pour.col)); grainMat.opacity = 1 - k * k;
            for (let i = 0; i < 24; i++) {
              const f = (k * 1.5 + i * 0.043) % 1;
              grainPos[i * 3] = ((i * 37) % 11 - 5) * 0.045; grainPos[i * 3 + 1] = topY + (end - topY) * f; grainPos[i * 3 + 2] = ((i * 53) % 9 - 4) * 0.045;
            }
            grainGeo.attributes.position.needsUpdate = true;
          } else {
            grains.visible = false; stream.visible = true;
            const len = Math.max(0.01, topY - end);
            stream.scale.y = len; stream.position.y = end + len / 2;
            streamMat.color.copy(K.col(st.pour.col)); streamMat.opacity = 0.85 * (1 - k * k);
          }
        } else { stream.visible = false; grains.visible = false; }
        /* termometer dan pengaduk */
        const Tc = temperature(st), tf = U.clamp(Tc / 100, 0.01, 1);
        const colH = 0.2 + tf * 4.2;
        colm.scale.y = colH; colm.position.y = 0.14 + colH / 2;
        tLab.userData.set(U.fmt(Tc, 1) + ' °C');
        bar.visible = stirring && has;
        if (stirring) stirSpin += dt * 11;
        bar.rotation.y = stirSpin;
        led.material.color.setHex(stirring ? 0x35a05a : 0xb9c3be);
      });

      refresh();
      return () => { if (seqTimer) clearTimeout(seqTimer); S.dispose(); dotTex.dispose(); };
    }
  });
})();
