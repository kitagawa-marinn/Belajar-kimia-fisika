/* Beranda: labu indikator universal 3D, daftar simulasi, dan daftar materi */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;

  /* contoh zat sehari-hari untuk tiap nilai pH */
  const EX = {
    1: ['Asam lambung', 'Sangat asam. Cukup kuat untuk melarutkan logam tertentu.'],
    2: ['Air jeruk nipis', 'Asam kuat. Rasa asamnya tajam.'],
    3: ['Cuka dapur', 'Asam lemah dengan asam asetat sekitar 5 persen.'],
    4: ['Tomat dan jus apel', 'Asam ringan yang aman dimakan.'],
    5: ['Kopi hitam', 'Sedikit asam.'],
    6: ['Susu segar', 'Hampir netral, sedikit asam.'],
    7: ['Air murni', 'Netral. Konsentrasi H⁺ sama dengan OH⁻.'],
    8: ['Air laut', 'Sedikit basa.'],
    9: ['Soda kue terlarut', 'Basa lemah. Dipakai untuk menetralkan asam.'],
    10: ['Susu magnesia', 'Basa lemah, dipakai sebagai obat maag.'],
    11: ['Larutan amonia rumah tangga', 'Basa. Berbau tajam.'],
    12: ['Air sabun', 'Basa yang terasa licin di kulit.'],
    13: ['Pembersih saluran air', 'Basa kuat dan korosif.'],
    14: ['Natrium hidroksida 1 M', 'Basa sangat kuat.']
  };

  const GROUPS = [
    ['Kimia', [
      ['campuran', 'Campuran zat', 'Tuang larutan dan padatan ke gelas kimia. Amati endapan, gelembung gas, warna, dan suhu.', 'Pilih zat, takaran, dan suhu'],
      ['titrasi', 'Titrasi asam basa', 'Teteskan NaOH dari buret ke labu Erlenmeyer sampai indikator berubah warna.', 'Jenis asam, indikator, volume titran'],
      ['periodik', 'Tabel periodik', 'Pilih unsur dan lihat atomnya: inti, kulit, dan elektron valensi.', 'Kategori, golongan, wujud']
    ]],
    ['Kimia dan fisika', [
      ['gas', 'Gas ideal', 'Tekan piston, panaskan tabung, dan lihat partikel gas menabrak dinding.', 'Jumlah mol, suhu, volume']
    ]],
    ['Fisika', [
      ['proyektil', 'Gerak parabola', 'Tembakkan peluru dari meriam di Bumi, Bulan, atau Mars, dengan atau tanpa hambatan udara.', 'Sudut, kecepatan, tinggi, gravitasi'],
      ['ayunan', 'Ayunan dan pegas', 'Tarik beban lalu lepaskan. Bandingkan periode hasil ukur dengan rumusnya.', 'Panjang tali, massa, konstanta pegas'],
      ['gaya', 'Bidang miring', 'Uraikan gaya pada balok yang diam, naik, atau meluncur turun.', 'Sudut, massa, gesekan, gaya dorong'],
      ['listrik', 'Rangkaian listrik', 'Bandingkan rangkaian seri dan paralel, lalu cek hukum Ohm.', 'Tegangan, hambatan, susunan'],
      ['gelombang', 'Gelombang', 'Transversal, longitudinal, superposisi, dan gelombang berdiri.', 'Amplitudo, frekuensi, panjang gelombang']
    ]]
  ];

  const lum = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);

  KF.register('', {
    title: '',
    render(root) {
      const rampOf = (id) => KF.ramp(id);
      const arts = KF.articles || [];
      root.innerHTML = `
        <div class="wrap">
          <section class="hero" aria-labelledby="h">
            <div>
              <h1 id="h">Aduk, ukur, putar, lalu lihat apa yang terjadi.</h1>
              <p class="lede">Sembilan simulator tiga dimensi untuk kimia dan fisika SMA. Setiap simulator punya materi bacaan yang bisa dibuka langsung.</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <a class="btn" href="#/campuran">Mulai dengan campuran zat</a>
                <a class="btn line" href="#/materi">Baca materi</a>
              </div>
              <div class="phpick">
                <div class="phbar" id="phbar" role="group" aria-label="Pilih nilai pH"></div>
                <div class="phread"><span id="phname"></span><b id="phval"></b></div>
                <p id="phnote" style="margin:6px 0 0;font-size:.92rem;color:var(--ink-2);max-width:52ch"></p>
              </div>
            </div>
            <div class="hero-stage"><div class="stage" id="hs"></div></div>
          </section>

          <div class="sec-title"><h2>Simulator</h2></div>
          <div id="idx"></div>

          <div class="sec-title"><h2>Materi bacaan</h2><span style="display:flex;gap:18px"><a href="#/video">Video belajar</a><a href="#/kuis">Coba kuis</a><a href="#/materi">Lihat semua</a></span></div>
          <ol class="toc" id="toc"></ol>
        </div>`;

      /* ---- daftar simulator ---- */
      root.querySelector('#idx').innerHTML = GROUPS.map(([g, items]) => `
        <h3 style="margin:26px 0 8px;font-size:.95rem;color:var(--ink-2);font-weight:700">${g}</h3>
        <ul class="index">${items.map(([id, name, desc, vary]) => {
          const r = rampOf(id);
          return `<li><a href="#/${id}" style="--c:${r[2]}"><b>${name}</b><span>${desc}</span><span class="vary">${vary}</span></a></li>`;
        }).join('')}</ul>`).join('');

      /* ---- daftar materi ---- */
      root.querySelector('#toc').innerHTML = arts.map((a, i) => {
        const col = a.sub === 'fisika' ? '#3558c4' : a.sub === 'kimia' ? '#d92d3f' : '#12968f';
        return `<li><a href="#/materi/${a.id}" style="--c:${col}"><span class="n">${i + 1}</span><b>${a.title}</b><small>${a.time} menit</small><span class="sm">${a.sum}</span></a></li>`;
      }).join('');

      /* ---- labu indikator universal ---- */
      const host = root.querySelector('#hs');
      const S = K.stage(host, {
        pos: [0, 4.6, 10.5], target: [0, 1.9, 0], minD: 6, maxD: 18, shadow: 4, floorY: 0, autoRotate: 1.2, tip: false,
        label: 'Labu Erlenmeyer berisi indikator universal. Warnanya mengikuti nilai pH yang dipilih.'
      });
      const scene = S.scene;
      const tile = new T.Mesh(new T.CylinderGeometry(2.5, 2.5, 0.14, 56), K.mat(0x7d8984, { roughness: 0.6 }));
      tile.position.y = -0.07; tile.receiveShadow = true; scene.add(tile);
      const fg = K.flask(); scene.add(fg);
      const liqMat = K.liquid([64, 168, 90, 0.82]);
      let level = 1.5;
      const liq = new T.Mesh(K.flaskLiquidGeo(level), liqMat);
      liq.renderOrder = 1; liq.castShadow = true; scene.add(liq);
      const surf = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, envMapIntensity: 1.4 }));
      surf.rotation.x = -Math.PI / 2; surf.renderOrder = 2; scene.add(surf);
      const bar = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.8, 12), K.mat(0xffffff, { roughness: 0.3 }));
      bar.rotation.z = Math.PI / 2;
      const barG = new T.Group(); barG.add(bar); barG.position.y = 0.22; scene.add(barG);

      const place = () => {
        liq.geometry.dispose(); liq.geometry = K.flaskLiquidGeo(level);
        const r = K.FLASK.rAt(level) - K.FLASK.t * 1.6;
        surf.scale.set(r, r, 1); surf.position.y = level + 0.005;
      };
      place();

      /* ---- batang pH ---- */
      let pH = 7;
      let cur = U.uniColor(7).slice(), tgt = cur.slice();
      const bar14 = root.querySelector('#phbar');
      bar14.innerHTML = Array.from({ length: 14 }, (_, i) => {
        const v = i + 1, c = U.uniColor(v);
        const tc = lum(c) > 150 ? '#142030' : '#ffffff';
        return `<button type="button" data-ph="${v}" aria-pressed="false" aria-label="pH ${v}" style="--c:rgb(${c.map(Math.round)});--t:${tc}">${v}</button>`;
      }).join('');
      const btns = bar14.querySelectorAll('button');
      const nameEl = root.querySelector('#phname'), valEl = root.querySelector('#phval'), noteEl = root.querySelector('#phnote');
      function setPH(v) {
        pH = v;
        tgt = U.uniColor(v).slice();
        btns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.ph === v)));
        nameEl.textContent = EX[v][0];
        valEl.textContent = 'pH ' + v;
        noteEl.textContent = EX[v][1];
      }
      btns.forEach((b) => b.addEventListener('click', () => setPH(+b.dataset.ph)));
      setPH(7);

      let ang = 0;
      S.tick((dt) => {
        for (let i = 0; i < 3; i++) cur[i] += (tgt[i] - cur[i]) * Math.min(1, dt * 5);
        liqMat.color.copy(K.col(cur));
        ang += dt * 7;
        barG.rotation.y = ang;
      });

      return () => { S.dispose(); };
    }
  });
})();
