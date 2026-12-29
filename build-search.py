from pathlib import Path
import re,json,html
base=Path(__file__).resolve().parent
def plain(s):
 return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split())
for bs in [False,True]:
 d=base/'bs' if bs else base
 def tr(en,ba):return ba if bs else en
 def source(p):return (d/p).read_text(encoding='utf8').split('<main')[-1].split('</main>')[0]
 docs=[]
 def add(t,b,p,k):
  if t and b:docs.append([t,b,p,k])
 add(tr('Lab lead','Voditeljica laboratorije'),tr('Senka Krivić leads the Human-Centered Artificial Intelligence Lab at the University of Sarajevo.','Senka Krivić vodi Laboratoriju za umjetnu inteligenciju usmjerenu na čovjeka na Univerzitetu u Sarajevu.'),'team-members/senka-krivic.html','lead')
 s=source('research.html')
 names=re.findall('data-area="[^"]+".*?<h3>(.*?)</h3>',s)
 add(tr('Research areas','Istraživačke oblasti'),tr('The eight research areas are ','Osam istraživačkih oblasti su ')+', '.join(names)+'.','research.html#areas','areas')
 for slug,title,desc in re.findall('<h2 id="area-([^"]+)-t">(.*?)</h2><p>(.*?)</p>',s):
  add(plain(title),plain(desc),'research.html#area-'+slug,'area')
 for key,item in re.findall('<li data-year="[^"]+" data-kind="[^"]+" [^>]*?id="([^"]+)"[^>]*>(.*?)</li>',s,re.S):
  add(plain(item.split('hf-pub-title">')[1].split('</a>')[0]),plain(item.split('hf-pub-meta">')[1].split('</span>')[0]),'research.html#publications/'+key,'pub')
 for path in list(d.glob('project-*.html'))+list((d/'team-members').glob('*.html')):
  p=path.relative_to(d).as_posix();t=source(p);h=re.search('<h1[^>]*>(.*?)</h1>',t,re.S)
  if not h:continue
  title=plain(h[1])
  paras=[plain(x) for x in re.findall('<p[^>]*>(.*?)</p>',t[h.end():],re.S) if len(plain(x))>45]
  if p=='project-trustfab.html':
   paras=[plain(source('index.html').split('<h2>TRUSTFAB</h2>')[1].split('<a ')[0])]+paras
  add(title,' '.join(paras[:3])[:1400] or title,p,'project' if p.startswith('project') else 'person')
 for n in ['news','posters','media','announcements','about','partners','for-students','datasets','code','presentations','surveys','updates']:
  if not (d/(n+'.html')).exists():continue
  t=source(n+'.html')
  if n in ['media','announcements']:continue
  for key,entry in re.findall('<article[^>]+id="([^"]+)"[^>]*>(.*?)</article>',t,re.S):
   h=re.search('<h[23][^>]*>(.*?)</h[23]>',entry,re.S)
   if h:add(plain(h[1]),plain(entry[h.end():])[:600],('news.html' if n in ['media','announcements'] else n+'.html')+'#'+key,'news')
  for a in re.findall(r'<(?:article|li|section)\b[^>]*>(.*?)</(?:article|li|section)>',t,re.S) if n not in ['news','posters','media'] else []:
   h=re.search('<h[2-5][^>]*>(.*?)</h[2-5]>',a,re.S)
   if h:add(plain(h[1]),plain(a[h.end():])[:550],n+'.html','page')
  h=re.search('<h1[^>]*>(.*?)</h1>',t,re.S)
  if h:add(plain(h[1]),plain(t[h.end():])[:380],n+'.html','page')
 text=(d/'index.html').read_text(encoding='utf8')
 email=re.search(r'mailto:([^\s"]+)',text)
 if email:add(tr('Contact HCAI','Kontakt HCAI'),tr('Contact the lab at ','Laboratoriju možete kontaktirati putem adrese ')+email[1]+'.','index.html','contact')
 (base/'assets/js'/('search-bs.js' if bs else 'search-en.js')).write_text('window.hcaiIndex='+json.dumps(docs,ensure_ascii=False)+';',encoding='utf8')
 print(bs,len(docs),sum(x[3]=='pub' for x in docs))
