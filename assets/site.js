'use strict';
const chinese=document.documentElement.lang==='zh-CN';
const tr=(en,zh)=>chinese?zh:en;
function enablePublicationFilters(){
 const search=document.getElementById('search');
 if(!search)return;
 const [year,type,first]=['year','type','first'].map(k=>document.getElementById(k));
 const chips=[...document.querySelectorAll('[data-filter]')];
 const results=document.querySelector('.catalogue');
 const rows=[...results.querySelectorAll('[data-paper]')];
 const url=new URL(location.href),q=url.searchParams;
 let topic=chips.some(x=>x.dataset.filter===q.get('topic'))?q.get('topic'):'all';
 search.value=q.get('q')||'';
 for(const el of [type,year])if([...el.options].some(o=>o.value===q.get(el.id)))el.value=q.get(el.id);
 first.checked=q.get('first')==='1';
 let compact=q.get('view')==='compact';
 function apply(){
   const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
   let count=0;
   for(const row of rows){
    const data=row.dataset;
    row.hidden=(first.checked&&data.first!=='1')||(year.value&&data.year!==year.value)||(type.value&&data.type!==type.value)||(topic!=='all'&&!data.topics.split(' ').includes(topic))||!words.every(w=>data.search.includes(w));
    if(!row.hidden)count++;
   }
   for(const c of chips)c.setAttribute('aria-pressed',String(c.dataset.filter===topic));
   document.getElementById('count').textContent=count+tr(count===1?' work':' works',' 项成果');
   document.getElementById('empty').hidden=count>0;
   results.classList.toggle('brief',compact);
   for(const id of ['compact','detailed'])document.getElementById(id).setAttribute('aria-pressed',String((id==='compact')===compact));
   const settings={topic:topic==='all'?'':topic,q:search.value.trim(),type:type.value,year:year.value,view:compact?'compact':'',first:first.checked?'1':''};
   for(const [key,v] of Object.entries(settings))v?q.set(key,v):q.delete(key);
   document.getElementById('locale').dataset.query=url.search;
   if(url.href!==location.href && location.protocol.startsWith('http')) history.replaceState(null,'',url);
 }
 for(const el of [type,year,first])el.addEventListener('change',apply);
 search.addEventListener('input',apply);
 for(const c of chips)c.onclick=()=>{topic=c.dataset.filter;apply()};
 for(const id of ['compact','detailed'])document.getElementById(id).onclick=()=>{compact=id==='compact';apply()};
 document.getElementById('reset').onclick=()=>{search.value=year.value=type.value='';topic='all';first.checked=false;apply();search.focus()};
 apply();
}


function enableFigures() {
  const dialog = document.getElementById('lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  dialog.setAttribute('aria-label', tr('Enlarged figure','放大图片'));
  const image = dialog.querySelector('img');
  const frame = dialog.querySelector('.light-image');
  const tools = dialog.querySelectorAll('[data-magnify]');
  let zoom = 1;
  function resize(step) {
    const previous = zoom;
    zoom = step ? Math.min(5, Math.max(1, zoom * Math.pow(1.5, step))) : 1;
    const maxHeight = parseFloat(getComputedStyle(frame).maxHeight);
    const width = Math.min(frame.clientWidth, maxHeight * image.naturalWidth / image.naturalHeight);
    image.style.width = width * zoom + 'px';
    frame.scrollLeft = (frame.scrollLeft + frame.clientWidth/2) * zoom / previous - frame.clientWidth/2;
    frame.scrollTop = (frame.scrollTop + frame.clientHeight/2) * zoom / previous - frame.clientHeight/2;
    tools[0].disabled = zoom === 1;
    tools[2].disabled = zoom === 5;
  }
  image.addEventListener('load', () => resize(0));
  window.addEventListener('resize', () => { if (dialog.open) resize(0); });
  tools.forEach(tool => tool.addEventListener('click', () => resize(Number(tool.dataset.magnify))));
  const originals = Array.from(document.querySelectorAll('[data-zoom]'));
  let current = 0;
  const position = document.createElement('span');
  position.setAttribute('aria-live','polite');
  function display(index) {
    current = (index + originals.length) % originals.length;
    const trigger = originals[current];
    image.src = trigger.href;
    image.alt = trigger.querySelector('img').alt;
    dialog.querySelector('p').textContent = trigger.closest('figure').querySelector('figcaption').innerText;
    position.textContent = (current+1)+' / '+originals.length;
    if (!dialog.open) {
      dialog.showModal();
      // The first button disables itself once the image loads. Keep keyboard focus inside the dialog.
      document.getElementById('closebox').focus({preventScroll:true});
    }
    if (image.complete && image.naturalWidth) resize(0);
  }
  originals.forEach((trigger,index) => trigger.addEventListener('click', event => {
    event.preventDefault();
    display(index);
  }));
  if (originals.length > 1) {
    function step(direction,label) {
      const button=document.createElement('button');
      button.type='button';
      button.textContent=direction>0?'→':'←';
      button.setAttribute('aria-label',label);
      button.title=label;
      button.addEventListener('click',()=>display(current+direction));
      return button;
    }
    const row = document.createElement('div');
    row.className='figure-switch';
    row.append(step(-1,tr('Previous figure','上一张图')),position,step(1,tr('Next figure','下一张图')));
    dialog.querySelector('.light-tools').insertBefore(row,document.getElementById('closebox'));
    dialog.addEventListener('keydown',e=>{
      if (zoom!==1 || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        display(current+(e.key==='ArrowRight'?1:-1));
      }
    });
  }
  document.getElementById('closebox').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}

function enableCitations() {
  const copy = document.getElementById('copy-cite');
  if (!copy) return;
  const section = copy.closest('details');
  const citation = section.querySelector('pre');
  function openCitation() {
    if (location.hash === '#cite') section.open = true;
  }
  window.addEventListener('hashchange', openCitation);
  openCitation();
  document.querySelector('a[href="#cite"]').addEventListener('click', () => section.open = true);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      copy.textContent = tr('Copied','已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = tr('Selected · Copy manually','已选中，请手动复制');
    }
    setTimeout(() => { copy.textContent = tr('Copy BibTeX','复制 BibTeX'); }, 2400);
  });
}


enablePublicationFilters();
enableFigures();
enableCitations();

function enableHomeTopics(){
  const box=document.querySelector('#home-works');
  if(!box)return;
  const buttons=[...box.querySelectorAll('[data-scope]')];
  const rows=[...box.querySelectorAll('[data-categories]')];
  const url=new URL(location.href);
  function filter(topic) {
    let count=0;
    for(const row of rows){
      row.hidden=topic!=='all'&&!row.dataset.categories.split(' ').includes(topic);
      if(!row.hidden) count++;
    }
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===topic)));
    document.getElementById('shown').textContent=count+tr(count===1?' work':' works',' 项成果');
    topic==='all'?url.searchParams.delete('topic'):url.searchParams.set('topic',topic);
    document.getElementById('locale').dataset.query=url.search;
    url.hash=location.hash;
    if(url.href!==location.href&&location.protocol.startsWith('http'))history.replaceState(null,'',url);
  }
  for(const button of buttons)button.onclick=()=>filter(button.dataset.scope);
  filter(buttons.find(b=>b.dataset.scope===url.searchParams.get('topic'))?.dataset.scope||'all');
}
enableHomeTopics();
