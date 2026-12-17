/* Simulasi Gelombang: transversal, longitudinal, superposisi, gelombang berdiri (3D) */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;
  const LEN = 12, N = 240, YS = 1.25;

  const EXPS = {
    tr: 'Partikel medium bergetar <b>tegak lurus</b> arah rambat. Satu panjang gelombang ditempuh dalam satu periode, sehingga v = λ · f.',
    lo: 'Partikel bergetar <b>sejajar</b> arah rambat sehingga membentuk daerah rapat (kompresi, merah) dan renggang (biru). Bunyi di udara adalah gelombang longitudinal.',
    su: 'Simpangan total adalah jumlah kedua gelombang (prinsip superposisi). Jika frekuensi hampir sama, muncul pelayangan: amplitudo membesar dan mengecil bergantian.',
    st: 'Dua gelombang yang sama berjalan berlawanan arah membentuk gelombang berdiri: ada <b>simpul</b> (selalu diam, berjarak λ/2) dan <b>perut</b> (amplitudo maksimum).'
  };

  KF.register('gelombang', {
    title: 'Gelombang',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Gelombang</h1>
          <p>Selidiki hubungan v = λ · f. Beralih antara gelombang transversal, longitudinal seperti bunyi, superposisi dua gelombang, dan gelombang berdiri.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow" id="ro"></dl>
          </div>
          <aside class="panel">
            <section>
              <h2>Jenis gelombang</h2>
              <div class="chips" id="modes">
                <button class="chip" data-m="tr" aria-pressed="true">Transversal</button>
                <button class="chip" data-m="lo" aria-pressed="false">Longitudinal</button>
                <button class="chip" data-m="su" aria-pressed="false">Superposisi</button>
                <button class="chip" data-m="st" aria-pressed="false">Gelombang berdiri</button>
              </div>
              ${U.slider('A', 'Amplitudo (A)', 0.1, 1, 0.05, 0.6, 'm', 2)}
              ${U.slider('f', 'Frekuensi (f)', 0.2, 3, 0.1, 1, 'Hz', 1)}
              ${U.slider('lam', 'Panjang gelombang (λ)', 1, 6, 0.1, 3, 'm', 1)}
              <div id="w2">
                ${U.slider('A2', 'Amplitudo gelombang 2', 0.1, 1, 0.05, 0.4, 'm', 2)}
                ${U.slider('f2', 'Frekuensi gelombang 2', 0.2, 3, 0.1, 1.2, 'Hz', 1)}
                ${U.slider('ph', 'Beda fase', 0, 360, 5, 0, '°', 0)}
              </div>
              <div class="row"><button class="btn" id="pp">Jeda</button></div>
            </section>
            <section><h2>Yang terjadi</h2><p id="exp"></p></section>
          </aside>
        </div>
        <div class="next-read"><p>Mau tahu kaitan gelombang dengan bunyi?</p><a class="btn line sm" href="#/materi/gelombang-bunyi">Baca materi gelombang dan bunyi</a></div>
      </div>`;

      let mode = 'tr', t = 0, paused = false;

      const S = K.stage(root.querySelector('#stage'), {
        pos: [5.6, 4.6, 13.2], target: [6, 0.2, 0], minD: 5, maxD: 30, shadow: 10, floorY: -1.6, pan: true,
        label: 'Gelombang 3D. Seret untuk memutar.'
      });
      const scene = S.scene;
      S.key.position.set(8, 10, 8); S.key.target.position.set(6, 0, 0);

      /* tirai gelombang: lembar vertikal dari sumbu ke kurva */
      function makeWave(color, z, op) {
        const geo = new T.PlaneGeometry(LEN, 1, N, 1);
        geo.translate(LEN / 2, 0, 0);
        const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.5, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false, envMapIntensity: 0.3 }));
        m.position.z = z; m.renderOrder = 2;
        const lg = new T.BufferGeometry();
        lg.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 3), 3));
        const ln = new T.Line(lg, new T.LineBasicMaterial({ color: new T.Color(color).multiplyScalar(0.55) }));
        ln.position.z = z; ln.renderOrder = 3;
        const g = new T.Group(); g.add(m, ln);
        g.userData = { m, ln, pa: geo.attributes.position, la: lg.attributes.position };
        scene.add(g);
        return g;
      }
      function setWave(w, fn) {
        const pa = w.userData.pa, la = w.userData.la;
        /* PlaneGeometry: baris atas (indeks 0..N) di y = +0.5, baris bawah di y = -0.5 */
        for (let i = 0; i <= N; i++) {
          const x = (i / N) * LEN, y = fn(x) * YS;
          pa.setY(i, y); pa.setY(i + N + 1, 0);
          la.setXYZ(i, x, y, 0);
        }
        pa.needsUpdate = true; la.needsUpdate = true;
        w.userData.m.geometry.computeVertexNormals();
      }
      const w1 = makeWave(0x1a78b4, 0, 0.55);
      const w2 = makeWave(0xea6417, -1.9, 0.5);
      const wS = makeWave(0x142030, 1.9, 0.6);
      const ghostA = makeWave(0x1a78b4, 0, 0.18), ghostB = makeWave(0x1a78b4, 0, 0.18);

      /* sumbu dan penggaris */
      const axis = new T.Mesh(new T.BoxGeometry(LEN + 1, 0.025, 0.025), K.mat(0x8b97a1));
      axis.position.set(LEN / 2, 0, 0); scene.add(axis);
      const deck = new T.Mesh(new T.BoxGeometry(LEN + 2, 0.2, 6.4), K.mat(0x77837d, { roughness: 0.6 }));
      deck.position.set(LEN / 2, -1.7, 0); deck.receiveShadow = true; scene.add(deck);
      for (let x = 0; x <= LEN; x += 2) {
        const tk = new T.Mesh(new T.BoxGeometry(0.03, 0.01, 0.25), K.mat(0x4d5b69)); tk.position.set(x, -1.59, 3.05); scene.add(tk);
        const lb = K.label(x + ' m', { h: 0.3, px: 44, weight: 600, color: '#4d5b69', pad: 4 }); lb.position.set(x, -1.45, 3.5); scene.add(lb);
      }

      /* manik pada gelombang transversal */
      const beadN = 25;
      const beads = K.instances(new T.SphereGeometry(0.11, 14, 10), K.mat(0xf2a81d, { roughness: 0.35 }), beadN);
      scene.add(beads);
      /* penanda panjang gelombang */
      const lamBar = new T.Mesh(new T.BoxGeometry(1, 0.045, 0.045), K.mat(0x12968f)); scene.add(lamBar);
      const lamL = new T.Mesh(new T.BoxGeometry(0.045, 0.3, 0.045), K.mat(0x12968f)); const lamR = lamL.clone(); scene.add(lamL, lamR);
      const lamLab = K.label('', { h: 0.4, px: 52, color: '#0a6c67', bg: 'rgba(255,255,255,0.9)' }); scene.add(lamLab);
      /* simpul dan perut */
      const nodes = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.SphereGeometry(0.14, 14, 10), new T.MeshBasicMaterial({ color: 0xd92d3f })); m.visible = false; scene.add(m); return m; });
      const antis = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({ color: 0x35a05a })); m.visible = false; scene.add(m); return m; });
      const stLab1 = K.label('simpul', { h: 0.34, px: 48, color: '#d92d3f', bg: 'rgba(255,255,255,0.9)' });
      const stLab2 = K.label('perut', { h: 0.34, px: 48, color: '#1f7a40', bg: 'rgba(255,255,255,0.9)' });
      scene.add(stLab1, stLab2);

      /* longitudinal: tabung udara berisi partikel */
      const lo = new T.Group(); scene.add(lo);
      const tube = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, LEN + 0.6, 40, 1, true), K.glass({ opacity: 0.1 }));
      tube.rotation.z = Math.PI / 2; tube.position.x = LEN / 2; tube.renderOrder = 4;
      const piston = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.2, 40), K.metal(0x8b97a1));
      piston.rotation.z = Math.PI / 2; piston.castShadow = true;
      const NC = 84, PER = 9;
      const pm = K.instances(new T.SphereGeometry(0.12, 12, 8), K.mat(0xffffff, { roughness: 0.4, envMapIntensity: 0.4 }), NC * PER);
      pm.castShadow = false;
      const ring = [[0, 0]];
      for (let i = 0; i < PER - 1; i++) { const a = (i / (PER - 1)) * 6.2832; ring.push([Math.cos(a) * 0.78, Math.sin(a) * 0.78]); }
      lo.add(tube, piston, pm);
      const col = new T.Color();
      /* warna awal agar atribut warna instans terbentuk sebelum render pertama */
      for (let i = 0; i < NC * PER; i++) pm.setColorAt(i, col.setRGB(0.3, 0.5, 0.9));

      const A = () => U.v(root, 'A');
      const chips = root.querySelectorAll('#modes .chip');
      function setMode(m) {
        mode = m;
        chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
        root.querySelector('#w2').classList.toggle('hidden', m !== 'su');
        root.querySelector('#exp').innerHTML = EXPS[m];
        w1.visible = m === 'tr' || m === 'su';
        w2.visible = m === 'su'; wS.visible = m === 'su';
        ghostA.visible = ghostB.visible = m === 'st';
        beads.visible = m === 'tr';
        lamBar.visible = lamL.visible = lamR.visible = lamLab.visible = m === 'tr';
        lo.visible = m === 'lo';
        if (m === 'lo') S.setHome([6.2, 6.4, 9.5], [6.2, -0.9, 0]); else S.setHome([5.6, 4.6, 13.2], [6, 0.2, 0]);
        S.home();
        axis.visible = m !== 'lo';
        stLab1.visible = stLab2.visible = m === 'st';
        nodes.forEach((n) => { n.visible = false; }); antis.forEach((n) => { n.visible = false; });
        if (m === 'st') { wS.visible = true; wS.position.z = 0; } else { wS.position.z = 1.9; }
        if (m !== 'su' && m !== 'st') wS.visible = false;
        w1.position.z = m === 'su' ? -0.2 : 0;
      }
      chips.forEach((b) => b.addEventListener('click', () => { setMode(b.dataset.m); }));
      root.querySelector('#pp').addEventListener('click', (e) => { paused = !paused; e.target.textContent = paused ? 'Lanjut' : 'Jeda'; });
      U.bind(root);
      root.__sim = { setMode };
      setMode('tr');

      const ro = root.querySelector('#ro');
      let roKey = '';
      const SQ = 1.2;
      S.tick((dt) => {
        if (!paused) t += dt;
        const a = A(), f = U.v(root, 'f'), lam = U.v(root, 'lam'), k = 2 * Math.PI / lam, w = 2 * Math.PI * f, v = lam * f;
        if (mode === 'tr') {
          const fn = (x) => a * Math.sin(k * x - w * t);
          setWave(w1, fn);
          for (let i = 0; i < beadN; i++) { const x = 0.25 + i * 0.5; K.setInst(beads, i, x, fn(x) * YS, 0, 1); }
          beads.instanceMatrix.needsUpdate = true;
          let xc = ((Math.PI / 2 + w * t) / k) % lam; if (xc < 0.2) xc += lam;
          let xa = xc; if (xa + lam > LEN) xa -= lam;
          const ok = xa >= 0 && xa + lam <= LEN;
          lamBar.visible = lamL.visible = lamR.visible = lamLab.visible = ok;
          if (ok) {
            const yy = a * YS + 0.55;
            lamBar.scale.x = lam; lamBar.position.set(xa + lam / 2, yy, 0);
            lamL.position.set(xa, yy, 0); lamR.position.set(xa + lam, yy, 0);
            lamLab.position.set(xa + lam / 2, yy + 0.42, 0); lamLab.userData.set('λ = ' + U.fmt(lam, 1) + ' m');
          }
        } else if (mode === 'lo') {
          const amp = Math.min(a, 1) * 0.25 * lam;
          for (let i = 0; i < NC; i++) {
            const x0 = ((i + 0.5) / NC) * LEN, ph = k * x0 - w * t, d = amp * Math.sin(ph);
            const dens = 1 - amp * k * Math.cos(ph);
            const c = U.mix([26, 120, 180], [217, 45, 63], U.clamp((1 / Math.max(dens, 0.2) - 0.6) / 1.4, 0, 1));
            col.setRGB(c[0] / 255, c[1] / 255, c[2] / 255);
            for (let j = 0; j < PER; j++) {
              const idx = i * PER + j;
              K.setInst(pm, idx, x0 + d, ring[j][0], ring[j][1], 1);
              pm.setColorAt(idx, col);
            }
          }
          pm.instanceMatrix.needsUpdate = true; pm.instanceColor.needsUpdate = true;
          piston.position.x = amp * Math.sin(-w * t) - 0.2;
        } else if (mode === 'su') {
          const A2 = U.v(root, 'A2'), f2 = U.v(root, 'f2'), ph = U.v(root, 'ph') * Math.PI / 180;
          const k2 = (2 * Math.PI * f2) / v, w2v = 2 * Math.PI * f2;
          const fa = (x) => a * Math.sin(k * x - w * t), fb = (x) => A2 * Math.sin(k2 * x - w2v * t + ph);
          setWave(w1, fa); setWave(w2, fb); setWave(wS, (x) => fa(x) + fb(x));
        } else {
          const up = (x) => a * Math.sin(k * x - w * t), dn = (x) => a * Math.sin(k * x + w * t);
          setWave(ghostA, up); setWave(ghostB, dn);
          ghostA.position.z = -0.9; ghostB.position.z = 0.9;
          setWave(wS, (x) => 2 * a * Math.sin(k * x) * Math.cos(w * t));
          for (let n = 0; n < nodes.length; n++) {
            const x = (n * lam) / 2, on = x <= LEN;
            nodes[n].visible = on; if (on) nodes[n].position.set(x, 0, 0);
            const xa2 = ((n + 0.5) * lam) / 2, on2 = xa2 <= LEN;
            antis[n].visible = on2; if (on2) antis[n].position.set(xa2, 2 * a * YS + 0.35, 0);
          }
          stLab1.position.set(0.1, -0.5, 0.3);
          stLab2.position.set(Math.min(LEN - 0.5, lam / 4), 2 * a * YS + 0.8, 0);
        }
        const key = [f, lam, w, k, v].map((x) => U.fmt(x, 2)).join('|');
        if (key !== roKey) {
          roKey = key;
          ro.innerHTML =
            `<div><dt>Periode T = 1/f</dt><dd>${U.fmt(1 / f, 2)}<small>s</small></dd></div>` +
            `<div><dt>Cepat rambat v = λf</dt><dd>${U.fmt(v, 2)}<small>m/s</small></dd></div>` +
            `<div><dt>Bilangan gelombang k</dt><dd>${U.fmt(k, 2)}<small>rad/m</small></dd></div>` +
            `<div><dt>Frekuensi sudut ω</dt><dd>${U.fmt(w, 2)}<small>rad/s</small></dd></div>`;
        }
      });
      return () => S.dispose();
    }
  });
})();
