/* ============================================================
   АРХКОМПЛЕКТ — Catalog Data
   js/data.js
   ============================================================ */

const DEFAULT_PRODUCTS = [
  {
    id:    1,
    cat:   'marble',
    large: true,
    tag:   'Мрамор',
    name:  'Коллекция Bianco Carrara',
    size:  '120×240 · 160×320 см',
    price: 'от 4 200 ₽/м²',
    img:   'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=900&q=80',
  },
  {
    id:    2,
    cat:   'concrete',
    large: false,
    tag:   'Бетон',
    name:  'Серия Urban Loft',
    size:  '60×120 · 80×160 см',
    price: 'от 2 800 ₽/м²',
    img:   'https://images.unsplash.com/photo-1594489428504-5b5e6ca4f9a0?w=600&q=80',
  },
  {
    id:    3,
    cat:   'stone',
    large: false,
    tag:   'Камень',
    name:  'Натуральный сланец',
    size:  '60×60 · 60×120 см',
    price: 'от 3 500 ₽/м²',
    img:   'https://images.unsplash.com/photo-1580237541049-2d715a09486e?w=600&q=80',
  },
  {
    id:    4,
    cat:   'marble',
    large: false,
    tag:   'Мрамор',
    name:  'Nero Marquina',
    size:  '80×160 · 120×240 см',
    price: 'от 5 100 ₽/м²',
    img:   'https://images.unsplash.com/photo-1615873968403-89e068629265?w=600&q=80',
  },
  {
    id:    5,
    cat:   'concrete',
    large: false,
    tag:   'Бетон',
    name:  'Industrial Grey',
    size:  '60×120 · 120×120 см',
    price: 'от 2 400 ₽/м²',
    img:   'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=600&q=80',
  },
  {
    id:    6,
    cat:   'stone',
    large: false,
    tag:   'Камень',
    name:  'Травертин Navona',
    size:  '60×120 · 80×160 см',
    price: 'от 3 900 ₽/м²',
    img:   'https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=600&q=80',
  },
];

/* ── Storage helpers ──────────────────────────────────────── */
const Storage = {
  KEY_PRODUCTS: 'ark_products',
  KEY_CONTACTS: 'ark_contacts',
  KEY_STATS:    'ark_stats',
  KEY_ADMIN:    'ark_admin',     // sessionStorage

  getProducts() {
    try {
      const raw = localStorage.getItem(this.KEY_PRODUCTS);
      return raw ? JSON.parse(raw) : structuredClone(DEFAULT_PRODUCTS);
    } catch {
      return structuredClone(DEFAULT_PRODUCTS);
    }
  },
  saveProducts(data) {
    localStorage.setItem(this.KEY_PRODUCTS, JSON.stringify(data));
  },

  getContacts() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY_CONTACTS) || '{}');
    } catch { return {}; }
  },
  saveContacts(data) {
    localStorage.setItem(this.KEY_CONTACTS, JSON.stringify(data));
  },

  getStats() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY_STATS) || '{}');
    } catch { return {}; }
  },
  saveStats(data) {
    localStorage.setItem(this.KEY_STATS, JSON.stringify(data));
  },

  isAdminLoggedIn() {
    return sessionStorage.getItem(this.KEY_ADMIN) === '1';
  },
  setAdminLoggedIn(val) {
    if (val) sessionStorage.setItem(this.KEY_ADMIN, '1');
    else sessionStorage.removeItem(this.KEY_ADMIN);
  },
};
