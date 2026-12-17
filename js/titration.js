/* Simulator Titrasi Asam–Basa: asam (kuat/lemah) 25 mL dititrasi NaOH 0,1 M, tampilan 3D */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T = window.THREE;
  const KW = 1e-14, KA = 1.8e-5, CB = 0.1, VA = 25;

  /* pH dari neraca muatan: Na+ + H+ = OH- + anion asam */
  function pHAt(vb, ca, weak) {
    const vt = VA + vb;
    const total = (ca * VA) / vt, na = (CB * vb) / vt;
    const f = (lh) => {
      const h = Math.pow(10, -lh);
      const anion = weak ? (total * KA) / (KA + h) : total;
      return na + h - KW / h - anion;
    };
    let lo = -1, hi = 15;
    for (let i = 0; i < 70; i++) {
      const mid = (lo + hi) / 2;
      if (f(mid) > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* ukuran buret di adegan */
  const BU = { x: 0, y0: 3.7, len: 6, r: 0.22 };
  const perML = BU.len / 50;
  const TIP_Y = 3.05;

  KF.register('titrasi', {
    title: 'Titrasi asam–basa',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Titrasi asam–basa</h1>
          <p>Sebanyak 25 mL asam di labu Erlenmeyer dititrasi dengan NaOH 0,1 M dari buret. Teteskan sedikit demi sedikit, lalu amati kurva pH dan warna indikator.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow">
              <div><dt>Volume NaOH</dt><dd id="r-vb">0,0<small>mL</small></dd></div>
              <div><dt>pH labu</dt><dd id="r-ph">–</dd></div>
              <div><dt>Warna indikator</dt><dd id="r-col" style="font-size:1.15rem">–</dd></div>
              <div><dt>Titik ekuivalen</dt><dd id="r-ve">–<small>mL</small></dd></div>
            </dl>
            <div id="graph" style="margin-top:22px"></div>
          </div>
          <aside class="panel">
            <section>
              <h2>Larutan yang dititrasi</h2>
              ${U.select('acid', 'Asam', [['s', 'HCl (asam kuat)'], ['w', 'CH₃COOH (asam lemah)']], 's')}
              ${U.select('ca', 'Konsentrasi asam', [['0.05', '0,05 M'], ['0.1', '0,10 M'], ['0.15', '0,15 M']], '0.1')}
              ${U.select('ind', 'Indikator', Object.keys(U.indicators).map((k) => [k, U.indicators[k].name]), 'pp')}
            </section>
            <section>
              <h2>Buret</h2>
              ${U.slider('vb', 'Volume NaOH', 0, 50, 0.1, 0, 'mL')}
              <div class="row">
                <button class="btn" id="drop">Tambah 0,1 mL</button>
                <button class="btn line" id="one">Tambah 1 mL</button>
              </div>
              <div class="row">
                <button class="btn line sm" id="eqb">Ke titik ekuivalen</button>
                <button class="btn line sm" id="rs">Ulangi</button>
              </div>
            </section>
            <section>
              <h2>Pilihan indikator</h2>
              <div id="advice"></div>
              <p>Titik ekuivalen: mol asam sama dengan mol basa, Ca · Va = Cb · Vb. Titik akhir titrasi adalah saat warna indikator berubah.</p>
            </section>
          </aside>
        </div>
        <div class="next-read"><p>Ingin tahu kenapa kurva asam lemah berbeda?</p><a class="btn line sm" href="#/materi/asam-basa">Baca materi asam, basa, dan pH</a></div>
      </div>`;

      const gr = U.canvas(root.querySelector('#graph'), 0.52);
      let weak = false, ca = 0.1, indKey = 'pp', vb = 0, curve = [];
      const ve = () => (ca * VA) / CB;

      /* ----- adegan 3D ----- */
      const S = K.stage(root.querySelector('#stage'), {
        pos: [7.4, 7, 14.8], target: [-0.9, 5.0, 0], minD: 7, maxD: 28, shadow: 10, floorY: 0,
        label: 'Buret dan labu Erlenmeyer 3D. Seret untuk memutar.'
      });
      const scene = S.scene;
      const steel = K.metal(0x8b97a1), white = K.mat(0xf7f8f6, { roughness: 0.4 });

      /* statif */
      const base = new T.Mesh(new T.BoxGeometry(5.4, 0.3, 3), white);
      base.position.set(-1.2, 0.15, 0); base.castShadow = base.receiveShadow = true;
      scene.add(base);
      const rod = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 10.6, 18), steel);
      rod.position.set(-3.3, 5.6, 0); rod.castShadow = true;
      scene.add(rod);
      const arm = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.1, 14), steel);
      arm.rotation.z = Math.PI / 2; arm.position.set(-1.8, 7.4, 0); arm.castShadow = true;
      scene.add(arm);
      const clamp = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.5), K.mat(0x142030, { roughness: 0.5 }));
      clamp.position.set(-3.3, 7.4, 0);
      scene.add(clamp);
      const jaw = new T.Mesh(new T.TorusGeometry(0.28, 0.06, 10, 24), K.mat(0x142030, { roughness: 0.5 }));
      jaw.rotation.x = Math.PI / 2; jaw.position.set(-0.25, 7.4, 0);
      scene.add(jaw);

      /* buret */
      const buGlass = new T.Mesh(new T.CylinderGeometry(BU.r, BU.r, BU.len + 0.3, 28, 1, true), K.glass({ opacity: 0.16 }));
      buGlass.position.set(BU.x, BU.y0 + BU.len / 2 + 0.15, 0); buGlass.renderOrder = 4;
      scene.add(buGlass);
      const buLiqMat = K.liquid([150, 190, 240, 0.5]);
      const buLiq = new T.Mesh(new T.CylinderGeometry(BU.r - 0.025, BU.r - 0.025, 1, 28), buLiqMat);
      buLiq.renderOrder = 1;
      scene.add(buLiq);
      const buTop = new T.Mesh(new T.TorusGeometry(BU.r + 0.01, 0.025, 8, 28), K.glass({ opacity: 0.5 }));
      buTop.rotation.x = Math.PI / 2; buTop.position.set(BU.x, BU.y0 + BU.len + 0.3, 0);
      scene.add(buTop);
      for (let v = 0; v <= 50; v += 5) {
        const y = BU.y0 + BU.len - v * perML;
        const major = v % 10 === 0;
        const tick = new T.Mesh(new T.BoxGeometry(major ? 0.22 : 0.12, 0.012, 0.01), K.mat(0x142030));
        tick.position.set(BU.x + 0.06, y, BU.r + 0.01);
        scene.add(tick);
        if (major) {
          const lb = K.label(v, { h: 0.26, px: 44, weight: 600, color: '#142030', pad: 2 });
          lb.position.set(BU.x + 0.52, y, BU.r + 0.04);
          scene.add(lb);
        }
      }
      /* kran dan ujung */
      const cockBody = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.5, 16), K.mat(0xdfe5e2, { roughness: 0.3 }));
      cockBody.rotation.z = Math.PI / 2; cockBody.position.set(BU.x, BU.y0 - 0.15, 0);
      scene.add(cockBody);
      const handle = new T.Mesh(new T.BoxGeometry(0.1, 0.62, 0.1), K.mat(0xf2a81d, { roughness: 0.5 }));
      handle.position.set(BU.x + 0.38, BU.y0 - 0.15, 0);
      const handlePivot = new T.Group();
      handlePivot.position.set(BU.x + 0.3, BU.y0 - 0.15, 0);
      handle.position.set(0, 0, 0);
      handlePivot.add(handle);
      scene.add(handlePivot);
      const nozzle = new T.Mesh(new T.CylinderGeometry(0.03, 0.12, 0.55, 14), K.glass({ opacity: 0.3 }));
      nozzle.position.set(BU.x, TIP_Y + 0.28 + 0.15, 0); nozzle.renderOrder = 4;
      scene.add(nozzle);

      /* labu di atas ubin */
      const tile = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 0.14, 56), white);
      tile.position.set(0, 0.07, 0); tile.receiveShadow = tile.castShadow = true;
      scene.add(tile);
      const flaskG = K.flask();
      flaskG.position.set(0, 0.14, 0);
      scene.add(flaskG);
      const fLiqMat = K.liquid([205, 232, 245, 0.75]);
      const fLiq = new T.Mesh(K.flaskLiquidGeo(1.2), fLiqMat);
      fLiq.position.y = 0.14; fLiq.renderOrder = 1; fLiq.castShadow = true;
      scene.add(fLiq);
      const fSurf = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, envMapIntensity: 1.4 }));
      fSurf.rotation.x = -Math.PI / 2; fSurf.renderOrder = 2;
      scene.add(fSurf);
      const stirBar = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.75, 12), K.mat(0xffffff, { roughness: 0.3 }));
      stirBar.rotation.z = Math.PI / 2;
      const stirG = new T.Group(); stirG.add(stirBar); stirG.position.set(0, 0.14 + 0.2, 0);
      scene.add(stirG);

      /* tetesan dan riak */
      const dropMat = new T.MeshStandardMaterial({ color: 0xa9c8f2, transparent: true, opacity: 0.9, roughness: 0.1, envMapIntensity: 1 });
      const dropGeo = new T.SphereGeometry(0.075, 12, 10);
      const dropsM = Array.from({ length: 10 }, () => { const m = new T.Mesh(dropGeo, dropMat); m.visible = false; m.scale.y = 1.35; scene.add(m); return { m, on: false, y: 0, vy: 0 }; });
      const ripples = Array.from({ length: 5 }, () => {
        const m = new T.Mesh(new T.RingGeometry(0.9, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
        m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m);
        return { m, t: 1 };
      });
      let queue = 0, spawnT = 0, openT = 0;

      /* ----- logika ----- */
      function recompute() {
        curve = [];
        for (let v = 0; v <= 50.001; v += 0.25) curve.push([v, pHAt(v, ca, weak)]);
      }
      function advise() {
        const ind = U.indicators[indKey], V = ve();
        const lowPH = pHAt(Math.max(0, V - 0.2), ca, weak), highPH = pHAt(V + 0.2, ca, weak);
        const mid = (ind.lo + ind.hi) / 2;
        const ok = mid >= lowPH && mid <= highPH;
        root.querySelector('#advice').innerHTML =
          `<p class="note${ok ? '' : ' warn'}"><b>${ok ? 'Indikator cocok.' : 'Indikator kurang cocok.'}</b> pH melonjak dari sekitar ${U.fmt(lowPH, 1)} ke ${U.fmt(highPH, 1)} dalam ±0,2 mL di sekitar titik ekuivalen (pH ${U.fmt(pHAt(V, ca, weak), 1)}). ${ind.name} berubah pada pH ${U.fmt(ind.lo, 1)} sampai ${U.fmt(ind.hi, 1)}, dari ${ind.acidName} ke ${ind.baseName}. ${ok ? 'Perubahan warnanya jatuh di bagian curam kurva.' : 'Perubahan warnanya jauh dari bagian curam kurva, sehingga titik akhir meleset dari titik ekuivalen.'}</p>`;
      }
      function setVb(v, quiet) {
        const nv = U.clamp(v, 0, 50);
        if (!quiet && nv > vb) queue += (nv - vb) / 0.2;
        vb = nv;
        U.setSlider(root, 'vb', vb);
      }
      U.bind(root, (id, val) => { if (id === 'vb') { if (val > vb) queue += (val - vb) / 0.2; vb = val; } });
      root.querySelector('#acid').addEventListener('change', (e) => { weak = e.target.value === 'w'; recompute(); advise(); });
      root.querySelector('#ca').addEventListener('change', (e) => { ca = +e.target.value; recompute(); advise(); });
      root.querySelector('#ind').addEventListener('change', (e) => { indKey = e.target.value; advise(); });
      root.querySelector('#drop').addEventListener('click', () => setVb(vb + 0.1));
      root.querySelector('#one').addEventListener('click', () => setVb(vb + 1));
      root.querySelector('#eqb').addEventListener('click', () => setVb(Math.round(ve() * 10) / 10, true));
      root.querySelector('#rs').addEventListener('click', () => { queue = 0; setVb(0, true); });
      root.__sim = { setVb, get vb() { return vb; } };

      const el = { vb: root.querySelector('#r-vb'), ph: root.querySelector('#r-ph'), col: root.querySelector('#r-col'), ve: root.querySelector('#r-ve') };
      let lastKey = '';

      function drawGraph(ph) {
        const ctx = gr.ctx, W = gr.W, H = gr.H;
        ctx.clearRect(0, 0, W, H);
        const L = 40, R = 14, Tp = 14, Bm = 36, pw = W - L - R, phh = H - Tp - Bm;
        const X = (v) => L + (v / 50) * pw, Y = (p) => Tp + (1 - p / 14) * phh;
        const ind = U.indicators[indKey], hue = U.hue();
        const sans = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
        /* rentang indikator */
        ctx.fillStyle = hue; ctx.globalAlpha = 0.14; ctx.fillRect(L, Y(ind.hi), pw, Y(ind.lo) - Y(ind.hi)); ctx.globalAlpha = 1;
        ctx.font = sans; ctx.fillStyle = U.C.ink2; ctx.textAlign = 'left';
        ctx.fillText('rentang ' + ind.name, L + 8, Y(ind.hi) - 5);
        ctx.strokeStyle = U.C.rule; ctx.lineWidth = 1; ctx.textAlign = 'right';
        for (let p = 0; p <= 14; p += 2) { ctx.beginPath(); ctx.moveTo(L, Y(p) + 0.5); ctx.lineTo(L + pw, Y(p) + 0.5); ctx.stroke(); ctx.fillText(p, L - 8, Y(p) + 4); }
        ctx.textAlign = 'center';
        for (let v = 0; v <= 50; v += 10) { ctx.beginPath(); ctx.moveTo(X(v) + 0.5, Tp); ctx.lineTo(X(v) + 0.5, Tp + phh); ctx.stroke(); ctx.fillText(v, X(v), Tp + phh + 18); }
        ctx.fillStyle = U.C.ink; ctx.fillText('Volume NaOH (mL)', L + pw / 2, H - 5);
        ctx.save(); ctx.translate(11, Tp + phh / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('pH', 0, 0); ctx.restore();
        /* titik ekuivalen */
        ctx.setLineDash([6, 4]); ctx.strokeStyle = U.C.ink2; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(X(ve()), Tp); ctx.lineTo(X(ve()), Tp + phh); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = U.C.ink2; ctx.textAlign = 'left'; ctx.fillText('titik ekuivalen', X(ve()) + 6, Tp + phh - 8);
        /* kurva */
        ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
        curve.forEach((p, i) => { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); });
        ctx.stroke();
        /* kedudukan sekarang */
        ctx.fillStyle = hue; ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(X(vb), Y(ph), 7, 0, 6.2832); ctx.fill(); ctx.stroke();
      }

      S.tick((dt, t) => {
        const ph = pHAt(vb, ca, weak), ind = U.indicators[indKey], col = U.indColor(ind, ph);
        const key = vb.toFixed(2) + indKey + ca + weak;
        if (key !== lastKey) {
          lastKey = key;
          el.vb.innerHTML = U.fmt(vb, 1) + '<small>mL</small>';
          el.ph.textContent = U.fmt(ph, 2);
          const tt = U.clamp((ph - ind.lo) / (ind.hi - ind.lo), 0, 1);
          el.col.textContent = tt < 0.15 ? ind.acidName : tt > 0.85 ? ind.baseName : 'peralihan';
          el.ve.innerHTML = U.fmt(ve(), 1) + '<small>mL</small>';
        }
        drawGraph(ph);

        /* buret */
        const lvlY = BU.y0 + BU.len - vb * perML;
        const hh = Math.max(0.001, lvlY - BU.y0);
        buLiq.scale.y = hh; buLiq.position.set(BU.x, BU.y0 + hh / 2, 0);
        /* labu */
        const vol = VA + vb, y = 0.7 + vol * 0.0175;
        const gk = Math.round(y * 200);
        if (fLiq.userData.k !== gk) { K.setGeo(fLiq, K.flaskLiquidGeo(y)); fLiq.userData.k = gk; }
        fSurf.position.y = 0.14 + y; fSurf.scale.setScalar(Math.max(0.2, K.FLASK.rAt(y) - 0.12));
        const a = col[3] === undefined ? 0 : col[3];
        const mixc = U.mix([205, 232, 245], col, a * 0.85);
        fLiqMat.color.copy(K.col(mixc));
        fLiqMat.opacity = 0.78;
        stirG.rotation.y = t * 9;

        /* tetesan */
        const surfY = 0.14 + y;
        openT = Math.max(0, openT - dt);
        if (queue >= 1) {
          spawnT -= dt;
          if (spawnT <= 0) {
            const d = dropsM.find((q) => !q.on);
            if (d) { d.on = true; d.y = TIP_Y; d.vy = 0; d.m.visible = true; queue -= 1; spawnT = 0.075; openT = 0.25; }
          }
        }
        dropsM.forEach((d) => {
          if (!d.on) return;
          d.vy += 16 * dt; d.y -= d.vy * dt;
          d.m.position.set(BU.x, d.y, 0);
          if (d.y <= surfY) {
            d.on = false; d.m.visible = false;
            const r = ripples.find((q) => q.t >= 1);
            if (r) { r.t = 0; r.m.visible = true; r.m.position.set(BU.x, surfY + 0.01, 0); }
          }
        });
        ripples.forEach((r) => {
          if (r.t >= 1) { r.m.visible = false; return; }
          r.t = Math.min(1, r.t + dt * 1.6);
          r.m.scale.setScalar(0.1 + r.t * 0.7); r.m.material.opacity = 0.7 * (1 - r.t);
        });
        handlePivot.rotation.z = U.lerp(handlePivot.rotation.z, openT > 0 ? Math.PI / 2 : 0, Math.min(1, dt * 14));
        /* label buret berisi cairan: kirim pH ke dataset agar mudah diuji */
        root.dataset.ph = ph.toFixed(2);
      });

      recompute(); advise();
      return () => { S.dispose(); gr.destroy(); };
    }
  });
})();
