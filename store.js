// Saqlash qatlami: har o'yinchi alohida qator. Faqat o'zgarganlar yoziladi, server qotmaydi.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

module.exports = dir => {
  fs.mkdirSync(dir, { recursive: true });
  const sql = new DatabaseSync(path.join(dir, 'db.sqlite'));
  sql.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);`);
  const putUser = sql.prepare('INSERT INTO users VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data');
  const putMeta = sql.prepare('INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v');
  const touched = new Set();
  let db, dirty = false;

  const meta = sql.prepare("SELECT v FROM meta WHERE k='meta'").get();
  if (meta) {
    db = { ...JSON.parse(meta.v), users: {} };
    for (const row of sql.prepare('SELECT id, data FROM users').all()) db.users[row.id] = JSON.parse(row.data);
  } else {
    // Eski db.json bir marta ko'chiriladi (fayl zaxira sifatida qoladi)
    const old = path.join(dir, 'db.json');
    db = fs.existsSync(old) ? JSON.parse(fs.readFileSync(old, 'utf8')) : { users: {}, day: '', scores: {} };
    for (const id in db.users) touched.add(id);
    dirty = true;
  }

  function flush() {
    if (!dirty && !touched.size) return;
    try {
      sql.exec('BEGIN');
      for (const id of touched) if (db.users[id]) putUser.run(id, JSON.stringify(db.users[id]));
      const { users, ...rest } = db;
      putMeta.run('meta', JSON.stringify(rest));
      sql.exec('COMMIT');
      touched.clear(); dirty = false;
    } catch (e) {
      console.error('Saqlash:', e.message);
      try { sql.exec('ROLLBACK'); } catch {}
    }
  }
  return { db, flush, touch: id => touched.add(id), dirty: () => { dirty = true; } };
};
