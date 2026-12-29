const $ = id => document.getElementById(id);
const tg = window.Telegram?.WebApp;
try { tg.ready(); tg.expand(); tg.disableVerticalSwipes?.(); } catch {}
const G = window.gsap, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt()));
const ref = new URLSearchParams(location.search).get('ref') || tg?.initDataUnsafe?.start_param?.match(/^ref_(\d+)$/)?.[1];
const wait = ms => new Promise(r => setTimeout(r, ms));
function img(src, alt) {
  const i = Object.assign(new Image(), { className: 'e', alt, src });
  i.onerror = () => i.replaceWith(alt);
  return i;
}
const fl = c => img(`https://hatscripts.github.io/circle-flags/flags/${c.toLowerCase()}.svg`, flag(c));
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
document.querySelectorAll('[data-i]').forEach(e => e.append(icon(e.dataset.i)));

const GAMES = [
  { id: 'catch', icon: 'gift', name: 'Gift Catch', info: 'Catch gifts, dodge bombs', hint: 'Catch the gifts. Stay away from bombs.' },
  { id: 'quiz', icon: 'brain', name: 'Brain Quiz', info: 'Logic and world', hint: '8 questions. 5 points each.' },
  { id: 'math', icon: 'bolt', name: 'Math Rush', info: 'Think fast', hint: 'Right +2, wrong −1.' },
  { id: 'memory', icon: 'snow', name: 'Ice Memory', info: 'Find the pairs', hint: 'Find all 8 pairs. Faster means more points.' },
  { id: 'lights', icon: 'bell', name: 'Light Code', info: 'Repeat the lights', hint: 'Watch the lights, then repeat them.' },
  { id: 'emoji', emo: '🧩', name: 'Emoji Riddle', info: 'Read the emoji', hint: 'What do the emoji mean?' },
  { id: 'spot', emo: '🔎', name: 'Odd One Out', info: 'Spot it fast', hint: 'Tap the one that is different. +3, miss −1.' },
];
let me, tab = 0, page = 'home', played = 0, chosen = '', playing = false, toastTimer;

function toast(text) {
  $('toast').textContent = text; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 2600);
}
const fail = e => toast(e.message || 'Something went wrong. Try again.');
async function api(p, data) {
  const r = await fetch('/api/' + p, { method: 'POST', body: JSON.stringify({ initData: tg?.initData, ...data }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  return j;
}
const buzz = hard => { try { tg.HapticFeedback.impactOccurred(hard ? 'heavy' : 'light'); } catch {} };
const sfx = n => FX.sfx(n);

function view(id) {
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id;
  const tabbed = ['home', 'ranking', 'rewards'].includes(id);
  $('nav').hidden = !tabbed;
  if (tabbed) {
    page = id;
    for (const b of $('nav').children) b.setAttribute('aria-current', b.dataset.go === id);
  }
  if (G && !calm) G.from($(id).children, { y: 22, opacity: 0, scale: .96, duration: .45, stagger: .05, ease: 'back.out(1.4)', clearProps: 'all' });
  FX.screen(id);
}

GAMES.forEach(g => {
  const b = el('button', 'tile ' + g.id, el('span', 'art', g.emo || icon(g.icon)), el('b', '', g.name, el('small', '', g.info)));
  b.onclick = () => play(g);
  $('tiles').append(b);
});

function render(s) {
  me = s;
  const at = s.board.findIndex(([c]) => c === s.country), pts = s.board[at]?.[1] || 0;
  $('rankcard').replaceChildren(el('b', '', fl(s.country), pts ? `#${at + 1}` : '—'), el('small', '', names.of(s.country)));
  $('mycard').replaceChildren(el('b', '', String(s.today)), el('small', '', 'your points'));
  $('streakcard').replaceChildren(el('b', '', icon('fire'), String(s.streak)), el('small', '', 'day streak'));
  $('plays').textContent = s.left ? `${s.left} plays left${s.finalHour ? ' · FINAL HOUR x2' : ''}${s.shield ? ' · shield ready' : ''}` : 'No plays left. Get more in Rewards.';
  for (const t of $('tiles').children) t.classList.toggle('off', !s.left);
  const ads = !!s.blockId && s.adsLeft > 0;
  $('spinsleft').textContent = s.spins ? `${s.spins} free spin ready` : 'Win plays and points';
  $('gowheel').classList.toggle('ready', s.spins > 0);
  $('wheelinfo').textContent = `${s.spins} spins · ${s.hints} hints${s.boost ? ' · x2 ready' : ''}`;
  $('spin').disabled = !s.spins || spinning;
  $('wheelad').hidden = !ads;
  $('spinad').hidden = !ads;
  $('boost').hidden = !ads || s.boost;
  $('hintad').hidden = !ads || s.hints >= 10;
  $('wallet').textContent = `${s.left} plays · ${s.spins} spins · ${s.hints} hints${s.boost ? ' · x2 ready' : ''}`;
  renderQuests(s);
  drawWheel(s.prizes);
  $('ad').hidden = !ads;
  $('gift').hidden = !ads || s.gifted;
  $('shield').hidden = !ads || s.shield;
  $('dbl').hidden = !ads || !s.last;
  if (!$('ranking').hidden) renderRanking(s);
}
const PRIZE = (k, n) => ({ points: `+${n} pts`, plays: `+${n} play${n > 1 ? 's' : ''}`, hints: `${n} hints`, spins: `+${n} spin`, shield: '🛡 Shield', boost: '🚀 x2' })[k];
function renderQuests(s) {
  $('quests').replaceChildren(...s.quests.map(q => {
    const ready = q.have >= q.need && !q.claimed;
    const bar = el('i'); bar.style.width = q.have / q.need * 100 + '%';
    const b = el('button', 'claim', q.claimed ? '✅' : ready ? 'Claim' : PRIZE(q.kind, q.n));
    b.disabled = !ready;
    b.onclick = () => api('claim', { id: q.id }).then(s => { render(s); sfx('reward'); toast(`Reward: ${PRIZE(q.kind, q.n)}`); }).catch(fail);
    return el('div', 'quest' + (ready ? ' ready' : ''), el('div', '', el('b', '', q.text), el('small', '', `${q.have}/${q.need}`), el('span', 'track', bar)), b);
  }));
}

/* ---------- Omad g'ildiragi ---------- */
let spinning = false, turn = 0, drawn8 = false;
function drawWheel(prizes) {
  if (drawn8) return;
  drawn8 = true;
  const step = 360 / prizes.length;
  $('disc').append(...prizes.map(([k, n], i) => {
    const t = el('span', '', PRIZE(k, n)); t.style.transform = `rotate(${i * step + step / 2}deg)`; return t;
  }));
}
$('spin').onclick = async () => {
  if (spinning) return;
  spinning = true; $('spin').disabled = true; $('prize').textContent = '';
  try {
    const s = await api('spin');
    const step = 360 / s.prizes.length;
    turn += 360 * 5 + ((360 - (s.prize * step + step / 2)) - turn % 360 + 360) % 360;
    $('disc').style.transform = `rotate(${turn}deg)`;
    let n = 0;
    const tick = () => { if (n < 22) { sfx('tick'); buzz(); setTimeout(tick, 60 + n * n * .6); n++; } };
    tick();
    await wait(calm ? 300 : 4200);
    spinning = false; render(s);
    $('prize').textContent = `You won ${PRIZE(...s.prizes[s.prize])}!`;
    sfx('reward');
  } catch (e) { fail(e); }
  finally { spinning = false; $('spin').disabled = !me.spins; }
};
$('gowheel').onclick = () => { view('wheel'); render(me); };
$('wheelback').onclick = () => go('home');
$('chatplay').onclick = () => {
  if (!me.inline) { toast('Chat games are being switched on. Invite a friend for now.'); return; }
  try { tg.switchInlineQuery('', ['users', 'groups', 'channels']); }
  catch { toast(`Type @${me.bot} in any chat to play.`); }
};

function renderRanking(s) {
  const rows = tab === 2 ? s.players.map(([n, c, p, mine]) => ({ c, p, mine, label: n }))
    : (tab ? s.total : s.board).map(([c, p]) => ({ c, p, mine: c === s.country, label: names.of(c) }));
  const top = rows[0]?.p || 1;
  // Shohsupa: 2 - 1 - 3
  $('podium').replaceChildren(...[1, 0, 2].map(i => {
    const r = rows[i]?.p ? rows[i] : null;
    return el('div', `step p${i + 1}${r?.mine ? ' mine' : ''}`,
      el('span', 'medal', icon('m' + (i + 1))), el('span', 'pf', r ? fl(r.c) : icon('star')),
      el('span', 'pn', r ? r.label : 'Free spot'), el('b', 'num', String(r?.p ?? 0)));
  }));
  const at = rows.findIndex(r => r.mine);
  const mine = rows[at];
  $('chase').textContent = mine && mine.p && at === 0 ? 'You are leading. Defend the crown!'
    : mine && mine.p ? `${rows[at - 1].p - mine.p + 1} points to pass ${rows[at - 1].label}`
    : tab === 2 ? (s.myRank ? `You are #${s.myRank} of ${s.online} players` : 'Play once to enter the race')
    : `Score the first points for ${names.of(s.country)}!`;
  $('podium').hidden = !top || !rows[0]?.p;
  const from = $('podium').hidden ? 0 : 3;
  $('board').replaceChildren(...rows.slice(from).map((r, i) => {
    const bar = el('i'); bar.style.width = Math.min(100, r.p / top * 100) + '%';
    const value = el('b', '', String(r.p));
    return el('li', r.mine ? 'mine' : '', bar, el('span', '', String(i + from + 1)), el('span', '', fl(r.c), ' ' + r.label), value);
  }));
  if (!rows.length) $('board').append(el('li', 'empty', 'No players yet today. Take the first place.'));
}
function go(id, s = me) {
  view(id); render(s); FX.rows($('board'));
}
// Reyting jonli yangilanadi
setInterval(() => { if (page === 'ranking' && !$('ranking').hidden && !document.hidden) api('me').then(render).catch(() => {}); }, 8000);

/* ---------- O'yinlar ---------- */
let current = null, quit = false;
function clock(duration) {
  const t0 = performance.now();
  let done, resolve;
  const end = new Promise(r => resolve = r);
  const stop = () => { if (!done) { done = true; resolve(); } };
  const ms = () => Math.round(performance.now() - t0);
  (function frame() {
    if (done) return;
    const left = Math.max(0, duration - ms());
    $('time').textContent = `${Math.ceil(left / 1000)}s`;
    $('bar').firstChild.style.transform = `scaleX(${left / duration})`;
    if (!left) return stop();
    requestAnimationFrame(frame);
  })();
  return (current = { ms, end, stop, live: () => !done });
}
const points = n => $('score').textContent = `${n} pts`;

const run = {
  async catch(d) {
    const grid = el('div', 'grid g3'), taps = [], hit = new Set(), shown = Array(9).fill(-1);
    const c = clock(d.duration);
    let pts = 0, combo = 0;
    const cells = Array.from({ length: 9 }, (_, n) => {
      const b = el('button', 'cell'); b.setAttribute('aria-label', 'Spot ' + (n + 1));
      b.onpointerdown = () => {
        const ms = c.ms();
        const i = d.targets.findIndex((t, i) => t.cell === n && !hit.has(i) && ms >= t.at + 80 && ms <= t.at + d.life);
        if (i < 0 || !c.live()) return;
        const { bomb, gold } = d.targets[i];
        hit.add(i); taps.push({ i, ms });
        let text;
        if (bomb) {
          text = d.shield ? 'Blocked' : '−3';
          if (!d.shield) { pts = Math.max(0, pts - 3); combo = 0; }
        } else {
          let add = gold ? 3 : 1;
          if (++combo % 5 === 0) add += 2;
          pts += add; text = `+${add}`;
        }
        points(pts);
        $('hint').textContent = combo > 1 ? `Combo x${combo}! Every 5th gives +2` : 'Catch the gifts. Stay away from bombs.';
        const tag = el('span', 'pts', text);
        tag.style.color = bomb ? '#ff7b84' : '#ffcd6b';
        b.replaceChildren(tag); sfx(bomb ? 'bad' : 'good'); buzz(bomb);
        if (bomb && G && !calm) G.fromTo(grid, { x: -10 }, { x: 0, duration: .4, ease: 'elastic.out(1,.2)' });
      };
      grid.append(b); return b;
    });
    $('stage').append(grid);
    (function frame() {
      if (!c.live()) return;
      const ms = c.ms();
      d.targets.forEach((t, i) => {
        const on = ms >= t.at && ms < t.at + d.life, cell = cells[t.cell];
        if (on && !hit.has(i) && shown[t.cell] < i) { shown[t.cell] = i; cell.replaceChildren(el('span', 'orb', icon(t.bomb ? 'bomb' : t.gold ? 'gold' : 'gift'))); }
        else if (!on && shown[t.cell] === i) cell.replaceChildren();
      });
      requestAnimationFrame(frame);
    })();
    await c.end;
    return taps;
  },
  async quiz(d) {
    const c = clock(d.duration);
    let right = 0;
    for (const [n, q] of d.questions.entries()) {
      if (!c.live()) break;
      let pick;
      const picked = new Promise(r => pick = r);
      const opts = q.options.map((o, i) => { const b = el('button', 'opt', o); b.onclick = () => pick(i); return b; });
      const half = el('button', 'hintbtn', `🔮 50/50 (${me.hints})`);
      half.hidden = !me.hints;
      half.onclick = async () => {
        half.disabled = true;
        try { const s = await api('hint'); me = s; s.remove.forEach(k => { opts[k].disabled = true; opts[k].classList.add('gone'); }); half.hidden = true; }
        catch (e) { fail(e); }
      };
      const big = /^\p{Extended_Pictographic}/u.test(q.q) && !q.q.includes(' ');
      $('stage').replaceChildren(el('div', 'qa', el('p', 'count', `Question ${n + 1} of ${d.questions.length}`), el('p', big ? 'q huge' : 'q', q.q), ...opts, half));
      const i = await Promise.race([picked, c.end]);
      if (i === undefined || quit) break;
      opts.forEach(b => b.disabled = true);
      const { correct } = await api('answer', { choice: i });
      opts[correct].classList.add('yes');
      if (i === correct) { right++; sfx('good'); } else { opts[i].classList.add('no'); sfx('bad'); buzz(true); }
      points(right * 5);
      await wait(800);
    }
    c.stop();
    return null;
  },
  emoji(d) { return this.quiz(d); },
  async spot(d) {
    const c = clock(d.duration), taps = [];
    let at = 0, pts = 0;
    const show = () => {
      const r = d.rounds[at];
      if (!r) return c.stop();
      const grid = el('div', 'grid spotgrid');
      grid.style.gridTemplate = `repeat(${Math.sqrt(r.size)},1fr)/repeat(${Math.sqrt(r.size)},1fr)`;
      grid.style.fontSize = `${52 / Math.sqrt(r.size)}cqmin`;
      for (let i = 0; i < r.size; i++) {
        const b = el('button', 'cell', i === r.at ? r.odd : r.base);
        b.onpointerdown = () => {
          if (!c.live()) return;
          taps.push(i);
          if (i === r.at) { pts = Math.min(60, pts + 3); at++; sfx('good'); buzz(); show(); }
          else { pts = Math.max(0, pts - 1); sfx('bad'); buzz(true); b.classList.add('miss'); }
          points(pts);
        };
        grid.append(b);
      }
      $('stage').replaceChildren(grid);
    };
    show();
    await c.end;
    return taps;
  },
  async math(d) {
    const c = clock(d.duration), answers = [];
    let pts = 0, streak = 0;
    const show = () => {
      const q = d.questions[answers.length];
      if (!q) return c.stop();
      $('stage').replaceChildren(el('div', 'qa', el('p', 'sum num', q.q), el('div', 'four', ...q.options.map((o, i) => {
        const b = el('button', 'opt', String(o));
        b.onpointerdown = () => {
          if (!c.live()) return;
          const x = q.q.split(' '), a = +x[0], z = +x[2];
          const ok = o === (x[1] === '+' ? a + z : x[1] === '−' ? a - z : a * z);
          answers.push(i);
          if (ok) pts = Math.min(60, pts + (++streak % 5 === 0 ? 4 : 2));
          else { streak = 0; pts = Math.max(0, pts - 1); }
          points(pts); $('hint').textContent = streak > 1 ? `Streak x${streak}! Every 5th gives +4` : 'Right +2, wrong −1.';
          sfx(ok ? 'good' : 'bad'); buzz(!ok); show();
        };
        return b;
      }))));
    };
    show();
    await c.end;
    return answers;
  },
  async memory(d) {
    const c = clock(d.duration), found = [], icons = ['tree', 'santa', 'snowman', 'gift', 'deer', 'bell', 'star', 'cookie'];
    const grid = el('div', 'grid g4');
    let open = [], lock = true;
    d.deck.forEach((v, i) => {
      const b = el('button', 'flip', el('span', 'back', icon('snow')), el('span', 'face', icon(icons[v])));
      b.dataset.v = v;
      b.setAttribute('aria-label', 'Card ' + (i + 1));
      b.onclick = async () => {
        if (lock || !c.live() || b.classList.contains('up')) return;
        b.classList.add('up'); open.push({ i, v, b });
        if (open.length < 2) return;
        lock = true;
        const [x, y] = open; open = [];
        if (x.v === y.v) {
          found.push([x.i, y.i, c.ms()]); points(found.length * 3); sfx('good'); buzz();
          await wait(260);
          if (found.length === 8) c.stop();
        } else { await wait(600); x.b.classList.remove('up'); y.b.classList.remove('up'); }
        lock = false;
      };
      grid.append(b);
    });
    $('stage').append(grid);
    // Boshida kartalar 2 soniya ochiq turadi
    for (const b of grid.children) b.classList.add('up');
    $('hint').textContent = 'Remember the cards!';
    await wait(2000);
    for (const b of grid.children) b.classList.remove('up');
    $('hint').textContent = 'Find all 8 pairs. Faster means more points.';
    lock = false;
    await c.end;
    return found;
  },
  async lights(d) {
    const c = clock(d.duration), rounds = [], grid = el('div', 'grid g2');
    let input = null, press;
    const pads = [0, 1, 2, 3].map(i => {
      const b = el('button', 'pad c' + i); b.setAttribute('aria-label', 'Light ' + (i + 1));
      b.onpointerdown = () => { if (input && c.live()) { flash(i); press(i); } };
      grid.append(b); return b;
    });
    function flash(i) { pads[i].classList.add('lit'); sfx('tap'); buzz(); setTimeout(() => pads[i].classList.remove('lit'), 260); }
    $('stage').append(grid);
    for (let len = 3; len <= 12 && c.live(); len++) {
      $('hint').textContent = 'Watch…';
      if (quit) break;
      await wait(600);
      for (const v of d.seq.slice(0, len)) { if (!c.live()) break; flash(v); await wait(470); }
      $('hint').textContent = `Your turn: ${len} lights`;
      input = [];
      let ok = true;
      while (ok && input.length < len && c.live()) {
        const i = await Promise.race([new Promise(r => press = r), c.end]);
        if (i === undefined) break;
        input.push(i); ok = i === d.seq[input.length - 1];
      }
      if (!ok || input.length < len) { if (!ok) { sfx('bad'); buzz(true); } break; }
      rounds.push(input); input = null; points(rounds.length * 4); sfx('good');
    }
    c.stop();
    return rounds;
  },
};

async function play(g) {
  if (playing) return;
  quit = false;
  if (!me.left) { toast('No plays left. Watch an ad or invite a friend.'); return go('rewards'); }
  playing = true;
  cx.clearRect(0, 0, cv.width, cv.height);
  try {
    const d = await api('start', { game: g.id });
    $('stage').replaceChildren(); $('hint').textContent = g.hint; points(0);
    view('game'); FX.playing(true);
    const data = await run[g.id](d);
    // Server juda tez tugagan o'yinni qabul qilmaydi
    if (quit) { go('home', await api('quit')); return; }
    await wait(g.id === 'catch' ? 0 : 1500);
    const s = await api('finish', { data });
    played++; render(s); view('result');
    $('rtext').replaceChildren('points for ', fl(s.country), ' ' + names.of(s.country));
    const n = { v: 0 };
    if (G && !calm) G.to(n, { v: s.points, duration: 1, onUpdate: () => $('won').textContent = '+' + Math.round(n.v) });
    else $('won').textContent = '+' + s.points;
  } catch (e) { fail(e); go('home', await api('me').catch(() => me)); }
  finally { playing = false; FX.playing(false); }
}

function share() {
  const place = me.board.findIndex(([c]) => c === me.country) + 1;
  const text = `${flag(me.country)} ${names.of(me.country)} ${place ? 'is #' + place : 'needs you'} in Battleworld 🎄 7 games before midnight. Help us win!`;
  const url = `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${me.bot}?start=ref_${me.uid}`)}&text=${encodeURIComponent(text)}`;
  try { tg.openTelegramLink(url); } catch { open(url); }
}
async function watch(kind, done) {
  const btns = ['ad', 'gift', 'shield', 'dbl', 'spinad', 'wheelad', 'boost', 'hintad'].map($);
  btns.forEach(b => b.disabled = true);
  try {
    const before = (await api('intent', { kind })).ads;
    await window.Adsgram.init({ blockId: me.blockId }).show();
    toast('Adding your reward…');
    for (let i = 0; i < 6; i++) {
      await wait(1500);
      const s = await api('me');
      if (s.ads > before) { render(s); toast(done); sfx('reward'); return; }
    }
    toast('Reward is delayed. Reopen the game in a minute.');
  } catch { toast('No ad available right now. Try later.'); }
  finally { btns.forEach(b => b.disabled = false); }
}
function leave() {
  if (!playing) return;
  const yes = () => { quit = true; current?.stop(); };
  const text = 'Exit the game? This play will be lost.';
  try { tg.showConfirm(text, ok => ok && yes()); } catch { if (confirm(text)) yes(); }
}
$('exit').onclick = leave;
$('search').oninput = () => {
  const q = $('search').value.trim().toLowerCase();
  for (const b of $('flags').children) b.hidden = !b.textContent.toLowerCase().includes(q);
};
$('rankcard').onclick = () => go('ranking');
$('ad').onclick = () => watch('play', 'You got +1 play');
$('gift').onclick = () => watch('gift', 'Gift opened: extra plays added');
$('shield').onclick = () => watch('shield', 'Shield ready for Gift Catch');
$('dbl').onclick = () => watch('double', 'Points doubled for your country');
$('spinad').onclick = $('wheelad').onclick = () => watch('spin', 'You got +1 spin');
$('boost').onclick = () => watch('boost', 'x2 booster is ready');
$('hintad').onclick = () => watch('hint', 'You got 2 hints');
$('share').onclick = $('rshare').onclick = share;
$('back').onclick = async () => {
  if (me.intId && played % 2 === 0) await window.Adsgram?.init({ blockId: me.intId }).show().catch(() => {});
  go('home');
};
for (const b of $('nav').children) b.onclick = () => { go(b.dataset.go); api('me').then(render).catch(() => {}); };
[0, 1, 2].forEach(n => $('t' + n).onclick = () => {
  tab = n; [0, 1, 2].forEach(k => $('t' + k).setAttribute('aria-selected', k === n));
  renderRanking(me); FX.rows($('board')); $('scroll').scrollTop = 0;
});
$('join').onclick = () => api('country', { country: chosen, ref }).then(s => go('home', s)).catch(fail);

// Yangi yilgacha sanoq
const target = new Date(2027, 0, 1).getTime();
(function tick() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  if (!s) $('clock').replaceChildren(el('b', 'num', 'Happy 2027! 🎉'));
  else $('clock').replaceChildren(...[[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hours'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']]
    .map(([v, u]) => el('span', '', el('b', 'num', String(v).padStart(2, '0')), el('small', '', u))));
  setTimeout(tick, 1000);
})();

// Qalin qor: 3 qatlam va qor parchalari
const cv = $('snow'), cx = cv.getContext('2d');
let flakes = [];
function size() {
  cv.width = innerWidth; cv.height = innerHeight;
  flakes = Array.from({ length: 60 }, (_, i) => {
    const z = i % 17 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
    return { z, x: Math.random() * cv.width, y: Math.random() * cv.height, r: z === 3 ? 7 + Math.random() * 6 : z * (.7 + Math.random()), v: z * .35 + Math.random() * .4 };
  });
}
size(); addEventListener('resize', size);
let drawn = 0;
if (!calm) (function fall(t = 0) {
  requestAnimationFrame(fall);
  if (t - drawn < 32 || playing || document.hidden) return;
  drawn = t;
  cx.clearRect(0, 0, cv.width, cv.height);
  for (const f of flakes) {
    f.y = f.y > cv.height + 12 ? -12 : f.y + f.v * 2; f.x = (f.x + Math.sin(t / 1300 + f.r * 9) * .3 * f.z + cv.width) % cv.width;
    if (f.z === 3) { cx.fillStyle = '#dff1ff88'; cx.font = `${f.r * 2}px system-ui`; cx.fillText('❅', f.x, f.y); }
    else { cx.fillStyle = f.z === 2 ? '#ffffffcc' : '#ffffff77'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); }
  }
})();

const intro = new Promise(done => $('enter').onclick = done);
api('me').then(async s => {
  me = s; await intro; $('splash').classList.add('gone');
  if (s.country) return go('home', s);
  s.countries.map(c => [names.of(c), c]).sort().forEach(([n, c]) => {
    const b = el('button', '', fl(c), n); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      chosen = c;
      for (const x of $('flags').children) x.setAttribute('aria-pressed', x === b);
      $('join').disabled = false; $('join').textContent = 'Play for ' + n;
    };
    $('flags').append(b);
  });
  view('pick');
}).catch(e => { $('splash').classList.add('gone'); $('loadmsg').textContent = e.message + '. Close the game and open it again.'; });
