'use strict';

function dataOf(node) {
  return JSON.parse(node.querySelector('.viz-data').textContent);
}

function switches(panel, selector, callback) {
  const buttons = [...panel.querySelectorAll(selector)];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      callback(button);
    });
  }
}

function compareCities(panel, cities, update) {
  const selectors = [...panel.querySelectorAll('.city-select select')];
  function render() {
    const pair = selectors.map(select => cities[Number(select.value)]);
    selectors.forEach((select, i) => {
      const field = select.closest('.city-select');
      const city = pair[i];
      for (const option of select.options) option.disabled = option.value === selectors[1 - i].value;
      field.querySelector('output').textContent = city.rate == null ? city.total.toFixed(1) : city.rate.toFixed(2) + '%';
      field.querySelector('.city-extra').textContent = city.rate == null
        ? 'Overall score · Rank ' + (cities.indexOf(city) + 1) + ' of ' + cities.length
        : city.with.toLocaleString('en-US') + ' of ' + city.total.toLocaleString('en-US') + ' buildings labelled';
    });
    update(pair);
  }
  for (const control of selectors) control.addEventListener('change', render);
  render();
}

function mountGoals(panel) {
  const data = dataOf(panel);
  const differences = panel.querySelector('#differences');
  let selected;
  function draw(pair) {
    selected = pair;
    const [a, b] = pair;
    const deltas = a.bands.map((band, i) => Math.abs(band - b.bands[i]));
    const gap = Math.abs(a.total - b.total).toFixed(1);
    const note = panel.querySelector('.delta-reading');
    const count = deltas.filter(Boolean).length;
    note.textContent = 'Overall gap: ' + gap + (Number(gap) === 1 ? ' point' : ' points')
      + ' · Different score ranges on ' + count + ' of ' + data.goals.length + ' goals.';
    const list = panel.querySelector('.goal-pairs');
    list.replaceChildren();
    const header = document.createElement('div');
    header.className = 'goal-row goal-header';
    for (const text of ['Goal', a.city, b.city]) {
      const label = document.createElement('span');
      label.textContent = text;
      header.append(label);
    }
    list.append(header,header.cloneNode(true));
    data.goals.forEach((goal, i) => {
      if (differences.checked && !deltas[i]) return;
      const row = document.createElement('div');
      row.className = 'goal-row';
      const label = document.createElement('span');
      label.className='goal-name';
      const icon=new Image(52,52);
      icon.src=panel.dataset.icons+(i+1)+'.webp';icon.alt='SDG '+(i+1);
      const title=document.createElement('span');
      title.textContent=goal;
      label.append(icon,title);
      row.append(label);
      for (const city of pair) {
        const cell = document.createElement('span');
        const band = city.bands[i];
        cell.className = 'goal-cell band-' + band;
        cell.textContent = data.ranges[band];
        cell.setAttribute('aria-label', city.city + ' ' + data.ranges[band]);
        cell.title = city.city + ' · ' + goal + ' · ' + data.ranges[band];
        row.append(cell);
      }
      list.append(row);
    });
    if (!count && differences.checked) list.textContent = 'The two cities share the same score ranges for every goal.';
  }
  differences.addEventListener('change', () => draw(selected));
  compareCities(panel, data.cities, draw);
}

function mountStages(panel) {
  const {metrics} = dataOf(panel);
  const rows = panel.querySelectorAll('.phase');
  function show(index) {
    const metric = metrics[index];
    rows.forEach((row, i) => {
      const [r, p] = i === 0 ? metric.early : metric.late;
      const line = row.querySelector('.phase-track i');
      line.style.width = Math.abs(r) * 50 + '%';
      line.style.left = 50 + Math.min(0, r) * 50 + '%';
      row.querySelector('.phase-stat').textContent = 'R = ' + r.toFixed(3).replace('-', '−') + '   p = ' + p.toFixed(3);
    });
    panel.querySelector('.interpret').textContent = metric.note;
  }
  switches(panel, '[data-metric]', b => show(Number(b.dataset.metric)));
  show(0);
}

function svgNode(name, attrs, parent) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

function mountLand(panel) {
  const data = dataOf(panel);
  const measure = panel.querySelector('#land-type');
  const slider = panel.querySelector('#land-year');
  const graph = panel.querySelector('.land-graph');
  const dest = panel.querySelector('.land-values');
  const buttons = panel.querySelectorAll('[data-time]');
  const colours = ['#20498e','#c66438','#287d79'];
  const svg = svgNode('svg', {viewBox:'0 0 540 250',role:'img'},graph);
  const x = i => 50 + i * 118;
  function draw() {
    const category = Number(measure.value);
    const index = Number(slider.value);
    const year = data.years[index];
    const values = data.regions.map(item => item.values[category]);
    const all = values.flat();
    const top = Math.max(...all);
    const step = top < 2 ? 0.25 : Math.ceil(top / 4);
    const scale = value => 210 - (value / step) * 47;
    svg.replaceChildren();
    svg.setAttribute('aria-label',data.categories[category] + ' as a share of land from 2000 to 2020');
    for (let i = 0; i <= 4; i++) {
      const y = scale(i*step);
      svgNode('line',{x1:50,y1:y,x2:522,y2:y,stroke:'#d9e0e9'},svg);
      svgNode('text',{x:42,y:y+5,'text-anchor':'end'},svg).textContent = (i*step) + '%';
    }
    data.years.forEach((t,i) => {
      svgNode('text',{x:x(i),y:240,'text-anchor':'middle'},svg).textContent = t;
    });
    svgNode('line',{x1:x(index),y1:10,x2:x(index),y2:211,stroke:'#8799ae','stroke-dasharray':'4 4'},svg);
    dest.replaceChildren();
    data.regions.forEach(({region},r) => {
      const row = values[r];
      const points = row.map((v,i) => x(i) + ',' + scale(v)).join(' ');
      const line = svgNode('polyline',{points,fill:'none',stroke:colours[r],'stroke-width':3},svg);
      svgNode('title',{},line).textContent = region + ' · ' + row.map(v => v.toFixed(1)+'%').join(', ');
      row.forEach((v,i) => {
        const circle = svgNode('circle',{cx:x(i),cy:scale(v),r:i===index?6.5:3.6,fill:colours[r],stroke:'white','stroke-width':1.5},svg);
        svgNode('title',{},circle).textContent = region + ' · ' + data.years[i] + ' · ' + v.toFixed(1) + '%';
      });
      const lineItem = document.createElement('div');
      lineItem.style.setProperty('--series',colours[r]);
      const label = document.createElement('span');
      label.textContent = region;
      const value = document.createElement('strong');
      value.textContent = row[index].toFixed(1) + '%';
      const delta = document.createElement('small');
      const change = row[index] - row[0];
      delta.textContent = index ? (change>0?'+':'') + change.toFixed(1) + ' pp since 2000' : 'Baseline';
      lineItem.append(label,value,delta);
      dest.append(lineItem);
    });
    slider.setAttribute('aria-valuetext', year);
    panel.querySelector('#active-year').textContent = year;
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i===index)));
  }
  buttons.forEach(button=>button.addEventListener('click',()=>{
    slider.value = button.dataset.time;
    draw();
  }));
  svg.addEventListener('click', event => {
    const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    slider.value = Math.round((point.x-50)/118);
    draw();
  });
  measure.addEventListener('change',draw);
  slider.addEventListener('input',draw);
  draw();
}

function renderWorld(container, cities, pair = [], east = false, choose) {
  const outlines = dataOf(document.getElementById('coast'));
  // Equidistant cylindrical projection, standard parallel 35° N for the regional inset.
  const [lon0,lat0,parallel,scale] = east ? [116,34.5,35,409/31] : [0,6,0,900/360];
  const xScale=scale*Math.cos(parallel*Math.PI/180);
  const xy = (lon,lat) => [450+(lon-lon0)*xScale,204.5+(lat0-lat)*scale];
  container.replaceChildren();
  const svg = svgNode('svg',{viewBox:'0 0 900 409','aria-hidden':'true'},container);
  const shapes = outlines.map(ring => 'M' + ring.map(point => xy(...point).map(n=>n.toFixed(1)).join(',')).join('L') + 'Z').join('');
  svgNode('path',{d:shapes,fill:'#d7e1ee','fill-rule':'evenodd'},svg);
  const sorted = [...cities].sort((a,b)=> Number(pair.includes(a))-Number(pair.includes(b)));
  for (const city of sorted) {
    const [cx,cy] = xy(city.lon,city.lat);
    if (cx<0 || cy<0 || cx>900 || cy>409) continue;
    const rank = pair.indexOf(city);
    const fill = rank === 0 ? '#124eb2' : rank === 1 ? '#c75122' : '#5080af';
    if (rank>=0) svgNode('circle',{cx,cy,r:16,fill,opacity:0.18},svg);
    const dot = svgNode('circle',{cx,cy,r:rank>=0?8:east?6:4.6,fill,stroke:'white','stroke-width':1.3},svg);
    if (choose) {
      const caption = city.city + ' · ' + city.rate.toFixed(2) + '%';
      svgNode('title',{},dot).textContent = caption;
      dot.classList.add('map-city');
      dot.addEventListener('pointerenter',()=>container.nextElementSibling.textContent=caption);
      dot.addEventListener('click',()=>choose(city));
    }
  }
}

function mountAtlas(panel) {
  const cities = dataOf(panel);
  const map = panel.querySelector('.atlas-map');
  const hint = panel.querySelector('.map-info');
  const controls = panel.querySelectorAll('select');
  let selected, east = false, active = 0;
  function explain() {
    hint.textContent = 'Select a dot to replace the ' + (active===0?'first':'second') + ' city.';
  }
  function pick(city) {
    const existing = selected.indexOf(city);
    if (existing >= 0) {
      active = 1-existing;
      explain();
      return;
    }
    const control = controls[active];
    active = 1-active;
    control.value = String(cities.indexOf(city));
    control.dispatchEvent(new Event('change'));
  }
  function draw(pair) {
    selected = pair;
    renderWorld(map,cities,pair,east,pick);
    const [a,b] = pair;
    const diff = a.rate-b.rate;
      const districts = document.querySelector('#district-city');
      if (districts) controls.forEach((control,i)=>{
        const field=control.closest('.city-select');
        field.querySelector('.open-district')?.remove();
        const opt=Array.from(districts.options).find(o=>o.value===pair[i].city);
        if (!opt) return;
        const link=document.createElement('a');
        link.className='open-district';
        link.href='?city='+encodeURIComponent(opt.value)+'#timeline';
        link.textContent=tr('Explore buildings in '+opt.value+' →','查看'+opt.textContent+'的建筑 →');
        link.onclick=e=>{
          if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
          e.preventDefault();
          districts.value=opt.value;
          districts.dispatchEvent(new Event('change'));
          location.hash='timeline';
          document.getElementById('timeline').scrollIntoView();
          districts.focus({preventScroll:true});
        };
        field.append(link);
      });
    panel.querySelector('[data-coverage-difference]').textContent = diff === 0
      ? 'Both cities have the same coverage.'
      : 'Coverage in ' + a.city + ' is ' + Math.abs(diff).toFixed(2) + ' percentage points ' + (diff > 0 ? 'higher' : 'lower') + ' than in ' + b.city + '.';
    explain();
  }
  map.addEventListener('pointerleave',explain);
  switches(panel,'[data-region]',b=>{
    east = b.dataset.region === 'east';
    draw(selected);
  });
  compareCities(panel,cities,draw);
}

function mountMaterials(panel) {
  const {classes, image} = dataOf(panel);
  const total = classes.reduce((sum, item) => sum + item.count, 0);
  const photos = panel.querySelector('.material-samples');
  const src = new URL((chinese?'../../../':'../../') + image, document.baseURI).href;
  for (const tile of photos.children) tile.style.backgroundImage = 'url("' + src + '")';
  const caption = panel.querySelector('.sample-caption');
  function show(index) {
    const {name, count} = classes[index];
    photos.style.setProperty('--row', index);
    photos.setAttribute('aria-label', 'Nine street views classified as ' + name);
    caption.textContent = name + ' · ' + (100 * count / total).toFixed(1) + '% of the labelled sample';
  }
  switches(panel, '[data-material]', button => show(Number(button.dataset.material)));
  show(0);
}

for (const el of document.querySelectorAll('[data-materials]')) mountMaterials(el);
for (const el of document.querySelectorAll('[data-atlas]')) mountAtlas(el);
for (const el of document.querySelectorAll('[data-goals]')) mountGoals(el);
for (const el of document.querySelectorAll('[data-land]')) mountLand(el);
for (const el of document.querySelectorAll('[data-stages]')) mountStages(el);
for (const el of document.querySelectorAll('.mini-world')) renderWorld(el,dataOf(el));

