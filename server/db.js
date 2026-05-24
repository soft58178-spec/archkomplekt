// ============================================================
//  АРХКОМПЛЕКТ — Database (server/db.js)
//  SQLite через better-sqlite3
// ============================================================

const Database = require('better-sqlite3');
const path     = require('path');
const fs       = require('fs');

// ── Путь к базе данных ───────────────────────────────────────
const DB_DIR  = path.join(__dirname, '../database');
const DB_PATH = path.join(DB_DIR, 'archkomplekt.db');

// ── Создать папку database/ если не существует ───────────────
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// ── Подключение ──────────────────────────────────────────────
const db = new Database(DB_PATH);

// ── Включить WAL-режим (быстрее для чтения) ──────────────────
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Начальные данные товаров ─────────────────────────────────
const DEFAULT_PRODUCTS = [
  {
    id:    1,
    cat:   'marble',
    large: 1,
    tag:   'Мрамор',
    name:  'Коллекция Bianco Carrara',
    size:  '120×240 · 160×320 см',
    price: 'от 4 200 ₽/м²',
    img:   'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=900&q=80',
  },
  {
    id:    2,
    cat:   'concrete',
    large: 0,
    tag:   'Бетон',
    name:  'Серия Urban Loft',
    size:  '60×120 · 80×160 см',
    price: 'от 2 800 ₽/м²',
    img:   'https://images.unsplash.com/photo-1594489428504-5b5e6ca4f9a0?w=600&q=80',
  },
  {
    id:    3,
    cat:   'stone',
    large: 0,
    tag:   'Камень',
    name:  'Натуральный сланец',
    size:  '60×60 · 60×120 см',
    price: 'от 3 500 ₽/м²',
    img:   'https://images.unsplash.com/photo-1580237541049-2d715a09486e?w=600&q=80',
  },
  {
    id:    4,
    cat:   'marble',
    large: 0,
    tag:   'Мрамор',
    name:  'Nero Marquina',
    size:  '80×160 · 120×240 см',
    price: 'от 5 100 ₽/м²',
    img:   'https://images.unsplash.com/photo-1615873968403-89e068629265?w=600&q=80',
  },
  {
    id:    5,
    cat:   'concrete',
    large: 0,
    tag:   'Бетон',
    name:  'Industrial Grey',
    size:  '60×120 · 120×120 см',
    price: 'от 2 400 ₽/м²',
    img:   'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=600&q=80',
  },
  {
    id:    6,
    cat:   'stone',
    large: 0,
    tag:   'Камень',
    name:  'Травертин Navona',
    size:  '60×120 · 80×160 см',
    price: 'от 3 900 ₽/м²',
    img:   'https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=600&q=80',
  },
];

// ── Инициализация таблиц ─────────────────────────────────────
function initDB() {
  // Таблица товаров
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id    INTEGER PRIMARY KEY AUTOINCREMENT,
      cat   TEXT    NOT NULL DEFAULT 'marble',
      large INTEGER NOT NULL DEFAULT 0,
      tag   TEXT    NOT NULL DEFAULT '',
      name  TEXT    NOT NULL DEFAULT '',
      size  TEXT    NOT NULL DEFAULT '',
      price TEXT    NOT NULL DEFAULT '',
      img   TEXT    NOT NULL DEFAULT ''
    )
  `);

  // Таблица контактов (одна строка)
  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id      INTEGER PRIMARY KEY CHECK (id = 1),
      phone   TEXT NOT NULL DEFAULT '+7 (495) 123-45-67',
      email   TEXT NOT NULL DEFAULT 'info@archkomplekt.ru',
      address TEXT NOT NULL DEFAULT 'г. Москва, ул. Промышленная, д. 14'
    )
  `);

  // Таблица статистики (одна строка)
  db.exec(`
    CREATE TABLE IF NOT EXISTS stats (
      id        INTEGER PRIMARY KEY CHECK (id = 1),
      objects   INTEGER NOT NULL DEFAULT 500,
      years     INTEGER NOT NULL DEFAULT 16,
      satisfied INTEGER NOT NULL DEFAULT 98
    )
  `);

  // Таблица заявок с сайта
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      phone      TEXT NOT NULL,
      obj_type   TEXT,
      area       REAL,
      comment    TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // ── Заполнить начальными данными если таблицы пустые ────────
  const productCount = db.prepare('SELECT COUNT(*) as cnt FROM products').get();
  if (productCount.cnt === 0) {
    const insert = db.prepare(`
      INSERT INTO products (id, cat, large, tag, name, size, price, img)
      VALUES (@id, @cat, @large, @tag, @name, @size, @price, @img)
    `);
    const insertMany = db.transaction(rows => {
      for (const row of rows) insert.run(row);
    });
    insertMany(DEFAULT_PRODUCTS);
    console.log('✔ Товары добавлены в базу данных');
  }

  const contactsCount = db.prepare('SELECT COUNT(*) as cnt FROM contacts').get();
  if (contactsCount.cnt === 0) {
    db.prepare('INSERT INTO contacts (id) VALUES (1)').run();
  }

  const statsCount = db.prepare('SELECT COUNT(*) as cnt FROM stats').get();
  if (statsCount.cnt === 0) {
    db.prepare('INSERT INTO stats (id) VALUES (1)').run();
  }

  console.log('✔ База данных готова:', DB_PATH);
}

module.exports = { db, initDB };
