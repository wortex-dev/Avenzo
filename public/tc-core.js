// Tencoin qoidalari: server ham, telefon ham shu bitta fayldan hisoblaydi
(function (root) {
  // [nomi, narx, tap bonusi, energiya tiklanishi, qo'shimcha energiya, x10 zarba ehtimoli %]
  const SKINS = [['Amethyst Galaxy', 0, 0, 0, 0, 0], ['Sapphire Ocean', 5e3, 5, .25, 500, 0], ['Emerald Heart', 25e3, 12, .5, 1000, .5], ['Ruby Inferno', 1e5, 25, .75, 1500, 1],
    ['Cosmic Vortex', 35e4, 45, 1, 2000, 1.5], ['Royal Crown', 1e6, 80, 1.25, 3000, 2], ['Dragon Eye', 3e6, 130, 1.5, 4000, 2.5], ['Sky Eagle', 1e7, 200, 2, 5000, 3],
    ['Pure Diamond', 35e6, 300, 2.5, 7000, 4], ['Diamond God ZC', 1e8, 500, 3, 10000, 5]];
  // [kalit, nomi, izoh, boshlang'ich daraja, boshlang'ich narx, ikonka]
  const BOOSTS = [
    ['tap', 'Multitap', '+1 Tencoin per tap', 1, 200, 'gold'], ['limit', 'Energy Limit', '+500 max energy', 1, 200, 'bolt'],
    ['speed', 'Recharging Speed', '+1 energy per second', 1, 300, 'fire'], ['bot', 'Auto-Tap Bot', 'Collects for up to 12 hours while you are away', 0, 2000, 'phone'],
    ['crit', 'Critical Hit', '+0.5% chance of a x10 hit', 0, 1000, 'star'], ['combo', 'Combo Multiplier', 'Fast tapping builds x2, x3, x4', 0, 1500, 'sparkle'],
    ['chest', 'Lucky Chest', 'A bonus chest every 500 taps', 0, 2500, 'gift'], ['magnet', 'Magnet Aura', '+15% or more on bot and task rewards', 0, 5000, 'shield']];
  const LEAGUES = [['Bronze', 0], ['Silver', 5e3], ['Gold', 1e5], ['Platinum', 1e6], ['Diamond', 1e7], ['Master', 1e8]];
  const STREAK = [500, 1000, 2500, 5000, 10000, 25000, 50000];

  const fresh = now => ({ bal: 0, total: 0, taps: 0, energy: 1000, ets: now, bts: now, lv: Object.fromEntries(BOOSTS.map(b => [b[0], b[3]])), owned: [0], skin: 0, day: '', full: 3, turbo: 3, rocket: false, turboEnd: 0, dayTaps: 0, done: {}, once: {}, streak: 0, claimed: '', combo: 0, last: 0, given: 0, seed: 1 });
  const power = S => S.lv.tap + SKINS[S.skin][2];
  const limit = S => 1000 + 500 * (S.lv.limit - 1) + SKINS[S.skin][4];
  const regen = S => S.lv.speed * (1 + SKINS[S.skin][3]);
  const magnet = S => S.lv.magnet ? 1.14 + .01 * S.lv.magnet : 1;
  const botRate = S => S.lv.bot * .5 * magnet(S);
  const cost = (S, b) => b[4] * 2 ** (S.lv[b[0]] - b[3]);
  const league = S => LEAGUES.reduce((at, l, i) => S.total >= l[1] ? i : at, 0);
  const earn = (S, n) => { S.bal += n; S.total += n; };
  const comboMult = S => !S.lv.combo ? 1 : S.combo >= 100 && S.lv.combo >= 10 ? 4 : S.combo >= 50 && S.lv.combo >= 5 ? 3 : S.combo >= 20 ? 2 : 1;
  // Tasodif tap raqamiga bog'langan: uni qayta-qayta urinib tanlab bo'lmaydi
  const roll = (seed, n) => { let x = Math.imul(seed ^ n, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x >>> 8) / 16777216; };

  function newDay(S, day) {
    if (S.day !== day) Object.assign(S, { day, full: Math.max(3, S.full), turbo: Math.max(3, S.turbo), dayTaps: 0, done: {} });
  }
  // Vaqt o'tishi: energiya va bot. Qaytadi: bot yig'gan miqdor va necha soniya
  function tick(S, now) {
    S.energy = Math.min(limit(S), S.energy + Math.max(0, now - S.ets) / 1000 * regen(S));
    S.ets = Math.max(S.ets, now);
    const away = Math.max(0, now - S.bts) / 1000;
    const got = Math.min(away, 43200) * botRate(S);
    earn(S, got);
    S.bts = Math.max(S.bts, now);
    return { got: Math.floor(got), away };
  }
  function tap(S, now) {
    tick(S, now);
    const turbo = now < S.turboEnd, price = turbo ? 0 : S.lv.tap;
    if (S.energy < price) return null;
    S.combo = now - S.last < 2500 ? S.combo + 1 : 1;
    S.last = now;
    S.energy -= price; S.taps++; S.dayTaps++;
    const crit = roll(S.seed, S.taps) < S.lv.crit * .005 + SKINS[S.skin][5] / 100;
    const got = power(S) * (now < (S.vip || 0) ? 2 : 1) * (turbo ? 5 : 1) * comboMult(S) * (crit ? 10 : 1);
    earn(S, got);
    let chest = 0;
    if (S.lv.chest && S.taps % 500 === 0) earn(S, chest = Math.round(power(S) * S.lv.chest * (100 + roll(S.seed + 7, S.taps) * 200)));
    return { got, crit, chest };
  }

  const core = { SKINS, BOOSTS, LEAGUES, STREAK, fresh, power, limit, regen, magnet, botRate, cost, league, comboMult, newDay, tick, tap, earn };
  if (typeof module === 'object') module.exports = core; else root.TC = core;
})(this);
