/* Simulasi Fisika: gerak parabola, ayunan & pegas, bidang miring, rangkaian listrik, gelombang */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;
  const PLANETS = [['Bumi', 9.81], ['Bulan', 1.62], ['Mars', 3.71], ['Venus', 8.87], ['Jupiter', 24.79]];
  const planetSel = (id, def) => `<div class="srow"><label for="${id}">Gravitasi</label><select id="${id}">${PLANETS.map((p) => `<option value="${p[1]}"${p[0] === def ? ' selected' : ''}>${p[0]} (g = ${U.fmt(p[1], 2)} m/s²)</option>`).join('')}</select><span></span></div>`;
  const grid = (ctx, W, H, ox, oy, s, xmax, ymax) => {
    const step = U.niceStep(Math.max(xmax, 1), 7);
    ctx.font = '10px system-ui'; ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(120,150,210,0.18)'; ctx.fillStyle = 'rgba(190,205,240,0.8)'; ctx.textAlign = 'center';
    for (let x = 0; x * s <= W - ox; x += step) {
      ctx.beginPath(); ctx.moveTo(ox + x * s, 8); ctx.lineTo(ox + x * s, oy); ctx.stroke();
      ctx.fillText(U.fmt(x, step < 1 ? 1 : 0), ox + x * s, oy + 14);
    }
    ctx.textAlign = 'right';
    for (let y = 0; oy - y * s >= 8; y += step) {
      ctx.beginPath(); ctx.moveTo(ox, oy - y * s); ctx.lineTo(W - 8, oy - y * s); ctx.stroke();
      ctx.fillText(U.fmt(y, step < 1 ? 1 : 0), ox - 5, oy - y * s + 3);
    }
  };

  /* =====================  GERAK PARABOLA  ===================== */
  function simulate(v0, ang, h0, g, k) {
    const a = ang * Math.PI / 180, vx0 = v0 * Math.cos(a), vy0 = v0 * Math.sin(a);
    const pts = [];
    let dt, T;
    if (k <= 0) {
      T = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
      const N = 300; dt = T / N;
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
      T = t;
    }
    let H = h0;
    pts.forEach((p) => { if (p.y > H) H = p.y; });
    const last = pts[pts.length - 1];
    return { pts, dt, T, R: last.x, H, vend: Math.hypot(last.vx, last.vy) };
  }

  KF.register('proyektil', {
    title: 'Gerak Parabola',
    render(root) {
      root.innerHTML = `
        <h1>🎯 Gerak Parabola</h1>
        <p class="lead">Tembakkan bola dengan kecepatan dan sudut tertentu. Bandingkan jejak beberapa tembakan, ubah gravitasi planet, dan nyalakan hambatan udara untuk melihat jejak yang tidak lagi simetris.</p>
        <div class="sim-grid">
          <section class="card">
            <div id="cv"></div>
            <div class="readouts">
              <div class="stat"><span>Waktu terbang</span><b id="r-T">–</b></div>
              <div class="stat"><span>Jarak mendatar</span><b id="r-R">–</b></div>
              <div class="stat"><span>Tinggi maksimum</span><b id="r-H">–</b></div>
              <div class="stat"><span>Kecepatan mendarat</span><b id="r-v">–</b></div>
            </div>
            <p class="hint" id="cmp"></p>
          </section>
          <section class="card">
            <h2>Pengaturan</h2>
            ${U.slider('v0', 'Kecepatan awal', 5, 60, 1, 25, 'm/s', 0)}
            ${U.slider('ang', 'Sudut elevasi', 0, 90, 1, 45, '°', 0)}
            ${U.slider('h0', 'Tinggi awal', 0, 50, 1, 0, 'm', 0)}
            ${planetSel('g', 'Bumi')}
            <div class="row">
              <label class="inl"><input type="checkbox" id="drag"> Hambatan udara</label>
              <label class="inl"><input type="checkbox" id="vec" checked> Vektor kecepatan</label>
              <label class="inl">Kecepatan animasi
                <select id="spd"><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></label>
            </div>
            <div class="row">
              <button class="btn" id="fire">🚀 Tembak</button>
              <button class="btn ghost" id="clear">Hapus jejak</button>
            </div>
            <p class="hint">Rumus tanpa hambatan udara (mendarat di ketinggian awal):<br><code>T = 2v₀ sin θ / g</code> · <code>H = (v₀ sin θ)² / 2g</code> · <code>R = v₀² sin 2θ / g</code></p>
          </section>
        </div>`;
      const c = U.canvas(root.querySelector('#cv'), 0.62);
      let pred = null, shot = null, trails = [], ext = { x: 10, y: 5 };
      const KD = 0.012; /* koefisien hambatan per massa (1/m) */
      const colors = ['#4cc9f0', '#b388ff', '#5eead4', '#fbbf24', '#fb7185', '#a3e635'];
      const par = () => ({ v0: U.v(root, 'v0'), ang: U.v(root, 'ang'), h0: U.v(root, 'h0'), g: +root.querySelector('#g').value, k: root.querySelector('#drag').checked ? KD : 0 });

      function recompute() {
        const p = par();
        pred = simulate(p.v0, p.ang, p.h0, p.g, p.k);
        const nod = p.k ? simulate(p.v0, p.ang, p.h0, p.g, 0) : pred;
        pred.nod = nod;
        root.querySelector('#r-T').textContent = U.fmt(pred.T, 2) + ' s';
        root.querySelector('#r-R').textContent = U.fmt(pred.R, 1) + ' m';
        root.querySelector('#r-H').textContent = U.fmt(pred.H, 1) + ' m';
        root.querySelector('#r-v').textContent = U.fmt(pred.vend, 1) + ' m/s';
        root.querySelector('#cmp').textContent = p.k ? `Tanpa hambatan udara: jarak ${U.fmt(nod.R, 1)} m, tinggi maks ${U.fmt(nod.H, 1)} m, waktu ${U.fmt(nod.T, 2)} s — hambatan udara mengurangi ketiganya.` : '';
      }
      U.bind(root, recompute);
      ['g', 'drag'].forEach((id) => root.querySelector('#' + id).addEventListener('change', recompute));
      root.querySelector('#fire').addEventListener('click', () => {
        if (shot) trails.push(shot);
        if (trails.length > 5) trails.shift();
        const p = par(), r = simulate(p.v0, p.ang, p.h0, p.g, p.k);
        shot = { r, t: 0, col: colors[(trails.length + (shot ? 1 : 0)) % colors.length], par: p };
        ext.x = Math.max(ext.x, r.R); ext.y = Math.max(ext.y, r.H);
      });
      root.querySelector('#clear').addEventListener('click', () => { trails = []; shot = null; ext = { x: 10, y: 5 }; });
      recompute();

      function pathOf(ctx, r, ox, oy, s, upto) {
        ctx.beginPath();
        for (let i = 0; i < r.pts.length; i++) {
          if (upto !== undefined && r.pts[i].t > upto) break;
          const q = r.pts[i];
          if (i === 0) ctx.moveTo(ox + q.x * s, oy - q.y * s); else ctx.lineTo(ox + q.x * s, oy - q.y * s);
        }
      }
      function at(r, t) {
        const i = Math.min(r.pts.length - 1, Math.floor(t / r.dt));
        const a = r.pts[i], b = r.pts[Math.min(r.pts.length - 1, i + 1)];
        const f = b.t > a.t ? U.clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
        return { x: U.lerp(a.x, b.x, f), y: U.lerp(a.y, b.y, f), vx: U.lerp(a.vx, b.vx, f), vy: U.lerp(a.vy, b.vy, f) };
      }

      const stop = U.loop((dt) => {
        const ctx = c.ctx, W = c.W, H = c.H;
        ctx.clearRect(0, 0, W, H);
        const p = par();
        const xmax = Math.max(ext.x, pred.nod.R, pred.R, 10) * 1.08, ymax = Math.max(ext.y, pred.nod.H, p.h0, 5) * 1.2;
        const mx = 38, my = 26, s = Math.min((W - mx - 14) / xmax, (H - my - 12) / ymax);
        const ox = mx, oy = H - my;
        /* tanah digambar lebih dulu agar label sumbu-x tetap terlihat */
        ctx.fillStyle = '#16301f'; ctx.fillRect(0, oy, W, H - oy);
        ctx.strokeStyle = '#3f8f55'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
        grid(ctx, W, H, ox, oy, s, Math.max(xmax, ymax * (W / H)), ymax);
        /* prediksi (putus-putus) */
        ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; pathOf(ctx, pred, ox, oy, s); ctx.stroke();
        if (p.k) { ctx.strokeStyle = 'rgba(251,191,36,0.35)'; pathOf(ctx, pred.nod, ox, oy, s); ctx.stroke(); }
        ctx.setLineDash([]);
        /* jejak lama */
        trails.forEach((tr) => { ctx.strokeStyle = tr.col; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; pathOf(ctx, tr.r, ox, oy, s); ctx.stroke(); ctx.globalAlpha = 1; });
        /* menara & meriam */
        if (p.h0 > 0) { ctx.fillStyle = '#334a73'; ctx.fillRect(ox - 12, oy - p.h0 * s, 12, p.h0 * s); }
        const ca = p.ang * Math.PI / 180, cx = ox, cy = oy - p.h0 * s;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ca) * 30, cy - Math.sin(ca) * 30); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 6.2832); ctx.fill();
        /* tembakan aktif */
        if (shot) {
          const spd = +root.querySelector('#spd').value;
          shot.t = Math.min(shot.r.T, shot.t + dt * spd);
          ctx.strokeStyle = shot.col; ctx.lineWidth = 2.5; pathOf(ctx, shot.r, ox, oy, s, shot.t); ctx.stroke();
          const q = at(shot.r, shot.t);
          const bx = ox + q.x * s, by = oy - q.y * s;
          ctx.fillStyle = shot.col; ctx.beginPath(); ctx.arc(bx, by, 7, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
          if (root.querySelector('#vec').checked) {
            const vs = 2.2;
            U.arrow(ctx, bx, by, bx + q.vx * vs, by, '#fbbf24', 2);
            U.arrow(ctx, bx, by, bx, by - q.vy * vs, '#fb7185', 2);
            U.arrow(ctx, bx, by, bx + q.vx * vs, by - q.vy * vs, '#fff', 2);
            ctx.fillStyle = '#fbbf24'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('vₓ', bx + q.vx * vs + 4, by + 12);
            ctx.fillStyle = '#fb7185'; ctx.fillText('v_y', bx + 6, by - q.vy * vs);
          }
          ctx.fillStyle = 'rgba(230,240,255,0.9)'; ctx.font = '12px system-ui'; ctx.textAlign = 'left';
          ctx.fillText(`t = ${U.fmt(shot.t, 2)} s   x = ${U.fmt(q.x, 1)} m   y = ${U.fmt(q.y, 1)} m`, 10, 18);
        }
      });
      return () => { stop(); c.destroy(); };
    }
  });

  /* =====================  AYUNAN & PEGAS  ===================== */
  KF.register('ayunan', {
    title: 'Ayunan & Pegas',
    render(root) {
      root.innerHTML = `
        <h1>⏱️ Ayunan &amp; Pegas</h1>
        <p class="lead">Dua contoh getaran harmonik. Tarik beban dengan mouse atau jari untuk memberi simpangan awal, lalu lihat periode, grafik simpangan, dan perubahan energi.</p>
        <div class="chips" style="margin:6px 0 14px"><button class="chip on" id="m-b">Bandul (ayunan)</button><button class="chip" id="m-s">Pegas–massa</button></div>
        <div class="sim-grid">
          <section class="card"><div id="cv"></div>
            <div class="readouts" id="ro"></div>
            <div class="row"><button class="btn" id="pp">⏸ Jeda</button><button class="btn ghost" id="rs">↺ Ulang dari simpangan awal</button></div>
          </section>
          <section class="card"><h2>Pengaturan</h2><div id="ctl"></div><p class="hint" id="note"></p></section>
        </div>`;
      const c = U.canvas(root.querySelector('#cv'), 0.9);
      let mode = 'b', paused = false, t = 0, q = 0, p = 0, hist = [], histT = 0, lastUp = null, tMeas = null, E0 = 1, drag = false;
      const WIN = 8;

      function controls() {
        const ctl = root.querySelector('#ctl');
        if (mode === 'b') {
          ctl.innerHTML = U.slider('L', 'Panjang tali (L)', 0.3, 3, 0.1, 1.5, 'm') + U.slider('m', 'Massa beban', 0.1, 5, 0.1, 1, 'kg') +
            planetSel('g', 'Bumi') + U.slider('a0', 'Sudut awal', 5, 80, 1, 30, '°', 0) + U.slider('b', 'Redaman', 0, 1, 0.05, 0, '1/s', 2);
          root.querySelector('#note').innerHTML = 'Untuk sudut kecil: <code>T = 2π√(L/g)</code>. Periode tidak bergantung pada massa! Coba sudut awal besar (≈ 80°) dan lihat periode terukur sedikit lebih panjang dari rumus.';
        } else {
          ctl.innerHTML = U.slider('k', 'Konstanta pegas (k)', 5, 100, 1, 30, 'N/m', 0) + U.slider('m', 'Massa beban', 0.1, 5, 0.1, 1, 'kg') +
            U.slider('a0', 'Simpangan awal', 0.05, 0.5, 0.01, 0.3, 'm', 2) + U.slider('b', 'Redaman', 0, 3, 0.05, 0, 'N·s/m', 2);
          root.querySelector('#note').innerHTML = 'Periode pegas: <code>T = 2π√(m/k)</code>. Pegas yang lebih kaku (k besar) atau beban lebih ringan bergetar lebih cepat. Gravitasi hanya menggeser titik setimbang.';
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

      /* geometri */
      function geo() {
        const W = c.W, H = c.H, ah = H * 0.6;
        return { W, H, ah, cx: W * 0.36, top: 18, gy: H * 0.65, gh: H * 0.27 };
      }
      function bobPos() {
        const G = geo(), a = prm();
        if (mode === 'b') {
          const Lpx = (a.L / 3) * (G.ah - 50);
          return { x: G.cx + Math.sin(q) * Lpx, y: G.top + Math.cos(q) * Lpx, Lpx };
        }
        const pxm = G.ah * 0.5 * 1.0, yEq = G.top + G.ah * 0.58;
        return { x: G.cx, y: yEq + q * pxm, pxm, yEq };
      }
      c.cv.addEventListener('pointerdown', (e) => {
        const m = c.pos(e), b = bobPos();
        if (Math.hypot(m.x - b.x, m.y - b.y) < 34) { drag = true; c.cv.setPointerCapture(e.pointerId); }
      });
      c.cv.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const m = c.pos(e), G = geo();
        if (mode === 'b') q = U.clamp(Math.atan2(m.x - G.cx, m.y - G.top), -1.45, 1.45);
        else { const b = bobPos(); q = U.clamp((m.y - b.yEq) / b.pxm, -0.55, 0.55); }
        p = 0; lastUp = null; tMeas = null; energyRef();
      });
      const up = () => { drag = false; };
      c.cv.addEventListener('pointerup', up); c.cv.addEventListener('pointercancel', up);

      function draw() {
        const ctx = c.ctx, G = geo(), a = prm();
        ctx.clearRect(0, 0, G.W, G.H);
        /* langit-langit */
        ctx.fillStyle = '#334a73'; ctx.fillRect(G.cx - 60, 0, 120, G.top - 6);
        const b = bobPos();
        if (mode === 'b') {
          ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.moveTo(G.cx, G.top); ctx.lineTo(G.cx, G.top + b.Lpx + 16); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = '#d7e3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.cx, G.top); ctx.lineTo(b.x, b.y); ctx.stroke();
          const r = 11 + a.m * 3.2;
          ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(G.cx, G.top, 4, 0, 6.2832); ctx.fill();
        } else {
          const yb = b.y - 20;
          ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(G.cx - 70, b.yEq); ctx.lineTo(G.cx + 70, b.yEq); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(205,225,255,0.7)'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('titik setimbang', G.cx + 74, b.yEq + 3);
          const n = 12, len = Math.max(20, yb - G.top);
          ctx.strokeStyle = '#d7e3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.cx, G.top);
          for (let i = 1; i <= n; i++) ctx.lineTo(G.cx + (i % 2 ? 1 : -1) * 16, G.top + (len * i) / (n + 1));
          ctx.lineTo(G.cx, yb); ctx.stroke();
          const w = 36 + a.m * 6;
          ctx.fillStyle = '#b388ff'; U.roundRect(ctx, G.cx - w / 2, yb, w, 40, 6); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        }
        /* batang energi */
        const e = energy(), bx = G.W * 0.74, bw = 30, bh = G.ah - 50, by = G.top + 6;
        ctx.font = '10px system-ui'; ctx.textAlign = 'center';
        [['Ek', e.ek, '#4cc9f0'], ['Ep', e.ep, '#fbbf24'], ['Total', e.ek + e.ep, '#e9effd']].forEach((row, i) => {
          const x = bx + i * (bw + 8), hh = U.clamp(row[1] / E0, 0, 1.05) * bh;
          ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, by, bw, bh);
          ctx.fillStyle = row[2]; ctx.fillRect(x, by + bh - hh, bw, hh);
          ctx.fillStyle = 'rgba(205,225,255,0.85)'; ctx.fillText(row[0], x + bw / 2, by + bh + 13);
        });
        ctx.fillText('Energi (relatif)', bx + (3 * (bw + 8) - 8) / 2, by - 3);
        /* grafik simpangan */
        const gx = 44, gw = G.W - gx - 14, gy = G.gy, gh = G.gh;
        ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = 'rgba(120,150,210,0.3)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
        ctx.strokeRect(gx, gy, gw, gh);
        const amp = mode === 'b' ? (U.v(root, 'a0') * Math.PI) / 180 : U.v(root, 'a0');
        ctx.fillStyle = 'rgba(190,205,240,0.85)'; ctx.textAlign = 'right'; ctx.font = '10px system-ui';
        ctx.fillText(mode === 'b' ? U.fmt(U.v(root, 'a0'), 0) + '°' : U.fmt(amp, 2) + ' m', gx - 4, gy + 9);
        ctx.fillText('0', gx - 4, gy + gh / 2 + 3);
        ctx.textAlign = 'center'; ctx.fillText('waktu → (jendela ' + WIN + ' s)', gx + gw / 2, gy + gh + 13);
        ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2; ctx.beginPath();
        const t1 = t, t0 = t - WIN;
        hist.forEach((h2, i) => {
          const x = gx + ((h2[0] - t0) / WIN) * gw, y = gy + gh / 2 - (h2[1] / amp) * (gh / 2 - 4);
          if (h2[0] < t0) return;
          if (!i || hist[i - 1][0] < t0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      function readouts() {
        const a = prm();
        const Tth = mode === 'b' ? 2 * Math.PI * Math.sqrt(a.L / a.g) : 2 * Math.PI * Math.sqrt(a.m / a.k);
        const e = energy();
        root.querySelector('#ro').innerHTML =
          `<div class="stat"><span>T teori (sudut kecil)</span><b>${U.fmt(Tth, 3)} s</b></div>` +
          `<div class="stat"><span>T terukur</span><b>${tMeas ? U.fmt(tMeas, 3) + ' s' : '… menunggu'}</b></div>` +
          `<div class="stat"><span>Frekuensi f</span><b>${U.fmt(1 / Tth, 3)} Hz</b></div>` +
          `<div class="stat"><span>Energi total</span><b>${U.fmt(e.ek + e.ep, 3)} J</b></div>`;
      }

      function setMode(m) {
        mode = m;
        root.querySelector('#m-b').classList.toggle('on', m === 'b');
        root.querySelector('#m-s').classList.toggle('on', m === 's');
        controls(); reset();
      }
      root.querySelector('#m-b').addEventListener('click', () => setMode('b'));
      root.querySelector('#m-s').addEventListener('click', () => setMode('s'));
      root.querySelector('#pp').addEventListener('click', (e) => { paused = !paused; e.target.textContent = paused ? '▶ Lanjut' : '⏸ Jeda'; });
      root.querySelector('#rs').addEventListener('click', reset);
      setMode('b');

      const stop = U.loop((dt) => {
        if (!paused && !drag) {
          const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
          for (let i = 0; i < n; i++) step(h);
        }
        histT += dt;
        if (histT >= 0.02 && !paused) { histT = 0; hist.push([t, q]); if (hist.length > WIN / 0.02 + 20) hist.shift(); }
        draw(); readouts();
      });
      return () => { stop(); c.destroy(); };
    }
  });

  /* =====================  BIDANG MIRING & GAYA  ===================== */
  KF.register('gaya', {
    title: 'Bidang Miring & Gaya',
    render(root) {
      root.innerHTML = `
        <h1>📐 Bidang Miring &amp; Gaya</h1>
        <p class="lead">Pelajari hukum Newton dan gesekan. Atur sudut, massa, koefisien gesek, dan gaya dorong, lalu lepaskan balok. Apakah ia diam, naik, atau meluncur turun?</p>
        <div class="sim-grid">
          <section class="card"><div id="cv"></div>
            <div class="readouts" id="ro"></div>
            <p id="status" style="margin:10px 0 0"></p>
          </section>
          <section class="card"><h2>Pengaturan</h2>
            ${U.slider('m', 'Massa balok', 0.5, 20, 0.5, 5, 'kg')}
            ${U.slider('th', 'Sudut bidang', 0, 70, 1, 30, '°', 0)}
            ${U.slider('us', 'μs (gesekan statis)', 0, 1, 0.05, 0.5, '', 2)}
            ${U.slider('uk', 'μk (gesekan kinetis)', 0, 1, 0.05, 0.3, '', 2)}
            ${U.slider('F', 'Gaya dorong (+ naik)', -60, 60, 1, 0, 'N', 0)}
            <div class="row"><button class="btn" id="go">▶ Lepaskan</button><button class="btn ghost" id="rs">↺ Kembalikan</button></div>
            <p class="hint">Komponen berat: <code>W∥ = mg sin θ</code> (sejajar bidang) dan <code>W⊥ = mg cos θ</code> (tegak lurus, diimbangi gaya normal N). Gesekan statis: <code>fs ≤ μs·N</code>; gesekan kinetis: <code>fk = μk·N</code>. Balok baru bergerak jika gaya total sejajar bidang melebihi <code>μs·N</code>.</p>
          </section>
        </div>`;
      const c = U.canvas(root.querySelector('#cv'), 0.62);
      const G = 9.81, LS = 6;
      let s = 3, v = 0, running = false, fr = 0, a = 0, status = '';
      U.bind(root, () => { if (!running) { s = 3; v = 0; } });
      root.querySelector('#go').addEventListener('click', () => { running = true; });
      root.querySelector('#rs').addEventListener('click', () => { running = false; s = 3; v = 0; });

      function physics(dt) {
        const m = U.v(root, 'm'), th = U.v(root, 'th') * Math.PI / 180, us = U.v(root, 'us'), uk = U.v(root, 'uk'), F = U.v(root, 'F');
        const W = m * G, Wp = W * Math.sin(th), N = W * Math.cos(th);
        const net = F - Wp;
        if (!running) { /* pratinjau gaya */
          if (Math.abs(net) <= us * N) { a = 0; fr = -net; status = 'Diam — gesekan statis menahan balok.'; }
          else { const d = Math.sign(net); a = (net - d * uk * N) / m; fr = -d * uk * N; status = d > 0 ? 'Akan bergerak naik bidang.' : 'Akan meluncur turun.'; }
          return { m, th, W, Wp, N, F, us, uk };
        }
        if (Math.abs(v) < 1e-6) {
          if (Math.abs(net) <= us * N) { a = 0; v = 0; fr = -net; status = 'Diam — gesekan statis (fs = ' + U.fmt(Math.abs(fr), 1) + ' N ≤ μs·N = ' + U.fmt(us * N, 1) + ' N).'; }
          else { const d = Math.sign(net); fr = -d * uk * N; a = (net + fr) / m; status = (d > 0 ? 'Bergerak naik' : 'Meluncur turun') + ' — gesekan kinetis fk = μk·N.'; }
        } else {
          const d = Math.sign(v); fr = -d * uk * N; a = (net + fr) / m;
          status = (d > 0 ? 'Bergerak naik' : 'Meluncur turun') + ' — gesekan kinetis fk = μk·N.';
        }
        const vOld = v;
        v += a * dt;
        if (vOld !== 0 && vOld * v < 0) v = 0; /* gesekan menghentikan, bukan membalikkan */
        s += v * dt;
        if (s <= 0) { s = 0; if (v < 0) v = 0; }
        if (s >= LS) { s = LS; if (v > 0) v = 0; }
        if ((s <= 0 && net < 0) || (s >= LS && net > 0)) { v = 0; a = 0; status = 'Balok berhenti di ujung bidang.'; }
        return { m, th, W, Wp, N, F, us, uk };
      }

      const stop = U.loop((dt) => {
        const P = physics(dt);
        const ctx = c.ctx, Wd = c.W, Hd = c.H;
        ctx.clearRect(0, 0, Wd, Hd);
        const gy = Hd * 0.88, sx = Wd * 0.1, cos = Math.cos(P.th), sin = Math.sin(P.th);
        const Lpx = Math.min((Wd * 0.7) / Math.max(cos, 0.35), (Hd * 0.62) / Math.max(sin, 0.01));
        const u = [cos, -sin], nrm = [-sin, -cos];
        ctx.fillStyle = '#16301f'; ctx.fillRect(0, gy, Wd, Hd - gy);
        ctx.fillStyle = '#26385e'; ctx.strokeStyle = '#4b6aa8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + u[0] * Lpx, gy); ctx.lineTo(sx + u[0] * Lpx, gy + u[1] * Lpx); ctx.closePath(); ctx.fill(); ctx.stroke();
        /* busur sudut */
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx + u[0] * Lpx, gy, 34, Math.PI, Math.PI + P.th, false); ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.font = '12px system-ui'; ctx.textAlign = 'right'; ctx.fillText('θ = ' + U.fmt(P.th * 180 / Math.PI, 0) + '°', sx + u[0] * Lpx - 38, gy - 6);
        /* balok */
        const bs = 38, dist = (s / LS) * Lpx;
        const px = sx + u[0] * dist, py = gy + u[1] * dist;
        const cxb = px + nrm[0] * (bs / 2), cyb = py + nrm[1] * (bs / 2);
        ctx.save(); ctx.translate(cxb, cyb); ctx.rotate(-P.th);
        ctx.fillStyle = '#b388ff'; ctx.fillRect(-bs / 2, -bs / 2, bs, bs); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(-bs / 2, -bs / 2, bs, bs);
        ctx.restore();
        /* vektor gaya */
        const sc = 80 / Math.max(P.W, Math.abs(P.F), 1);
        const vec = (dx, dy, mag, col, label, dash) => {
          if (mag < 0.05) return;
          const x2 = cxb + dx * mag * sc, y2 = cyb + dy * mag * sc;
          if (dash) ctx.setLineDash([4, 3]);
          U.arrow(ctx, cxb, cyb, x2, y2, col, 2.2); ctx.setLineDash([]);
          ctx.fillStyle = col; ctx.font = '11px system-ui'; ctx.textAlign = 'center';
          ctx.fillText(label, x2 + dx * 12, y2 + dy * 12 + 3);
        };
        vec(0, 1, P.W, '#fb7185', 'W');
        vec(nrm[0], nrm[1], P.N, '#5eead4', 'N'); /* normal: tegak lurus bidang, menjauhi permukaan */
        vec(-u[0], -u[1], P.Wp, 'rgba(251,113,133,0.8)', 'W∥', true);
        if (Math.abs(P.F) > 0.05) vec(u[0] * Math.sign(P.F), u[1] * Math.sign(P.F), Math.abs(P.F), '#60a5fa', 'F');
        if (Math.abs(fr) > 0.05) vec(u[0] * Math.sign(fr), u[1] * Math.sign(fr), Math.abs(fr), '#fbbf24', 'f');
        root.querySelector('#ro').innerHTML =
          `<div class="stat"><span>Berat W = mg</span><b>${U.fmt(P.W, 1)} N</b></div>` +
          `<div class="stat"><span>W∥ = mg sin θ</span><b>${U.fmt(P.Wp, 1)} N</b></div>` +
          `<div class="stat"><span>N = mg cos θ</span><b>${U.fmt(P.N, 1)} N</b></div>` +
          `<div class="stat"><span>Gesekan f</span><b>${U.fmt(Math.abs(fr), 1)} N</b></div>` +
          `<div class="stat"><span>Percepatan a (+ = naik bidang)</span><b>${U.fmt(a, 2)} m/s²</b></div>` +
          `<div class="stat"><span>Kecepatan v (+ = naik bidang)</span><b>${U.fmt(v, 2)} m/s</b></div>`;
        root.querySelector('#status').innerHTML = '<b>' + (running ? 'Status' : 'Pratinjau') + ':</b> ' + status;
      });
      return () => { stop(); c.destroy(); };
    }
  });

  /* =====================  RANGKAIAN LISTRIK  ===================== */
  KF.register('listrik', {
    title: 'Rangkaian Listrik',
    render(root) {
      root.innerHTML = `
        <h1>🔌 Rangkaian Listrik &amp; Hukum Ohm</h1>
        <p class="lead">Ubah tegangan baterai dan hambatan, lalu bandingkan susunan seri dan paralel. Titik yang bergerak menunjukkan arah arus listrik konvensional (dari kutub positif); makin cepat berarti makin besar arusnya.</p>
        <div class="chips" style="margin:6px 0 14px"><button class="chip on" id="m-s">Seri</button><button class="chip" id="m-p">Paralel</button></div>
        <div class="sim-grid">
          <section class="card"><div id="cv"></div><div class="readouts" id="ro"></div></section>
          <section class="card"><h2>Pengaturan</h2>
            ${U.slider('V', 'Tegangan baterai', 1, 24, 0.5, 12, 'V')}
            ${U.slider('R1', 'Hambatan R₁', 1, 200, 1, 40, 'Ω', 0)}
            ${U.slider('R2', 'Hambatan R₂', 1, 200, 1, 60, 'Ω', 0)}
            <p class="hint" id="law"></p>
            <h3 style="margin-top:12px">Grafik V–I untuk R₁</h3><div id="gr"></div>
          </section>
        </div>`;
      const c = U.canvas(root.querySelector('#cv'), 0.62);
      const g = U.canvas(root.querySelector('#gr'), 0.6);
      let mode = 's', dots = [0, 0];
      U.bind(root);
      const setMode = (m) => { mode = m; root.querySelector('#m-s').classList.toggle('on', m === 's'); root.querySelector('#m-p').classList.toggle('on', m === 'p'); };
      root.querySelector('#m-s').addEventListener('click', () => setMode('s'));
      root.querySelector('#m-p').addEventListener('click', () => setMode('p'));

      function calc() {
        const V = U.v(root, 'V'), R1 = U.v(root, 'R1'), R2 = U.v(root, 'R2');
        if (mode === 's') { const Rt = R1 + R2, I = V / Rt; return { V, R1, R2, Rt, I, I1: I, I2: I, V1: I * R1, V2: I * R2 }; }
        const Rt = (R1 * R2) / (R1 + R2), I1 = V / R1, I2 = V / R2;
        return { V, R1, R2, Rt, I: I1 + I2, I1, I2, V1: V, V2: V };
      }
      /* sepanjang jalur tertutup berupa titik-titik (koordinat 0..1) */
      function pathPoints(pts, W, H) { return pts.map((p) => [p[0] * W, p[1] * H]); }
      function along(poly, d) {
        let tot = 0; const seg = [];
        for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); tot += l; }
        d = ((d % tot) + tot) % tot;
        for (let i = 0; i < poly.length; i++) {
          if (d <= seg[i]) { const a = poly[i], b = poly[(i + 1) % poly.length], f = d / (seg[i] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
          d -= seg[i];
        }
        return poly[0];
      }
      function resistor(ctx, x, y, w, h, vertical, label, glow) {
        ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2);
        ctx.fillStyle = `rgba(251,113,60,${0.15 + glow * 0.75})`; ctx.strokeStyle = '#e9effd'; ctx.lineWidth = 2;
        U.roundRect(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#e9effd'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(label, x, vertical ? y + 4 : y - h / 2 - 6);
      }

      const stop = U.loop((dt) => {
        const ctx = c.ctx, W = c.W, H = c.H, r = calc();
        ctx.clearRect(0, 0, W, H);
        /* jalur (+ di atas baterai, arus keluar dari + ) */
        let loops;
        if (mode === 's') {
          loops = [{ pts: [[0.12, 0.5], [0.12, 0.2], [0.88, 0.2], [0.88, 0.8], [0.12, 0.8]], I: r.I }];
        } else {
          loops = [{ pts: [[0.12, 0.5], [0.12, 0.2], [0.42, 0.2], [0.42, 0.8], [0.12, 0.8]], I: r.I1 }, { pts: [[0.12, 0.5], [0.12, 0.2], [0.78, 0.2], [0.78, 0.8], [0.12, 0.8]], I: r.I2 }];
        }
        /* kawat */
        ctx.strokeStyle = '#7f93c4'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        const wire = (pts) => { ctx.beginPath(); pts.forEach((p, i) => { if (i) ctx.lineTo(p[0] * W, p[1] * H); else ctx.moveTo(p[0] * W, p[1] * H); }); ctx.stroke(); };
        if (mode === 's') { wire([[0.12, 0.5], [0.12, 0.2], [0.88, 0.2], [0.88, 0.8], [0.12, 0.8], [0.12, 0.5]]); }
        else { wire([[0.12, 0.5], [0.12, 0.2], [0.78, 0.2], [0.78, 0.8], [0.12, 0.8], [0.12, 0.5]]); wire([[0.42, 0.2], [0.42, 0.8]]); }
        /* titik arus */
        loops.forEach((lp, i) => {
          const poly = pathPoints(lp.pts, W, H);
          let tot = 0; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length]; tot += Math.hypot(b[0] - a[0], b[1] - a[1]); }
          dots[i] = (dots[i] + dt * Math.min(260, lp.I * 140)) % 1e6;
          const gap = 26, count = Math.floor(tot / gap);
          ctx.fillStyle = i ? '#b388ff' : '#fbbf24';
          for (let k = 0; k < count; k++) { const q = along(poly, dots[i] + k * gap); ctx.beginPath(); ctx.arc(q[0], q[1], 3.4, 0, 6.2832); ctx.fill(); }
        });
        /* baterai */
        ctx.fillStyle = '#0a1226'; ctx.fillRect(W * 0.12 - 22, H * 0.5 - 22, 44, 44);
        ctx.strokeStyle = '#e9effd'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W * 0.12 - 18, H * 0.5 - 6); ctx.lineTo(W * 0.12 + 18, H * 0.5 - 6); ctx.stroke();
        ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W * 0.12 - 9, H * 0.5 + 8); ctx.lineTo(W * 0.12 + 9, H * 0.5 + 8); ctx.stroke();
        ctx.fillStyle = '#e9effd'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'left';
        ctx.fillText('+', W * 0.12 + 22, H * 0.5 - 4); ctx.fillText('−', W * 0.12 + 22, H * 0.5 + 14);
        ctx.fillText(U.fmt(r.V, 1) + ' V', W * 0.12 + 26, H * 0.5 + 34);
        /* resistor */
        const p1 = r.V1 * r.I1, p2 = r.V2 * r.I2, pmax = Math.max(p1, p2, 0.001);
        if (mode === 's') {
          resistor(ctx, W * 0.5, H * 0.2, 90, 26, false, 'R₁ = ' + r.R1 + ' Ω', p1 / pmax);
          resistor(ctx, W * 0.5, H * 0.8, 90, 26, false, 'R₂ = ' + r.R2 + ' Ω', p2 / pmax);
        } else {
          resistor(ctx, W * 0.42, H * 0.5, 80, 26, true, 'R₁ = ' + r.R1 + ' Ω', p1 / pmax);
          resistor(ctx, W * 0.78, H * 0.5, 80, 26, true, 'R₂ = ' + r.R2 + ' Ω', p2 / pmax);
        }
        root.querySelector('#ro').innerHTML =
          `<div class="stat"><span>R total</span><b>${U.fmt(r.Rt, 1)} Ω</b></div>` +
          `<div class="stat"><span>Arus total I</span><b>${U.fmt(r.I * 1000, 0)} mA</b></div>` +
          `<div class="stat"><span>R₁: V · I</span><b>${U.fmt(r.V1, 1)} V · ${U.fmt(r.I1 * 1000, 0)} mA</b></div>` +
          `<div class="stat"><span>R₂: V · I</span><b>${U.fmt(r.V2, 1)} V · ${U.fmt(r.I2 * 1000, 0)} mA</b></div>` +
          `<div class="stat"><span>Daya total</span><b>${U.fmt(r.V * r.I, 2)} W</b></div>`;
        root.querySelector('#law').innerHTML = mode === 's'
          ? `Seri: arus sama di semua komponen, <code>R = R₁ + R₂</code>; tegangan terbagi: ${U.fmt(r.V1, 1)} V + ${U.fmt(r.V2, 1)} V = ${U.fmt(r.V, 1)} V. Hukum Ohm: <code>V = I·R</code>.`
          : `Paralel: tegangan sama di tiap cabang, <code>1/R = 1/R₁ + 1/R₂</code>; arus terbagi: ${U.fmt(r.I1 * 1000, 0)} mA + ${U.fmt(r.I2 * 1000, 0)} mA = ${U.fmt(r.I * 1000, 0)} mA. R total lebih kecil daripada hambatan terkecil.`;

        /* grafik V–I untuk R1 */
        const gx = g.ctx, gw = g.W, gh = g.H, L = 40, B = 28, T = 10, Rr = 10;
        gx.clearRect(0, 0, gw, gh);
        const Imax = 24 / r.R1, X = (i) => L + (i / Imax) * (gw - L - Rr), Y = (v) => T + (1 - v / 24) * (gh - T - B);
        gx.strokeStyle = 'rgba(120,150,210,0.2)'; gx.fillStyle = 'rgba(190,205,240,0.85)'; gx.font = '10px system-ui'; gx.lineWidth = 1; gx.textAlign = 'right';
        for (let v = 0; v <= 24; v += 6) { gx.beginPath(); gx.moveTo(L, Y(v)); gx.lineTo(gw - Rr, Y(v)); gx.stroke(); gx.fillText(v, L - 4, Y(v) + 3); }
        gx.textAlign = 'center'; gx.fillText('I (A)', gw / 2, gh - 3);
        gx.save(); gx.translate(10, T + (gh - T - B) / 2); gx.rotate(-Math.PI / 2); gx.fillText('V (volt)', 0, 0); gx.restore();
        gx.strokeStyle = '#4cc9f0'; gx.lineWidth = 2.5; gx.beginPath(); gx.moveTo(X(0), Y(0)); gx.lineTo(X(Imax), Y(24)); gx.stroke();
        gx.fillStyle = '#fff'; gx.strokeStyle = '#0a1020'; gx.lineWidth = 2; gx.beginPath(); gx.arc(X(r.I1), Y(r.V1), 6, 0, 6.2832); gx.fill(); gx.stroke();
        gx.fillStyle = 'rgba(190,205,240,0.85)'; gx.textAlign = 'left'; gx.fillText('kemiringan = R₁ = ' + r.R1 + ' Ω', L + 8, T + 14);
      });
      return () => { stop(); c.destroy(); g.destroy(); };
    }
  });

  /* =====================  GELOMBANG  ===================== */
  KF.register('gelombang', {
    title: 'Gelombang',
    render(root) {
      root.innerHTML = `
        <h1>🌊 Gelombang</h1>
        <p class="lead">Selidiki hubungan <code>v = λ · f</code>. Beralih antara gelombang transversal, longitudinal (seperti bunyi), superposisi dua gelombang, dan gelombang berdiri.</p>
        <div class="chips" id="modes" style="margin:6px 0 14px">
          <button class="chip on" data-m="tr">Transversal</button><button class="chip" data-m="lo">Longitudinal (bunyi)</button>
          <button class="chip" data-m="su">Superposisi</button><button class="chip" data-m="st">Gelombang berdiri</button></div>
        <div class="sim-grid">
          <section class="card"><div id="cv"></div><div class="readouts" id="ro"></div></section>
          <section class="card"><h2>Pengaturan</h2>
            ${U.slider('A', 'Amplitudo (A)', 0.1, 1, 0.05, 0.6, 'm', 2)}
            ${U.slider('f', 'Frekuensi (f)', 0.2, 3, 0.1, 1, 'Hz', 1)}
            ${U.slider('lam', 'Panjang gelombang (λ)', 1, 6, 0.1, 3, 'm', 1)}
            <div id="w2">
              ${U.slider('A2', 'Amplitudo gelombang 2', 0.1, 1, 0.05, 0.4, 'm', 2)}
              ${U.slider('f2', 'Frekuensi gelombang 2', 0.2, 3, 0.1, 1.2, 'Hz', 1)}
              ${U.slider('ph', 'Beda fase', 0, 360, 5, 0, '°', 0)}
            </div>
            <div class="row"><button class="btn" id="pp">⏸ Jeda</button></div>
            <p class="hint" id="exp"></p>
          </section>
        </div>`;
      const c = U.canvas(root.querySelector('#cv'), 0.55);
      let mode = 'tr', t = 0, paused = false;
      U.bind(root);
      const LEN = 12;
      const exps = {
        tr: 'Partikel medium bergetar <b>tegak lurus</b> arah rambat. Satu panjang gelombang menempuh satu periode: <code>v = λ·f</code>.',
        lo: 'Partikel bergetar <b>sejajar</b> arah rambat sehingga membentuk daerah rapat (kompresi) dan renggang. Bunyi di udara adalah gelombang longitudinal.',
        su: 'Simpangan total adalah jumlah kedua gelombang (prinsip superposisi). Jika frekuensi hampir sama, muncul pelayangan: amplitudo membesar dan mengecil bergantian.',
        st: 'Dua gelombang yang sama berjalan berlawanan arah membentuk gelombang berdiri: ada <b>simpul</b> (selalu diam, jarak λ/2) dan <b>perut</b> (amplitudo maksimum).'
      };
      function setMode(m) {
        mode = m;
        root.querySelectorAll('#modes .chip').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
        root.querySelector('#w2').classList.toggle('hidden', m !== 'su');
        root.querySelector('#exp').innerHTML = exps[m];
      }
      root.querySelector('#modes').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) setMode(b.dataset.m); });
      root.querySelector('#pp').addEventListener('click', (e) => { paused = !paused; e.target.textContent = paused ? '▶ Lanjut' : '⏸ Jeda'; });
      setMode('tr');

      const stop = U.loop((dt) => {
        if (!paused) t += dt;
        const ctx = c.ctx, W = c.W, H = c.H;
        ctx.clearRect(0, 0, W, H);
        const A = U.v(root, 'A'), f = U.v(root, 'f'), lam = U.v(root, 'lam'), k = 2 * Math.PI / lam, w = 2 * Math.PI * f, v = lam * f;
        const mx = 16, pw = W - 2 * mx, my = H / 2, sy = H * 0.38 / 1.8; /* 1 m = sy px */
        const X = (x) => mx + (x / LEN) * pw;
        ctx.strokeStyle = 'rgba(120,150,210,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(W - mx, my); ctx.stroke();
        let A2 = 0, f2 = 0, ph = 0;
        if (mode === 'tr') {
          ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 3; ctx.beginPath();
          for (let i = 0; i <= 300; i++) { const x = (i / 300) * LEN, y = A * Math.sin(k * x - w * t); if (i) ctx.lineTo(X(x), my - y * sy); else ctx.moveTo(X(x), my - y * sy); }
          ctx.stroke();
          for (let x = 0; x <= LEN; x += 0.5) { const y = A * Math.sin(k * x - w * t); ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(X(x), my - y * sy, 3.5, 0, 6.2832); ctx.fill(); }
          /* penanda λ dan A */
          const x0 = 0.3 + ((Math.PI / 2 + w * t) / k) % lam; const xa = x0 < LEN - lam ? x0 : x0 - lam;
          if (xa >= 0 && xa + lam <= LEN) {
            const yy = my - A * sy - 12;
            ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(xa), yy); ctx.lineTo(X(xa + lam), yy); ctx.stroke();
            ctx.fillStyle = '#5eead4'; ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('λ = ' + U.fmt(lam, 1) + ' m', X(xa + lam / 2), yy - 4);
          }
        } else if (mode === 'lo') {
          const n = 90, amp = Math.min(A, 1) * 0.25 * lam;
          for (let i = 0; i < n; i++) {
            const x0 = ((i + 0.5) / n) * LEN, d = amp * Math.sin(k * x0 - w * t), x = x0 + d;
            const dens = 1 - (amp * k) * Math.cos(k * x0 - w * t); /* kerapatan relatif */
            ctx.fillStyle = U.rgba(U.mix([76, 201, 240], [251, 113, 133], U.clamp((1 / Math.max(dens, 0.2) - 0.6) / 1.4, 0, 1)), 0.95);
            ctx.fillRect(X(x) - 1.5, my - 40, 3, 80);
          }
          ctx.fillStyle = 'rgba(205,225,255,0.8)'; ctx.font = '11px system-ui'; ctx.textAlign = 'left';
          ctx.fillText('merah = rapat (kompresi) · biru = renggang', mx, H - 8);
        } else if (mode === 'su') {
          A2 = U.v(root, 'A2'); f2 = U.v(root, 'f2'); ph = U.v(root, 'ph') * Math.PI / 180;
          const kk2 = (2 * Math.PI * f2) / v, ww2 = 2 * Math.PI * f2;
          const draw = (fn, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 300; i++) { const x = (i / 300) * LEN, y = fn(x); if (i) ctx.lineTo(X(x), my - y * sy); else ctx.moveTo(X(x), my - y * sy); } ctx.stroke(); };
          draw((x) => A * Math.sin(k * x - w * t), 'rgba(76,201,240,0.7)', 1.5);
          draw((x) => A2 * Math.sin(kk2 * x - ww2 * t + ph), 'rgba(251,146,60,0.7)', 1.5);
          draw((x) => A * Math.sin(k * x - w * t) + A2 * Math.sin(kk2 * x - ww2 * t + ph), '#e9effd', 3);
          ctx.font = '11px system-ui'; ctx.textAlign = 'left';
          ctx.fillStyle = '#4cc9f0'; ctx.fillText('gelombang 1', mx, 16); ctx.fillStyle = '#fb923c'; ctx.fillText('gelombang 2 (λ₂ = ' + U.fmt(v / f2, 1) + ' m)', mx + 90, 16); ctx.fillStyle = '#e9effd'; ctx.fillText('jumlah (superposisi)', mx + 270, 16);
        } else {
          ctx.strokeStyle = 'rgba(76,201,240,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath();
          for (let i = 0; i <= 300; i++) { const x = (i / 300) * LEN, y = 2 * A * Math.sin(k * x); if (i) ctx.lineTo(X(x), my - y * sy); else ctx.moveTo(X(x), my - y * sy); }
          ctx.stroke(); ctx.beginPath();
          for (let i = 0; i <= 300; i++) { const x = (i / 300) * LEN, y = -2 * A * Math.sin(k * x); if (i) ctx.lineTo(X(x), my - y * sy); else ctx.moveTo(X(x), my - y * sy); }
          ctx.stroke();
          ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 3; ctx.beginPath();
          for (let i = 0; i <= 300; i++) { const x = (i / 300) * LEN, y = 2 * A * Math.sin(k * x) * Math.cos(w * t); if (i) ctx.lineTo(X(x), my - y * sy); else ctx.moveTo(X(x), my - y * sy); }
          ctx.stroke();
          for (let n = 0; n * lam / 2 <= LEN; n++) { const x = (n * lam) / 2; ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(X(x), my, 5, 0, 6.2832); ctx.fill(); }
          for (let n = 0; (n + 0.5) * lam / 2 <= LEN; n++) { const x = ((n + 0.5) * lam) / 2; ctx.fillStyle = '#5eead4'; ctx.beginPath(); ctx.arc(X(x), my - 2 * A * sy - 10, 4, 0, 6.2832); ctx.fill(); }
          ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#fb7185'; ctx.fillText('● simpul', mx, H - 8); ctx.fillStyle = '#5eead4'; ctx.fillText('● perut', mx + 70, H - 8);
        }
        root.querySelector('#ro').innerHTML =
          `<div class="stat"><span>Periode T = 1/f</span><b>${U.fmt(1 / f, 2)} s</b></div>` +
          `<div class="stat"><span>Cepat rambat v = λf</span><b>${U.fmt(v, 2)} m/s</b></div>` +
          `<div class="stat"><span>Bilangan gelombang k</span><b>${U.fmt(k, 2)} rad/m</b></div>` +
          `<div class="stat"><span>Frekuensi sudut ω</span><b>${U.fmt(w, 2)} rad/s</b></div>`;
      });
      return () => { stop(); c.destroy(); };
    }
  });
})();
