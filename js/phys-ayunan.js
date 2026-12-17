/* Simulasi Ayunan (bandul) dan Pegas, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;
  const WIN = 8;
  const PY = 8.2;      /* tinggi titik gantung */
  const PS = 2.4;      /* satuan adegan per meter panjang tali */
  const SPX = 6;       /* satuan adegan per meter simpangan pegas */
  const SPRING_LEN = 4.3;

  KF.register('ayunan', {
    title: 'Ayunan dan pegas',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Ayunan dan pegas</h1>
          <p>Dua contoh getaran harmonik. Seret beban untuk memberi simpangan awal, lalu lihat periode, grafik simpangan, dan perubahan energi.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow" id="ro"></dl>
            <h2 style="margin:24px 0 10px">Simpangan terhadap waktu</h2>
            <div id="graph"></div>
          </div>
          <aside class="panel">
            <section>
              <h2>Jenis getaran</h2>
              <div class="seg" role="group" aria-label="Jenis getaran">
                <button id="m-b" aria-pressed="true">Bandul</button>
                <button id="m-s" aria-pressed="false">Pegas dan massa</button>
              </div>
              <div id="ctl"></div>
              <div class="row">
                <button class="btn" id="pp">Jeda</button>
                <button class="btn line" id="rs">Ulang dari simpangan awal</button>
              </div>
            </section>
            <section><h2>Catatan</h2><p id="note"></p></section>
          </aside>
        </div>
        <div class="next-read"><p>Ingin tahu dari mana rumus periodenya?</p><a class="btn line sm" href="#/materi/getaran">Baca materi getaran harmonik</a></div>
      </div>`;

      const gr = U.canvas(root.querySelector('#graph'), 0.36);
      let mode = 'b', paused = false, t = 0, q = 0, p = 0, hist = [], histT = 0, lastUp = null, tMeas = null, E0 = 1, dragging = false;

      /* ----- adegan ----- */
      const S = K.stage(root.querySelector('#stage'), {
        pos: [2.6, 5.8, 17.5], target: [1.4, 4.3, 0], minD: 7, maxD: 36, shadow: 12, floorY: 0,
        label: 'Ayunan dan pegas 3D. Seret beban untuk memberi simpangan.',
        tip: 'Seret beban untuk memberi simpangan. Seret ruang kosong untuk memutar.'
      });
      const scene = S.scene;
      S.key.position.set(5, 12, 8); S.key.target.position.set(1.5, 0, 0);
      const steel = K.metal(0x8b97a1), ink = K.mat(0x142030, { roughness: 0.5 }), white = K.mat(0xf2f4f3, { roughness: 0.5 });

      /* rangka */
      const baseBar = new T.Mesh(new T.BoxGeometry(8.4, 0.25, 2.6), white);
      baseBar.position.set(0, 0.125, -1.2); baseBar.castShadow = baseBar.receiveShadow = true; scene.add(baseBar);
      [-3.6, 3.6].forEach((x) => {
        const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, PY + 0.4, 16), steel);
        post.position.set(x, (PY + 0.4) / 2, -1.2); post.castShadow = true; scene.add(post);
      });
      const beam = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 7.4, 16), steel);
      beam.rotation.z = Math.PI / 2; beam.position.set(0, PY + 0.25, -1.2); beam.castShadow = true; scene.add(beam);
      const arm = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.2, 14), steel);
      arm.rotation.x = Math.PI / 2; arm.position.set(0, PY + 0.25, -0.6); arm.castShadow = true; scene.add(arm);
      const hook = new T.Mesh(new T.SphereGeometry(0.14, 16, 12), ink); hook.position.set(0, PY + 0.25, 0); scene.add(hook);

      /* bandul */
      const pend = new T.Group();
      const string = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 8), K.mat(0x4d5b69, { roughness: 0.6 }));
      const bob = new T.Mesh(new T.SphereGeometry(1, 36, 24), K.mat(0x1a78b4, { roughness: 0.3, envMapIntensity: 0.8 }));
      bob.castShadow = true;
      pend.add(string, bob);
      scene.add(pend);
      const eqLine = K.line([new T.Vector3(0, PY + 0.25, 0), new T.Vector3(0, 0.02, 0)], 0x8b97a1, { dash: 0.14, gap: 0.12 });
      scene.add(eqLine);

      /* pegas */
      const springG = new T.Group(); scene.add(springG);
      const springMat = K.metal(0x6a7480, { roughness: 0.3 });
      const spring = new T.Mesh(new T.BufferGeometry(), springMat); spring.castShadow = true; springG.add(spring);
      const mass = new T.Mesh(new T.BoxGeometry(1, 0.9, 1), K.mat(0x6a43b8, { roughness: 0.4 }));
      mass.castShadow = true; springG.add(mass);
      const eqMark = new T.Mesh(new T.BoxGeometry(2.6, 0.02, 0.02), new T.MeshBasicMaterial({ color: 0x8b97a1 }));
      springG.add(eqMark);
      const eqLab = K.label('titik setimbang', { h: 0.3, px: 44, weight: 600, color: '#4d5b69', pad: 4 });
      springG.add(eqLab);
      let sKey = '';
      function helix(len) {
        const N = 12, M = 14 * N, r = 0.3, pts = [];
        for (let i = 0; i <= M; i++) {
          const s = i / M, e = Math.min(1, Math.min(s, 1 - s) / 0.06);
          const a = s * N * 2 * Math.PI;
          pts.push(new T.Vector3(Math.cos(a) * r * e, -len * s, Math.sin(a) * r * e));
        }
        return K.tubeGeo(pts, 0.04, M, 6);
      }

      /* batang energi */
      const barG = new T.Group(); scene.add(barG);
      const barBase = new T.Mesh(new T.BoxGeometry(3, 0.12, 1.1), white); barBase.position.set(6, 0.06, 0.3); barBase.receiveShadow = true; barG.add(barBase);
      const bars = [['Ek', 0x3558c4], ['Ep', 0xf2a81d], ['Total', 0x142030]].map((d, i) => {
        const m = new T.Mesh(new T.BoxGeometry(0.62, 1, 0.62), K.mat(d[1], { roughness: 0.45 }));
        m.position.x = 5.1 + i * 0.9; m.position.z = 0.3; m.castShadow = true; barG.add(m);
        const lb = K.label(d[0], { h: 0.34, px: 48, color: '#142030', pad: 4 }); lb.position.set(m.position.x, -0.38, 0.9); barG.add(lb);
        return m;
      });
      const barTitle = K.label('Energi relatif', { h: 0.34, px: 48, weight: 600, color: '#4d5b69', pad: 4 });
      barTitle.position.set(6, 4.4, 0.3); barG.add(barTitle);

      /* ----- fisika ----- */
      function controls() {
        const ctl = root.querySelector('#ctl');
        if (mode === 'b') {
          ctl.innerHTML = U.slider('L', 'Panjang tali (L)', 0.3, 3, 0.1, 1.5, 'm') + U.slider('m', 'Massa beban', 0.1, 5, 0.1, 1, 'kg') +
            K.planetSelect('g', 9.81) + U.slider('a0', 'Sudut awal', 5, 80, 1, 30, '°', 0) + U.slider('b', 'Redaman', 0, 1, 0.05, 0, '1/s', 2);
          root.querySelector('#note').innerHTML = 'Untuk sudut kecil, T = 2π√(L/g). Periode tidak bergantung pada massa. Coba sudut awal besar, sekitar 80°: periode terukur sedikit lebih panjang dari rumus.';
        } else {
          ctl.innerHTML = U.slider('k', 'Konstanta pegas (k)', 5, 100, 1, 30, 'N/m', 0) + U.slider('m', 'Massa beban', 0.1, 5, 0.1, 1, 'kg') +
            U.slider('a0', 'Simpangan awal', 0.05, 0.5, 0.01, 0.3, 'm', 2) + U.slider('b', 'Redaman', 0, 3, 0.05, 0, 'N·s/m', 2);
          root.querySelector('#note').innerHTML = 'Periode pegas T = 2π√(m/k). Pegas yang lebih kaku atau beban yang lebih ringan bergetar lebih cepat. Gravitasi hanya menggeser titik setimbang.';
        }
        U.bind(ctl, (id) => { if (id === 'a0') reset(); else energyRef(); });
        const g = ctl.querySelector('#g'); if (g) g.addEventListener('change', energyRef);
      }
      const prm = () => (mode === 'b'
        ? { L: U.v(root, 'L'), m: U.v(root, 'm'), g: +root.querySelector('#g').value, b: U.v(root, 'b') }
        : { k: U.v(root, 'k'), m: U.v(root, 'm'), b: U.v(root, 'b') });
      function energy() {
        const a = prm();
        if (mode === 'b') return { ek: 0.5 * a.m * a.L * a.L * p * p, ep: a.m * a.g * a.L * (1 - Math.cos(q)) };
        return { ek: 0.5 * a.m * p * p, ep: 0.5 * a.k * q * q };
      }
      function energyRef() { const e = energy(); E0 = Math.max(1e-6, e.ek + e.ep); }
      function reset() {
        t = 0; hist = []; histT = 0; lastUp = null; tMeas = null;
        q = mode === 'b' ? U.v(root, 'a0') * Math.PI / 180 : U.v(root, 'a0');
        p = 0; energyRef();
      }
      const acc = (qq, pp) => {
        const a = prm();
        return mode === 'b' ? -(a.g / a.L) * Math.sin(qq) - a.b * pp : -(a.k / a.m) * qq - (a.b / a.m) * pp;
      };
      function step(h) {
        const k1q = p, k1p = acc(q, p);
        const k2q = p + 0.5 * h * k1p, k2p = acc(q + 0.5 * h * k1q, p + 0.5 * h * k1p);
        const k3q = p + 0.5 * h * k2p, k3p = acc(q + 0.5 * h * k2q, p + 0.5 * h * k2p);
        const k4q = p + h * k3p, k4p = acc(q + h * k3q, p + h * k3p);
        const qn = q + (h / 6) * (k1q + 2 * k2q + 2 * k3q + k4q);
        const pn = p + (h / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
        if (q < 0 && qn >= 0) { const tc = t + h * (-q / (qn - q)); if (lastUp !== null) tMeas = tc - lastUp; lastUp = tc; }
        q = qn; p = pn; t += h;
      }

      /* seret beban */
      S.drag({
        hover: true,
        pick: (ray) => (ray.intersectObject(mode === 'b' ? bob : mass, false).length ? 1 : 0),
        start: () => { dragging = true; },
        move: (ray) => {
          const pt = S.rayPlane(ray, new T.Vector3(0, 0, 1), 0);
          if (!pt) return;
          if (mode === 'b') q = U.clamp(Math.atan2(pt.x, PY + 0.25 - pt.y), -1.45, 1.45);
          else q = U.clamp((PY + 0.25 - SPRING_LEN - 0.45 - pt.y) * -1 / SPX, -0.55, 0.55);
          p = 0; lastUp = null; tMeas = null; energyRef();
        },
        end: () => { dragging = false; }
      });

      function setMode(m) {
        mode = m;
        root.querySelector('#m-b').setAttribute('aria-pressed', String(m === 'b'));
        root.querySelector('#m-s').setAttribute('aria-pressed', String(m === 's'));
        pend.visible = eqLine.visible = m === 'b';
        springG.visible = m === 's';
        controls(); reset();
      }
      root.querySelector('#m-b').addEventListener('click', () => setMode('b'));
      root.querySelector('#m-s').addEventListener('click', () => setMode('s'));
      root.querySelector('#pp').addEventListener('click', (e) => { paused = !paused; e.target.textContent = paused ? 'Lanjut' : 'Jeda'; });
      root.querySelector('#rs').addEventListener('click', reset);
      root.__sim = { setMode, get q() { return q; }, get tMeas() { return tMeas; } };
      setMode('b');

      const ro = root.querySelector('#ro');
      let roKey = '';
      function readouts() {
        const a = prm();
        const Tth = mode === 'b' ? 2 * Math.PI * Math.sqrt(a.L / a.g) : 2 * Math.PI * Math.sqrt(a.m / a.k);
        const e = energy();
        const key = U.fmt(Tth, 3) + (tMeas ? U.fmt(tMeas, 3) : 'w') + U.fmt(e.ek + e.ep, 2);
        if (key === roKey) return;
        roKey = key;
        ro.innerHTML =
          `<div><dt>T teori, sudut kecil</dt><dd>${U.fmt(Tth, 3)}<small>s</small></dd></div>` +
          `<div><dt>T terukur</dt><dd>${tMeas ? U.fmt(tMeas, 3) + '<small>s</small>' : '<span style="font-size:1rem;font-weight:600;color:var(--ink-2)">menunggu</span>'}</dd></div>` +
          `<div><dt>Frekuensi f</dt><dd>${U.fmt(1 / Tth, 3)}<small>Hz</small></dd></div>` +
          `<div><dt>Energi total</dt><dd>${U.fmt(e.ek + e.ep, 3)}<small>J</small></dd></div>`;
      }

      function drawGraph() {
        const ctx = gr.ctx, W = gr.W, H = gr.H;
        ctx.clearRect(0, 0, W, H);
        const L = 52, R = 12, Tp = 12, Bm = 30, pw = W - L - R, ph = H - Tp - Bm;
        const amp = mode === 'b' ? (U.v(root, 'a0') * Math.PI) / 180 : U.v(root, 'a0');
        ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.strokeStyle = U.C.rule; ctx.lineWidth = 1;
        [0, 0.5, 1].forEach((f) => { const y = Tp + ph * f + 0.5; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke(); });
        ctx.fillStyle = U.C.ink2; ctx.textAlign = 'right';
        ctx.fillText(mode === 'b' ? '+' + U.fmt(U.v(root, 'a0'), 0) + '°' : '+' + U.fmt(amp, 2) + ' m', L - 8, Tp + 4);
        ctx.fillText('0', L - 8, Tp + ph / 2 + 4);
        ctx.fillText(mode === 'b' ? '−' + U.fmt(U.v(root, 'a0'), 0) + '°' : '−' + U.fmt(amp, 2) + ' m', L - 8, Tp + ph + 4);
        ctx.textAlign = 'center'; ctx.fillStyle = U.C.ink;
        ctx.fillText('waktu (jendela ' + WIN + ' s)', L + pw / 2, H - 6);
        ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
        const t0 = t - WIN;
        let first = true;
        hist.forEach((h2) => {
          if (h2[0] < t0) return;
          const x = L + ((h2[0] - t0) / WIN) * pw, y = Tp + ph / 2 - (h2[1] / amp) * (ph / 2 - 3);
          if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
        });
        ctx.stroke();
        if (hist.length) {
          const l = hist[hist.length - 1], x = L + ((l[0] - t0) / WIN) * pw, y = Tp + ph / 2 - (l[1] / amp) * (ph / 2 - 3);
          ctx.fillStyle = U.hue(); ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(Math.min(x, L + pw), y, 6, 0, 6.2832); ctx.fill(); ctx.stroke();
        }
      }

      const up = new T.Vector3(0, 1, 0), dirv = new T.Vector3();
      S.tick((dt) => {
        if (!paused && !dragging) {
          const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
          for (let i = 0; i < n; i++) step(h);
        }
        histT += dt;
        if (histT >= 0.02 && !paused) { histT = 0; hist.push([t, q]); if (hist.length > WIN / 0.02 + 20) hist.shift(); }
        const a = prm();
        if (mode === 'b') {
          const Ls = a.L * PS, br = 0.26 + 0.12 * Math.cbrt(a.m);
          const bx = Math.sin(q) * Ls, by = PY + 0.25 - Math.cos(q) * Ls;
          bob.scale.setScalar(br); bob.position.set(bx, by, 0);
          dirv.set(bx, by - (PY + 0.25), 0);
          const len = dirv.length() - br * 0.2;
          string.scale.set(1, Math.max(0.01, len), 1);
          string.position.set(bx / 2, PY + 0.25 + (by - PY - 0.25) / 2, 0);
          string.quaternion.setFromUnitVectors(up, dirv.normalize());
        } else {
          const len = SPRING_LEN + q * SPX;
          const key = len.toFixed(3);
          if (key !== sKey) { sKey = key; K.setGeo(spring, helix(len)); }
          springG.position.set(0, PY + 0.25, 0);
          const w = 0.7 + 0.12 * a.m;
          mass.scale.set(w, 1, w); mass.position.y = -len - 0.45;
          eqMark.position.set(0, -SPRING_LEN - 0.45, 0); eqLab.position.set(1.9, -SPRING_LEN - 0.45, 0);
        }
        const e = energy(), hh = (v) => Math.max(0.02, U.clamp(v / E0, 0, 1.05) * 3.6);
        [e.ek, e.ep, e.ek + e.ep].forEach((v, i) => { bars[i].scale.y = hh(v); bars[i].position.y = hh(v) / 2 + 0.12; });
        readouts(); drawGraph();
      });
      return () => { S.dispose(); gr.destroy(); };
    }
  });
})();
