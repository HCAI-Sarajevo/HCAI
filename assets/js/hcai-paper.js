(() => {
  'use strict';

  const root = document.documentElement;
  const bs = root.lang === 'bs';
  const showDetails = bs ? 'Prikaži detalje' : 'Show details';
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.innerHTML = '<svg class="theme-contrast-icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" stroke="none"/></svg>';
  }


  // Theme follows the visitor's local time: light 06:00–18:00, dark 18:00–06:00.
  // A manual choice with the toggle is respected until the next automatic switch.
  const DAY_STARTS = 6;
  const NIGHT_STARTS = 18;
  const MANUAL_KEY = 'hcai-local-v3';

  const autoTheme = () => {
    const hour = new Date().getHours();
    return hour >= DAY_STARTS && hour < NIGHT_STARTS ? 'light' : 'dark';
  };

  const readManual = () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(MANUAL_KEY) || 'null');
      return saved && (saved.theme === 'light' || saved.theme === 'dark') ? saved : null;
    } catch {
      return null;
    }
  };

  const resolveTheme = () => {
    const auto = autoTheme();
    const manual = readManual();
    return manual && manual.until>Date.now() && manual.period === auto ? manual.theme : auto;
  };

  function setTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    toggle?.setAttribute('aria-label', dark ? (bs ? 'Prebaci na svijetlu temu' : 'Switch to light theme')
      : (bs ? 'Prebaci na tamnu temu' : 'Switch to dark theme'));
    toggle?.setAttribute('aria-pressed', String(dark));
  }

  setTheme(resolveTheme());

  toggle?.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    try {
      sessionStorage.setItem(MANUAL_KEY, JSON.stringify({ theme, period: autoTheme(), until: new Date().setHours(new Date().getHours()<6?6:new Date().getHours()<18?18:30,0,0,0) }));
    } catch {}
  });

  // Switch automatically while the page stays open (06:00 and 18:00).
  const refreshTheme = () => {
    const next = resolveTheme();
    if (root.dataset.theme !== next) setTheme(next);
  };
  setInterval(refreshTheme, 1000); window.addEventListener('pageshow',refreshTheme);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshTheme();
  });

  document.querySelectorAll('.paper-nav a, .mobile-menu a').forEach((a) => {
    const path = new URL(a.href, location.href).pathname;
    const current = location.pathname;
    if (
      path === current ||
      (path.endsWith('/people.html') && (current.includes('/team-members/') || current.endsWith('/team.html')))
    ) {
      a.setAttribute('aria-current', 'page');
    }
  });

  // Remove baked-in white logo canvases without changing photographs or documents.
  const svgNS = 'http://www.w3.org/2000/svg';
  const logoFilters = document.createElementNS(svgNS, 'svg');
  logoFilters.setAttribute('class', 'theme-logo-filters');
  logoFilters.setAttribute('aria-hidden', 'true');
  logoFilters.setAttribute('width', '0');
  logoFilters.setAttribute('height', '0');
  logoFilters.innerHTML = '<defs><filter id="logo-white-canvas" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 -1 -1 0 3" result="logo-mask"/><feComposite in="SourceGraphic" in2="logo-mask" operator="in"/></filter></defs>';
  document.body.prepend(logoFilters);
  document.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src') || '';
    if (/\/partners\/(infineon|energoinvest|eticc|fluffle|resolve_ai)\./i.test(src) || /\/projects\/RAISE\./i.test(src)) {
      img.classList.add('theme-canvas-logo');
    }
    if (/\/(brands|partners)\//i.test(src) || /\/projects\/(RAISE|TRUSTFAB)\./i.test(src)) {
      img.classList.add('theme-brand-image');
    }
  });

  // Mobile catalogue previews can expand without leaving the page.
  document.querySelectorAll('.dataset-copy > p').forEach((copy, index) => {
    copy.classList.add('mobile-expandable-copy');
    copy.id ||= `dataset-description-${index + 1}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mobile-copy-toggle';
    button.textContent = showDetails;
    button.setAttribute('aria-controls', copy.id);
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(expanded));
      copy.dataset.expanded = String(expanded);
      button.textContent = expanded ? (bs ? 'Prikaži manje' : 'Show less') : showDetails;
    });
    copy.after(button);
  });

  // Apply repeatable reveal to visible content blocks on every page.
  // Avoid simultaneously hiding parent sections and their nested cards.
  const selectors = [
    '.paper-header .header-brand-group', '.paper-header .lab-label', '.paper-header .paper-nav', '.paper-header .header-actions',
    'main h1', 'main h2', 'main h3', 'main h4', 'main p', 'main ul', 'main ol', 'main figure', 'main form', 'main .archive-filters', 'main .announcement-filter', 'main .search-wrapper',
    'main img', 'main figcaption', 'main .paper-buttons', 'main .profile-socials', 'main .contact-info',
    '.project-panel', '.open-now-card', '.contact-card', '.logo-card',
    '.page-intro > *', '.about-intro > *', '.section-heading',
    '.horizontal-team-strip', '.announcement-toolbar', '.dataset-row',
    '.partner-logo-link', '.page-heading > *', '.about-content > p',
    '.publication-item', '.publication-card', '.year-heading', '.post-title',
    '.about-partners-grid > a', '.announcement-sidebar',
    '.announcement-group > h2', '.announcement-empty',
    '.research-materials', '.academic-title > *', '.academic-intro',
    '.archive-header > div', '.archive-card', '.archive-pagination',
    '.overview-card', '.presentation-toolbar', '.publication-list > li',
    '.profile-biography > h2', '.profile-biography > p',
    '.profile-publications-block > h3', '.dialog-copy > *',
    '.paper-hero-copy', '.research-scene', '.hero-strip',
    '.paper-section-title', '.academic-notice', '.focus-card',
    '.project-spotlight > div', '.research-updates article',
    '.people-callout > div', '.people-callout > img',
    '.team-hero > *', '.people-section-title', '.people-grid > .person-card',
    '.people-tabs', '.people-disclosure', '.editorial-page > h1',
    '.editorial-page > .intro', '.editorial-page > .page-kicker',
    '.resource-card', '.news-item-card', '.academic-card',
    '.research-card', '.announcement-full', '.profile-layout > *',
    '.page-band .paper-wrap > *', '.inner-main .card',
    '.inner-main .academic-section-heading', '.inner-main .lead',
    '.inner-main .row > div', '.contact-heading-compact', '.contact-elegant',
    '.qr-column', '.paper-footer > .paper-wrap:first-child > div',
    '.academic-section-heading', '.academic-projects > article',
    '.areas-list > div', '.material-links > a',
    '.project-archive > summary', '.academic-section > .project-archive',
    '.inner-main .academic-title > *', '.inner-main .academic-intro',
    '.inner-main .academic-card-body > *', '.footer-institution-logos'
  ];
  const autoTargets = document.querySelectorAll(selectors.join(','));
  autoTargets.forEach((el) => {
    if (!el.closest('details:not([open])')) el.classList.add('reveal-scroll');
  });
  // Treat complete cards and the materials panel as one visual unit.
  document.querySelectorAll('.research-materials, .horizontal-team-strip, .archive-card, .about-partner-card, .partner-logo-link, .announcement-sidebar, .announcement-board [data-status], .academic-card, .person-card, .focus-card, .overview-card, .resource-card, .research-card, .news-item-card, .dataset-row, .inner-main .card, .project-panel, .open-now-card, .contact-card, .logo-card, .scene-message, .profile-sidebar, .qr-column').forEach((block) => {
    block.querySelectorAll('.reveal-scroll').forEach(child => child.classList.remove('reveal-scroll', 'is-visible'));
    block.classList.add('reveal-scroll');
  });
  const items = Array.from(document.querySelectorAll('.reveal-scroll'));
  // A parent animation should not hide a child animation (which might still be outside the viewport).
  items.forEach((el) => {
    if (el.querySelector('.reveal-scroll')) {
      el.classList.remove('reveal-scroll', 'is-visible');
      el.style.removeProperty('--reveal-delay');
    }
  });
  const finalItems = Array.from(document.querySelectorAll('.reveal-scroll'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    finalItems.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({target, isIntersecting}) => {
        // Re-trigger every time the item leaves and re-enters the viewport.
        target.classList.toggle('is-visible', isIntersecting);
      });
    }, {threshold: 0.07, rootMargin: '0px 0px -2% 0px'});
    finalItems.forEach((el, index) => {
      const delay = el.dataset.revealDelay || ((index % 3) * 0.04).toFixed(2);
      el.style.setProperty('--reveal-delay', `${delay}s`);
      observer.observe(el);
    });
    // Dynamically expanded People sections animate as they appear.
    document.querySelectorAll('.people-disclosure').forEach((details) => {
      details.addEventListener('toggle', () => {
        if (details.open) {
          details.querySelectorAll('.person-card').forEach((card) => {
            card.classList.add('reveal-scroll');
            observer.observe(card);
          });
        }
      });
    });
  }

  document.querySelectorAll('.people-disclosure').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        document.querySelectorAll('.people-disclosure').forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });
})();
