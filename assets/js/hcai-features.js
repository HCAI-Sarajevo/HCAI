(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bs = document.documentElement.lang === 'bs';

  /* ---------- Publications: year select + search ---------- */
  const pubs = $('[data-hf-pubs]');
  if (pubs) {
    const [q,year,type,author,sort] = ['q','year','type','author','sort'].map(k=>$('#hf-pub-'+k,pubs));
    const host=$('.hf-year-groups',pubs);
    const rows=$$('.hf-pub-list li',host);
    const lang=bs?'bs':'en';
    const cmp=new Intl.Collator(lang,{sensitivity:'base',numeric:true}).compare;
    const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
    const names=row=>row.dataset.names.split('|').filter(Boolean);
    const authors=[...new Set([...rows.flatMap(names),'Lejan Kozlić'])].sort(cmp);
    authors.forEach(name=>author.add(new Option(name,name)));
    const kind=row=>$('.pub-kind',row).textContent;
    const text=new Map(rows.map(r=>[r,fold([r.dataset.text,r.dataset.names,r.dataset.title,kind(r),r.dataset.year].join(' '))]));
    const panel=$('.catalog-tools',pubs), actions=$('.catalog-actions',pubs);
    const bar=document.createElement('div'), active=document.createElement('div');
    bar.className='catalog-bar';active.className='catalog-active';
    const toggle=document.createElement('button');
    toggle.type='button';toggle.className='catalog-toggle';
    panel.id='publication-options';toggle.setAttribute('aria-controls',panel.id);
    panel.before(bar);bar.append(q.closest('label'),toggle,actions.querySelector('a[download]'));
    panel.after(active);
    const controls=[author,year,type,sort];
    const selected=()=>controls.filter(c=>c.selectedIndex>0);
    function refresh(){
      const list=selected();
      toggle.textContent=(bs?'Filteri':'Filters')+(list.length?' · '+list.length:'');
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      active.replaceChildren();
      const chips=q.value.trim()?[q,...list]:list;
      for(const c of chips){
        const b=document.createElement('button');b.type='button';
        const label=c===q?q.value:c.selectedOptions[0].textContent;
        b.textContent=label+' ×';b.setAttribute('aria-label',(bs?'Ukloni ':'Remove ')+label);
        b.onclick=()=>{if(c===q)c.value='';else c.selectedIndex=0;render();toggle.focus()};
        active.append(b);
      }
      $('#pub-clear',pubs).hidden=!chips.length;
    }
    panel.hidden=true;
    toggle.onclick=()=>{panel.hidden=!panel.hidden;refresh()};
    panel.onkeydown=e=>{if(e.key==='Escape'){panel.hidden=true;refresh();toggle.focus()}};

    function render(){
      refresh();
      const tokens=fold(q.value).trim().split(/\s+/);
      const mode=sort.value;
      const group=r=>mode==='kind'?kind(r):mode==='name'?(names(r)[0]||'—'):mode==='title'?(bs?'Naslov':'Title'):r.dataset.year;
      const ordered=[...rows].sort((a,b)=>(mode==='new'?-1:1)*cmp(group(a),group(b))||cmp(a.dataset.title,b.dataset.title));
      const groups=new Map();
      let total=0;
      for(const row of ordered){
        const d=row.dataset;
        const show=(year.value==='all'||year.value===d.year)&&(author.value==='all'||names(row).includes(author.value))&&(type.value==='all'||type.value===d.kind)&&tokens.every(t=>text.get(row).includes(t));
        row.hidden=!show;
        const label=group(row);
        if(!groups.has(label)){
          const section=document.createElement('section');
          section.className='hf-year';
          section.innerHTML='<h2><span></span><small></small></h2><ol class="hf-pub-list"></ol>';
          $('h2 span',section).textContent=label;
          groups.set(label,{section,list:$('ol',section),n:0});
        }
        const g=groups.get(label);
        g.list.append(row);
        if(show){g.n++;total++}
      }
      host.replaceChildren();
      for(const {section,n} of groups.values()){
        section.hidden=!n;
        $('small',section).textContent=n;
        host.append(section);
      }
      $('.hf-count',pubs).textContent=(bs?'Prikazano publikacija':'Publications')+' · '+total+' / '+rows.length;
      $('.hf-empty',pubs).hidden=!!total;
    }
    $('#pub-clear',pubs).onclick=()=>{
      q.value='';year.value=type.value=author.value='all';sort.value='new';render();
    };
    q.oninput=render;
    for(const control of [year,type,author,sort])control.onchange=render;
    const requested=new URLSearchParams(location.search).get('author');
    if(authors.includes(requested))author.value=requested;
    render();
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

document.querySelectorAll('[data-slides]').forEach(g=>{
 const slides=g.firstElementChild.children;
 let i=0;
 g.querySelectorAll('button').forEach((btn,n)=>btn.onclick=()=>{
  slides[i].hidden=true;
  i=(i+(n?1:-1)+slides.length)%slides.length;
  slides[i].hidden=false;
  g.querySelector('small').textContent=(i+1)+' / '+slides.length;
 });
});
