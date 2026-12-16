(() => {
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const GET=(k,defaultValue)=>{try{return localStorage.getItem('hy-'+k)||defaultValue}catch{return defaultValue}};
 const put=(k,v)=>{try{localStorage.setItem('hy-'+k,v)}catch{}};
 const os=matchMedia('(prefers-color-scheme:dark)');
 const root=document.documentElement;
 const theme=$('#theme-picker'),menu=$('#appearance'),nav=$('#navigation'),mobile=$('#hamburger');
 let choice=GET('theme','system');
 function apply(){
  root.dataset.theme=choice==='system'?(os.matches?'dark':'light'):choice;
  all('[data-theme-choice]').forEach(b=>b.setAttribute('aria-checked',String(choice===b.dataset.themeChoice)));
 }
 apply();os.addEventListener('change',apply);
 function close(){
  menu.hidden=true;
  theme.setAttribute('aria-expanded','false');
  mobile.setAttribute('aria-expanded','false');
  nav.classList.remove('open');
 }
 theme.onclick=()=>{
  const open=menu.hidden;close();
  if(open){menu.hidden=false;theme.setAttribute('aria-expanded','true');menu.querySelector('[aria-checked=true]').focus()}
 };
 menu.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  const b=all('[data-theme-choice]');
  b[(b.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:2))%3].focus();
 };
 all('[data-theme-choice]').forEach(b=>b.onclick=()=>{
  choice=b.dataset.themeChoice;put('theme',choice);apply();close();theme.focus();
 });
 mobile.onclick=()=>{
  const open=!nav.classList.contains('open');close();
  if(open){nav.classList.add('open');mobile.setAttribute('aria-expanded','true')}
 };
 document.addEventListener('click',e=>{if(!e.target.closest('.prefs'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!menu.hidden)theme.focus();close()}});
 if($('#print-cv'))$('#print-cv').onclick=()=>window.print();
 let toast;
 function notify(s){
  $('#notice').textContent=s;clearTimeout(toast);
  toast=setTimeout(()=>$('#notice').textContent='',2400);
 }
 all('[data-copy],[data-share]').forEach(btn=>btn.onclick=async()=>{
  const val=btn.dataset.copy||btn.dataset.share||location.href;
  try{await navigator.clipboard.writeText(val);notify(tr('Copied','已复制'))}
  catch{window.prompt(tr('Copy this text','请复制以下内容'),val)}
 });
 // Use stable data identifiers rather than translated labels to restore each view.
 const groups=['.map-mode','.angles','.pair-index','.route-anchors','.route-phase','.cube-list','.flood-phase','.village-switch','.switches','.pick-set','.material-list','.gr-controls'];
 const groupNodes=()=>all(groups.map(g=>'[data-widgets] '+g).join(','));
 const groupButtons=g=>[...g.querySelectorAll('button[aria-pressed]')];
 const inputs=()=>all('[data-widgets] select,[data-widgets] input');
 const getFields=()=>inputs().map(n=>n.type==='checkbox'?n.checked:n.value);
 const applyField=(n,v)=>{
  if(v==null)return;
  if(n.type==='checkbox')n.checked=v;else n.value=String(v);
  n.dispatchEvent(new Event(n.type==='range'?'input':'change',{bubbles:true}));
 };
 const parts=()=>all('main>*,[data-widgets]>section,[data-widgets]>div[id],.story-extra,.block-years,.home-paper:not([hidden]),.catalogue-row:not([hidden])');
 function snapshot(){
  const nodes=parts();
  const at=nodes.reduce((best,el)=>Math.abs(el.getBoundingClientRect().top-100)<Math.abs(best.getBoundingClientRect().top-100)?el:best,nodes[0]);
  const modal=$('#lightbox');
  return {route:root.dataset.route,lang:!chinese,section:nodes.indexOf(at),offset:at.getBoundingClientRect().top,fields:getFields(),
   toggles:groupNodes().map(g=>groupButtons(g).findIndex(b=>b.getAttribute('aria-pressed')==='true')),
   details:all('main details').map(x=>x.open),
   year:$('.year-track [aria-pressed=true]')?.textContent,
   angle:$('.cube-space')?.dataset.angle,video:$('video')?.currentTime,
   figure:modal?.open?all('[data-zoom]').findIndex(x=>x.href===modal.querySelector('img').src):-1};
 }
 const lang=$('#locale');
 lang.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const dest=new URL(lang.href);
  dest.search=lang.dataset.query??location.search;
  dest.hash=location.hash;
  put('lang',chinese?'en':'zh');
  try{sessionStorage.setItem('hy-switch',JSON.stringify(snapshot()))}catch{}
  location.assign(dest.href);
 });
 const storageKey='hy-switch';
 let state;
 try{state=JSON.parse(sessionStorage.getItem(storageKey));sessionStorage.removeItem(storageKey)}catch{}
 if(!state||state.route!==root.dataset.route||state.lang!==chinese)return;
 all('main details').forEach((n,i)=>n.open=!!state.details[i]);
 groupNodes().forEach((g,i)=>{
  const btn=groupButtons(g)[state.toggles[i]];
  if(btn&&btn.getAttribute('aria-pressed')!=='true')btn.click();
 });
 inputs().forEach((el,i)=>applyField(el,state.fields[i]));
 if(state.year)all('.year-track button').find(b=>b.textContent===state.year)?.click();
 if(state.angle)$('.cube-space')?.dispatchEvent(new CustomEvent('orientationrestore',{detail:state.angle}));
 if(state.video&&$('video'))$('video').currentTime=state.video;
 const scrollBack=()=>{
  const n=parts()[state.section];
  if(n)window.scrollBy(0,n.getBoundingClientRect().top-state.offset);
 };
 requestAnimationFrame(()=>requestAnimationFrame(scrollBack));
 document.fonts.ready.then(scrollBack);
 if(state.figure>=0)all('[data-zoom]')[state.figure]?.click();
})();
