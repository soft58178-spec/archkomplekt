/* ============================================================
   АРХКОМПЛЕКТ — App Entry Point  (js/app.js)
   Loads after all other scripts.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* 1. UI init — cursor, loader, navbar, scroll, etc. */
  UI.init();

  /* 2. Load products from storage (or defaults) */
  const products = Storage.getProducts();

  /* 3. Render public catalog + filter tabs + modal */
  Catalog.init(products);
  Modal.init();

  /* 4. Admin panel — auth, editors, toast */
  Admin.init();

});