"""Generate standalone research views with local, attributable data."""
from html import escape
from pathlib import Path
import json

CONTENT = Path(__file__).resolve().parents[1] / 'content'


def get_data(filename):
    return json.loads((CONTENT / filename).read_text(encoding='utf-8'))


def data_tag(data):
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return f'<script type="application/json" class="viz-data">{payload}</script>'


def cite(data):
    return f'<small class="dataset-source">Source · <a href="{escape(data["source"])}">{escape(data["sourceLabel"])}</a></small>'


def city_selector(rows, slot, label, default, control):
    options = ''.join(f'<option value="{i}" {"selected" if row["city"] == default else ""}>{escape(row["city"])}</option>'
                      for i, row in enumerate(rows))
    return f'''<div class="city-select" data-slot="{slot}"><label for="{control}">{label}</label>
    <div><select id="{control}">{options}</select><output></output></div><span class="city-extra"></span></div>'''


def city_coverage(block):
    cities = get_data(block['data'])
    return f'''<section class="exhibit atlas" data-atlas>
      <h2>Where do buildings have material labels?</h2>
      <p>Choose two cities to compare coverage. The map marks city centres. Each percentage is the share of local building footprints with a material label.</p>
      <div class="atlas-body"><div class="map-side">
      <div class="switches" role="group" aria-label="Map extent"><button data-region="world" aria-pressed="true">World</button><button data-region="east" aria-pressed="false">East Asia</button></div>
      <div class="atlas-map"></div><div class="map-info" aria-live="polite"></div></div>
      <div class="city-pair">{city_selector(cities,0,'First city','Beijing','coverage-city')}
      {city_selector(cities,1,'Second city','Shanghai','coverage-peer')}
      <p class="interpret" data-coverage-difference aria-live="polite"></p></div></div>
      <small class="dataset-source">Source · <a href="{escape(block['source'])}">BMAT, Table 2</a> · <a href="https://www.naturalearthdata.com/">Natural Earth</a> · City locations from <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</small>
      {data_tag(cities)}</section>'''


def material_samples(block, prefix):
    data = get_data(block['data'])
    total = sum(row['count'] for row in data['classes'])
    largest = max(row['count'] for row in data['classes'])
    controls = []
    for index, row in enumerate(data['classes']):
        width = 100 * row['count'] / largest
        controls.append(f'''<button data-material="{index}" aria-pressed="{str(index==0).lower()}">
        <span>{escape(row["name"])}</span><i><b style="width:{width:.2f}%"></b></i><span>{row["count"]:,}</span></button>''')
    return f'''<section class="exhibit materials" data-materials>
    <h2>What does the model see?</h2>
    <p>Choose a material to inspect examples from the {total:,} hand-labelled images. The counts describe the annotation sample. A façade with several materials is labelled by the one covering the largest visible area.</p>
    <div class="material-body"><div class="material-list">{"".join(controls)}</div><div>
    <div class="sample-caption" aria-live="polite"></div>
    <div class="material-samples" role="img">
    {''.join(f'<span style="--column:{i}"></span>' for i in range(9))}</div></div></div>
    {cite(data)}<small class="sample-credit">Street views arranged by material from Fig. 3 of the BMAT preprint, Yin et al. (2026), CC BY 4.0.</small>
    {data_tag(data)}</section>'''


def goal_table(data,base):
    head = ''.join(f'<th scope="col" title="{escape(goal)}"><img class="goal-icon" loading="lazy" width="57" height="57" src="{base}{i}.webp" alt="{escape(goal)}"><span>{escape(goal)}</span></th>' for i,goal in enumerate(data['goals'],1))
    rows = []
    for row in data['cities']:
        cells = ''.join(f'<td class="band-{band}">{data["ranges"][band]}</td>' for band in row['bands'])
        rows.append(f'<tr><th scope="row">{escape(row["city"])}</th><td>{row["total"]:.1f}</td>{cells}</tr>')
    return f'''<details class="matrix"><summary>All 27 cities and 17 goals</summary>
    <div class="table-scroll" tabindex="0" role="region" aria-label="City scores by goal number"><table>
    <thead><tr><th scope="col">City</th><th scope="col">Total</th>{head}</tr></thead>
    <tbody>{"".join(rows)}</tbody></table></div></details>'''


def delta_goals(block,prefix,cn=False):
    base=prefix+'assets/sdg/'+('zh-' if cn else 'en-')
    credits='图标来自联合国可持续发展目标网站。研究及评分由论文作者负责，未经联合国认可。' if cn else 'Icons from the United Nations Sustainable Development Goals. The authors are responsible for this analysis. It does not imply UN endorsement.' 
    data = get_data(block['data'])
    cities = data['cities']
    return f'''<section class="exhibit delta" data-goals data-icons="{base}"><h2>Compare sustainability across 17 goals</h2>
    <p>Choose two cities in the Yangtze River Delta. Each coloured cell shows the score range published for one goal.</p>
    <div class="pair-row">{city_selector(cities,0,'First city','Nanjing','goal-first')}
    {city_selector(cities,1,'Second city','Hangzhou','goal-second')}</div>
    <div class="delta-reading" aria-live="polite"></div>
    <div class="delta-toolbar"><div class="key">Score range {''.join(f'<span><i class="band-{i}"></i>{r}</span>' for i,r in enumerate(data['ranges']))}</div>
    <label class="check"><input type="checkbox" id="differences"> Different ranges only</label></div>
    <div class="goal-pairs"></div>{goal_table(data,base)}{cite(data)}<small class="dataset-source"><a href="https://www.un.org/sustainabledevelopment/sustainable-development-goals/">{credits}</a></small>{data_tag(data)}</section>'''


def land_cover(block):
    data = get_data(block['data'])
    measures = ''.join(f'<option value="{i}" {"selected" if i==4 else ""}>{escape(label)}</option>' for i,label in enumerate(data['categories']))
    return f'''<section class="exhibit land" data-land>
    <div class="land-head"><h2>Land cover across three urban regions</h2>
    <label>Land cover<select id="land-type">{measures}</select></label></div>
    <p>Follow the share of each region occupied by a land-cover type at five-year intervals.</p>
    <div class="land-view"><div class="land-graph"></div><div class="land-values" aria-live="polite"></div></div>
    <label class="land-time">Year <output id="active-year">2020</output>
    <input id="land-year" type="range" min="0" max="{len(data['years'])-1}" step="1" value="{len(data['years'])-1}"></label>
    <div class="year-picks">{''.join(f'<button data-time="{i}">{y}</button>' for i,y in enumerate(data["years"]))}</div>
    {cite(data)}{data_tag(data)}</section>'''


def flood_stages(block):
    data = get_data(block['data'])
    return f'''<section class="exhibit stages" data-stages><h2>What tracked the severity of flooding?</h2>
    <p>Night-time light loss was used as a measure of disruption. Compare its correlation with the tone of comments and the volume of Weibo posts.</p>
    <div class="switches" role="group" aria-label="Social media measure">
    {''.join(f'<button data-metric="{i}" aria-pressed="{str(i==0).lower()}">{m["name"]}</button>' for i,m in enumerate(data["metrics"]))}</div>
    <div class="phase-axis"><span>−1</span><span>0</span><span>+1</span></div>
    <div class="stage-values" aria-live="polite">
    {''.join(f'<div class="phase"><span>{label}</span><div class="phase-track"><i></i></div><div class="phase-stat"></div></div>' for label in ('Early flood','Later flood'))}
    <p class="interpret"></p></div>
    <p class="stage-detail">R is the correlation within each phase. The p-values test each correlation against zero. The difference between phases is descriptive.</p>
    {cite(data)}{data_tag(data)}</section>'''


def preview_graph(p):
    blocks = p.get('blocks',[])
    if not blocks:
        return ''
    kind = blocks[0]['type']
    data = get_data(blocks[0]['data'])
    if kind == 'city-coverage':
        return '<div class="mini-world" aria-hidden="true">'+data_tag(data)+'</div>'
    if kind == 'delta-goals':
        return '<div class="mini-matrix" aria-hidden="true">'+''.join(f'<i class="band-{value}"></i>' for row in data['cities'] for value in row['bands'])+'</div>'
    if kind == 'greenspace-odds':
        return '<div class="mini-odds" aria-hidden="true">'+''.join(f'<div><i style="left:{row["low"]/2*100}%;width:{(row["high"]-row["low"])/2*100}%"></i><b style="left:{row["oddsRatio"]/2*100}%"></b></div>' for row in data['rows'])+'</div>'
    if kind == 'flood-stages':
        return '<div class="mini-flood" aria-hidden="true">'+''.join(f'<div><span>{m["name"]}</span><div class="mini-bars">'+''.join(f'<i style="left:{50+min(0,m[phase][0]*100)}%;width:{abs(m[phase][0]*100)}%"></i>' for phase in ('early','late'))+'</div></div>' for m in data['metrics'])+'</div>'
    return ''

