/* Visual abstracts for the publication covers. Assets are local and loaded on demand. */
(()=>{
'use strict';
const t=tr, base=new URL('.',document.currentScript.src);
const home=document.getElementById('home-works');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const hover=matchMedia('(any-hover: hover)');
const cache=new Map();
function resource(file,script=false){
 if(cache.has(file))return cache.get(file);
 const task=new Promise((resolve,reject)=>{
  const el=script?document.createElement('script'):new Image();
  el.onload=()=>resolve(el);
  el.onerror=()=>{cache.delete(file);reject(new Error(file))};
  el.src=new URL(file,base).href;
  if(script)document.head.append(el);
 });
 cache.set(file,task);return task;
}
const sources={
 'bmat':['covers/nyc.webp','covers/nyc-material.webp'],
 'flood-resilience':['figures/resilience-14.webp'],
 'land-use':['stories/land-4-0.webp','stories/land-4-1.webp','stories/land-6-0.webp','stories/land-6-1.webp'],
 'street-vision':['covers/street-vision.webp'],
 'urban-sensing':['covers/urban-sensing.webp'],
 'infarction':['figures/infarction-5.webp'],
 'pearl-ecology':['covers/pearl-ecology.webp'],
 'wuhan-health':['covers/wuhan-health-scene.webp']
};
const white='#f8fbff',muted='#b3cad8',navy='#10202d',blue='#8aceff',gold='#ffc388',mint='#85ddc5',grid='#324755';
const limit=v=>Math.max(0,Math.min(v,1)),lerp=(a,b,t)=>a+(b-a)*t;
function ease(z){z=limit(z);return z*z*(3-2*z)}
const stage=(u,a,b)=>ease((u-a)/(b-a));
function painter(canvas,id,images){
 const c=canvas.getContext('2d',{alpha:false}),data=window.HYcharts;
 c.setTransform(3,0,0,3,0,0);
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function dot(x,y,r,col,edge){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=1.8;c.strokeStyle=edge;c.stroke()}
 }
 function line(x,y,x1,y1,col=grid,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
 }
 function label(text,x,y,sz=16,col=white,weight=560,align='left',max=330){
  c.font=weight+' '+sz+'px "DM Sans","Microsoft YaHei",system-ui,sans-serif';
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y,max)
 }
 const title=s=>label(s,16,21,18,white,650);
 function badge(s,x=12,y=10,w=196){
  c.font='600 15px "DM Sans","Microsoft YaHei",sans-serif';
  const width=Math.min(w,c.measureText(s).width+18);
  c.beginPath();c.roundRect(x,y,width,28,5);c.fillStyle='#0b1c2ee8';c.fill();
  label(s,x+9,y+14,15,white,600,'left',width-16)
 }
 function fit(im,x=0,y=0,w=360,h=190){
  const s=Math.min(im.width/w,im.height/h);
  c.drawImage(im,(im.width-s*w)/2,(im.height-s*h)/2,s*w,s*h,x,y,w,h);
 }
 function sweep(a,b,z,x=0,y=0,w=360,h=190){
  fit(a,x,y,w,h);
  c.save();c.beginPath();c.rect(x,y,w*z,h);c.clip();fit(b,x,y,w,h);c.restore();
  if(z>0&&z<1)line(x+w*z,y,x+w*z,y+h,'#fff',2)
 }
 const outline=im=>{
  const path=new Path2D(im.path);
  return (fill,stroke,width)=>{
   c.fillStyle=fill;c.fill(path,'evenodd');c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)
  }
 };
 const region=window.HYregions;
 // Re-use the exact projected administrative polygons from the studies.
 const hebei=id==='flood-lives'&&region.hebei.map(outline);
 const delta=id==='city-networks'&&Object.entries(region.delta).map(([k,v])=>[k,outline({path:v[0]}),v[1],v[2]]);
 const draw={
  'bmat'(u){
   const z=stage(u,.1,.60)-.48*stage(u,.74,.98);
   sweep(images[0],images[1],z);
   badge(t('New York City','纽约'),12,11);
   if(z>=.48)badge(t('Façade materials','立面材料分类'),12,150);
   if(z<.64)badge(t('Aerial image','航空影像'),225,150);
  },
  'city-networks'(u){
   const n=u<.29?0:u<.6?1:2;
   const start=n===0?0:n===1?.29:.6;
   const frac=stage(u,start,start+.23);
   const edges=region.phases.slice(0,n+1).flat();
   const active=new Set(['HZ',...edges.flat()]);
   const previous=edges.length-region.phases[n].length;
   c.save();c.translate(-123,-4);c.scale(.345,.345);
   for(const [k,shape] of delta)shape(active.has(k)?'#417899':'#223746','#84a4ba',1.8);
   edges.forEach(([a,b],i)=>{
    const [,ax,ay]=region.delta[a],[,bx,by]=region.delta[b];
    const p=i<previous?1:limit(frac*region.phases[n].length-(i-previous));
    if(p>0)line(ax,ay,lerp(ax,bx,p),lerp(ay,by,p),mint,5.2);
   });
   for(const [k,_,x,y] of delta)dot(x,y,k==='HZ'?12:active.has(k)?8:4,k==='HZ'?gold:active.has(k)?white:'#627f96',navy);
   c.restore();
   label(t('Hangzhou','杭州'),218,34,19,gold,650);
   label(t('Cooperation group','协作组团'),218,60,14,muted,500);
   label(String(active.size),216,104,51,white,630);
   label(t('cities','座城市'),280,112,16,white);
   label(n===2?t('Wenzhou joins','温州加入'):t('Stage ','阶段 ')+(n+1)+' / 3',218,159,16,mint);
  },
  'flood-lives'(u){
   const phase=u<.47?1:2;
   const [r,p]=phase===1?data.flood.early:data.flood.late;
   const colors=['#273e71','#345b96','#417eb2','#7eafce','#c0dae9','#f9e8c9','#f4c487','#ec995c','#d96a41','#ae4223','#f8fafc'];
   c.save();c.translate(-7,24);c.scale(.352,.352);
   hebei.forEach((shape,i)=>shape(colors[region.hebei[i].tone[phase]],'#9cb4c1',1.7));
   c.restore();
   label(t('Hebei · sentiment','河北 · 评论情绪'),10,16,14,white);
   for(let k=0;k<10;k++)rect(16+11*k,168,11,6,colors[k]);
   label('−',6,171,13);label('+',129,171,13);
   label(phase===1?t('Early flood','洪灾早期'):t('Late flood','洪灾后期'),159,24,19,white,650);
   label(t('Light loss × sentiment','夜光损失率与情绪'),159,55,15,muted);
   label(t('Regional correlation','京津冀 · 相关系数'),159,77,14,muted);
   label('r = '+r.toFixed(3).replace('-','−'),158,110,26,mint,650);
   rect(160,134,168,6,grid);rect(160,134,168*Math.abs(r)*stage(u,phase===1?0:.47,phase===1?.36:.81),6,mint);
   label('p = '+p.toFixed(3),159,163,15,white);
  },
  'flood-resilience'(u){
   const z=stage(u,.40,.59);
   rect(0,0,186,190,'#fff');
   c.drawImage(images[0],33,36,404,402,0,2,186,186);
   c.save();c.beginPath();c.rect(0,0,186*z,190);c.clip();
   c.drawImage(images[0],33,447,404,402,0,2,186,186);c.restore();
   if(z>0&&z<1)line(z*186,0,z*186,190,navy,2);
   label(t('Facility density','设施密度'),199,25,17,white,630);
   label(z<.5?t('Total light loss','夜光损失量'):t('Light loss ratio','夜光损失率'),199,62,19,z<.5?'#ffa393':blue,640,'left',153);
   label(t('SHAP contribution','SHAP 贡献方向'),199,95,14,muted);
   for(const [k,col,name] of [[0,'#df4052',t('Positive','正向')],[1,'#53a1d6',t('Negative','负向')]]){
    rect(200,119+28*k,13,13,col);label(name,222,126+28*k,15)
   }
  },
  'aed-access'(u){
   title(t('100 AEDs · 4-minute coverage','100 台 AED · 4 分钟社区覆盖率'));
   const rows=data.aed;
   rows.forEach((r,k)=>{
    const y=48+54*k,col=k?mint:blue;
    label(k?t('With hospitals','计入现有医院'):t('Without hospitals','未计入医院'),16,y,16);
    label(r.at4.toFixed(1)+'%',342,y,21,col,650,'right');
    rect(16,y+16,326,10,grid);
    rect(16,y+16,326*r.at4/12*stage(u,.03+k*.28,.4+k*.28),10,col);
   });
   for(const pct of [0,6,12])label(pct+'%',16+326*pct/12,141,12,muted,500,pct===0?'left':pct===12?'right':'center');
   const gain=(rows[1].at4-rows[0].at4).toFixed(1);
   if(u>.61)label(t('Gain of '+gain+' percentage points','覆盖率提高 '+gain+' 个百分点'),16,170,16,mint,610);
  },
  'campus-greenways'(u){
   title(t('Visible greenery · fitted response','绿视率与活动 · 拟合曲线'));
   const x=v=>24+(v-.04)/.36*310,y=v=>74-v*24;
   const v=.04+.36*stage(u,.01,.82);
   for(const k of [-2,-1,0,1])line(24,y(k),334,y(k),k===0?'#608193':grid);
   for(const [i,r] of data.activities.entries()){
    const [b,a]=r.quadratic,peak=-b/(2*a),col=i?gold:mint;
    const response=h=>a*(h*h-.19*.19)+b*(h-.19);
    label((i?t('Jog peak','慢跑峰值'):t('Walk peak','步行峰值'))+' '+peak.toFixed(3),i?194:16,172,15,col,600);
    c.strokeStyle=col;c.lineWidth=2.8;c.beginPath();
    for(let step=0;step<=80;step++){const w=lerp(.04,v,step/80);c.lineTo(x(w),y(response(w)))}c.stroke();
    dot(x(v),y(response(v)),3.3,col);
    if(v>=peak)dot(x(peak),y(response(peak)),4.5,col,navy);
   }
   for(const z of [.04,.19,.4])label(z.toFixed(2),x(z),150,13,muted,500,'center');
  },
  'delta-sustainability'(u){
   const cols=['#e6a564','#f1dfae','#8ac2d9','#3585c3'];
   const differs=data.delta[0].bands.map((b,k)=>b!==data.delta[1].bands[k]);
   const count=differs.filter(Boolean).length;
   data.ranges.forEach((s,k)=>{
    rect(16+83*k,12,12,12,cols[k]);label(s,33+83*k,18,13,muted)
   });
   data.delta.forEach((city,i)=>{
    const y=51+58*i;
    label(i?t('Hangzhou','杭州'):t('Nanjing','南京'),16,y,16);
    label(city.total.toFixed(1),342,y,19,mint,600,'right');
    city.bands.forEach((band,k)=>{
     const show=stage(u,k*.026,k*.026+.15);
     const focus=stage(u,.59,.8);
     c.save();
     if(!differs[k])c.globalAlpha=1-.65*focus;
     rect(16+k*19.35,y+15,16.6,18,grid);
     rect(16+k*19.35,y+15,16.6,18*show,cols[band]);
     c.restore();
     if(i===0&&differs[k]&&focus>0)dot(24.3+k*19.35,92,2.7*focus,white);
    });
   });
   label(t(count+' of 17 SDGs differ by score band','17 项目标中有 '+count+' 项得分分档不同'),16,173,15,white);
  },
  'green-heart'(u){
   title(t('Adjusted odds of death · Q4 vs Q1','调整后死亡优势比 · Q4 对 Q1'));
   const x=v=>22+(v-.4)/1.3*316;
   line(x(1),43,x(1),147,'#94adbe',1.3);
   data.green.forEach((r,i)=>{
    const y=77+i*57,col=i?blue:mint,z=stage(u,.04+i*.27,.45+i*.27);
    label((i?t('Trees','树木'):t('Grass','草地'))+'   '+r.oddsRatio.toFixed(3),18,y-23,15,col);
    line(x(lerp(r.oddsRatio,r.low,z)),y,x(lerp(r.oddsRatio,r.high,z)),y,col,3);
    dot(x(r.oddsRatio),y,5.6,col,navy)
   });
   label(t('95% CI','95% 置信区间'),16,165,14,muted);
   label('1.0',x(1),165,14,white,550,'center');
   label(t('Hubei · n = 4,224','湖北 · 4,224 人'),344,165,14,muted,500,'right');
  },
  'land-use'(u){
   const i=u<.5?0:1,phase=i?u*2-1:u*2;
   const index=i?5:3,spin=-.76+1.73*stage(u,.0,.91);
   const xz=Math.cos(spin),yz=Math.sin(spin);
   const points=data.types.map(([a,b,d])=>{
    const z=a*xz-b*yz;
    return [72+34*(a*yz+b*xz),99+34*(z*.47-d*.88)];
   });
   for(const [k,p] of points.entries())for(const j of [1,2,4]){
    if(k&j)continue;
    line(...p,...points[k^j],k===index||(k^j)===index?gold:'#658299',k===index||(k^j)===index?2.7:1.4);
   }
   points.forEach((p,k)=>dot(...p,k===index?8:3.7,k===index?gold:blue));
   label(t('Type ','类型 ')+(index+1),14,21,16,gold);
   label(i?t('Foshan · railway station','佛山 · 火车站'):t('Foshan · logistics','佛山 · 物流中心'),147,21,15,white,630,'left',204);
   const z=stage(phase,.15,.75);
   sweep(images[i*2],images[i*2+1],z,145,41,201,113);
   if(z<.54)badge(t('Before','变化前'),262,49,78);
   if(z>.44)badge(t('After','变化后'),153,49,78);
   label(i?'CO₂ ↓     LST ↑     PM₂.₅ ↑':'CO₂ ↑     LST ↑     PM₂.₅ ↓',180,174,16,white,600,'center');
  },
  'street-vision'(u){
   const step=Math.min(4,Math.floor(u*5));
   fit(images[0]);
   const ratio=360/1100;
   c.save();c.translate(0,(190-645*ratio)/2);c.scale(ratio,ratio);
   const traces=[
    'M248 471L625 322L641 531L484 640H264Z',
    'M0 631L774 324M255 526L276 645M315 500L330 645M359 481L373 645M401 461L412 645M438 447L451 645M478 430L489 633M505 420L518 612M534 408L547 591M559 397L570 574M579 391L588 560M598 381L609 545M621 373L628 535M465 645L896 344',
    'M476 645L897 346L949 307L1018 260L1100 274V645Z',
    'M0 215H1100M0 430H1100M275 0V645M550 0V645M825 0V645',
    'M635 314Q776 205 969 413M939 364L969 413L916 400'
   ];
   const shape=new Path2D(traces[step]);c.lineWidth=step===4?9:5;c.strokeStyle=step%2?gold:mint;c.stroke(shape);
   if(step===0||step===2){c.fillStyle=step===0?'#39dcb574':'#3eaaf687';c.fill(shape)}
   if(step===3){rect(275,215,275,215,'#6790ceaa')}
   c.restore();badge((step+1)+' / 5   '+data.vision[step][chinese?1:0],10,11,335);
  },
  'pearl-ecology'(u){
   fit(images[0]);rect(0,0,360,190,'#0c1c2edb');
   title(t('Pearl River Delta · 2025 scenario','珠三角 · 2025 年用地模拟情景'));
   label(t('Urban land','城市用地'),18,66,17);label(t('Farmland','农业用地'),18,112,17);
   c.save();c.globalAlpha=stage(u,0,.34);label('+3%',341,66,28,gold,670,'right');
   c.globalAlpha=stage(u,.23,.59);label('+624.77 km²',341,112,25,mint,670,'right');c.restore();
   line(18,140,342,140,'#648394');
   label(t('Modelled changes in allocation','规划模拟值，非实测变化'),18,164,15,white)
  },
  'urban-sensing'(u){
   const i=Math.min(2,Math.floor(3*u));
   fit(images[0]);rect(0,0,360,190,'#12273748');
   const rects=[[8,38,338,108],[36,74,100,73],[155,49,168,88]];
   const [x,y,w,h]=rects[i];
   c.strokeStyle=mint;c.lineWidth=2;c.strokeRect(x,y,w,h);
   badge([t('What is visible?','能看到哪些空间要素？'),t('Who uses this space?','谁在使用这里？'),t('How do people interact?','人们如何互动？')][i],12,151,334);
   badge(t('Illustration','概念示意'),12,8,128)
  },
  'infarction'(u){
   // Figure 5 has a city-wide map and a separately projected inset (A).
   const im=images[0],z=stage(u,.35,.53);
   const panel=(x,y,w,h)=>{
    const k=Math.min(207/w,190/h);
    rect(0,0,207,190,'white');
    c.drawImage(im,x,y,w,h,(207-w*k)/2,(190-h*k)/2,w*k,h*k);
   };
   panel(0,0,1253,1315);
   c.save();c.beginPath();c.rect(0,0,207*z,190);c.clip();
   panel(1264,17,624,566);c.restore();
   if(z>0&&z<1)line(207*z,0,207*z,190,navy,2);
   label(z<.5?t('Wuhan','武汉全市'):t('Urban core','中心城区'),219,29,18,white,640);
   label(t('Severity proxy','严重程度代理指标'),219,63,14,muted);
   label(t('Hospital costs','住院费用'),219,87,16,white,600);
   ['#168838','#a4d949','#ffe136','#ff9821','#ed201b'].forEach((col,i)=>rect(219+25*i,123,25,11,col));
   label(t('Low','低'),219,154,14,muted);
   label(t('High','高'),344,154,14,muted,500,'right');
  },
  'wuhan-health'(u){
   fit(images[0]);rect(0,0,360,190,'#0a1b2cd9');
   title(t('Wuhan · February 2020','武汉 · 2020 年 2 月'));
   label('983',17,80,53,mint,660);
   label(t('communities','个小区'),123,90,18,white);
   line(18,119,18+320*stage(u,.04,.52),119,blue,2);
   c.save();c.globalAlpha=stage(u,.25,.68);
   label(t('District averages conceal','行政区均值掩盖了'),17,142,16);
   label(t('differences between neighbourhoods.','同一区内不同小区的差异。'),17,165,16);
   c.restore()
  }
 };
 return u=>{rect(0,0,360,190,navy);draw[id](u)};
}

let active,observer,hoverTimer,hoverY;
function cancelHover(){
 clearTimeout(hoverTimer);
 hoverTimer=null;
}
function stop(returnFocus=false){
 cancelHover();
 if(!active)return;
 const own=active;
 active=null;
 cancelAnimationFrame(own.frame);
 observer?.disconnect();
 const {el,play,exit,dialog}=own;
 el.classList.remove('is-active','is-loading','is-playing','is-finished');
 el.querySelector('.film').replaceChildren();
 exit.hidden=true;
 play.setAttribute('aria-label',own.label);
 if(dialog){dialog.close();dialog.remove()}
 if(returnFocus)own.source.querySelector('.play-cover').focus({preventScroll:true});
}
function playState(a,running){
 const finished=a.time>=1;
 a.running=running;
 a.el.classList.toggle('is-playing',running);
 a.el.classList.toggle('is-finished',finished);
 a.play.setAttribute('aria-label',(running?t('Pause','暂停'):finished?t('Replay','重播'):t('Resume','继续'))+' · '+a.el.dataset.caption);
 cancelAnimationFrame(a.frame);
 if(!running)return;
 a.last=performance.now();
 const animate=now=>{
  if(a!==active||!a.running)return;
  if(now-a.last>=1000/30||now-a.last<0){
   a.time=limit(a.time+Math.max(0,now-a.last)/a.duration);
   a.last=now;
   a.el.style.setProperty('--played',String(a.time));
   a.draw(motion.matches?Math.min(.999,Math.floor(a.time*5)*.2+.185):a.time);
  }
  if(a.time<1)a.frame=requestAnimationFrame(animate);
  else playState(a,false);
 };
 a.frame=requestAnimationFrame(animate);
}
function toggle(a){
 if(!a.draw)return;
 if(a.time>=1)a.time=0;
 playState(a,!a.running);
}
async function start(source,mouse){
 stop();
 let el=source,dialog=null;
 const id=source.dataset.preview;
 if(source.offsetWidth<214||(!mouse&&source.offsetWidth<246)){
  dialog=document.createElement('dialog');
  dialog.className='preview-pop';dialog.setAttribute('aria-label',source.dataset.caption);
  el=source.cloneNode(true);
  const link=document.createElement('a');
  link.href=source.querySelector('.cover-link').href;
  link.textContent=t('Open study →','阅读全文 →');
  dialog.append(el,link);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();stop(true)});
  dialog.addEventListener('click',e=>{if(e.target===dialog)stop(true)});
  el.querySelector('.play-cover').onclick=()=>active&&toggle(active);
  el.querySelector('.end-cover').onclick=()=>stop(true);
  dialog.showModal();
 }
 const play=el.querySelector('.play-cover'),exit=el.querySelector('.end-cover');
 const a=active={el,play,exit,source,mouse,dialog,label:play.getAttribute('aria-label'),duration:id==='street-vision'?8000:6600,time:0};
 el.classList.add('is-loading');
 try{
  const needed=(sources[id]||[]).map(path=>resource(path));
  const promises=[];
  if(['flood-lives','aed-access','campus-greenways','delta-sustainability','green-heart','land-use','street-vision'].includes(id))promises.push(resource('preview-charts.js',true));
  if(['city-networks','flood-lives'].includes(id))promises.push(resource('preview-regions.js',true));
  const [images]=await Promise.all([Promise.all(needed),...promises]);
  if(a!==active)return;
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=570;
  a.draw=painter(canvas,id,images);
  a.draw(0);
  el.querySelector('.film').append(canvas);
  el.style.setProperty('--played','0');
  el.classList.remove('is-loading');el.classList.add('is-active');exit.hidden=false;
  a.started=performance.now();
  playState(a,true);
  if('IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{
    if(active===a&&!entries[0].isIntersecting)stop();
   });observer.observe(el);
  }
 }catch(error){
  if(a!==active)return;
  console.warn('Preview unavailable:',id,error);
  stop();
  if(!mouse)location.assign(source.querySelector('.cover-link').href);
 }
}
const reels=[...document.querySelectorAll('.paper-reel')];
for(const el of reels){
 const play=el.querySelector('.play-cover'),exit=el.querySelector('.end-cover');
 let dismissed=false;
 play.hidden=false;
 // Scrolling beneath a stationary pointer can fire pointerenter.
 // Arm the timer only for actual mouse motion over a cover.
 el.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!hover.matches||motion.matches||el.offsetWidth<214||active?.source===el||dismissed||hoverTimer||e.buttons)return;
  hoverY=window.scrollY;
  hoverTimer=setTimeout(()=>{
   hoverTimer=null;
   if(el.matches(':hover')&&!document.hidden&&active?.source!==el)start(el,true);
  },220);
 });
 el.addEventListener('pointerleave',e=>{
  cancelHover();
  dismissed=false;
  if(e.pointerType==='mouse'&&active?.source===el&&active.mouse)stop();
 });
 play.onclick=e=>{
  cancelHover();
  const a=active;
  if(a?.source!==el){start(el,false);return}
  if(a.mouse&&performance.now()-a.started<430&&e.detail>0)return;
  toggle(a);
 };
 exit.onclick=()=>{dismissed=true;stop(true)};
}
function stopHover(){
 cancelHover();
 if(active?.mouse)stop();
}
document.addEventListener('wheel',stopHover,{passive:true});
document.addEventListener('scroll',()=>{
 // Web fonts can shift the page by a few pixels while the preview loads.
 // Leave scroll anchoring alone if the cursor is still over the same cover.
 if(Math.abs(window.scrollY-hoverY)>24)stopHover();
},{passive:true});
document.addEventListener('pointerdown',e=>{
 cancelHover();
 if(active&&!active.el.contains(e.target)&&!active.dialog?.contains(e.target))stop();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();stop(true)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',()=>stop());
if(home){
 const layouts=[...home.querySelectorAll('[data-layout]')];
 function setLayout(mode){
  stop();home.dataset.display=mode;
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===mode)));
  try{localStorage.setItem('hy-layout',mode)}catch{}
 }
 let initial='list';
 try{if(localStorage.getItem('hy-layout')==='grid')initial='grid'}catch{}
 setLayout(initial);
 layouts.forEach(b=>b.onclick=()=>setLayout(b.dataset.layout));
}
})();
