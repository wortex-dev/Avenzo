// Avenzo ikonlari: barchasi shu loyiha uchun chizilgan
(() => {
  const G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
    G('gR', '#ff7a8f', '#c4123c') + G('gY', '#fff0a8', '#f29a00') + G('gB', '#a5ecff', '#1f74e0') + G('gG', '#7cf5b8', '#07805a') +
    G('gP', '#d7a8ff', '#6b2bd0') + G('gD', '#6a76a8', '#0d1130') + G('gW', '#ffffff', '#c3d6ff') + G('gN', '#d99a62', '#7c421c')}</defs></svg>`);
  const u = c => `url(#g${c})`;
  const p = (d, c, extra = '') => `<path d="${d}" fill="${c.length === 1 ? u(c) : c}" ${extra}/>`;
  const o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.length === 1 ? u(c) : c}"/>`;
  const l = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const box = (body, lid, rib) => p('M10 28h44v28a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z', body) + p('M6 18h52v12H6z', lid) + p('M27 18h10v42H27z', rib) +
    p('M32 18C22 2 8 8 16 18zM32 18C42 2 56 8 48 18z', rib) + l('M14 34v18', '#fff8', 3);
  const medal = (c, n) => p('M18 4h12l6 24H24zM46 4H34l-6 24h12z', 'R') + o(32, 40, 20, c) + o(32, 40, 14, '#ffffff40') +
    `<text x="32" y="48" text-anchor="middle" font="900 22px sans-serif" style="font:900 22px sans-serif" fill="#3a1d00">${n}</text>`;
  const I = {
    gift: box('R', 'R', 'Y'), gold: box('Y', 'Y', 'R') + o(52, 10, 4, '#fff'),
    bomb: o(28, 38, 22, 'D') + p('M36 12l12 10-7 7-12-11z', 'D') + l('M45 16q6-12 13-6', '#d99a62', 4) + o(58, 11, 6, 'Y') + o(20, 30, 6, '#ffffff55'),
    brain: p('M30 8c-8-4-16 2-15 9-9 2-11 12-5 17-5 8 2 18 11 16 2 8 9 8 9 3zM34 8c8-4 16 2 15 9 9 2 11 12 5 17 5 8-2 18-11 16-2 8-9 8-9 3z', 'P') + l('M20 22q8 0 8 8M44 22q-8 0-8 8M20 40q7-4 10 2M44 40q-7-4-10 2', '#fff9', 3),
    bolt: p('M36 2L10 36h17l-5 26 32-38H36z', 'Y', 'stroke="#fff" stroke-width="2"'),
    snow: l('M32 4v56M8 18l48 28M56 18L8 46M24 8l8 8 8-8M24 56l8-8 8 8M8 30l10-3-2-11M56 34l-10 3 2 11M16 48l2-11-10-3M48 16l-2 11 10 3', '#8fd8ff', 4),
    bell: p('M32 8c-16 0-18 14-19 28L6 48h52l-7-12C50 22 48 8 32 8z', 'Y') + o(32, 54, 7, 'Y') + p('M22 6l10 6 10-6v12l-10-6-10 6z', 'R') + l('M20 24q2-8 8-9', '#fff9', 4),
    tree: p('M32 8l16 18h-7l13 15h-8l12 14H6l12-14h-8l13-15h-7z', 'G') + p('M27 55h10v8H27z', 'N') + o(32, 8, 6, 'Y') + o(25, 34, 4, 'R') + o(40, 45, 4, 'Y') + o(22, 49, 4, 'B') + o(38, 24, 3, 'R'),
    cup: p('M16 6h32v18a16 16 0 0 1-32 0z', 'Y') + l('M16 12H7q0 14 12 16M48 12h9q0 14-12 16', '#f2a81d') + p('M28 38h8v12h-8zM18 50h28v10H18z', 'Y') + l('M23 12v12', '#fff9', 4),
    pad: p('M16 16h32c10 0 14 18 14 28s-10 10-16-2H18C12 54 2 54 2 44s4-28 14-28z', 'P') + l('M18 24v12M12 30h12', '#fff') + o(44, 25, 4, 'Y') + o(51, 33, 4, 'G'),
    fire: p('M34 2c4 16 20 20 20 38a22 22 0 0 1-44 0c0-10 6-16 10-20 0 8 4 10 6 10C24 18 28 8 34 2z', 'R') + p('M32 30c10 10 12 14 12 20a12 12 0 0 1-24 0c0-8 8-10 12-20z', 'Y'),
    ticket: p('M4 16h56v11a5 5 0 0 0 0 10v11H4V37a5 5 0 0 0 0-10z', 'G') + l('M40 20v4M40 30v4M40 40v4', '#fff', 3) + l('M14 32h16M22 24v16', '#fff'),
    shield: p('M32 3l26 9c0 26-8 40-26 49C14 52 6 38 6 12z', 'B') + l('M20 31l9 9 16-17', '#fff', 6),
    horn: p('M8 24h12l30-18v50L20 40H8z', 'R') + p('M16 40h10l5 20h-10z', 'Y') + l('M55 22q8 9 0 18', '#ffd27a'),
    globe: o(32, 32, 28, 'B') + p('M14 16q14-10 22 0l-6 8 8 6-6 12-10-4 2-10-12-2zM44 36l12-4q-2 16-14 24z', 'G') + l('M14 26q4-12 16-16', '#fff9', 4),
    santa: o(32, 38, 18, '#ffd2ad') + p('M10 32C12 6 44 0 56 24l-4 8c-6-12-10-10-14-4z', 'R') + o(55, 30, 7, 'W') + p('M12 30h36v8H12z', 'W') + p('M14 40q6 26 18 22t18-22q-9 10-18 4-9 6-18-4z', 'W') + o(25, 41, 2.5, '#222') + o(39, 41, 2.5, '#222') + o(32, 46, 4, 'R'),
    snowman: o(32, 46, 17, 'W') + o(32, 23, 13, 'W') + p('M20 12h24v4H20zM24 2h16v11H24z', 'D') + p('M32 24l15 4-15 3z', 'Y') + o(27, 20, 2.5, '#222') + o(37, 20, 2.5, '#222') + p('M19 32h26v6H19z', 'R') + o(32, 46, 2.5, '#222') + o(32, 55, 2.5, '#222'),
    deer: l('M22 24C8 20 10 8 10 4M14 14l8-6M42 24c14-4 12-16 12-20M50 14l-8-6', '#a9713f') + p('M16 30q16-18 32 0l-9 28q-7 8-14 0z', 'N') + o(32, 55, 7, 'R') + o(25, 36, 3, '#222') + o(39, 36, 3, '#222'),
    star: p('M32 3l9 19 21 3-15 15 4 21-19-10-19 10 4-21L2 25l21-3z', 'Y', 'stroke="#fff" stroke-width="2"'),
    cookie: o(32, 32, 27, 'N') + o(22, 22, 5, '#4a2410') + o(42, 26, 4, '#4a2410') + o(28, 43, 5, '#4a2410') + o(45, 43, 3, '#4a2410'),
    m1: medal('Y', 1), m2: medal('W', 2), m3: medal('N', 3),
  };
  window.icon = name => {
    const s = document.createElement('span');
    s.className = 'ic'; s.dataset.name = name;
    s.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${I[name]}</svg>`;
    return s;
  };
})();
