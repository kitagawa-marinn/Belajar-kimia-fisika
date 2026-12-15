/* Tabel Periodik Interaktif */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;

  /* nomor|simbol|nama|massa atom relatif|kategori */
  const RAW = `1|H|Hidrogen|1,008|nm
2|He|Helium|4,0026|ng
3|Li|Litium|6,94|lal
4|Be|Berilium|9,0122|lat
5|B|Boron|10,81|mtl
6|C|Karbon|12,011|nm
7|N|Nitrogen|14,007|nm
8|O|Oksigen|15,999|nm
9|F|Fluor|18,998|hal
10|Ne|Neon|20,180|ng
11|Na|Natrium|22,990|lal
12|Mg|Magnesium|24,305|lat
13|Al|Aluminium|26,982|lpl
14|Si|Silikon|28,085|mtl
15|P|Fosfor|30,974|nm
16|S|Belerang|32,06|nm
17|Cl|Klor|35,45|hal
18|Ar|Argon|39,948|ng
19|K|Kalium|39,098|lal
20|Ca|Kalsium|40,078|lat
21|Sc|Skandium|44,956|lpt
22|Ti|Titanium|47,867|lpt
23|V|Vanadium|50,942|lpt
24|Cr|Kromium|51,996|lpt
25|Mn|Mangan|54,938|lpt
26|Fe|Besi|55,845|lpt
27|Co|Kobalt|58,933|lpt
28|Ni|Nikel|58,693|lpt
29|Cu|Tembaga|63,546|lpt
30|Zn|Seng|65,38|lpt
31|Ga|Galium|69,723|lpl
32|Ge|Germanium|72,630|mtl
33|As|Arsen|74,922|mtl
34|Se|Selenium|78,971|nm
35|Br|Brom|79,904|hal
36|Kr|Kripton|83,798|ng
37|Rb|Rubidium|85,468|lal
38|Sr|Stronsium|87,62|lat
39|Y|Itrium|88,906|lpt
40|Zr|Zirkonium|91,224|lpt
41|Nb|Niobium|92,906|lpt
42|Mo|Molibdenum|95,95|lpt
43|Tc|Teknesium|[98]|lpt
44|Ru|Rutenium|101,07|lpt
45|Rh|Rodium|102,91|lpt
46|Pd|Paladium|106,42|lpt
47|Ag|Perak|107,87|lpt
48|Cd|Kadmium|112,41|lpt
49|In|Indium|114,82|lpl
50|Sn|Timah|118,71|lpl
51|Sb|Antimon|121,76|mtl
52|Te|Telurium|127,60|mtl
53|I|Iodin|126,90|hal
54|Xe|Xenon|131,29|ng
55|Cs|Sesium|132,91|lal
56|Ba|Barium|137,33|lat
57|La|Lantanum|138,91|lan
58|Ce|Serium|140,12|lan
59|Pr|Praseodimium|140,91|lan
60|Nd|Neodimium|144,24|lan
61|Pm|Prometium|[145]|lan
62|Sm|Samarium|150,36|lan
63|Eu|Europium|151,96|lan
64|Gd|Gadolinium|157,25|lan
65|Tb|Terbium|158,93|lan
66|Dy|Disprosium|162,50|lan
67|Ho|Holmium|164,93|lan
68|Er|Erbium|167,26|lan
69|Tm|Tulium|168,93|lan
70|Yb|Iterbium|173,05|lan
71|Lu|Lutesium|174,97|lan
72|Hf|Hafnium|178,49|lpt
73|Ta|Tantalum|180,95|lpt
74|W|Wolfram|183,84|lpt
75|Re|Renium|186,21|lpt
76|Os|Osmium|190,23|lpt
77|Ir|Iridium|192,22|lpt
78|Pt|Platina|195,08|lpt
79|Au|Emas|196,97|lpt
80|Hg|Raksa|200,59|lpt
81|Tl|Talium|204,38|lpl
82|Pb|Timbal|207,2|lpl
83|Bi|Bismut|208,98|lpl
84|Po|Polonium|[209]|lpl
85|At|Astatin|[210]|hal
86|Rn|Radon|[222]|ng
87|Fr|Fransium|[223]|lal
88|Ra|Radium|[226]|lat
89|Ac|Aktinium|[227]|akt
90|Th|Torium|232,04|akt
91|Pa|Protaktinium|231,04|akt
92|U|Uranium|238,03|akt
93|Np|Neptunium|[237]|akt
94|Pu|Plutonium|[244]|akt
95|Am|Amerisium|[243]|akt
96|Cm|Kurium|[247]|akt
97|Bk|Berkelium|[247]|akt
98|Cf|Kalifornium|[251]|akt
99|Es|Einsteinium|[252]|akt
100|Fm|Fermium|[257]|akt
101|Md|Mendelevium|[258]|akt
102|No|Nobelium|[259]|akt
103|Lr|Lawrensium|[266]|akt
104|Rf|Rutherfordium|[267]|lpt
105|Db|Dubnium|[268]|lpt
106|Sg|Seaborgium|[269]|lpt
107|Bh|Bohrium|[270]|lpt
108|Hs|Hasium|[277]|lpt
109|Mt|Meitnerium|[278]|unk
110|Ds|Darmstadtium|[281]|unk
111|Rg|Roentgenium|[282]|unk
112|Cn|Kopernisium|[285]|unk
113|Nh|Nihonium|[286]|unk
114|Fl|Flerovium|[289]|unk
115|Mc|Moskovium|[290]|unk
116|Lv|Livermorium|[293]|unk
117|Ts|Tenesin|[294]|unk
118|Og|Oganeson|[294]|unk`;

  const CAT = {
    nm: ['Nonlogam', '#4cc9f0'], ng: ['Gas mulia', '#b388ff'], lal: ['Logam alkali', '#fb7185'], lat: ['Logam alkali tanah', '#fbbf24'],
    mtl: ['Metaloid', '#5eead4'], hal: ['Halogen', '#f472b6'], lpt: ['Logam transisi', '#60a5fa'], lpl: ['Logam pasca-transisi', '#a3e635'],
    lan: ['Lantanida', '#fb923c'], akt: ['Aktinida', '#e879f9'], unk: ['Belum diketahui sifatnya', '#94a3b8']
  };
  const EN = { H: 2.20, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16,
    K: 0.82, Ca: 1.00, Sc: 1.36, Ti: 1.54, V: 1.63, Cr: 1.66, Mn: 1.55, Fe: 1.83, Co: 1.88, Ni: 1.91, Cu: 1.90, Zn: 1.65, Ga: 1.81, Ge: 2.01, As: 2.18, Se: 2.55,
    Br: 2.96, Kr: 3.00, Rb: 0.82, Sr: 0.95, Ag: 1.93, Sn: 1.96, I: 2.66, Cs: 0.79, Ba: 0.89, Au: 2.54, Hg: 2.00, Pb: 2.33 };
  const GAS = ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn'];
  const LIQ = ['Br', 'Hg'];

  const EL = RAW.split('\n').map((l) => {
    const p = l.split('|');
    return { z: +p[0], s: p[1], n: p[2], m: p[3], c: p[4] };
  });

  function pos(z) {
    if (z === 1) return [1, 1];
    if (z === 2) return [1, 18];
    if (z <= 4) return [2, z - 2];
    if (z <= 10) return [2, z + 8];
    if (z <= 12) return [3, z - 10];
    if (z <= 18) return [3, z];
    if (z <= 54) return [z <= 36 ? 4 : 5, z - (z <= 36 ? 18 : 36)];
    if (z <= 56) return [6, z - 54];
    if (z <= 71) return [9, 3 + (z - 57)];
    if (z <= 86) return [6, z - 68];
    if (z <= 88) return [7, z - 86];
    if (z <= 103) return [10, 3 + (z - 89)];
    return [7, z - 100];
  }

  /* konfigurasi elektron (Aufbau + pengecualian yang dikenal) */
  const ORDER = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6], ['6s', 2], ['4f', 14], ['5d', 10], ['6p', 6], ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6]];
  const EXC = { 24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 }, 41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 },
    46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 }, 57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 },
    79: { '6s': 1, '5d': 10 }, 89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 },
    96: { '5f': 7, '6d': 1 }, 103: { '5f': 14, '6d': 0, '7p': 1 } };
  const CORES = [[86, 'Rn', ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f', '5s', '5p', '5d', '6s', '6p']],
    [54, 'Xe', ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '5s', '5p']], [36, 'Kr', ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p']],
    [18, 'Ar', ['1s', '2s', '2p', '3s', '3p']], [10, 'Ne', ['1s', '2s', '2p']], [2, 'He', ['1s']]];
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = (n) => String(n).split('').map((d) => SUP[+d]).join('');
  const LORD = { s: 0, p: 1, d: 2, f: 3 };

  function config(z) {
    let left = z;
    const fill = {};
    for (const [name, cap] of ORDER) { const k = Math.min(cap, left); if (k > 0) fill[name] = k; left -= k; if (left <= 0) break; }
    const ex = EXC[z];
    if (ex) Object.keys(ex).forEach((k) => { if (ex[k] > 0) fill[k] = ex[k]; else delete fill[k]; });
    const sorted = Object.keys(fill).sort((a, b) => (+a[0] - +b[0]) || (LORD[a[1]] - LORD[b[1]]));
    let core = null;
    for (const c of CORES) { if (c[0] < z) { core = c; break; } }
    const rest = sorted.filter((k) => !core || core[2].indexOf(k) < 0);
    const txt = (core ? '[' + core[1] + '] ' : '') + rest.map((k) => k + sup(fill[k])).join(' ');
    const shells = {};
    sorted.forEach((k) => { shells[k[0]] = (shells[k[0]] || 0) + fill[k]; });
    const maxn = Math.max.apply(null, Object.keys(shells).map(Number));
    let val = 0;
    sorted.forEach((k) => { if (+k[0] === maxn && (k[1] === 's' || k[1] === 'p')) val += fill[k]; });
    if (!val) sorted.forEach((k) => { if (+k[0] === maxn) val += fill[k]; });
    return { txt, shells, val };
  }

  function phase(e) {
    if (GAS.indexOf(e.s) >= 0) return 'Gas';
    if (LIQ.indexOf(e.s) >= 0) return 'Cair';
    if (e.z >= 104) return 'Belum diketahui';
    return 'Padat';
  }
  const PH_COL = { 'Gas': '#4cc9f0', 'Cair': '#fbbf24', 'Padat': '#94a3b8', 'Belum diketahui': '#475569' };

  KF.register('periodik', {
    title: 'Tabel Periodik',
    render(root) {
      root.innerHTML = `
        <h1>⚛️ Tabel Periodik Interaktif</h1>
        <p class="lead">Klik sebuah unsur untuk melihat konfigurasi elektron, massa atom relatif, dan sifat-sifatnya. Cari dengan nama, simbol, atau nomor atom.</p>
        <section class="card">
          <div class="row">
            <input type="search" id="q" placeholder="Cari: besi, Fe, 26…" aria-label="Cari unsur" style="min-width:210px">
            <select id="mode" aria-label="Warnai berdasarkan"><option value="cat">Warna: kategori unsur</option><option value="ph">Warna: wujud pada suhu kamar</option></select>
          </div>
          <div class="chips" id="legend" style="margin:6px 0 12px"></div>
          <div class="ptwrap"><div class="ptable" id="grid"></div></div>
        </section>
        <section class="card" id="detail" style="margin-top:16px"></section>
      `;
      const grid = root.querySelector('#grid');
      const legend = root.querySelector('#legend');
      const detail = root.querySelector('#detail');
      let mode = 'cat', filterCat = null, sel = 6, query = '';

      const colorFor = (e) => (mode === 'cat' ? CAT[e.c][1] : PH_COL[phase(e)]);

      function buildGrid() {
        let html = '';
        EL.forEach((e) => {
          const [r, col] = pos(e.z);
          html += `<button class="el" data-z="${e.z}" style="grid-row:${r};grid-column:${col};--c:${colorFor(e)}" title="${e.n}"><small>${e.z}</small><b>${e.s}</b><em>${e.n}</em></button>`;
        });
        /* penanda lantanida/aktinida */
        html += `<div style="grid-row:6;grid-column:3;font-size:.6rem;color:var(--muted);text-align:center;align-self:center">57–71</div>`;
        html += `<div style="grid-row:7;grid-column:3;font-size:.6rem;color:var(--muted);text-align:center;align-self:center">89–103</div>`;
        grid.innerHTML = html;
        applyFilter();
      }
      function buildLegend() {
        const items = mode === 'cat' ? Object.keys(CAT).map((k) => [k, CAT[k][0], CAT[k][1]]) : Object.keys(PH_COL).map((k) => [k, k, PH_COL[k]]);
        legend.innerHTML = items.map(([k, n, c]) => `<button class="chip${filterCat === k ? ' on' : ''}" data-k="${k}"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${c};margin-right:6px"></span>${n}</button>`).join('');
      }
      function matches(e) {
        if (filterCat) { if (mode === 'cat' ? e.c !== filterCat : phase(e) !== filterCat) return false; }
        if (query) { const q = query.toLowerCase(); if (!(e.n.toLowerCase().indexOf(q) >= 0 || e.s.toLowerCase() === q || String(e.z) === q)) return false; }
        return true;
      }
      function applyFilter() {
        grid.querySelectorAll('.el').forEach((b) => {
          const e = EL[+b.dataset.z - 1];
          b.classList.toggle('dim', !matches(e));
          b.classList.toggle('sel', e.z === sel);
        });
      }
      function showDetail() {
        const e = EL[sel - 1], cf = config(e.z), p = pos(e.z);
        const bracket = e.m.charAt(0) === '[';
        const A = bracket ? parseInt(e.m.slice(1), 10) : Math.round(parseFloat(e.m.replace(',', '.')));
        const f = e.z >= 57 && e.z <= 71 ? 'Lantanida (blok f)' : e.z >= 89 && e.z <= 103 ? 'Aktinida (blok f)' : null;
        const shellNames = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
        const shellTxt = Object.keys(cf.shells).map((n) => `<span>${shellNames[n - 1]}: ${cf.shells[n]}</span>`).join('');
        const en = EN[e.s] !== undefined ? U.fmt(EN[e.s], 2) + ' (skala Pauling)' : (e.c === 'ng' ? 'Umumnya tidak dibahas (gas mulia)' : 'Tidak tersedia di sini');
        detail.style.setProperty('--c', CAT[e.c][1]);
        detail.innerHTML = `<div class="detail">
          <div class="bigel" style="--c:${CAT[e.c][1]}"><div class="z">${e.z}</div><div class="s">${e.s}</div><div class="n">${e.n}</div><div class="z" style="text-align:center;margin-top:4px">${e.m}</div></div>
          <div>
            <h2>${e.n} <span class="tag">${CAT[e.c][0]}</span> <span class="tag">${phase(e)}</span></h2>
            <dl class="kv">
              <dt>Nomor atom (Z)</dt><dd>${e.z} — jumlah proton (dan elektron pada atom netral)</dd>
              <dt>Massa atom relatif (Ar)</dt><dd>${e.m}${bracket ? ' — nomor massa isotop paling stabil (unsur radioaktif)' : ''}</dd>
              <dt>Neutron (isotop umum)</dt><dd>≈ ${A - e.z} <span class="hint">(A − Z, dengan A ≈ ${A})</span></dd>
              <dt>Posisi</dt><dd>${f ? f : 'Periode ' + p[0] + ', golongan ' + p[1]}</dd>
              <dt>Konfigurasi elektron</dt><dd><code>${cf.txt}</code></dd>
              <dt>Elektron per kulit</dt><dd><div class="shells">${shellTxt}</div></dd>
              <dt>Elektron di kulit terluar</dt><dd>${cf.val}</dd>
              <dt>Keelektronegatifan</dt><dd>${en}</dd>
            </dl>
            <p class="hint">Konfigurasi disusun dengan prinsip Aufbau dan pengecualian yang dikenal (mis. Cr, Cu, Ag, Au). Untuk unsur super berat, konfigurasinya prediksi.</p>
          </div></div>`;
      }

      grid.addEventListener('click', (ev) => {
        const b = ev.target.closest('.el'); if (!b) return;
        sel = +b.dataset.z; applyFilter(); showDetail();
      });
      legend.addEventListener('click', (ev) => {
        const b = ev.target.closest('button'); if (!b) return;
        filterCat = filterCat === b.dataset.k ? null : b.dataset.k;
        buildLegend(); applyFilter();
      });
      root.querySelector('#mode').addEventListener('change', (ev) => { mode = ev.target.value; filterCat = null; buildGrid(); buildLegend(); });
      root.querySelector('#q').addEventListener('input', (ev) => {
        query = ev.target.value.trim();
        applyFilter();
        if (query) { const f = EL.filter(matches); if (f.length === 1) { sel = f[0].z; applyFilter(); showDetail(); } }
      });
      buildGrid(); buildLegend(); showDetail();
    }
  });
})();
