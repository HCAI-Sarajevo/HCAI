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

  form.onsubmit=async e=>{
    e.preventDefault();
    const query=field.value.trim();
    if(!query)return;
    output.append(el('p',query,'user-msg'));
    field.value='';field.focus();examples.hidden=true;
    const reply=el('div',null,'bot-msg');
    output.append(reply);
    output.scrollTop=output.scrollHeight;
    const clean=norm(query).replace(/[^\p{L}\d]+/gu,' ').trim();
    function direct(text,label,path){
      const a=el('a',label);a.href=new URL(path,root);
      reply.append(el('p',text,'ask-answer'),a);
      output.scrollTop=output.scrollHeight;
    }
    const topic=clean.replace(/\b(please|tell me|show me|can you|more|about|what is|what does|do|your|the|us|our|recite|reci mi|nesto|vise|molim te|o|sta je|ko ste|vi|vas|vama|nas|nama|ovoj|ovom|who are you)\b/g,' ').replace(/\s+/g,' ').trim();
    if(/^(where|location|address|gdje|lokacija|adresa)\b/.test(clean)&&!/(email|e mail|kontakt)/.test(clean))
      return direct(tr('HCAI Sarajevo is based in the Department of Computing and Informatics, Faculty of Electrical Engineering, University of Sarajevo, Bosnia and Herzegovina.','HCAI Sarajevo djeluje na Odsjeku za računarstvo i informatiku Elektrotehničkog fakulteta Univerziteta u Sarajevu, Bosna i Hercegovina.'),tr('About the laboratory','O laboratoriji'),'about.html');
    if(/^(hi|hello|hey|help|zdravo|pozdrav|pomoc|cao)$/.test(clean))
      return direct(tr('Hi! Ask me about the team, projects, research areas or publications. Try “Who leads the lab?”','Zdravo! Pitaj me o timu, projektima, istraživačkim oblastima ili publikacijama. Probaj „Ko vodi laboratoriju?“'),tr('About the laboratory','O laboratoriji'),'about.html');
    if((!topic&&/\b(about|nama|vama|vas|ko ste|who are you)\b/.test(clean))||/^(?:hcai|sarajevo|lab|laboratory|laboratorij[aieu]?|laboratoriji|laboratorije|laboratoriju|laboratorijom|cime se bavite|sta radite|bavi se|bavi|cime se|introduce yourself|overview|info|information)(?: (?:hcai|sarajevo|lab|laboratory|laboratorija))*$/.test(topic))
      return direct(tr('HCAI Sarajevo is the Human-Centred AI Laboratory at the University of Sarajevo’s Faculty of Electrical Engineering. We study how AI systems and robots can explain their decisions, adapt to people’s needs and work with them. Senka Krivić leads the lab.','HCAI Sarajevo je laboratorija za umjetnu inteligenciju usmjerenu na čovjeka na Elektrotehničkom fakultetu Univerziteta u Sarajevu. Istražujemo kako AI sistemi i roboti mogu objasniti svoje odluke, prilagoditi se ljudskim potrebama i sarađivati s ljudima. Laboratoriju vodi Senka Krivić.'),tr('About our laboratory','O našoj laboratoriji'),'about.html');
    const routes=[
      [/^(team|people|members|tim|clanovi|clanovi tima|who is on the team|ko je u timu)$/, 'people.html',tr('Our team','Naš tim'),tr('Meet the researchers, students and staff of HCAI Sarajevo. Each profile includes a downloadable CV.','Upoznaj istraživače, studente i osoblje HCAI Sarajevo. Na svakom profilu možeš preuzeti CV.')],
      [/^(news|novosti|vijesti|latest news|najnovije vijesti)$/,'news.html#news',tr('News','Vijesti'),tr('Read about recent projects, conference presentations and research visits.','Pogledaj novosti o projektima, konferencijama i istraživačkim posjetama.')],
      [/^(publications|papers|publikacije|radovi|research papers)$/,'research.html#publications',tr('Publications','Publikacije'),tr('Browse the lab’s publications by author, year or type and download citations.','Pretraži publikacije po autoru, godini ili vrsti rada i preuzmi citate.')],
      [/^(projects|projekti)$/,'research.html#projects',tr('Projects','Projekti'),tr('Explore current and past lab projects, including TRUSTFAB.','Pregledaj aktuelne i završene projekte laboratorije, uključujući TRUSTFAB.')],
      [/^(presentations|slides|prezentacije|predavanja)$/,'research.html#presentations',tr('Presentations','Prezentacije'),tr('Browse talks and download the available slides.','Pregledaj predavanja i preuzmi dostupne prezentacije.')]
    ];
    for(const [pattern,path,label,text] of routes)if(pattern.test(topic))return direct(text,label,path);
    let data;
    try{data=await load()}catch{ready=null;reply.textContent=tr('Search index unavailable.','Indeks pretrage nije dostupan.');return}

    const q=norm(query);
    let terms=[...new Set(words(query))];
    const people=data.filter(r=>r[3]==='person'&&words(r[0]).some(w=>w.length>=4&&terms.includes(w)));
    if(people.length===1){
      const [name,bio,path]=people[0];
      if(/papers|publications|radov|publikacij/.test(q))return direct(tr('Browse publications by ','Pregledaj publikacije autora ')+name+'.',tr('Publications','Publikacije'),'research.html?author='+encodeURIComponent(name.split(',')[0])+'#publications');
      if(/kontakt|contact|email|e-mail|cv/.test(q))return direct(name+' · '+tr('Open the profile for contact links and the downloadable CV.','Otvori profil za kontakt i preuzimanje CV-a.'),name,path);
      if(terms.every(w=>norm(name).includes(w)||['more','profile','profil','biography','biografija','vise'].includes(w)))return direct(bio.split(/(?<=[.!?])\s+(?=[A-ZŠČĆŽĐ])/u).slice(0,2).join(' '),name,path);
    }
    const intent=/^(research|istrazivanja|istrazivanje)$/.test(topic)?'areas':/leads|head of|vod[iI]|voditelj|rukovodi|direktor/.test(q)?'lead':/email|contact|kontakt|adresa/.test(q)?'contact':/areas|oblasti|podrucja/.test(q)?'areas':'';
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
    if(!rank.length)return direct(tr('I couldn’t find that on the site. Try a team member’s name or a topic such as robot learning.','To nisam pronašao na stranici. Probaj ime člana tima ili temu kao što je učenje robota.'),tr('Research areas','Istraživačke oblasti'),'research.html#research-areas');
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