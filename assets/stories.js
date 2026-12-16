/* Study views are computed entirely from the page's embedded research data. */
(() => {
'use strict';
const $ = (node, selector) => node.querySelector(selector);
const $$ = (node, selector) => Array.from(node.querySelectorAll(selector));
const data = node => JSON.parse($(node,'.viz-data').textContent);
const svg = (vb,body,name) => `<svg viewBox="${vb}" role="group" aria-label="${name}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const dot = color => `<i class="ink-dot" style="--dot:${color}"></i>`;
const cap = s => s[0].toUpperCase()+s.slice(1);
const fixed = v => v.toFixed(1);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
// Retain the previous map's colours across year and phase changes.
function repaint(box,markup,selector,attribute) {
  const previous=new Map();
  if(!reduceMotion.matches){
    for(const shape of $$(box,selector)){
      const key=shape.closest('['+attribute+']').getAttribute(attribute);
      previous.set(key,getComputedStyle(shape).fill);
    }
  }
  box.innerHTML=markup;
  if(!previous.size)return;
  for(const shape of $$(box,selector)){
    const key=shape.closest('['+attribute+']').getAttribute(attribute);
    const from=previous.get(key),to=getComputedStyle(shape).fill;
    if(from&&from!==to)shape.animate([{fill:from},{fill:to}],{duration:390,easing:'ease-out'});
  }
}
const press = (el,index) => $$(el,'.switch-row button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
function bind(el,fn) {
  $$(el,'.switch-row button').forEach((btn,i)=>btn.onclick=()=>{press(el,i);fn(i)});
}
function player(btn,total,change,delay) {
  let id;
  const title=btn.textContent;
  function stop(){clearInterval(id);id=null;btn.textContent=title;btn.classList.remove('running')}
  btn.onclick=()=>{
    if(id){stop();return}
    let frame=0;
    change(frame);
    btn.classList.add('running');btn.textContent='Pause';
    id=setInterval(()=>{change(++frame);if(frame===total-1)stop()},delay)
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return stop;
}
function photoSwap(img,url,alt){
  img.src=url;img.alt=alt;
  if(!reduceMotion.matches) img.animate([{opacity:.55},{opacity:1}],{duration:230});
}
const mats={brick:'#be5337',concrete:'#768da5',glass:'#2d66ab',metal:'#334256',stone:'#846550',stucco:'#e6ac52',tile:'#18877f',wood:'#944433',other:'#996ca9'};
const tint = (hex,f) => 'rgb('+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*f)).join(',')+')';
const point = a=>a.map(v=>v.toFixed(1)).join(',');
function district(d,selected,year,plan=false,mini=false) {
  const project=([x,y],h=0)=>plan?[x,y]:[x*.962-y*.274,(x*.274+y*.962)*.70-h*.64];
  const buildings=(d.visible||d.buildings).flatMap(b=>b.shapes.map(ring=>{
    const h=plan?0:Math.min(b.height,110);
    const base=ring.map(p=>project(p)),roof=ring.map(p=>project(p,h));
    const front=Math.max(...base.map(p=>p[1]));
    const material=year?b.years[year]:Object.values(b.years).at(-1);
    const color=mats[material]||'#d6dfe7',active=b.id===selected;
    const edge=active?'#112a46':material?'#ffffff99':'#a9bac9';
    let walls='';
    if(!plan) {
      const sides=ring.map((_,i)=>{
        const j=(i+1)%ring.length;
        const dx=base[j][0]-base[i][0],dy=base[j][1]-base[i][1];
        const shade=.71+.14*dx*dy/(dx*dx+dy*dy+.001)*2;
        return [base[i][1]+base[j][1],`<path fill="${tint(color,shade)}" d="M${[base[i],base[j],roof[j],roof[i]].map(point).join('L')}Z"/>`];
      });
      walls=sides.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
    }
    const label=tr('Building #','建筑 #')+b.id+' · '+(material?materialName(material):tr('No displayed observation','无显示记录'));
    return {front,active,roof,base,html:`<g data-building="${b.id}" data-active="${!!Object.keys(b.years).length}" aria-label="${label}" stroke-linejoin="round"><title>${label}</title>${walls}<path fill="${color}" stroke="${edge}" stroke-width="${active?1.6:.43}" d="M${roof.map(point).join('L')}Z"/></g>`};
  })).sort((a,b)=>a.front-b.front);
  const focus=buildings.find(v=>v.active);
  let marker='';
  if(focus&&!mini){
    const [x,y]=focus.roof.reduce(([x,y],p)=>[x+p[0]/focus.roof.length,y+p[1]/focus.roof.length],[0,0]);
    const bounds=buildings.flatMap(b=>b.roof.map(p=>p[0]));
    const dx=Math.max(Math.min(...bounds)+24,Math.min(x,Math.max(...bounds)-24))-x;
    marker=`<g class="block-pin" transform="translate(${x} ${y})" pointer-events="none"><circle r="4.2" fill="#132c49" stroke="white" stroke-width="1.5"/><path d="M0 -3V-19" stroke="#132c49" stroke-width="1.7"/><g transform="translate(${dx} 0)"><rect x="-30" y="-35" width="60" height="17" rx="4" fill="#132c49"/><text text-anchor="middle" fill="white" y="-23" font-size="10" font-weight="700">#${selected}</text></g></g>`;
  }
  const points=buildings.flatMap(b=>[...b.base,...b.roof]);
  const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
  const left=Math.min(...xs)-7,top=Math.min(...ys)-38;
  const view=[left,top,Math.max(...xs)-left+7,Math.max(...ys)-top+7].join(' ');
  return svg(view,buildings.map(x=>x.html).join('')+marker,tr('Building footprints','建筑轮廓'));
}
const materialName=key=>tr(cap(key),({brick:'砖',concrete:'混凝土',glass:'玻璃',metal:'金属',stone:'石材',stucco:'灰泥',tile:'瓷砖',wood:'木材',other:'其他'})[key]);
function buildingView(el,config) {
  const city=$(el,'#district-city'),area=$(el,'#district-area'),kind=$(el,'#district-kind');
  const choice=$(el,'.building-choice select'),canvas=$(el,'.block-canvas'),track=$(el,'.year-track');
  const mode=$(el,'.map-mode'),run=$(el,'.run');
  let d,records,years,id,year=null,plan=false,timer;
  const changed=b=>new Set(Object.values(b.years)).size===2;
  function stop(){
    clearInterval(timer);timer=null;run.textContent=tr('Play years','逐年播放');
    run.classList.remove('running');
  }
  function loadCity(){
    const selected=config.cities.find(c=>c.name===city.value);
    area.innerHTML=selected.areas.map((_,i)=>'<option value="'+i+'">'+tr('Area ','片区 ')+String.fromCharCode(65+i)+'</option>').join('');
    loadArea();
  }
  function loadArea(){
    const selected=config.cities.find(c=>c.name===city.value);
    d=selected.areas[+area.value];
    const [lon,lat]=d.lngLat;
    $(el,'.block-centre').textContent=(chinese?selected.zh:selected.name)+' · '+Math.abs(lat).toFixed(4)+'°'+(lat<0?'S':'N')+'  '+Math.abs(lon).toFixed(4)+'°'+(lon<0?'W':'E');
    loadRecords();
  }
  function loadRecords(){
    stop();
    const all=d.buildings.filter(b=>Object.keys(b.years).length);
    const changes=all.filter(changed).length;
    $(el,'.block-count').textContent=tr((all.length-changes)+' consistent · '+changes+' with one change',(all.length-changes)+' 栋持续一致 · '+changes+' 栋仅变化一次');
    records=all.filter(b=>kind.value==='all'||changed(b)===(kind.value==='once')).sort((a,b)=>a.id-b.id);
    const ids=new Set(records.map(b=>b.id));
    d.visible=d.buildings.map(b=>ids.has(b.id)?b:{...b,years:{}});
    years=[...new Set(records.flatMap(b=>Object.keys(b.years)))].sort();
    track.innerHTML=years.map(y=>'<button type="button">'+y+'</button>').join('');
    choice.innerHTML=records.map(b=>'<option value="'+b.id+'">#'+b.id+'</option>').join('');
    year=null;
    id=ids.has(d.default)?d.default:records.reduce((a,b)=>Object.keys(a.years).length>=Object.keys(b.years).length?a:b).id;
    draw();
  }
  function select(x){
    if(!records.some(b=>b.id===x))return;
    stop();id=x;draw();
  }
  function draw(){
    const selected=records.find(b=>b.id===id);
    const values=Object.entries(selected.years);
    const labels=records.map(b=>year?b.years[year]:Object.values(b.years).at(-1)).filter(Boolean);
    choice.value=String(id);press(mode,year?1:0);
    $(el,'.map-date').textContent=(year||tr('Latest per building','各栋最近观测'))+' · '+labels.length+tr(' shown',' 栋着色');
    repaint(canvas,district(d,id,year,plan),'g[data-building] path:last-child','data-building');
    $(el,'.block-legend').innerHTML=Object.keys(mats).filter(k=>labels.includes(k)).map(k=>'<span>'+dot(mats[k])+materialName(k)+'</span>').join('')+'<span>'+dot('#d6dfe7')+tr('Outside selection / missing','未入选或缺测')+'</span>';
    $$(track,'button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===year)));
    const index=values.findIndex(v=>v[1]!==values[0][1]);
    $(el,'.history').innerHTML=values.map(([y,m],i)=>
      '<button type="button" data-year="'+y+'" class="'+(i===index?'transition-at':'')+'" aria-pressed="'+(y===year)+'"><span>'+y+'</span>'+dot(mats[m])+materialName(m)+'</button>').join('');
    let note;
    if(index<0) note=tr(values.length+' observations, all '+values[0][1]+'.',values.length+' 次观测均为'+materialName(values[0][1])+'。');
    else{
      const [before,old]=values[index-1],[after,now]=values[index];
      note=tr('The label changed from '+old+' to '+now+' between '+before+' and '+after+'. All '+(values.length-index)+' observations from '+after+' agree.',before+' 至 '+after+' 年间，标签从'+materialName(old)+'变为'+materialName(now)+'。自 '+after+' 年起，'+(values.length-index)+' 次观测一致。');
    }
    if(year&&!selected.years[year])note=tr('No record for this building in '+year+'. ',year+' 年该栋无记录。')+note;
    $(el,'.building-note').textContent=note;
    const share=new URL(location.href);
    share.hash='timeline';
    share.search=new URLSearchParams({city:city.value,area:area.value,filter:kind.value,building:String(id),year:year||'',view:plan?'plan':'3d'}).toString();
    $(el,'.share-block').dataset.share=share.href;
    const active=$(el,'.history button[aria-pressed="true"]');
    if(active){
      const h=active.parentElement;
      h.scrollTop+=active.getBoundingClientRect().top-h.getBoundingClientRect().top-(h.clientHeight-active.offsetHeight)/2;
    }
  }
  city.onchange=loadCity;
  area.onchange=loadArea;
  kind.onchange=loadRecords;
  run.onclick=()=>{
    if(timer){stop();return}
    run.textContent=tr('Pause','暂停');run.classList.add('running');
    let i=0;year=years[0];draw();
    timer=setInterval(()=>{year=years[++i];draw();if(i===years.length-1)stop()},1250);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});


  canvas.onclick=e=>{const b=e.target.closest('[data-building]');if(b)select(+b.dataset.building)};
  choice.onchange=()=>select(+choice.value);
  $$(el,'.building-choice button').forEach((b,i)=>b.onclick=()=>{
    const j=records.findIndex(x=>x.id===id);
    select(records[(j+(i?1:-1)+records.length)%records.length].id)
  });
  bind(mode,i=>{stop();year=i?(year||years[0]):null;draw()});
  bind($(el,'.angles'),i=>{plan=!!i;draw()});
  track.onclick=e=>{if(e.target.matches('button')){stop();year=e.target.textContent;draw()}};
  $(el,'.history').onclick=e=>{const btn=e.target.closest('button');if(btn){stop();year=btn.dataset.year;draw();$(el,'[data-year="'+year+'"]').focus({preventScroll:true})}};
  function pair(i){
    const item=config.pairs[i];
    $$(el,'.facade-pair figure').forEach((fig,j)=>{
      const s=(j?'After · ':'Before · ')+item.labels[j];
      photoSwap($(fig,'img'),el.dataset.folder+item.images[j],s);
      $(fig,'figcaption').textContent=s;
    });
  }
  bind($(el,'.pair-index'),pair);pair(2);
  const q=new URLSearchParams(location.search);
  function option(select,key){
    if(Array.from(select.options).some(o=>o.value===q.get(key)))select.value=q.get(key);
  }
  option(city,'city');option(kind,'filter');loadCity();
  if(q.has('area')){option(area,'area');loadArea()}
  if(q.get('view')==='plan'){plan=true;press($(el,'.angles'),1)}
  if(years.includes(q.get('year')))year=q.get('year');
  if(records.some(b=>b.id===Number(q.get('building'))))id=Number(q.get('building'));
  if(q.has('city'))draw();
}
function scaleBar(x,y,length,size){
  return `<g transform="translate(${x},${y})" fill="#405569" font-size="${size}" font-weight="620" pointer-events="none"><text x="0" y="0">100 km</text><path d="M0 4v5h${length}v-5" stroke="#405569" stroke-width="2" fill="none"/></g>`;
}
const routeColors=['#1e69aa','#c56837'];
function graph(d,anchor,phase,side,focus,mini=false){
  const lines=d.scenarios[anchor][side].slice(0,phase+1).flat();
  const set=new Set([anchor,...lines.flat()]);
  const col=routeColors[side],coord=k=>d.cities[k].slice(1);
  const face=side?'#f6dabd':'#c2def2';
  let html=Object.entries(d.regions).map(([k,o])=>{
    const fill=set.has(k)?face:'#e8edf1';
    return `<path class="city-extent" data-city-key="${k}" d="${o.path}" fill-rule="evenodd" fill="${fill}" stroke="#899eaf" stroke-width=".82" stroke-linejoin="round"><title>${d.cities[k][0]}</title></path>`;
  }).join('');
  html+=scaleBar(437,522,d.geometrySource.km100,19);
  for(const [a,b] of lines){
    html+=`<path d="M${coord(a)}L${coord(b)}" fill="none" stroke="${col}" stroke-width="${mini?7:4.2}" stroke-linecap="round"/>`;
  }
  const namesToShow=new Set([anchor,focus,'HF','SH','HZ','WZ','YC','AQ']);
  const placed=[];
  const offsets={SH:[15,-11,'start'],HZ:[-16,25,'end'],HF:[-8,-22,'middle'],AQ:[-3,32,'middle'],WZ:[-16,29,'end'],YC:[0,-22,'middle'],NJ:[0,-24,'middle']};
  const nameBox={};
  for(const k of [focus,anchor,'SH','HZ','HF','AQ','WZ','YC']){
    if(!k||nameBox[k]||mini)continue;
    const [title,x,y]=d.cities[k];
    const [dx,dy,align]=offsets[k]||[0,-21,'middle'];
    const length=chinese?d.regions[k].name.length*22:title.length*12;
    const left=Math.max(410,Math.min(980-length,x+dx-(align==='middle'?length/2:align==='end'?length:0)));
    const bottom=y+dy;
    if(k!==anchor&&placed.some(([l,r,b])=>l<left+length+4&&r>left-4&&Math.abs(b-bottom)<27))continue;
    nameBox[k]=[left+length/2,bottom];
    placed.push([left,left+length,bottom]);
  }
  for(const [k,[name,x,y]] of Object.entries(d.cities)){
    const on=set.has(k),mark=anchor===k;
    const ink=mark?'#142841':on?col:'#a7b6c6';
    const show=namesToShow.has(k)&&nameBox[k];
    const [tx,ty]=nameBox[k]||[x,y];
    html+=`<g data-city="${k}"><title>${name} · ${on?'Included':'Outside group'}</title>
       ${focus===k?`<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#192e46" stroke-width="2.4" stroke-dasharray="5 3"/>`:''}
       <circle cx="${x}" cy="${y}" r="${(mark?12:on?8:5)*(mini?1.55:1)}" fill="${ink}" stroke="white" stroke-width="2"/>
       ${!mini&&show?`<text x="${tx}" y="${ty}" text-anchor="middle" fill="${on?'#192e46':'#607289'}" font-size="21" stroke="#f6f9fc" paint-order="stroke" stroke-width="5" font-weight="${mark?800:600}">${name}</text>`:''}
       <circle cx="${x}" cy="${y}" r="9" fill="transparent"/></g>`;
  }
  return {set,view:svg('399 20 592 577',html,'Group starting in '+d.cities[anchor][0])};
}
function networkView(el,d){
  const anchors=Object.keys(d.scenarios);
  let anchor=anchors[0],phase=2,focus='WZ',previousAnchor;
  const name=k=>d.cities[k][0];
  const phases=$(el,'.route-phase');
  const finder=$(el,'.find-city select');
  finder.innerHTML=Object.keys(d.cities).sort((a,b)=>name(a).localeCompare(name(b))).map(k=>`<option value="${k}">${name(k)}</option>`).join('');
  finder.onchange=()=>{stop();focus=finder.value;draw()};
  const stop=player($(el,'.run'),3,i=>{phase=i;focus=null;draw()},1750);
  bind($(el,'.route-anchors'),i=>{stop();anchor=anchors[i];focus=null;draw()});
  bind(phases,i=>{stop();phase=i;focus=null;draw()});
  function draw(){
    press(phases,phase);
    if(!focus){
      const suggested={HZ:['JX','SH','WZ'],HF:['AQ','AQ','AQ'],SH:['SZ','YC','YC'],NJ:['CZ','HF','YC']};
      focus=suggested[anchor][phase];
    }
    finder.value=focus;
    const maps=[0,1].map(i=>graph(d,anchor,phase,i,focus));
    const [a,b]=maps.map(m=>m.set);
    const only=[[...a].filter(x=>!b.has(x)),[...b].filter(x=>!a.has(x))];
    const shared=a.size-only[0].length;
    $$(el,'.route-map').forEach((box,i)=>{
      const selector='path[stroke-linecap]';
      const existing=new Set(previousAnchor===anchor?$$(box,selector).map(p=>p.getAttribute('d')):[]);
      box.innerHTML=maps[i].view;
      if(reduceMotion.matches||!previousAnchor)return;
      for(const path of $$(box,selector)){
        if(existing.has(path.getAttribute('d')))continue;
        const length=path.getTotalLength();
        path.style.strokeDasharray=String(length);
        path.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:520,easing:'ease-out'});
      }
    });
    previousAnchor=anchor;
    $(el,'.route-key').innerHTML=`<span>${dot('#142841')}${name(anchor)} · start</span><span>${dot('#a7b6c6')}Outside group</span><strong>${shared} of ${a.size} cities in common</strong>`;
    const chosen=focus;
    const msg=a.has(chosen)?(b.has(chosen)?'is included by both strategies.':'appears only in the cooperation strategy.'):(b.has(chosen)?'appears only in the distance strategy.':'is outside both groups.');
    $(el,'.route-result').innerHTML=`<strong>${name(chosen)}</strong> ${msg} With ${a.size} cities in each group, the strategies differ on ${only[0].length} ${only[0].length===1?'partner':'partners'}.`;
    $(el,'.differences').innerHTML=only.map((row,i)=>`<div><b style="color:${routeColors[i]}">${i?'Distance only':'Cooperation only'}</b><div>${row.map(k=>`<button type="button" data-city="${k}" aria-pressed="${focus===k}">${name(k)}</button>`).join('')||'None'}</div></div>`).join('');
  }
  el.addEventListener('click',e=>{
    const t=e.target.closest('[data-city],[data-city-key]');if(!t)return;
    const wasButton=t.tagName==='BUTTON';stop();focus=t.dataset.city||t.dataset.cityKey;draw();
    if(wasButton)$(el,'.differences button[aria-pressed=true]')?.focus({preventScroll:true});
  });
  draw();
}
function landView(el,d){
  const host=$(el,'.cube-space');
  let selected=4,yaw=-.53,pitch=.43,start=null,moved=false;
  const types=$(el,'.cube-list');
  const axes=['CO₂','LST','PM₂.₅'];
  const names=[tr('CO₂ emissions','CO₂ 排放'),tr('Surface temp.','地表温度 LST'),tr('PM₂.₅','PM₂.₅ 浓度')];
  const arrow=v=>v>0?'↑':'↓';
  const place=item=>tr(item.city,item.cityZh)+' · '+tr(item.site,item.siteZh);
  const title=i=>tr('Type ','类型 ')+(i+1)+' · '+place(d.cases[i])+' · '+tr(d.cases[i].title,d.cases[i].titleZh);
  const photo=$(el,'.land-photo'), slider=$(photo,'input');
  const slices=$$(el,'.image-controls button');
  const captions=$$(photo,'.photo-label');
  function divide(){
    const v=Number(slider.value);
    photo.style.setProperty('--split',v+'%');
    photo.classList.toggle('single-frame',v===0||v===100);
    captions[0].hidden=v<27;
    captions[1].hidden=v>73;
    slider.setAttribute('aria-valuetext',tr('Before '+v+'%, after '+(100-v)+'%','变化前 '+v+'%，变化后 '+(100-v)+'%'));
    slices.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.split==='50'?v>0&&v<100:Number(btn.dataset.split)===v)));
  }
  slider.addEventListener('input',divide);
  for(const b of slices)b.onclick=()=>{slider.value=b.dataset.split;divide()};
  divide();
  $$(types,'button').forEach((b,i)=>{b.title=title(i);b.setAttribute('aria-label',title(i))});
  const choices=$(el,'.cube-choices');
  choices.innerHTML=names.map((name,i)=>'<div role="group" aria-label="'+name+'"><b>'+name+'</b><div class="axis-buttons">'+[-1,1].map(v=>'<button type="button" data-axis="'+i+'" data-direction="'+v+'">'+arrow(v)+' '+(v<0?tr('Fall','下降'):tr('Rise','上升'))+'</button>').join('')+'</div></div>').join('');
  for(const btn of choices.querySelectorAll('button'))btn.onclick=()=>{
    const signs=d.cases[selected].signs.slice();
    signs[Number(btn.dataset.axis)]=Number(btn.dataset.direction);
    pick(d.cases.findIndex(t=>t.signs.every((x,j)=>x===signs[j])));
  };
  function cube(){
    host.dataset.angle=JSON.stringify([yaw,pitch]);
    const rotate=([z,x,y])=>{
      const depth=z*Math.cos(yaw)-x*Math.sin(yaw);
      return [200+82*(x*Math.cos(yaw)+z*Math.sin(yaw)),175+82*(depth*Math.sin(pitch)-y*Math.cos(pitch)),depth*Math.cos(pitch)+y*Math.sin(pitch)]
    };
    const nodes=d.cases.map((t,i)=>({i,p:rotate(t.signs),v:t.signs}));
    const line=p=>point(p.slice(0,2));
    const tiles=[];
    for(const [bit,a,b] of [[1,2,4],[2,1,4],[4,1,2]])for(const root of [0,bit]){
      const face=[root,root+a,root+a+b,root+b].map(i=>nodes[i].p);
      const z=face.reduce((s,p)=>s+p[2],0)/4;
      tiles.push({z,view:`<path d="M${face.map(line).join('L')}Z" stroke="${z>0?'#7e9fbd':'#adc4da'}" fill="${z>0?'#c4d8ec':'#f1f6fa'}" fill-opacity=".24" stroke-width="1.35" ${z<0?'stroke-dasharray="4 4"':''}/>`});
    }
    let body=tiles.sort((a,b)=>a.z-b.z).map(f=>f.view).join('');
    const p=nodes[selected].p;
    body+=`<path d="M200 175L${line(p)}" stroke="#b45b33" stroke-dasharray="4 4" stroke-width="1.8"/><circle cx="200" cy="175" r="3" fill="#b45b33"/>`;
    for(const [i,bit] of [2,1,4].entries()){
      const target=nodes[selected^bit].p;
      body+=`<path d="M${line(p)}L${line(target)}" stroke="#b66136" stroke-width="2.1" stroke-linecap="round" opacity=".8"/>`;
      const x=(p[0]+target[0])*.5,y=(p[1]+target[1])*.5;
      body+=`<text x="${x}" y="${y+5}" text-anchor="middle" fill="#723619" font-weight="700" font-size="14" stroke="#f4f7fb" paint-order="stroke" stroke-width="6">${axes[i]} ${arrow(nodes[selected].v[i])}</text>`;
    }
    for(const {i,p} of nodes.sort((a,b)=>a.p[2]-b.p[2])){
      const on=i===selected;
      body+=`<g data-corner="${i}" transform="translate(${line(p)})"><title>${title(i)}</title>
      <circle r="22" fill="transparent"/><circle r="${on?19:15}" stroke="${on?'#f4c7a9':'#7b9aba'}" stroke-width="${on?5:1.5}" fill="${on?'#ad4922':p[2]>0?'#255789':'#fff'}"/>
      <text text-anchor="middle" y="5" font-size="15" font-weight="750" fill="${on||p[2]>0?'white':'#234f76'}">${i+1}</text></g>`
    }
    host.innerHTML=svg('0 0 400 350',body,tr('Environmental change types. Drag to rotate or choose type buttons below.','三维环境变化模型，可拖动旋转或用下方按钮选择类型。'));
  }
  function pick(i){
    selected=i;
    const item=d.cases[i];press(types,i);
    $(el,'.case-id').textContent=tr('Type ','类型 ')+(i+1)+' / 8';
    $(el,'.case-head h3').textContent=place(item);
    $(el,'.case-note').textContent=tr(item.observations,item.observationsZh);
    slider.setAttribute('aria-label',place(item)+tr(' · before and after',' · 拖动对比变化前后'));
    for(const [idx,key] of ['before','after'].entries()){
      const img=$(photo,'.photo-'+key);
      photoSwap(img,el.dataset.folder+item.images[idx],place(item)+' · '+captions[idx].textContent);
    }
    for(const btn of choices.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(item.signs[Number(btn.dataset.axis)]===Number(btn.dataset.direction)));
    cube();
  }
  host.onpointerdown=e=>{
    if(e.button!==0)return;
    start={x:e.clientX,y:e.clientY,yaw,pitch,index:e.target.closest('[data-corner]')?.dataset.corner};
    moved=false;host.setPointerCapture(e.pointerId);
  };
  host.onpointermove=e=>{
    if(!start)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!moved&&Math.hypot(dx,dy)<4)return;
    moved=true;yaw=start.yaw+dx*.012;pitch=Math.max(-1.3,Math.min(1.3,start.pitch+dy*.011));cube();
  };
  host.onpointerup=()=>{if(start&&!moved&&start.index!==undefined)pick(+start.index);start=null};
  host.onpointercancel=()=>start=null;
  host.addEventListener('orientationrestore',e=>{[yaw,pitch]=JSON.parse(e.detail);cube()});
  $(el,'.reset-view').onclick=()=>{yaw=-.53;pitch=.43;cube()};

  bind(types,pick);pick(selected);
}
const floodColors=[
 ['#f7fafc','#d4e7f7','#96bfdf','#477fae','#163e75'],
 ['#273e71','#345b96','#417eb2','#7eafce','#c0dae9','#f9e8c9','#f4c487','#ec995c','#d96a41','#ae4223','#f8fafc']
];
const counts=['0','1–9','10–100','100–300','>300'];
const scores=['−1 to −0.8','−0.8 to −0.6','−0.6 to −0.4','−0.4 to −0.2','−0.2 to 0','0 to 0.2','0.2 to 0.4','0.4 to 0.6','0.6 to 0.8','0.8 to 1','No score'];
function floodMap(d,step,key,active,mini=false){
  const kind=key?'tone':'posts',colors=floodColors[key];
  const shape=i=>{
    const city=d.regions[i],value=city[kind][step],on=active===i&&!mini;
    const title=city.name+' · '+(key?scores:counts)[value];
    return `<path data-area="${i}" d="${city.path}" fill-rule="evenodd" fill="${colors[value]}" stroke="${on?'#142841':'#91a8bc'}" stroke-width="${on?3.5:1.1}" stroke-linejoin="round"><title>${title}</title></path>`;
  };
  const r=d.regions[active];
  const x=r.center[0],y=r.center[1];
  const badge=`<g pointer-events="none"><circle cx="${x}" cy="${y}" r="6" fill="#152941" stroke="white" stroke-width="2.5"/>
  <text x="${Math.min(344,Math.max(62,x))}" y="${y-13}" text-anchor="middle" paint-order="stroke" stroke="#f9fbff" stroke-width="5" fill="#152941" font-weight="700" font-size="21">${r.name}</text></g>`;
  const base=scaleBar(300,390,d.geometrySource.km100,15);
  return svg('-3 0 418 419',base+d.regions.map((_,i)=>i===active?'':shape(i)).join('')+shape(active)+(mini?'':badge),key?'Comment sentiment score':'Number of posts');
}
function floodView(el,d){
  let step=2,active=d.regions.findIndex(r=>r.name==='Tangshan');
  const cities=$(el,'.flood-summary select');
  cities.innerHTML=d.regions.map((r,i)=>`<option value="${i}">${r.name}</option>`).join('');
  function draw(){
    const region=d.regions[active];cities.value=String(active);
    $$(el,'.flood-map').forEach((m,i)=>repaint(m,floodMap(d,step,i,active),'[data-area]','data-area'));
    $$(el,'.scale-bar').forEach((s,i)=>{
      const pal=floodColors[i].slice(0,i?10:5),scale=i?scores:counts;
      s.innerHTML=`<div>${pal.map((c,n)=>`<i style="background:${c}" title="${scale[n]}"></i>`).join('')}</div><div>${(i?['−1 Negative','0','Positive +1']:['0','1–9','10–100','100–300','>300']).map(t=>`<span>${t}</span>`).join('')}</div>`;
    });
    $(el,'.phase-table').innerHTML=`<div><b>Stage</b><b>Posts</b><b>Sentiment</b></div>`+['Before','Early','Late'].map((stage,i)=>`<button type="button" aria-pressed="${step===i}"><b>${stage}</b><span>${counts[region.posts[i]]}</span><span>${scores[region.tone[i]]}</span></button>`).join('');
    $$(el,'.phase-table button').forEach((button,i)=>button.onclick=()=>{step=i;press($(el,'.flood-phase'),step);draw();$$(el,'.phase-table button')[i].focus({preventScroll:true})});
    const p=region.posts,t=region.tone;
    let sentence=p[2]<p[1]?'Post volume moved into a lower range':p[2]===p[1]?'Post volume stayed in the same range':'Post volume rose';
    sentence+=t[2]===10||t[1]===10?'. A sentiment score is missing for one stage.':t[2]>t[1]?', while sentiment moved higher.':t[2]<t[1]?', and sentiment moved lower.':'. Sentiment stayed in the same range.';
    $(el,'.city-flood-note').textContent='Early to late · '+sentence;
    const info=$(el,'.flood-reading');
    if(step===0){info.textContent='Before the flood, several cities had too few comments for a sentiment score. Select a flood stage to compare discussion with night-time light loss.';return}
    const [score,vol]=d.metrics.map(m=>m[step===1?'early':'late']);
    info.innerHTML=`<strong>${step===1?'Early':'Late'} flood · Regional light loss</strong> ${step===1?'Neither association reached the 0.05 significance level.':'Greater light loss was associated with lower sentiment. The link to post volume was weaker.'}
    <div class="r-values"><span>Sentiment <b>r = ${score[0]}</b> · p = ${score[1]}</span><span>Log post count <b>r = ${vol[0]}</b> · p = ${vol[1]}</span></div>`;
  }
  cities.onchange=()=>{active=+cities.value;draw()};
  $(el,'.flood-maps').onclick=e=>{const area=e.target.closest('[data-area]');if(area){active=+area.dataset.area;draw()}};
  bind($(el,'.flood-phase'),i=>{step=i;draw()});
  function villages(i){
    const [, ...values]=d.villages[i];
    $(el,'.village-bars').innerHTML='<div><b>Area</b><b>Light lost</b><b>Recovery</b></div>'+values.map(([name,loss,days])=>`<div><b>${name}</b><span><i style="width:${loss/60*100}%"></i>${fixed(loss)}%</span><span><i style="width:${days*5}%"></i>${fixed(days)} days</span></div>`).join('');
    $(el,'.village-reading').textContent=[
      'Miyun lost 54.7% of its light and recovered in 8 days. Dongcheng lost 31.9% and took 10.5 days.',
      'Beichen lost half its light and recovered in 5 days. Binhai lost a smaller share and took 18.5 days.',
      'Zhuozhou lost nearly 60% of its light and recovered in 4.8 days. Lianchi lost 45% and took 12.7 days.'
    ][i];
  }
  bind($(el,'.village-switch'),villages);villages(2);draw();
}
for(const el of document.querySelectorAll('[data-story]')){
  ({buildings:buildingView,land:landView,networks:networkView,flood:floodView})[el.dataset.story](el,data(el));
}
for(const el of document.querySelectorAll('[data-story-mini]')){
  const kind=el.dataset.storyMini;
  if(kind==='land')continue;
  const d=data(el);
  $(el,'.mini-scene').innerHTML=kind==='buildings'?district(d,null,null,false,true):
      [0,1].map(i=>kind==='networks'?graph(d,'HZ',2,i,null,true).view:floodMap(d,1,i,0,true)).join('');
}
})();

