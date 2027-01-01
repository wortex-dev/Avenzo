const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');

const { BOT_TOKEN, APP_URL, REWARD_SECRET, ADSGRAM_BLOCK_ID = '', ADSGRAM_INT_ID = '', PORT = 8080, DATA_DIR = './data' } = process.env;
if (!BOT_TOKEN || !REWARD_SECRET) throw new Error('BOT_TOKEN va REWARD_SECRET kerak');

const FREE_PLAYS = 5, GAME_MS = 30000, STEP_MS = 600, LIFE_MS = 900, MAX_ADS = 20, MAX_INVITES = 5;
const COUNTRIES = 'UZ KZ KG TJ TM RU UA BY TR AZ AM GE IR IQ SA AE EG MA DZ NG KE ET ZA IN PK BD ID MY PH VN TH CN JP KR US CA MX BR AR CO PE VE CL GB DE FR IT ES PT NL PL RO CZ SE NO FI CH AT GR IL AF MN AU'.split(' ');
// Omad g'ildiragi: [turi, miqdor, og'irlik]
const POINTS_X = 3, TC_PER_POINT = 10;
const PRIZES = [['points', 30, 22], ['plays', 1, 20], ['hints', 2, 14], ['points', 75, 14], ['shield', 1, 10], ['boost', 1, 9], ['plays', 2, 7], ['points', 150, 4]];
// Kunlik vazifalar: [id, matn, maqsad, sovg'a turi, miqdor]
const QUESTS = [
  ['variety', 'Play 3 different games', 3, 'plays', 1],
  ['score', 'Score 180 game points today', 180, 'spins', 1],
  ['wheel', 'Spin the lucky wheel', 1, 'hints', 2],
  ['chat', 'Answer 3 times in a chat game', 3, 'plays', 2],
];
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const HOOK_SECRET = sha('hook' + BOT_TOKEN);
let botName = '';

const store = require('./store')(DATA_DIR);
const { db } = store;
let dirty = false;
function save() {
  if (dirty) { store.dirty(); dirty = false; }
  store.flush();
}
setInterval(save, 2000);
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { save(); process.exit(0); });
// Kutilmagan xatoda ma'lumot saqlanadi, Fly serverni darhol qayta ko'taradi
process.on('unhandledRejection', e => console.error('Rejection:', e?.message || e));
process.on('uncaughtException', e => { console.error('Fatal:', e.stack || e); try { save(); } finally { process.exit(1); } });

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);
// Haftalik kubok: har dushanba 00:00 UTC da reyting yangidan boshlanadi, g'olib saqlanib qoladi
const DAY_MS = 86400000;
const nextMonday = t => { const d = new Date(t); d.setUTCHours(24, 0, 0, 0); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1); return d.getTime(); };
function roll() {
  const now = Date.now();
  // Birinchi hafta kamida 7 kun davom etadi
  if (!db.season) { db.season = { n: 1, end: nextMonday(now + 6 * DAY_MS) }; dirty = true; }
  if (now < db.season.end) return;
  const totals = Object.entries(db.total || {}).filter(x => x[0]).sort((a, b) => b[1] - a[1]);
  if (totals[0]?.[1]) {
    db.champ = { n: db.season.n, country: totals[0][0], points: totals[0][1] };
    (db.history ||= []).push({ n: db.season.n, end: db.season.end, top: totals.slice(0, 10) });
  }
  db.total = {};
  db.season = { n: db.season.n + 1, end: nextMonday(now) };
  dirty = true;
}
function getUser(id) {
  roll();
  const day = today();
  if (db.day !== day) { db.day = day; db.scores = {}; dirty = true; }
  const u = db.users[id] ||= { country: '', day, best: 0, streak: 0 };
  store.touch(id);
  if (u.day !== day) Object.assign(u, { day, used: 0, bonus: 0, today: 0, gamePts: 0, ads: 0, invites: 0, kinds: [], chat: 0, spun: 0, claimed: [], gifted: false, last: 0, game: null, intent: null });
  for (const k of ['used', 'bonus', 'today', 'gamePts', 'ads', 'invites', 'last', 'spins', 'chat', 'spun', 'hints']) u[k] ||= 0;
  u.kinds ||= []; u.claimed ||= [];
  // Har kuni 1 ta bepul aylantirish
  if (u.spinDay !== day) { u.spinDay = day; u.spins++; dirty = true; }
  if (u.lastPlay !== day && u.lastPlay !== yesterday()) u.streak = 0;
  return u;
}
function addPoints(u, pts, donated) {
  roll();
  u.today += pts;
  if (!donated) u.gamePts += pts;
  db.scores[u.country] = (db.scores[u.country] || 0) + pts;
  db.total ||= {};
  db.total[u.country] = (db.total[u.country] || 0) + pts;
}
const finalHour = () => new Date().getUTCHours() === 23;

// Telegram initData imzosini tekshirish
function auth(initData) {
  const p = new URLSearchParams(initData || '');
  const hash = p.get('hash');
  p.delete('hash');
  const check = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const key = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const sign = crypto.createHmac('sha256', key).update(check).digest('hex');
  if (!hash || hash.length !== sign.length || !crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(sign))) return null;
  if (Date.now() / 1000 - Number(p.get('auth_date')) > 86400) return null;
  try {
    const x = JSON.parse(p.get('user'));
    return { id: String(x.id), name: String(x.first_name || 'Player').slice(0, 24), username: String(x.username || '') };
  } catch { return null; }
}

const progress = (u, id) => ({ variety: u.kinds.length, score: u.gamePts, wheel: u.spun, chat: u.chat })[id];
const quests = u => QUESTS.map(([id, text, need, kind, n]) => ({ id, text, need, kind, n, have: Math.min(need, progress(u, id)), claimed: u.claimed.includes(id) }));
function give(u, kind, n) {
  if (kind === 'plays') u.bonus += n;
  else if (kind === 'spins') u.spins += n;
  else if (kind === 'hints') u.hints += n;
  else if (kind === 'shield') u.shield = true;
  else if (kind === 'boost') u.boost = true;
  else if (u.country) addPoints(u, n);
  dirty = true;
}
const full = scores => COUNTRIES.map(c => [c, scores[c] || 0]).sort((a, b) => b[1] - a[1]);
const state = (u, id) => ({

  uid: id, country: u.country, best: u.best, streak: u.streak,
  left: Math.max(0, FREE_PLAYS + (u.streak >= 3 ? 1 : 0) + u.bonus - u.used),
  ads: u.ads, adsLeft: MAX_ADS - u.ads, gifted: !!u.gifted, last: u.last, shield: !!u.shield, finalHour: finalHour(),
  sponsor: db.sponsor || null, contact: CONTACT,
  board: full(db.total || {}), season: db.season, champ: db.champ || null, bests: u.bests || {},
  shop: shop.items, gameX: POINTS_X,
  today: u.gamePts,
  invites: u.invites, spins: u.spins, hints: u.hints, boost: !!u.boost, quests: quests(u), prizes: PRIZES.map(p => [p[0], p[1]]), inline,
  countries: COUNTRIES, blockId: ADSGRAM_BLOCK_ID, intId: ADSGRAM_INT_ID, bot: botName,
});

// Mukofotli reklama turlari
function reward(u) {
  if (u.ads >= MAX_ADS) return;
  const kind = u.intent || 'play';
  if (kind === 'double') { if (u.last) addPoints(u, u.last); u.last = 0; }
  else if (kind === 'gift') { if (!u.gifted) { u.bonus += crypto.randomInt(1, 3); u.gifted = true; } }
  else if (kind === 'shield') u.shield = true;
  else if (kind === 'spin') u.spins++;
  else if (kind === 'boost') u.boost = true;
  else if (kind === 'hint') u.hints += 2;
  else if (kind === 'tcfull' || kind === 'tcturbo') tc.grant(u, kind.slice(2));
  else u.bonus++;
  u.ads++; u.intent = null; dirty = true;
}

// Sovg'alar o'yin davomida tezlashadi; oltin sovg'a 3 ball
function targets() {
  const list = [];
  for (let at = 0; at <= GAME_MS - LIFE_MS; at += at < 10000 ? 620 : at < 20000 ? 500 : 390) {
    const bomb = crypto.randomInt(5) === 0;
    list.push({ at, cell: crypto.randomInt(9), bomb, gold: !bomb && crypto.randomInt(9) === 0 });
  }
  return list;
}

// Ball faqat serverda hisoblanadi (sovg'a tutish). Har 5 ta ketma-ket sovg'a +2
function score(game, taps) {
  const seen = new Set();
  let n = 0, combo = 0;
  for (const t of Array.isArray(taps) ? taps.slice(0, 100) : []) {
    const g = game.targets[t?.i];
    if (!g || seen.has(t.i) || !(t.ms >= g.at + 80 && t.ms <= g.at + LIFE_MS + 150)) continue;
    if (t.ms > Date.now() - game.start) continue;
    seen.add(t.i);
    if (g.bomb) { if (!game.shield) { n = Math.max(0, n - 3); combo = 0; } continue; }
    n += g.gold ? 3 : 1;
    if (++combo % 5 === 0) n += 2;
  }
  return n;
}

const gamesModule = require('./games');
const games = require('./games')({ targets, catchScore: score, GAME_MS, LIFE_MS });

const send = (res, code, data, type = 'application/json') => {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
};
async function body(req) {
  let s = '';
  for await (const c of req) { s += c; if (s.length > 20000) throw new Error('katta'); }
  return JSON.parse(s || '{}');
}
const tg = (method, data) => fetch(`${process.env.TG_API || 'https://api.telegram.org'}/bot${BOT_TOKEN}/${method}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(8000),
}).then(r => r.json());

// Chat ichidagi o'yinlar
const chat = require('./chat')({
  db, tg, quiz: gamesModule.QUIZ, dirty: () => { dirty = true; },
  appLink: owner => `https://t.me/${botName}/play?startapp=ref_${owner}`,
  onPlayed: id => { if (db.users[id]) { const u = getUser(id); u.chat++; } },
});
// BotFather'da inline rejim keyin yoqilsa ham sezib olamiz
let inline = false, checked = 0;
async function checkBot() {
  if (inline || !APP_URL || Date.now() - checked < 60000) return;
  checked = Date.now();
  try { const me = (await tg('getMe', {})).result; botName = me.username; inline = !!me.supports_inline_queries; }
  catch (e) { console.error('Telegram:', e.message); }
}

const tc = require('./tc')({ db, tg, addPoints: (u, pts) => addPoints(u, pts, true), perPoint: TC_PER_POINT });
const shop = require('./shop')({ db, tg, getUser, grantTc: tc.grant, save: now => { dirty = true; if (now) save(); }, support: process.env.SUPPORT || '@alterarena' });
const CONTACT = process.env.ADMIN_USERNAME || 'lusstrex';
const business = require('./business')({ db, tg, botId: Number(BOT_TOKEN.split(':')[0]) || 0, contact: CONTACT, save: () => { dirty = true; } });
// Oldin alohida turgan Tencoin reytingi umumiy reytingga qo'shiladi
if (db.tcboard) {
  db.total ||= {};
  for (const [c, v] of Object.entries(db.tcboard)) db.total[c] = (db.total[c] || 0) + Math.floor(v / TC_PER_POINT);
  delete db.tcboard; dirty = true;
}

// Ochilish oldidan reytinglar bir marta nolga tushiriladi (Tencoin, tangalar va xaridlar saqlanadi)
if (!db.launch) {
  if (Object.keys(db.users).length) fs.writeFileSync(path.join(DATA_DIR, 'db-prelaunch.json'), JSON.stringify(db));
  for (const [id, u] of Object.entries(db.users)) {
    Object.assign(u, { today: 0, gamePts: 0, best: 0, bests: {}, last: 0, game: null });
    store.touch(id);
  }
  Object.assign(db, { total: {}, scores: {}, history: [], champ: null, season: { n: 1, end: nextMonday(Date.now() + 6 * DAY_MS) }, launch: 1 });
  dirty = true;
}
// Tugallanmagan eski o'yinlar xotirani egallamasin
setInterval(() => { for (const u of Object.values(db.users)) if (u.game && Date.now() - u.game.start > 600000) u.game = null; }, 600000);

// Bitta o'yinchi serverni so'rovga ko'mib tashlay olmaydi
const buckets = new Map();
function allowed(id) {
  const now = Date.now(), b = buckets.get(id) || { n: 40, t: now };
  b.n = Math.min(40, b.n + (now - b.t) / 125); b.t = now;
  buckets.set(id, b);
  return b.n-- >= 1;
}
setInterval(() => { for (const [id, b] of buckets) if (Date.now() - b.t > 60000) buckets.delete(id); }, 60000);

// Do'stlarga yuboriladigan rasmli taklif
const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const flagOf = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt()));
const appLink = id => `https://t.me/${botName}/play?startapp=ref_${id}`;
function inviteText(u) {
  if (!u.country) return '⚔️ Join me in Avenzo Battleworld — the country cup is on!';
  const board = full(db.total || {}), at = board.findIndex(x => x[0] === u.country);
  const place = board[at]?.[1] ? `is #${at + 1} in this week’s World Cup` : 'needs its first heroes';
  return `${flagOf(u.country)} ${regions.of(u.country)} ${place}. Fight with me!`;
}
function inviteResult(id, u, name) {
  return {
    type: 'photo', id: 'inv' + id, photo_url: `${APP_URL}/invite.jpg?v=1`, thumbnail_url: `${APP_URL}/invite.jpg?v=1`,
    photo_width: 1080, photo_height: 1080, title: 'Invite to Battleworld', parse_mode: 'HTML',
    caption: `⚔️ <b>${esc(name)} is calling you to battle!</b>\n\n<b>${esc(inviteText(u))}</b>\n\n<blockquote>🪙 Tap and collect legendary coins\n🎮 7 quick games\n🎡 Free Lucky Wheel every day\n🏆 One country wins each week</blockquote>\n👇 <b>Press PLAY — it opens right here, no download.</b>`,
    reply_markup: { inline_keyboard: [[{ text: '🚀 PLAY NOW', url: appLink(id) }]] },
  };
}

// Faqat ro'yxatdagi statik fayllar beriladi
const STATIC = Object.fromEntries([
  ['ui.css', 'text/css'], ['tencoin.css', 'text/css'], ['tencoin.js', 'text/javascript'], ['tc-core.js', 'text/javascript'], ['coin3d.js', 'text/javascript'], ['snow.js', 'text/javascript'], ['fx.js', 'text/javascript'], ['play.js', 'text/javascript'], ['icons.js', 'text/javascript'], ['burst.json', 'application/json'],
  ...['tap', 'good', 'bad', 'win', 'open', 'tick', 'reward'].map(n => [`sfx/${n}.wav`, 'audio/wav']),
  ['sfx/winter.mp3', 'audio/mpeg'], ['banner.jpg', 'image/jpeg'], ['invite.jpg', 'image/jpeg'],
  ...Array.from({ length: 10 }, (_, i) => [`coins/zc${i}.webp`, 'image/webp']),
].map(([f, type]) => ['/' + f, { type, data: fs.readFileSync(path.join(__dirname, 'public', f)) }]));

// Matnli fayllar siqib yuboriladi: telefonda tezroq ochiladi
const PAGE = fs.readFileSync(path.join(__dirname, 'public/index.html'));
const packed = new Map();
function sendFile(req, res, type, data, cache) {
  const headers = { 'content-type': type, 'cache-control': cache, vary: 'accept-encoding' };
  if (!/^(audio|image)/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    headers['content-encoding'] = 'gzip';
    if (!packed.has(data)) packed.set(data, zlib.gzipSync(data));
    data = packed.get(data);
  }
  res.writeHead(200, headers);
  res.end(data);
}

// Kirish xabari: rasm, qisqa matn va tugmalar
const esc = t => String(t || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
async function welcome(m, link) {
  const invite = `https://t.me/share/url?url=${encodeURIComponent(appLink(m.from?.id || m.chat.id))}&text=${encodeURIComponent('Join my country in Avenzo Battleworld! 🏆')}`;
  const text = `🏆 <b>AVENZO BATTLEWORLD</b>
<i>Hey ${esc(m.from?.first_name) || 'champion'}, your country needs you!</i>

<blockquote>🎮 7 quick games
🪙 Tap and collect Tencoin
💎 10 legendary ZC coins
🎡 Free Lucky Wheel every day
🌍 63 countries, 1 weekly champion</blockquote>
⏳ <b>This week’s World Cup is live.</b>${db.sponsor ? `\n🤝 Sponsored by <a href="${esc(db.sponsor.url)}">${esc(db.sponsor.name)}</a>` : ''}
Which flag will be on top? 👇`;
  const reply_markup = { inline_keyboard: [
    [{ text: '🚀 PLAY NOW', web_app: { url: link } }],
    [{ text: '👥 Invite friends', url: invite }, { text: '📢 Channel', url: 'https://t.me/alterarena' }],
    [{ text: '💼 For business', url: `https://t.me/${CONTACT}` }],
  ] };
  const msg = { chat_id: m.chat.id, parse_mode: 'HTML', reply_markup };
  const sent = await tg('sendPhoto', { ...msg, photo: `${APP_URL}/banner.jpg?v=2`, caption: text }).catch(() => null);
  // Rasm yuborilmasa ham xabar yetib borsin
  if (!sent?.ok) await tg('sendMessage', { ...msg, text });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'GET' && url.pathname === '/')
      return sendFile(req, res, 'text/html; charset=utf-8', PAGE, 'no-store');

    const file = req.method === 'GET' && Object.hasOwn(STATIC, url.pathname) && STATIC[url.pathname];
    if (file) return sendFile(req, res, file.type, file.data, /^(audio|image)/.test(file.type) ? 'public, max-age=86400' : 'public, max-age=300');

    // AdsGram reklama ko'rilganini shu manzilga xabar qiladi
    if (url.pathname === `/adsgram/${REWARD_SECRET}`) {
      const id = url.searchParams.get('userid');
      if (!/^\d+$/.test(id || '')) return send(res, 400, {});
      reward(getUser(id));
      return send(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/webhook') {
      if (req.headers['x-telegram-bot-api-secret-token'] !== HOOK_SECRET) return send(res, 403, {});
      const update = await body(req);
      if (update.inline_query || update.callback_query) {
        await chat(update).catch(e => console.error('Chat:', e.message));
        return send(res, 200, {});
      }
      if (await shop.update(update) || await business.update(update)) return send(res, 200, {});
      const m = update.message;
      const ref = m?.text?.match(/^\/start ref_(\d+)$/)?.[1];
      const link = ref ? `${APP_URL}?ref=${ref}` : APP_URL;
      if (m?.text?.startsWith('/start')) await welcome(m, link);
      return send(res, 200, {});
    }

    if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
      const b = await body(req);
      const who = auth(b.initData);
      if (!who) return send(res, 401, { error: 'Open the game inside Telegram' });
      const { id } = who;
      if (!allowed(id)) return send(res, 429, { error: 'Too fast. Wait a second' });
      const admin = who.username.toLowerCase() === CONTACT.toLowerCase();
      const u = getUser(id);
      u.name = who.name;
      checkBot();
      const reply = extra => send(res, 200, { ...state(u, id), ...extra });
      if (url.pathname === '/api/me') return reply();
      if (url.pathname === '/api/country') {
        if (!u.country && COUNTRIES.includes(b.country)) {
          u.country = b.country; dirty = true;
          // Do'st taklif qilgan o'yinchiga +1 urinish
          if (/^\d+$/.test(b.ref) && b.ref !== id && db.users[b.ref]) {
            const f = getUser(b.ref);
            if (f.invites < MAX_INVITES) { f.invites++; f.bonus++; f.spins++; }
          }
        }
        return reply();
      }
      if (url.pathname === '/api/tc') {
        const out = await tc.handle(u, id, b, admin);
        store.touch(id); dirty = true;
        return send(res, 200, { ...out, board: full(db.total || {}), country: u.country, invites: u.invites, today: u.gamePts });
      }
      if (url.pathname === '/api/invite') {
        const r = await tg('savePreparedInlineMessage', { user_id: Number(id), result: inviteResult(id, u, who.name), allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true }).catch(() => null);
        if (r && !r.ok) console.error('Invite:', r.description);
        return send(res, 200, { id: r?.ok ? r.result.id : null, link: appLink(id), text: inviteText(u) });
      }
      if (url.pathname === '/api/buy') {
        const link = await shop.invoice(id, b.item);
        return link ? send(res, 200, { link }) : send(res, 400, { error: 'Purchase is not available right now' });
      }
      if (url.pathname === '/api/intent') {
        const ok = u.ads < MAX_ADS && ({ play: true, double: u.last > 0, gift: !u.gifted, shield: !u.shield, spin: true, boost: !u.boost, hint: u.hints < 10, tcfull: true, tcturbo: true })[b.kind];
        if (!ok) return send(res, 400, { error: 'This reward is not available now' });
        u.intent = b.kind; dirty = true;
        return reply();
      }
      if (url.pathname === '/api/spin') {
        if (!u.country || u.spins < 1) return send(res, 400, { error: 'No spins left. Watch an ad to get one' });
        u.spins--; u.spun++;
        let roll = crypto.randomInt(PRIZES.reduce((a, p) => a + p[2], 0));
        const prize = PRIZES.findIndex(p => (roll -= p[2]) < 0);
        give(u, PRIZES[prize][0], PRIZES[prize][1]);
        return reply({ prize });
      }
      if (url.pathname === '/api/claim') {
        const q = quests(u).find(q => q.id === b.id);
        if (!q || q.claimed || q.have < q.need || !u.country) return send(res, 400, { error: 'Quest is not ready yet' });
        u.claimed.push(q.id); give(u, q.kind, q.n);
        return reply();
      }
      // 50/50: ikkita noto'g'ri javobni olib tashlaydi
      if (url.pathname === '/api/hint') {
        const g = u.game;
        if (!['quiz', 'emoji'].includes(g?.kind) || g.at >= g.answers.length || u.hints < 1 || g.hinted === g.at)
          return send(res, 400, { error: 'No hint available' });
        u.hints--; g.hinted = g.at; dirty = true;
        const wrong = [0, 1, 2, 3].filter(i => i !== g.answers[g.at]);
        wrong.splice(crypto.randomInt(3), 1);
        return reply({ remove: wrong });
      }
      if (url.pathname === '/api/start') {
        const kind = b.game || 'catch';
        if (!Object.hasOwn(games, kind)) return send(res, 400, { error: 'Unknown game' });
        if (!u.country || state(u, id).left < 1) return send(res, 400, { error: 'No plays left today' });
        const game = games[kind];
        const { secret, data } = game.create();
        u.used++; u.last = 0;
        if (!u.kinds.includes(kind)) u.kinds.push(kind);
        u.game = { kind, start: Date.now(), mult: (finalHour() ? 2 : 1) * (u.boost ? 2 : 1), ...secret };
        u.boost = false;
        if (kind === 'catch') { u.game.shield = !!u.shield; u.shield = false; data.shield = u.game.shield; }
        dirty = true;
        return send(res, 200, { game: kind, ...data });
      }
      // Savol-javob: to'g'ri javob faqat javob berilgandan keyin ochiladi
      if (url.pathname === '/api/answer') {
        const g = u.game;
        if (!['quiz', 'emoji'].includes(g?.kind) || g.at >= g.answers.length || Date.now() - g.start > games[g.kind].time + 3000)
          return send(res, 400, { error: 'Quiz is over' });
        const correct = g.answers[g.at++];
        if (b.choice === correct) g.right++;
        dirty = true;
        return send(res, 200, { correct });
      }
      if (url.pathname === '/api/quit') {
        u.game = null; dirty = true;
        return reply();
      }
      if (url.pathname === '/api/finish') {
        const g = u.game;
        const rule = g && games[g.kind || 'catch'];
        const age = g ? Date.now() - g.start : 0;
        if (!rule || age < rule.min || age > rule.time + 30000) return send(res, 400, { error: 'Invalid game' });
        const pts = rule.score(g, b.data ?? b.taps) * g.mult * POINTS_X;
        const kind = g.kind || 'catch', before = (u.bests ||= {})[kind] || 0;
        u.bests[kind] = Math.max(before, pts);
        u.game = null; u.best = Math.max(u.best, pts); u.last = pts; dirty = true;
        if (u.lastPlay !== today()) { u.streak++; u.lastPlay = today(); }
        addPoints(u, pts);
        return reply({ points: pts, record: before > 0 && pts > before });
      }
    }
    send(res, 404, {});
  } catch (e) {
    console.error(e.message);
    send(res, 400, { error: 'Bad request' });
  }
});

server.listen(PORT, async () => {
  console.log('Port', PORT);
  if (!APP_URL) return;
  try {
    await checkBot();
    console.log(await tg('setWebhook', { url: APP_URL + '/webhook', secret_token: HOOK_SECRET, allowed_updates: ['message', 'inline_query', 'callback_query', 'pre_checkout_query'] }));
    await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Play', web_app: { url: APP_URL } } });
    await tg('setMyDescription', { description: '🏆 Fight for your country!\n\n🎮 7 quick games\n🪙 Tap and collect legendary ZC coins\n🌍 A new World Cup every week\n\nPress Start 👇' });
    await tg('setMyShortDescription', { short_description: '7 games. Your country. A new cup weekly' });
    await tg('setMyCommands', { commands: [{ command: 'start', description: 'Play this week’s cup' }, { command: 'business', description: 'Promote your channel or brand' }, { command: 'paysupport', description: 'Payment help' }] });
  } catch (e) { console.error('Telegram:', e.message); }
});
