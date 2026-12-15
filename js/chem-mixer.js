/* Simulator Campuran Zat — mesin reaksi sederhana berbasis mol dan pereaksi pembatas */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;

  /* ---------- data zat ----------
     n nama · f rumus · ph fase · H/OH jumlah H⁺/OH⁻ kuat per mol · M massa molar (g/mol)
     g kelompok di rak · amt mol per porsi · vol mL per porsi · col warna */
  const SP = {
    hcl:     { n: 'Asam klorida', f: 'HCl', ph: 'aq', H: 1, M: 36.46, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M · asam kuat' },
    h2so4:   { n: 'Asam sulfat', f: 'H₂SO₄', ph: 'aq', H: 2, M: 98.08, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M · asam kuat, melepas 2 H⁺' },
    ch3cooh: { n: 'Asam asetat (cuka)', f: 'CH₃COOH', ph: 'aq', M: 60.05, g: 'Asam', amt: 0.01, vol: 10, tip: 'Larutan 1 M · asam lemah (komponen cuka dapur)' },
    naoh:    { n: 'Natrium hidroksida', f: 'NaOH', ph: 'aq', OH: 1, M: 40.0, g: 'Basa', amt: 0.01, vol: 10, tip: 'Larutan 1 M · basa kuat, korosif' },
    nahco3:  { n: 'Soda kue', f: 'NaHCO₃', ph: 'aq', M: 84.01, g: 'Garam & larutan', amt: 0.01, vol: 0.5, tip: 'Padatan ≈ 0,84 g · larut dalam air' },
    na2co3:  { n: 'Natrium karbonat', f: 'Na₂CO₃', ph: 'aq', M: 105.99, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (soda abu)' },
    nacl:    { n: 'Natrium klorida', f: 'NaCl', ph: 'aq', M: 58.44, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (garam dapur)' },
    cuso4:   { n: 'Tembaga(II) sulfat', f: 'CuSO₄', ph: 'aq', M: 159.61, g: 'Garam & larutan', amt: 0.01, vol: 10, col: [40, 120, 235], tint: 5, tip: 'Larutan 1 M · biru (terusi)' },
    agno3:   { n: 'Perak nitrat', f: 'AgNO₃', ph: 'aq', M: 169.87, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M · menodai kulit', warn: true },
    bacl2:   { n: 'Barium klorida', f: 'BaCl₂', ph: 'aq', M: 208.23, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: '⚠ Beracun (senyawa barium larut)', warn: true },
    pbno3:   { n: 'Timbal(II) nitrat', f: 'Pb(NO₃)₂', ph: 'aq', M: 331.2, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: '⚠ Beracun (timbal)', warn: true },
    ki:      { n: 'Kalium iodida', f: 'KI', ph: 'aq', M: 166.0, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M' },
    fecl3:   { n: 'Besi(III) klorida', f: 'FeCl₃', ph: 'aq', M: 162.2, g: 'Garam & larutan', amt: 0.01, vol: 10, col: [214, 156, 38], tint: 4, tip: 'Larutan 1 M · kuning kecokelatan, asam' },
    kscn:    { n: 'Kalium tiosianat', f: 'KSCN', ph: 'aq', M: 97.18, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M' },
    h2o2:    { n: 'Hidrogen peroksida', f: 'H₂O₂', ph: 'aq', M: 34.01, g: 'Garam & larutan', amt: 0.01, vol: 10, tip: 'Larutan 1 M (≈ 3%) · pemutih ringan' },
    zn:      { n: 'Seng', f: 'Zn', ph: 's', M: 65.38, g: 'Logam & padatan', amt: 0.01, vol: 0.2, col: [150, 158, 172], tip: 'Butiran ≈ 0,65 g' },
    mg:      { n: 'Magnesium', f: 'Mg', ph: 's', M: 24.31, g: 'Logam & padatan', amt: 0.01, vol: 0.2, col: [200, 206, 214], tip: 'Pita ≈ 0,24 g' },
    caco3:   { n: 'Kapur / marmer', f: 'CaCO₃', ph: 's', M: 100.09, g: 'Logam & padatan', amt: 0.01, vol: 0.3, col: [236, 236, 230], tip: 'Serbuk ≈ 1,0 g · tak larut dalam air' },
    pp:      { n: 'Fenolftalein', f: 'PP', ph: 'aq', M: 318.3, g: 'Indikator', amt: 0.00002, vol: 0.3, ind: 'pp', tip: 'Beberapa tetes · tak berwarna → merah muda (pH 8,2–10)' },
    uni:     { n: 'Indikator universal', f: 'Univ.', ph: 'aq', M: 0, g: 'Indikator', amt: 0.00002, vol: 0.3, ind: 'uni', tip: 'Beberapa tetes · warna berubah sesuai pH' },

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

  /* ---------- tampilan ---------- */
  KF.register('campuran', {
    title: 'Simulator Campuran Zat',
    render(root) {
      const groups = ['Asam', 'Basa', 'Garam & larutan', 'Logam & padatan', 'Indikator'];
      const shelf = groups.map((g) => {
        const ids = Object.keys(SP).filter((id) => SP[id].g === g);
        return `<h3>${g}</h3><div class="items">${ids.map((id) =>
          `<button class="chem${SP[id].warn ? ' warn' : ''}" data-id="${id}" title="${SP[id].tip}"><b>${SP[id].f}</b><span>${SP[id].n}</span></button>`).join('')}</div>`;
      }).join('');

      root.innerHTML = `
        <h1>⚗️ Simulator Campuran Zat</h1>
        <p class="lead">Klik bahan untuk menuangkan satu porsi ke gelas kimia (1 porsi larutan = 10 mL 1 M, setara 0,01 mol). Mesin reaksi menghitung pereaksi pembatas, gas yang lepas, endapan, pH, dan perkiraan suhu.</p>
        <div class="sim-grid">
          <section class="card">
            <div id="cvhost"></div>
            <div class="readouts">
              <div class="stat"><span>pH larutan</span><b id="r-ph">–</b></div>
              <div class="stat"><span>Suhu (perkiraan)</span><b id="r-t">25,0 °C</b></div>
              <div class="stat"><span>Volume</span><b id="r-v">0 mL</b></div>
            </div>
            <div class="phbar" id="phbar" aria-hidden="true"><i style="left:50%"></i></div>
            <div class="row">
              <button class="btn ghost" id="b-water">💧 + Air 10 mL</button>
              <button class="btn danger" id="b-reset">🗑 Kosongkan gelas</button>
            </div>
          </section>
          <section class="card shelf">
            <h2>Rak bahan</h2>
            ${shelf}
            <h3>Eksperimen cepat</h3>
            <div class="chips" id="presets">${PRESETS.map((p, i) => `<button class="chip" data-i="${i}" title="${p[2]}">${p[0]}</button>`).join('')}</div>
          </section>
        </div>
        <div class="grid2">
          <section class="card"><h2>Isi gelas</h2><div id="contents"><p class="hint">Gelas masih kosong.</p></div></section>
          <section class="card"><h2>Catatan reaksi</h2><div id="log"><p class="hint">Tuang bahan untuk memulai. Catatan terbaru ada di atas.</p></div></section>
        </div>
        <section class="card note">⚠️ Ini simulasi yang disederhanakan: konsentrasi dianggap 1 M, volume dianggap aditif, dan perubahan suhu hanya perkiraan kasar. Beberapa bahan (timbal, barium, perak, basa kuat) berbahaya di dunia nyata — jangan menirukannya tanpa pengawasan guru di laboratorium.</section>
      `;

      const c = U.canvas(root.querySelector('#cvhost'), 1.0);
      let st = fresh();
      let bubbles = [];
      let spawnAcc = 0;
      let seqTimer = null;
      const logHost = root.querySelector('#log');
      let logs = [];

      function fmtMol(x) { return U.fmt(x * 1000, x * 1000 < 10 ? 2 : 1) + ' mmol'; }

      function refresh() {
        const pH = calcPH(st);
        root.querySelector('#r-ph').textContent = pH === null ? '–' : U.fmt(pH, 1);
        const bar = root.querySelector('#phbar i');
        bar.style.left = (pH === null ? 50 : U.clamp(pH / 14, 0, 1) * 100) + '%';
        root.querySelector('#r-t').textContent = U.fmt(temperature(st), 1) + ' °C';
        root.querySelector('#r-v').textContent = U.fmt(st.vol, 1) + ' mL';
        const ids = Object.keys(st.n).filter((id) => st.n[id] > 1e-7).sort((a, b) => st.n[b] - st.n[a]);
        const ct = root.querySelector('#contents');
        if (!ids.length) { ct.innerHTML = '<p class="hint">Gelas masih kosong.</p>'; return; }
        ct.innerHTML = '<table><thead><tr><th>Zat</th><th>Jumlah</th><th>Massa</th><th>Fase</th></tr></thead><tbody>' +
          ids.map((id) => {
            const s = SP[id], n = st.n[id];
            const ph = { aq: 'larutan', s: 'padat', l: 'cair' }[s.ph];
            const nm = id === 'h2o' ? 'Air (hasil reaksi)' : s.n;
            return `<tr><td><b>${s.f}</b> <span class="hint">${nm}</span></td><td>${fmtMol(n)}</td><td>${s.M ? U.fmt(n * s.M, 2) + ' g' : '–'}</td><td><span class="badge">${ph}</span></td></tr>`;
          }).join('') + '</tbody></table>';
      }

      function renderLog() {
        if (!logs.length) { logHost.innerHTML = '<p class="hint">Tuang bahan untuk memulai. Catatan terbaru ada di atas.</p>'; return; }
        logHost.innerHTML = logs.slice(0, 40).join('');
      }

      function add(id) {
        const s = SP[id];
        if (st.vol + s.vol > 100) {
          logs.unshift('<div class="lg muted">Gelas hampir penuh (maks. 100 mL). Kosongkan gelas dulu.</div>'); renderLog(); return;
        }
        st.n[id] = (st.n[id] || 0) + s.amt;
        st.vol += s.vol;
        const pc = s.col || (s.ph === 'aq' ? [205, 232, 245] : [220, 220, 220]);
        st.pour = { t: 0, col: pc, solid: s.ph === 's' };
        const evs = react(st);
        let html = `<div class="lg${evs.length ? '' : ' muted'}"><div>+ 1 porsi <b>${s.f}</b> <span class="hint">${s.n}</span></div>`;
        if (!evs.length) html += '<div class="obs">Tidak ada reaksi yang terlihat dengan isi gelas saat ini.</div>';
        let gas = false, ppt = null;
        evs.forEach((ev) => {
          const r = ev.r;
          let gasTxt = '';
          Object.keys(r.pr).forEach((k) => {
            const p = SP[k];
            if (p.ph === 'g') { gas = true; st.fizz = Math.min(1, st.fizz + 0.35 + ev.xi * r.pr[k] * 25); gasTxt += ` Gas ${p.f} ≈ ${U.fmt(ev.xi * r.pr[k] * 24500, 0)} mL (25 °C, 1 atm).`; }
            if (p.ph === 's') { ppt = p.col; }
          });
          if (ppt) { st.turbid = 1; st.turbCol = ppt; }
          const heat = r.dH < -1 ? ' Melepas kalor (eksoterm).' : r.dH > 1 ? ' Menyerap kalor (endoterm).' : '';
          html += `<div style="margin-top:6px"><b>${r.n}</b> <span class="hint">(${U.fmt(ev.xi * 1000, 1)} mmol)</span><div class="eq">${eqText(r)}</div><div class="obs">${r.obs}${gasTxt}${heat}</div></div>`;
        });
        html += '</div>';
        logs.unshift(html);
        renderLog();
        refresh();
      }

      function reset() {
        if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
        st = fresh(); bubbles = []; logs = [];
        renderLog(); refresh();
      }

      root.querySelectorAll('.chem').forEach((b) => b.addEventListener('click', () => add(b.dataset.id)));
      root.querySelector('#b-water').addEventListener('click', () => {
        if (st.vol + 10 > 100) return;
        st.vol += 10; st.pour = { t: 0, col: [205, 232, 245], solid: false };
        logs.unshift('<div class="lg muted">+ 10 mL air — larutan menjadi lebih encer dan suhu bergerak mendekati suhu ruang.</div>');
        renderLog(); refresh();
      });
      root.querySelector('#b-reset').addEventListener('click', reset);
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

      /* ----- gambar ----- */
      function draw(t) {
        const ctx = c.ctx, W = c.W, H = c.H;
        ctx.clearRect(0, 0, W, H);
        const bw = W * 0.46, bx = W * 0.14, by = H * 0.1, bh = H * 0.78, bot = by + bh, rad = Math.min(22, bw * 0.12);
        const path = () => {
          ctx.beginPath();
          ctx.moveTo(bx, by); ctx.lineTo(bx, bot - rad); ctx.quadraticCurveTo(bx, bot, bx + rad, bot);
          ctx.lineTo(bx + bw - rad, bot); ctx.quadraticCurveTo(bx + bw, bot, bx + bw, bot - rad); ctx.lineTo(bx + bw, by);
        };
        /* meja */
        ctx.fillStyle = '#0d1a34'; ctx.fillRect(0, bot + 6, W, H - bot);
        /* kaca belakang */
        ctx.save(); path(); ctx.lineTo(bx, by); ctx.closePath();
        ctx.fillStyle = 'rgba(180,215,255,0.05)'; ctx.fill(); ctx.clip();
        /* cairan */
        const lvl = U.clamp(st.vol / 100, 0, 1);
        const ly = bot - lvl * bh;
        if (st.vol > 0.4) {
          const lc = liquidColor(st);
          const gr = ctx.createLinearGradient(0, ly, 0, bot);
          gr.addColorStop(0, U.rgba(lc, lc[3] * 0.85));
          gr.addColorStop(1, U.rgba(lc, Math.min(1, lc[3] * 1.1)));
          ctx.fillStyle = gr; ctx.fillRect(bx, ly, bw, bot - ly);
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, ly, bw, 2);
        }
        /* padatan / endapan */
        let cur = bot;
        solids(st).forEach((id) => {
          const s = SP[id];
          const hh = Math.max(5, 0.28 * (1 - Math.exp(-st.n[id] * 45)) * bh);
          const rnd = U.rng(id.length * 977 + id.charCodeAt(0));
          ctx.fillStyle = U.rgba(s.col, 1); ctx.fillRect(bx, cur - hh, bw, hh);
          const metal = id === 'zn' || id === 'mg' || id === 'cu';
          for (let i = 0; i < 70; i++) {
            const px = bx + rnd() * bw, py = cur - hh + rnd() * hh, sz = metal ? 2 + rnd() * 4 : 1 + rnd() * 2;
            ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.22)';
            ctx.fillRect(px, py, sz, sz);
          }
          cur -= hh;
        });
        /* gelembung */
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
        bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill(); ctx.stroke(); });
        ctx.restore();
        /* kaca depan */
        path(); ctx.strokeStyle = 'rgba(205,230,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 7, by - 4); ctx.lineTo(bx, by); ctx.moveTo(bx + bw + 7, by - 4); ctx.lineTo(bx + bw, by); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 6, by + 14); ctx.lineTo(bx + 6, bot - 40); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 4; ctx.stroke();
        /* skala */
        ctx.font = '11px system-ui'; ctx.fillStyle = 'rgba(205,225,255,0.7)'; ctx.strokeStyle = 'rgba(205,225,255,0.55)'; ctx.lineWidth = 1;
        for (let v = 25; v <= 100; v += 25) {
          const y = bot - (v / 100) * bh;
          ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + 14, y); ctx.stroke();
          ctx.fillText(v + ' mL', bx + 18, y + 4);
        }
        /* aliran tuangan */
        if (st.pour && st.pour.t < 0.8) {
          const k = st.pour.t / 0.8, cx = bx + bw / 2, ytop = Math.max(0, by - 40);
          const yend = st.vol > 0.4 ? ly : bot - 4;
          ctx.globalAlpha = 1 - k * k;
          if (st.pour.solid) {
            ctx.fillStyle = U.rgba(st.pour.col, 1);
            for (let i = 0; i < 16; i++) {
              const py = ytop + ((k * 1.6 + i * 0.07) % 1) * (yend - ytop);
              ctx.fillRect(cx - 8 + ((i * 53) % 17), py, 3, 3);
            }
          } else {
            ctx.fillStyle = U.rgba(st.pour.col, 0.85);
            ctx.fillRect(cx - 3, ytop, 6, Math.max(0, yend - ytop));
          }
          ctx.globalAlpha = 1;
        }
        /* termometer */
        const tx = bx + bw + W * 0.1, tt = by + 6, tb = bot - 22, tw = 13;
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; U.roundRect(ctx, tx - tw / 2, tt, tw, tb - tt, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(205,230,255,0.7)'; ctx.lineWidth = 2; U.roundRect(ctx, tx - tw / 2, tt, tw, tb - tt, 6); ctx.stroke();
        const T = temperature(st), tf = U.clamp(T / 100, 0, 1);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(tx, tb + 12, 12, 0, 6.2832); ctx.fill();
        ctx.fillRect(tx - 3, tb - tf * (tb - tt - 8), 6, tf * (tb - tt - 8) + 6);
        ctx.fillStyle = 'rgba(205,225,255,0.75)'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
        for (let v = 0; v <= 100; v += 25) { const y = tb - (v / 100) * (tb - tt - 8); ctx.fillRect(tx + tw / 2 + 2, y, 5, 1); ctx.fillText(v + '°', tx + tw / 2 + 9, y + 3); }
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(U.fmt(T, 1) + ' °C', tx, tb + 36);
        ctx.textAlign = 'left';
      }

      function update(dt) {
        st.fizz *= Math.exp(-dt / 1.6); if (st.fizz < 0.01) st.fizz = 0;
        st.turbid = Math.max(0, st.turbid - dt * 0.3);
        if (st.pour) { st.pour.t += dt; if (st.pour.t > 1) st.pour = null; }
        const W = c.W, H = c.H;
        const bw = W * 0.46, bx = W * 0.14, by = H * 0.1, bh = H * 0.78, bot = by + bh;
        const ly = bot - U.clamp(st.vol / 100, 0, 1) * bh;
        if (st.fizz > 0 && st.vol > 0.4) {
          spawnAcc += st.fizz * 260 * dt;
          while (spawnAcc >= 1) {
            spawnAcc -= 1;
            bubbles.push({ x: bx + 8 + Math.random() * (bw - 16), y: bot - 4 - Math.random() * 12, r: 1.5 + Math.random() * 3.2, vy: 40 + Math.random() * 70, ph: Math.random() * 6 });
          }
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.y -= b.vy * dt; b.x += Math.sin(b.ph + b.y * 0.08) * 12 * dt;
          if (b.y < ly + 2 || bubbles.length > 400) bubbles.splice(i, 1);
        }
        if (bubbles.length > 400) bubbles.length = 400;
        refreshLive();
      }
      /* warna cairan berubah saat endapan mengendap → hanya perlu menggambar ulang, tak perlu refresh tabel */
      function refreshLive() {}

      const stop = U.loop((dt, t) => { update(dt); draw(t); });
      refresh();
      return () => { stop(); if (seqTimer) clearTimeout(seqTimer); c.destroy(); };
    }
  });
})();
