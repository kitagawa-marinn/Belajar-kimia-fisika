/* Simulasi Rangkaian Listrik dan Hukum Ohm, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;
  const XB = -4.4, WY = 0.55;
  const BAND = ['#111111', '#7b4a26', '#d92d3f', '#ea6417', '#f2c91d', '#35a05a', '#3558c4', '#6a43b8', '#8b97a1', '#f7f7f7'];

  function bandsFor(R) {
    const m = R < 10 ? -1 : R < 100 ? 0 : 1;
    const dd = Math.round(R / Math.pow(10, m));
    const d1 = Math.floor(dd / 10) % 10, d2 = dd % 10;
    return [BAND[d1], BAND[d2], m === -1 ? '#c9a227' : BAND[m]];
  }

  KF.register('listrik', {
    title: 'Rangkaian listrik',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Rangkaian listrik dan hukum Ohm</h1>
          <p>Ubah tegangan baterai dan hambatan, lalu bandingkan susunan seri dan paralel. Bola kuning dan ungu menunjukkan arah arus konvensional dari kutub positif. Makin cepat gerakannya, makin besar arusnya.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow" id="ro"></dl>
            <h2 style="margin:24px 0 10px">Grafik V terhadap I untuk R₁</h2>
            <div id="gr"></div>
          </div>
          <aside class="panel">
            <section>
              <h2>Susunan</h2>
              <div class="seg" role="group" aria-label="Susunan rangkaian">
                <button id="m-s" aria-pressed="true">Seri</button>
                <button id="m-p" aria-pressed="false">Paralel</button>
              </div>
              ${U.slider('V', 'Tegangan baterai', 1, 24, 0.5, 12, 'V')}
              ${U.slider('R1', 'Hambatan R₁', 1, 200, 1, 40, 'Ω', 0)}
              ${U.slider('R2', 'Hambatan R₂', 1, 200, 1, 60, 'Ω', 0)}
            </section>
            <section><h2>Hukum yang berlaku</h2><p id="law"></p></section>
          </aside>
        </div>
        <div class="next-read"><p>Mau memahami V = I · R lebih dalam?</p><a class="btn line sm" href="#/materi/listrik-dinamis">Baca materi listrik dinamis</a></div>
      </div>`;

      const gr = U.canvas(root.querySelector('#gr'), 0.5);
      let mode = 's';

      const S = K.stage(root.querySelector('#stage'), {
        pos: [3.5, 9.6, 10.8], target: [0, 0.3, 0.2], minD: 6, maxD: 28, shadow: 9, floorY: 0, maxPolar: Math.PI / 2 - 0.05,
        label: 'Rangkaian listrik 3D di atas papan. Seret untuk memutar.'
      });
      const scene = S.scene;
      S.key.position.set(5, 11, 6);

      const board = new T.Mesh(new T.BoxGeometry(12.4, 0.3, 7.6), K.mat(0x77837d, { roughness: 0.6 }));
      board.position.y = 0.15; board.receiveShadow = true; board.castShadow = true; scene.add(board);
      const gridH = new T.GridHelper(12, 12, 0xc4ccc8, 0xdfe4e1); gridH.position.y = 0.302; gridH.scale.z = 0.62; scene.add(gridH);

      /* baterai */
      const batt = new T.Group();
      const bBody = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 1.8, 32), K.mat(0x142030, { roughness: 0.4 }));
      const bSleeve = new T.Mesh(new T.CylinderGeometry(0.565, 0.565, 0.9, 32), K.mat(0x3558c4, { roughness: 0.4 }));
      bSleeve.position.y = -0.3;
      const bCap = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.18, 20), K.metal(0xc8d0d6));
      bCap.position.y = 1.0;
      batt.add(bBody, bSleeve, bCap);
      batt.rotation.x = -Math.PI / 2;   /* sumbu silinder searah z; kutub + di sisi z negatif */
      batt.position.set(XB, WY, 0);
      batt.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      scene.add(batt);
      const plus = K.label('+', { h: 0.5, px: 70, color: '#d92d3f', pad: 4 }); plus.position.set(XB + 0.9, WY + 0.5, -1.2);
      const minus = K.label('−', { h: 0.5, px: 70, color: '#142030', pad: 4 }); minus.position.set(XB + 0.9, WY + 0.5, 1.2);
      const vLab = K.label('12 V', { h: 0.45, px: 56, color: '#142030', bg: 'rgba(255,255,255,0.9)' }); vLab.position.set(XB, WY + 1.2, 0);
      scene.add(plus, minus, vLab);

      /* resistor */
      const resMats = [];
      function makeResistor(label) {
        const g = new T.Group();
        const bodyMat = K.mat(0xe4cd9e, { roughness: 0.55, emissive: 0x000000 });
        const body = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 1.3, 28), bodyMat);
        body.rotation.z = Math.PI / 2;
        const e1 = new T.Mesh(new T.SphereGeometry(0.34, 20, 14), bodyMat); e1.scale.set(0.6, 1, 1); e1.position.x = -0.65;
        const e2 = e1.clone(); e2.position.x = 0.65;
        const bands = [-0.42, -0.2, 0.02].map((x) => {
          const b = new T.Mesh(new T.CylinderGeometry(0.352, 0.352, 0.1, 28), K.mat(0x111111, { roughness: 0.5 }));
          b.rotation.z = Math.PI / 2; b.position.x = x; return b;
        });
        const tol = new T.Mesh(new T.CylinderGeometry(0.352, 0.352, 0.09, 28), K.mat(0xc9a227, { roughness: 0.4 }));
        tol.rotation.z = Math.PI / 2; tol.position.x = 0.45;
        g.add(body, e1, e2, tol, ...bands);
        g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        const lb = K.label(label, { h: 0.42, px: 56, color: '#142030', bg: 'rgba(255,255,255,0.92)' });
        lb.position.y = 0.95;
        g.add(lb);
        g.userData = { bands, bodyMat, lb };
        g.position.y = WY;
        scene.add(g);
        return g;
      }
      const r1 = makeResistor('R1'), r2 = makeResistor('R2');

      /* kawat dan jalur elektron */
      const wires = new T.Group(); scene.add(wires);
      const wireMat = K.metal(0xb87333, { roughness: 0.35 });
      const NE = 160;
      const eGeo = new T.SphereGeometry(0.1, 12, 8);
      const e1m = K.instances(eGeo, K.mat(0xf2a81d, { roughness: 0.3, emissive: 0x7a5200 }), NE);
      const e2m = K.instances(eGeo, K.mat(0x8a5cd6, { roughness: 0.3, emissive: 0x3a1a78 }), NE);
      scene.add(e1m, e2m);
      let loops = [];
      const P = (x, z) => new T.Vector3(x, WY, z);

      function wireSeg(a, b) {
        const d = b.clone().sub(a), L = d.length();
        const m = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, L, 10), wireMat);
        m.position.copy(a).add(b).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; wires.add(m);
        const j = new T.Mesh(new T.SphereGeometry(0.065, 10, 8), wireMat); j.position.copy(b); wires.add(j);
      }
      function wirePoly(pts) { for (let i = 0; i < pts.length - 1; i++) wireSeg(pts[i], pts[i + 1]); }
      function buildCircuit() {
        while (wires.children.length) { const c = wires.children[0]; wires.remove(c); K.disposeObj(c); }
        if (mode === 's') {
          const x1 = 4.6;
          wirePoly([P(XB, -1.1), P(XB, -2.6), P(x1, -2.6), P(x1, 2.6), P(XB, 2.6), P(XB, 1.1)]);
          r1.position.set(0.2, WY, -2.6); r1.rotation.y = 0;
          r2.position.set(0.2, WY, 2.6); r2.rotation.y = 0;
          loops = [{ pts: [[XB, -1.1], [XB, -2.6], [x1, -2.6], [x1, 2.6], [XB, 2.6], [XB, 1.1]], m: e1m }];
        } else {
          const xa = -0.6, xb = 3.2;
          wirePoly([P(XB, -1.1), P(XB, -2.6), P(xb, -2.6), P(xb, 2.6), P(XB, 2.6), P(XB, 1.1)]);
          wirePoly([P(xa, -2.6), P(xa, 2.6)]);
          r1.position.set(xa, WY, 0); r1.rotation.y = Math.PI / 2;
          r2.position.set(xb, WY, 0); r2.rotation.y = Math.PI / 2;
          loops = [
            { pts: [[XB, -1.1], [XB, -2.6], [xa, -2.6], [xa, 2.6], [XB, 2.6], [XB, 1.1]], m: e1m },
            { pts: [[XB, -1.1], [XB, -2.6], [xb, -2.6], [xb, 2.6], [XB, 2.6], [XB, 1.1]], m: e2m }
          ];
        }
        loops.forEach((l) => {
          l.seg = []; l.tot = 0;
          for (let i = 0; i < l.pts.length; i++) { const a = l.pts[i], b = l.pts[(i + 1) % l.pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); l.seg.push(len); l.tot += len; }
          l.d = 0;
        });
        e1m.visible = true; e2m.visible = mode === 'p';
        for (let i = 0; i < NE; i++) { K.setInst(e1m, i, 0, -99, 0, 0.0001); K.setInst(e2m, i, 0, -99, 0, 0.0001); }
      }
      function along(l, d) {
        d = ((d % l.tot) + l.tot) % l.tot;
        for (let i = 0; i < l.pts.length; i++) {
          if (d <= l.seg[i]) { const a = l.pts[i], b = l.pts[(i + 1) % l.pts.length], f = d / (l.seg[i] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
          d -= l.seg[i];
        }
        return l.pts[0];
      }

      function calc() {
        const V = U.v(root, 'V'), R1 = U.v(root, 'R1'), R2 = U.v(root, 'R2');
        if (mode === 's') { const Rt = R1 + R2, I = V / Rt; return { V, R1, R2, Rt, I, I1: I, I2: I, V1: I * R1, V2: I * R2 }; }
        const Rt = (R1 * R2) / (R1 + R2), I1 = V / R1, I2 = V / R2;
        return { V, R1, R2, Rt, I: I1 + I2, I1, I2, V1: V, V2: V };
      }

      function setMode(m) {
        mode = m;
        root.querySelector('#m-s').setAttribute('aria-pressed', String(m === 's'));
        root.querySelector('#m-p').setAttribute('aria-pressed', String(m === 'p'));
        buildCircuit(); roKey = ''; bKey = '';
      }
      U.bind(root);
      root.querySelector('#m-s').addEventListener('click', () => setMode('s'));
      root.querySelector('#m-p').addEventListener('click', () => setMode('p'));
      root.__sim = { setMode };

      const ro = root.querySelector('#ro'), law = root.querySelector('#law');
      let roKey = '', bKey = '';

      function drawGraph(r) {
        const gx = gr.ctx, gw = gr.W, gh = gr.H, L = 46, B = 34, Tp = 12, Rr = 14;
        gx.clearRect(0, 0, gw, gh);
        const Imax = 24 / r.R1, X = (i) => L + (i / Imax) * (gw - L - Rr), Y = (v) => Tp + (1 - v / 24) * (gh - Tp - B);
        gx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
        gx.strokeStyle = U.C.rule; gx.fillStyle = U.C.ink2; gx.lineWidth = 1; gx.textAlign = 'right';
        for (let v = 0; v <= 24; v += 6) { gx.beginPath(); gx.moveTo(L, Y(v) + 0.5); gx.lineTo(gw - Rr, Y(v) + 0.5); gx.stroke(); gx.fillText(v, L - 8, Y(v) + 4); }
        gx.textAlign = 'center'; gx.fillStyle = U.C.ink;
        gx.fillText('I (A), batas kiri nol dan kanan ' + U.fmt(Imax, 2), gw / 2, gh - 7);
        gx.save(); gx.translate(11, Tp + (gh - Tp - B) / 2); gx.rotate(-Math.PI / 2); gx.fillText('V (volt)', 0, 0); gx.restore();
        gx.strokeStyle = U.C.ink; gx.lineWidth = 2.5; gx.beginPath(); gx.moveTo(X(0), Y(0)); gx.lineTo(X(Imax), Y(24)); gx.stroke();
        gx.fillStyle = U.hue(); gx.strokeStyle = U.C.ink; gx.lineWidth = 2.5; gx.beginPath(); gx.arc(X(r.I1), Y(r.V1), 7, 0, 6.2832); gx.fill(); gx.stroke();
        gx.fillStyle = U.C.ink2; gx.textAlign = 'left'; gx.fillText('kemiringan = R₁ = ' + r.R1 + ' Ω', L + 10, Tp + 16);
      }

      buildCircuit();
      S.tick((dt) => {
        const r = calc();
        /* resistor: pita warna, label, dan pijar sesuai daya */
        const p1 = r.V1 * r.I1, p2 = r.V2 * r.I2, pmax = Math.max(p1, p2, 0.001);
        const bk = r.R1 + '|' + r.R2 + '|' + r.V;
        if (bk !== bKey) {
          bKey = bk;
          [[r1, r.R1], [r2, r.R2]].forEach(([g, R], i) => {
            const bc = bandsFor(R);
            g.userData.bands.forEach((b, j) => b.material.color.set(bc[j]));
            g.userData.lb.userData.set('R' + (i + 1) + ' = ' + R + ' Ω');
          });
          vLab.userData.set(U.fmt(r.V, 1) + ' V');
        }
        const glow = (f, on) => (on ? 0.04 + f * 0.5 : 0);
        r1.userData.bodyMat.emissive.setRGB(glow(p1 / pmax, p1 > 0), glow(p1 / pmax, p1 > 0) * 0.3, 0);
        r2.userData.bodyMat.emissive.setRGB(glow(p2 / pmax, p2 > 0), glow(p2 / pmax, p2 > 0) * 0.3, 0);
        /* elektron */
        loops.forEach((l, i) => {
          const I = mode === 's' ? r.I : (i ? r.I2 : r.I1);
          l.d += dt * U.clamp(0.4 + 2.2 * Math.sqrt(I), 0.4, 7);
          const gap = 0.62, cnt = Math.min(NE, Math.floor(l.tot / gap));
          for (let k = 0; k < NE; k++) {
            if (k >= cnt) { K.setInst(l.m, k, 0, -99, 0, 0.0001); continue; }
            const q = along(l, l.d + k * gap);
            const inBatt = Math.abs(q[0] - XB) < 0.7 && Math.abs(q[1]) < 1.15;
            K.setInst(l.m, k, q[0], WY + 0.11, q[1], inBatt ? 0.0001 : 1);
          }
          l.m.instanceMatrix.needsUpdate = true;
        });
        /* angka */
        const key = [r.Rt, r.I, r.V1, r.V2, r.I1, r.I2].map((x) => U.fmt(x, 3)).join('|') + mode;
        if (key !== roKey) {
          roKey = key;
          ro.innerHTML =
            `<div><dt>R total</dt><dd>${U.fmt(r.Rt, 1)}<small>Ω</small></dd></div>` +
            `<div><dt>Arus total I</dt><dd>${U.fmt(r.I * 1000, 0)}<small>mA</small></dd></div>` +
            `<div><dt>R₁: V dan I</dt><dd style="font-size:1.15rem">${U.fmt(r.V1, 1)} V, ${U.fmt(r.I1 * 1000, 0)} mA</dd></div>` +
            `<div><dt>R₂: V dan I</dt><dd style="font-size:1.15rem">${U.fmt(r.V2, 1)} V, ${U.fmt(r.I2 * 1000, 0)} mA</dd></div>` +
            `<div><dt>Daya total</dt><dd>${U.fmt(r.V * r.I, 2)}<small>W</small></dd></div>`;
          law.innerHTML = mode === 's'
            ? `Seri: arus sama di semua komponen dan R = R₁ + R₂. Tegangan terbagi: ${U.fmt(r.V1, 1)} V + ${U.fmt(r.V2, 1)} V = ${U.fmt(r.V, 1)} V. Hukum Ohm: V = I · R.`
            : `Paralel: tegangan sama di tiap cabang dan 1/R = 1/R₁ + 1/R₂. Arus terbagi: ${U.fmt(r.I1 * 1000, 0)} mA + ${U.fmt(r.I2 * 1000, 0)} mA = ${U.fmt(r.I * 1000, 0)} mA. R total lebih kecil daripada hambatan terkecil.`;
        }
        drawGraph(r);
      });
      return () => { S.dispose(); gr.destroy(); };
    }
  });
})();
