// Battleworld Business: reklama beruvchilar uchun vazifa va kubok homiyligi
const TASK_REWARD = 10000;

module.exports = ({ db, tg, botId, contact, save }) => {
  const contactUrl = `https://t.me/${contact}`;
  const isAdmin = m => m.chat.type === 'private' && m.from?.username?.toLowerCase() === contact.toLowerCase();
  const reply = (m, text, extra) => tg('sendMessage', { chat_id: m.chat.id, text, ...extra });
  const info = `💼 Battleworld Business

Want more people in your channel, bot or app? We put it in front of our players.

📢 Sponsored task: players join your channel to earn a reward. Channel joins are checked by Telegram.
🏆 Cup sponsor: your name on the home screen and welcome message.
🎨 Custom: your own branded coin or quiz questions.

Price and dates: @${contact}`;
  const help = `Admin commands:
/addtask @channel 1000 Title  (1000 = join limit. Make the bot an admin of the channel)
/addlink https://t.me/somebot 500 Title
/tasks
/deltask ID
/sponsor Name https://link
/sponsor off`;

  async function update(u) {
    const m = u.message, text = m?.text || '';
    if (/^\/business\b|^\/start business$/.test(text)) {
      await reply(m, info, { reply_markup: { inline_keyboard: [[{ text: '✉️ Contact @' + contact, url: contactUrl }]] } });
      return true;
    }
    const cmd = text.match(/^\/(admin|addtask|addlink|tasks|deltask|sponsor)(?:\s+([\s\S]*))?$/);
    if (!cmd || !isAdmin(m)) return false;
    const [, name, rest = ''] = cmd;
    db.tasks ||= [];
    if (name === 'addtask' || name === 'addlink') {
      const a = rest.match(name === 'addtask' ? /^(@\w{4,})\s+(\d+)\s+(.{3,50})$/ : /^(https:\/\/t\.me\/\S+)\s+(\d+)\s+(.{3,50})$/);
      if (!a) { await reply(m, help); return true; }
      const channel = name === 'addtask' ? a[1] : '';
      db.taskSeq = (db.taskSeq || 0) + 1;
      const t = { id: String(db.taskSeq), channel, url: channel ? `https://t.me/${channel.slice(1)}` : a[1], max: Number(a[2]), title: a[3], reward: TASK_REWARD, done: 0 };
      db.tasks.push(t); save();
      let note = '';
      if (channel) {
        const r = await tg('getChatMember', { chat_id: channel, user_id: botId }).catch(() => null);
        if (r?.result?.status !== 'administrator') note = `\n⚠️ Make the bot an admin of ${channel}, or joins cannot be checked.`;
      }
      await reply(m, `Task #${t.id} added: ${t.title} (limit ${t.max})${note}`);
    } else if (name === 'tasks') {
      await reply(m, db.tasks.map(t => `#${t.id} ${t.title}: ${t.done}/${t.max}`).join('\n') || 'No tasks yet.');
    } else if (name === 'deltask') {
      db.tasks = db.tasks.filter(t => t.id !== rest.trim()); save();
      await reply(m, 'Done.');
    } else if (name === 'sponsor') {
      const a = rest.match(/^(.{2,40}?)\s+(https:\/\/\S+)$/);
      if (rest.trim() === 'off') db.sponsor = null;
      else if (a) db.sponsor = { name: a[1], url: a[2] };
      else { await reply(m, help); return true; }
      save();
      await reply(m, db.sponsor ? `Sponsor set: ${db.sponsor.name}` : 'Sponsor removed.');
    } else await reply(m, help);
    return true;
  }
  return { update };
};
