/* ============================================================
   АРХКОМПЛЕКТ — Catalog Module
   Render products · Filter tabs · Product modal
   ============================================================ */

const Catalog = (() => {

  /* ── Render product grid from state ─────────────────────── */
  function render(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const fallback = 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=600&q=80';

    grid.innerHTML = products.map(p => /* html */`
      <div class="product-card ${p.large ? 'large' : ''}" data-cat="${p.cat}">
        <img
          src="${p.img}"
          alt="${p.name}"
          onerror="this.src='${fallback}'"
        >
        <div class="product-card-overlay">
          <div class="product-tag">${p.tag}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-size">${p.size}</div>
          <div class="product-price">${p.price}</div>
          <button class="product-btn" onclick="Modal.open()">Узнать цену</button>
        </div>
      </div>
    `).join('');

    // Rebind cursor hover effects after re-render
    if (typeof UI !== 'undefined') UI.bindCursorTargets();
  }

  /* ── Filter tabs ─────────────────────────────────────────── */
  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.product-card').forEach(card => {
          const show = filter === 'all' || card.dataset.cat === filter;
          card.style.display = show ? 'block' : 'none';
        });
      });
    });
  }

  /* ── Init ────────────────────────────────────────────────── */
  function init(products) {
    render(products);
    initTabs();
  }

  return { init, render };
})();


/* ============================================================
   Modal — shared between Catalog & Admin
   ============================================================ */
const Modal = (() => {
  const getOverlay = () => document.getElementById('modalOverlay');

  function open() {
    const overlay = getOverlay();
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    const overlay = getOverlay();
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function init() {
    const overlay = getOverlay();
    if (!overlay) return;
    overlay.addEventListener('click', e => {
      if (e.target === overlay) close();
    });
  }

  return { open, close, init };
})();


/* ============================================================
   Contact Form
   ============================================================ */
const ContactForm = (() => {
  function submitForm() {
    const name  = (document.getElementById('fname')  || {}).value?.trim();
    const phone = (document.getElementById('fphone') || {}).value?.trim();

    if (!name || !phone) {
      alert('Пожалуйста, заполните Имя и Телефон.');
      return;
    }

    const content = document.getElementById('formContent');
    const success = document.getElementById('formSuccess');
    if (content) content.style.display = 'none';
    if (success) success.classList.add('show');
  }

  // Expose globally for inline onclick
  window.submitForm = submitForm;

  return { submitForm };
})();
