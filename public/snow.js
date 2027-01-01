// Yog'ayotgan qor va tugmalar ustida to'planadigan qor. Bitta canvas, sekundiga 30 kadr
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.id = 'snowfx'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const x = cv.getContext('2d'), R = Math.random, STEP = 4, MAX = 10;
  const SELECT = '.tc-hero,#clock,.stat,.promo,.tile,.bizcard,.reward,.quest,#nav,.btn,.step,.tc-row,.biz,.tc-nav,.pitch li,.card,.chatcard';
  let W = 0, H = 0, D = 1, targets = [], scanned = 0, last = 0;
  const piles = new WeakMap(), flakes = [], bits = [];

  function sprite(size, crystal) {
    const s = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = s.getContext('2d'), c = size / 2;
    const grad = g.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, '#fff'); grad.addColorStop(crystal ? .18 : .45, '#f2f9ffdd'); grad.addColorStop(1, '#dcefff00');
    g.fillStyle = grad; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    if (crystal) {
      g.strokeStyle = '#fff'; g.lineWidth = size / 18; g.lineCap = 'round'; g.translate(c, c);
      for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -c * .9); g.moveTo(0, -c * .52); g.lineTo(c * .22, -c * .72); g.moveTo(0, -c * .52); g.lineTo(-c * .22, -c * .72); g.stroke(); }
    }
    return s;
  }
  const dot = sprite(24), star = sprite(48, true);

  function spawn(f, top) {
    const z = R();
    Object.assign(f, { x: R() * W, y: top ? -20 : R() * H, z, r: z > .93 ? 6 + R() * 4 : 1.2 + z * 2.8, v: 22 + z * 55, p: R() * 7, spin: R() * 7, star: z > .93 });
    return f;
  }
  function size() {
    D = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0);
    const n = Math.min(150, Math.round(W * H / 2600));
    flakes.length = 0; for (let i = 0; i < n; i++) flakes.push(spawn({}));
  }

  // Faqat eng ustki qatlamdagi, ko'rinib turgan elementlar qor yig'adi
  function scan() {
    const tc = document.getElementById('tc'), splash = document.getElementById('splash'), sheet = document.getElementById('sheet');
    const root = sheet && !sheet.hidden ? null : tc && !tc.hidden ? tc : splash && !splash.classList.contains('gone') ? splash : document.querySelector('main');
    const playing = document.getElementById('game')?.hidden === false;
    targets = !root || playing ? [] : [...root.querySelectorAll(SELECT)].filter(e => e.offsetParent && !e.closest('[hidden]')).slice(0, 60);
    targets = targets.map(e => ({ e, box: e.closest('section,.tc-body'), nav: e.matches('#nav,.tc-nav'), rad: Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 12, 30) }));
  }
  function visible() {
    const nav = document.getElementById('nav'), navTop = nav && !nav.hidden ? nav.getBoundingClientRect().top : H;
    const out = [];
    for (const t of targets) {
      const r = t.e.getBoundingClientRect();
      if (r.width < 30 || r.bottom < 0 || r.top > H) continue;
      if (!t.nav && t.box) { const b = t.box.getBoundingClientRect(); if (r.top < b.top + 2 || r.top > Math.min(b.bottom, navTop) - 6) continue; }
      let h = piles.get(t.e);
      const n = Math.ceil(r.width / STEP) + 1;
      if (!h || h.length !== n) piles.set(t.e, h = new Float32Array(n));
      out.push({ ...t, r, h });
      if (out.length === 22) break;
    }
    return out;
  }
  // Yumaloq burchak bo'ylab yuqori chegara
  const edge = (t, dx) => {
    const d = Math.min(dx, t.r.width - dx), r = Math.min(t.rad, t.r.width / 2, t.r.height / 2);
    return t.r.top + (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0);
  };
  function add(t, dx, amount, spread) {
    const i = Math.round(dx / STEP), h = t.h;
    for (let k = -spread; k <= spread; k++) {
      const j = i + k; if (j < 0 || j >= h.length) continue;
      const d = Math.min(j * STEP, t.r.width - j * STEP);
      const cap = MAX * Math.min(1, .25 + d / (t.rad * 1.4)) * (.75 + .25 * Math.sin(j * .55 + t.r.width) + .12 * Math.sin(j * 1.7));
      h[j] = Math.min(cap, h[j] + amount * (1 - Math.abs(k) / (spread + 1)));
    }
  }

  function pile(t) {
    const { h, r } = t;
    let any = false; for (const v of h) if (v > .4) { any = true; break; }
    if (!any) return;
    const pts = [];
    for (let i = 0; i < h.length; i++) {
      const dx = Math.min(i * STEP, r.width), s = ((h[i - 1] ?? h[i]) + h[i] * 2 + (h[i + 1] ?? h[i])) / 4;
      pts.push([r.left + dx, edge(t, dx), s]);
    }
    const line = (f, back) => { const a = back ? [...pts].reverse() : pts; for (const p of a) x.lineTo(p[0], f(p)); };
    // pastga tushadigan yumshoq soya
    x.fillStyle = '#00103a45'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); line(p => p[1] - p[2] * .6); line(p => p[1] + Math.min(5, p[2] * .75), true); x.fill();
    const g = x.createLinearGradient(0, r.top - MAX, 0, r.top + 4);
    g.addColorStop(0, '#fff'); g.addColorStop(.6, '#eef6ff'); g.addColorStop(1, '#b9d3f5');
    x.fillStyle = g; x.beginPath(); x.moveTo(pts[0][0], pts[0][1] + 1);
    line(p => p[1] - p[2]); line(p => p[1] + Math.min(3.5, p[2] * .45) * (.6 + .4 * Math.sin(p[0] * .19)), true); x.fill();
    // uchqunlar
    x.fillStyle = '#fff';
    for (let i = 2; i < pts.length; i += 5) if (pts[i][2] > 3) x.fillRect(pts[i][0], pts[i][1] - pts[i][2] * .55, 1.2, 1.2);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 32 || document.hidden) return;
    const dt = Math.min(.08, (now - last) / 1000); last = now;
    if (now - scanned > 600) { scanned = now; scan(); }
    const list = visible(), wind = Math.sin(now / 5200) * 14;
    x.clearRect(0, 0, W, H);
    // Sekin-asta tabiiy to'planish
    for (const t of list) for (let k = 0; k < Math.ceil(t.r.width / 110); k++) if (R() < .5) add(t, R() * t.r.width, .55 + R() * .6, 4);
    for (const f of flakes) {
      const before = f.y;
      f.y += f.v * dt; f.x += (Math.sin(now / 900 + f.p) * 12 + wind * f.z) * dt;
      if (f.y > H + 12 || f.x < -20 || f.x > W + 20) { spawn(f, true); continue; }
      let landed = false;
      if (f.z > .35) for (const t of list) {
        const dx = f.x - t.r.left;
        if (dx < 2 || dx > t.r.width - 2) continue;
        const top = edge(t, dx) - (t.h[Math.round(dx / STEP)] || 0);
        if (before <= top && f.y > top && R() < .22) { add(t, dx, 1.6 + f.r * .4, 3); landed = true; break; }
      }
      if (landed) { spawn(f, true); continue; }
      x.globalAlpha = .35 + f.z * .65;
      if (f.star) { x.save(); x.translate(f.x, f.y); x.rotate(f.spin + now / 2400 * (f.p > 3.5 ? 1 : -1)); x.drawImage(star, -f.r, -f.r, f.r * 2, f.r * 2); x.restore(); }
      else x.drawImage(dot, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    x.globalAlpha = 1;
    for (const t of list) pile(t);
    // Bosilganda to'kilgan qor
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0) { bits.splice(i, 1); continue; }
      x.globalAlpha = Math.min(1, b.life * 2); x.drawImage(dot, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    x.globalAlpha = 1;
  }
  // Tugma bosilsa ustidagi qor silkinib tushadi
  document.addEventListener('pointerdown', e => {
    for (const t of targets) {
      const h = piles.get(t.e);
      if (!h || !t.e.contains(e.target)) continue;
      const r = t.e.getBoundingClientRect();
      for (let i = 0; i < h.length; i += 3) if (h[i] > 2 && bits.length < 90) bits.push({ x: r.left + i * STEP, y: r.top - h[i] / 2, vx: (R() - .5) * 60, vy: -R() * 40, r: 1.5 + R() * 3, life: .5 + R() * .5 });
      h.fill(0);
    }
  }, { passive: true });
  addEventListener('resize', size);
  size(); requestAnimationFrame(frame);
})();
