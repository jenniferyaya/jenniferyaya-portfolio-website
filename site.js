/* Jennifer Yaya Falanga — Portfolio Shared Interactions */
(() => {
  const root    = document.documentElement;
  const header  = document.getElementById('siteHeader');
  const about   = document.getElementById('aboutBody');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile  = window.matchMedia('(max-width: 720px)');

  const isHome = header && header.classList.contains('site-header--home');
  const SHRINK_AT = 24;
  const GROW_AT   = 4;
  let fadeEnd = 190;

  function measure() {
    const d = parseFloat(getComputedStyle(root).getPropertyValue('--about-fade-distance'));
    fadeEnd = Math.max(1, d || 190);
  }

  let ticking = false;
  function updateScroll() {
    ticking = false;
    const y = window.scrollY;

    if (header) {
      if (y > 8) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }

    if (!isHome || !header) return;

    if (mobile.matches) {
      header.classList.remove('is-condensed');
      if (about) {
        about.style.opacity = '';
        about.style.transform = '';
      }
      return;
    }

    if (y > SHRINK_AT) header.classList.add('is-condensed');
    else if (y <= GROW_AT) header.classList.remove('is-condensed');

    if (about) {
      if (reduced.matches) {
        about.style.opacity = '';
        about.style.transform = '';
        return;
      }
      const p = Math.min(Math.max(y / fadeEnd, 0), 1);
      const travel = parseFloat(getComputedStyle(root).getPropertyValue('--about-travel')) || 0;
      about.style.opacity   = (1 - p).toFixed(3);
      about.style.transform = `translate3d(0, ${(-travel * p).toFixed(1)}px, 0)`;
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScroll);
    }
  }

  measure();
  updateScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { measure(); updateScroll(); });
  window.addEventListener('load',   () => { measure(); updateScroll(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); updateScroll(); });

  /* ── Copy email with visible confirmation + aria-live ── */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const status = document.getElementById('copyStatus');
    let timer;
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email') || 'yayafalanga@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      }
      btn.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      if (status) status.textContent = 'Email address copied to clipboard.';
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2200);
    });
  });

  /* ── Pause / Play controls for animated GIFs (uOttawa) ── */
  document.querySelectorAll('[data-gif-player]').forEach((wrap) => {
    const img = wrap.querySelector('.gif-player__img');
    const canvas = wrap.querySelector('.gif-player__canvas');
    const btn = wrap.querySelector('.gif-player__btn');
    if (!img || !canvas || !btn) return;

    function captureFrame() {
      if (!img.naturalWidth || !img.naturalHeight) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.drawImage(img, 0, 0);
    }

    function setPaused(paused) {
      if (paused) captureFrame();
      wrap.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Play animation' : 'Pause animation';
    }

    if (img.complete) {
      captureFrame();
      if (reduced.matches) setPaused(true);
    } else {
      img.addEventListener('load', () => {
        captureFrame();
        if (reduced.matches) setPaused(true);
      });
    }

    btn.addEventListener('click', () => {
      const isPaused = wrap.classList.contains('is-paused');
      setPaused(!isPaused);
    });
  });
})();
