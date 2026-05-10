const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// === تهيئة قاعدة البيانات ===
db.exec(`CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  flag TEXT,
  confederation TEXT,
  group_letter TEXT
);

CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER,
  number INTEGER,
  name TEXT,
  position TEXT,
  club TEXT,
  FOREIGN KEY(team_id) REFERENCES teams(id)
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER,
  role TEXT,
  name TEXT,
  type TEXT CHECK(type IN ('technical','medical')),
  FOREIGN KEY(team_id) REFERENCES teams(id)
);`);

// === نقاط النهاية (Routes) ===

// الحصول على جميع المنتخبات
app.get('/api/teams', (req, res) => {
  const teams = db.prepare('SELECT * FROM teams').all();
  res.json(teams);
});

// منتخب واحد مع لاعبيه وطاقمه
app.get('/api/teams/:id', (req, res) => {
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return res.status(404).json({ message: 'لم يتم العثور على المنتخب' });
  const players = db.prepare('SELECT * FROM players WHERE team_id = ?').all(req.params.id);
  const technical = db.prepare("SELECT * FROM staff WHERE team_id = ? AND type = 'technical'").all(req.params.id);
  const medical = db.prepare("SELECT * FROM staff WHERE team_id = ? AND type = 'medical'").all(req.params.id);
  res.json({ ...team, players, technical, medical });
});

// إضافة منتخب (لوحة التحكم)
app.post('/api/teams', (req, res) => {
  const { name, flag, confederation, group_letter } = req.body;
  const stmt = db.prepare('INSERT INTO teams (name, flag, confederation, group_letter) VALUES (?,?,?,?)');
  const result = stmt.run(name, flag, confederation, group_letter);
  res.status(201).json({ id: result.lastInsertRowid });
});

// إضافة لاعب
app.post('/api/players', (req, res) => {
  const { team_id, number, name, position, club } = req.body;
  const stmt = db.prepare('INSERT INTO players (team_id, number, name, position, club) VALUES (?,?,?,?,?)');
  stmt.run(team_id, number, name, position, club);
  res.status(201).json({ success: true });
});

// إضافة طاقم
app.post('/api/staff', (req, res) => {
  const { team_id, role, name, type } = req.body;
  const stmt = db.prepare('INSERT INTO staff (team_id, role, name, type) VALUES (?,?,?,?)');
  stmt.run(team_id, role, name, type);
  res.status(201).json({ success: true });
});

app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});