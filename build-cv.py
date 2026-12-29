"""Run python build-cv.py after editing profiles or publications.
Requires beautifulsoup4 and reportlab with Arial for PDF output. LaTeX source is exported separately.
"""
import os, re, unicodedata
from pathlib import Path
from bs4 import BeautifulSoup
os.chdir(Path(__file__).resolve().parent)
def soup(p):
    return BeautifulSoup(p.read_text(encoding='utf8'),'html.parser')
def text(node):
    return ' '.join(node.get_text(' ',strip=True).split())
def norm(s):
    return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s.lower()))
def escape(s):
    return ''.join({'\\':r'\textbackslash{}','~':r'\textasciitilde{}','^':r'\textasciicircum{}'}.get(c,'\\'+c if c in '#$%&_{}' else c) for c in s)
def generate(path,parts):
    tex=[r"""\documentclass[11pt,a4paper]{article}
\usepackage[margin=22mm]{geometry}
\usepackage{fontspec,xcolor}
\setmainfont{Arial}
\definecolor{hcai}{HTML}{006899}
\setlength{\parindent}{0pt}
\setlength{\parskip}{6pt}
\begin{document}
\raggedright
"""]
    for kind,line in parts:
        tex.append({'name':r'\section*{\color{hcai}TITLE}', 'head':r'\subsection*{\color{hcai}TITLE}', 'bold':r'\textbf{TITLE}\par','body':r'TITLE\par'}[kind].replace('TITLE',escape(line)))
    path.with_suffix('.tex').write_text('\n'.join(tex)+r'\end{document}',encoding='utf8')
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.pagesizes import A4
    from xml.sax.saxutils import escape as xml
    for font in ['arial','arialbd']:
        pdfmetrics.registerFont(TTFont(font,'C:/Windows/Fonts/'+font+'.ttf'))
    doc=SimpleDocTemplate(str(path.with_suffix('.pdf')),title=parts[0][1]+' · CV',pagesize=A4,leftMargin=54,rightMargin=54,topMargin=103,bottomMargin=54)
    def footer(c,d):
        w,h=A4
        c.saveState()
        x=60
        for file,width in [('logohcaisa',65),('etf-mark',39),('unsa-mark',39)]:
            c.drawImage('assets/img/brands/'+file+'.png',x,h-78,width,42,mask='auto',preserveAspectRatio=True,anchor='c')
            x+=width+14
        c.setFont('arialbd',10)
        c.setFillColorRGB(.02,.36,.53)
        c.drawRightString(w-60,h-55,'CURRICULUM VITAE')
        c.setFont('arial',9)
        c.setFillColorRGB(.27,.37,.46)
        c.drawRightString(w-60,h-70,'HCAI Sarajevo')
        c.setFillColorRGB(.02,.39,.56)
        c.rect(60,h-94,w-120,1.5,fill=1,stroke=0)
        c.setFillColorRGB(1,.78,0)
        c.rect(60,h-94,58,2.5,fill=1,stroke=0)
        c.setStrokeColorRGB(.81,.87,.9)
        c.line(60,43,w-60,43)
        c.setFont('arial',8.5)
        c.setFillColorRGB(.23,.35,.46)
        c.drawString(60,27,parts[0][1]+'   /   HCAI Sarajevo')
        c.drawRightString(w-60,27,str(d.page).zfill(2))
        c.restoreState()
    flow=[]
    for i,(k,line) in enumerate(parts):
        size=dict(name=25,head=14,bold=11.5,body=10.4)[k]
        numbered=re.match(r'^(\d+)\. (.+)',line)
        meta=k=='body' and i<5 and not any(t=='head' for t,_ in parts[:i])
        st=ParagraphStyle(k,fontName='arial' if k=='body' else 'arialbd',
            fontSize=9.7 if meta else size,leading=14 if meta else size*1.43,
            textColor='#006797' if k in ['head','bold'] else '#102D46' if k=='name' else '#445D70' if meta else '#243A4C',
            spaceAfter=3 if meta or k in ['name','bold'] else 8,spaceBefore=11 if k=='head' else 0,
            keepWithNext=k in ['head','name','bold'],allowOrphans=0,allowWidows=0,
            leftIndent=26 if numbered else 0,bulletFontName='arialbd',bulletFontSize=9.4,bulletColor='#0074A7')
        content=xml(line)
        if ' · https://' in line:
            title,url=line.rsplit(' · ',1)
            content=xml(title)+'<br/><a color="#006797" href="'+xml(url)+'">'+xml(url)+'</a>'
        if numbered:
            a,_,b=numbered[2].partition(' — ')
            content='<font name="arialbd">'+xml(a)+'</font><br/><font size="9.4" color="#506779">'+xml(b)+'</font>'
        flow.append(Paragraph(content,st,bulletText=numbered[1]+'.' if numbered else None))
    doc.build(flow,onFirstPage=footer,onLaterPages=footer)
for lang in ['en','bs']:
    base=Path('bs' if lang=='bs' else '.')
    out=Path('assets/cv')/lang
    out.mkdir(exist_ok=True,parents=True)
    rows=soup(base/'publications.html').select('.hf-pub-list li[data-names]')
    for path in (base/'team-members').glob('*.html'):
        b=soup(path)
        name=text(b.h1)
        parts=[('name',name),('bold',text(b.select_one('h1 + p'))),('body','Elektrotehnički fakultet Univerziteta u Sarajevu' if lang=='bs' else 'Faculty of Electrical Engineering, University of Sarajevo')]
        mail=b.select_one('main a[href^="mailto:"]')
        if mail:parts.append(('body',mail['href'][7:]))
        for el in b.select('.profile-biography > :is(p,h2,h3,ul,blockquote)'):
            if 'appointments' in el.get('class',[]):
                parts.extend(('body',v) for v in el.stripped_strings if 'University of Sarajevo' not in v and 'Univerziteta u Sarajevu' not in v)
                continue
            if 'paper-eyebrow' in el.get('class',[]) or el.select_one('a[href*="?author="]'):continue
            if el.name=='h3' and text(el) in ['Academic Profiles','Akademski profili']:break
            if el.name=='p' and el.find('a',href=re.compile('orcid.org')):continue
            if el.name=='ul':
                for li in el.select('li'):
                    link=li.find('a') if 'resource-list' in el.get('class',[]) else None
                    parts.append(('body','• '+text(li)+(' · '+link['href'] if link else '')))
            elif text(el):parts.append(('head' if el.name.startswith('h') else 'body',text(el)))
        prize=b.select_one('#icsr-award')
        if prize:
            parts.append(('head',text(prize.h3)))
            parts.extend(('body',text(x)) for x in prize.select('p'))
        for sec in b.select('#talks,#panels'):
            parts.append(('head',text(sec.h3)))
            parts.extend(('body',text(li.select_one('.publication-title'))+' — '+text(li.p)) for li in sec.select('li'))
        mine=[r for r in rows if norm(name.split(',')[0]) in map(norm,r['data-names'].split('|'))]
        for kind in ['book','article','conference','workshop','preprint','mastersthesis','poster','talk','misc']:
            subset=sorted([r for r in mine if r['data-kind']==kind],key=lambda r:-int(r['data-year']))
            if not subset:continue
            labels={'en':['Books','Journal articles','Conference papers','Workshops','Preprints','Theses','Posters','Talks','Other publications'],'bs':['Knjige','Radovi u časopisima','Konferencijski radovi','Radionice','Pretprinti','Završni radovi','Posteri','Predavanja','Ostale publikacije']}
            parts.append(('head',labels[lang][['book','article','conference','workshop','preprint','mastersthesis','poster','talk','misc'].index(kind)]))
            for i,r in enumerate(subset,1):
                parts.append(('body',f"{i}. {r['data-title']} — "+text(r.select_one('.hf-pub-meta'))))
        generate(out/path.stem,parts)
        print(lang,name,len(mine))

