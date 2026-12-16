/* The plots operate only on original plates and published aggregates. */
(()=>{
'use strict';
const t=tr;
const num=x=>Number(x).toLocaleString('en-US');
const data=el=>JSON.parse(el.querySelector('.viz-data').textContent);
function tabs(container,caption,items,index,fn){
 const row=document.createElement('div');
 row.className='focus-switch';
 const label=document.createElement('b');
 label.textContent=caption;
 const group=document.createElement('div');
 group.setAttribute('role','group');group.setAttribute('aria-label',caption);group.className='pick-set';
 const switches=items.map((text,i)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=text;
  b.setAttribute('aria-pressed',String(i===index));
  b.onclick=()=>{
   for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn===b));
   fn(i);
  };
  group.append(b);return b;
 });
 row.append(label,group);container.append(row);
 return switches;
}
function deployment(root,d,deck,body){
 let count=0,include=1,time=0;
 const options=[100,207,400,1015];
 tabs(deck,t('Devices','投放数量'),options.map(n=>num(n)+t(' AEDs',' 台')),count,i=>{count=i;draw()});
 const hospitals=tabs(deck,t('Existing hospitals','现有医院'),[t('Exclude','不计入'),t('Account for','计入')],include,i=>{include=i;draw()});
 tabs(deck,t('Compare coverage within','比较社区覆盖率'),[t('4 minutes','4 分钟'),t('15 minutes','15 分钟')],time,i=>{time=i;draw()});
 function draw(){
  const limit=[100,400].includes(options[count]);
  hospitals[0].closest('.focus-switch').hidden=!limit;
  const row=d.scenarios.find(s=>s.sites===options[count]&&(!limit||s.hospitals===!!include));
  const other=d.scenarios.find(s=>s!==row&&s.model===row.model&&(limit?row.sites===s.sites:true));
  const metric=time?'at15':'at4';
  const diff=(row[metric]-other[metric]);
  const caption=limit?t('Maximise coverage with a fixed budget (MCLP)','固定设备数量，尽可能扩大覆盖范围（MCLP）'):t('Cover all candidate points with as few sites as possible (LSCP)','用尽量少的设备覆盖全部候选点（LSCP）');
  const label=s=>s.hospitals===null?num(s.sites)+t(' devices',' 台'):s.hospitals?t('With hospitals','计入医院'):t('Without hospitals','未计入医院');
  const rows=[row,other].sort((a,b)=>a.sites-b.sites||Number(a.hospitals)-Number(b.hospitals));
  const bars=(key,mins)=>`<div class="aed-set ${key===metric?'emphasised':''}"><h4>${mins}${t('-minute community coverage',' 分钟社区覆盖率')}</h4>${rows.map(s=>`<div class="aed-bar ${s===row?'chosen':''}"><span>${label(s)}</span><i><em style="width:${s[key]}%"></em></i><b>${s[key].toFixed(1)}%</b></div>`).join('')}</div>`;
  const delta=t((diff>0?'+':'−')+Math.abs(diff).toFixed(1)+' percentage points',(diff>0?'提高 ':'降低 ')+Math.abs(diff).toFixed(1)+' 个百分点');
  const context=limit?t('Both scenarios use '+num(row.sites)+' devices. Only the treatment of existing hospitals changes.','两种方案同为 '+num(row.sites)+' 台，仅改变是否计入已有医院。'):t('The candidate pool and the radius both change between the two scenarios. The gap cannot be attributed to device count alone.','两个方案的候选集合与服务半径也发生了变化，差距不能单独归因于台数。');
  const fig=limit?5:4;
  const panel=fig+(row.radius===3?'a':'b');
  const view=t('View Wuhan placement map · Fig. ','查看武汉布点图 · 原文图 ')+panel+(limit?(include?t(' (right)',' 右图'):t(' (left)',' 左图')):'');
  const place=limit?(include
   ?(row.sites===100?t('In central Wuhan, the paper reports 93.6% coverage within 15 minutes. Jiangxia and Huangpi still had service gaps.','论文另外报告，武汉中心城区的 15 分钟覆盖率达到 93.6%。江夏、黄陂等外围地区仍有服务缺口。'):t('The paper reports 90.8% coverage within four minutes in central Wuhan. This central-area result does not describe the whole city.','仅看武汉中心城区，论文报告的 4 分钟覆盖率为 90.8%。这一局部结果不能代表全市。'))
   :t('This scenario chooses sites without considering the services of existing hospitals. Include them to see how the same budget can reach more communities.','此方案选址时未考虑现有医院的服务。切换至“计入”，可查看同样数量的设备能多覆盖多少社区。'))
   :t('All candidate points are covered within the service radius. Some communities are still outside the travel-time threshold.','所有候选点都在服务半径内，但仍有社区无法在所选时间内到达。');
  body.innerHTML=`<h3>${caption}</h3><div class="aed-process">
    <div>${t('Candidates','候选点')}<b>${num(row.candidates)}</b></div><div>${t('Devices sited','选定布点')}<b>${num(row.sites)}</b></div><div>${t('Service radius','服务半径')}<b>${row.radius} km</b></div></div>
    <div class="aed-panels">${bars('at4',4)}${bars('at15',15)}</div>
    <div class="aed-read" aria-live="polite"><strong>${time?15:4}${t('-minute coverage',' 分钟覆盖率')} ${row[metric].toFixed(1)}%</strong>
    <span>${t('Relative to ','相较于')+label(other)+t(', ','，')+delta}</span></div>
    <div class="wuhan-result"><p>${place}</p><a href="https://onlinelibrary.wiley.com/doi/full/10.1111/tgis.13223#tgis13223-fig-000${fig}" target="_blank" rel="noopener noreferrer">${view} ↗</a></div>
    <p class="research-note">${context} ${t('Coverage refers to communities meeting a travel-time threshold. The radius-based candidate coverage in Table 1 is a separate measure.','覆盖率指在给定时间内可达的社区占比，和表 1 按半径统计的候选点覆盖率口径不同。')}</p>`;
 }
 const note=document.createElement('details');
 note.className='model-table';
 note.innerHTML=`<summary>${t('All six published scenarios and assumptions','查看六种投放情景与口径')}</summary>
 <div class="table-scroll"><table><thead><tr>${[t('Model','模型'),t('Candidates','候选点'),t('AEDs','台数'),t('Hospitals','医院'),t('4 min','4 分钟'),t('15 min','15 分钟'),t('Radius','半径'),t('Candidate coverage','候选点覆盖率')].map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
 <tbody>${d.scenarios.map(m=>'<tr>'+[m.model,num(m.candidates),num(m.sites),m.hospitals===null?'—':m.hospitals?t('Included','计入'):t('Excluded','未计入'),m.at4.toFixed(1)+'%',m.at15.toFixed(1)+'%',m.radius+' km',m.radiusCoverage.toFixed(1)+'%'].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <p>${t('Table 1 and section 3.3 report 96.4% for 1,015 sites. The abstract reports 96.5%. For the larger radius, the table lists 2,070 candidates and the narrative lists 2,071. All values shown here follow Table 1. A dash means no separate hospital scenario was reported.','1,015 台方案的 15 分钟覆盖率在表 1 和第 3.3 节为 96.4%，摘要为 96.5%。3 公里方案的候选点数量在表中为 2,070 个，正文为 2,071 个。页面统一使用表 1。横线表示论文未单独列出医院情景。')}</p></details>`;
 body.after(note);
 const notice=document.createElement('p');notice.className='research-note';
 notice.textContent=t('This replays the six published scenarios for Wuhan. It does not calculate new sites or estimate actual response times or survival.','此处复现武汉研究的六种已发表情景，不重新计算点位。模拟可达率不能用于判断实际急救响应时间或生存率。');
 note.before(notice);draw();
}
function greenways(root,d,deck,body){
 let active=0;
 tabs(deck,t('Activity','活动类型'),d.activities.map(x=>t(x.name,x.zh)),0,i=>{active=i;draw()});
 const box=document.createElement('label');box.className='green-input';
 box.innerHTML=`<span>${t('Green view index','绿视率')} <output>0.19</output></span><input type="range" min="0.04" max="0.4" step="0.005" value="0.19">`;
 deck.append(box);
 const input=box.querySelector('input');input.oninput=draw;input.onchange=draw;
 function draw(){
  const item=d.activities[active], [b,c]=item.quadratic, now=Number(input.value);
  const peak=-b/(2*c),term=x=>b*x+c*x*x, f=x=>term(x)-term(d.reference);
  const x=v=>60+(v-.04)/.36*437,y=v=>106-v*53;
  const points=Array.from({length:181},(_,j)=>.04+j*.002);
  const pointsPath=points.map(v=>x(v).toFixed(1)+','+y(f(v)).toFixed(1)).join(' ');
  const current=now.toFixed(3);
  box.querySelector('output').textContent=current;
  input.setAttribute('aria-valuetext',current);
  let ticks=[-2,-1,0,1].map(v=>`<path stroke="var(--hair)" d="M60 ${y(v)}h437"/><text x="46" y="${y(v)+5}" text-anchor="end">${v>0?'+':''}${v}</text>`).join('');
  ticks+=[.04,.10,.19,.30,.40].map(v=>`<text x="${x(v)}" y="269" text-anchor="middle">${v.toFixed(2)}</text>`).join('');
  const peakFlag=item.significant?`<path d="M${x(peak)} ${y(f(peak))}V249" stroke="#cd7b45" stroke-dasharray="4 4"/><circle cx="${x(peak)}" cy="${y(f(peak))}" r="5" fill="#cc7640"/><text x="${x(peak)}" y="${y(f(peak))-14}" text-anchor="middle">${t('Peak','峰值')} ${peak.toFixed(3)}</text>`:'';
  const names=[t('Satellite greenness (NDVI)','遥感绿量 NDVI'),t('Visible greenery (GVI)','绿视率 GVI'),t('Canopy height','冠层高度'),t('Trees and shrubs together','乔木与灌木合计'),t('Grass','草地')];
  const explanation=[
   t('Walking peaks near 0.275 in this fitted curve. Tree and shrub visibility together was also positively associated with walking.','步行曲线的拟合峰值约为 0.275。乔木与灌木合计的可见度也与步行活动呈显著正相关。'),
   t('The jogging curve turns near 0.288. Tree visibility and shrub visibility also had positive associations with jogging when examined separately.','慢跑曲线的转折点约为 0.288。分别考察植被结构时，乔木和灌木可见度也都与慢跑显著正相关。'),
   t('The quadratic term was not significant for cycling. Only cycling showed a significant linear association with canopy height. The dashed line does not establish an optimum.','骑行的绿视率二次项不显著，因此虚线不标注峰值。三类活动中，仅骑行与冠层高度的线性关联显著。')
  ][active];
  body.innerHTML=`<div class="green-plots"><div>
  <h3>${t('Fitted green-view contribution','绿视率的拟合贡献')}</h3>
  <svg class="green-curve" viewBox="0 0 530 310" role="img" aria-label="${explanation}">${ticks}
  <path stroke="var(--muted)" stroke-dasharray="4 4" d="M60 106H497"/>
  <polyline points="${pointsPath}" fill="none" stroke="var(--accent)" stroke-width="3.5" ${item.significant?'':'stroke-dasharray="7 5"'}/>
  ${peakFlag}<path stroke="var(--accent)" stroke-width="1.4" d="M${x(now)} ${y(f(now))}V249"/><circle cx="${x(now)}" cy="${y(f(now))}" r="7" fill="var(--accent)" stroke="var(--surface)" stroke-width="2.5"/>
  <text x="276" y="301" text-anchor="middle">${t('Green view index','绿视率')}</text></svg>
  <div class="curve-value">${t('Change from mean GVI of 0.190','相对样本平均绿视率 0.190 的变化')} <strong>${f(now)>0?'+':''}${f(now).toFixed(3)}</strong></div></div>
  <div><h3>${t('Which associations were significant?','哪些关联显著？')}</h3>
  <div class="linear-green">${item.linear.map(([v,se,stars],i)=>`<div><span>${names[i]}</span><b class="${stars?'sig':''}">${v.toFixed(3)} ${stars?'*'.repeat(stars):t('n.s.','不显著')}</b></div>`).join('')}</div>
  <small>${t('Linear models · Tables 4–5. Coefficients use different units.','表 4、5 的线性模型系数。各指标单位不同，不能直接比较大小。')}<br>* p &lt; .05 · ** p &lt; .01 · *** p &lt; .001</small></div></div>
  <p class="key-reading">${explanation}</p>
  <p class="research-note">${t('Table 6 gives the quadratic term','按表 6 系数重绘')} ${b.toFixed(3)}x − ${Math.abs(c).toFixed(3)}x². ${t('The vertical axis is the change in this term relative to x = 0.190, in model units. The paper summarises both walking and jogging peaks as about 0.27. These fitted values are specific to the sample.','纵轴为该项相对 x = 0.190 的模型值差，不能解读为运动人数。原文将步行和慢跑的峰值概括为约 0.27，图中分别按系数计算。拟合结果仅对应本样本。')}</p>`;
 }
 draw();
}

function spatial(root,d,deck,body){
 const presets=[[[0,0,0],[0,0,1]],[[0,1,2],[1,1,2]],[[0,3,0],[1,3,0]]];
 const buttons=tabs(deck,t('Compare','快捷对照'),[t('Total vs proportion','损失量与损失率'),t('Roads in two cities','两城道路密度'),t('Greenery and rivers','绿地与河网')],0,index=>{
   sides.forEach((side,i)=>side.set(presets[index][i]));
   caption();
 });
 const comparison=document.createElement('div');
 comparison.className='shap-pair';
 body.append(comparison);
 const mini=(name,arr)=>{
   const label=document.createElement('label');
   label.textContent=name;
   const s=document.createElement('select');label.append(s);
   arr.forEach((v,i)=>s.add(new Option(v,String(i))));
   return [label,s];
 };
 function side(i){
   const panel=document.createElement('section');
   const [cl,c]=mini(t('City','城市'),d.cities.map(o=>t(o.name,o.zh)));
   const [fl,f]=mini(t('Factor','解释因子'),[]);
   const [ml,m]=mini(t('Indicator','韧性指标'),d.indices.map(a=>t(a[1],a[2])));
   const controls=document.createElement('div');controls.className='pair-filters';controls.append(cl,fl,ml);
   const view=document.createElement('div');
   panel.append(controls,view);comparison.append(panel);
   function refresh(){
    const city=d.cities[+c.value],v=f.value;f.replaceChildren();
    city.cols.forEach((item,j)=>f.add(new Option(t(...item),String(j))));
    f.value=v||'0';
   }
   function paint(){
    const obj=d.cities[+c.value],k=+f.value,j=+m.value;
    const label=t(obj.name,obj.zh)+' · '+t(...obj.cols[k])+' · '+d.indices[j][0];
    const x=[33,441,850,1259][k],y=[36,447,859,1270][j];
    view.innerHTML=`<figure><svg viewBox="${x} ${y} 404 402" overflow="hidden" role="img" aria-label="${label}"><image width="${obj.width}" height="${obj.height}" href="${root.dataset.root}figures/${obj.file}"/></svg>
      <figcaption>${t('Fig. ','图 ')}${obj.figure} · ${label}</figcaption></figure>`;
   }
   function set([city,factor,metric]){
    c.value=String(city);refresh();f.value=String(factor);m.value=String(metric);paint();
   }
   function state(){return [+c.value,+f.value,+m.value]}
   c.onchange=()=>{refresh();paint();caption()};
   m.onchange=f.onchange=()=>{paint();caption()};
   set(presets[0][i]);return {set,state};
 }
 const sides=[side(0),side(1)];
 const reading=document.createElement('p');reading.className='key-reading';reading.setAttribute('aria-live','polite');
 const legend=document.createElement('div');legend.className='shap-legend';
 const scale=[['#cf001e','Strong positive','强正向'],['#f9d5c6','Weak positive','弱正向'],['#afcfe3','Weak negative','弱负向'],['#056eae','Strong negative','强负向']];
 legend.innerHTML=scale.map(([color,en,zh])=>`<span><i style="background:${color}"></i>${t(en,zh)}</span>`).join('');
 const detail=document.createElement('p');detail.className='research-note';
 detail.textContent=t('These are original map panels. Red and blue indicate positive and negative contributions to the selected prediction, not the quality of resilience. White areas have no displayed class. The figures show categories, not individual SHAP values or causal effects.','图中保留原文地图及比例尺。红色和蓝色分别表示对所选指标的正向和负向贡献，不能直接等同于韧性好坏。白色区域无显示分档。原图只给出分级，无法据此读取逐格 SHAP 数值或判断因果。');
 body.append(legend,reading,detail);
 function caption(){
   const current=sides.map(o=>o.state()), match=presets.findIndex(x=>JSON.stringify(x)===JSON.stringify(current));
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===match)));
   const examples=[
    t('Inside Beijing’s Sixth Ring Road, facility density generally contributes positively to total light loss but negatively to the loss ratio. A bright area can lose more light in absolute terms while losing a smaller fraction.','北京六环内，设施密度对夜光损失量通常呈正向贡献，对损失率却多为负向。原本较亮的城区，损失的灯光总量可以更大，同时损失占比更小。'),
    t('For recovery speed, the positive road-density pattern extends across much of central Beijing. In Tianjin it follows a narrower urban belt. In both maps red represents a higher predicted recovery speed.','在夜光恢复速度上，北京中心城区的道路密度正向贡献分布较广，天津的正向区域沿城市建成区形成较窄的带状分布。此处红色表示对恢复速度的预测贡献为正。'),
    t('Beijing’s NDVI contributions vary between urban green spaces and the suburbs. Tianjin’s river-density pattern changes along the waterways. The two panels represent different landscape factors.','北京的植被指数在城区绿地和郊区呈现不同的贡献方向，天津河网密度的贡献则在河道沿线变化。两图展示的是不同景观因子。')
   ];
   const meaning=[t('greater absolute loss','损失总量更大'),t('a higher fraction lost','损失占比更高'),t('faster recovery','恢复速度更快'),t('a higher disaster severity class','灾情等级更高')];
   reading.textContent=examples[match]||current.map(([city,k,j],side)=>t('Panel ','图 ')+(side+1)+' · '+t(d.cities[city].name,d.cities[city].zh)+' · '+t(...d.cities[city].cols[k])+t(' in red contributes to ','的红色区域对模型预测的正向贡献对应')+meaning[j]+t('. ','。')).join('');
 }
 caption();
}
for(const panel of document.querySelectorAll('[data-focus]')){
 ({deployment,greenways,spatial})[panel.dataset.focus](panel,data(panel),panel.querySelector('.control-deck'),panel.querySelector('.result-view'));
}
})();

