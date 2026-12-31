// Tencoin: bosib yig'iladigan o'yin. Tencoin faqat o'yin balli, pul emas.
(() => {
  const tg = window.Telegram?.WebApp;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const since = v => { try { return tg.isVersionAtLeast(v); } catch { return false; } };
  const hap = k => { try { tg.HapticFeedback.impactOccurred(k); } catch {} };
  const q = s => document.querySelector(s);
  const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const btn = (cls, fn, ...kids) => { const b = h('button', cls, ...kids); b.onclick = fn; return b; };
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const short = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'K' : String(n);

  /* ---------- Tangalar ---------- */
  // [och, o'rta, to'q] ranglar va naqsh; nom va narxlar tc-core.js da
  const LOOK = [
    [['#e2ad80', '#a8683a', '#4a2710'], 'plain'], [['#d8ecff', '#3b6fb8', '#0c1d3f'], 'bolt'], [['#fff1a8', '#e0a51c', '#6e4500'], 'sun'],
    [['#9ff5c8', '#0c8a5b', '#02301f'], 'nature'], [['#6d5cff', '#22155c', '#07041a'], 'neon'], [['#ff9a8a', '#c40f3c', '#3d000f'], 'fire'],
    [['#eafcff', '#4fb3c9', '#143a55'], 'aurora'], [['#ffffff', '#8fd6ff', '#3552a8'], 'diamond'], [['#5a3b4a', '#1c1018', '#030103'], 'dragon'], [['#b58cff', '#3c1e8f', '#05021a'], 'cosmic'],
  ];
  let uid = 0;
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n, i)).join('');
  const turn = (a, body) => `<g transform="rotate(${a} 100 100)">${body}</g>`;
  const star = (x, y, r, delay = 0) => `<path class="twinkle" style="animation-delay:${delay}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`;
  const PATTERN = {
    plain: () => '<circle cx="100" cy="100" r="62" fill="none" stroke="#0005" stroke-width="3"/><circle cx="100" cy="101.5" r="62" fill="none" stroke="#fff4" stroke-width="1.5"/>',
    bolt: () => ring(6, a => turn(a, '<path d="M104 24L88 52H99L90 72L116 44H103L112 24Z" fill="#ffe066" stroke="#fff" stroke-width="1.5"/>')) + '<path d="M30 110L55 100L48 122L74 112M170 92L146 104L154 80L128 94M70 170L86 148L96 166L112 150" fill="none" stroke="#bfe4ff" stroke-width="3" stroke-linejoin="round"/>',
    sun: () => ring(28, (a, i) => turn(a, `<path d="M100 26L106 ${i % 2 ? 50 : 42}H94Z" fill="#fff3b0" opacity=".8"/>`)) + [-1, 1].map(d => Array.from({ length: 7 }, (_, i) => { const a = (40 + i * 18) * Math.PI / 180, x = 100 + d * Math.sin(a) * 60, y = 100 + Math.cos(a) * 60; return `<ellipse cx="${x}" cy="${y}" rx="10" ry="4.5" fill="#ffd84d" stroke="#8a5f04" transform="rotate(${d * (60 - i * 18)} ${x} ${y})"/>`; }).join('')).join(''),
    nature: () => '<path d="M18 138L62 82L86 112L112 68L182 140Q150 186 100 186T18 138Z" fill="#05553a"/><path d="M62 82L74 97L62 95L52 96ZM112 68L130 88L114 84L101 87Z" fill="#eafff4"/><circle cx="142" cy="52" r="14" fill="#ffe58a"/>' + ring(10, a => turn(a + 18, '<path d="M100 14Q117 22 100 40Q83 22 100 14Z" fill="#7dffb2" stroke="#05553a"/><path d="M100 18V38" stroke="#05553a"/>')),
    neon: () => '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="68" stroke="#b44cff" stroke-width="5" stroke-dasharray="90 28"/><circle cx="100" cy="100" r="57" stroke="#2ee9ff" stroke-width="3" stroke-dasharray="34 20"/><path d="M28 70L54 84L44 96L66 108M172 130L146 116L156 104L134 92M120 26L108 48L122 52L112 70M80 174L92 152L78 148L88 130" stroke="#9df4ff" stroke-width="7" opacity=".35"/><path d="M28 70L54 84L44 96L66 108M172 130L146 116L156 104L134 92M120 26L108 48L122 52L112 70M80 174L92 152L78 148L88 130" stroke="#fff" stroke-width="2"/></g>',
    fire: () => ring(14, a => turn(a, '<path d="M100 12C116 28 106 34 112 44C100 46 86 40 90 28C94 32 98 30 100 12Z" fill="#ffb21e"/><path d="M100 24C108 32 104 38 106 42C98 42 94 36 100 24Z" fill="#fff0a0"/>')) + '<path d="M100 36L156 68V132L100 164L44 132V68Z" fill="#ff1f4f55" stroke="#ffd2da" stroke-width="2"/><path d="M100 36L44 132H156ZM44 68H156L100 164Z" fill="none" stroke="#ffd2da" opacity=".5"/>',
    aurora: () => '<g fill="none" stroke-linecap="round" opacity=".85"><path d="M22 76Q60 40 100 68T178 58" stroke="#7dffcf" stroke-width="12" opacity=".55"/><path d="M20 98Q66 64 106 92T180 86" stroke="#d29bff" stroke-width="9" opacity=".55"/><path d="M26 142Q70 116 112 140T174 130" stroke="#8ef0ff" stroke-width="11" opacity=".55"/></g><path d="M70 52L76 28L90 42L100 20L110 42L124 28L130 52Z" fill="#ffd84d" stroke="#8a5f04" stroke-width="2"/>' + ring(36, a => turn(a, '<circle cx="100" cy="28" r="2.4" fill="#fff"/>')),
    diamond: () => ring(12, (a, i) => turn(a, `<path d="M100 100L77 24H123Z" fill="${['#ff9bd655', '#7dd3fc88', '#fff6a355', '#b6ffcf55', '#c4a8ff66', '#ffffff66'][i % 6]}" stroke="#fff" stroke-opacity=".8"/>`)) + '<path d="M100 44L148 72V128L100 156L52 128V72Z" fill="#dff4ffaa" stroke="#fff" stroke-width="2.5"/><path d="M100 44L76 72H124ZM100 156L76 128H124ZM52 72L76 100L52 128M148 72L124 100L148 128" fill="none" stroke="#fff" opacity=".8"/>',
    dragon: () => ring(20, a => turn(a, '<path d="M88 24Q100 46 112 24" fill="#3a1220" stroke="#ff7a18" stroke-width="2"/>')) + '<path d="M62 100Q30 76 22 108Q36 100 44 116Q50 106 60 122Q62 112 72 120ZM138 100Q170 76 178 108Q164 100 156 116Q150 106 140 122Q138 112 128 120Z" fill="#ff8a1e" stroke="#ffd27a"/><g fill="none" stroke="#ff9d1e" stroke-width="3" stroke-linecap="round"><path d="M70 172L88 146L110 158L128 176M60 48L80 62L74 78M146 46L128 60L136 76"/></g><path d="M84 52L76 30L94 44L100 30L106 44L124 30L116 52Z" fill="#ff5a1e"/>',
    cosmic: () => '<g class="galaxy"><path d="M100 100C132 66 170 96 152 134C130 180 50 168 40 114C32 52 108 20 160 54" fill="none" stroke="#e1a8ff" stroke-width="12" opacity=".35" stroke-linecap="round"/><path d="M100 100C70 132 36 104 52 72C74 34 146 40 158 90" fill="none" stroke="#6fe0ff" stroke-width="8" opacity=".35" stroke-linecap="round"/>' + Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, r = 14 + (i * 17) % 68; return `<circle cx="${100 + Math.cos(a) * r}" cy="${100 + Math.sin(a) * r}" r="${i % 6 ? 1.1 : 2.4}" fill="${i % 4 ? '#fff' : '#ffe58a'}"/>`; }).join('') + '</g><circle cx="146" cy="56" r="13" fill="#ff9a5c"/><ellipse cx="146" cy="56" rx="23" ry="6" fill="none" stroke="#ffe58a" stroke-width="3" transform="rotate(-22 146 56)"/><ellipse cx="100" cy="100" rx="84" ry="34" fill="none" stroke="#ffe9a8" stroke-width="2" opacity=".7" transform="rotate(24 100 100)"/>',
  };
  // Bo'rtma ZC: pastki qatlamlar qalinlik beradi
  const relief = (fill, side) => {
    const t = (dy, attrs) => `<text x="100" y="${119 + dy}" text-anchor="middle" font-size="62" font-weight="800" font-family="'Plus Jakarta Sans',sans-serif" letter-spacing="-3" ${attrs}>ZC</text>`;
    return t(9, 'fill="#0007"') + [6, 5, 4, 3, 2, 1].map(d => t(d, `fill="${side}" stroke="${side}" stroke-width="3"`)).join('') + t(0, `fill="${fill}" stroke="#fff8dc" stroke-width="1.6"`);
  };
  function coin(i) {
    const [[a, b, c], p] = LOOK[i], id = ++uid, gold = i > 0;
    const rim = gold ? `url(#au${id})` : a, side = gold ? '#7a5200' : '#4a2710';
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${TC.SKINS[i][0]}"><defs>
      <radialGradient id="g${id}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>
      <linearGradient id="au${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".28" stop-color="#f2c23a"/><stop offset=".5" stop-color="#8f6200"/><stop offset=".72" stop-color="#ffdf6b"/><stop offset="1" stop-color="#a06d00"/></linearGradient>
      <linearGradient id="z${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${gold ? '#fffbe0' : '#f4cfae'}"/><stop offset=".6" stop-color="${gold ? '#ffc62e' : '#c4834f'}"/><stop offset=".9" stop-color="${gold ? '#d89500' : '#8d5128'}"/></linearGradient>
      <clipPath id="k${id}"><circle cx="100" cy="100" r="86"/></clipPath></defs>
      <circle cx="100" cy="100" r="99" fill="${side}"/>
      <circle cx="100" cy="100" r="93" fill="none" stroke="${rim}" stroke-width="11"/>
      <circle cx="100" cy="100" r="86" fill="url(#g${id})"/>
      <g clip-path="url(#k${id})">${PATTERN[p]()}</g>
      <circle cx="100" cy="100" r="86" fill="none" stroke="#0008" stroke-width="3"/><circle cx="100" cy="100" r="83.5" fill="none" stroke="${rim}" stroke-width="3"/>
      ${ring(48, ang => turn(ang, `<circle cx="100" cy="7.5" r="2.6" fill="${gold ? '#fff3bd' : '#e2ad80'}"/>`))}
      ${relief(`url(#z${id})`, side)}
      <ellipse cx="68" cy="46" rx="36" ry="14" fill="#fff" opacity=".22" transform="rotate(-34 68 46)"/>
      ${i > 0 ? star(48, 62, 11) + star(158, 138, 9, .7) + star(134, 34, 6, 1.3) : ''}
      ${i > 1 ? `<g clip-path="url(#k${id})"><rect class="sweep" x="-80" y="-20" width="30" height="240" fill="#fff" opacity=".22"/></g>` : ''}
    </svg>`;
  }
  // Qalin tanga: old va orqa yuz, orasida qirra qatlamlari
  function coinBox(i, cls) {
    const box = h('div', 'coin3d ' + cls), c3 = h('div', 'stack3d');
    const [light, dark] = i ? ['#e8b52e', '#7a5200'] : ['#b97a48', '#4a2710'];
    if (cls === 'mini') c3.innerHTML = coin(i);
    else {
      c3.style.setProperty('--e1', light); c3.style.setProperty('--e2', dark);
      c3.innerHTML = [-9, -6, -3, 0, 3, 6, 9].map(z => `<i class="edge" style="transform:translateZ(${z}px)"></i>`).join('') + `<div class="face back">${coin(i)}</div><div class="face">${coin(i)}</div>`;
    }
    box.append(c3);
    return box;
  }

  /* ---------- Holat: balans serverda, telefonda faqat ko'rsatiladi ---------- */
  const { BOOSTS, LEAGUES, STREAK } = TC;
  let S = TC.fresh(Date.now()), ready = false, skew = 0, pending = 0, info = { invites: 0, today: 0, coins: [], country: '' };
  let muted = false;
  try { muted = localStorage.getItem('tcmute') === '1'; } catch {}
  const now = () => Date.now() + skew;
  const power = () => TC.power(S), limit = () => TC.limit(S);
  const oldBalance = () => { try { return JSON.parse(localStorage.getItem('tc1:' + (tg?.initDataUnsafe?.user?.id || 0))).bal; } catch { return 0; } };

  // So'rovlar navbat bilan ketadi, taplar to'planib yuboriladi
  let queue = Promise.resolve();
  function send(op, data) {
    return queue = queue.then(async () => {
      const n = pending; pending = 0;
      try {
        const r = await fetch('/api/tc', { method: 'POST', body: JSON.stringify({ initData: tg?.initData, op, n, old: ready ? 0 : oldBalance(), ...data }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        skew = j.now - Date.now(); info = j; S = j.tc; ready = true;
        for (let i = 0; i < pending; i++) TC.tap(S, now());
        if (j.error) window.toast?.(j.error);
        if (j.offline > 0) popup('Welcome back', 'Your Auto-Tap Bot collected while you were away', '+' + fmt(j.offline));
        head(); meter();
        return !j.error;
      } catch (e) { pending += n; window.toast?.('No connection. Try again.'); return false; }
    });
  }
  // Sahifani qayta chizib, natijani ko'rsatadi
  const act2 = async (op, data) => { const ok = await send(op, data); if (!root.hidden) show(tab); return ok; };

  /* ---------- Ovoz: metall jarang (Web Audio) ---------- */
  let ac, heat = 0, lastSound = 0;
  function ding(crit) {
    if (muted || window.FX?.muted) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const now = ac.currentTime;
      if (now - lastSound < .035) return;
      heat = now - lastSound < .3 ? Math.min(heat + 1, 14) : 0;
      lastSound = now;
      const base = (crit ? 1350 : 1900) * (1 + heat * .018);
      for (const [mult, vol, dur] of [[1, .09, .18], [1.5, .05, .12], [2.76, .03, .07]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = base * mult;
        g.gain.setValueAtTime(crit ? vol * 2 : vol, now);
        g.gain.exponentialRampToValueAtTime(.0001, now + (crit ? dur * 2.5 : dur));
        o.connect(g).connect(ac.destination); o.start(now); o.stop(now + dur * 2.6);
      }
    } catch {}
  }

  /* ---------- Oyna ---------- */
  const root = h('div'); root.id = 'tc'; root.hidden = true;
  const balEl = h('b', 'tc-bal'), leagueEl = h('button', 'tc-league'), body = h('div', 'tc-body'), nav = h('nav', 'tc-nav'), modal = h('div', 'tc-modal');
  const soundBtn = btn('iconbtn', () => { muted = !muted; try { localStorage.setItem('tcmute', muted ? '1' : '0'); } catch {} head(); }); soundBtn.setAttribute('aria-label', 'Tencoin sound');
  modal.hidden = true;
  root.append(h('div', 'tc-top', btn('pill', () => close(), icon('back'), ' Back'), leagueEl, soundBtn), h('div', 'tc-money', h('small', '', 'Tencoin balance'), balEl), body, nav, modal);
  document.body.append(root);
  let tab = 'tap', live = {};
  const TABS = [['tap', 'gold', 'Tap'], ['boosts', 'rocket', 'Boosts'], ['tasks', 'check', 'Tasks'], ['league', 'cup', 'Leagues'], ['country', 'flag', 'Country'], ['frens', 'send', 'Frens'], ['skins', 'sparkle', 'Skins']];
  nav.append(...TABS.map(([id, ic, name]) => { const b = btn('', () => show(id), h('span', '', icon(ic)), name); b.dataset.tab = id; return b; }));
  leagueEl.onclick = () => show('league');

  function head() {
    balEl.textContent = fmt(S.bal);
    leagueEl.textContent = LEAGUES[TC.league(S)][0] + ' league';
    soundBtn.replaceChildren(icon(muted ? 'belloff' : 'bell'));
    const hero = q('#tc-herobal'); if (hero) hero.textContent = fmt(S.bal);
  }
  function show(id) {
    tab = id; live = {};
    for (const b of nav.children) b.setAttribute('aria-current', b.dataset.tab === id);
    body.className = 'tc-body tc-' + id;
    body.replaceChildren(...VIEWS[id]());
    body.scrollTop = 0; head();
  }
  function popup(title, text, value, ok = 'Collect') {
    modal.replaceChildren(h('div', 'tc-card', h('h2', '', title), h('p', '', text), h('b', 'tc-bal', value), btn('btn main', () => { modal.hidden = true; }, ok)));
    modal.hidden = false;
  }

  /* ---------- Tap ekrani ---------- */
  let lastTap = 0, rocket = null;
  const floats = Array.from({ length: 24 }, () => h('span', 'tc-float'));
  let floatAt = 0;
  root.append(...floats);

  function hit(e) {
    e.preventDefault();
    if (!ready) { live.note.textContent = 'Connecting…'; return; }
    const res = TC.tap(S, now());
    if (!res) { live.note.textContent = 'Out of energy. Use Full Energy in Boosts.'; return; }
    pending++; lastTap = performance.now();
    const { got, crit, chest } = res;
    if (chest) popup('Lucky Chest', `${fmt(S.taps)} taps reached. The chest held:`, '+' + fmt(chest));
    ding(crit); hap(crit ? 'heavy' : 'light');

    const r = live.coin.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    if (!calm) live.tilt.animate([
      { transform: `perspective(800px) rotateX(${-y * 20}deg) rotateY(${x * 20}deg) scale(.95)` },
      { transform: 'perspective(800px) rotateX(0) rotateY(0) scale(1)' },
    ], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
    const f = floats[floatAt++ % floats.length];
    f.textContent = '+' + fmt(got); f.className = 'tc-float' + (crit ? ' crit' : '') + (S.skin === 7 ? ' rainbow' : '');
    f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px'; f.style.color = crit ? '' : LOOK[S.skin][0][0];
    f.animate([
      { transform: 'translate3d(-50%,-50%,0) scale(.8)', opacity: 1 },
      { transform: 'translate3d(-50%,-170px,0) scale(1.5)', opacity: 0 },
    ], { duration: 700, easing: 'ease-out' });
    if (!calm) live.burst.animate([{ transform: 'scale(.85)', opacity: .8 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 380, easing: 'ease-out' });
    meter(); head();
  }
  function meter() {
    if (!live.bar) return;
    live.bar.style.transform = `scaleX(${Math.min(1, S.energy / limit())})`;
    live.energy.textContent = `${fmt(S.energy)} / ${fmt(limit())}`;
    const fast = now() - S.last < 2500, m = fast ? TC.comboMult(S) : 1, left = Math.ceil((S.turboEnd - now()) / 1000);
    live.note.textContent = left > 0 ? `TURBO x5 · ${left}s` : m > 1 ? `COMBO x${m}` : `+${fmt(power())} per tap`;
    live.combo.style.transform = `scaleX(${S.lv.combo && fast ? Math.min(1, S.combo / (S.lv.combo >= 10 ? 100 : S.lv.combo >= 5 ? 50 : 20)) : 0})`;
  }
  function flyRocket() {
    rocket?.remove();
    rocket = btn('tc-rocket', () => {
      rocket.remove(); rocket = null; hap('heavy'); send('rocket');
    }, icon('rocket'));
    rocket.setAttribute('aria-label', 'Catch the turbo rocket');
    body.append(rocket);
  }

  /* ---------- Sahifalar ---------- */
  const row = (ic, title, info, action, extra = '') => h('div', 'tc-row ' + extra, h('span', 'tc-ic', icon(ic)), h('div', '', h('b', '', title), h('small', '', info)), action);
  const act = (text, fn, off) => { const b = btn('claim', fn, text); b.disabled = !!off; return b; };
  const title = t => h('h3', '', t);
  const viaAd = key => window.watch?.('tc' + key, 'Boost added').then(ok => { if (ok) act2('sync'); });
  const useBoost = async key => {
    if (!await send('use', { key })) return;
    show(key === 'full' ? 'tap' : 'tap');
    if (key === 'turbo') flyRocket();
  };
  const openLink = url => { try { tg.openTelegramLink(url); } catch { open2(url); } };
  const open2 = url => window.open(url, '_blank');

  const VIEWS = {
    tap() {
      const tilt = coinBox(S.skin, 'big'), burst = h('i', 'tc-burst');
      burst.style.borderColor = LOOK[S.skin][0][0];
      const c = h('div', 'tc-coin', burst, tilt);
      c.onpointerdown = hit;
      const bar = h('i'), energy = h('b'), note = h('p', 'tc-note'), cm = h('i');
      live = { coin: c, tilt, burst, bar, energy, note, combo: cm };
      queueMicrotask(meter);
      return [note, h('div', 'tc-thin', cm), h('div', 'tc-stage', c), h('div', 'tc-energy', h('span', '', icon('bolt'), ' ', energy), h('small', '', TC.SKINS[S.skin][0])), h('div', 'tc-bar', bar)];
    },
    boosts() {
      const free = (name, info, ic, k) => row(ic, name, `${info} · ${S[k]} left`, S[k]
        ? act('Use', () => useBoost(k))
        : act('Watch ad', () => viaAd(k)));
      return [title('Free daily boosts'),
        free('Full Energy', 'Refill to 100%', 'bolt', 'full'),
        free('Turbo Rocket', '20s of x5, no energy used', 'rocket', 'turbo'),
        ...(S.rocket ? [btn('btn main', () => { show('tap'); flyRocket(); }, 'Launch your rocket')] : []),
        title('Upgrades'),
        ...BOOSTS.map(b => {
          const lv = S.lv[b[0]], max = lv >= 20, price = TC.cost(S, b);
          return row(b[5], `${b[1]} · Lv ${lv}`, b[2], act(max ? 'MAX' : short(price), () => { hap('heavy'); act2('buy', { key: b[0] }); }, max || S.bal < price));
        })];
    },
    tasks() {
      const claimedToday = S.claimed === S.day, yesterday = S.claimed === new Date(now() - 864e5).toISOString().slice(0, 10);
      const next = claimedToday ? S.streak : yesterday ? S.streak % 7 + 1 : 1;
      const days = h('div', 'tc-days', ...STREAK.map((n, i) => h('span', i < (claimedToday ? next : next - 1) ? 'got' : i === next - 1 ? 'now' : '', h('small', '', 'Day ' + (i + 1)), h('b', '', short(n)))));
      const claim = btn('btn main', () => { hap('medium'); act2('streak'); }, claimedToday ? 'Come back tomorrow' : `Claim day ${next}`);
      claim.disabled = claimedToday;
      const task = (id, ic, name, text, n, done, action) => row(ic, name, `${text} · +${short(n)}`, done ? act('Done', null, true) : action);
      const claimBtn = (id, ok = true) => act('Claim', () => act2('task', { key: id }), !ok);
      // Kanal va hamkor bot: avval ochiladi, keyin tekshiriladi
      const channel = h('div', 'tc-two', act('Join', () => openLink('https://t.me/alterarena')), act('Check', () => act2('task', { key: 'channel' })));
      const partner = S.once.partnerAt ? claimBtn('partner') : act('Open', async () => { openLink('https://t.me/alterarenabot'); await act2('open', { key: 'partner' }); });
      return [title('Partner tasks'),
        task('channel', 'send', 'Join Alter Arena channel', '@alterarena', 5000, S.once.channel, channel),
        task('partner', 'rocket', 'Try Alter Arena bot', '@alterarenabot', 3000, S.once.partner, partner),
        title('Daily streak'), days, claim,
        title('Tasks'),
        task('taps', 'gold', 'Tap 1,000 times today', `${fmt(Math.min(S.dayTaps, 1000))}/1,000`, 5000, S.done.taps, claimBtn('taps', S.dayTaps >= 1000)),
        task('battle', 'pad', 'Score in a Battleworld game', 'Play any game today', 3000, S.done.battle, info.today > 0 ? claimBtn('battle') : act('Go', () => close())),
        task('share', 'send', 'Share the game', 'Send it to a friend, once', 2000, S.once.share, S.once.shareAt ? claimBtn('share') : act('Go', async () => { window.tcShare?.(); await act2('open', { key: 'share' }); })),
      ];
    },
    league() {
      const at = TC.league(S), next = LEAGUES[at + 1];
      const bar = h('i'); bar.style.transform = `scaleX(${next ? (S.total - LEAGUES[at][1]) / (next[1] - LEAGUES[at][1]) : 1})`;
      return [h('h2', 'big center', LEAGUES[at][0] + ' league'), h('p', 'sub', next ? `${fmt(next[1] - S.total)} more to ${next[0]}` : 'You reached the top league'), h('div', 'tc-bar', bar),
        ...LEAGUES.map(([name, n], i) => row(i > 3 ? 'gem' : 'cup', name, `From ${fmt(n)} Tencoin`, i <= at ? h('span', 'tc-ok', icon('check')) : h('span'), i === at ? 'now' : '')),
        h('p', 'sub', 'Tencoin is an in-game score. It is not money or cryptocurrency.'),
        title('Your stats'),
        row('gold', 'Collected in total', fmt(S.total), h('span')), row('fire', 'Total taps', fmt(S.taps), h('span')), row('phone', 'Auto-Tap per hour', fmt(TC.botRate(S) * 3600), h('span'))];
    },
    frens() {
      const n = info.invites || 0, done = S.done.fren || 0;
      return [h('h2', 'big center', 'Invite friends'), h('p', 'sub', 'Each friend who joins today: +1 game play and 2,500 Tencoin'),
        btn('btn main', () => window.tcShare?.(), icon('send'), ' Send invite'),
        row('send', 'Joined today', `${n} friends`, act(n > done ? 'Claim ' + short((n - done) * 2500) : 'Claim', () => act2('fren'), n <= done))];
    },
    country() {
      const code = info.country, mine = (info.coins || []).find(c => c[0] === code)?.[1] || 0;
      const rank = (info.coins || []).findIndex(c => c[0] === code) + 1;
      const name = code ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code) : 'your country';
      const give = btn('btn main', () => {
        const text = `Send all ${fmt(S.bal)} Tencoin to ${name}? You cannot take it back.`;
        const yes = () => { hap('heavy'); act2('donate'); };
        try { tg.showConfirm(text, ok => ok && yes()); } catch { if (confirm(text)) yes(); }
      }, `Add ${fmt(S.bal)} to ${name}`);
      give.disabled = !code || S.bal < 100;
      return [h('h2', 'big center', `Power up ${name}`), h('p', 'sub', 'Your Tencoin lifts your country in the Tencoin ranking'), give,
        row('cup', mine ? `#${rank} with ${fmt(mine)}` : 'No Tencoin yet', 'Country total', h('span')),
        row('gold', fmt(S.given), 'You have added', h('span')),
        title('Top countries'),
        ...(info.coins || []).filter(c => c[1] > 0).slice(0, 10).map(([c, v], i) => row('flag', `${i + 1}. ${new Intl.DisplayNames(['en'], { type: 'region' }).of(c)}`, fmt(v) + ' Tencoin', h('span'), c === code ? 'now' : ''))];
    },
    skins() {
      let at = S.skin;
      const stage = h('div', 'tc-preview'), info = h('div', 'tc-info'), grid = h('div', 'tc-grid');
      const pick = i => {
        at = i;
        const [name, price, tap, rg] = TC.SKINS[i], mine = S.owned.includes(i);
        stage.replaceChildren(coinBox(i, 'spin'));
        const b = btn('btn main', async () => { hap('heavy'); if (await send('skin', { i })) { head(); show('skins'); } }, S.skin === i ? 'Selected' : mine ? 'Use this coin' : `Buy for ${fmt(price)}`);
        b.disabled = S.skin === i || (!mine && S.bal < price);
        info.replaceChildren(h('b', '', name), h('small', '', tap || rg ? `+${tap} tap power · +${Math.round(rg * 100)}% energy recharge` : 'Your first coin'), b);
        [...grid.children].forEach((c, k) => c.setAttribute('aria-pressed', k === at));
      };
      grid.append(...TC.SKINS.map((s, i) => btn(S.owned.includes(i) ? 'owned' : '', () => pick(i), coinBox(i, 'mini'), h('small', '', S.owned.includes(i) ? 'Owned' : short(s[1])))));
      pick(at);
      return [stage, info, grid];
    },
  };

  /* ---------- Ochish, yopish, bosh sahifadagi banner ---------- */
  function open() {
    root.hidden = false; show('tap');
    window.FX?.overlay(close);
    act2('sync');
  }
  function close() {
    if (root.hidden) return;
    if (!modal.hidden) { modal.hidden = true; return; }
    if (pending) send('sync');
    root.hidden = true; window.FX?.overlay(null); head();
  }

  const banner = btn('tc-hero', open,
    h('div', 'tc-hero-text', h('b', '', 'TENCOIN'), h('span', '', 'Tap & Earn'), h('small', '', icon('gold'), ' ', h('em', '', '0')), h('i', '', 'PLAY')),
    coinBox(2, 'spin hero'), ...Array.from({ length: 7 }, (_, i) => { const p = h('u'); p.style.cssText = `left:${8 + i * 13}%;animation-delay:${i * .55}s`; return p; }));
  banner.querySelector('em').id = 'tc-herobal';
  q('#home').prepend(banner);

  setInterval(() => {
    if (root.hidden || !ready) return;
    TC.tick(S, now());
    head(); meter();
  }, 500);
  setInterval(() => { if (pending) send('sync'); }, 1500);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (pending) send('sync'); } else if (ready && !root.hidden) send('sync');
  });
  send('sync');
  window.tencoin = { open, close, send, get state() { return S; } };
})();
