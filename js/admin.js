/* ============================================================
   АРХКОМПЛЕКТ — Admin Panel Module
   Auth · Product editor · Contacts · Stats · Colors · Toast
   ============================================================ */

const Admin = (() => {

  /* ── Credentials (change before deploying) ──────────────── */
  const CREDENTIALS = { user: 'admin', pass: 'arch2024' };

  /* ── State ──────────────────────────────────────────────── */
  let products = [];

  /* ── Toast ──────────────────────────────────────────────── */
  function toast(msg) {
    const el = document.getElementById('adminToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3000);
  }

  /* ════════════════════════════════════════════════════════
     AUTH
  ════════════════════════════════════════════════════════ */
  function initToggleButton() {
    const btn = document.getElementById('adminToggleBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (Storage.isAdminLoggedIn()) openPanel();
      else openLogin();
    });
  }

  function openLogin() {
    const overlay = document.getElementById('adminLoginOverlay');
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const u = document.getElementById('adminUser');
      if (u) u.focus();
    }, 100);
  }

  function closeLogin() {
    const overlay = document.getElementById('adminLoginOverlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    const u = document.getElementById('adminUser');
    const p = document.getElementById('adminPass');
    const e = document.getElementById('adminLoginError');
    if (u) u.value = '';
    if (p) p.value = '';
    if (e) e.classList.remove('show');
  }

  function login() {
    const u = document.getElementById('adminUser')?.value;
    const p = document.getElementById('adminPass')?.value;
    const err = document.getElementById('adminLoginError');

    if (u === CREDENTIALS.user && p === CREDENTIALS.pass) {
      Storage.setAdminLoggedIn(true);
      closeLogin();
      openPanel();
    } else {
      if (err) err.classList.add('show');
      const passEl = document.getElementById('adminPass');
      if (passEl) passEl.value = '';
    }
  }

  function logout() {
    Storage.setAdminLoggedIn(false);
    closePanel();
    toast('✦ Вы вышли из панели управления');
  }

  function initLoginListeners() {
    const loginBtn = document.getElementById('adminLoginBtn');
    const cancelBtn = document.getElementById('adminLoginCancel');
    const userInput = document.getElementById('adminUser');
    const passInput = document.getElementById('adminPass');

    if (loginBtn)  loginBtn.addEventListener('click', login);
    if (cancelBtn) cancelBtn.addEventListener('click', closeLogin);
    if (passInput) passInput.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
    if (userInput) userInput.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('adminPass')?.focus(); });
  }

  /* ════════════════════════════════════════════════════════
     PANEL OPEN / CLOSE
  ════════════════════════════════════════════════════════ */
  function openPanel() {
    products = Storage.getProducts();
    renderProductList();
    loadContactsForm();
    loadStatsForm();

    document.getElementById('adminPanel')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closePanel() {
    document.getElementById('adminPanel')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initPanelListeners() {
    document.getElementById('adminCloseBtn')?.addEventListener('click', closePanel);
  }

  /* ════════════════════════════════════════════════════════
     PRODUCT LIST
  ════════════════════════════════════════════════════════ */
  function renderProductList() {
    const list = document.getElementById('adminProductsList');
    if (!list) return;

    const fallback = 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=100&q=60';

    list.innerHTML = products.map(p => /* html */`
      <div class="admin-product-item" id="admin-item-${p.id}">
        <div class="admin-product-header" onclick="Admin._toggleItem(${p.id})">
          <img
            class="admin-product-thumb"
            src="${p.img}"
            alt="${p.name}"
            onerror="this.src='${fallback}'"
          >
          <div class="admin-product-info">
            <div class="admin-product-name">${p.name}</div>
            <div class="admin-product-meta">${p.tag} · ${p.price}</div>
          </div>
          <button class="admin-expand-btn" id="expand-btn-${p.id}">+</button>
        </div>

        <div class="admin-product-edit" id="admin-edit-${p.id}">
          <!-- Name -->
          <div class="admin-field">
            <label>Название коллекции</label>
            <input type="text" id="pname-${p.id}" value="${p.name}">
          </div>

          <!-- Category + Tag row -->
          <div class="admin-field-row">
            <div class="admin-field">
              <label>Категория</label>
              <select id="pcat-${p.id}">
                <option value="marble"   ${p.cat==='marble'  ?'selected':''}>Мрамор</option>
                <option value="concrete" ${p.cat==='concrete'?'selected':''}>Бетон</option>
                <option value="stone"    ${p.cat==='stone'   ?'selected':''}>Камень</option>
              </select>
            </div>
            <div class="admin-field">
              <label>Метка (тег)</label>
              <input type="text" id="ptag-${p.id}" value="${p.tag}">
            </div>
          </div>

          <!-- Size + Price row -->
          <div class="admin-field-row">
            <div class="admin-field">
              <label>Размеры</label>
              <input type="text" id="psize-${p.id}" value="${p.size}">
            </div>
            <div class="admin-field">
              <label>Цена</label>
              <input type="text" id="pprice-${p.id}" value="${p.price}" placeholder="от 2 800 ₽/м²">
            </div>
          </div>

          <!-- Image upload -->
          <div class="admin-field">
            <label>Фотография товара</label>
            <div class="admin-img-upload" onclick="document.getElementById('pfile-${p.id}').click()">
              <input
                type="file"
                id="pfile-${p.id}"
                accept="image/*"
                onchange="Admin._handleImgUpload(${p.id}, this)"
              >
              <img
                class="admin-img-preview show"
                id="ppreview-${p.id}"
                src="${p.img}"
                alt="preview"
                onerror="this.src='${fallback}'"
              >
            </div>
            <div class="admin-img-url-input">
              <label>или вставьте URL фото</label>
              <input
                type="text"
                id="pimgurl-${p.id}"
                value="${p.img}"
                placeholder="https://..."
                oninput="Admin._previewByUrl(${p.id}, this.value)"
              >
            </div>
          </div>

          <!-- Wide card -->
          <div class="admin-field">
            <label>Широкая карточка (2 колонки)</label>
            <select id="plarge-${p.id}">
              <option value="0" ${!p.large?'selected':''}>Нет</option>
              <option value="1" ${ p.large?'selected':''}>Да</option>
            </select>
          </div>

          <button class="admin-save-btn" onclick="Admin._saveProduct(${p.id}, this)">
            ✓ Сохранить карточку
          </button>
        </div>
      </div>
    `).join('');
  }

  /* ── Toggle expand ──────────────────────────────────────── */
  function _toggleItem(id) {
    const edit = document.getElementById('admin-edit-' + id);
    const btn  = document.getElementById('expand-btn-' + id);
    const isOpen = edit?.classList.contains('open');

    // Close all
    document.querySelectorAll('.admin-product-edit').forEach(e => e.classList.remove('open'));
    document.querySelectorAll('.admin-expand-btn').forEach(b => b.textContent = '+');

    if (!isOpen && edit) {
      edit.classList.add('open');
      if (btn) btn.textContent = '−';
    }
  }

  /* ── Image handlers ─────────────────────────────────────── */
  function _handleImgUpload(id, input) {
    if (!input.files?.[0]) return;
    const reader = new FileReader();
    reader.onload = e => {
      const preview  = document.getElementById('ppreview-'  + id);
      const urlInput = document.getElementById('pimgurl-' + id);
      if (preview)  { preview.src = e.target.result; preview.classList.add('show'); }
      if (urlInput) urlInput.value = e.target.result;
    };
    reader.readAsDataURL(input.files[0]);
  }

  function _previewByUrl(id, url) {
    const preview = document.getElementById('ppreview-' + id);
    if (preview && url) preview.src = url;
  }

  /* ── Save product ───────────────────────────────────────── */
  function _saveProduct(id, btn) {
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return;

    const imgUrl = document.getElementById('pimgurl-' + id)?.value?.trim() || products[idx].img;

    products[idx] = {
      ...products[idx],
      name:  document.getElementById('pname-'  + id)?.value.trim(),
      cat:   document.getElementById('pcat-'   + id)?.value,
      tag:   document.getElementById('ptag-'   + id)?.value.trim(),
      size:  document.getElementById('psize-'  + id)?.value.trim(),
      price: document.getElementById('pprice-' + id)?.value.trim(),
      img:   imgUrl,
      large: document.getElementById('plarge-' + id)?.value === '1',
    };

    Storage.saveProducts(products);

    // Re-render public catalog
    Catalog.render(products);

    // Refresh admin list thumbnail + meta
    const thumbEl = document.querySelector(`#admin-item-${id} .admin-product-thumb`);
    const nameEl  = document.querySelector(`#admin-item-${id} .admin-product-name`);
    const metaEl  = document.querySelector(`#admin-item-${id} .admin-product-meta`);
    if (thumbEl) thumbEl.src = imgUrl;
    if (nameEl)  nameEl.textContent = products[idx].name;
    if (metaEl)  metaEl.textContent = `${products[idx].tag} · ${products[idx].price}`;

    if (btn) {
      btn.textContent = '✓ Сохранено!';
      btn.classList.add('saved');
      setTimeout(() => { btn.textContent = '✓ Сохранить карточку'; btn.classList.remove('saved'); }, 2200);
    }
    toast(`✦ Карточка «${products[idx].name}» обновлена`);
  }

  /* ════════════════════════════════════════════════════════
     CONTACTS FORM
  ════════════════════════════════════════════════════════ */
  function loadContactsForm() {
    const saved = Storage.getContacts();
    if (saved.phone)   document.getElementById('sitePhone') && (document.getElementById('sitePhone').value   = saved.phone);
    if (saved.email)   document.getElementById('siteEmail') && (document.getElementById('siteEmail').value   = saved.email);
    if (saved.address) document.getElementById('siteAddress') && (document.getElementById('siteAddress').value = saved.address);
  }

  function saveContacts(btn) {
    const phone   = document.getElementById('sitePhone')?.value   || '';
    const email   = document.getElementById('siteEmail')?.value   || '';
    const address = document.getElementById('siteAddress')?.value || '';

    // Live update on page
    document.querySelectorAll('.contact-val a[href^="tel"]').forEach(a => {
      a.textContent = phone;
      a.href = 'tel:' + phone.replace(/\D/g, '');
    });
    document.querySelectorAll('.contact-val a[href^="mailto"]').forEach(a => {
      a.textContent = email;
      a.href = 'mailto:' + email;
    });

    Storage.saveContacts({ phone, email, address });

    if (btn) {
      btn.textContent = '✓ Сохранено!'; btn.classList.add('saved');
      setTimeout(() => { btn.textContent = 'Сохранить контакты'; btn.classList.remove('saved'); }, 2200);
    }
    toast('✦ Контакты обновлены на сайте');
  }

  /* ════════════════════════════════════════════════════════
     STATS FORM
  ════════════════════════════════════════════════════════ */
  function loadStatsForm() {
    const saved = Storage.getStats();
    if (saved.objs)  document.getElementById('statObjects') && (document.getElementById('statObjects').value   = saved.objs);
    if (saved.years) document.getElementById('statYears')   && (document.getElementById('statYears').value     = saved.years);
    if (saved.sat)   document.getElementById('statSatisfied') && (document.getElementById('statSatisfied').value = saved.sat);
  }

  function saveStats(btn) {
    const objs  = document.getElementById('statObjects')?.value    || '500';
    const years = document.getElementById('statYears')?.value      || '16';
    const sat   = document.getElementById('statSatisfied')?.value  || '98';

    // Live update counters
    const nums = document.querySelectorAll('.stat-num[data-count]');
    if (nums[0]) { nums[0].textContent = objs  + '+'; nums[0].dataset.count = objs; }
    if (nums[1]) { nums[1].textContent = years + '+'; nums[1].dataset.count = years; }
    if (nums[2]) { nums[2].textContent = sat   + '%'; nums[2].dataset.count = sat; }

    Storage.saveStats({ objs, years, sat });

    if (btn) {
      btn.textContent = '✓ Сохранено!'; btn.classList.add('saved');
      setTimeout(() => { btn.textContent = 'Сохранить статистику'; btn.classList.remove('saved'); }, 2200);
    }
    toast('✦ Статистика обновлена');
  }

  /* ════════════════════════════════════════════════════════
     COLOR EDITOR
  ════════════════════════════════════════════════════════ */
  function updateColor(varName, value) {
    document.documentElement.style.setProperty(varName, value);
  }

  function applyColors() {
    toast('✦ Цвета применены!');
  }

  /* ════════════════════════════════════════════════════════
     RESTORE SAVED DATA ON PAGE LOAD
  ════════════════════════════════════════════════════════ */
  function restoreOnLoad() {
    // Restore stats counters
    const savedStats = Storage.getStats();
    const nums = document.querySelectorAll('.stat-num[data-count]');
    if (savedStats.objs  && nums[0]) nums[0].dataset.count = savedStats.objs;
    if (savedStats.years && nums[1]) nums[1].dataset.count = savedStats.years;
    if (savedStats.sat   && nums[2]) nums[2].dataset.count = savedStats.sat;
  }

  /* ── Public API (exposed to inline onclick) ─────────────── */
  return {
    init() {
      initToggleButton();
      initLoginListeners();
      initPanelListeners();
      restoreOnLoad();

      // Expose closures needed by inline HTML handlers
      Admin._toggleItem     = _toggleItem;
      Admin._handleImgUpload = _handleImgUpload;
      Admin._previewByUrl   = _previewByUrl;
      Admin._saveProduct    = _saveProduct;
    },

    // Panel actions (called from HTML onclick)
    closePanel,
    logout,
    saveContacts,
    saveStats,
    updateColor,
    applyColors,
    toast,

    // Product internals (set in init)
    _toggleItem:      null,
    _handleImgUpload: null,
    _previewByUrl:    null,
    _saveProduct:     null,
  };
})();
