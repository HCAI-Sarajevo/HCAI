(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bs = document.documentElement.lang === 'bs';

  /* ---------- Publications: year select + search ---------- */
  const pubs = $('[data-hf-pubs]');
  if (pubs) {
    const groups = $$('.hf-year', pubs), q = $('#hf-pub-q', pubs), yr = $('#hf-pub-year', pubs),
      count = $('.hf-count', pubs), empty = $('.hf-empty', pubs);
    const apply = () => {
      const term = q.value.trim().toLowerCase(), year = yr.value;
      let total = 0;
      groups.forEach(g => {
        let n = 0;
        $$('li', g).forEach(li => { const ok = !term || li.dataset.text.includes(term); li.hidden = !ok; if (ok) n++; });
        const show = n > 0 && (year === 'all' || g.dataset.year === year);
        g.hidden = !show; if (show) total += n;
        $('small', g).textContent = n + ' ' + (bs ? 'radova' : 'works');
      });
      count.textContent = total + ' ' + (bs ? 'prikazano' : 'shown');
      empty.hidden = total > 0;
    };
    q.addEventListener('input', apply); yr.addEventListener('change', apply);
    apply();
  }

  /* ---------- Code: year select ---------- */
  const code = $('[data-hf-code]');
  if (code) {
    const sel = $('#hf-code-year', code), cards = $$('.hf-code-card', code), empty = $('.hf-empty', code);
    const apply = () => { let n = 0; cards.forEach(c => { const ok = sel.value === 'all' || c.dataset.year === sel.value; c.hidden = !ok; if (ok) n++; }); empty.hidden = n > 0; };
    sel.addEventListener('change', apply); apply();
  }

  /* ---------- Research areas: dialog with topic filter ---------- */
  const areas = $('.hf-areas');
  if (areas) {
    const open = slug => {
      const d = document.getElementById('area-' + slug);
      if (d && !d.open) { d.showModal(); document.body.classList.add('hf-lock'); }
    };
    areas.addEventListener('click', e => {
      const o = e.target.closest('[data-area]');
      if (o) { history.replaceState(null, '', '#area-' + o.dataset.area); open(o.dataset.area); return; }
      const c = e.target.closest('[data-close]');
      if (c) { c.closest('dialog').close(); return; }
      const t = e.target.closest('.hf-topic');
      if (t) {
        const dlg = t.closest('dialog'), topic = t.dataset.topic;
        $$('.hf-topic', dlg).forEach(x => x.classList.toggle('is-active', x === t));
        $$('.hf-worklist li', dlg).forEach(li => { li.hidden = topic !== 'all' && !li.dataset.topics.split(' ').includes(topic); });
      }
    });
    $$('dialog.hf-dialog', areas).forEach(d => {
      d.addEventListener('close', () => { document.body.classList.remove('hf-lock'); if (location.hash.startsWith('#area-')) history.replaceState(null, '', location.pathname + location.search + '#research-areas'); });
      d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
    });
    const fromHash = () => { const m = location.hash.match(/^#area-([\w-]+)/); if (m) { const d = document.getElementById('area-' + m[1]); if (d && !d.open) open(m[1]); } };
    fromHash(); window.addEventListener('hashchange', fromHash);
  }
})();

;(() => {
  const list = document.querySelector('[data-hf-pubs]');
  if (!list) return;
  const bs = document.documentElement.lang === 'bs';
  const dialog = document.createElement('dialog');
  dialog.className = 'citation-view';
  dialog.setAttribute('aria-labelledby', 'citation-heading');
  dialog.innerHTML = '<div class="citation-head"><strong id="citation-heading">BibTeX</strong><button type="button" class="citation-close"></button></div><pre tabindex="0"></pre><div class="citation-foot"><span role="status"></span><button type="button" class="citation-copy"></button></div>';
  document.body.append(dialog);
  const pre = dialog.querySelector('pre');
  const status = dialog.querySelector('[role=status]');
  const close = dialog.querySelector('.citation-close');
  const copy = dialog.querySelector('.citation-copy');
  close.textContent = bs ? 'Zatvori' : 'Close';
  copy.textContent = bs ? 'Kopiraj BibTeX' : 'Copy BibTeX';
  close.onclick = () => dialog.close();
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
  };
  list.addEventListener('click', e => {
    const b = e.target.closest('button[data-citation]');
    if (!b) return;
    pre.textContent = b.dataset.citation;
    status.textContent = '';
    dialog.showModal();
    pre.scrollTop = 0;
  });
  copy.onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(pre.textContent); ok = true; }
    catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { ok = document.execCommand('copy'); } catch {}
    }
    status.textContent = ok ? (bs ? 'Kopirano' : 'Copied') : (bs ? 'Kopirajte označeni tekst.' : 'Copy the selected text.');
  };
})();

;(()=>{
 const list=document.querySelector('main.datasets-page .dataset-list');
 if(!list)return;
 const bs=document.documentElement.lang==='bs', q=document.createElement('input'), status=document.createElement('div');
 q.type='search';
 q.placeholder=bs?'Pretraži skupove podataka':'Search datasets';
 q.setAttribute('aria-label',q.placeholder);
 q.style.cssText='width:100%;box-sizing:border-box;padding:12px 16px;border:1px solid currentColor;border-radius:12px;background:transparent;color:inherit;font:inherit;margin-bottom:16px';
 status.setAttribute('role','status');
 list.before(q,status);
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj').replace(/\s+/g,' ').trim();
 q.oninput=()=>{
 const words=norm(q.value).split(' ');
 let count=0;
 for(const row of list.querySelectorAll('.dataset-row')){
 const data=norm(row.textContent);
 if(words.every(w=>data.includes(w))){row.style.removeProperty('display');count++}
 else row.style.setProperty('display','none','important');
 }
 status.textContent=count?'':bs?'Nema rezultata.':'No results found.';
 };
})();
