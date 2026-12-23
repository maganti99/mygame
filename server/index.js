import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';

const app = express();
app.use(express.json());

const ALLOWED_DELTAS = new Set([100, 50, 25, -100, -50, -25]);

app.get('/api/board', (_req, res) => {
  const categories = db.prepare('SELECT id, name FROM categories ORDER BY position').all();
  const qs = db.prepare('SELECT id, category_id, points, played FROM questions ORDER BY points').all();
  res.json({
    categories: categories.map((c) => ({
      ...c,
      questions: qs.filter((q) => q.category_id === c.id)
        .map((q) => ({ id: q.id, points: q.points, played: !!q.played })),
    })),
  });
});

// Question + answer are only sent when a tile is opened.
// Pictures live in ../pictures and are named like "picture-identification-100.jpg"
const picturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'pictures');
app.use('/pictures', express.static(picturesDir));
function findPicture(category, points) {
  const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'gif']) {
    if (existsSync(path.join(picturesDir, `${slug}-${points}.${ext}`))) return `/pictures/${slug}-${points}.${ext}`;
  }
  return null;
}

app.get('/api/questions/:id', (req, res) => {
  const q = db.prepare('SELECT q.id, q.points, q.question, q.answer, c.name AS category FROM questions q JOIN categories c ON c.id = q.category_id WHERE q.id = ?').get(Number(req.params.id));
  if (!q) return res.status(404).json({ error: 'Question not found' });
  res.json({ ...q, image: findPicture(q.category, q.points) });
});

app.post('/api/questions/:id/played', (req, res) => {
  db.prepare('UPDATE questions SET played = 1 WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

app.get('/api/teams', (_req, res) => {
  res.json(db.prepare('SELECT id, name, score FROM teams ORDER BY id').all());
});

app.post('/api/teams/:id/score', (req, res) => {
  const delta = Number(req.body?.delta);
  if (!ALLOWED_DELTAS.has(delta)) return res.status(400).json({ error: 'delta must be one of ±100, ±50, ±25' });
  const id = Number(req.params.id);
  const r = db.prepare('UPDATE teams SET score = score + ? WHERE id = ?').run(delta, id);
  if (!r.changes) return res.status(404).json({ error: 'Team not found' });
  res.json(db.prepare('SELECT id, name, score FROM teams WHERE id = ?').get(id));
});

app.put('/api/teams/:id', (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 30);
  if (!name) return res.status(400).json({ error: 'name required' });
  const id = Number(req.params.id);
  const r = db.prepare('UPDATE teams SET name = ? WHERE id = ?').run(name, id);
  if (!r.changes) return res.status(404).json({ error: 'Team not found' });
  res.json(db.prepare('SELECT id, name, score FROM teams WHERE id = ?').get(id));
});

// New game: all tiles available again, scores back to 0 (team names kept)
app.post('/api/reset', (_req, res) => {
  db.exec('UPDATE questions SET played = 0; UPDATE teams SET score = 0;');
  res.json({ ok: true });
});

// Serve the built React app when present
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Jeopardy server on http://localhost:${port}`));
