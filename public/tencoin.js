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
  // [nomi, narx, tap bonusi, energiya tiklanishi, [och, o'rta, to'q], naqsh]
  const SKINS = [
    ['Starter Bronze', 0, 0, 0, ['#d9a272', '#a8683a', '#5e3517'], 'plain'],
    ['Polished Silver', 5e3, 1, 0, ['#ffffff', '#b8c2cf', '#646e7e'], 'mirror'],
    ['Royal Gold', 25e3, 2, .1, ['#fff3b0', '#eab530', '#8a5f04'], 'sun'],
    ['Emerald Jade', 1e5, 4, .1, ['#a7f3d0', '#0f9d6c', '#04402c'], 'jade'],
    ['Cyber Neon', 35e4, 6, .1, ['#2a2a36', '#14141c', '#06060a'], 'neon'],
    ['Ruby Inferno', 1e6, 9, .2, ['#ff9aa8', '#d1123f', '#4c0214'], 'ruby'],
    ['Platinum Crown', 3e6, 12, .2, ['#ffffff', '#d5e6f5', '#7f97b3'], 'crown'],
    ['Pure Diamond', 1e7, 16, .3, ['#ffffff', '#a9e4ff', '#4f7fd1'], 'diamond'],
    ['Obsidian Dragon', 35e6, 20, .4, ['#3a2f38', '#141016', '#020103'], 'dragon'],
    ['Cosmic God ZC', 1e8, 25, .5, ['#fff6d8', '#5b3fbf', '#0a0524'], 'cosmic'],
  ];
  let uid = 0;
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n, i)).join('');
  const PATTERN = {
    plain: () => '<circle cx="100" cy="100" r="66" fill="none" stroke="#0004" stroke-width="3"/>',
    mirror: () => '<path d="M36 72Q100 8 164 72Q100 52 36 72Z" fill="#fff9"/>' + ring(48, a => `<path d="M100 27v9" stroke="#0005" stroke-width="2" transform="rotate(${a} 100 100)"/>`),
    sun: () => ring(36, (a, i) => `<path d="M100 36L104 ${i % 2 ? 54 : 48}H96Z" fill="#fff8" transform="rotate(${a} 100 100)"/>`) + '<circle cx="100" cy="100" r="44" fill="none" stroke="#7a5200" stroke-width="3" stroke-dasharray="3 5"/>',
    jade: () => '<circle cx="100" cy="100" r="78" fill="none" stroke="#f2c94c" stroke-width="7"/><circle cx="100" cy="100" r="50" fill="#5dffb533"/><path d="M45 120C70 90 60 70 100 50M110 160C130 120 160 130 165 85M50 70l35 20" fill="none" stroke="#d6ffe9" stroke-width="2" opacity=".45"/>',
    neon: id => `<defs><pattern id="c${id}" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h5v5H0zM5 5h5v5H5z" fill="#ffffff12"/></pattern></defs><circle cx="100" cy="100" r="80" fill="url(#c${id})"/><g fill="none" stroke-linecap="round"><circle cx="100" cy="100" r="70" stroke="#7c3aed" stroke-width="5" stroke-dasharray="90 30"/><circle cx="100" cy="100" r="58" stroke="#22d3ee" stroke-width="3" stroke-dasharray="40 22"/><path d="M40 100h18l8-14M160 100h-18l-8 14M100 40v14" stroke="#22d3ee" stroke-width="3"/></g>`,
    ruby: () => ring(16, a => `<path d="M100 14C110 26 108 32 100 40C94 32 90 28 100 14Z" fill="#ffb020" transform="rotate(${a} 100 100)"/>`) + '<path d="M100 40L152 70V130L100 160L48 130V70Z" fill="#ff2e5533" stroke="#ffd0d8" stroke-width="2"/><path d="M100 40L48 130H152ZM48 70H152L100 160Z" fill="none" stroke="#ffd0d8" opacity=".45"/>',
    crown: () => ring(12, a => `<path d="M89 30L92 18L96 25L100 13L104 25L108 18L111 30Z" fill="#fff" stroke="#6b85a6" transform="rotate(${a} 100 100)"/>`) + '<circle cx="100" cy="100" r="56" fill="none" stroke="#8fb7e8" stroke-width="2"/><circle cx="100" cy="100" r="62" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>',
    diamond: () => ring(12, (a, i) => `<path d="M100 100L77 22H123Z" fill="${['#ffffff66', '#7dd3fc55', '#f0abfc44', '#ffffff22'][i % 4]}" stroke="#fff" stroke-opacity=".7" transform="rotate(${a} 100 100)"/>`) + '<path d="M100 48L145 74V126L100 152L55 126V74Z" fill="#e0f6ffcc" stroke="#fff" stroke-width="2"/>',
    dragon: () => '<g fill="none" stroke="#ff9d1e" stroke-linecap="round"><path d="M30 80L55 88L62 112L45 135M62 112L84 122M170 70L146 82L150 108L172 128M146 82L128 64L134 40M70 166L86 144L112 152L128 172M80 30L88 52" stroke-width="4"/><path d="M55 88L72 74M150 108L130 120M86 144L76 130" stroke-width="2"/></g>' + ring(24, a => `<path d="M100 18l5 9h-10z" fill="#ff7a00" transform="rotate(${a} 100 100)"/>`),
    cosmic: () => '<g class="galaxy"><path d="M100 100C130 70 165 95 150 130C130 175 55 165 45 115C35 55 105 25 155 52" fill="none" stroke="#c4a8ff" stroke-width="10" opacity=".4" stroke-linecap="round"/>' + Array.from({ length: 36 }, (_, i) => { const a = i * 2.4, r = 14 + (i * 17) % 62; return `<circle cx="${100 + Math.cos(a) * r}" cy="${100 + Math.sin(a) * r}" r="${i % 5 ? 1.2 : 2.6}" fill="#fff"/>`; }).join('') + '</g><circle cx="100" cy="100" r="80" fill="none" stroke="#ffe9a8" stroke-width="6"/>',
  };
  function coin(i) {
    const [name, , , , [a, b, c], p] = SKINS[i], id = ++uid;
    const zc = (dx, fill, extra = '') => `<text x="${100 + dx}" y="${121 + dx}" text-anchor="middle" font-size="60" font-weight="800" font-family="'Plus Jakarta Sans',sans-serif" letter-spacing="-3" fill="${fill}" ${extra}>ZC</text>`;
    const face = p === 'neon' ? '#a855f7' : p === 'dragon' ? '#ffb02e' : `url(#f${id})`;
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${name}"><defs>
      <radialGradient id="g${id}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>
      <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${p === 'cosmic' ? '#ffd76a' : a}"/></linearGradient>
      <clipPath id="k${id}"><circle cx="100" cy="100" r="92"/></clipPath></defs>
      <circle cx="100" cy="100" r="97" fill="${c}"/>
      <circle cx="100" cy="100" r="94" fill="none" stroke="${p === 'neon' ? '#7c3aed' : a}" stroke-width="6" stroke-dasharray="4 3.4"/>
      <circle cx="100" cy="100" r="89" fill="url(#g${id})" stroke="${a}" stroke-width="2"/>
      ${PATTERN[p](id)}
      ${zc(3, '#0009')}${zc(-1.5, '#fff8')}${zc(0, face, p === 'neon' ? 'stroke="#22d3ee" stroke-width="2"' : '')}
      <ellipse cx="72" cy="50" rx="34" ry="15" fill="#fff" opacity="${p === 'plain' ? .12 : .32}" transform="rotate(-32 72 50)"/>
      ${i > 1 ? `<g clip-path="url(#k${id})"><rect class="sweep" x="-80" y="-20" width="34" height="240" fill="#fff" opacity=".28"/></g>` : ''}
    </svg>`;
  }
  const coinBox = (i, cls) => { const d = h('div', 'coin3d ' + cls); d.innerHTML = coin(i); return d; };

  /* ---------- Holat ---------- */
  // [kalit, nomi, izoh, boshlang'ich daraja, boshlang'ich narx, ikonka]
  const BOOSTS = [
    ['tap', 'Multitap', '+1 Tencoin per tap', 1, 200, 'gold'],
    ['limit', 'Energy Limit', '+500 max energy', 1, 200, 'bolt'],
    ['speed', 'Recharging Speed', '+1 energy per second', 1, 300, 'fire'],
    ['bot', 'Auto-Tap Bot', 'Collects for up to 12 hours while you are away', 0, 2000, 'phone'],
    ['crit', 'Critical Hit', '+0.5% chance of a x10 hit', 0, 1000, 'star'],
    ['combo', 'Combo Multiplier', 'Fast tapping builds x2, x3, x4', 0, 1500, 'sparkle'],
    ['chest', 'Lucky Chest', 'A bonus chest every 500 taps', 0, 2500, 'gift'],
    ['magnet', 'Magnet Aura', '+15% or more on bot and task rewards', 0, 5000, 'shield'],
  ];
  const LEAGUES = [['Bronze', 0], ['Silver', 5e3], ['Gold', 1e5], ['Platinum', 1e6], ['Diamond', 1e7], ['Master', 1e8]];
  const STREAK = [500, 1000, 2500, 5000, 10000, 25000, 50000];
  const day = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA');
  const fresh = () => ({ bal: 0, total: 0, taps: 0, energy: 1000, ts: Date.now(), lv: Object.fromEntries(BOOSTS.map(b => [b[0], b[3]])), owned: [0], skin: 0, day: '', full: 3, turbo: 3, dayTaps: 0, done: {}, streak: 0, claimed: '', once: {}, muted: false });
  const user = () => tg?.initDataUnsafe?.user?.id || 0;
  const key = () => 'tc1:' + user();
  let S = fresh(), loaded = false, dirty = false;

  const parse = raw => { try { const v = JSON.parse(raw); return v && typeof v.total === 'number' ? v : null; } catch { return null; } };
  const adopt = v => { S = { ...fresh(), ...v, lv: { ...fresh().lv, ...v.lv } }; };
  function save() {
    if (!loaded || !dirty) return;
    dirty = false; S.ts = Date.now();
    const raw = JSON.stringify(S);
    try { localStorage.setItem(key(), raw); } catch {}
    if (since('6.9')) try { tg.CloudStorage.setItem('tc1', raw); } catch {}
  }
  const touch = () => { dirty = true; };

  const skin = () => SKINS[S.skin];
  const power = () => S.lv.tap + skin()[2];
  const limit = () => 1000 + 500 * (S.lv.limit - 1);
  const regen = () => S.lv.speed * (1 + skin()[3]);
  const magnet = () => S.lv.magnet ? 1.14 + .01 * S.lv.magnet : 1;
  const cost = b => b[4] * 2 ** (S.lv[b[0]] - b[3]);
  const league = () => LEAGUES.reduce((at, l, i) => S.total >= l[1] ? i : at, 0);
  function earn(n) { S.bal += n; S.total += n; touch(); }
  function newDay() {
    if (S.day === day()) return;
    Object.assign(S, { day: day(), full: 3, turbo: 3, dayTaps: 0, done: {} }); touch();
  }
  // Yo'q bo'lgan vaqt: energiya tiklanadi, bot tanga yig'adi
  function offline() {
    const away = Math.max(0, (Date.now() - S.ts) / 1000);
    S.energy = Math.min(limit(), S.energy + away * regen());
    const got = Math.floor(Math.min(away, 43200) * S.lv.bot * .5 * magnet());
    if (got > 0 && away > 60) { earn(got); return got; }
    return 0;
  }

  /* ---------- Ovoz: metall jarang (Web Audio) ---------- */
  let ac, heat = 0, lastSound = 0;
  function ding(crit) {
    if (S.muted || window.FX?.muted) return;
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
  const soundBtn = btn('iconbtn', () => { S.muted = !S.muted; touch(); head(); }); soundBtn.setAttribute('aria-label', 'Tencoin sound');
  modal.hidden = true;
  root.append(h('div', 'tc-top', btn('pill', () => close(), icon('back'), ' Back'), leagueEl, soundBtn), h('div', 'tc-money', h('small', '', 'Tencoin balance'), balEl), body, nav, modal);
  document.body.append(root);
  let tab = 'tap', live = {};
  const TABS = [['tap', 'gold', 'Tap'], ['boosts', 'rocket', 'Boosts'], ['tasks', 'check', 'Tasks'], ['league', 'cup', 'Leagues'], ['frens', 'send', 'Frens'], ['skins', 'sparkle', 'Skins']];
  nav.append(...TABS.map(([id, ic, name]) => { const b = btn('', () => show(id), h('span', '', icon(ic)), name); b.dataset.tab = id; return b; }));
  leagueEl.onclick = () => show('league');

  function head() {
    balEl.textContent = fmt(S.bal);
    leagueEl.textContent = LEAGUES[league()][0] + ' league';
    soundBtn.replaceChildren(icon(S.muted ? 'belloff' : 'bell'));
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
  let combo = 0, lastTap = 0, turboEnd = 0, rocket = null;
  const floats = Array.from({ length: 24 }, () => h('span', 'tc-float'));
  let floatAt = 0;
  root.append(...floats);
  const comboMult = () => !S.lv.combo ? 1 : combo >= 100 && S.lv.combo >= 10 ? 4 : combo >= 50 && S.lv.combo >= 5 ? 3 : combo >= 20 ? 2 : 1;

  function hit(e) {
    e.preventDefault();
    const turbo = Date.now() < turboEnd, price = turbo ? 0 : S.lv.tap;
    if (S.energy < price) { live.note.textContent = 'Out of energy. Use Full Energy in Boosts.'; return; }
    const now = performance.now();
    combo = now - lastTap < 600 ? combo + 1 : 1; lastTap = now;
    const crit = Math.random() < S.lv.crit * .005;
    const got = power() * (turbo ? 5 : 1) * comboMult() * (crit ? 10 : 1);
    S.energy -= price; S.taps++; S.dayTaps++; earn(got);
    if (S.lv.chest && S.taps % 500 === 0) {
      const bonus = Math.round(power() * S.lv.chest * (100 + Math.random() * 200));
      earn(bonus); popup('Lucky Chest', `${fmt(S.taps)} taps reached. The chest held:`, '+' + fmt(bonus));
    }
    ding(crit); hap(crit ? 'heavy' : 'light');

    const r = live.coin.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    if (!calm) live.tilt.animate([
      { transform: `perspective(800px) rotateX(${-y * 18}deg) rotateY(${x * 18}deg) scale(.95)` },
      { transform: 'perspective(800px) rotateX(0) rotateY(0) scale(1)' },
    ], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
    const f = floats[floatAt++ % floats.length];
    f.textContent = '+' + fmt(got); f.className = 'tc-float' + (crit ? ' crit' : '') + (skin()[5] === 'diamond' ? ' rainbow' : '');
    f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px'; f.style.color = crit ? '' : skin()[4][0];
    f.animate([
      { transform: 'translate3d(-50%,-50%,0) scale(.8)', opacity: 1 },
      { transform: 'translate3d(-50%,-170px,0) scale(1.5)', opacity: 0 },
    ], { duration: 700, easing: 'ease-out' });
    // Teriga xos zarba to'lqini
    if (!calm) live.burst.animate([{ transform: 'scale(.85)', opacity: .8 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 380, easing: 'ease-out' });
    meter(); head();
  }
  function meter() {
    if (!live.bar) return;
    live.bar.style.transform = `scaleX(${S.energy / limit()})`;
    live.energy.textContent = `${fmt(S.energy)} / ${fmt(limit())}`;
    const m = comboMult(), left = Math.ceil((turboEnd - Date.now()) / 1000);
    live.note.textContent = left > 0 ? `TURBO x5 · ${left}s` : m > 1 ? `COMBO x${m}` : `+${fmt(power())} per tap`;
    live.combo.style.transform = `scaleX(${S.lv.combo ? Math.min(1, combo / (S.lv.combo >= 10 ? 100 : S.lv.combo >= 5 ? 50 : 20)) : 0})`;
  }
  function flyRocket() {
    rocket?.remove();
    rocket = btn('tc-rocket', () => {
      turboEnd = Date.now() + 20000; rocket.remove(); rocket = null; hap('heavy'); meter();
    }, icon('rocket'));
    rocket.setAttribute('aria-label', 'Catch the turbo rocket');
    body.append(rocket);
  }

  /* ---------- Sahifalar ---------- */
  const row = (ic, title, info, action, extra = '') => h('div', 'tc-row ' + extra, h('span', 'tc-ic', icon(ic)), h('div', '', h('b', '', title), h('small', '', info)), action);
  const act = (text, fn, off) => { const b = btn('claim', fn, text); b.disabled = !!off; return b; };
  const title = t => h('h3', '', t);
  const reward = n => { const v = Math.round(n * magnet()); earn(v); hap('medium'); save(); return v; };
  const viaAd = (fn) => window.watch?.('tc', 'Boost unlocked').then(ok => { if (ok) fn(); });
  const fillEnergy = () => { S.energy = limit(); touch(); show('tap'); };
  const startTurbo = () => { show('tap'); flyRocket(); };

  const VIEWS = {
    tap() {
      const tilt = coinBox(S.skin, 'big'), burst = h('i', 'tc-burst');
      burst.style.borderColor = skin()[4][0];
      const c = h('div', 'tc-coin', burst, tilt);
      c.onpointerdown = hit;
      const bar = h('i'), energy = h('b'), note = h('p', 'tc-note'), cm = h('i');
      live = { coin: c, tilt, burst, bar, energy, note, combo: cm };
      queueMicrotask(meter);
      return [note, h('div', 'tc-thin', cm), h('div', 'tc-stage', c), h('div', 'tc-energy', h('span', '', icon('bolt'), ' ', energy), h('small', '', skin()[0])), h('div', 'tc-bar', bar)];
    },
    boosts() {
      const free = (name, info, ic, k, run) => row(ic, name, `${info} · ${S[k]}/3 today`, S[k]
        ? act('Use', () => { S[k]--; touch(); save(); run(); })
        : act('Watch ad', () => viaAd(run)));
      return [title('Free daily boosts'),
        free('Full Energy', 'Refill to 100%', 'bolt', 'full', fillEnergy),
        free('Turbo Rocket', '20s of x5, no energy used', 'rocket', 'turbo', startTurbo),
        title('Upgrades'),
        ...BOOSTS.map(b => {
          const lv = S.lv[b[0]], max = lv >= 20, price = cost(b);
          return row(b[5], `${b[1]} · Lv ${lv}`, b[2], act(max ? 'MAX' : short(price), () => {
            if (S.bal < price) return;
            S.bal -= price; S.lv[b[0]]++; touch(); save(); hap('heavy'); show('boosts');
          }, max || S.bal < price));
        })];
    },
    tasks() {
      const claimedToday = S.claimed === day(), yesterday = S.claimed === day(Date.now() - 864e5);
      const next = claimedToday ? S.streak : yesterday ? S.streak % 7 + 1 : 1;
      const days = h('div', 'tc-days', ...STREAK.map((n, i) => h('span', i < (claimedToday ? next : next - 1) ? 'got' : i === next - 1 ? 'now' : '', h('small', '', 'Day ' + (i + 1)), h('b', '', short(n)))));
      const task = (id, ic, name, info, n, ready, go) => row(ic, name, `${info} · +${short(n)}`, S.done[id] || S.once[id]
        ? act('Done', null, true)
        : ready ? act('Claim', () => { (id === 'share' ? S.once : S.done)[id] = 1; touch(); reward(n); show('tasks'); })
          : act(go ? 'Go' : 'Locked', go, !go));
      const claim = btn('btn main', () => { S.streak = next; S.claimed = day(); touch(); reward(STREAK[next - 1]); show('tasks'); }, claimedToday ? 'Come back tomorrow' : `Claim day ${next}`);
      claim.disabled = claimedToday;
      return [title('Daily streak'), days, claim,
        title('Tasks'),
        task('taps', 'gold', 'Tap 1,000 times today', `${fmt(Math.min(S.dayTaps, 1000))}/1,000`, 5000, S.dayTaps >= 1000),
        task('battle', 'pad', 'Score in a Battleworld game', 'Play any game today', 3000, window.tcState?.today > 0, close),
        task('share', 'send', 'Share the game', 'Send it to a friend, once', 2000, S.shared, () => { S.shared = true; touch(); window.tcShare?.(); show('tasks'); }),
      ];
    },
    league() {
      const at = league(), next = LEAGUES[at + 1];
      const bar = h('i'); bar.style.transform = `scaleX(${next ? (S.total - LEAGUES[at][1]) / (next[1] - LEAGUES[at][1]) : 1})`;
      return [h('h2', 'big center', LEAGUES[at][0] + ' league'), h('p', 'sub', next ? `${fmt(next[1] - S.total)} more to ${next[0]}` : 'You reached the top league'), h('div', 'tc-bar', bar),
        ...LEAGUES.map(([name, n], i) => row(i > 3 ? 'gem' : 'cup', name, `From ${fmt(n)} Tencoin`, i <= at ? h('span', 'tc-ok', icon('check')) : h('span'), i === at ? 'now' : '')),
        h('p', 'sub', 'Tencoin is an in-game score. It is not money or cryptocurrency.'),
        title('Your stats'),
        row('gold', 'Collected in total', fmt(S.total), h('span')), row('fire', 'Total taps', fmt(S.taps), h('span')), row('phone', 'Auto-Tap per hour', fmt(S.lv.bot * .5 * magnet() * 3600), h('span'))];
    },
    frens() {
      const n = window.tcState?.invites || 0, done = S.done.fren || 0;
      return [h('h2', 'big center', 'Invite friends'), h('p', 'sub', 'Each friend who joins today: +1 game play and 2,500 Tencoin'),
        btn('btn main', () => window.tcShare?.(), icon('send'), ' Send invite'),
        row('send', 'Joined today', `${n} friends`, act(n > done ? 'Claim ' + short((n - done) * 2500) : 'Claim', () => { S.done.fren = n; touch(); reward((n - done) * 2500); show('frens'); }, n <= done))];
    },
    skins() {
      let at = S.skin;
      const stage = h('div', 'tc-preview'), info = h('div', 'tc-info'), grid = h('div', 'tc-grid');
      const pick = i => {
        at = i;
        const [name, price, tap, rg] = SKINS[i], mine = S.owned.includes(i);
        stage.replaceChildren(coinBox(i, 'spin'));
        const b = btn('btn main', () => {
          if (!mine) { if (S.bal < price) return; S.bal -= price; S.owned.push(i); hap('heavy'); }
          S.skin = i; touch(); save(); head(); pick(i);
        }, S.skin === i ? 'Selected' : mine ? 'Use this coin' : `Buy for ${fmt(price)}`);
        b.disabled = S.skin === i || (!mine && S.bal < price);
        info.replaceChildren(h('b', '', name), h('small', '', tap || rg ? `+${tap} tap power · +${Math.round(rg * 100)}% energy recharge` : 'Your first coin'), b);
        [...grid.children].forEach((c, k) => c.setAttribute('aria-pressed', k === at));
      };
      grid.append(...SKINS.map((s, i) => btn(S.owned.includes(i) ? 'owned' : '', () => pick(i), coinBox(i, 'mini'), h('small', '', S.owned.includes(i) ? 'Owned' : short(s[1])))));
      pick(at);
      return [stage, info, grid];
    },
  };

  /* ---------- Ochish, yopish, bosh sahifadagi banner ---------- */
  function open() {
    load();
    newDay(); root.hidden = false; show('tap');
    window.FX?.overlay(close);
    const got = offline();
    if (got) popup('Welcome back', 'Your Auto-Tap Bot collected while you were away', '+' + fmt(got));
    head();
  }
  function close() {
    if (root.hidden) return;
    if (!modal.hidden) { modal.hidden = true; return; }
    save(); root.hidden = true; turboEnd = 0; window.FX?.overlay(null); head();
  }
  let got0 = false;
  function load() {
    if (loaded) return;
    loaded = true;
    const local = parse((() => { try { return localStorage.getItem(key()); } catch { return null; } })());
    if (local) adopt(local);
    got0 = !!local;
    // Telegram bulutidagi nusxa: boshqa qurilma yoki tozalangan xotira uchun
    if (since('6.9')) try {
      tg.CloudStorage.getItem('tc1', (err, raw) => {
        const cloud = !err && parse(raw);
        if (cloud && (!got0 || cloud.ts > S.ts && cloud.total > S.total)) { adopt(cloud); newDay(); head(); if (!root.hidden) show(tab); }
      });
    } catch {}
    newDay(); head();
  }

  const banner = btn('tc-hero', open,
    h('div', 'tc-hero-text', h('b', '', 'TENCOIN'), h('span', '', 'Tap & Earn'), h('small', '', icon('gold'), ' ', h('em', '', '0')), h('i', '', 'PLAY')),
    coinBox(2, 'spin hero'), ...Array.from({ length: 7 }, (_, i) => { const p = h('u'); p.style.cssText = `left:${8 + i * 13}%;animation-delay:${i * .55}s`; return p; }));
  banner.querySelector('em').id = 'tc-herobal';
  q('#home').prepend(banner);

  setInterval(() => {
    if (root.hidden) return;
    newDay();
    if (performance.now() - lastTap > 900) combo = 0;
    if (S.energy < limit()) { S.energy = Math.min(limit(), S.energy + regen() / 2); touch(); }
    if (S.lv.bot) earn(S.lv.bot * .5 * magnet() / 2);
    head(); meter();
  }, 500);
  setInterval(save, 3000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save(); return; }
    if (!loaded || root.hidden) return;
    const got = offline(); if (got) popup('Welcome back', 'Your Auto-Tap Bot collected while you were away', '+' + fmt(got));
  });
  addEventListener('pagehide', save);
  load();
  window.tencoin = { open, close, get state() { return S; } };
})();
