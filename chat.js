// Chat ichidagi jonli o'yinlar (inline rejim): Quiz Race va "Meni qanchalik bilasan?"
const crypto = require('node:crypto');
const rnd = n => crypto.randomInt(n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

// [savol, A, B]
const KNOW = [
  ['🏖 Dream holiday?', '🌊 Sea', '⛰ Mountains'], ['🌙 When am I most alive?', '🌅 Morning', '🦉 Night'],
  ['🍕 Pick my food', '🍕 Pizza', '🍣 Sushi'], ['☕ My drink', '☕ Coffee', '🍵 Tea'],
  ['📱 Text or call?', '💬 Text', '📞 Call'], ['🎁 Best present', '💸 Money', '🎀 Surprise'],
  ['🎉 New Year night', '🏠 At home', '🎆 Big party'], ['🐾 My pet', '🐶 Dog', '🐱 Cat'],
  ['🦸 Superpower', '🕊 Flying', '👻 Invisibility'], ['💼 I would choose', '💰 Rich job', '❤️ Loved job'],
  ['🎬 Movie night', '😂 Comedy', '😱 Horror'], ['✈️ Travel style', '🗺 Planned', '🎲 Spontaneous'],
];
const ROUNDS = 5;
const RATHER = [
  ['📵 Lose your phone for a month', '🦷 Lose a front tooth'], ['💸 $1,000,000 but no internet', '📶 Fast Wi-Fi but always broke'],
  ['🔊 Your thoughts on loudspeaker', '📱 Your search history public'], ['🧅 Only eat onions', '🍜 Only eat plain noodles'],
  ['🐓 Alarm is a screaming goat', '🚿 Only cold showers'], ['🕰 Always 20 minutes late', '🥱 Always 2 hours early'],
  ['🦆 Fight 1 horse-sized duck', '🐴 Fight 100 duck-sized horses'], ['🎤 Sing every sentence', '💃 Dance every time you walk'],
  ['👻 A ghost that does dishes', '🧛 A vampire that pays rent'], ['📩 Send your last photo to your boss', '📞 Call your ex and say “hi”'],
  ['🧠 Know how you die', '🤷 Know when, but not how'], ['🫠 Sweat mayonnaise', '😬 Laugh at every funeral joke'],
];
const LIKELY = [
  'survive a zombie apocalypse 🧟', 'die first in a horror movie 🔪', 'become a millionaire 💰', 'spend it all in one day 🛍', 'reply after 3 business days 🐢',
  'get arrested for something silly 🚓', 'fall asleep at their own wedding 😴', 'become a meme 🗿', 'argue with a microwave 🤬', 'join a cult by accident 🕯',
  'cry over a video of a duck 🦆', 'forget your birthday 🎂', 'talk to NPCs in real life 🎮', 'eat food that fell on the floor 🍕',
];
const ROASTS = ['go make tea for everyone ☕', 'the dice knows what you did 💀', 'skill issue, officially 📉', 'even the bot feels sorry 🫂', 'try again in the next life 🪦'];

module.exports = ({ db, tg, quiz, appLink, onPlayed, dirty }) => {
  db.duels ||= {};
  const clean = () => { for (const [k, d] of Object.entries(db.duels)) if (Date.now() - d.t0 > 2 * 86400000) delete db.duels[k]; };
  const btn = (text, data) => ({ text, callback_data: data });
  const edit = (id, text, rows) => tg('editMessageText', { inline_message_id: id, text, parse_mode: 'HTML', reply_markup: { inline_keyboard: rows } });
  const playRow = owner => [{ text: '🎮 Open Battleworld', url: appLink(owner) }];
  const scores = d => Object.values(d.who).sort((a, b) => b.p - a.p).map((w, i) => `${['🥇', '🥈', '🥉'][i] || '▫️'} ${esc(w.n)} — <b>${w.p}</b>`).join('\n') || 'No points yet.';

  async function inline(q) {
    const name = esc(q.from.first_name), uid = q.from.id;
    const item = (id, title, description, text, data) => ({
      type: 'article', id, title, description,
      input_message_content: { message_text: text, parse_mode: 'HTML' },
      reply_markup: { inline_keyboard: [[btn('▶️ Start', data)]] },
    });
    const results = [
      item('rather', '🤔 Would You Rather', 'Painful choices, live votes', `🤔 <b>Would You Rather</b>\n${name} is asking the hard questions.`, 'ws'),
      item('likely', '👉 Most Likely To', 'Vote for the guilty friend', `👉 <b>Most Likely To…</b>\n${name} wants names. Tap Start, then join.`, 'ls'),
      item('dice', '🎲 Dice Battle', 'Roll once. Lowest gets roasted', `🎲 <b>Dice Battle</b>\n${name} throws down the gauntlet!`, 'ds'),
      item('race', '🧠 Meme Quiz Race', 'Fastest correct answer wins. Play right in this chat',
        `🧠 <b>Quiz Race</b>\n${name} challenges this chat!\n${ROUNDS} questions. First correct answer takes the point ⚡`, 'qs'),
      item('know', '💞 How well do you know me?', 'You answer secretly, friends guess',
        `💞 <b>How well do you know ${name}?</b>\n${name} answers ${ROUNDS} questions secretly, then friends guess 👀`, `ks:${uid}`),
    ];
    // Ilovadagi tugmadan kelgan o'yin birinchi turadi
    results.sort((a, b) => (b.id === q.query) - (a.id === q.query));
    await tg('answerInlineQuery', { inline_query_id: q.id, cache_time: 0, is_personal: true, results });
  }

  function raceView(d, note = '') {
    const q = d.qs[d.at];
    return [`🧠 <b>Quiz Race</b> · ${d.at + 1}/${ROUNDS}\n${note}\n<b>${esc(q.q)}</b>\n\n${scores(d)}`,
      [...q.o.map((o, i) => [btn(o, `a:${d.at}:${i}`)]), [btn('⏭ Skip', `s:${d.at}`)]]];
  }
  async function raceNext(id, d, note) {
    d.at++; d.wrong = {}; d.since = Date.now();
    if (d.at >= ROUNDS) {
      d.done = true;
      return edit(id, `🏁 <b>Quiz Race finished</b>\n${note}\n\n${scores(d)}`, [[btn('🔁 Play again', 'qs')], playRow(d.owner)]);
    }
    return edit(id, ...raceView(d, note));
  }

  function knowView(d, note = '') {
    const [q, a, b] = KNOW[d.ids[d.at]];
    if (d.stage === 'owner') return [`💞 <b>${esc(d.name)}, answer secretly</b> · ${d.at + 1}/${ROUNDS}\nOnly ${esc(d.name)} can tap.\n\n<b>${q}</b>`,
      [[btn(a, `k:${d.at}:0`), btn(b, `k:${d.at}:1`)]]];
    const voted = Object.keys(d.votes).map(u => esc(d.who[u].n)).join(', ');
    return [`💞 <b>Guess what ${esc(d.name)} chose</b> · ${d.at + 1}/${ROUNDS}\n${note}\n<b>${q}</b>\n\n🗳 Voted: ${voted || 'nobody yet'}`,
      [[btn(a, `k:${d.at}:0`), btn(b, `k:${d.at}:1`)], [btn(`👁 ${d.name} reveals`, `r:${d.at}`)]]];
  }

  // Ovoz berish: ikki variant, foizlar ko'rinib turadi
  function ratherView(d) {
    const [a, b] = RATHER[d.ids[d.at]], v = Object.values(d.votes), n = v.length, pa = n ? Math.round(v.filter(x => x.v === 0).length / n * 100) : 0;
    const bar = p => '▰'.repeat(Math.round(p / 10)) + '▱'.repeat(10 - Math.round(p / 10));
    const who = i => v.filter(x => x.v === i).map(x => esc(x.n)).join(', ') || '—';
    return [`🤔 <b>Would you rather…</b> · ${d.at + 1}/${ROUNDS}\n\n<b>${a}</b>\n${bar(n ? pa : 0)} ${pa}% · ${who(0)}\n\n<b>${b}</b>\n${bar(n ? 100 - pa : 0)} ${n ? 100 - pa : 0}% · ${who(1)}`,
      [[btn(a, `w:${d.at}:0`)], [btn(b, `w:${d.at}:1`)], [btn('➡️ Next', `wn:${d.at}`)]]];
  }
  function likelyView(d, note = '') {
    const players = Object.entries(d.who);
    return [`👉 <b>Who is most likely to ${LIKELY[d.ids[d.at]]}?</b>\n${d.at + 1}/${ROUNDS}\n${note}\n🗳 Votes: ${Object.keys(d.votes).length} · Players: ${players.length}`,
      [...players.map(([u, w]) => [btn(w.n, `l:${d.at}:${u}`)]), [btn('🙋 Add me', `lj:${d.at}`), btn('➡️ Reveal', `ln:${d.at}`)]]];
  }
  function diceView(d) {
    const list = Object.values(d.who).sort((a, b) => b.p - a.p);
    const rows = list.map((w, i) => `${['🥇', '🥈', '🥉'][i] || '▫️'} ${esc(w.n)} — <b>${w.p}</b>`).join('\n') || 'Nobody rolled yet.';
    const roast = list.length > 1 ? `\n\n🔥 ${esc(list.at(-1).n)}: ${ROASTS[d.roast]}` : '';
    return [`🎲 <b>Dice Battle</b> (1–100)\n\n${rows}${roast}`, [[btn('🎲 Roll', 'd:0')], [btn('🔁 New round', 'ds')], playRow(d.owner)]];
  }

  async function callback(c) {
    const id = c.inline_message_id, uid = String(c.from.id), name = String(c.from.first_name || 'Player').slice(0, 24);
    const say = (text = '', show_alert = false) => tg('answerCallbackQuery', { callback_query_id: c.id, text, show_alert });
    if (!id) return say();
    const [op, x, y] = String(c.data).split(':');
    let d = db.duels[id];
    dirty();

    if (op === 'qs') {
      if (d && !d.done) return say('Already started');
      clean();
      d = db.duels[id] = { type: 'race', t0: Date.now(), since: Date.now(), at: 0, owner: uid, who: {}, wrong: {},
        qs: shuffle([...quiz]).slice(0, ROUNDS).map(([q, ...o]) => { const s = shuffle([...o]); return { q, o: s, c: s.indexOf(o[0]) }; }) };
      say('Go!');
      return edit(id, ...raceView(d));
    }
    if (op === 'ks') {
      if (uid !== x) return say('Only the person who sent this can start it', true);
      if (d) return say('Already started');
      clean();
      d = db.duels[id] = { type: 'know', t0: Date.now(), at: 0, stage: 'owner', owner: uid, name, mine: [], votes: {}, who: {},
        ids: shuffle(KNOW.map((_, i) => i)).slice(0, ROUNDS) };
      say('Answer honestly 😉');
      return edit(id, ...knowView(d));
    }
    if (op === 'ws' || op === 'ls') {
      if (d && !d.done) return say('Already started');
      clean();
      const bank = op === 'ws' ? RATHER : LIKELY;
      d = db.duels[id] = { type: op === 'ws' ? 'rather' : 'likely', t0: Date.now(), at: 0, owner: uid, votes: {}, who: op === 'ls' ? { [uid]: { n: name, p: 0 } } : {},
        ids: shuffle(bank.map((_, i) => i)).slice(0, ROUNDS) };
      say('Go!');
      return edit(id, ...(op === 'ws' ? ratherView(d) : likelyView(d)));
    }
    if (op === 'ds') {
      if (d && d.type === 'dice' && Object.keys(d.who).length < 2) return say('Wait for one more roll');
      clean();
      d = db.duels[id] = { type: 'dice', t0: Date.now(), at: 0, owner: d?.owner || uid, who: {}, roast: rnd(ROASTS.length) };
      say('New round');
      return edit(id, ...diceView(d));
    }
    if (!d || d.done) return say('This game is over');
    if (d.type === 'dice' && op === 'd') {
      if (d.who[uid]) return say(`You already rolled ${d.who[uid].p}`);
      if (Object.keys(d.who).length >= 30) return say('This round is full');
      d.who[uid] = { n: name, p: 1 + rnd(100) }; onPlayed(uid); say(`🎲 You rolled ${d.who[uid].p}`);
      return edit(id, ...diceView(d));
    }
    if (+x !== d.at) return say('Too late, next question is here');

    if (d.type === 'rather' && op === 'w') {
      if (d.votes[uid]?.v === +y) return say('Already your choice');
      d.votes[uid] = { n: name, v: +y ? 1 : 0 }; onPlayed(uid); say('Vote saved');
      return edit(id, ...ratherView(d));
    }
    if (d.type === 'rather' && op === 'wn') {
      if (!Object.keys(d.votes).length) return say('Vote first');
      say();
      if (d.at + 1 >= ROUNDS) { d.done = true; return edit(id, `🏁 <b>Would You Rather is over.</b>\nSome of those answers were concerning 😳`, [[btn('🔁 Play again', 'ws')], playRow(d.owner)]); }
      d.at++; d.votes = {};
      return edit(id, ...ratherView(d));
    }
    if (d.type === 'likely' && op === 'lj') {
      if (d.who[uid]) return say('You are already in');
      if (Object.keys(d.who).length >= 12) return say('The room is full');
      d.who[uid] = { n: name, p: 0 }; onPlayed(uid); say('You are in');
      return edit(id, ...likelyView(d));
    }
    if (d.type === 'likely' && op === 'l') {
      if (!d.who[y]) return say();
      d.votes[uid] = y; onPlayed(uid); say(`You voted ${d.who[y].n}`);
      return edit(id, ...likelyView(d));
    }
    if (d.type === 'likely' && op === 'ln') {
      const count = {};
      for (const v of Object.values(d.votes)) count[v] = (count[v] || 0) + 1;
      const best = Math.max(0, ...Object.values(count));
      if (!best) return say('Nobody has voted yet');
      const guilty = Object.keys(count).filter(u => count[u] === best).map(u => { d.who[u].p++; return esc(d.who[u].n); });
      const note = `⚖️ Last verdict: <b>${guilty.join(' & ')}</b>\n`;
      say();
      if (d.at + 1 >= ROUNDS) { d.done = true; return edit(id, `🏁 <b>Most guilty friends</b>\n${note}\n${scores(d)}`, [[btn('🔁 Play again', 'ls')], playRow(d.owner)]); }
      d.at++; d.votes = {};
      return edit(id, ...likelyView(d, note));
    }
    if (d.type === 'race' && op === 'a') {
      if (d.wrong[uid]) return say('You already missed this one. Wait for the next');
      const q = d.qs[d.at];
      d.who[uid] ||= { n: name, p: 0 };
      onPlayed(uid);
      if (+y === q.c) {
        d.who[uid].p++; say('✅ Correct! +1');
        return raceNext(id, d, `✅ ${esc(name)} got it: <b>${esc(q.o[q.c])}</b>`);
      }
      d.wrong[uid] = 1; say('❌ Wrong');
      if (Object.keys(d.wrong).length >= 3) return raceNext(id, d, `😅 Nobody got it. Answer: <b>${esc(q.o[q.c])}</b>`);
      return edit(id, ...raceView(d, `❌ ${esc(name)} missed`));
    }
    if (d.type === 'race' && op === 's') {
      if (!d.wrong[uid] && Date.now() - d.since < 20000) return say('You can skip after 20 seconds');
      say('Skipped');
      return raceNext(id, d, `⏭ Answer was: <b>${esc(d.qs[d.at].o[d.qs[d.at].c])}</b>`);
    }
    if (d.type === 'know' && op === 'k') {
      if (d.stage === 'owner') {
        if (uid !== d.owner) return say(`Wait, ${d.name} is answering`);
        d.mine.push(+y); d.at++; say('Saved 🤫');
        if (d.at >= ROUNDS) { d.at = 0; d.stage = 'guess'; }
        return edit(id, ...knowView(d));
      }
      if (uid === d.owner) return say('Your friends guess now. Tap reveal when they voted', true);
      d.who[uid] ||= { n: name, p: 0 };
      d.votes[uid] = +y; onPlayed(uid); say('Vote saved');
      return edit(id, ...knowView(d));
    }
    if (d.type === 'know' && op === 'r' && d.stage === 'guess') {
      if (uid !== d.owner) return say(`Only ${d.name} can reveal`);
      if (!Object.keys(d.votes).length) return say('Nobody has voted yet');
      const right = d.mine[d.at], q = KNOW[d.ids[d.at]];
      const hit = Object.entries(d.votes).filter(([, v]) => v === right).map(([u]) => { d.who[u].p++; return esc(d.who[u].n); });
      const note = `👁 ${q[right + 1]} · ${hit.length ? 'Right: ' + hit.join(', ') : 'nobody guessed'}`;
      d.at++; d.votes = {}; say();
      if (d.at >= ROUNDS) {
        d.done = true;
        return edit(id, `💞 <b>Who knows ${esc(d.name)} best?</b>\n${note}\n\n${scores(d)}`, [playRow(d.owner)]);
      }
      return edit(id, ...knowView(d, note));
    }
    return say();
  }

  return async update => {
    if (update.inline_query) await inline(update.inline_query);
    else if (update.callback_query) await callback(update.callback_query);
  };
};
