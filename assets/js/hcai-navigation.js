(() => {
  'use strict';

  const bosnian = document.documentElement.lang === 'bs';
  const language = document.querySelector('.language-switch');
  const languageTarget = new URL(language.href);
  const header = document.querySelector('.paper-header');
  const mobile = document.querySelector('#mobile-menu');
  const mobileButton = document.querySelector('.mobile-menu-button');
  const panels = [...document.querySelectorAll('[data-research-panel]')];
  const navigation = [...document.querySelectorAll('.paper-nav a, .mobile-menu a')];
  const here = location.pathname.replace(/\/$/, '/index.html');
  const researchRoutes = new Set(panels.map(panel => panel.dataset.researchPanel));
  let activePanel;

  const desktopHover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  for (const group of header.querySelectorAll('.paper-nav .nav-group')) {
    const trigger = group.querySelector('summary');
    const landing = group.querySelector('a[href$="news.html#news"],a[href$="research.html"]');
    if (landing) trigger.addEventListener('click',event=>{
      if (desktopHover.matches && event.pointerType==='mouse') {
        event.preventDefault();
        group.open=false;
        location.href=landing.href.split('#')[0];
      }
    });
    group.addEventListener('pointerenter', event => {
      if (desktopHover.matches && event.pointerType === 'mouse') group.open = true;
    });
    group.addEventListener('pointerleave', event => {
      if (desktopHover.matches && event.pointerType === 'mouse' && !group.contains(document.activeElement)) {
        group.open = false;
      }
    });
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget) && !group.matches(':hover')) group.open = false;
    });
    trigger.addEventListener('pointerdown', event => {
      if (desktopHover.matches && event.pointerType === 'mouse') event.preventDefault();
    });
    trigger.addEventListener('click', event => {
      if (desktopHover.matches && event.pointerType === 'mouse') event.preventDefault();
    });
  }

  function readResearchLocation(url) {
    let hash;
    try {
      hash = decodeURIComponent(url.hash.slice(1));
    } catch {
      return { section: 'areas' };
    }
    const [section, anchor] = hash.split('/', 2);
    if (researchRoutes.has(section)) return { section, anchor };
    return { section: 'areas', anchor: hash };
  }

  function updateNavigation(focusContent = false) {
    languageTarget.search = location.search;
    languageTarget.hash = location.hash;
    language.href = languageTarget.href;
    let selection;
    if (panels.length) {
      selection = readResearchLocation(location);
      activePanel = panels.find(panel => panel.dataset.researchPanel === selection.section);
      for (const panel of panels) panel.hidden = panel !== activePanel;
    }
    for (const link of navigation) {
      const dest = new URL(link.href);
      const pageMatches = dest.pathname === here;
      const sectionMatches = !selection || readResearchLocation(dest).section === selection.section;
      const anchorMatches = selection || !dest.hash || dest.hash === location.hash;
      if (pageMatches && sectionMatches && anchorMatches) {
        link.setAttribute('aria-current', dest.hash ? 'location' : 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    if (!selection) return;
    const anchor = selection.anchor && document.getElementById(selection.anchor);
    document.querySelectorAll('.hf-pub-list .selected-work').forEach(row => row.classList.remove('selected-work'));
    if (anchor && activePanel.contains(anchor) && anchor.matches('.hf-pub-list li')) {
      document.querySelector('dialog.hf-dialog[open]')?.close();
      const pubs = anchor.closest('[data-hf-pubs]');
      const query = pubs.querySelector('#hf-pub-q');
      const year = pubs.querySelector('#hf-pub-year');
      if (anchor.hidden || anchor.closest('.hf-year').hidden) {
        pubs.querySelector('#pub-clear')?.click();
        query.value = '';
        year.value = 'all';
        query.dispatchEvent(new Event('input'));
      }
      anchor.classList.add('selected-work');
      anchor.focus({preventScroll:true});
      anchor.scrollIntoView({block:'center', behavior:'instant'});
      return;
    }
    const target = anchor && activePanel.contains(anchor) ? anchor : activePanel.querySelector('h1');
    if (target && (focusContent || location.hash)) {
      target.scrollIntoView({ block: 'start' });
      if (focusContent) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }
  }

  updateNavigation();
  window.addEventListener('hashchange', () => updateNavigation());
  window.addEventListener('popstate', () => updateNavigation());

  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (header.contains(link)) {
      header.querySelectorAll('details[open]').forEach(group => { group.open = false; });
      if (!mobile.hidden) mobileButton.click();
    }
    const destination = new URL(link.href);
    const sectionLink = link.closest('.nav-dropdown, .footer-quick-links');
    const panelLink = destination.hash && researchRoutes.has(readResearchLocation(destination).section);
    if (activePanel && destination.origin === location.origin && destination.pathname === here && (sectionLink || panelLink)) {
      event.preventDefault();
      if (destination.href !== location.href) history.pushState(null, '', destination.href);
      updateNavigation(true);
    }
  });

  if (bosnian) {
    const localizeMobileLabel = () => mobileButton.setAttribute('aria-label', mobile.hidden ? 'Otvori navigaciju' : 'Zatvori navigaciju');
    new MutationObserver(localizeMobileLabel).observe(mobile, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
