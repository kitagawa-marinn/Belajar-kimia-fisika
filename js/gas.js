/* Simulator Gas Ideal: PV = nRT dengan partikel 3D yang bergerak */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util, K = KF.k3, T3 = window.THREE;
  const R = 0.0821; /* L·atm/(mol·K) */
  const VMIN = 2, VMAX = 12;
  const RC = 1.6;           /* jari-jari tabung */
  const LEN = 9.6;          /* panjang tabung */
  const PER_L = 0.75;       /* satuan adegan per liter */
  const PMAX = 60;

  KF.register('gas', {
    title: 'Gas ideal',
    render(root) {
      root.innerHTML = `<div class="wrap">
        <div class="sim-head">
          <h1>Gas ideal</h1>
          <p>Gas ideal mengikuti PV = nRT. Ubah suhu, volume, dan jumlah mol, lalu perhatikan bagaimana gerak partikel dan tumbukan dengan dinding berhubungan dengan tekanan.</p>
        </div>
        <div class="sim">
          <div>
            <div class="stage" id="stage"></div>
            <dl class="datarow">
              <div><dt>Tekanan P</dt><dd id="r-p">–</dd></div>
              <div><dt>Volume V</dt><dd id="r-v">–</dd></div>
              <div><dt>Suhu T</dt><dd id="r-t">–</dd></div>
              <div><dt>Jumlah mol n</dt><dd id="r-n">–</dd></div>
            </dl>
            <h2 style="margin:24px 0 10px">Grafik P terhadap V</h2>
            <div id="graph"></div>
          </div>
          <aside class="panel">
            <section>
              <h2>Variabel</h2>
              ${U.slider('t', 'Suhu (T)', 150, 700, 10, 300, 'K', 0)}
              ${U.slider('v', 'Volume (V)', VMIN, VMAX, 0.5, 6, 'L', 1)}
              ${U.slider('n', 'Jumlah gas (n)', 0.2, 2, 0.1, 1, 'mol', 1)}
            </section>
            <section>
              <h2>Kunci satu besaran</h2>
              <div class="seg" role="group" aria-label="Mode percobaan">
                <button id="m-free" aria-pressed="true">Bebas</button>
                <button id="m-T" aria-pressed="false">Suhu tetap</button>
                <button id="m-P" aria-pressed="false">Tekanan tetap</button>
              </div>
              <p class="note" id="law">Ubah variabel mana saja. Pilih satu mode untuk melihat hukum gas tertentu.</p>
            </section>
            <section>
              <h2>Cara membaca</h2>
              <p>Tiap bola mewakili sekelompok molekul. Kecepatan rata-ratanya sebanding dengan akar T: suhu 4 kali lebih tinggi membuat kecepatan 2 kali lebih besar. Pada volume tetap, tekanan naik karena tumbukan makin sering dan makin keras.</p>
            </section>
          </aside>
        </div>
        <div class="next-read"><p>Ingin tahu asal rumusnya?</p><a class="btn line sm" href="#/materi/suhu-kalor-gas">Baca materi suhu, kalor, dan gas ideal</a></div>
      </div>`;

      const gr = U.canvas(root.querySelector('#graph'), 0.5);
      let Tk = 300, V = 6, n = 1, mode = 'free', p0 = 0, hits = 0, accT = 0, collRate = 0;
      const P = () => (n * R * Tk) / V;
      const tEl = root.querySelector('#t'), vEl = root.querySelector('#v');
      const law = root.querySelector('#law');

      /* ----- adegan ----- */
      const S = K.stage(root.querySelector('#stage'), {
        pos: [4.6, 4.2, 15.5], target: [4.6, 1.0, 0], minD: 7, maxD: 30, shadow: 11, floorY: -2.5, maxPolar: Math.PI / 2 - 0.02,
        label: 'Silinder gas 3D dengan piston. Seret untuk memutar.'
      });
      const scene = S.scene;
      const steel = K.metal(0x8b97a1);

      /* tabung */
      const tube = new T3.Mesh(new T3.CylinderGeometry(RC, RC, LEN, 56, 1, true), K.glass({ opacity: 0.13 }));
      tube.rotation.z = Math.PI / 2; tube.position.x = LEN / 2; tube.renderOrder = 4;
      scene.add(tube);
      const rimF = new T3.Mesh(new T3.TorusGeometry(RC + 0.02, 0.045, 8, 56), K.glass({ opacity: 0.6 }));
      rimF.rotation.y = Math.PI / 2; rimF.position.x = LEN; rimF.renderOrder = 4;
      scene.add(rimF);
      const cap = new T3.Mesh(new T3.CylinderGeometry(RC + 0.08, RC + 0.08, 0.3, 56), K.mat(0x142030, { roughness: 0.5 }));
      cap.rotation.z = Math.PI / 2; cap.position.x = -0.12; cap.castShadow = true;
      scene.add(cap);
      /* penyangga */
      [1.6, 7.4].forEach((x) => {
        const b = new T3.Mesh(new T3.BoxGeometry(0.7, 0.9, 2.6), K.mat(0xf7f8f6, { roughness: 0.4 }));
        b.position.set(x, -2.05, 0); b.castShadow = b.receiveShadow = true; scene.add(b);
      });
      /* skala volume di sisi depan */
      for (let v = 2; v <= 12; v += 2) {
        const x = v * PER_L;
        const lb = K.label(v + ' L', { h: 0.3, px: 44, weight: 600, color: '#4d5b69', pad: 4 });
        lb.position.set(x, RC + 0.5, 0);
        scene.add(lb);
        const t2 = new T3.Mesh(new T3.BoxGeometry(0.02, 0.16, 0.02), K.mat(0x4d5b69));
        t2.position.set(x, RC + 0.2, 0); scene.add(t2);
      }
      /* pelat pemanas */
      const hotMat = K.mat(0x3a4650, { roughness: 0.55, emissive: 0x000000 });
      const hot = new T3.Mesh(new T3.BoxGeometry(4.6, 0.22, 2.2), hotMat);
      hot.position.set(4.5, -2.38, 0); hot.castShadow = hot.receiveShadow = true;
      scene.add(hot);
      /* piston */
      const piston = new T3.Group();
      const disc = new T3.Mesh(new T3.CylinderGeometry(RC - 0.04, RC - 0.04, 0.34, 56), steel);
      disc.rotation.z = Math.PI / 2; disc.castShadow = true;
      const seal = new T3.Mesh(new T3.TorusGeometry(RC - 0.04, 0.05, 8, 56), K.mat(0x142030, { roughness: 0.6 }));
      seal.rotation.y = Math.PI / 2;
      const rod = new T3.Mesh(new T3.CylinderGeometry(0.14, 0.14, 4.4, 16), steel);
      rod.rotation.z = Math.PI / 2; rod.position.x = 2.4; rod.castShadow = true;
      const knob = new T3.Mesh(new T3.CylinderGeometry(0.7, 0.7, 0.22, 32), K.mat(0xf2a81d, { roughness: 0.45 }));
      knob.rotation.z = Math.PI / 2; knob.position.x = 4.7; knob.castShadow = true;
      piston.add(disc, seal, rod, knob);
      scene.add(piston);

      /* alat ukur tekanan */
      const dialCv = document.createElement('canvas'); dialCv.width = dialCv.height = 256;
      const dctx = dialCv.getContext('2d');
      const dialTex = new T3.CanvasTexture(dialCv);
      const dial = new T3.Mesh(new T3.CircleGeometry(0.98, 48), new T3.MeshBasicMaterial({ map: dialTex }));
      dial.position.set(0.9, 3.45, 0.14);
      const bezel = new T3.Mesh(new T3.TorusGeometry(1.0, 0.1, 12, 48), K.mat(0x142030, { roughness: 0.4 }));
      bezel.position.copy(dial.position);
      const dialBody = new T3.Mesh(new T3.CylinderGeometry(1.0, 1.0, 0.28, 48), K.mat(0xf2f4f3));
      dialBody.rotation.x = Math.PI / 2; dialBody.position.set(0.9, 3.45, -0.02);
      const stem = new T3.Mesh(new T3.CylinderGeometry(0.16, 0.16, 1.55, 14), steel);
      stem.position.set(0.9, RC + 0.15 + 0.2, 0); stem.scale.y = 1; stem.position.y = 2.1;
      scene.add(dial, bezel, dialBody, stem);
      let dialKey = -1;
      function drawDial(p) {
        const key = Math.round(p * 10);
        if (key === dialKey) return;
        dialKey = key;
        const c = 128, g = dctx;
        g.clearRect(0, 0, 256, 256);
        g.fillStyle = '#f7f8f6'; g.beginPath(); g.arc(c, c, 126, 0, 6.2832); g.fill();
        /* busur zona */
        const A0 = Math.PI * 0.75, SW = Math.PI * 1.5;
        const ang = (v) => A0 + (Math.min(v, PMAX) / PMAX) * SW;
        [[0, 20, '#35a05a'], [20, 40, '#f2a81d'], [40, 60, '#d92d3f']].forEach(([a, b, col]) => {
          g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.arc(c, c, 106, ang(a), ang(b)); g.stroke();
        });
        g.fillStyle = '#142030'; g.strokeStyle = '#142030'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
        for (let v = 0; v <= PMAX; v += 10) {
          const a = ang(v);
          g.lineWidth = 3; g.beginPath(); g.moveTo(c + Math.cos(a) * 90, c + Math.sin(a) * 90); g.lineTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100); g.stroke();
          g.fillText(v, c + Math.cos(a) * 72, c + Math.sin(a) * 72);
        }
        g.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif'; g.fillStyle = '#4d5b69';
        g.fillText('atm', c, c + 44);
        const a = ang(p);
        g.strokeStyle = '#142030'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(c - Math.cos(a) * 14, c - Math.sin(a) * 14); g.lineTo(c + Math.cos(a) * 86, c + Math.sin(a) * 86); g.stroke();
        g.fillStyle = '#142030'; g.beginPath(); g.arc(c, c, 8, 0, 6.2832); g.fill();
        dialTex.needsUpdate = true;
      }

      /* partikel */
      const MAXP = 100;
      const pMat = K.mat(0xffffff, { roughness: 0.5, envMapIntensity: 0.35 });
      const pm = K.instances(new T3.SphereGeometry(1, 14, 10), pMat, MAXP);
      scene.add(pm);
      const parts = [];
      const rnd = U.rng(97);
      const pr = 0.13;
      let colKey = '';
      function ensureParticles() {
        const want = Math.round(n * 40);
        while (parts.length < want) {
          const a = rnd() * 6.2832, rr = Math.sqrt(rnd()) * (RC - 0.3);
          const th = rnd() * 6.2832, ph = Math.acos(2 * rnd() - 1);
          parts.push({ x: 0.3 + rnd() * Math.max(0.5, V * PER_L - 0.6), y: Math.cos(a) * rr, z: Math.sin(a) * rr, dx: Math.sin(ph) * Math.cos(th), dy: Math.cos(ph), dz: Math.sin(ph) * Math.sin(th), f: 0.6 + rnd() * 0.8 });
        }
        while (parts.length > want) parts.pop();
        for (let i = parts.length; i < MAXP; i++) K.setInst(pm, i, 0, -99, 0, 0.0001);
        colKey = '';
      }

      /* ----- kendali ----- */
      function sync() {
        Tk = U.v(root, 't'); V = U.v(root, 'v'); n = U.v(root, 'n');
      }
      function setQuiet(el, val) {
        el.value = val;
        const o = root.querySelector('#' + el.id + '-o');
        el.style.setProperty('--p', ((val - +el.min) / (+el.max - +el.min)) * 100 + '%');
        if (o) o.textContent = U.fmt(+val, +el.dataset.dec) + ' ' + el.dataset.unit;
      }
      function enforce() {
        if (mode === 'P') {
          const v = U.clamp((n * R * Tk) / p0, VMIN, VMAX);
          V = v;
          setQuiet(vEl, V);
        }
      }
      U.bind(root, (id, val) => {
        if (id === 't') Tk = val; else if (id === 'v') V = val; else n = val;
        if (id === 'n') ensureParticles();
        enforce();
      });
      function setMode(m) {
        mode = m;
        ['free', 'T', 'P'].forEach((k) => root.querySelector('#m-' + k).setAttribute('aria-pressed', String(k === m)));
        tEl.disabled = m === 'T'; vEl.disabled = m === 'P';
        if (m === 'T') law.textContent = 'Hukum Boyle: pada T dan n tetap, P sebanding dengan 1/V. Geser volume dan lihat hasil P × V tetap. Saat ini P × V = ' + U.fmt(P() * V, 1) + ' L·atm.';
        else if (m === 'P') { p0 = P(); law.textContent = 'Hukum Charles: pada P dan n tetap, V sebanding dengan T. Naikkan suhu dan volume ikut mengembang agar tekanan tetap ' + U.fmt(p0, 2) + ' atm.'; }
        else law.textContent = 'Ubah variabel mana saja. Pilih satu mode untuk melihat hukum gas tertentu.';
      }
      root.querySelector('#m-free').addEventListener('click', () => setMode('free'));
      root.querySelector('#m-T').addEventListener('click', () => setMode('T'));
      root.querySelector('#m-P').addEventListener('click', () => setMode('P'));
      sync(); ensureParticles();
      root.__sim = { setMode, get P() { return P(); }, get V() { return V; } };

      const el = { p: root.querySelector('#r-p'), v: root.querySelector('#r-v'), t: root.querySelector('#r-t'), n: root.querySelector('#r-n'), k: '' };

      function drawGraph() {
        const ctx = gr.ctx, W = gr.W, H = gr.H;
        ctx.clearRect(0, 0, W, H);
        const L = 40, Rr = 12, Tp = 12, Bm = 34, pw = W - L - Rr, ph = H - Tp - Bm;
        const need = Math.max(8, (n * R * Tk) / VMIN);
        const pstep = U.niceStep(need, 5), pmax = Math.ceil(need / pstep) * pstep;
        const X = (v) => L + ((v - VMIN) / (VMAX - VMIN)) * pw, Y = (p) => Tp + (1 - Math.min(p, pmax) / pmax) * ph;
        ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.strokeStyle = U.C.rule; ctx.fillStyle = U.C.ink2; ctx.lineWidth = 1; ctx.textAlign = 'right';
        for (let p = 0; p <= pmax + 1e-9; p += pstep) { ctx.beginPath(); ctx.moveTo(L, Y(p) + 0.5); ctx.lineTo(L + pw, Y(p) + 0.5); ctx.stroke(); ctx.fillText(U.fmt(p, 0), L - 8, Y(p) + 4); }
        ctx.textAlign = 'center';
        for (let v = VMIN; v <= VMAX; v += 2) ctx.fillText(v, X(v), Tp + ph + 18);
        ctx.fillStyle = U.C.ink; ctx.fillText('V (L)', L + pw / 2, H - 5);
        ctx.save(); ctx.translate(11, Tp + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('P (atm)', 0, 0); ctx.restore();
        ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let v = VMIN; v <= VMAX + 0.01; v += 0.1) { const p = (n * R * Tk) / v; if (v === VMIN) ctx.moveTo(X(v), Y(p)); else ctx.lineTo(X(v), Y(p)); }
        ctx.stroke();
        ctx.fillStyle = U.hue(); ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(X(V), Y(P()), 7, 0, 6.2832); ctx.fill(); ctx.stroke();
      }

      let pistonX = V * PER_L;
      S.tick((dt) => {
        /* piston mengikuti volume dengan halus */
        const tx = V * PER_L;
        pistonX += (tx - pistonX) * Math.min(1, dt * 9);
        piston.position.x = pistonX;
        /* partikel */
        const base = Math.sqrt(Tk / 300) * 4.2;
        const xmax = pistonX - 0.17 - pr, xmin = 0.05 + pr, rmax = RC - 0.03 - pr;
        let h = 0;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i], s = base * p.f * dt;
          p.x += p.dx * s; p.y += p.dy * s; p.z += p.dz * s;
          if (p.x < xmin) { p.x = xmin + (xmin - p.x); p.dx = Math.abs(p.dx); h++; }
          if (p.x > xmax) { p.x = Math.max(xmin, xmax - (p.x - xmax)); p.dx = -Math.abs(p.dx); h++; }
          const rho = Math.hypot(p.y, p.z);
          if (rho > rmax) {
            const ny = p.y / rho, nz = p.z / rho, d = p.dy * ny + p.dz * nz;
            p.dy -= 2 * d * ny; p.dz -= 2 * d * nz;
            p.y = ny * (2 * rmax - rho); p.z = nz * (2 * rmax - rho); h++;
          }
          K.setInst(pm, i, p.x, p.y, p.z, pr);
        }
        pm.instanceMatrix.needsUpdate = true;
        hits += h; accT += dt;
        if (accT > 0.5) { collRate = hits / accT; hits = 0; accT = 0; }
        const hotF = U.clamp((Tk - 150) / 550, 0, 1);
        const ck = Math.round(hotF * 50) + ':' + parts.length;
        if (ck !== colKey) {
          colKey = ck;
          const c = K.col(U.mix([60, 130, 220], [235, 90, 50], hotF));
          pMat.color.copy(c);
          const gl = Math.max(0, hotF - 0.2) / 0.8;
          hotMat.emissive.setRGB(gl * 1.0, gl * 0.32, gl * 0.06);
        }
        drawDial(P());
        /* angka */
        const txt = U.fmt(P(), 2) + '|' + U.fmt(V, 1) + '|' + U.fmt(Tk, 0) + '|' + U.fmt(n, 1);
        if (txt !== el.k) {
          el.k = txt;
          el.p.innerHTML = U.fmt(P(), 2) + '<small>atm</small>';
          el.v.innerHTML = U.fmt(V, 1) + '<small>L</small>';
          el.t.innerHTML = U.fmt(Tk, 0) + '<small>K, ' + U.fmt(Tk - 273.15, 0) + ' °C</small>';
          el.n.innerHTML = U.fmt(n, 1) + '<small>mol</small>';
        }
        drawGraph();
      });
      return () => { S.dispose(); gr.destroy(); dialTex.dispose(); };
    }
  });
})();
