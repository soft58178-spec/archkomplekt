// ============================================================
//  АРХКОМПЛЕКТ — Main Server (server/server.js)
//  Express + SQLite + JWT + Multer
// ============================================================

require('dotenv').config({ path: '../.env' });

const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const { initDB } = require('./db');

// ── Routes ──────────────────────────────────────────────────
const productsRouter = require('./routes/products');
const contactsRouter = require('./routes/contacts');
const statsRouter    = require('./routes/stats');
const uploadRouter   = require('./routes/upload');
const authRouter     = require('./routes/auth');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static files (frontend) ──────────────────────────────────
app.use(express.static(path.join(__dirname, '..')));

// ── Static uploads folder ────────────────────────────────────
app.use('/assets/img', express.static(path.join(__dirname, '../assets/img')));

// ── API Routes ───────────────────────────────────────────────
app.use('/api/auth',     authRouter);
app.use('/api/products', productsRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/stats',    statsRouter);
app.use('/api/upload',   uploadRouter);

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ── Catch-all → index.html (SPA) ────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

// ── Start ────────────────────────────────────────────────────
async function start() {
  try {
    await initDB();
    console.log('✔ База данных инициализирована');

    app.listen(PORT, () => {
      console.log(`✔ Сервер запущен: http://localhost:${PORT}`);
      console.log(`✔ Админ-панель:   http://localhost:${PORT}/#custom`);
    });
  } catch (err) {
    console.error('✘ Ошибка запуска сервера:', err);
    process.exit(1);
  }
}

start();
