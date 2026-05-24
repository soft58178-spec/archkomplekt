/* ============================================================
   АРХКОМПЛЕКТ — UI Module
   Cursor · Loader · Navbar · Mobile menu · Scroll · Phone mask
   ============================================================ */

const UI = (() => {

  /* ── Custom Cursor ──────────────────────────────────────── */
  function initCursor() {
    const dot  = document.getElementById('cursor');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    document.addEventListener('mousemove', e => {
      dot.style.left = e.clientX + 'px';
      dot.style.top  = e.clientY + 'px';
      setTimeout(() => {
        ring.style.left = e.clientX + 'px';
        ring.style.top  = e.clientY + 'px';
      }, 60);
    });

    bindCursorTargets();
  }

  function bindCursorTargets() {
    const dot  = document.getElementById('cursor');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    document.querySelectorAll(
      'a, button, .product-card, .gallery-item, .admin-product-header'
    ).forEach(el => {
      el.addEventListener('mouseenter', () => {
        dot.style.transform  = 'translate(-50%,-50%) scale(2.5)';
        ring.style.transform = 'translate(-50%,-50%) scale(1.5)';
        ring.style.opacity   = '0.3';
      });
      el.addEventListener('mouseleave', () => {
        dot.style.transform  = 'translate(-50%,-50%) scale(1)';
        ring.style.transform = 'translate(-50%,-50%) scale(1)';
        ring.style.opacity   = '0.6';
      });
    });
  }

  /* ── Page Loader ────────────────────────────────────────── */
  function initLoader() {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) loader.classList.add('hidden');
      }, 2000);
    });
  }

  /* ── Navbar Scroll ──────────────────────────────────────── */
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  /* ── Mobile Menu ────────────────────────────────────────── */
  function initMobileMenu() {
    const burger     = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeBtn   = document.getElementById('mobileClose');

    if (!burger || !mobileMenu) return;

    const open  = () => mobileMenu.classList.add('open');
    const close = () => mobileMenu.classList.remove('open');

    burger.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);

    document.querySelectorAll('.mm-link').forEach(link =>
      link.addEventListener('click', close)
    );
  }

  /* ── Smooth Scroll ──────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ── Phone Mask ─────────────────────────────────────────── */
  function initPhoneMask() {
    document.querySelectorAll('input[type="tel"]').forEach(input => {
      input.addEventListener('input', function () {
        let v = this.value.replace(/\D/g, '');
        if (v.startsWith('8')) v = '7' + v.slice(1);
        if (v.startsWith('7')) {
          this.value = '+7 (' + v.slice(1,4) + ') '
                     + v.slice(4,7) + '-'
                     + v.slice(7,9) + '-'
                     + v.slice(9,11);
        }
      });
    });
  }

  /* ── Scroll-reveal Animation ────────────────────────────── */
  function initReveal() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  /* ── Steps Reveal ───────────────────────────────────────── */
  function initSteps() {
    const stepsObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const allSteps = document.querySelectorAll('.step');
          allSteps.forEach((s, i) => {
            setTimeout(() => s.classList.add('visible'), i * 120);
          });
          stepsObs.disconnect();
        }
      });
    }, { threshold: 0.1 });

    const firstStep = document.querySelector('.step');
    if (firstStep) stepsObs.observe(firstStep);
  }

  /* ── Count-Up Animation ─────────────────────────────────── */
  function animateCount(el, target) {
    let current = 0;
    const step  = target / 60;
    const isPercent = el.dataset.count === '98';
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target + (isPercent ? '%' : '+');
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current);
      }
    }, 25);
  }

  function initCounters() {
    const statObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target, parseInt(e.target.dataset.count));
          statObs.unobserve(e.target);
        }
      });
    });
    document.querySelectorAll('.stat-num[data-count]').forEach(n =>
      statObs.observe(n)
    );
  }

  /* ── Init All ───────────────────────────────────────────── */
  function init() {
    initLoader();
    initCursor();
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initPhoneMask();
    initReveal();
    initSteps();
    initCounters();
  }

  return { init, bindCursorTargets };
})();
