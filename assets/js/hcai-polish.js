(() => {
  'use strict';
  const root = document.documentElement;
  const bs = root.lang === 'bs';

  // Scroll progress bar
  const bar = document.createElement('div');
  bar.className = 'hc-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span></span>';
  document.body.prepend(bar);
  const fill = bar.firstChild;

  // Back to top button
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'hc-top';
  top.setAttribute('aria-label', bs ? 'Nazad na vrh' : 'Back to top');
  top.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.append(top);

  const header = document.querySelector('.paper-header');
  let ticking = false;
  const update = () => {
    const y = window.scrollY || root.scrollTop;
    const max = root.scrollHeight - window.innerHeight;
    fill.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', y > 12);
    top.classList.toggle('is-visible', y > 600);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // Close open desktop dropdowns when clicking elsewhere / pressing Escape
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.paper-nav .nav-group[open]').forEach((d) => {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.paper-nav .nav-group[open]').forEach((d) => d.removeAttribute('open'));
  });

  // Mobile menu: lock page scroll while open, close when widening the window
  const menuBtn = document.querySelector('.mobile-menu-button');
  if (menuBtn) {
    const sync = () => document.body.classList.toggle('hc-menu-open', menuBtn.getAttribute('aria-expanded') === 'true');
    new MutationObserver(sync).observe(menuBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100 && menuBtn.getAttribute('aria-expanded') === 'true') menuBtn.click();
    });
    sync();
  }
})();
