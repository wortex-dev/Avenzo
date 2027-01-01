// Tencoin server tomoni: balans faqat shu yerda hisoblanadi (chiterlikka qarshi)
const crypto = require('node:crypto');
const C = require('./public/tc-core');

const CHANNEL = '@alterarena';
const TAPS_PER_SEC = 14, BURST = 45, IMPORT_CAP = 100000;
const IMPORT_UNTIL = Date.parse('2027-01-03');

module.exports = ({ db, tg, addPoints, perPoint }) => {
  const get = (u, old) => {
    const now = Date.now();
    if (!u.tc) {
      u.tc = { ...C.fresh(now), seed: crypto.randomInt(1, 2 ** 31), tokens: BURST, tk: now };
      // Eski (telefonda saqlangan) balans bir marta, cheklangan holda ko'chiriladi
      const bal = Math.floor(Number(old) || 0);
      if (bal > 0 && now < IMPORT_UNTIL) u.tc.bal = u.tc.total = Math.min(IMPORT_CAP, bal);
    }
    C.newDay(u.tc, new Date().toISOString().slice(0, 10));
    return u.tc;
  };

  // Admin balansi cheksiz: haqiqiy balans o'zgarmaydi, reytingga ham qo'shilmaydi
  const INF = 1e15;
  async function handle(u, id, b, admin) {
    const S = get(u, b.old), now = Date.now();
    const real = S.bal;
    if (admin) { S.bal = INF; S.full = S.turbo = 99; }
    const away = C.tick(S, now);
    // Taplar: soniyasiga cheklangan "jeton"lar bilan
    S.tokens = Math.min(BURST, S.tokens + (now - S.tk) / 1000 * TAPS_PER_SEC);
    S.tk = now;
    const n = Math.min(Math.max(0, Math.floor(Number(b.n) || 0)), Math.floor(S.tokens));
    let done = 0;
    for (; done < n && C.tap(S, now); done++);
    S.tokens -= done;

    const reward = v => C.earn(S, Math.round(v * C.magnet(S)));
    let error = '';
    if (b.op === 'buy') {
      const boost = C.BOOSTS.find(x => x[0] === b.key);
      if (boost && S.lv[boost[0]] < 20 && S.bal >= C.cost(S, boost)) { S.bal -= C.cost(S, boost); S.lv[boost[0]]++; }
      else error = 'Not enough Tencoin';
    } else if (b.op === 'skin') {
      const i = Math.floor(Number(b.i)), skin = C.SKINS[i];
      if (!skin) error = 'Unknown coin';
      else if (S.owned.includes(i)) S.skin = i;
      else if (S.bal >= skin[1]) { S.bal -= skin[1]; S.owned.push(i); S.skin = i; }
      else error = 'Not enough Tencoin';
    } else if (b.op === 'use' && (b.key === 'full' || b.key === 'turbo') && S[b.key] > 0) {
      S[b.key]--;
      if (b.key === 'full') S.energy = C.limit(S); else S.rocket = true;
    } else if (b.op === 'rocket' && S.rocket) {
      S.rocket = false; S.turboEnd = now + 20000;
    } else if (b.op === 'streak') {
      const today = S.day, yest = new Date(now - 864e5).toISOString().slice(0, 10);
      if (S.claimed !== today) { S.streak = S.claimed === yest ? S.streak % 7 + 1 : 1; S.claimed = today; reward(C.STREAK[S.streak - 1]); }
    } else if (b.op === 'open') {
      if (b.key === 'share' || b.key === 'partner' || (db.tasks || []).some(t => 'sp' + t.id === b.key)) S.once[b.key + 'At'] ||= now;
    } else if (b.op === 'sptask') {
      // Reklama beruvchi vazifasi: kanal bo'lsa obuna tekshiriladi, limit tugasa yopiladi
      const t = (db.tasks || []).find(t => t.id === b.key);
      if (!t || S.once['sp' + t.id] || t.done >= t.max) error = 'This task is closed';
      else if (t.channel) {
        const r = await tg('getChatMember', { chat_id: t.channel, user_id: Number(id) }).catch(() => null);
        if (!['member', 'administrator', 'creator'].includes(r?.result?.status)) error = r?.ok ? 'Join first, then tap Check' : 'Check is not ready yet. Try later';
      } else if (!(now - S.once['sp' + t.id + 'At'] > 5000)) error = 'Open it first, then claim';
      if (!error && t && !S.once['sp' + t.id] && t.done < t.max) { S.once['sp' + t.id] = 1; t.done++; reward(t.reward); }
    } else if (b.op === 'task') {
      const once = (key, amount) => { if (!S.once[key]) { S.once[key] = 1; reward(amount); } };
      const daily = (key, ok, amount) => { if (ok && !S.done[key]) { S.done[key] = 1; reward(amount); } else error = 'Not finished yet'; };
      if (b.key === 'taps') daily('taps', S.dayTaps >= 1000, 5000);
      else if (b.key === 'battle') daily('battle', u.gamePts > 0, 3000);
      else if (b.key === 'share' && S.once.shareAt) once('share', 2000);
      else if (b.key === 'partner' && now - S.once.partnerAt > 5000) once('partner', 3000);
      else if (b.key === 'channel' && !S.once.channel) {
        // Obuna haqiqatan tekshiriladi: bot kanalga admin qilingan bo'lishi kerak
        const r = await tg('getChatMember', { chat_id: CHANNEL, user_id: Number(id) }).catch(() => null);
        if (['member', 'administrator', 'creator'].includes(r?.result?.status)) once('channel', 5000);
        else error = r?.ok ? 'Join the channel first, then tap Check' : 'Channel check is not ready yet. Try later';
      } else error = 'Not finished yet';
    } else if (b.op === 'fren') {
      const fresh = (u.invites || 0) - (S.done.fren || 0);
      if (fresh > 0) { S.done.fren = u.invites; reward(fresh * 2500); }
    } else if (b.op === 'donate') {
      // O'yinchi xohlagan miqdorini o'tkazadi; miqdor yuborilmasa hammasi
      const want = b.amount === undefined ? S.bal : Math.floor(Number(b.amount) || 0);
      const points = Math.floor(Math.max(0, Math.min(want, S.bal)) / perPoint), amount = points * perPoint;
      if (admin) error = 'Unlimited admin coins don’t count in the world ranking';
      else if (!u.country) error = 'Pick your country first';
      else if (want > S.bal) error = 'Not enough Tencoin';
      else if (amount < 100) error = 'You need at least 100 Tencoin';
      else {
        S.bal -= amount; S.given += amount;
        addPoints(u, points);
      }
    }
    const sponsors = (db.tasks || []).filter(t => t.done < t.max || S.once['sp' + t.id])
      .map(t => ({ id: t.id, title: t.title, url: t.url, channel: !!t.channel, reward: t.reward, done: !!S.once['sp' + t.id] }));
    let view = S;
    if (admin) { view = { ...S, inf: true }; S.bal = real; }
    return { tc: view, now, offline: away.away > 60 ? away.got : 0, error, sponsors };
  }

  // Reklama yoki xarid mukofoti
  function grant(u, key) {
    const S = get(u);
    if (key === 'pack') { S.full += 5; S.turbo += 5; }
    else if (key === 'tc100k') C.earn(S, 1e5);
    else if (key === 'tc1m') C.earn(S, 1e6);
    else if (key === 'vip') S.vip = Math.max(Date.now(), S.vip || 0) + 7 * 864e5;
    else S[key]++;
  }
  return { handle, grant };
};
