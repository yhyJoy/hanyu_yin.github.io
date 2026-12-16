"""Check the two generated site trees, local assets, anchors and bibliography."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
issues = []
links = []
anchors = {}


class Scan(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.h1 = 0
        anchors[path] = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.h1 += int(tag == 'h1')
        if attrs.get('id'):
            name = attrs['id']
            if name in anchors[self.path]:
                issues.append(f'Duplicate #{name} in {self.path.relative_to(ROOT)}')
            anchors[self.path].add(name)
        for key in ('href', 'src', 'poster'):
            if attrs.get(key):
                links.append((self.path, attrs[key]))


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def contains_center(region):
    """Even-odd point-in-polygon test using the final projected SVG rings."""
    x, y = region['center']
    inside = False
    for raw in re.findall('M([^Z]+)Z', region['path']):
        ring = [tuple(map(float, pt.split(','))) for pt in raw.split()]
        x0, y0 = ring[-1]
        for x1, y1 in ring:
            if (y0 > y) != (y1 > y) and x < (x1-x0)*(y-y0)/(y1-y0)+x0:
                inside = not inside
            x0, y0 = x1, y1
    return inside


def check_maps():
    delta = read(ROOT / 'content/network-routes.json')
    hebei = read(ROOT / 'content/flood-places.json')
    if set(delta['cities']) != set(delta['regions']):
        issues.append('Mismatch between delta network nodes and administrative units')
    for group, total in [(list(delta['regions'].values()), 27), (hebei['regions'], 11)]:
        if len(group) != total or len({r['code'] for r in group}) != total:
            issues.append(f'Expected {total} unique prefecture-level units')
        for region in group:
            if not contains_center(region):
                issues.append(f"Marker outside its projected region: {region['name']}")
    for key, city in delta['cities'].items():
        if city[1:] != delta['regions'][key]['center']:
            issues.append(f"Network marker not aligned with boundary: {key}")
    # Figure 6 has different first and middle stages for Shanghai and Hefei.
    for origin, strategies in delta['scenarios'].items():
        expected = [2 if origin == 'SH' else 3, 7 if origin == 'HF' else 8, 17]
        for strategy in strategies:
            cities, counts = {origin}, []
            for phase in strategy:
                for a, b in phase:
                    if a not in cities or b in cities or b not in delta['cities']:
                        issues.append(f'Invalid city addition in {origin}: {a} to {b}')
                    cities.add(b)
                counts.append(len(cities))
            if counts != expected:
                issues.append(f'Incorrect stage sizes in Figure 6 for {origin}: {counts}')
    for city in read(ROOT / 'content/flood-shap.json')['cities']:
        if len(city['cols']) != 4 or not (ROOT / 'assets/figures' / city['file']).is_file():
            issues.append('Missing SHAP plate or column in ' + city['name'])


check_maps()


def check_presentation():
    profile = read(ROOT / 'content/profile.json')
    if len(profile['education']) != len(profile['educationZh']):
        issues.append('Check the translations of education records')
    for record in profile['education']:
        seal = profile.get('schoolLogos', {}).get(record[2])
        if seal and not (ROOT / seal['file']).is_file():
            issues.append('Missing university seal for ' + record[2])
    cases = read(ROOT / 'content/land-examples.json')['cases']
    if len(cases) != 8:
        issues.append('Expected eight cases in Figures 3 and 10')
    for index, case in enumerate(cases):
        if case['signs'] != [1 if index & bit else -1 for bit in (2, 1, 4)]:
            issues.append(f'Unexpected indicator directions in type {index+1}')
        for key in ('city','site','observations'):
            if not case.get(key) or not case.get(key+'Zh'):
                issues.append(f'Missing translation for {key} in type {index+1}')
        for frame in (0, 1):
            file = f'land-{index+1}-{frame}.webp'
            if file not in case['images'] or case['images'].index(file) != frame or not (ROOT / 'assets/stories' / file).is_file():
                issues.append('Check Figure 10 frame: ' + file)


check_presentation()


routes = set()
def add_route(route):
    for base in (ROOT, ROOT / 'zh'):
        routes.add(base / route)


for folder in ('', 'research', 'publications', 'resources', 'cv'):
    add_route(Path(folder) / 'index.html')
for topic in read(ROOT / 'content/topics.json'):
    add_route(Path('research') / topic['id'] / 'index.html')
papers = [read(path) for path in (ROOT / 'content/papers').glob('*.json')]
previews = read(ROOT / 'content/previews.json')
renderer = (ROOT / 'assets/previews.js').read_text(encoding='utf-8')
for key, labels in previews.items():
    if not any(p['id'] == key for p in papers) or f"'{key}'(u)" not in renderer:
        issues.append(f'Missing study or cover preview for {key}')
    if len(labels) != 2 or not all(isinstance(s, str) and s.strip() for s in labels):
        issues.append(f'Preview needs both captions for {key}')
for resource in re.findall(r"'((?:covers|figures|stories)/[^']+\.webp|preview-[\w-]+\.js)'",renderer):
    if not (ROOT / 'assets' / resource).is_file():
        issues.append('Missing preview asset '+resource)
for locale in (ROOT, ROOT / 'zh'):
    for route in ('index.html', 'publications/index.html'):
        markup = (locale / route).read_text(encoding='utf-8')
        if sorted(re.findall(r'data-preview="([^"]+)"', markup)) != sorted(previews):
            issues.append(f'Inconsistent preview set in {locale.name}/{route}')
for item in papers:
    folder = Path('publications') / item['id']
    add_route(folder / 'index.html')
    if item.get('related') and not any(p['id'] == item['related'] for p in papers):
        issues.append('Missing related work for ' + item['id'])
    for source in item.get('originals', []):
        if not all(source.get(k) for k in ('href', 'title', 'titleZh', 'note', 'noteZh')):
            issues.append('Incomplete publisher link in ' + item['id'])
    for key in ('kind', 'description', 'format', 'article', 'browse'):
        resource = item.get('publicResource', {})
        if resource.get(key) and not resource.get(key + 'Zh'):
            issues.append(f"{item['id']} resource needs {key}Zh")
    for key in ('question', 'lead', 'area', 'shortTitle', 'summary', 'finding', 'context', 'teaser', 'exploreLabel'):
        if item.get(key) and not item.get(key + 'Zh'):
            issues.append(f"{item['id']} needs {key}Zh")
    for medium in item.get('media', []) + ([item['cover']] if item.get('cover') else []):
        for key in ('alt', 'caption'):
            if medium.get(key) and not medium.get(key + 'Zh'):
                issues.append(f"{item['id']} media needs {key}Zh")
    en = ROOT / folder / 'citation.bib'
    zh = ROOT / 'zh' / folder / 'citation.bib'
    if not (en.exists() and zh.exists() and en.read_bytes() == zh.read_bytes()):
        issues.append('Missing or inconsistent citation for ' + item['id'])

for path in sorted(routes):
    if not path.is_file():
        issues.append('Missing ' + str(path.relative_to(ROOT)))
        continue
    parser = Scan(path)
    parser.feed(path.read_text(encoding='utf-8'))
    parser.close()
    if parser.h1 != 1:
        issues.append(f'{path.relative_to(ROOT)} has {parser.h1} h1 elements')
for source, link in links:
    parts = urlsplit(link)
    if parts.scheme or parts.netloc:
        continue
    dest = (source.parent / unquote(parts.path)).resolve() if parts.path else source
    if not dest.is_file() or ROOT not in dest.parents:
        issues.append(f'{source.relative_to(ROOT)} missing local file {link}')
    elif parts.fragment and dest in anchors and unquote(parts.fragment) not in anchors[dest]:
        issues.append(f'{source.relative_to(ROOT)} missing target {link}')
if issues:
    raise SystemExit('\n'.join(issues))
print(f'Checked {len(routes)} pages, {len(papers)} bilingual references and all local links.')

