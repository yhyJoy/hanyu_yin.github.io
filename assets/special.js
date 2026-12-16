/* Public figures provide the only values for the recovery comparison. */
(() => {
const tabGroup=(el,labels,active,onChange,label)=>{
 const group=document.createElement('div');
 group.className='pick-set';
 group.setAttribute('role','group');
 group.setAttribute('aria-label',label);
 for(const [i,title] of labels.entries()){
  const button=document.createElement('button');
  button.textContent=title;
  button.type='button';
  button.setAttribute('aria-pressed',String(active===i));
  button.onclick=()=>{
    for(const item of group.children)item.setAttribute('aria-pressed',String(button===item));
    onChange(i);
  };
  group.append(button);
 }
 el.append(group);
};
function cities(el,tabs,out){
 const labels=[tr('New York','纽约'),tr('San Francisco','旧金山')];
 const names=[tr('Aerial view','城市实景'),tr('Dominant façade material','主要立面材料')];
 const legend=['brick','concrete','glass','metal','stone','stucco','tile','wood','NA'];
 const zh=['砖','混凝土','玻璃','金属','石材','灰泥','瓷砖','木材','无记录'];
 const palette=['#eb3818','#999','#659dc1','#645690','#958772','#eba657','#268072','#965129','#ddd'];
 function draw(i){
  const base=el.dataset.base+(i?'sf':'nyc');
  out.innerHTML='<div class="aerials">'+names.map((name,j)=>'<figure><img src="'+base+(j?'-material':'')+'.webp" alt="'+labels[i]+' · '+name+'"><figcaption>'+name+'</figcaption></figure>').join('')+'</div><div class="material-key">'+legend.map((l,k)=>'<span><i style="background:'+palette[k]+'"></i>'+tr(l,zh[k])+'</span>').join('')+'</div>';
 }
 tabGroup(tabs,labels,0,draw,tr('City','城市'));draw(0);
}
function resilience(el,tabs,out,d){
 let pair=3,level=0;
 const severity=[tr('Mild','轻度'),tr('Moderate','中度'),tr('Severe','重度')];
 const focus=[0,1,0,1];
 const labels=tr(d.factors,d.factorsZh);
 function draw(){
  const [code,,,rows]=d.pairs[pair],values=rows[level];
  const factor=focus[pair],seq=rows.map(r=>(r[2*factor]/100).toFixed(2));
  const rowsHTML=labels.map((label,k)=>'<div class="fit-row"><span>'+label+'</span><div>'+[0,1].map(j=>{
   const value=values[2*k+j];
   return '<div class="fit-bar"><i style="width:'+value+'%"></i><b>'+(value/100).toFixed(2)+'</b></div>';
  }).join('')+'</div></div>').join('');
  out.innerHTML='<div class="fit-head"><b>'+code+' · R²</b><div><span>'+tr('All areas','全域夜光')+'</span><span>'+tr('Urban only','城区夜光')+'</span></div></div>'+rowsHTML+'<p class="callout">'+tr('For '+labels[factor].toLowerCase()+', the all-area R² changes from '+seq.join(' → ')+' across mild, moderate and severe flooding. These values measure fit across cities, not the amount of recovery.',labels[factor]+'在轻度、中度和重度受灾区与全域夜光指标的拟合优度 R² 依次为 '+seq.join(' → ')+'。该数值衡量跨城市的拟合程度，不能直接代表恢复量。')+'</p>';
 }
 tabGroup(tabs,d.pairs.map(p=>p[chinese?2:1]),pair,i=>{pair=i;draw()},tr('Resilience measure','韧性指标'));
 tabGroup(tabs,severity,level,i=>{level=i;draw()},tr('Flood severity','受灾程度'));draw();
}
function vision(el,tabs,out,d){
 const img=el.querySelector('.street-demo');
 const annotations=[
  '<path d="M248 471L625 322L641 531L484 640H264Z" fill="#4dbecc" fill-opacity=".27"/><circle cx="900" cy="97" r="62"/>',
  '<path d="M0 631 774 324 M255 526 276 645 M315 500 330 645 M359 481 373 645 M401 461 412 645 M438 447 451 645 M478 430 489 633 M505 420 518 612 M534 408 547 591 M559 397 570 574 M579 391 588 560 M598 381 609 545 M621 373 628 535 M465 645 896 344" stroke="#ffe3a2"/>',
  '<path d="M476 645 897 346 949 307 1018 260 1100 274V645Z" fill="#257bc6" fill-opacity=".55"/><path d="M0 0H730L719 196 476 221 238 253 10 303Z" fill="#ec995c" fill-opacity=".48"/><path d="M475 300 515 281 508 266Q516 242 544 250L554 284 626 336 592 353 548 332 551 407 481 407Z" fill="#37ceb0" fill-opacity=".65"/>',
  '<path d="M0 215H1100M0 430H1100M275 0V645M550 0V645M825 0V645" opacity=".7"/><rect x="276" y="216" width="273" height="213" fill="#568dd7" fill-opacity=".24" stroke-width="6"/>',
  '<path d="M635 314Q776 205 969 413 M939 364 969 413 916 400" stroke-dasharray="10 8"/><circle cx="534" cy="327" r="99"/><circle cx="980" cy="443" r="30"/>'
 ];
 function draw(i){
  const v=d.stages[i];
  img.querySelector('svg')?.remove();
  img.insertAdjacentHTML('beforeend','<svg viewBox="0 0 1100 645" preserveAspectRatio="none" fill="none" stroke="white" stroke-linejoin="round" stroke-width="4" aria-hidden="true">'+annotations[i]+'</svg>');
  out.innerHTML='<span class="tiny">'+(i+1)+' / 5 · '+tr(v[0],v[1])+'</span><h3>'+tr(v[2],v[3])+'</h3><p>'+tr(v[4],v[5])+'</p>';
 }
 tabGroup(tabs,d.stages.map(v=>tr(v[0],v[1])),0,draw,tr('Analysis method','分析方法'));draw(0);
}
for(const el of document.querySelectorAll('[data-special]')){
 const d=el.querySelector('.viz-data');
 ({cities,vision,resilience})[el.dataset.special](el,el.querySelector('.special-tabs'),el.querySelector('.special-content'),d?JSON.parse(d.textContent):null);
}
})();
