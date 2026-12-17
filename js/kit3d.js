/* KimFis Lab: perkakas 3D bersama (three.js r128).
   Satu panggung per simulasi: kamera orbit, cahaya, bayangan, bahan kaca, dan beberapa bentuk laboratorium.
   Jika WebGL tidak tersedia, panggung tetap berjalan tanpa gambar sehingga angka dan grafik tetap hidup. */
(function () {
  'use strict';
  const KF = window.KF, U = KF.util;
  const T = window.THREE;
  const K = (KF.k3 = {});
  const TAU = Math.PI * 2;
  K.TAU = TAU;

  const STAGE_HEX = 0xe4e9e6;

  K.col = (c) => new T.Color(c[0] / 255, c[1] / 255, c[2] / 255);

  /* ---------- peta lingkungan sederhana: pantulan lembut untuk kaca dan logam ---------- */
  function makeEnv(renderer) {
    try {
      const env = new T.Scene();
      env.background = new T.Color(0.62, 0.66, 0.65);
      const box = (w, h, d, x, y, z, i) => {
        const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i * 1.01, i * 1.02) }));
        m.position.set(x, y, z); env.add(m);
      };
      box(12, 0.5, 12, 0, 9, 0, 1.9);
      box(0.5, 7, 9, -9, 3, 0, 1.7);
      box(0.5, 7, 9, 9, 3, 0, 1.2);
      box(9, 6, 0.5, 0, 3, -9, 1.1);
      box(9, 4, 0.5, 0, 2.5, 9, 0.8);
      box(30, 0.3, 30, 0, -2, 0, 0.5);
      const pm = new T.PMREMGenerator(renderer);
      const tex = pm.fromScene(env, 0.035).texture;
      pm.dispose();
      env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      return tex;
    } catch (e) {
      return null;
    }
  }

  /* ---------- bahan ---------- */
  K.mat = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.62, metalness: 0, envMapIntensity: 0.35 }, o));
  K.metal = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.32, metalness: 0.85, envMapIntensity: 1 }, o));
  K.glass = (o = {}) => new T.MeshStandardMaterial(Object.assign({
    color: 0xdcece8, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.11,
    side: T.DoubleSide, depthWrite: false, envMapIntensity: 0.85
  }, o));
  K.liquid = (rgba) => new T.MeshStandardMaterial({
    color: K.col(rgba), roughness: 0.1, metalness: 0, transparent: true, opacity: rgba[3] === undefined ? 0.7 : rgba[3],
    depthWrite: false, envMapIntensity: 0.6
  });

  /* ---------- label teks (sprite) ---------- */
  K.label = (text, o = {}) => {
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv);
    tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const mat = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: !!o.depthTest, depthWrite: false });
    const sp = new T.Sprite(mat);
    sp.renderOrder = 20;
    const px = o.px || 56, pad = o.pad === undefined ? 14 : o.pad;
    function set(t) {
      t = String(t);
      if (sp.userData.t === t) return;
      sp.userData.t = t;
      const font = `${o.weight || 700} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.font = font;
      const w = Math.ceil(ctx.measureText(t).width) + pad * 2, h = Math.round(px * 1.5);
      cv.width = w; cv.height = h;
      ctx.font = font; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = o.color || '#142030';
      ctx.fillText(t, w / 2, h / 2 + px * 0.04);
      tex.needsUpdate = true;
      const hh = o.h || 0.4;
      sp.scale.set(hh * w / h, hh, 1);
    }
    sp.userData.set = set;
    set(text);
    return sp;
  };

  /* ---------- bentuk bantu ---------- */
  const _d = new T.Object3D();
  K.setInst = (im, i, x, y, z, s) => {
    _d.position.set(x, y, z); _d.scale.setScalar(s === undefined ? 1 : s); _d.rotation.set(0, 0, 0); _d.updateMatrix();
    im.setMatrixAt(i, _d.matrix);
  };
  K.instances = (geo, mat, n) => {
    const im = new T.InstancedMesh(geo, mat, n);
    im.frustumCulled = false;
    for (let i = 0; i < n; i++) K.setInst(im, i, 0, -99, 0, 0.0001);
    im.instanceMatrix.needsUpdate = true;
    return im;
  };

  K.disposeObj = (o) => {
    o.traverse((n) => {
      if (n.geometry) n.geometry.dispose();
      if (n.material) {
        const ms = Array.isArray(n.material) ? n.material : [n.material];
        ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
  };

  /* tabung mengikuti kurva (kabel, pegas) */
  K.tubeGeo = (pts, r, seg, rad = 8) => {
    const curve = new T.CatmullRomCurve3(pts);
    return new T.TubeGeometry(curve, seg || pts.length * 3, r, rad, false);
  };
  K.setGeo = (mesh, geo) => { mesh.geometry.dispose(); mesh.geometry = geo; };

  K.line = (pts, color, o = {}) => {
    const g = new T.BufferGeometry().setFromPoints(pts);
    const m = o.dash ? new T.LineDashedMaterial({ color, dashSize: o.dash, gapSize: o.gap || o.dash }) : new T.LineBasicMaterial({ color, transparent: o.opacity !== undefined, opacity: o.opacity === undefined ? 1 : o.opacity });
    const l = new T.Line(g, m);
    if (o.dash) l.computeLineDistances();
    return l;
  };

  /* panah gaya: batang + kepala, bahan tebal agar terbaca */
  K.arrow = (color, o = {}) => {
    const g = new T.Group();
    const m = K.mat(color, { roughness: 0.5 });
    const sh = new T.Mesh(new T.CylinderGeometry(o.r || 0.035, o.r || 0.035, 1, 14), m);
    const hd = new T.Mesh(new T.ConeGeometry((o.r || 0.035) * 3, (o.r || 0.035) * 8, 18), m);
    sh.castShadow = false; hd.castShadow = false;
    g.add(sh, hd);
    const up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), v = new T.Vector3();
    const hl = (o.r || 0.035) * 8;
    g.userData.set = (ox, oy, oz, vx, vy, vz) => {
      v.set(vx, vy, vz);
      const L = v.length();
      g.visible = L > 0.02;
      if (!g.visible) return;
      v.divideScalar(L);
      q.setFromUnitVectors(up, v);
      const shaft = Math.max(0.001, L - hl);
      sh.scale.set(1, shaft, 1); sh.position.copy(v).multiplyScalar(shaft / 2);
      hd.position.copy(v).multiplyScalar(shaft + hl / 2);
      sh.quaternion.copy(q); hd.quaternion.copy(q);
      g.position.set(ox, oy, oz);
    };
    return g;
  };

  /* ---------- alat gelas (lathe) ---------- */
  const P = (x, y) => new T.Vector2(x, y);

  /* gelas kimia 100 mL: jari-jari dalam ri, tinggi total H; dasar kaca setebal tb */
  K.beaker = () => {
    const R = 1.7, H = 4.6, t = 0.07, tb = 0.12, lip = 0.09;
    const prof = [P(0, 0), P(R - 0.18, 0), P(R - 0.04, 0.03), P(R, 0.18), P(R, H), P(R + lip, H + 0.04), P(R + lip, H + 0.09), P(R - t, H + 0.07),
      P(R - t, tb + 0.22), P(R - t - 0.12, tb + 0.04), P(R - t - 0.2, tb), P(0, tb)];
    const geo = new T.LatheGeometry(prof, 64);
    const glass = new T.Mesh(geo, K.glass());
    glass.renderOrder = 4;
    const g = new T.Group();
    g.add(glass);
    const rim = new T.Mesh(new T.TorusGeometry(R + 0.045, 0.03, 8, 64), new T.MeshStandardMaterial({ color: 0xcfe0dc, roughness: 0.2, transparent: true, opacity: 0.75, envMapIntensity: 1.2 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = H + 0.065; rim.renderOrder = 4;
    g.add(rim);
    const ri = R - t - 0.02, floor = tb, top = H - 0.35;
    g.userData = { R, H, ri, floor, top, mL: (top - floor) / 100 };
    /* garis skala (busur di sisi depan) */
    const sc = new T.Group();
    [25, 50, 75, 100].forEach((v) => {
      const y = floor + (top - floor) * (v / 100);
      const len = v % 50 === 0 ? 0.5 : 0.34;
      const x0 = Math.sin(-len / 2) * (R + 0.012), z0 = Math.cos(-len / 2) * (R + 0.012);
      const x1 = Math.sin(len / 2) * (R + 0.012), z1 = Math.cos(len / 2) * (R + 0.012);
      const l = K.line([new T.Vector3(x0, y, z0), new T.Vector3(x1, y, z1)], 0x4d5b69);
      sc.add(l);
      const lb = K.label(v, { h: 0.26, px: 44, weight: 600, color: '#4d5b69', pad: 4 });
      lb.position.set(Math.sin(len / 2 + 0.2) * (R + 0.06), y, Math.cos(len / 2 + 0.2) * (R + 0.06));
      sc.add(lb);
    });
    g.add(sc);
    return g;
  };

  /* labu Erlenmeyer: jari-jari fungsi tinggi */
  const FL = { Rb: 1.75, y1: 2.6, rn: 0.5, y2: 4.0, t: 0.07, tb: 0.1 };
  K.FLASK = FL;
  FL.rAt = (y) => (y <= FL.y1 ? FL.Rb + (FL.rn - FL.Rb) * (y / FL.y1) : FL.rn);
  K.flask = () => {
    const { Rb, y1, rn, y2, t, tb } = FL;
    const outer = [P(0, 0), P(Rb - 0.2, 0), P(Rb - 0.04, 0.03), P(Rb, 0.2)];
    for (let i = 1; i <= 10; i++) { const y = 0.2 + (y1 - 0.2) * (i / 10); outer.push(P(Rb + (rn - Rb) * (y / y1) + 0.0, y)); }
    outer.push(P(rn, y2), P(rn + 0.1, y2 + 0.05), P(rn + 0.1, y2 + 0.12), P(rn - t, y2 + 0.1), P(rn - t, y1));
    for (let i = 9; i >= 0; i--) { const y = 0.2 + (y1 - 0.2) * (i / 10); outer.push(P(Rb + (rn - Rb) * (y / y1) - t * 1.4, Math.max(y, tb + 0.12))); }
    outer.push(P(Rb - t - 0.2, tb), P(0, tb));
    const glass = new T.Mesh(new T.LatheGeometry(outer, 64), K.glass());
    glass.renderOrder = 4;
    const g = new T.Group();
    g.add(glass);
    g.userData = { floor: tb, top: y2 };
    return g;
  };
  /* geometri cairan dalam labu hingga tinggi y (lathe mengikuti dinding dalam) */
  K.flaskLiquidGeo = (y) => {
    const { y1, t, tb } = FL;
    y = Math.max(tb + 0.02, Math.min(y, FL.y2 - 0.3));
    const pts = [P(0, tb)];
    const steps = 12;
    for (let i = 0; i <= steps; i++) { const yy = tb + (y - tb) * (i / steps); pts.push(P(Math.max(0.05, FL.rAt(yy) - t * 1.6), yy)); }
    pts.push(P(0, y));
    return new T.LatheGeometry(pts, 48);
  };

  /* ---------- gravitasi planet (dipakai beberapa simulasi) ---------- */
  K.PLANETS = [['Bumi', 9.81, 0x5d7a57], ['Bulan', 1.62, 0x6f706d], ['Mars', 3.71, 0x8a6450], ['Venus', 8.87, 0x8c7a50], ['Jupiter', 24.79, 0x7a6a56]];
  K.planetSelect = (id, def) => U.select(id, 'Gravitasi', K.PLANETS.map((p) => [p[1], p[0] + ' (g = ' + U.fmt(p[1], 2) + ' m/s²)']), def);
  K.planetColor = (g) => (K.PLANETS.find((p) => Math.abs(p[1] - g) < 1e-6) || K.PLANETS[0])[2];

  /* ---------- panggung ---------- */
  K.stage = (host, opts = {}) => {
    host.innerHTML = '';
    const S = { host, ok: true, scene: new T.Scene(), time: 0, visible: true, ticks: [], dead: false };
    S.scene.background = new T.Color(STAGE_HEX);
    const camera = (S.camera = new T.PerspectiveCamera(opts.fov || 36, 1, 0.1, 300));
    const home = { pos: new T.Vector3(...(opts.pos || [7, 5.5, 9])), tgt: new T.Vector3(...(opts.target || [0, 2, 0])) };
    camera.position.copy(home.pos);
    camera.lookAt(home.tgt);

    /* renderer */
    let renderer = null;
    try {
      renderer = S.renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(STAGE_HEX, 1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      host.appendChild(renderer.domElement);
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', opts.label || 'Tampilan 3D simulasi. Seret untuk memutar.');
      renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
      const env = makeEnv(renderer);
      if (env) { S.scene.environment = env; S.env = env; }
    } catch (e) {
      S.ok = false; renderer = null; S.renderer = null;
      const f = document.createElement('div');
      f.className = 'fail';
      f.innerHTML = '<p>Tampilan 3D tidak bisa dibuka di browser ini (WebGL nonaktif). Angka dan grafik di sekitarnya tetap bekerja.</p>';
      host.appendChild(f);
    }

    /* cahaya */
    const hemi = new T.HemisphereLight(0xffffff, 0xcfd8d3, 0.45);
    S.scene.add(hemi);
    const key = (S.key = new T.DirectionalLight(0xffffff, 0.85));
    key.position.set(4, 10, 6);
    key.castShadow = true;
    const ss = opts.shadow || 7;
    key.shadow.camera.left = -ss; key.shadow.camera.right = ss; key.shadow.camera.top = ss; key.shadow.camera.bottom = -ss;
    key.shadow.camera.near = 1; key.shadow.camera.far = 40;
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
    S.scene.add(key, key.target);
    const fill = new T.DirectionalLight(0xdfe9ff, 0.28);
    fill.position.set(-6, 4, -3);
    S.scene.add(fill);

    /* lantai penangkap bayangan */
    if (opts.floor !== false) {
      const fl = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: opts.floorOpacity || 0.2 }));
      fl.rotation.x = -Math.PI / 2;
      fl.position.y = opts.floorY || 0;
      fl.receiveShadow = true;
      S.scene.add(fl);
      S.floor = fl;
    }
    if (opts.grid) {
      const gr = new T.GridHelper(opts.grid, opts.grid, 0xb5c0bb, 0xc8d1cc);
      gr.position.y = (opts.floorY || 0) + 0.002;
      S.scene.add(gr);
    }

    /* kontrol orbit */
    if (renderer) {
      const c = (S.controls = new T.OrbitControls(camera, renderer.domElement));
      c.enableDamping = true; c.dampingFactor = 0.09;
      c.enablePan = !!opts.pan;
      c.minDistance = opts.minD || 4; c.maxDistance = opts.maxD || 30;
      c.maxPolarAngle = opts.maxPolar || Math.PI / 2 - 0.03;
      c.minPolarAngle = opts.minPolar || 0.05;
      c.target.copy(home.tgt);
      if (opts.autoRotate) { c.autoRotate = true; c.autoRotateSpeed = opts.autoRotate; }
      c.update();
      renderer.domElement.addEventListener('dblclick', () => S.home());
    }
    S.home = () => {
      camera.position.copy(home.pos);
      if (S.controls) { S.controls.target.copy(home.tgt); S.controls.update(); } else camera.lookAt(home.tgt);
    };
    S.setHome = (pos, tgt) => { home.pos.set(...pos); home.tgt.set(...tgt); };

    /* petunjuk */
    if (opts.tip !== false) {
      const tip = document.createElement('p');
      tip.className = 'tip';
      tip.textContent = opts.tip || 'Seret untuk memutar. Gulir atau cubit untuk zoom. Klik dua kali untuk mengembalikan sudut.';
      host.appendChild(tip);
    }

    /* ukuran */
    function resize() {
      const w = Math.max(120, host.clientWidth), h = Math.max(120, host.clientHeight);
      camera.aspect = w / h;
      /* layar sempit: lebarkan sudut pandang agar objek tidak terpotong */
      const base = (opts.fov || 36) * Math.PI / 360, f = camera.aspect < 1.15 ? 1.15 / camera.aspect : 1;
      camera.fov = 2 * Math.atan(Math.tan(base) * f) * 180 / Math.PI;
      camera.updateProjectionMatrix();
      if (renderer) renderer.setSize(w, h, false);
      S.w = w; S.h = h;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => { S.visible = es[0].isIntersecting; }, { threshold: 0 });
      io.observe(host);
    }

    /* seret objek: objek yang ditangkap menonaktifkan orbit selama diseret */
    S.ray = new T.Raycaster();
    const ndc = new T.Vector2();
    function setRay(e) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      S.ray.setFromCamera(ndc, camera);
      return S.ray;
    }
    S.drag = (h) => {
      if (!renderer) return;
      const el = renderer.domElement;
      let tok = null;
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button > 0) return;
        const t = h.pick(setRay(e));
        if (!t) return;
        tok = t;
        if (S.controls) S.controls.enabled = false;
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ }
        if (h.start) h.start(t, S.ray);
        e.preventDefault();
      }, true);
      el.addEventListener('pointermove', (e) => {
        if (tok) { h.move(S.ray = setRay(e), tok); e.preventDefault(); return; }
        if (h.hover && e.pointerType === 'mouse') el.style.cursor = h.pick(setRay(e)) ? 'pointer' : '';
      });
      const up = () => {
        if (!tok) return;
        if (h.end) h.end(tok);
        tok = null;
        if (S.controls) S.controls.enabled = true;
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    };
    const _pt = new T.Vector3();
    /* titik potong sinar dengan bidang */
    S.rayPlane = (ray, normal, constant) => ray.ray.intersectPlane(new T.Plane(normal, constant), _pt) ? _pt.clone() : null;

    /* loop */
    S.tick = (fn) => { S.ticks.push(fn); return () => { const i = S.ticks.indexOf(fn); if (i >= 0) S.ticks.splice(i, 1); }; };
    let raf = 0, last = performance.now();
    function frame(now) {
      if (S.dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!S.visible && !opts.alwaysRun) return;
      S.time += dt;
      try {
        for (let i = 0; i < S.ticks.length; i++) S.ticks[i](dt, S.time);
      } catch (e) { console.error(e); S.dead = true; return; }
      if (S.controls) S.controls.update();
      if (renderer) renderer.render(S.scene, camera);
    }
    raf = requestAnimationFrame(frame);

    S.render = () => { if (renderer) renderer.render(S.scene, camera); };
    S.dispose = () => {
      S.dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); if (io) io.disconnect();
      if (S.controls) S.controls.dispose();
      K.disposeObj(S.scene);
      if (S.env) S.env.dispose();
      if (renderer) {
        renderer.dispose();
        try { renderer.forceContextLoss(); } catch (e) { /* abaikan */ }
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
    return S;
  };
})();
