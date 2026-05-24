// ============================================================
//  АРХКОМПЛЕКТ — Upload Route (server/routes/upload.js)
//  POST /api/upload     — загрузить фото товара (админ)
//  DELETE /api/upload   — удалить фото (админ)
// ============================================================

const express        = require('express');
const router         = express.Router();
const multer         = require('multer');
const path           = require('path');
const fs             = require('fs');
const authMiddleware = require('../middleware/auth');

// ── Папка для загрузок ───────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '../../assets/img');

// Создать папку если не существует
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ── Настройка Multer ─────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Уникальное имя: timestamp + оригинальное расширение
    const ext      = path.extname(file.originalname).toLowerCase();
    const filename = `product_${Date.now()}${ext}`;
    cb(null, filename);
  },
});

// ── Фильтр — только изображения ─────────────────────────────
const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  const ext     = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Только изображения: JPG, PNG, WEBP, GIF'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // максимум 10MB
});

// ── POST /api/upload (защищено) ──────────────────────────────
router.post('/', authMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const imageUrl = `/assets/img/${req.file.filename}`;

    res.json({
      success:  true,
      url:      imageUrl,
      filename: req.file.filename,
      size:     req.file.size,
    });

  } catch (err) {
    console.error('POST /api/upload error:', err);
    res.status(500).json({ error: 'Ошибка загрузки файла' });
  }
});

// ── DELETE /api/upload (защищено) ────────────────────────────
router.delete('/', authMiddleware, (req, res) => {
  try {
    const { filename } = req.body;

    if (!filename) {
      return res.status(400).json({ error: 'Имя файла не указано' });
    }

    // Защита от path traversal атак
    const safeName = path.basename(filename);
    const filePath = path.join(UPLOAD_DIR, safeName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Файл не найден' });
    }

    fs.unlinkSync(filePath);
    res.json({ success: true, message: `Файл ${safeName} удалён` });

  } catch (err) {
    console.error('DELETE /api/upload error:', err);
    res.status(500).json({ error: 'Ошибка удаления файла' });
  }
});

// ── Обработка ошибок Multer ──────────────────────────────────
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Файл слишком большой. Максимум 10MB' });
    }
  }
  res.status(400).json({ error: err.message });
});

module.exports = router;
