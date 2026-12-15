/* Simulator Titrasi Asam–Basa: asam (kuat/lemah) 25 mL dititrasi NaOH 0,1 M */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;
  const KW = 1e-14, KA = 1.8e-5, CB = 0.1, VA = 25;

  /* pH dari neraca muatan: Na⁺ + H⁺ = OH⁻ + anion asam */
  function pHAt(vb, ca, weak) {
    const vt = VA + vb;
    const total = (ca * VA) / vt, na = (CB * vb) / vt;
    const f = (lh) => {
      const h = Math.pow(10, -lh);
      const anion = weak ? (total * KA) / (KA + h) : total;
      return na + h - KW / h - anion;
    };
    let lo = -1, hi = 15; /* nilai pH */
    for (let i = 0; i < 70; i++) {
      const mid = (lo + hi) / 2;
      /* pH besar → h kecil → f kecil (negatif) */
      if (f(mid) > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  KF.register('titrasi', {
    title: 'Titrasi Asam–Basa',
    render(root) {
      root.innerHTML = `
        <h1>🧪 Titrasi Asam–Basa</h1>
        <p class="lead">Sebanyak 25 mL asam di labu Erlenmeyer dititrasi dengan NaOH 0,1 M dari buret. Geser volume titran atau teteskan sedikit demi sedikit, lalu amati kurva pH dan warna indikator.</p>
        <div class="sim-grid">
          <section class="card"><div id="app"></div>
            <div class="readouts">
              <div class="stat"><span>Volume NaOH</span><b id="r-vb">0,0 mL</b></div>
              <div class="stat"><span>pH labu</span><b id="r-ph">–</b></div>
              <div class="stat"><span>Warna indikator</span><b id="r-col">–</b></div>
              <div class="stat"><span>Titik ekuivalen</span><b id="r-ve">–</b></div>
            </div>
          </section>
          <section class="card">
            <h2>Pengaturan</h2>
            <div class="row">
              <label class="inl">Asam
                <select id="acid"><option value="s">HCl (asam kuat)</option><option value="w">CH₃COOH (asam lemah)</option></select></label>
              <label class="inl">Konsentrasi
                <select id="ca"><option value="0.05">0,05 M</option><option value="0.1" selected>0,10 M</option><option value="0.15">0,15 M</option></select></label>
              <label class="inl">Indikator
                <select id="ind">${Object.keys(U.indicators).map((k) => `<option value="${k}">${U.indicators[k].name}</option>`).join('')}</select></label>
            </div>
            ${U.slider('vb', 'Volume NaOH', 0, 50, 0.1, 0, 'mL')}
            <div class="row">
              <button class="btn" id="drop">💧 +0,1 mL (tetes)</button>
              <button class="btn ghost" id="one">+1 mL</button>
              <button class="btn ghost" id="eqb">Ke titik ekuivalen</button>
              <button class="btn danger" id="rs">Ulangi</button>
            </div>
            <div class="card" style="background:#0d1730;margin-top:10px" id="advice"></div>
            <p class="hint">Titik ekuivalen: mol asam = mol basa (<code>Ca·Va = Cb·Vb</code>). Titik akhir titrasi adalah saat warna indikator berubah; indikator yang baik berubah warna tepat di sekitar titik ekuivalen.</p>
          </section>
        </div>
        <section class="card"><h2>Kurva titrasi</h2><div id="graph"></div></section>
      `;
      const app = U.canvas(root.querySelector('#app'), 0.95);
      const gr = U.canvas(root.querySelector('#graph'), 0.5);
      let weak = false, ca = 0.1, indKey = 'pp', vb = 0, curve = [], drops = [];

      const ve = () => (ca * VA) / CB;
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
          `<b>${ok ? '✅ Indikator cocok' : '⚠️ Indikator kurang cocok'}</b><div class="hint">pH melonjak dari ≈ ${U.fmt(lowPH, 1)} ke ≈ ${U.fmt(highPH, 1)} dalam rentang ±0,2 mL di sekitar titik ekuivalen (pH ≈ ${U.fmt(pHAt(V, ca, weak), 1)}). ${ind.name} berubah warna pada pH ${U.fmt(ind.lo, 1)}–${U.fmt(ind.hi, 1)} (${ind.acidName} → ${ind.baseName}). ${ok ? 'Perubahan warnanya jatuh tepat di bagian curam kurva.' : 'Perubahan warnanya terjadi jauh dari bagian curam kurva, sehingga titik akhir meleset dari titik ekuivalen.'}</div>`;
      }
      function setVb(v) {
        vb = U.clamp(v, 0, 50);
        const s = root.querySelector('#vb'); s.value = vb;
        s.dispatchEvent(new Event('input'));
      }
      function readouts() {
        const ph = pHAt(vb, ca, weak), ind = U.indicators[indKey], col = U.indColor(ind, ph);
        root.querySelector('#r-vb').textContent = U.fmt(vb, 1) + ' mL';
        root.querySelector('#r-ph').textContent = U.fmt(ph, 2);
        const t = U.clamp((ph - ind.lo) / (ind.hi - ind.lo), 0, 1);
        root.querySelector('#r-col').textContent = t < 0.15 ? ind.acidName : t > 0.85 ? ind.baseName : 'peralihan';
        root.querySelector('#r-ve').textContent = U.fmt(ve(), 1) + ' mL';
        return { ph, col };
      }

      U.bind(root, (id, val) => { if (id === 'vb') vb = val; });
      root.querySelector('#acid').addEventListener('change', (e) => { weak = e.target.value === 'w'; recompute(); advise(); });
      root.querySelector('#ca').addEventListener('change', (e) => { ca = +e.target.value; recompute(); advise(); });
      root.querySelector('#ind').addEventListener('change', (e) => { indKey = e.target.value; advise(); });
      root.querySelector('#drop').addEventListener('click', () => { drops.push({ y: 0 }); setVb(vb + 0.1); });
      root.querySelector('#one').addEventListener('click', () => { drops.push({ y: 0 }); setVb(vb + 1); });
      root.querySelector('#eqb').addEventListener('click', () => setVb(Math.round(ve() * 10) / 10));
      root.querySelector('#rs').addEventListener('click', () => setVb(0));

      function drawApp(info) {
        const ctx = app.ctx, W = app.W, H = app.H;
        ctx.clearRect(0, 0, W, H);
        /* buret */
        const bx = W * 0.2, bw = 26, by = H * 0.09, bh = H * 0.46;
        ctx.fillStyle = 'rgba(180,215,255,0.07)'; ctx.fillRect(bx - bw / 2, by, bw, bh);
        const remain = (50 - vb) / 50;
        ctx.fillStyle = 'rgba(120,170,255,0.5)';
        ctx.fillRect(bx - bw / 2 + 2, by + bh * (1 - remain), bw - 4, bh * remain);
        ctx.strokeStyle = 'rgba(205,230,255,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(bx - bw / 2, by, bw, bh);
        ctx.fillStyle = 'rgba(205,225,255,0.8)'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.lineWidth = 1;
        for (let v = 0; v <= 50; v += 10) {
          const y = by + (v / 50) * bh;
          ctx.beginPath(); ctx.moveTo(bx + bw / 2, y); ctx.lineTo(bx + bw / 2 + 8, y); ctx.stroke();
          ctx.fillText(v, bx + bw / 2 + 11, y + 3);
        }
        /* kran & ujung */
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(bx - 12, by + bh + 4, 24, 8);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(bx + 12, by + bh + 5, 14, 6);
        ctx.fillStyle = 'rgba(205,230,255,0.85)'; ctx.fillRect(bx - 2, by + bh + 12, 4, 26);
        /* labu Erlenmeyer */
        const fx = W * 0.52, ftop = H * 0.52, fb = H * 0.93, neckW = W * 0.1, baseW = W * 0.36, neckH = H * 0.13;
        const fpath = () => {
          ctx.beginPath();
          ctx.moveTo(fx - neckW / 2, ftop); ctx.lineTo(fx - neckW / 2, ftop + neckH); ctx.lineTo(fx - baseW / 2, fb - 10);
          ctx.quadraticCurveTo(fx - baseW / 2, fb, fx - baseW / 2 + 12, fb); ctx.lineTo(fx + baseW / 2 - 12, fb);
          ctx.quadraticCurveTo(fx + baseW / 2, fb, fx + baseW / 2, fb - 10); ctx.lineTo(fx + neckW / 2, ftop + neckH); ctx.lineTo(fx + neckW / 2, ftop);
        };
        ctx.save(); fpath(); ctx.closePath(); ctx.fillStyle = 'rgba(180,215,255,0.05)'; ctx.fill(); ctx.clip();
        const vol = VA + vb, lvl = U.clamp(0.28 + (vol / 75) * 0.34, 0, 0.75);
        const ly = fb - lvl * (fb - ftop);
        const base = [205, 232, 245], col = info.col, a = col[3] === undefined ? 0 : col[3];
        const mix = U.mix(base, col, a * 0.85);
        ctx.fillStyle = U.rgba(mix, 0.78); ctx.fillRect(fx - baseW / 2 - 2, ly, baseW + 4, fb - ly);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(fx - baseW / 2, ly, baseW, 2);
        ctx.restore();
        fpath(); ctx.strokeStyle = 'rgba(205,230,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
        /* tetesan */
        ctx.fillStyle = 'rgba(150,190,255,0.95)';
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          const x0 = bx, y0 = by + bh + 38, y1 = ly;
          const x = x0 + (fx - x0) * Math.min(1, d.y * 0); /* menetes lurus ke bawah lalu ke labu */
          const y = y0 + d.y * (y1 - y0);
          ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.2832); ctx.fill();
          if (d.y >= 1) drops.splice(i, 1);
        }
        ctx.fillStyle = 'rgba(205,225,255,0.8)'; ctx.font = '11px system-ui';
        ctx.fillText('Buret (NaOH 0,1 M)', bx - 40, by - 8);
        ctx.fillText('Labu + indikator', fx - 40, ftop - 6);
      }

      function drawGraph(info) {
        const ctx = gr.ctx, W = gr.W, H = gr.H;
        ctx.clearRect(0, 0, W, H);
        const L = 44, R = 14, T = 14, B = 34, pw = W - L - R, ph = H - T - B;
        const X = (v) => L + (v / 50) * pw, Y = (p) => T + (1 - p / 14) * ph;
        const ind = U.indicators[indKey];
        /* pita rentang indikator */
        ctx.fillStyle = 'rgba(179,136,255,0.16)'; ctx.fillRect(L, Y(ind.hi), pw, Y(ind.lo) - Y(ind.hi));
        ctx.fillStyle = 'rgba(205,225,255,0.85)'; ctx.font = '11px system-ui'; ctx.textAlign = 'left';
        ctx.fillText('rentang ' + ind.name, L + 6, Y(ind.hi) - 4);
        /* grid */
        ctx.strokeStyle = 'rgba(120,150,210,0.2)'; ctx.fillStyle = 'rgba(190,205,240,0.85)'; ctx.lineWidth = 1; ctx.textAlign = 'right';
        for (let p = 0; p <= 14; p += 2) { ctx.beginPath(); ctx.moveTo(L, Y(p)); ctx.lineTo(L + pw, Y(p)); ctx.stroke(); ctx.fillText(p, L - 6, Y(p) + 4); }
        ctx.textAlign = 'center';
        for (let v = 0; v <= 50; v += 10) { ctx.beginPath(); ctx.moveTo(X(v), T); ctx.lineTo(X(v), T + ph); ctx.stroke(); ctx.fillText(v, X(v), T + ph + 16); }
        ctx.fillText('Volume NaOH (mL)', L + pw / 2, H - 4);
        ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('pH', 0, 0); ctx.restore();
        /* titik ekuivalen */
        ctx.setLineDash([5, 4]); ctx.strokeStyle = '#fbbf24';
        ctx.beginPath(); ctx.moveTo(X(ve()), T); ctx.lineTo(X(ve()), T + ph); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'left'; ctx.fillText('titik ekuivalen', X(ve()) + 5, T + ph - 6);
        /* kurva */
        ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 2.5; ctx.beginPath();
        curve.forEach((p, i) => { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); });
        ctx.stroke();
        /* titik sekarang */
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0a1020'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(vb), Y(info.ph), 6, 0, 6.2832); ctx.fill(); ctx.stroke();
      }

      recompute(); advise();
      const stop = U.loop((dt) => {
        drops.forEach((d) => { d.y += dt * 2.2; });
        const info = readouts();
        drawApp(info); drawGraph(info);
      });
      return () => { stop(); app.destroy(); gr.destroy(); };
    }
  });
})();
