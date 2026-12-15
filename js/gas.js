/* Simulator Gas Ideal: PV = nRT dengan partikel yang bergerak */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;
  const R = 0.0821; /* L·atm/(mol·K) */

  KF.register('gas', {
    title: 'Gas Ideal',
    render(root) {
      root.innerHTML = `
        <h1>🎈 Gas Ideal</h1>
        <p class="lead">Gas ideal mengikuti <code>PV = nRT</code>. Ubah suhu, volume, dan jumlah mol; perhatikan bagaimana gerak partikel dan tumbukan dengan dinding berhubungan dengan tekanan.</p>
        <div class="sim-grid">
          <section class="card">
            <div id="box"></div>
            <div class="readouts">
              <div class="stat"><span>Tekanan P</span><b id="r-p">–</b></div>
              <div class="stat"><span>Volume V</span><b id="r-v">–</b></div>
              <div class="stat"><span>Suhu T</span><b id="r-t">–</b></div>
              <div class="stat"><span>Jumlah mol n</span><b id="r-n">–</b></div>
            </div>
          </section>
          <section class="card">
            <h2>Variabel</h2>
            ${U.slider('t', 'Suhu (T)', 150, 700, 10, 300, 'K', 0)}
            ${U.slider('v', 'Volume (V)', 2, 12, 0.5, 6, 'L', 1)}
            ${U.slider('n', 'Jumlah gas (n)', 0.2, 2, 0.1, 1, 'mol', 1)}
            <div class="row">
              <button class="btn ghost" id="fixT">Suhu tetap (Boyle)</button>
              <button class="btn ghost" id="fixP">Tekanan tetap (Charles)</button>
            </div>
            <p class="hint" id="law"></p>
            <h3 style="margin-top:14px">Grafik P terhadap V (suhu &amp; mol sekarang)</h3>
            <div id="graph"></div>
          </section>
        </div>
        <section class="card note">Tiap titik mewakili sekelompok molekul. Kecepatannya ≈ √T: suhu 4× lebih tinggi membuat kecepatan rata-rata 2× lebih besar. Pada volume tetap, tekanan naik karena tumbukan makin sering dan makin keras.</section>
      `;
      const box = U.canvas(root.querySelector('#box'), 0.6);
      const gr = U.canvas(root.querySelector('#graph'), 0.62);
      let T = 300, V = 6, n = 1, parts = [], collide = 0, collRate = 0, accT = 0, mode = '';
      const MAXV = 12;

      function ensureParticles() {
        const want = Math.round(n * 40);
        while (parts.length < want) parts.push({ x: Math.random(), y: Math.random(), a: Math.random() * 6.2832 });
        while (parts.length > want) parts.pop();
      }
      function read() { T = U.v(root, 't'); V = U.v(root, 'v'); n = U.v(root, 'n'); ensureParticles(); }
      const P = () => (n * R * T) / V;

      U.bind(root, (id, val) => {
        if (id === 't') T = val; else if (id === 'v') V = val; else n = val;
        if (mode === 'T') { /* suhu tetap: P·V tetap, tak ada aturan khusus */ }
        ensureParticles();
      });
      function setSlider(id, val) {
        const s = root.querySelector('#' + id); s.value = val; s.dispatchEvent(new Event('input'));
      }
      const law = root.querySelector('#law');
      root.querySelector('#fixT').addEventListener('click', () => {
        mode = 'T'; law.textContent = 'Hukum Boyle: pada T dan n tetap, P ∝ 1/V. Geser volume dan lihat P·V hampir konstan. Saat ini P·V = ' + U.fmt(P() * V, 1) + ' L·atm.';
      });
      root.querySelector('#fixP').addEventListener('click', () => {
        mode = 'P'; law.textContent = 'Hukum Charles: pada P dan n tetap, V ∝ T. Saat ini V/T = ' + U.fmt((V / T) * 1000, 2) + ' mL/K. Naikkan suhu dan kembangkan volume agar tekanan tidak berubah.';
        const p0 = P();
        const origHandler = () => {
          if (mode !== 'P') return;
          const v = U.clamp((n * R * U.v(root, 't')) / p0, 2, MAXV);
          setSliderQuiet('v', v);
        };
        root.querySelector('#t').removeEventListener('input', root._charles || (() => {}));
        root._charles = origHandler;
        root.querySelector('#t').addEventListener('input', origHandler);
      });
      function setSliderQuiet(id, val) {
        const s = root.querySelector('#' + id); s.value = val;
        root.querySelector('#' + id + '-o').textContent = U.fmt(+val, +s.dataset.dec) + ' ' + s.dataset.unit;
        V = +val;
      }
      read();

      function drawBox(dt) {
        const ctx = box.ctx, W = box.W, H = box.H;
        ctx.clearRect(0, 0, W, H);
        const x0 = 24, y0 = 18, bh = H - 36, maxW = W - 48 - 40;
        const bw = (V / MAXV) * maxW;
        /* kotak gas */
        ctx.fillStyle = 'rgba(76,201,240,0.06)'; ctx.fillRect(x0, y0, bw, bh);
        ctx.strokeStyle = 'rgba(205,230,255,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, bw, bh);
        /* piston */
        ctx.fillStyle = '#7c8db5'; ctx.fillRect(x0 + bw, y0 - 4, 12, bh + 8);
        ctx.fillStyle = '#5b6b92'; ctx.fillRect(x0 + bw + 12, y0 + bh / 2 - 6, 26, 12);
        /* partikel */
        const speed = Math.sqrt(T) * 0.9 * (maxW / 520); /* px per detik dasar */
        const sp = speed * 9;
        const hot = U.clamp((T - 150) / 550, 0, 1);
        const col = U.mix([80, 190, 255], [255, 110, 80], hot);
        ctx.fillStyle = U.rgba(col, 0.95);
        let hits = 0;
        parts.forEach((p) => {
          let px = p.x * bw, py = p.y * bh;
          px += Math.cos(p.a) * sp * dt; py += Math.sin(p.a) * sp * dt;
          if (px < 0) { px = -px; p.a = Math.PI - p.a; hits++; }
          if (px > bw) { px = 2 * bw - px; p.a = Math.PI - p.a; hits++; }
          if (py < 0) { py = -py; p.a = -p.a; hits++; }
          if (py > bh) { py = 2 * bh - py; p.a = -p.a; hits++; }
          p.x = U.clamp(px / bw, 0, 1); p.y = U.clamp(py / bh, 0, 1);
          ctx.beginPath(); ctx.arc(x0 + p.x * bw, y0 + p.y * bh, 4, 0, 6.2832); ctx.fill();
        });
        collide += hits; accT += dt;
        if (accT > 0.5) { collRate = collide / accT; collide = 0; accT = 0; }
        /* penunjuk tekanan */
        const pr = P(), gx = W - 30, gy = y0, gh = bh;
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(gx, gy, 12, gh);
        const frac = U.clamp(pr / 30, 0, 1);
        const g = ctx.createLinearGradient(0, gy + gh, 0, gy);
        g.addColorStop(0, '#5eead4'); g.addColorStop(0.6, '#fbbf24'); g.addColorStop(1, '#fb7185');
        ctx.fillStyle = g; ctx.fillRect(gx, gy + gh * (1 - frac), 12, gh * frac);
        ctx.fillStyle = 'rgba(205,225,255,0.85)'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('P', gx + 6, gy - 5);
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(205,225,255,0.7)';
        ctx.fillText('tumbukan dinding ≈ ' + Math.round(collRate) + '/detik', x0 + 6, H - 6);
      }

      function drawGraph() {
        const ctx = gr.ctx, W = gr.W, H = gr.H;
        ctx.clearRect(0, 0, W, H);
        const L = 40, Rr = 10, Tp = 10, B = 30, pw = W - L - Rr, ph = H - Tp - B;
        const pstep = U.niceStep(Math.max(8, (n * R * T) / 2), 4);
        const pmax = Math.ceil(Math.max(8, (n * R * T) / 2) / pstep) * pstep; /* skala menyesuaikan tekanan di V terkecil */
        const X = (v) => L + ((v - 2) / (MAXV - 2)) * pw, Y = (p) => Tp + (1 - Math.min(p, pmax) / pmax) * ph;
        ctx.strokeStyle = 'rgba(120,150,210,0.2)'; ctx.fillStyle = 'rgba(190,205,240,0.85)'; ctx.font = '10px system-ui'; ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        for (let p = 0; p <= pmax + 1e-9; p += pstep) { ctx.beginPath(); ctx.moveTo(L, Y(p)); ctx.lineTo(L + pw, Y(p)); ctx.stroke(); ctx.fillText(U.fmt(p, 0), L - 4, Y(p) + 3); }
        ctx.textAlign = 'center';
        for (let v = 2; v <= MAXV; v += 2) { ctx.fillText(v, X(v), Tp + ph + 13); }
        ctx.fillText('V (L)', L + pw / 2, H - 3);
        ctx.save(); ctx.translate(10, Tp + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('P (atm)', 0, 0); ctx.restore();
        ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let v = 2; v <= MAXV + 0.01; v += 0.1) { const p = (n * R * T) / v; if (v === 2) ctx.moveTo(X(v), Y(p)); else ctx.lineTo(X(v), Y(p)); }
        ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0a1020'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(V), Y(P()), 6, 0, 6.2832); ctx.fill(); ctx.stroke();
      }

      const stop = U.loop((dt) => {
        drawBox(dt); drawGraph();
        root.querySelector('#r-p').textContent = U.fmt(P(), 2) + ' atm';
        root.querySelector('#r-v').textContent = U.fmt(V, 1) + ' L';
        root.querySelector('#r-t').textContent = U.fmt(T, 0) + ' K (' + U.fmt(T - 273.15, 0) + ' °C)';
        root.querySelector('#r-n').textContent = U.fmt(n, 1) + ' mol';
      });
      return () => { stop(); box.destroy(); gr.destroy(); };
    }
  });
})();
