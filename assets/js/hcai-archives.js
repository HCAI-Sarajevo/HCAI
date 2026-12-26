(() => {
  'use strict';
  const root=document.querySelector('[data-archive]');
  if(!root)return;
  const kind=root.dataset.archive, entries=[...root.querySelectorAll('[data-entry]')];
  const filter=root.querySelector('#archive-filter');
  const continuous=kind==='news'||kind==='blog';
  const size=continuous ? Math.max(1,entries.length) : Number(root.dataset.pageSize)||6;
  const status=root.querySelector('#archive-status'),label=root.querySelector('#archive-page-label');
  const previous=root.querySelector('[data-page="previous"]'),next=root.querySelector('[data-page="next"]');
  let page=1;
  if(filter&&continuous) {
    filter.value='all';
    label.parentElement.style.display='none';
  }
  function selected(){return entries.filter(e=>!filter||filter.value==='all'||e.dataset.filter===filter.value);}
  function render(){
    const rows=selected(),pages=Math.max(1,Math.ceil(rows.length/size));
    page=Math.max(1,Math.min(page,pages));entries.forEach(e=>e.hidden=true);
    rows.slice((page-1)*size,page*size).forEach(e=>e.hidden=false);
    const noun=kind==='blog'?'stories':kind==='posters'?'posters':kind==='media'?'items':'updates';
    status.textContent=rows.length?`Showing ${(page-1)*size+1}–${Math.min(page*size,rows.length)} of ${rows.length} ${noun}`:`No ${noun} in this selection.`;
    if (document.documentElement.lang === 'bs') {
      status.textContent = rows.length
        ? `Prikaz ${(page-1)*size+1}–${Math.min(page*size,rows.length)} od ${rows.length}`
        : 'Nema rezultata za odabrani filter.';
    }
    label.textContent=document.documentElement.lang === 'bs' ? `Stranica ${page} od ${pages}` : `Page ${page} of ${pages}`;previous.disabled=page===1;next.disabled=page===pages;
  }
  filter?.addEventListener('change',()=>{page=1;history.replaceState(null,'',location.pathname+location.search);render();});
  function changePage(delta){page+=delta;render();root.querySelector('.archive-grid').scrollIntoView({behavior:'smooth',block:'start'});}
  previous.addEventListener('click',()=>changePage(-1));next.addEventListener('click',()=>changePage(1));
  root.addEventListener('click',e=>{
    const opener=e.target.closest('[data-open-dialog]');
    if(opener){const dialog=document.getElementById(opener.dataset.openDialog);if(dialog){dialog.showModal();document.body.classList.add('archive-dialog-open');}return;}
    if(e.target.closest('[data-close-dialog]'))e.target.closest('dialog')?.close();
  });
  root.querySelectorAll('dialog').forEach(dialog=>{
    dialog.addEventListener('close',()=>document.body.classList.remove('archive-dialog-open'));
    dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
  });
  function restoreDeepLink(){
    let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=entries.find(e=>e.id===hash);
    if(!target){render();return;}
    if(filter&&!continuous)filter.value=target.dataset.filter;page=Math.floor(selected().indexOf(target)/size)+1;render();
    target.scrollIntoView({block:'center'});
    const dialog=document.getElementById(target.id+'-dialog');
    if(dialog&&!dialog.open){dialog.showModal();document.body.classList.add('archive-dialog-open');}
  }
  render();if(location.hash)restoreDeepLink();window.addEventListener('hashchange',restoreDeepLink);
})();
