// Telegram Stars do'koni: raqamli tovarlar uchun to'lov
// [id, nomi, izoh, narx (Stars)]
const ITEMS = [
  ['plays', '10 extra game plays', 'Play 10 more games today', 25],
  ['energy', 'Energy pack', '5 Full Energy and 5 Turbo Rockets', 35],
  ['spins', '10 wheel spins', 'Ten spins of the Lucky Wheel', 40],
  ['tc100k', '100,000 Tencoin', 'Instant Tencoin for new coins and boosts', 50],
  ['tc1m', '1,000,000 Tencoin', 'The big bag: unlock rare coins fast', 300],
  ['vip', 'Frost VIP · 7 days', 'x2 Tencoin from every tap for 7 days', 150],
];

module.exports = ({ db, tg, getUser, grantTc, save, support }) => ({
  items: ITEMS,
  async invoice(id, item) {
    const it = ITEMS.find(x => x[0] === item);
    if (!it) return null;
    const r = await tg('createInvoiceLink', { title: it[1], description: it[2], payload: `${it[0]}:${id}`, currency: 'XTR', prices: [{ label: it[1], amount: it[3] }] });
    return r.result || null;
  },
  // Webhook: to'lovdan oldingi tekshiruv va muvaffaqiyatli to'lov
  async update(u) {
    const q = u.pre_checkout_query;
    if (q) {
      const [item, id] = String(q.invoice_payload).split(':');
      const it = ITEMS.find(x => x[0] === item);
      const ok = !!it && q.currency === 'XTR' && q.total_amount === it[3] && id === String(q.from.id);
      await tg('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok, ...(ok ? {} : { error_message: 'This offer changed. Open the shop again.' }) });
      return true;
    }
    const m = u.message;
    const p = m?.successful_payment;
    if (p) {
      const [item, id] = String(p.invoice_payload).split(':');
      db.payments ||= {};
      // Bitta to'lov faqat bir marta beriladi
      if (db.payments[p.telegram_payment_charge_id] || !ITEMS.some(x => x[0] === item)) return true;
      db.payments[p.telegram_payment_charge_id] = { id, item, stars: p.total_amount, at: Date.now() };
      const user = getUser(id);
      if (item === 'plays') user.bonus += 10;
      else if (item === 'spins') user.spins += 10;
      else if (item === 'energy') grantTc(user, 'pack');
      else grantTc(user, item);
      save(true);
      await tg('sendMessage', { chat_id: m.chat.id, text: '❄️ Payment received. Your item is in the game.' });
      return true;
    }
    if (/^\/(paysupport|terms)/.test(m?.text || '')) {
      await tg('sendMessage', { chat_id: m.chat.id, text: `Purchases are digital game items paid with Telegram Stars. Tencoin and points are game scores, not money.\nPayment problem or refund request: ${support}` });
      return true;
    }
    return false;
  },
});
