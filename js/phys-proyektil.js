/* Simulasi Gerak Parabola, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;

  /* pemecah lintasan: tanpa hambatan (analitik) atau dengan hambatan kuadratik (RK midpoint) */
  function simulate(v0, ang, h0, g, k) {
    const a = ang * Math.PI / 180, vx0 = v0 * Math.cos(a), vy0 = v0 * Math.sin(a);
    const pts = [];
    let dt, Tt;
    if (k <= 0) {
      Tt = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
      const N = 300; dt = Tt / N;
      for (let i = 0; i <= N; i++) { const t = i * dt; pts.push({ t, x: vx0 * t, y: Math.max(0, h0 + vy0 * t - 0.5 * g * t * t), vx: vx0, vy: vy0 - g * t }); }
    } else {
      dt = 0.005;
      let x = 0, y = h0, vx = vx0, vy = vy0, t = 0;
      pts.push({ t, x, y, vx, vy });
      for (let guard = 0; guard < 300000; guard++) {
        const sp = Math.hypot(vx, vy);
        const ax = -k * sp * vx, ay = -g - k * sp * vy;
        const vxm = vx + ax * dt / 2, vym = vy + ay * dt / 2, spm = Math.hypot(vxm, vym);
        const axm = -k * spm * vxm, aym = -g - k * spm * vym;
        const nx = x + vxm * dt, ny = y + vym * dt;
        vx += axm * dt; vy += aym * dt;
        if (ny < 0) {
          const f = y / (y - ny || 1);
          x = x + (nx - x) * f; y = 0; t += dt * f;
          pts.push({ t, x, y, vx, vy });
          break;
        }
        x = nx; y = ny; t += dt;
        pts.push({ t, x, y, vx, vy });
      }
      Tt = t;
    }
    let H = h0;
    pts.forEach((p) => { if (p.y > H) H = p.y; });
    const last = pts[pts.length - 1];
    return { pts, dt, T: Tt, R: last.x, H, vend: Math.hypot(last.vx, last.vy) };
  }
  function at(r, t) {
    const i = Math.min(r.pts.length - 1, Math.floor(t / r.dt));
    const a = r.pts[i], b = r.pts[Math.min(r.pts.length - 1, i + 1)];
    const f = b.t > a.t ? U.clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
    return { x: U.lerp(a.x, b.x, f), y: U.lerp(a.y, b.y, f), vx: U.lerp(a.vx, b.vx, f), vy: U.lerp(a.vy, b.vy, f) };
  }

  const KD = 0.012; /* koefisien hambatan per massa (1/m) */
  const SHOT_COLS = [0xd92d3f, 0x3558c4, 0x35a05a, 0xea6417, 0x6a43b8, 0x12968f];

  KF.register('proyektil', {
    title: 'Gerak parabola',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Gerak parabola</h1>
          <p>Tembakkan bola dengan kecepatan dan sudut tertentu. Bandingkan beberapa tembakan, ganti gravitasi planet, dan nyalakan hambatan udara untuk melihat lintasan yang tidak lagi simetris. Barel meriam bisa diseret untuk mengubah sudut.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow">
              <div><dt>Waktu terbang</dt><dd id="r-T">–</dd></div>
              <div><dt>Jarak mendatar</dt><dd id="r-R">–</dd></div>
              <div><dt>Tinggi maksimum</dt><dd id="r-H">–</dd></div>
              <div><dt>Kecepatan mendarat</dt><dd id="r-v">–</dd></div>
            </dl>
            <p class="note" id="cmp" style="min-height:1.4em"></p>
          </div>
          <aside class="panel">
            <section>
              <h2>Tembakan</h2>
              ${U.slider('v0', 'Kecepatan awal', 5, 60, 1, 25, 'm/s', 0)}
              ${U.slider('ang', 'Sudut elevasi', 0, 90, 1, 45, '°', 0)}
              ${U.slider('h0', 'Tinggi awal', 0, 50, 1, 0, 'm', 0)}
              ${K.planetSelect('g', 9.81)}
              <div class="row">
                <button class="btn" id="fire">Tembak</button>
                <button class="btn line" id="clear">Hapus jejak</button>
              </div>
            </section>
            <section>
              <h2>Tampilan</h2>
              <label class="check"><input type="checkbox" id="drag"> Hambatan udara</label>
              <label class="check"><input type="checkbox" id="vec" checked> Panah kecepatan</label>
              ${U.select('spd', 'Kecepatan animasi', [[0.5, '0,5×'], [1, '1×'], [2, '2×'], [4, '4×']], 1)}
            </section>
            <section>
              <h2>Rumus tanpa hambatan udara</h2>
              <p class="math" style="font-size:1.05rem;color:var(--ink)">T = 2v₀ sin θ / g<br>H = (v₀ sin θ)² / 2g<br>R = v₀² sin 2θ / g</p>
              <p>Rumus berlaku jika bola mendarat di ketinggian awal. Untuk tinggi awal lebih dari nol, simulasi menghitung lintasan penuh.</p>
            </section>
          </aside>
        </div>
        <div class="next-read"><p>Mau menurunkan rumusnya sendiri?</p><a class="btn line sm" href="#/materi/kinematika">Baca materi kinematika</a></div>
      </div>`;

      const S = K.stage(root.querySelector('#stage'), {
        pos: [3, 4.4, 15.5], target: [6, 1.5, 0], minD: 6, maxD: 45, shadow: 13, floor: false, pan: true,
        label: 'Lapangan 3D untuk gerak parabola. Seret barel meriam untuk mengubah sudut.',
        tip: 'Seret barel meriam untuk mengubah sudut. Seret ruang kosong untuk memutar, gulir untuk zoom.'
      });
      const scene = S.scene;
      scene.fog = new T.Fog(0xe4e9e6, 28, 75);
      S.key.position.set(11, 12, 8); S.key.target.position.set(5.5, 0, 0);

      const ground = new T.Mesh(new T.PlaneGeometry(260, 260), K.mat(K.planetColor(9.81), { roughness: 1, envMapIntensity: 0.1 }));
      ground.rotation.x = -Math.PI / 2; ground.position.set(6, 0, 0); ground.receiveShadow = true;
      scene.add(ground);

      const par = () => ({ v0: U.v(root, 'v0'), ang: U.v(root, 'ang'), h0: U.v(root, 'h0'), g: +root.querySelector('#g').value, k: root.querySelector('#drag').checked ? KD : 0 });
      let pred = null, shot = null, trails = [], hist = { x: 10, y: 5 }, ext = { x: 10, y: 5 }, sc = 1;

      /* ----- objek tetap ----- */
      const marks = new T.Group(); scene.add(marks);
      const platMat = K.mat(0x7d8984, { roughness: 0.6 });
      const plat = new T.Mesh(new T.BoxGeometry(1, 1, 1), platMat);
      plat.castShadow = plat.receiveShadow = true; scene.add(plat);
      const cannon = new T.Group();
      const barrelPivot = new T.Group();
      const barrel = new T.Mesh(new T.CylinderGeometry(0.2, 0.26, 1.7, 24), K.metal(0x2b3a4a));
      barrel.rotation.z = -Math.PI / 2; barrel.position.x = 0.85; barrel.castShadow = true;
      const muzzle = new T.Mesh(new T.TorusGeometry(0.2, 0.05, 10, 24), K.metal(0x142030));
      muzzle.rotation.y = Math.PI / 2; muzzle.position.x = 1.7;
      barrelPivot.add(barrel, muzzle);
      const wheel = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.18, 28), K.mat(0xf2a81d, { roughness: 0.5 }));
      wheel.rotation.x = Math.PI / 2; wheel.position.z = 0.35; wheel.castShadow = true;
      const wheel2 = wheel.clone(); wheel2.position.z = -0.35;
      const axle = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.9, 12), K.metal(0x142030));
      axle.rotation.x = Math.PI / 2;
      cannon.add(barrelPivot, wheel, wheel2, axle);
      scene.add(cannon);
      const ball = new T.Mesh(new T.SphereGeometry(1, 28, 20), K.mat(0xd92d3f, { roughness: 0.35, envMapIntensity: 0.7 }));
      ball.castShadow = true; ball.visible = false; scene.add(ball);
      const landRing = new T.Mesh(new T.RingGeometry(0.6, 0.8, 40), new T.MeshBasicMaterial({ color: 0x142030, transparent: true, opacity: 0.7, side: T.DoubleSide }));
      landRing.rotation.x = -Math.PI / 2; landRing.position.y = 0.01; scene.add(landRing);
      const landLab = K.label('', { h: 0.42, px: 52, color: '#142030', bg: 'rgba(255,255,255,0.9)' });
      scene.add(landLab);
      const apexMark = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), new T.MeshBasicMaterial({ color: 0x142030 }));
      scene.add(apexMark);
      const arrX = K.arrow(0xf2a81d), arrY = K.arrow(0x35a05a), arrV = K.arrow(0x142030);
      scene.add(arrX, arrY, arrV);
      arrX.visible = arrY.visible = arrV.visible = false;
      let predLine = null, strobe = null;
      const trailMeshes = [];

      /* ----- bangun ulang saat skala berubah ----- */
      function buildMarks() {
        while (marks.children.length) { const c = marks.children[0]; marks.remove(c); K.disposeObj(c); }
        const step = U.niceStep(ext.x / 1, 6);
        for (let x = step; x <= ext.x * 1.15 + 1e-6; x += step) {
          const bar = new T.Mesh(new T.BoxGeometry(0.035, 0.004, 5), K.mat(0xffffff, { roughness: 1 }));
          bar.position.set(x * sc, 0.004, 0); bar.receiveShadow = true; marks.add(bar);
          const lb = K.label(U.fmt(x, step < 1 ? 1 : 0) + ' m', { h: 0.34, px: 48, color: '#4d5b69', pad: 6 });
          lb.position.set(x * sc, 0.35, 2.9); marks.add(lb);
        }
        const axisBar = new T.Mesh(new T.BoxGeometry(ext.x * 1.3 * sc + 3, 0.004, 0.05), K.mat(0xffffff, { roughness: 1 }));
        axisBar.position.set((ext.x * 1.3 * sc) / 2 - 1.5, 0.005, 0); marks.add(axisBar);
      }
      function sample(r, N) {
        const out = [];
        for (let i = 0; i <= N; i++) { const p = r.pts[Math.min(r.pts.length - 1, Math.round((i / N) * (r.pts.length - 1)))]; out.push(new T.Vector3(p.x * sc, p.y * sc, 0)); }
        return out;
      }
      function makeTrail(r, col) {
        const N = 160;
        const geo = K.tubeGeo(sample(r, N), 0.055, N, 8);
        const m = new T.Mesh(geo, K.mat(col, { roughness: 0.4 }));
        m.userData = { N, rad: 8, r };
        m.castShadow = true;
        scene.add(m);
        return m;
      }
      function reveal(m, f) {
        const { N, rad } = m.userData;
        m.geometry.setDrawRange(0, Math.max(0, Math.floor(f * N)) * rad * 6);
      }
      function rebuildAll() {
        const p = par();
        sc = 13 / Math.max(ext.x * 1.1, ext.y * 2.6, 8);
        const h = p.h0 * sc;
        buildMarks();
        /* menara */
        plat.visible = p.h0 > 0;
        plat.scale.set(1.6, Math.max(0.001, h), 1.8); plat.position.set(-0.8 - 0.01, h / 2, 0);
        cannon.position.set(0, h, 0);
        /* prediksi */
        if (predLine) { scene.remove(predLine); K.disposeObj(predLine); }
        predLine = K.line(sample(pred, 120), 0x4d5b69, { dash: 0.16, gap: 0.14 });
        scene.add(predLine);
        /* jejak */
        trailMeshes.forEach((m) => { scene.remove(m); K.disposeObj(m); });
        trailMeshes.length = 0;
        trails.concat(shot ? [shot] : []).forEach((tr) => { const m = makeTrail(tr.r, tr.col); reveal(m, tr === shot ? U.clamp(tr.t / tr.r.T, 0, 1) : 1); trailMeshes.push(m); tr.mesh = m; });
        /* penanda mendarat */
        landRing.position.x = pred.R * sc;
        landLab.position.set(pred.R * sc, 0.9, 0);
        landLab.userData.set('mendarat ' + U.fmt(pred.R, 1) + ' m');
        const apex = pred.pts.reduce((a, b) => (b.y > a.y ? b : a));
        apexMark.position.set(apex.x * sc, apex.y * sc, 0);
      }
      const gSel = root.querySelector('#g');

      function recompute(rebuild) {
        const p = par();
        pred = simulate(p.v0, p.ang, p.h0, p.g, p.k);
        const nod = p.k ? simulate(p.v0, p.ang, p.h0, p.g, 0) : pred;
        pred.nod = nod;
        root.querySelector('#r-T').innerHTML = U.fmt(pred.T, 2) + '<small>s</small>';
        root.querySelector('#r-R').innerHTML = U.fmt(pred.R, 1) + '<small>m</small>';
        root.querySelector('#r-H').innerHTML = U.fmt(pred.H, 1) + '<small>m</small>';
        root.querySelector('#r-v').innerHTML = U.fmt(pred.vend, 1) + '<small>m/s</small>';
        root.querySelector('#cmp').textContent = p.k ? `Tanpa hambatan udara: jarak ${U.fmt(nod.R, 1)} m, tinggi maksimum ${U.fmt(nod.H, 1)} m, waktu ${U.fmt(nod.T, 2)} s. Hambatan udara mengurangi ketiganya.` : '';
        ground.material.color.setHex(K.planetColor(p.g));
        /* skala adegan: dibulatkan agar tidak melompat-lompat */
        const needX = Math.max(hist.x, pred.R, nod.R), needY = Math.max(hist.y, pred.H, nod.H);
        const step = U.niceStep(needX, 5);
        ext = { x: Math.ceil(needX / step) * step, y: Math.max(5, needY) };
        rebuildAll();
      }
      U.bind(root, () => recompute());
      ['g', 'drag'].forEach((id) => root.querySelector('#' + id).addEventListener('change', () => recompute()));
      root.querySelector('#fire').addEventListener('click', () => {
        if (shot) { shot.t = shot.r.T; trails.push(shot); }
        if (trails.length > 5) trails.shift();
        const p = par(), r = simulate(p.v0, p.ang, p.h0, p.g, p.k);
        hist.x = Math.max(hist.x, r.R); hist.y = Math.max(hist.y, r.H);
        shot = { r, t: 0, col: SHOT_COLS[trails.length % SHOT_COLS.length], par: p };
        ball.material.color.setHex(shot.col); ball.visible = true;
        recompute();
      });
      root.querySelector('#clear').addEventListener('click', () => { trails = []; shot = null; hist = { x: 10, y: 5 }; ball.visible = false; arrX.visible = arrY.visible = arrV.visible = false; recompute(); });
      root.__sim = { fire: () => root.querySelector('#fire').click() };

      /* seret barel untuk mengubah sudut */
      S.drag({
        hover: true,
        pick: (ray) => (ray.intersectObjects([barrel, muzzle], false).length ? 1 : 0),
        move: (ray) => {
          const pt = S.rayPlane(ray, new T.Vector3(0, 0, 1), 0);
          if (!pt) return;
          const ang = Math.atan2(pt.y - cannon.position.y, pt.x - cannon.position.x) * 180 / Math.PI;
          U.setSlider(root, 'ang', Math.round(U.clamp(ang, 0, 90)));
        }
      });

      recompute();

      S.tick((dt) => {
        const p = par();
        barrelPivot.rotation.z = p.ang * Math.PI / 180;
        if (shot) {
          const spd = +root.querySelector('#spd').value;
          shot.t = Math.min(shot.r.T, shot.t + dt * spd);
          if (shot.mesh) reveal(shot.mesh, shot.t / shot.r.T);
          const q = at(shot.r, shot.t);
          const br = 0.26;
          ball.scale.setScalar(br);
          ball.position.set(q.x * sc, Math.max(q.y * sc, br), 0);
          const showVec = root.querySelector('#vec').checked && shot.t < shot.r.T;
          arrX.visible = arrY.visible = arrV.visible = showVec;
          if (showVec) {
            const vs = 0.05, bx = ball.position.x, by = ball.position.y;
            arrX.userData.set(bx, by, 0, q.vx * vs, 0, 0);
            arrY.userData.set(bx, by, 0, 0, q.vy * vs, 0);
            arrV.userData.set(bx, by, 0, q.vx * vs, q.vy * vs, 0);
          }
        }
      });
      return () => S.dispose();
    }
  });
})();
