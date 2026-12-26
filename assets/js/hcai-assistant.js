// SPDX-License-Identifier: MIT
(() => {
  const script=document.currentScript, base=new URL(script.src), bs=document.documentElement.lang==='bs';
  const root=new URL(bs?'../../bs/':'../../',base), tr=(en,ba)=>bs?ba:en;
  const el=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const toggle=el('button',tr('Ask HCAI','Pitaj HCAI'),'hc-ask');
  const box=el('aside',null,'hc-help');
  box.hidden=true;
  toggle.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 48 48" width="35" height="35" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M24 6v6M7 21h4m26 0h4M10 40v-5h28v5M24 29v6"/></g><circle cx="24" cy="5" r="3" fill="#ffcf23"/><rect x="10" y="11" width="28" height="19" rx="6" fill="currentColor"/><rect x="14" y="15" width="20" height="10" rx="4" fill="#075579"/><g fill="#fff"><circle cx="20" cy="20" r="2"/><circle cx="28" cy="20" r="2"/></g><rect x="16" y="32" width="16" height="12" rx="3" fill="currentColor"/><path d="M24 33l1.5 3.5L29 38l-3.5 1.5L24 43l-1.5-3.5L19 38l3.5-1.5z" fill="#efb900"/></svg>`);
  box.id='hc-side-chat';toggle.setAttribute('aria-controls',box.id);
  toggle.setAttribute('aria-expanded','false');
  const heading=el('h2',tr('Ask HCAI','Pitaj HCAI'));
  heading.id='hc-help-title';
  box.setAttribute('aria-labelledby',heading.id);
  
  const top=el('div',null,'ask-top'), close=el('button','×');
  close.setAttribute('aria-label',tr('Close','Zatvori'));
  top.append(heading,close);
  const form=el('form'), field=el('input'), go=el('button',tr('Ask','Pitaj'));
  field.type='search';field.required=true;field.maxLength=220;
  field.placeholder=tr('Ask about the lab…','Postavi pitanje o laboratoriji…');
  field.setAttribute('aria-label',field.placeholder);
  form.append(field,go);
  const examples=el('div',null,'ask-examples'), output=el('div',null,'ask-results');
  output.setAttribute('aria-live','polite');
  box.append(top,output,examples,form);
  document.body.append(toggle,box);
  let ready;
  function load(){
    if(!ready)ready=new Promise((resolve,reject)=>{
      const data=el('script');
      data.src=new URL(bs?'search-bs.js':'search-en.js',base);
      data.onload=()=>resolve(window.hcaiIndex);
      data.onerror=reject;
      document.head.append(data);
    });
    return ready;
  }
  function show(open){
    box.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    if(open)field.focus();else toggle.focus();
  }
  toggle.onclick=()=>show(true);
  close.onclick=()=>show(false);
  box.addEventListener('keydown',e=>{if(e.key==='Escape')show(false)});
  box.addEventListener('click',e=>{if(e.target.closest('a'))show(false)});
  const stop=new Set('where how the is of who and does about what can with tell for this me which are there have find show hcai lab sarajevo ko sta sto kako gdje je koja koji koje za sa su da li se mi ima rade radi prikazi o od na u i iz mozes nesto reci laboratorija'.split(' '));
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
  const words=s=>(norm(s).match(/[\p{L}\d]+/gu)||[]).filter(w=>!stop.has(w)&&w.length>1);
  let generation=0;
  form.onsubmit=async e=>{
    e.preventDefault();
    const query=field.value.trim(),id=++generation;
    if(!query)return;
    output.append(el('p',query,'user-msg'));
    field.value='';field.focus();examples.hidden=true;
    const reply=el('div',null,'bot-msg');
    output.append(reply);
    output.scrollTop=output.scrollHeight;
    let data;
    try{data=await load()}catch{ready=null;reply.textContent=tr('Search index unavailable.','Indeks pretrage nije dostupan.');return}
    if(id!==generation)return;
    const q=norm(query);
    let terms=[...new Set(words(query))];
    const intent=/leads|head of|vod[iI]|voditelj|rukovodi|direktor/.test(q)?'lead':/email|contact|kontakt|adresa/.test(q)?'contact':/areas|oblasti|podrucja/.test(q)?'areas':'';
    const pub=/papers|publications|published|publikacij|radov|objav/.test(q);
    const rank=data.map(([title,body,path,kind])=>{
      const h=words(title),b=words(body);
      let score=0,hits=0;
      for(const w of terms){
        const partial=t=>w.length>=5&&t.startsWith(w.slice(0,Math.max(5,w.length-2)));
        const points=h.includes(w)?8:h.some(partial)?5:b.includes(w)?3:b.some(partial)?2:0;
        if(points){score+=points;hits++}
      }
      if(kind===intent&&intent)score+=42;
      if(pub&&kind==='pub'&&hits)score+=18;
      return {title,body,path,kind,score:score+hits*hits};
    }).filter(r=>r.score).sort((a,b)=>b.score-a.score);
    if(!rank.length){reply.textContent=tr('No matching source. Try a name, a project or a research topic.','Nema odgovarajućeg izvora. Pokušaj s imenom, projektom ili temom.');return}
    const first=rank[0];
    const sentences=first.body.split(/(?<=[.!?])\s+/);
    const weight=s=>terms.filter(t=>norm(s).includes(t)).length;
    const best=sentences.sort((a,b)=>weight(b)-weight(a))[0];
    const answer=first.kind==='pub'?first.title+' — '+first.body:first.kind==='lead'||first.kind==='areas'||first.kind==='contact'?first.body:best;
    reply.append(el('p',answer,'ask-answer'),el('strong',tr('Sources','Izvori')));
    for(const hit of rank.slice(0,4)){
      const a=el('a',hit.title);a.href=new URL(hit.path,root);
      reply.append(a);
    }
    output.scrollTop=output.scrollHeight;
  };
  for(const q of [tr('Who leads the lab?','Ko vodi laboratoriju?'),tr('What is TRUSTFAB?','Šta je TRUSTFAB?'),tr('Research areas','Istraživačke oblasti')]){
    const button=el('button',q);
    button.onclick=()=>{field.value=q;form.requestSubmit()};
    examples.append(button);
  }
})();