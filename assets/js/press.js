(()=>{
 const section=document.querySelector('.press');
 if(!section)return;
 function visit(){
   if(!['#news','#announcements','#media'].includes(location.hash))return;
   document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'});
 }
 window.addEventListener('load',visit);
 window.addEventListener('hashchange',visit);
 document.fonts.ready.then(visit);
 const buttons=[...section.querySelectorAll('[data-show]')];
 buttons.forEach(b=>b.onclick=()=>{
   buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   section.querySelectorAll('[data-medium]').forEach(row=>{
     row.hidden=b.dataset.show!=='all'&&b.dataset.show!==row.dataset.medium;
     if(row.hidden)row.querySelector('iframe')?.remove();
   });
 });
 section.querySelectorAll('[data-watch]').forEach(b=>{
   const poster=b.querySelector('img');
   poster.onerror=()=>{poster.hidden=true};
   if(poster.complete&&!poster.naturalWidth)poster.hidden=true;
   b.onclick=()=>{
     const id=b.dataset.watch;
     if(location.protocol==='file:'){window.open('https://www.youtube.com/watch?v='+id,'_blank','noopener,noreferrer');return}
     section.querySelectorAll('iframe').forEach(f=>f.remove());
     const f=document.createElement('iframe');
     f.title=b.getAttribute('aria-label');f.allow='autoplay; fullscreen; picture-in-picture';
     f.referrerPolicy='strict-origin-when-cross-origin';
     f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';
     b.after(f);f.focus();
   }
 });
})();