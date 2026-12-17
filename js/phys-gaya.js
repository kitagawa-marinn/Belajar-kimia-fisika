/* Simulasi Bidang Miring dan Gaya, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;
  const G = 9.81, LS = 6;       /* panjang bidang (m) */
  const HYP = 8;                /* panjang bidang di adegan (satuan) */
  const COLS = { W: 0xd92d3f, N: 0x35a05a, Wp: 0xea6417, F: 0x3558c4, f: 0xb98200 };

  KF.register('gaya', {
    title: 'Bidang miring',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Bidang miring dan gaya</h1>
          <p>Pelajari hukum Newton dan gesekan. Atur sudut, massa, koefisien gesek, dan gaya dorong, lalu lepaskan balok. Apakah ia diam, naik, atau meluncur turun?</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow" id="ro"></dl>
            <p class="note" id="status" style="min-height:1.4em"></p>
          </div>
          <aside class="panel">
            <section>
              <h2>Pengaturan</h2>
              ${U.slider('m', 'Massa balok', 0.5, 20, 0.5, 5, 'kg')}
              ${U.slider('th', 'Sudut bidang', 0, 70, 1, 30, '°', 0)}
              ${U.slider('us', 'μs, gesekan statis', 0, 1, 0.05, 0.5, '', 2)}
              ${U.slider('uk', 'μk, gesekan kinetis', 0, 1, 0.05, 0.3, '', 2)}
              ${U.slider('F', 'Gaya dorong, positif ke atas', -60, 60, 1, 0, 'N', 0)}
              <div class="row"><button class="btn" id="go">Lepaskan</button><button class="btn line" id="rs">Kembalikan</button></div>
            </section>
            <section>
              <h2>Arti panah</h2>
              <p class="legend" style="flex-direction:column;gap:6px">
                <span><i style="--c:#d92d3f"></i>W, berat balok (mg)</span>
                <span><i style="--c:#35a05a"></i>N, gaya normal</span>
                <span><i style="--c:#ea6417"></i>W∥, komponen berat sejajar bidang</span>
                <span><i style="--c:#3558c4"></i>F, gaya dorong</span>
                <span><i style="--c:#b98200"></i>f, gaya gesek</span>
              </p>
            </section>
            <section>
              <h2>Rumus</h2>
              <p class="math" style="font-size:1.05rem;color:var(--ink)">W∥ = mg sin θ<br>W⊥ = N = mg cos θ<br>fs ≤ μs · N, fk = μk · N</p>
              <p>Balok baru bergerak jika gaya total sejajar bidang melebihi μs · N.</p>
            </section>
          </aside>
        </div>
        <div class="next-read"><p>Bingung memilah komponen gaya?</p><a class="btn line sm" href="#/materi/newton">Baca materi hukum Newton</a></div>
      </div>`;

      const S = K.stage(root.querySelector('#stage'), {
        pos: [3.8, 5.6, 14.5], target: [3.6, 2.4, 0], minD: 6, maxD: 32, shadow: 11, floorY: 0,
        label: 'Bidang miring 3D dengan balok dan panah gaya. Seret untuk memutar.'
      });
      const scene = S.scene;
      S.key.position.set(8, 11, 9); S.key.target.position.set(3.5, 0, 0);

      const slab = new T.Mesh(new T.BoxGeometry(13, 0.16, 4), K.mat(0x77837d, { roughness: 0.6 }));
      slab.position.set(3.2, -0.08, 0); slab.receiveShadow = true; scene.add(slab);
      let wedge = null, thKey = -1;
      const wedgeMat = K.mat(0x8896a0, { roughness: 0.7 });
      const surfMat = K.mat(0x0e4a73, { roughness: 0.5 });
      const surface = new T.Mesh(new T.BoxGeometry(HYP, 0.05, 3), surfMat);
      surface.receiveShadow = true; scene.add(surface);
      const stopper = new T.Mesh(new T.BoxGeometry(0.2, 0.5, 3), K.mat(0x142030));
      stopper.castShadow = true; scene.add(stopper);
      const thLab = K.label('θ = 30°', { h: 0.38, px: 52, color: '#142030', bg: 'rgba(255,255,255,0.9)' });
      scene.add(thLab);

      const block = new T.Mesh(new T.BoxGeometry(1, 1, 1), K.mat(0xf2a81d, { roughness: 0.45 }));
      block.castShadow = true; scene.add(block);
      const arrows = {};
      const labels = {};
      [['W', 'W'], ['N', 'N'], ['Wp', 'W∥'], ['F', 'F'], ['f', 'f']].forEach(([k, txt]) => {
        arrows[k] = K.arrow(COLS[k], { r: 0.045 }); scene.add(arrows[k]);
        labels[k] = K.label(txt, { h: 0.36, px: 52, color: '#' + COLS[k].toString(16).padStart(6, '0'), bg: 'rgba(255,255,255,0.85)', pad: 8 });
        labels[k].userData.set(txt); scene.add(labels[k]);
      });

      function buildWedge(th) {
        if (wedge) { scene.remove(wedge); K.disposeObj(wedge); }
        const c = Math.cos(th), s = Math.sin(th), Lx = HYP * c, Ly = HYP * s;
        const shape = new T.Shape();
        shape.moveTo(0, 0); shape.lineTo(Lx, 0); shape.lineTo(Lx, Math.max(Ly, 0.001)); shape.lineTo(0, 0);
        const geo = new T.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: false });
        geo.translate(0, 0, -1.5);
        wedge = new T.Mesh(geo, wedgeMat);
        wedge.castShadow = wedge.receiveShadow = true;
        scene.add(wedge);
        surface.rotation.z = th;
        surface.position.set(HYP / 2 * c - s * 0.025, HYP / 2 * s + c * 0.025, 0);
        stopper.rotation.z = th;
        stopper.position.set(Lx - c * 0.1 - s * 0.25 + 0.0, Ly - s * 0.1 + c * 0.25, 0);
        thLab.position.set(Math.min(Lx * 0.82, Lx - 0.5), 0.5, 1.9);
        thLab.userData.set('θ = ' + Math.round(th * 180 / Math.PI) + '°');
      }

      let s = 3, v = 0, running = false, fr = 0, a = 0, status = '';
      U.bind(root, () => { if (!running) { s = 3; v = 0; } });
      root.querySelector('#go').addEventListener('click', () => { running = true; });
      root.querySelector('#rs').addEventListener('click', () => { running = false; s = 3; v = 0; });
      root.__sim = { go: () => { running = true; }, get s() { return s; }, get v() { return v; } };

      function physics(dt) {
        const m = U.v(root, 'm'), th = U.v(root, 'th') * Math.PI / 180, us = U.v(root, 'us'), uk = U.v(root, 'uk'), F = U.v(root, 'F');
        const W = m * G, Wp = W * Math.sin(th), N = W * Math.cos(th);
        const net = F - Wp;
        if (!running) {
          if (Math.abs(net) <= us * N) { a = 0; fr = -net; status = 'Diam: gesekan statis menahan balok.'; }
          else { const d = Math.sign(net); a = (net - d * uk * N) / m; fr = -d * uk * N; status = d > 0 ? 'Akan bergerak naik bidang.' : 'Akan meluncur turun.'; }
          return { m, th, W, Wp, N, F, us, uk };
        }
        if (Math.abs(v) < 1e-6) {
          if (Math.abs(net) <= us * N) { a = 0; v = 0; fr = -net; status = 'Diam: gesekan statis (fs = ' + U.fmt(Math.abs(fr), 1) + ' N, batas μs·N = ' + U.fmt(us * N, 1) + ' N).'; }
          else { const d = Math.sign(net); fr = -d * uk * N; a = (net + fr) / m; status = (d > 0 ? 'Bergerak naik' : 'Meluncur turun') + ', gesekan kinetis fk = μk·N.'; }
        } else {
          const d = Math.sign(v); fr = -d * uk * N; a = (net + fr) / m;
          status = (d > 0 ? 'Bergerak naik' : 'Meluncur turun') + ', gesekan kinetis fk = μk·N.';
        }
        const vOld = v;
        v += a * dt;
        if (vOld !== 0 && vOld * v < 0) v = 0;
        s += v * dt;
        if (s <= 0) { s = 0; if (v < 0) v = 0; }
        if (s >= LS) { s = LS; if (v > 0) v = 0; }
        if ((s <= 0 && net < 0) || (s >= LS && net > 0)) { v = 0; a = 0; status = 'Balok berhenti di ujung bidang.'; }
        return { m, th, W, Wp, N, F, us, uk };
      }

      const ro = root.querySelector('#ro'), stEl = root.querySelector('#status');
      let roKey = '', stKey = '';
      S.tick((dt) => {
        const P = physics(dt);
        const k = Math.round(P.th * 1000);
        if (k !== thKey) { thKey = k; buildWedge(P.th); }
        const c = Math.cos(P.th), sn = Math.sin(P.th);
        const u = new T.Vector3(c, sn, 0), n = new T.Vector3(-sn, c, 0);
        const bs = 0.8 + 0.12 * Math.cbrt(P.m);
        block.scale.set(bs * 1.15, bs * 0.8, bs * 1.1);
        block.rotation.z = P.th;
        const base = u.clone().multiplyScalar((s / LS) * (HYP - 1.2) + 0.7);
        const ctr = base.clone().add(n.clone().multiplyScalar(0.05 + bs * 0.4));
        block.position.copy(ctr);
        /* panah gaya */
        const sc = 2.7 / Math.max(P.W, Math.abs(P.F), 25);
        const put = (key, dir, mag, off) => {
          const ar = arrows[key], lb = labels[key];
          const L = mag * sc;
          ar.userData.set(ctr.x, ctr.y, 0, dir.x * L, dir.y * L, 0);
          lb.visible = ar.visible;
          if (ar.visible) lb.position.set(ctr.x + dir.x * (L + 0.45) + off[0], ctr.y + dir.y * (L + 0.45) + off[1], 0.2);
        };
        put('W', new T.Vector3(0, -1, 0), P.W, [0.1, 0]);
        put('N', n, P.N, [0, 0]);
        put('Wp', u.clone().negate(), P.Wp, [0, 0]);
        put('F', u.clone().multiplyScalar(Math.sign(P.F) || 1), Math.abs(P.F), [0, 0]);
        put('f', u.clone().multiplyScalar(Math.sign(fr) || 1), Math.abs(fr), [0, 0.0]);
        /* angka */
        const rk = [P.W, P.Wp, P.N, Math.abs(fr), a, v].map((x) => U.fmt(x, 1)).join('|');
        if (rk !== roKey) {
          roKey = rk;
          ro.innerHTML =
            `<div><dt>Berat W = mg</dt><dd>${U.fmt(P.W, 1)}<small>N</small></dd></div>` +
            `<div><dt>W∥ = mg sin θ</dt><dd>${U.fmt(P.Wp, 1)}<small>N</small></dd></div>` +
            `<div><dt>N = mg cos θ</dt><dd>${U.fmt(P.N, 1)}<small>N</small></dd></div>` +
            `<div><dt>Gesekan f</dt><dd>${U.fmt(Math.abs(fr), 1)}<small>N</small></dd></div>` +
            `<div><dt>Percepatan a</dt><dd>${U.fmt(a, 2)}<small>m/s²</small></dd></div>` +
            `<div><dt>Kecepatan v</dt><dd>${U.fmt(v, 2)}<small>m/s</small></dd></div>`;
        }
        const st = (running ? 'Status: ' : 'Pratinjau: ') + status + (running ? '' : ' Positif berarti naik bidang.');
        if (st !== stKey) { stKey = st; stEl.textContent = st; }
      });
      return () => S.dispose();
    }
  });
})();
