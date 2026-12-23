// SQLite via Node's built-in node:sqlite (no native build needed).
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { CATEGORIES } from './seed.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
mkdirSync(dir, { recursive: true });
export const db = new DatabaseSync(process.env.DB_FILE || path.join(dir, 'jeopardy.db'));

db.exec(`
CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY, position INTEGER, name TEXT);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY, category_id INTEGER, points INTEGER,
  question TEXT, answer TEXT, played INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS teams (id INTEGER PRIMARY KEY, name TEXT, score INTEGER DEFAULT 0);
`);

// Load categories/questions from seed.js. Reloads automatically when seed.js content changes
// (teams, names and scores are left alone).
db.exec('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)');
const seedHash = createHash('sha256').update(JSON.stringify(CATEGORIES)).digest('hex');
const stored = db.prepare("SELECT value FROM meta WHERE key = 'seed_hash'").get();
if (stored?.value !== seedHash) {
  db.exec('DELETE FROM questions; DELETE FROM categories;');
  const insCat = db.prepare('INSERT INTO categories (position, name) VALUES (?, ?)');
  const insQ = db.prepare('INSERT INTO questions (category_id, points, question, answer) VALUES (?, ?, ?, ?)');
  CATEGORIES.forEach((c, i) => {
    const { lastInsertRowid } = insCat.run(i, c.name);
    c.questions.forEach(([points, q, a]) => insQ.run(Number(lastInsertRowid), points, q, a));
  });
  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_hash', ?)").run(seedHash);
}
if (db.prepare('SELECT COUNT(*) AS n FROM teams').get().n === 0) {
  const ins = db.prepare('INSERT INTO teams (name, score) VALUES (?, 0)');
  ['Team 1', 'Team 2', 'Team 3'].forEach((n) => ins.run(n));
}
