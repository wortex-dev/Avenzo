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
  // Har bir tanganing nur rangi; rasmlar coins/ papkasida
  const GLOW = ['#c79bff', '#6cc6ff', '#6dffb0', '#ff8a6b', '#e08bff', '#f0a6ff', '#ffd76a', '#7db8ff', '#e8f6ff', '#ffffff'];
  function coinBox(i, cls) {
    const box = h('div', 'coin3d ' + cls), src = `/coins/zc${i}.webp`;
    const pic = Object.assign(new Image(), { src, alt: TC.SKINS[i][0], draggable: false, decoding: 'async' });
    box.style.setProperty('--glow-c', GLOW[i]);
    box.append(pic);
    // Yaltirash faqat tanganing o'zida ko'rinadi
    if (cls !== 'mini') { const shine = h('i', 'shine'); shine.style.webkitMaskImage = shine.style.maskImage = `url(${src})`; box.append(shine); }
    return box;
  }
  // Bosish ekranida barmoqni sursa tanga aylanadi, bosish esa hisoblanaveradi
  function turnable(c) {
    let id = null, x = 0, y = 0, moved = false;
    c.addEventListener('pointerdown', e => { if (id === null) { id = e.pointerId; x = e.clientX; y = e.clientY; moved = false; } });
    c.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      if (!moved && Math.hypot(e.clientX - x, e.clientY - y) < 14) return;
      if (!moved) { moved = true; try { c.setPointerCapture(id); } catch {} }
      window.Coin3D?.grab((e.clientX - x) * .016, (e.clientY - y) * .016); x = e.clientX; y = e.clientY;
    });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { if (e.pointerId === id) id = null; });
  }
  // Katta tanga 3D ko'rinishda; WebGL bo'lmasa rasm qoladi
  function live3d(box, i, mode) { queueMicrotask(() => window.Coin3D?.mount(box, i, mode, GLOW[i], TC.SKINS[i][0])); return box; }

  /* ---------- Holat: balans serverda, telefonda faqat ko'rsatiladi ---------- */
  const { BOOSTS, LEAGUES, STREAK } = TC;
  let S = TC.fresh(Date.now()), ready = false, skew = 0, pending = 0, info = { invites: 0, today: 0, board: [], country: '' };
  let muted = false;
  try { muted = localStorage.getItem('tcmute') === '1'; } catch {}
  const now = () => Date.now() + skew;
  const money = () => S.inf ? '∞' : fmt(S.bal);
  const power = () => TC.power(S), limit = () => TC.limit(S);
  const oldBalance = () => { try { return JSON.parse(localStorage.getItem('tc1:' + (tg?.initDataUnsafe?.user?.id || 0))).bal; } catch { return 0; } };

  // So'rovlar navbat bilan ketadi, taplar to'planib yuboriladi
  let queue = Promise.resolve();
  function send(op, data) {
    return queue = queue.then(async () => {
      const n = pending; pending = 0;
      try {
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 9000);
        let r, j;
        try {
          r = await fetch('/api/tc', { method: 'POST', body: JSON.stringify({ initData: tg?.initData, op, n, old: ready ? 0 : oldBalance(), ...data }), signal: stop.signal });
          j = await r.json();
        } finally { clearTimeout(timer); }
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
    balEl.textContent = money();
    leagueEl.textContent = LEAGUES[TC.league(S)][0] + ' league';
    soundBtn.replaceChildren(icon(muted ? 'belloff' : 'bell'));
    const hero = q('#tc-herobal'); if (hero) hero.textContent = money();
  }
  // Bo'limlar: tanlangani eslab qolinadi
  const picked = {};
  function seg(key, groups) {
    picked[key] ??= 0;
    const panels = groups.map(g => h('div', 'panel', ...g[1]));
    const bar = h('div', 'seg', ...groups.map(([name, , count], i) => btn('', () => { picked[key] = i; sync(); body.scrollTop = 0; }, name, ...(count ? [h('em', '', String(count))] : []))));
    const sync = () => { panels.forEach((p, i) => p.hidden = i !== picked[key]); [...bar.children].forEach((b, i) => b.setAttribute('aria-selected', i === picked[key])); };
    sync();
    return [bar, ...panels];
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
    if (!calm) {
      window.Coin3D?.kick(x, y);
      live.tilt.animate([{ transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
    }
    const f = floats[floatAt++ % floats.length];
    f.textContent = '+' + fmt(got); f.className = 'tc-float' + (crit ? ' crit' : '') + (S.skin >= 8 ? ' rainbow' : '');
    f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px'; f.style.color = crit ? '' : GLOW[S.skin];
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
    const vip = now() < (S.vip || 0) ? 2 : 1;
    live.note.textContent = left > 0 ? `TURBO x5 · ${left}s` : m > 1 ? `COMBO x${m}` : `+${fmt(power() * vip)} per tap${vip > 1 ? ' · VIP' : ''}`;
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
  const act = (text, fn, off) => { const b = btn(text === 'Done' ? 'claim' : /^Claim/.test(text) ? 'claim can' : 'claim', fn, text); b.disabled = !!off; return b; };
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
      const tilt = live3d(coinBox(S.skin, 'big'), S.skin, 'tap'), burst = h('i', 'tc-burst');
      burst.style.borderColor = GLOW[S.skin];
      const rays = h('i', 'tc-rays'); rays.style.setProperty('--ray', GLOW[S.skin]);
      const c = h('div', 'tc-coin', rays, burst, tilt, h('div', 'tc-orbit', h('b', '', '✦'), h('b', '', '✦'), h('b', '', '✦')));
      c.onpointerdown = hit;
      turnable(c);
      const bar = h('i'), energy = h('b'), note = h('p', 'tc-note'), cm = h('i');
      live = { coin: c, tilt, burst, bar, energy, note, combo: cm };
      queueMicrotask(meter);
      return [note, h('div', 'tc-thin', cm), h('div', 'tc-stage', c), h('div', 'tc-energy', h('span', '', icon('bolt'), ' ', energy), h('small', '', TC.SKINS[S.skin][0] + ' · swipe to turn')), h('div', 'tc-bar', bar)];
    },
    boosts() {
      const free = (name, info, ic, k) => row(ic, name, `${info} · ${S[k]} left`, S[k]
        ? act('Use', () => useBoost(k))
        : act('Watch ad', () => viaAd(k)));
      return seg('boosts', [
        ['Free boosts', [
          free('Turbo Rocket', '20s of x5, no energy used', 'rocket', 'turbo'),
          free('Full Energy', 'Refill to 100%', 'bolt', 'full'),
          ...(S.rocket ? [btn('btn main', () => { show('tap'); flyRocket(); }, 'Launch your rocket')] : [])]],
        // Hozir olsa bo'ladiganlari tepada, kuchlisi birinchi
        ['Upgrades', [...BOOSTS].sort((x, y) => (S.lv[x[0]] >= 20) - (S.lv[y[0]] >= 20) || (S.bal >= TC.cost(S, y)) - (S.bal >= TC.cost(S, x)) || TC.cost(S, y) - TC.cost(S, x)).map(b => {
          const lv = S.lv[b[0]], max = lv >= 20, price = TC.cost(S, b);
          return row(b[5], `${b[1]} · Lv ${lv}`, b[2], act(max ? 'MAX' : short(price), () => { hap('heavy'); act2('buy', { key: b[0] }); }, max || S.bal < price));
        })],
      ]);
    },
    tasks() {
      const claimedToday = S.claimed === S.day, yesterday = S.claimed === new Date(now() - 864e5).toISOString().slice(0, 10);
      const next = claimedToday ? S.streak : yesterday ? S.streak % 7 + 1 : 1;
      const days = h('div', 'tc-days', ...STREAK.map((n, i) => h('span', i < (claimedToday ? next : next - 1) ? 'got' : i === next - 1 ? 'now' : '', h('small', '', 'Day ' + (i + 1)), h('b', '', short(n)))));
      const claim = btn('btn main', () => { hap('medium'); act2('streak'); }, claimedToday ? 'Come back tomorrow' : `Claim day ${next}`);
      claim.disabled = claimedToday;
      // Tartib: avval olsa bo'ladigani, keyin katta mukofot, bajarilgani eng pastda
      const task = (id, ic, name, text, n, done, action) => Object.assign(row(ic, name, `${text} · +${short(n)}`, done ? act('Done', null, true) : action, done ? 'finished' : ''), { rank: (done ? -1e9 : 0) + (!done && action.classList?.contains('can') && !action.disabled ? 1e8 : 0) + n });
      const ordered = list => list.sort((a, b) => b.rank - a.rank);
      const claimBtn = (id, ok = true) => act('Claim', () => act2('task', { key: id }), !ok);
      // Kanal va hamkor bot: avval ochiladi, keyin tekshiriladi
      const channel = h('div', 'tc-two', act('Join', () => openLink('https://t.me/alterarena')), act('Check', () => act2('task', { key: 'channel' })));
      const partner = S.once.partnerAt ? claimBtn('partner') : act('Open', async () => { openLink('https://t.me/alterarenabot'); await act2('open', { key: 'partner' }); });
      const sponsors = (info.sponsors || []).map(t => {
        const open = btn('claim', async () => { openLink(t.url); await act2('open', { key: 'sp' + t.id }); }, 'Open');
        const check = btn('claim', () => act2('sptask', { key: t.id }), t.channel ? 'Check' : 'Claim');
        return task('sp' + t.id, t.channel ? 'send' : 'rocket', t.title, 'Sponsored', t.reward, t.done, h('div', 'tc-two', open, check));
      });
      const social = ordered([...sponsors,
        task('channel', 'send', 'Join Alter Arena channel', '@alterarena', 5000, S.once.channel, channel),
        task('partner', 'rocket', 'Try Alter Arena bot', '@alterarenabot', 3000, S.once.partner, partner),
        task('share', 'send', 'Share the game', 'Send it to a friend, once', 2000, S.once.share, S.once.shareAt ? claimBtn('share') : act('Go', async () => { window.tcShare?.(); await act2('open', { key: 'share' }); }))]);
      const daily = ordered([
        task('taps', 'gold', 'Tap 1,000 times today', `${fmt(Math.min(S.dayTaps, 1000))}/1,000`, 5000, S.done.taps, claimBtn('taps', S.dayTaps >= 1000)),
        task('battle', 'pad', 'Score in a Battleworld game', 'Play any game today', 3000, S.done.battle, info.today > 0 ? claimBtn('battle') : act('Go', () => close()))]);
      const ready = list => list.filter(r => r.rank >= 1e7).length;
      return seg('tasks', [
        ['Daily', [title('Daily streak · up to ' + short(Math.max(...STREAK))), days, claim, title('Today'), ...daily], ready(daily) + (claimedToday ? 0 : 1)],
        ['Earn more', social, ready(social)],
      ]);
    },
    league() {
      const at = TC.league(S), next = LEAGUES[at + 1];
      const bar = h('i'); bar.style.transform = `scaleX(${next ? (S.total - LEAGUES[at][1]) / (next[1] - LEAGUES[at][1]) : 1})`;
      return [h('h2', 'big center', LEAGUES[at][0] + ' league'), h('p', 'sub', next ? `${fmt(next[1] - S.total)} more to ${next[0]}` : 'You reached the top league'), h('div', 'tc-bar', bar),
        ...LEAGUES.map(([name, n], i) => row(i > 3 ? 'gem' : 'cup', name, `From ${fmt(n)} Tencoin`, i <= at ? h('span', 'tc-ok', icon('check')) : h('span'), i === at ? 'now' : '')).reverse(),
        h('p', 'sub', 'Tencoin is an in-game score. It is not money or cryptocurrency.'),
        title('Your stats'),
        row('gold', 'Collected in total', fmt(S.total), h('span')), row('fire', 'Total taps', fmt(S.taps), h('span')), row('phone', 'Auto-Tap per hour', fmt(TC.botRate(S) * 3600), h('span'))];
    },
    frens() {
      const n = info.invites || 0, done = S.done.fren || 0;
      return [h('h2', 'big center', 'Invite friends'), h('p', 'sub', 'Each friend who joins today: +1 play, 1 wheel spin and 2,500 Tencoin'),
        btn('btn main', () => window.tcShare?.(), icon('send'), ' Send invite'),
        row('send', 'Joined today', `${n} friends`, act(n > done ? 'Claim ' + short((n - done) * 2500) : 'Claim', () => act2('fren'), n <= done))];
    },
    country() {
      const code = info.country, board = info.board || [];
      const total = board.find(c => c[0] === code)?.[1] || 0, rank = board.findIndex(c => c[0] === code) + 1;
      const name = code ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code) : 'your country';
      const max = S.inf ? 0 : Math.floor(S.bal / 10) * 10;
      const input = Object.assign(h('input', 'tc-amount'), { type: 'text', inputMode: 'numeric', placeholder: 'Amount of Tencoin', autocomplete: 'off' });
      input.setAttribute('aria-label', 'Amount of Tencoin to add');
      const value = () => Math.floor(Number(input.value.replace(/\D/g, '')) / 10) * 10;
      const give = btn('btn main', () => {
        const amount = value();
        const text = `Turn ${fmt(amount)} Tencoin into ${fmt(amount / 10)} points for ${name}? You cannot take it back.`;
        const yes = () => { hap('heavy'); act2('donate', { amount }); };
        try { tg.showConfirm(text, ok => ok && yes()); } catch { if (confirm(text)) yes(); }
      }, '');
      const sync = () => {
        const amount = value();
        give.disabled = !code || amount < 100 || amount > max;
        give.textContent = S.inf ? 'Unlimited admin coins don’t count here' : max < 100 ? 'Collect at least 100 Tencoin' : amount > max ? 'Not enough Tencoin' : amount < 100 ? 'Enter 100 or more' : `Add ${fmt(amount / 10)} points to ${name}`;
      };
      const set = n => { input.value = n ? fmt(n) : ''; sync(); };
      input.oninput = () => { const n = Number(input.value.replace(/\D/g, '').slice(0, 15)); input.value = n ? fmt(n) : ''; sync(); };
      const chips = h('div', 'tc-chips', ...[['10%', .1], ['25%', .25], ['50%', .5], ['All', 1]].map(([label, part]) => {
        const b = btn('', () => set(Math.floor(max * part / 10) * 10), label); b.disabled = max < 100; return b;
      }));
      input.disabled = max < 100;
      set(0);
      return [h('h2', 'big center', `Power up ${name}`), h('p', 'sub', '10 Tencoin = 1 point in the world ranking'), input, chips, give,
        row('cup', total ? `#${rank} with ${fmt(total)} points` : 'No points yet', 'World ranking', h('span')),
        row('gold', fmt(S.given), 'Tencoin you have added', h('span'))];
    },
    skins() {
      const powers = i => {
        const [, , tap, rg, en, crit] = TC.SKINS[i];
        return i ? [`+${tap} per tap`, `+${Math.round(rg * 100)}% recharge`, `+${fmt(en)} energy`, ...(crit ? [`${crit}% x10 hit`] : [])] : ['Your first coin'];
      };
      let at = S.skin;
      const stage = h('div', 'tc-preview'), info = h('div', 'tc-info'), grid = h('div', 'tc-grid');
      const pick = i => {
        at = i;
        const [name, price] = TC.SKINS[i], mine = S.owned.includes(i);
        stage.replaceChildren(live3d(coinBox(i, 'turn'), i, 'turn'), h('small', '', 'Swipe the coin to turn it around'));
        const b = btn('btn main', async () => { hap('heavy'); if (await send('skin', { i })) { head(); show('skins'); } }, S.skin === i ? 'Selected' : mine ? 'Use this coin' : `Buy for ${fmt(price)}`);
        b.disabled = S.skin === i || (!mine && S.bal < price);
        info.replaceChildren(h('b', '', name), h('div', 'tc-powers', ...powers(i).map(p => h('span', '', p))), b);
        [...grid.children].forEach(c => c.setAttribute('aria-pressed', +c.dataset.i === at));
      };
      grid.append(...TC.SKINS.map((s, i) => { const b = btn(S.owned.includes(i) ? 'owned' : '', () => pick(i), coinBox(i, 'mini'), h('small', '', S.owned.includes(i) ? 'Owned' : short(s[1]))); b.dataset.i = i; return b; }).reverse());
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
    coinBox(6, 'spin hero'), ...Array.from({ length: 7 }, (_, i) => { const p = h('u'); p.style.cssText = `left:${8 + i * 13}%;animation-delay:${i * .55}s`; return p; }));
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
