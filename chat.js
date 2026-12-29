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
    await tg('answerInlineQuery', { inline_query_id: q.id, cache_time: 0, is_personal: true, results: [
      item('race', '🧠 Quiz Race', 'Fastest correct answer wins. Play right in this chat',
        `🧠 <b>Quiz Race</b>\n${name} challenges this chat!\n${ROUNDS} questions. First correct answer takes the point ⚡`, 'qs'),
      item('know', '💞 How well do you know me?', 'You answer secretly, friends guess',
        `💞 <b>How well do you know ${name}?</b>\n${name} answers ${ROUNDS} questions secretly, then friends guess 👀`, `ks:${uid}`),
    ] });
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
    if (!d || d.done) return say('This game is over');
    if (+x !== d.at) return say('Too late, next question is here');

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
