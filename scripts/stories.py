"""Render the four study narratives. Assets remain usable from a local checkout."""
from html import escape
from exhibits import data_tag, get_data


def story_preview(p):
    key = p['story']['kind']
    d = get_data(p['story']['data'])
    if key == 'land':
        names = d['cases'][3]['images']
        return '<div class="story-mini mini-aerial" data-story-mini="land">'+''.join(
            f'<img src="assets/stories/{escape(filename)}" alt="" loading="lazy">' for filename in names)+'</div>'
    if key == 'flood':
        d = {'regions': d['regions']}
    return f'<div class="story-mini" data-story-mini="{key}"><div class="mini-scene"></div>{data_tag(d)}</div>'


def pair_images(files, labels, prefix):
    return ''.join(f'<figure><img src="{prefix}{escape(name)}" alt="{escape(label)}"><figcaption>{escape(label)}</figcaption></figure>'
                   for name, label in zip(files, labels))


def option_set(labels, name, active=0):
    return '<div class="switch-row" role="group" aria-label="'+escape(name)+'">'+''.join(
        f'<button type="button" aria-pressed="{str(i==active).lower()}">{escape(label)}</button>'
        for i,label in enumerate(labels))+'</div>'


def buildings(d, folder, cn=False):
    def t(a,b):return b if cn else a
    pairs = get_data('facade-pairs.json')
    d['pairs'] = pairs['pairs']
    initial = d['pairs'][2]
    options=''.join(f'<option value="{escape(c["name"])}">{escape(t(c["name"],c["zh"]))}</option>' for c in d['cities'])
    count=len(d['cities'])
    areas=sum(len(c['areas']) for c in d['cities'])
    return f"""
    <section data-localized class="block-browser">
    <div class="field-intro"><div><span class="field-label">{t(f"{count} cities · {areas} neighbourhood samples",f"{count} 座城市 · {areas} 个片区样本")}</span>
    <h2>{t("Follow a building across years","追踪一栋建筑的历年材料记录")}</h2></div></div>
    <p class="block-invite">{t('Pick a city and a sample area, then select a coloured building to see its history. A line marks the interval in which the material label changed.','选择城市和片区，再点选有颜色的建筑。若材料标签发生过变化，记录表中的横线会标出变化发生在哪两次观测之间。')}</p>
    <div class="block-controls">
      <label>{t('City','城市')}<select id="district-city">{options}</select></label>
      <label>{t('Sample area','片区')}<select id="district-area"></select></label>
      <label>{t('Material history','材料记录')}<select id="district-kind"><option value="all">{t('All included buildings','全部入选建筑')}</option><option value="same">{t('Same label','持续一致')}</option><option value="once">{t('One change','仅变化一次')}</option></select></label>
      <div class="map-mode">{option_set([t('Latest','最近观测'),t('By year','按年份')],t('Map colouring','地图着色'))}</div>
    </div>
    <div class="block-locator"><span class="block-count" aria-live="polite"></span><span class="block-centre"></span><button type="button" class="share-block" data-share>{t('Copy building link','复制建筑链接')}</button></div>
    <div class="building-layout">
      <div class="block-stage">
        <div class="block-title"><strong class="map-date"></strong><div class="angles">{option_set(['3D',t('Plan','俯视')],t('Building projection','地图视角'))}</div></div>
        <div class="block-canvas"></div><div class="block-legend"></div>
      </div>
      <div class="building-side">
        <div class="field-label">{t('Building ID','建筑编号')}</div>
        <div class="building-choice"><button aria-label="{t('Previous building','上一栋')}">‹</button><select aria-label="{t('Building ID','建筑编号')}"></select><button aria-label="{t('Next building','下一栋')}">›</button></div>
        <div class="history" aria-label="{t('Recorded materials by year','逐年材料记录')}"></div>
        <p class="field-note building-note" aria-live="polite"></p>
      </div>
    </div>
    <div class="block-years"><button class="run" type="button">{t('Play years','逐年播放')}</button><div class="year-track"></div></div>
    <p class="readout">{t('Grey footprints are outside the filter or have no label in the selected year. The timeline shows observed years only. A different label can reflect the viewing angle or a classification error, even when it persists.','灰色表示未入选、已被筛除或当年没有观测。时间轴只展示有记录的年份。即使新标签持续出现，也可能受拍摄角度或识别误差影响，不能据此认定建筑确实翻新。')}</p>
    <details class="block-provenance"><summary>{t('How were these samples chosen?','片区和建筑是怎样筛选的？')}</summary>
    <p>{t('Each sample is centred on a roughly 300 × 210 m area chosen for repeated observations. We show histories with at least three years of the same material, or just one switch with at least two years on either side. We exclude labels classified as “other”, repeated switches and returns to an earlier label. We never fill gaps. The samples illustrate individual histories and cannot estimate citywide rates. Heights and simplified outlines give spatial context.','每座城市选取两个重复观测相对丰富的片区，取样范围约 300 × 210 米。所有已观测年份的标签必须一致且至少覆盖三年，或仅切换一次且前后各有至少两年记录。排除含“其他”类、反复变动及变回原标签的序列。未观测年份不插值。样本用于阅读单栋建筑记录，不能推算全市比例。简化轮廓和高度仅供空间定位。')}</p>
    <p class="field-source"><a href="{d['source']}">Yin et al. · BMAT</a> · <a href="https://overturemaps.org/attribution/">Overture Maps</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://doi.org/10.5281/zenodo.8174931">Zenodo</a> · Microsoft ML Buildings</p></details>
    </section>
    <div class="story-extra facade-extra">
      <div><span class="field-label">Street-view examples</span><h3>What changed in the images?</h3>
      <p>These seven pairs come from the paper. Their locations have not been matched to the selected buildings.</p>
      <div class="pair-index">{option_set([str(i+1) for i in range(len(d['pairs']))],'Photo pair',2)}</div>
      <div class="field-source"><a href="{pairs['source']}">Yin et al. · Preprint, Fig. 13b</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Figure excerpts</div></div>
      <div class="facade-pair" aria-live="polite">{pair_images(initial['images'],initial['labels'],folder)}</div>
    </div>"""


def networks(d, folder, cn=False):
    def t(a,b):return b if cn else a
    return f"""
    <div class="field-intro"><div><span class="field-label">{t("Yangtze River Delta · 27 cities","长三角 · 27 座城市")}</span>
    <h2>Same starting city, different partners</h2></div></div>
    <p class="route-intro">{t("Which partnership could strengthen the group as a whole? The network strategy uses an exponential random graph model (ERGM) to score potential cooperation using city characteristics and resource flows. At each step it selects the highest-scoring extension. The distance strategy adds the nearest partner.","如果目标是让城市群更可持续地协作，下一步应当联合谁？研究用指数随机图模型（ERGM）估计城市特征和资源流动与协作关系的联系，逐步选择模型评分最高的组团方案。另一种策略每次按距离就近选择。")}</p>
    <div class="route-tools"><div class="route-anchors">{option_set([d['cities'][key][0] for key in d['scenarios']],'Starting city')}</div>
    <div class="route-phase">{option_set(['Early','Middle','Late'],'Expansion stage',2)}<button class="run" type="button">Replay</button></div></div>
    <div class="two-maps routes">
      <div><h3>{t('Sustainable cooperation','可持续协作')}</h3><p>{t('Prioritise the group’s cooperation score','优先提升城市群的协作得分')}</p><div class="route-map"></div></div>
      <div><h3>{t('Nearest neighbour','就近选择')}</h3><p>{t('Prioritise geographic proximity','优先选择地理距离近的城市')}</p><div class="route-map"></div></div>
    </div>
    <div class="route-legend"><div class="route-key"></div><label class="find-city">Check a city <select aria-label="Find a city on both maps"></select></label></div>
    <div class="readout route-result" aria-live="polite"></div>
    <div class="differences"></div>
    <div class="field-source">{t('Select a city to compare the two strategies. The links trace the simulated sequence, not transport routes. Three stages reproduced from','点选城市即可比较两种策略。连线表示模拟加入顺序，不代表实际交通线路。三个阶段据')} <a href="{d['source']}">Yin et al. (2023), Fig. 6</a> · <a href="{d['geometrySource']['source']}">{t('27 municipal boundaries and centres · DataV','27 市边界与中心点 · DataV')}</a> · {t('Lambert conformal conic projection','兰伯特等角圆锥投影')}</div>"""


def land(d, folder,cn=False):
    def t(a,b):return b if cn else a
    return f"""
    <div class="field-intro"><div><span class="field-label">{t("Three urban regions · 2000–2020","三大城市群 · 2000—2020 年")}</span>
    <h2>{t("Eight patterns of change, eight sites","三维模型与八组遥感影像")}</h2></div></div>
    <p class="route-intro">{t('Rotate the cube, select a numbered corner or change an indicator. Drag the divider to compare the two satellite images.','旋转立方体，点选角点或切换指标升降。拖动分界线，对照变化前后的遥感影像。')}</p>
    <div class="land-layout" data-localized>
      <div class="model-side">
        <div class="cube-space"></div>
        <div class="cube-hint">{t("Drag to rotate","拖动旋转")} <button class="reset-view">{t("Reset view","重置视角")}</button></div>
       <div class="cube-list">{option_set([str(i+1) for i in range(len(d['cases']))],t('Change type','选择类型'),4)}</div>
      </div>
      <div class="land-detail">
       <div class="case-head" aria-live="polite"><span class="field-label case-id"></span><h3></h3></div>
       <div class="land-photo">
         <img class="photo-after" alt="" width="476" height="282">
         <img class="photo-before" alt="" width="476" height="282">
         <span class="photo-label">{t('Before','变化前')}</span><span class="photo-label">{t('After','变化后')}</span>
         <span class="photo-grip" aria-hidden="true">↔</span>
         <input type="range" min="0" max="100" step="1" value="50" aria-label="{t('Compare satellite images','对比遥感影像')}">
       </div>
       <div class="image-controls" role="group" aria-label="{t('Image view','影像视图')}">
        <button type="button" data-split="100">{t("Before","仅看变化前")}</button>
        <button type="button" data-split="50">{t("Compare","左右对比")}</button>
        <button type="button" data-split="0">{t("After","仅看变化后")}</button>
       </div>
       <div class="cube-choices"></div><p class="case-note" aria-live="polite"></p>
      </div>
    </div>
    <div class="field-source" data-localized>{t("The cube shows the direction of change in each grid cell. The image pairs are from Figure 10 and may differ slightly in alignment. The study period does not give the dates of individual images.","立方体表示所在网格各指标的变化方向。前后影像取自原文图 10，局部配准可能略有偏差。2000—2020 年为研究期，原图未逐一注明拍摄日期。")} <a href="{d['source']}">{t("Xiao et al. (2024), Figures 3, 8 and 10","Xiao et al. (2024)，图 3、8、10")}</a></div>"""


def flood(d,folder,cn=False):
    def t(a,b):return b if cn else a
    d['metrics'] = get_data('flood-stages.json')['metrics']
    return f"""
    <div class="field-intro"><div><span class="field-label">Hebei · Summer 2023</span>
    <h2>Fewer posts, more negative comments?</h2></div>
    <div class="flood-phase">{option_set(['Before','Early flood','Late flood'],'Flood phase',2)}</div></div>
    <div class="flood-layout">
      <div class="two-maps flood-maps">
        <div><h3>Weibo posts</h3><div class="flood-map"></div><div class="scale-bar"></div></div>
        <div><h3>Comment sentiment</h3><div class="flood-map"></div><div class="scale-bar"></div></div>
      </div>
      <div class="flood-summary">
       <span class="field-label">Compare all three stages</span>
       <select aria-label="Hebei city"></select>
       <div class="phase-table"></div>
       <p class="field-note city-flood-note" aria-live="polite"></p>
      </div>
    </div>
    <div class="flood-reading readout" aria-live="polite"></div>
    <div class="field-source">Eleven Hebei cities, redrawn from <a href="{d['source']}">Yin et al. (2025), Fig. 5</a>. The maps show published ranges. White indicates a missing sentiment score. The correlations in Fig. 6 cover the wider Beijing–Tianjin–Hebei region. <a href="{d['geometrySource']['source']}">{t("Hebei boundaries and centres · DataV · Lambert conformal conic","河北 11 市边界与中心点 · DataV · 兰伯特等角圆锥投影")}</a></div>
    <div class="story-extra flood-villages"><div><span class="field-label">Urban villages · Night-time light</span><h3>Which places took longer to recover?</h3>
     <p>Switch cities to compare light loss with days to recovery. Each row represents urban villages in the named area.</p>
     <div class="village-switch">{option_set([v[0] for v in d['villages']],'Urban village region',2)}</div></div>
     <div class="village-bars"></div>
    </div>
    <div class="village-reading" aria-live="polite"></div>
    <div class="field-source">Event-wide measures from <a href="{d['source']}">Figs. 11–13</a>. The last row covers all urban villages in the selected city. The paper reports light recovery separately from the phases of online discussion.</div>"""


RENDER = {'buildings': buildings, 'networks': networks, 'land': land, 'flood': flood}


def story_view(p, prefix, cn=False):
    cfg = p['story']
    key = cfg['kind']
    d = get_data(cfg['data'])
    folder = prefix+'assets/stories/'
    body = RENDER[key](d, folder, cn) 
    return f'<section class="narrative {key}-story" data-story="{key}" data-folder="{folder}">{body}{data_tag(d)}</section>'

