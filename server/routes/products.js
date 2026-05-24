// ============================================================
//  АРХКОМПЛЕКТ — Products Route (server/routes/products.js)
//  GET  /api/products      — получить все товары
//  GET  /api/products/:id  — получить один товар
//  PUT  /api/products/:id  — обновить товар (админ)
// ============================================================

const express        = require('express');
const router         = express.Router();
const { db }         = require('../db');
const authMiddleware = require('../middleware/auth');

// ── GET /api/products ────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const products = db.prepare('SELECT * FROM products ORDER BY id').all();
    // Конвертируем large из 0/1 в false/true
    const result = products.map(p => ({ ...p, large: p.large === 1 }));
    res.json(result);
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Ошибка получения товаров' });
  }
});

// ── GET /api/products/:id ────────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json({ ...product, large: product.large === 1 });
  } catch (err) {
    console.error('GET /api/products/:id error:', err);
    res.status(500).json({ error: 'Ошибка получения товара' });
  }
});

// ── PUT /api/products/:id (защищено) ─────────────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const { name, cat, tag, size, price, img, large } = req.body;
    const id = req.params.id;

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    db.prepare(`
      UPDATE products
      SET
        name  = COALESCE(@name,  name),
        cat   = COALESCE(@cat,   cat),
        tag   = COALESCE(@tag,   tag),
        size  = COALESCE(@size,  size),
        price = COALESCE(@price, price),
        img   = COALESCE(@img,   img),
        large = COALESCE(@large, large)
      WHERE id = @id
    `).run({
      id,
      name,
      cat,
      tag,
      size,
      price,
      img,
      large: large !== undefined ? (large ? 1 : 0) : null,
    });

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ success: true, data: { ...updated, large: updated.large === 1 } });

  } catch (err) {
    console.error('PUT /api/products/:id error:', err);
    res.status(500).json({ error: 'Ошибка обновления товара' });
  }
});

module.exports = router;
