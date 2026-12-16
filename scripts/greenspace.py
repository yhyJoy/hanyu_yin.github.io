"""Render the mortality forest plot from the study's published regression table."""
from html import escape
import json
from math import log
from pathlib import Path

CONTENT = Path(__file__).resolve().parent.parent / 'content'


def position(value):
    """Position an odds ratio on an axis symmetric around the null (OR = 1)."""
    return 50 + 50 * log(value) / log(2.2)


def result_row(row):
    group, quartile = row['group'], row['quartile']
    estimate, low, high = row['oddsRatio'], row['low'], row['high']
    style = f'--low:{position(low):.4f}%;--high:{position(high):.4f}%;--point:{position(estimate):.4f}%'
    return f'''<li class="gr-row" data-gr-group="{escape(group)}">
<span class="gr-label">{escape(group)} <b>{escape(quartile)}</b></span>
<span class="gr-track" aria-hidden="true" style="{style}"><i></i><b></b></span>
<span class="gr-estimate">{estimate:.3f} <span>({low:.3f}–{high:.3f})</span></span></li>'''


def render_green(block, prefix):
    data = json.loads((CONTENT / block['data']).read_text(encoding='utf-8'))
    items = ''.join(result_row(row) for row in data['rows'])
    controls = ''.join(
        f'<button type="button" data-gr-select="{label}" aria-pressed="{str(label=="Both").lower()}">{label}</button>'
        for label in ('Both', 'Grass', 'Trees')
    )
    ticks = ''.join(f'<span style="left:{position(value):.4f}%">{value}</span>' for value in (0.5, 1, 2))
    return f'''<link rel="stylesheet" href="{prefix}assets/greenspace.css">
<section class="green-results" data-gr-results aria-labelledby="gr-heading">
<p class="kicker">Mortality estimates</p><h2 id="gr-heading">Visible grass and trees near home</h2>
<p class="gr-intro">Odds of death after an emergency visit for ischaemic heart disease, relative to the lowest exposure quartile.</p>
<div class="gr-controls" data-gr-controls hidden role="group" aria-label="Select exposure">{controls}</div>
<div class="gr-table-head" aria-hidden="true"><span>Exposure</span><span>Odds ratio</span><span>Estimate (95% CI)</span></div>
<ul class="gr-rows" aria-label="Adjusted odds ratios with 95% confidence intervals">{items}</ul>
<div class="gr-axis" aria-hidden="true"><div>{ticks}</div></div>
<p class="gr-note">Each dot is an adjusted odds ratio. Its line spans the 95% confidence interval. The centre line at 1 indicates equal odds.</p>
<details class="gr-method"><summary>How exposure and mortality were measured</summary>
<p>{escape(data['sample'])} {escape(data['exposure'])}</p><p>{escape(data['model'])}</p></details>
<p class="gr-source">Source · <a href="{escape(data['source'],quote=True)}">{escape(data['sourceLabel'])}</a></p>
</section><script src="{prefix}assets/greenspace.js" defer></script>'''
