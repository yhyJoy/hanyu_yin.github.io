"""Render the site from the JSON files in content/. Requires Python 3.9+."""
import json
from hashlib import sha256
import re
from html import escape
from pathlib import Path
from previews import export_previews
from flood import render_flood
from greenspace import render_green
from stories import story_view
from exhibits import city_coverage, delta_goals, land_cover, flood_stages, material_samples, get_data, data_tag

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / 'content'
def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def e(value):
    return escape(str(value), quote=True)

def link(url, label, cls=''):
    return f'<a class="{e(cls)}" href="{e(url)}">{e(label)}</a>'

profile = read(CONTENT / 'profile.json')
preview_names = read(CONTENT / 'previews.json')
preview_version = sha256((ROOT/'assets/previews.js').read_text(encoding='utf-8').encode('utf-8')).hexdigest()[:8]
export_previews(ROOT)
topics = {t['id']: t for t in read(CONTENT / 'topics.json')}
papers = sorted((read(p) for p in (CONTENT / 'papers').glob('*.json')), key=lambda p: (-p['year'], p.get('rank', 99), p['title']))
by_id = {p['id']: p for p in papers}
if len(by_id) != len(papers):
    raise ValueError('Duplicate paper identifier')
for p in papers:
    if not re.fullmatch(r'[a-z0-9-]+', p['id']) or set(p['topics']) - topics.keys():
        raise ValueError(f"Invalid id or topic: {p['id']}")

nav = {'Home':'index.html','Research':'research/index.html','Publications':'publications/index.html','Resources':'resources/index.html','CV':'cv/index.html'}

def paper_url(p, prefix):
    return prefix + 'publications/' + p['id'] + '/index.html'

def topic_url(t, prefix):
    return prefix + 'research/' + t + '/index.html'

def tag(t, prefix):
    return link(topic_url(t, prefix), topics[t]['name'], 'tag')

def facts(p):
    return f'<span class="venue">{e(p["venue"])}</span> <span class="sep">/</span> {e(p["year"])}'

def authors(p):
    return ', '.join(f'<strong>{e(a)}</strong>' if a in (profile['name'],profile['nativeName']) else e(a) for a in p['authors'])

def head(label, title, desc=''):
    return f'<div class="pagehead"><p class="kicker">{e(label)}</p><h1>{e(title)}</h1>'+ (f'<p class="intro">{e(desc)}</p>' if desc else '')+'</div>'

def profile_links():
    symbols = {
        'Google Scholar':'<path d="m1 9 11-6 11 6-11 6zM5 11v6q7 6 14 0v-6M22 10v7" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"/>',
        'ResearchGate':'<text x="1" y="20" fill="currentColor" font-family="Georgia" font-size="22">R</text><text x="14" y="10" fill="currentColor" font-family="Georgia" font-size="11">G</text>',
        'GitHub':'<path fill="currentColor" d="M12 .6A11.7 11.7 0 0 0 8.3 23.4c.58.1.8-.25.8-.57v-2.2c-3.27.71-3.96-1.39-3.96-1.39-.53-1.36-1.31-1.72-1.31-1.72-1.07-.73.08-.72.08-.72 1.18.08 1.8 1.21 1.8 1.21 1.05 1.8 2.76 1.28 3.43.98.11-.76.41-1.28.75-1.58-2.61-.3-5.36-1.31-5.36-5.81 0-1.29.46-2.34 1.21-3.17-.12-.3-.52-1.5.12-3.12 0 0 .99-.32 3.24 1.21a11.1 11.1 0 0 1 5.88 0c2.24-1.53 3.23-1.21 3.23-1.21.65 1.62.24 2.82.13 3.12.75.83 1.21 1.88 1.21 3.17 0 4.52-2.76 5.5-5.38 5.8.42.37.8 1.08.8 2.18v3.25c0 .32.21.68.81.57A11.7 11.7 0 0 0 12 .6Z"/>'
    }
    items = []
    for label,url in profile['links'].items():
        icon = f'<svg viewBox="0 0 24 24" aria-hidden="true">{symbols[label]}</svg>' if label in symbols else ''
        items.append(f'<a href="{e(url)}">{icon}{e(label)}</a>')
    return ''.join(items)



# Content and routes are shared across locales. English URLs remain stable.
navlabels={'Home':'首页','Research':'研究方向','Publications':'论文','Resources':'资源','CV':'简历'}
types={'Journal article':'期刊论文','Data paper':'数据论文','Preprint':'预印本','Book chapter':'专著章节','Review article':'综述'}
methods=dict(zip('Activity recognition|Activity trajectories|Association rules|Building footprints|Community mapping|Computer vision|Ecological footprints|Exponential random graph models|Exposure assessment|Green view index|Healthcare accessibility|Interpretable machine learning|Land-use change|Land-use simulation|Literature review|Location allocation|Mobility data|Multi-objective optimization|Multisource geographic data|Network analysis|Nighttime lights|Observational analysis|Random forests|Remote sensing|SDG indicators|Sentiment analysis|SHAP|Simulation|Smartphone sensing|Spatial modeling|Street-view imagery|Urban sensing|Vision-language models'.split('|'),'活动识别|活动轨迹|关联规则|建筑轮廓|社区制图|计算机视觉|生态足迹|指数随机图模型|暴露评估|绿视率|医疗服务可达性|可解释机器学习|土地利用变化|土地利用模拟|文献综述|选址分配|人口流动数据|多目标优化|多源地理数据|网络分析|夜间灯光|观察性分析|随机森林|遥感|可持续发展目标指标|情绪分析|SHAP 归因分析|情景模拟|智能手机感知|空间建模|街景影像|城市感知|视觉语言模型'.split('|')))
symbols={
 'copy':'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3V15H5"/>',
 'moon':'<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>',
 'sun':'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 'menu':'<path d="M3 7h18M3 12h18M3 17h18"/>',
 'mail':'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
 'cv':'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6"/>',
 'arrow':'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 'go':'<path d="M5 19 19 5M5 5h14v14"/>',
 'search':'<circle cx="10.3" cy="10.3" r="7"/><path d="m15.5 15.5 5.8 5.8"/>'}
def icon(k):
 return f'<svg class="ico {k}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">{symbols[k]}</svg>'
def T(en,zh):return zh if CN else en
def val(record,key,default=''):
 return record.get(key+'Zh',record.get(key,default)) if CN else record.get(key,default)
def topic(t):return T(t['name'],t['zh'])
def assets(prefix):return prefix+T('','../')
def external(p):return 'https://doi.org/'+p['doi'] if p.get('doi') else p.get('url','')
def reslinks(p,cls=''):
 labels={'Code':'代码','Dataset':'数据集','Model':'模型'}
 return ''.join(link(r['url'],T(r['label'],labels.get(r['label'],r['label'])),cls) for r in p.get('resources',[]) if r.get('url'))
def first(p):return p['authors'][0] in (profile['name'],profile['nativeName'])
def interactive(p):return p.get('story') or p.get('blocks')
def page(path,title,current,body,description='',meta=''):
 dest=ROOT / T('','zh')/path
 dest.parent.mkdir(parents=True,exist_ok=True)
 prefix='../'*(len(Path(path).parts)-1)
 base=assets(prefix)
 alt=base+T('zh/','')+path
 lang=T('en','zh-CN')
 scripts=['site']
 if 'data-atlas' in body:
  body+='<div hidden id="coast">'+data_tag(get_data('land-outline.json'))+'</div>'
 if 'class="exhibit ' in body:scripts.append('exhibits')
 if 'data-story=' in body:scripts.append('stories')
 if 'data-special=' in body:scripts.append('special')
 if CN and 'data-widgets' in body:scripts.append('translate')
 if 'data-focus=' in body:scripts.append('insights')
 shelf='data-preview=' in body or 'id="home-works"' in body
 if shelf:scripts.append('previews')
 scripts.append('settings')
 style=['site']+(['stories'] if 'data-story=' in body else [])+['design','research','studies']+(['showcase'] if shelf else [])
 if current=='CV':style.append('cv')
 links=''.join(f'<link rel="stylesheet" href="{base}assets/{n}.css">' for n in style)
 def script(name):
  suffix=f'?v={preview_version}' if name=='previews' else ''
  return f'<script defer src="{base}assets/{name}.js{suffix}"></script>'
 js=''.join(script(n) for n in scripts)
 menus=''.join('<a href="'+prefix+dst+'"'+(' aria-current="page"' if name==current else '')+'>'+T(name,navlabels[name])+'</a>' for name,dst in nav.items())
 switch=''.join(f'<button data-theme-choice="{k}" role="menuitemradio">{v}</button>' for k,v in [('system',T('Use system','跟随系统')),('light',T('Light','浅色')),('dark',T('Dark','深色'))])
 # Resolve the palette before the first stylesheet paints.
 boot="""try{const choice=localStorage.getItem('hy-theme')||'system';document.documentElement.dataset.theme=choice==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):choice}catch{}"""
 if path=='index.html' and not CN:
  boot+=";try{if(localStorage.getItem('hy-lang')==='zh'&&!new URLSearchParams(location.search).has('en'))location.replace('zh/index.html'+location.search+location.hash)}catch{}"
 html=f'''<!doctype html>
<html lang="{lang}" data-route="{path}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} · Hanyu Yin 尹瀚玙</title><meta name="description" content="{e(description or val(profile,'bio'))}">
<meta name="color-scheme" content="light dark"><script>{boot}</script>{meta}
<link rel="alternate" hreflang="en" href="{base+path}"><link rel="alternate" hreflang="zh-CN" href="{base+'zh/'+path}">
<link rel="icon" href="{base}assets/mark.svg">{links}</head>
<body class="v3"><a class="skip" href="#main">{T('Skip to content','跳至正文')}</a>
<header class="topbar"><div class="shell topline"><a class="wordmark" href="{prefix}index.html"><img width="34" height="34" alt="" src="{base}assets/mark.svg"><span>Hanyu Yin</span></a>
<nav aria-label="{T('Main navigation','主导航')}" id="navigation">{menus}</nav>
<div class="prefs"><a href="{alt}" class="language" id="locale" hreflang="{T('zh-CN','en')}" aria-label="{T('切换为中文','Switch to English')}">{T('中文','EN')}</a>
<button class="round" id="theme-picker" aria-label="{T('Colour theme','外观主题')}" aria-expanded="false" aria-controls="appearance">{icon('moon')}{icon('sun')}</button>
<div hidden role="menu" id="appearance" aria-label="{T('Appearance','外观')}">{switch}</div>
<button id="hamburger" class="round" aria-label="{T('Menu','导航菜单')}" aria-controls="navigation" aria-expanded="false">{icon('menu')}</button></div></div></header>
<main id="main" class="shell">{body}</main>
<footer><div class="shell endline"><span>Hanyu Yin · 尹瀚玙</span><a href="mailto:{profile['email']}">{profile['email']}</a><a href="#main">{T('Back to top','返回顶部')} ↑</a></div></footer>
<div id="notice" role="status" aria-live="polite"></div>{js}</body></html>'''
 dest.write_text(html,encoding='utf-8')

def copybtn(value,title):
 return f'<button class="copy-small" data-copy="{e(value)}" title="{e(title)}" aria-label="{e(title)}">{icon("copy")}</button>'
def contact(prefix='',include_cv=True):
 cv_link=f'<a href="{prefix}cv/index.html">{icon("cv")}{T("CV","简历")}</a>' if include_cv else ''
 return f'''<div class="contactline"><span><a href="mailto:{profile['email']}">{icon("mail")}{profile['email']}</a>{copybtn(profile['email'],T('Copy email','复制邮箱'))}</span>
 {profile_links()}{cv_link}</div>'''
def intro():
 portrait=profile.get('portrait')
 if portrait and (ROOT/portrait).is_file():
  image=f'<img class="headshot" src="{assets("")+portrait}" alt="{e(T(profile["name"],profile["nativeName"]))}" width="640" height="640" fetchpriority="high">'
 else:image=f'<img class="river" width="1230" height="410" src="{assets("")}assets/covers/wuhan.webp" alt="{T("Illustration of Wuhan along the Yangtze","武汉江岸线描")}">'
 full_bio=e(val(profile,'bio'))
 intro_line=e(val(profile,'introLine',''))
 if intro_line and full_bio.startswith(intro_line):
  full_bio=full_bio[len(intro_line):].strip()
  for term in ('fine-grained building attributes','建筑属性信息','GeoAI'):
   full_bio=full_bio.replace(term,'<strong>'+term+'</strong>')
  school=profile.get("schoolLogos",{}).get(profile["institution"])
  seal=f'<img src="{assets("")+school["file"]}" width="22" height="22" alt="">' if school else ''
  identity=f'<p class="affiliation">{seal}{e(val(profile,"role"))} <span>·</span> {e(val(profile,"institution"))}</p>'
 else:identity=''
 return f'''<section class="welcome" id="about"><div class="bio"><div class="signature"><h1>{T(profile["name"],profile["nativeName"])}</h1><span>{T(profile["nativeName"],profile["name"])}</span>{copybtn('Hanyu Yin 尹瀚玙',T("Copy name","复制姓名"))}</div>
 {identity}<p class="bio-copy">{full_bio}</p>{contact()}</div><div class="portrait-art">{image}</div></section>'''
def heading(text,url='',cta=''):
 return '<div class="group-title"><h2>'+text+'</h2>'+ (f'<a href="{url}">{cta}{icon("arrow")}</a>' if url else '')+'</div>'
def cover(p,prefix,cls='thumb',eager=False):
 media=p.get('cover') or topics[p['topics'][0]].get('photo')
 if not media:return ''
 mode='eager' if eager else 'lazy'
 return f'<div class="{cls} {media.get("kind","scene")} pic-{p["id"]}"><img src="{assets(prefix)}{e(media["src"])}" alt="{e(val(media,"alt"))}" loading="{mode}" decoding="async"></div>'
def credit(p):
 c=p.get('cover')
 if not c:return ''
 if c.get('kind')=='scene':
  return T('Cover image','封面配图')+' · '+link(c['source'],c['author'])+' · '+link(c['licenseUrl'],c['license'])+T(' · cropped for display',' · 按版面裁切')
 return link(c['source'],T('Cover adapted from Fig. ','封面节选自图 ')+c['figure'])+' · '+e((p.get('media') or [{}])[0].get('credit',p['venue']))
def preview(p,prefix,url,eager=False):
 thumb=cover(p,prefix,'thumb',eager)
 still=f'<a href="{url}" class="cover-link" tabindex="-1" aria-hidden="true">{thumb}</a>'
 if p['id'] not in preview_names:return still
 caption=e(T(*preview_names[p['id']]))
 label=e(T('Preview','预览')+' · '+val(p,'shortTitle',p['title']))
 return f'''<div class="paper-reel" data-preview="{p['id']}" data-caption="{caption}">
 {still}<div class="film" aria-hidden="true"></div>
 <button type="button" class="play-cover" aria-label="{label}" aria-description="{e(val(p,'teaser',val(p,'finding','')))}" hidden><span class="play-caption"><span class="play-mark" aria-hidden="true"></span><span class="play-word">{T('Preview','预览')}</span></span></button>
 <button type="button" class="end-cover" aria-label="{T('Close preview','关闭预览')}" hidden>×</button>
 <span class="sequence-label" aria-hidden="true">{caption}</span><span class="elapsed" aria-hidden="true"></span></div>'''

def layout_picker():
 return f'''<div class="layout-choice" role="group" aria-label="{T('Publication layout','论文布局')}">
 <button type="button" data-layout="list" aria-pressed="true" title="{T('List','列表')}" aria-label="{T('List','列表')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10"/></svg></button>
 <button type="button" data-layout="grid" aria-pressed="false" title="{T('Grid','网格')}" aria-label="{T('Grid','网格')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg></button>
 </div>'''

def home_library():
 buttons='<button type="button" data-scope="all" aria-pressed="true">'+T('All','全部')+'</button>'+''.join(f'<button type="button" data-scope="{k}" aria-pressed="false">{e(topic(t))}</button>' for k,t in topics.items())
 rows=[]
 for p in papers:
  url=paper_url(p,'')
  title=val(p,'shortTitle',p['title']) if CN else p['title']
  more=link(url+'#explore',val(p,'exploreLabel',T('Explore','探索'))+' →','explore-link') if interactive(p) else link(url,T('Read study','阅读研究')+' →','explore-link')
  original=link(external(p),T('Paper','原文')) if external(p) else ''
  rows.append(f'''<article class="home-paper" data-categories="{' '.join(p['topics'])}">
  {preview(p,"",url,len(rows)<2)}
  <div class="paper-copy"><div class="pub-meta">{facts(p)}</div><h3><a href="{url}" title="{e(p['title'])}"><span class="formal-title">{e(title)}</span><span class="brief-title">{e(val(p,'shortTitle',title))}</span></a></h3><p class="authors">{authors(p)}</p>
  <p class="question-line">{e(val(p,'question',''))}</p>
  <div class="row-links">{more}{original}{reslinks(p)}{link(url+'#cite',T('Cite','引用'))}</div></div></article>''')
 return f'''<div id="home-works" data-display="list"><div class="shelf-bar"><div class="scope" role="group" aria-label="{T('Filter by research interest','按研究方向筛选')}">{buttons}</div><span aria-live="polite" id="shown">{len(papers)} {T('works','项成果')}</span>{layout_picker()}</div><div class="papers-body">{''.join(rows)}</div></div>'''
def interests():
 items=[]
 for t in topics.values():
  photo=t.get('photo')
  image=f'<img src="{assets("")}{photo["src"]}" alt="{val(photo,"alt")}" loading="lazy">' if photo else ''
  items.append(f'''<a class="researchcard" href="{topic_url(t['id'],'')}">{image}<div><h3>{topic(t)}</h3>
  <p>{val(t,'short')}</p></div>{icon('go')}</a>''')
 return '<div class="directions">'+''.join(items)+'</div>'
def education(prefix=''):
 rows=[]
 for i,(when,degree,org,school) in enumerate(val(profile,'education')):
  logo=profile.get('schoolLogos',{}).get(profile['education'][i][2])
  mark=f'<img width="60" height="60" src="{assets(prefix)+e(logo["file"])}" alt="" decoding="async">' if logo else ''
  rows.append(f'''<div class="degree school-record">
   <div class="school-seal">{mark}</div>
   <div class="school-name"><b>{e(org)}</b><p>{e(school)}</p></div>
   <div class="degree-meta"><span>{e(degree)}</span><time>{e(when)}</time></div>
   </div>''')
 return '<div class="education-list">'+''.join(rows)+'</div>'
def home():
 body=intro()
 body+='<section class="group" id="interests">'+heading(T('Research interests','研究方向'),nav['Research'],T('Explore research','浏览研究'))+interests()+'</section>'
 body+='<section class="group" id="publications">'+heading(T('Publications','论文'),nav['Publications'],T('Search publications','检索论文'))+home_library()+'</section>'
 body+='<section class="group">'+heading(T('Education','教育经历'),nav['CV'],T('Full CV','个人简历'))+education()+'</section><section class="group">'+heading(T('Contact','联系我'))+contact()+'</section>'
 page('index.html',T('Urban research','城市研究'),'Home',body)
def paper_rows(items,prefix):
 rows=[]
 for p in items:
  url=paper_url(p,prefix)
  keys=['title','titleZh','area','areaZh','summaryZh','summary','question','questionZh','finding','findingZh','lead','leadZh','teaser','teaserZh','shortTitle','shortTitleZh','venue','doi','type']
  search=' '.join([*(str(p.get(k,'')) for k in keys),*p['authors'],str(p['year']),*p['methods'],*(methods.get(k,k) for k in p['methods']),*(topics[k]['zh']+' '+topics[k]['name'] for k in p['topics'])]).lower()
  explore=link(url+'#explore',val(p,'exploreLabel',T('Explore','探索')),'explore-link') if interactive(p) else ''
  original=link(external(p),T('Paper','原文')) if external(p) else ''
  zhline=f'<p class="reading-title">{e(val(p,"shortTitle"))}</p>' if CN and p.get('shortTitleZh') else ''
  rows.append(f'''<article class="catalogue-row" data-paper data-first="{int(first(p))}" data-year="{p['year']}" data-type="{e(p['type'])}" data-topics="{' '.join(p['topics'])}" data-search="{e(search)}">
  {preview(p,prefix,url)}<div><div class="pub-meta">{facts(p)}{('<span class="priority">'+T('First author','第一作者')+'</span>') if first(p) else ''}</div>{zhline}
  <h3>{link(url,p['title'])}</h3><p class="authors">{authors(p)}</p><p class="leadline">{e(val(p,'teaser',val(p,'lead',val(p,'finding'))))}</p>
  <div class="row-links">{explore}{original}{reslinks(p)}{link(url+'#cite',T('Cite','引用'))}</div></div></article>''')
 return '<div class="catalogue">'+''.join(rows)+'</div>'
def research():
 body=head(T('Research','学术研究'),T('Research interests','研究方向'))
 for t in topics.values():
  photo=t.get('photo')
  src=f'<img src="{assets("../")}{photo["src"]}" alt="{val(photo,"alt")}">' if photo else ''
  url=topic_url(t['id'],'../')
  group=[p for p in papers if t['id'] in p['topics']]
  body+=f'<section class="researchblock"><a href="{url}">{src}</a><div><h2>{link(url,topic(t))}</h2><p>{val(t,"description")}</p>{link(url,T(f"Browse {len(group)} works",f"查看 {len(group)} 项成果")+" →","textlink")}</div></section>'
  cr=f'<p class="photocredit">{T("Cover photograph","方向配图")} · {link(photo["url"],photo["credit"])} · {link(photo["licenseUrl"],photo["license"])} · {T("cropped","已裁切")}</p>' if photo else ''
  page('research/'+t['id']+'/index.html',topic(t),'Research',head(T('Research interests','研究方向'),topic(t),val(t,'description'))+paper_rows(group,'../../')+cr)
 page(nav['Research'],T('Research','研究方向'),'Research',body)
def publications():
 buttons='<button type="button" data-filter="all" aria-pressed="true">'+T('All topics','全部方向')+'</button>'+''.join(f'<button type="button" data-filter="{k}" aria-pressed="false">{topic(v)}</button>' for k,v in topics.items())
 years=''.join(f'<option>{y}</option>' for y in sorted({p['year'] for p in papers},reverse=True))
 typ=''.join(f'<option value="{e(k)}">{e(T(k,types.get(k,k)))}</option>' for k in sorted({p['type'] for p in papers}))
 filters=f'''<div class="filterbar"><div class="filtertop"><label class="searchbox">{icon("search")}<input id="search" type="search" aria-label="{T('Search publications','搜索论文')}" placeholder="{T('Search titles, authors or keywords','搜索标题、作者或关键词')}"></label>
 <select id="year" aria-label="{T('Year','年份')}"><option value="">{T('All years','全部年份')}</option>{years}</select>
 <select id="type" aria-label="{T('Work type','成果类型')}"><option value="">{T('All types','全部类型')}</option>{typ}</select></div>
 <div class="filterchips">{buttons}<label class="only"><input id="first" type="checkbox">{T('First author','仅第一作者')}</label></div></div>
 <div class="result-count"><span id="count" aria-live="polite">{len(papers)} {T('works','项成果')}</span>
 <button id="reset">{T('Clear filters','清除筛选')}</button><span class="spacer"></span><button id="detailed" aria-pressed="true">{T('Illustrated','图文')}</button><button aria-pressed="false" id="compact">{T('Compact','简目')}</button></div>'''
 page(nav['Publications'],T('Publications','研究成果'),'Publications',head(T('Research library','成果索引'),T('Publications','研究成果'))+filters+paper_rows(papers,'../')+f'<p id="empty" hidden>{T("No matching works. Try a broader search.","没有匹配的成果，请调整筛选条件。")}</p>')


def widget(p,prefix):
 kind=p.get('story',{}).get('kind','')
 blocks=[]
 def interactive_view(name,filename,title,description,source):
  info=get_data(filename)
  return f"""<section class="insight-view" id="{name}" data-focus="{name}" data-localized data-root="{prefix}assets/">
  <h2>{title}</h2><p class="explain">{description}</p>
  <div class="control-deck"></div><div class="result-view"></div>
  <small class="dataset-source">{link(info['source'],source)}</small>{data_tag(info)}</section>"""
 if kind in ('resilience','vision'):
  info=get_data(p['story']['data'])
  title,subtitle=(T('How closely do mobility and light agree?','人口流动与夜光的关联有多强？'),T('Select a measure and a flood severity level. Compare city-level fits using light from all areas or from urban areas only.','选择韧性指标和灾情等级，比较城市尺度上全域夜光与城区夜光分别和流动指标的拟合程度。')) if kind=='resilience' else (T('One street, five ways to observe it','同一条街，五种观察方式'),T('Choose an approach to see how the planning question changes. This is a teaching example, with no model predictions.','选择一种分析方法，观察规划问题如何变化。这里用示意标注解释方法，未生成模型预测。'))
  img=cover(p,'../../','street-demo') if kind=='vision' else ''
  blocks.append(f'''<section class="special" data-special="{kind}"><h2>{title}</h2><p>{subtitle}</p><div class="special-tabs"></div>
  <div class="special-body">{img}<div class="special-content" aria-live="polite"></div></div>
  <small class="dataset-source">{link(info['source'],T('Source · ','来源 · ')+('Yin et al. (2025), '+T('Fig. ','图 ')+('11' if kind=='resilience' else '1')))}</small>{data_tag(info)}</section>''')
  if kind=='resilience':
   shap=interactive_view('spatial','flood-shap.json',T('Where does the same factor have a different effect?','同一因素在不同地方的作用方向相同吗？'),T('Compare two areas, then change the factor or the outcome. Each map shows how the factor contributes to the model prediction at each location.','先比较两个地区，再切换因子和指标。地图展示同一因素在不同位置对模型预测的贡献方向和强弱。'),T('Yin et al. (2025) · Figures 14 and 15, section 3','尹瀚玙等（2025）· 图 14、15 及结果章节'))
   blocks[0]='<div class="scale-links">'+link('#spatial',T('01 Spatial patterns · SHAP','01 空间异质性 · SHAP'))+link('#fits',T('02 Light and mobility','02 夜光与流动'))+'</div>'+shap+'<div id="fits">'+blocks[0]+'</div>'
 elif kind=='aed':
  blocks.append(interactive_view('deployment',p['story']['data'],T('How far can a fixed number of AEDs reach?','在武汉投放同样数量的 AED，怎样覆盖更多社区？'),T('Choose a published siting scenario. The model first identifies gaps in medical access, then selects locations from transit stops and sports facilities.','选择论文给出的投放情景。研究先根据风险和医疗可及性定位服务缺口，再从公交站、地铁站和体育设施等候选地点中选址。'),T('Yao et al. (2024) · Table 1, section 3.3 and Figures 4–5','姚尧等（2024）· 表 1、第 3.3 节及图 4、5')))
 elif kind=='greenways':
  blocks.append(interactive_view('greenways',p['story']['data'],T('Which kind of greenery matters for each activity?','同一条绿道，不同活动关联的绿化特征有何区别？'),T('Switch activities and move the green view index. The curve isolates how the fitted green-view term varies when other factors are held constant.','选择活动，拖动绿视率。曲线只展示其他条件不变时，拟合模型中绿视率这一项如何变化。'),T('Mao et al. (2025) · Tables 3–6 and Figure 7','Mao et al. (2025)· 表 3–6、图 7')))
 elif kind:blocks.append(story_view(p,prefix,CN))
 for b in p.get('blocks',[]):
  k=b['type']
  if k=='city-coverage':
   atlas=city_coverage(b)
   compare=f'''<section class="special" data-special="cities" data-base="{prefix}assets/covers/"><h2>{T("From aerial imagery to individual façades","从城市实景到单栋建筑立面")}</h2>
   <p>{T("Compare the aerial view with the mapped buildings in the same district. The two perspectives differ slightly.","对比同一片区的城市实景与建筑材料分类。两幅图观察角度略有不同。")}</p>
   <div class="special-tabs"></div><div class="special-body"><div class="special-content"></div></div>
   <small class="dataset-source">{link("https://doi.org/10.5194/essd-2026-345",T("Source · Fig. 6b","来源 · 图 6b"))} · {e(p['media'][0]['credit'])}</small></section>'''
   blocks[:0]=[atlas,compare]
  elif k=='delta-goals':blocks.append(delta_goals(b,prefix,CN))
  elif k=='flood-comparison':blocks.append(render_flood(b,prefix))
  elif k=='greenspace-odds':blocks.append(render_green(b,prefix))
  elif k=='material-samples':blocks.append(material_samples(b,prefix))
  else:blocks.append({'land-cover':land_cover,'flood-stages':flood_stages}[k](b))
 if not blocks:return ''
 if kind=='buildings':
  n=len(get_data(p['story']['data'])['cities'])
  tabs=''.join(f'<a href="#{k}">{t}</a>' for k,t in [('explore',T('01 Global coverage','01 全球覆盖')),('district',T('02 City views','02 城市实景')),('timeline',T(f'03 Explore {n} cities',f'03 探索 {n} 城建筑'))])
  main=f'<div class="scale-links">{tabs}</div>'+blocks[0]+'<div id="district">'+blocks[1]+'</div><div id="timeline">'+blocks[2]+'</div>'
  extra=blocks[3:]
 else:main,extra=blocks[0],blocks[1:]
 supplement='<details class="supp"><summary>'+T('Supporting analyses','补充分析')+'</summary>'+''.join(extra)+'</details>' if extra else ''
 return f'<div id="explore" data-widgets>{main}{supplement}</div>'
def gallery(p,base):
 if not p.get('media') and not p.get('originals'):return '' 
 body=f'<details class="sources"><summary>{T("Figures and media","原文图表与媒体") if p.get("media") else T("At the publisher","出版方原文")} <small>{len(p.get("media",[]))+len(p.get("originals",[]))}</small></summary><div class="figgrid">'
 for item in p.get('originals',[]):
  body+=f'<figure class="external-fig"><h3>{e(val(item,"title"))}</h3><p>{e(val(item,"note"))}</p>{link(item["href"],T("View at publisher ↗","前往出版方查看 ↗"))}</figure>'
 for m in p.get('media',[]):
  src=m['src'] if m['src'].startswith('https://') else base+m['src']
  alt=e(val(m,'alt'))
  if m.get('type')=='video':
   item=f'<video controls playsinline preload="none" poster="{e(base+m["poster"])}" aria-label="{alt}" src="{e(src)}"></video>'
  else:
   item=f'<a data-zoom href="{e(src)}" aria-label="{T("Enlarge","放大")} {alt}"><img src="{e(src)}" alt="{alt}" loading="lazy"><span>{T("Enlarge","放大")}</span></a>'
  body+=f'<figure>{item}<figcaption>{e(val(m,"caption"))} <small>{e(m.get("credit",""))}</small></figcaption></figure>'
 if not p.get("media"):return body+"</div></details>"
 return body+f'''</div></details><dialog id="lightbox"><div class="light-tools"><button data-magnify="-1" aria-label="{T('Zoom out','缩小')}">−</button><button data-magnify="0">{T('Fit','适应窗口')}</button><button data-magnify="1" aria-label="{T('Zoom in','放大')}">+</button><button id="closebox">{T('Close','关闭')}</button></div><div class="light-image"><img alt=""></div><p></p></dialog>'''
def details(p):
 prefix='../../'
 base=assets(prefix)
 tags=''.join(link(topic_url(t,prefix),topic(topics[t]),'tag') for t in p['topics'])
 paperlink=link(external(p),T('Read paper','查看原文') if p['type']!='Book chapter' else T('Read chapter','阅读章节'),'action primary') if external(p) else ''
 reading=val(p,'question',p['title'])
 intro=val(p,'lead',val(p,'finding'))
 tools=link('#explore',val(p,'exploreLabel',T('Explore','探索'))+' ↓','explore-link') if interactive(p) else ''
 evidence=widget(p,base)
 recap=val(p,'context')
 photo=cover(p,prefix,'story-cover',True)
 if p['id']=='bmat':
  photo=f'''<div class="bmat-inset"><img src="{base}assets/covers/world.webp" alt="{T('73 cities with material labels','73 座城市的材料记录分布')}"><div class="world-pair"><div><img src="{base}assets/covers/nyc.webp" alt="{T('New York','纽约')}"><span>{T('New York','纽约实景')}</span></div><div><img src="{base}assets/covers/nyc-material.webp" alt="{T('Material map','立面材料地图')}"><span>{T('Façade materials','立面材料')}</span></div></div></div>'''
  tools+=link('#timeline',T('Building histories','查看单栋建筑'),'explore-link')
 what=T('What we did','做了什么')
 found=T('What we found','主要发现')
 if p['type'] in ('Review article','Book chapter'):
  what,found=T('What the paper covers','梳理了什么'),T('Key insights','主要观点')
 footnote=f'<p class="insight"><strong>{T("Conclusions and implications","主要结论与启示")}</strong>{e(recap)}</p>' if recap else ''
 body=f'''<header class="paperhead narrative-head"><div class="study-copy"><div class="meta">{facts(p)}</div><h1>{e(reading)}</h1><p class="answer">{e(intro)}</p>
 <div class="actions">{paperlink}{reslinks(p,'action')}{link('#cite',T('Cite','引用'),'action')}<button class="action" data-share>{T("Copy link","复制链接")}</button>{tools}</div></div>
 <figure class="story-picture">{photo}<figcaption>{e(val(p['cover'],'alt')) if p.get('cover') else ''}</figcaption></figure></header>
 <section id="overview" class="overview" aria-labelledby="overview-heading">
 <div class="overview-title"><h2 id="overview-heading">{T('Study overview','研究概览')}</h2><span>{e(val(p,'area'))}</span></div>
 <div class="overview-body"><section><h3>{what}</h3><p>{e(val(p,'summary'))}</p></section>
 <section><h3>{found}</h3><p>{e(val(p,'finding'))}</p></section></div>{footnote}
 <div class="overview-foot"><span>{' · '.join(e(T(v,methods.get(v,v))) for v in p["methods"])}</span><div class="tags">{tags}</div></div></section>
 {evidence}
 {gallery(p,base)}<div class="photo-source">{credit(p)}</div>'''
 bib_type='incollection' if 'chapter' in p['type'].lower() else 'article'
 bib='@'+bib_type+'{'+p['id']+',\n  title = {{'+p['title']+'}},\n  author = {'+' and '.join(p['authors'])+'},\n  year = {'+str(p['year'])+'},\n  '+('booktitle' if bib_type=='incollection' else 'journal')+' = {'+p['venue']+'}'+(',\n  doi = {'+p['doi']+'}' if p.get('doi') else '')+'\n}'
 body+=f'''<section class="paper-record" id="cite"><div class="kicker">{T('Publication','原始书目信息')}</div><h2>{e(p['title'])}</h2><p class="byline">{authors(p)}</p><div class="meta">{facts(p)} · {T(p["type"],types.get(p["type"],p["type"]))}</div>
 <details class="citation"><summary>{T("BibTeX citation","BibTeX 引用")}</summary><pre>{e(bib)}</pre><div class="actions"><button id="copy-cite" class="action">{T('Copy BibTeX','复制 BibTeX')}</button><a class="action" download href="citation.bib">{T("Download citation","下载引用文件")}</a></div></details></section>'''
 related=by_id.get(p.get('related'))
 if related:body+='<section class="readnext"><span class="kicker">'+T('Related study','延伸阅读')+'</span><h3>'+link(paper_url(related,prefix),val(related,'question',related['title']))+'</h3></section>'
 meta=f'<meta name="citation_title" content="{e(p["title"])}"><meta name="citation_publication_date" content="{p["year"]}">'+''.join(f'<meta name="citation_author" content="{e(a)}">' for a in p['authors'])
 path='publications/'+p['id']+'/'
 page(path+'index.html',T(p['title'],val(p,'shortTitle',p['title'])),'Publications',body,val(p,'summary'),meta)
 (ROOT/T('','zh')/path/'citation.bib').write_text(bib,encoding='utf-8')
def resources_page():
 body=head(T('Resources','研究资源'),T('Open datasets and software','开放数据与软件'))
 for p in papers:
  if not p.get('publicResource'):continue
  resource=p['publicResource']
  jump=('#'+resource['anchor']) if resource.get('anchor') else ''
  browse=val(resource,'browse') if resource.get('browse') else T('Project details →','项目详情 →')
  article=val(resource,'article') if resource.get('article') else T('Publication ↗','相关论文 ↗')
  body+=f'''<section class="public-pack"><div>{cover(p,'../','package-image',True)}</div><div>
   <span class="kicker">{e(val(resource,'kind'))}</span><h2>{e(val(p,'shortTitle'))}</h2>
   <p>{e(val(resource,'description'))}</p><p class="package-format">{e(val(resource,'format'))}</p>
   <div class="actions">{''.join(link(it['url'],T(it['label'],dict(Dataset="下载数据",Code="源代码",Model="模型权重").get(it['label'],it['label']))+' ↗','action primary' if it['label']=='Dataset' else 'action') for it in sorted(p['resources'],key=lambda a:a['label']!='Dataset'))}</div>
   <div class="package-nav">{link(paper_url(p,'../')+jump,browse)} {link(external(p),article)}</div>
   </div></section><div class="photo-source">{credit(p)}</div>'''
 page(nav['Resources'],T('Resources','研究资源'),'Resources',body)
def cv():
 body='<div class="cv-head">'+head(T('Curriculum vitae','个人简历'),'Hanyu Yin · 尹瀚玙',val(profile,'bio'))+'<!--cv-actions--></div>'
 body+=contact('../',include_cv=False)+heading(T('Education','教育经历'))+education('../')
 body+=heading(T('Research interests','研究方向'))+'<p>'+' · '.join(topic(t) for t in topics.values())+'</p>'
 body+=heading(T('Publications','论文'),"../publications/index.html",T('All publications','全部论文'))
 for p in papers:
  body+=f'<div class="cv-paper"><p>{authors(p)} ({p["year"]}). {link(paper_url(p,"../"),p["title"])}. <em>{e(p["venue"])}</em>.</p></div>'
 lang=T('en','zh')
 version=sha256(body.encode('utf-8')).hexdigest()[:16]
 manifest=CONTENT/'cv-version.json'
 pdf=f'assets/cv/Hanyu-Yin-{lang}.pdf'
 download=''
 if (ROOT/pdf).is_file() and manifest.exists() and read(manifest).get(lang)==version:
  download=f'<a class="action primary" href="{assets("../")+pdf}" download>{T("Download PDF","下载 PDF")}</a>'
 action=T('Print','打印') if download else T('Print / Save PDF','打印或保存 PDF')
 controls=f'<div class="cv-actions" data-cv-version="{version}">{download}<button class="action" id="print-cv">{action}</button></div>'
 page(nav['CV'],T('Curriculum vitae','个人简历'),'CV',body.replace('<!--cv-actions-->',controls))
for CN in (False,True):
 home()
 research()
 publications()
 for paper in papers:details(paper)
 resources_page()
 cv()
print(f'Generated {2*(5+len(topics)+len(papers))} localized pages.')

