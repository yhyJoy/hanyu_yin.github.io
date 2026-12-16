from html import escape
import json
from pathlib import Path


CONTENT = Path(__file__).resolve().parents[1] / "content"


def render_flood(block, prefix):
    data = json.loads((CONTENT / block["data"]).read_text(encoding="utf-8"))
    area_types = data["areaTypes"]
    categories = data["categories"]
    default = next(row for row in categories if row["category"] == "Retail")
    options = "".join(
        f'<option value="{i}" {"selected" if row == default else ""}>{escape(row["category"])}</option>'
        for i, row in enumerate(categories)
    )
    bars = "".join(
        f'<li><span>{escape(area)}</span><span class="flood-track" aria-hidden="true">'
        f'<i style="width:{share / 30 * 100:.2f}%"></i></span><strong>{share:.1f}%</strong></li>'
        for area, share in zip(area_types, default["share"])
    )
    # These literal measurements also remain available when scripts are disabled.
    table = "".join(
        f'<tr><th scope="row">{escape(row["category"])}</th>'
        + "".join(f"<td>{p:.1f}% / {lq:.2f}</td>" for p, lq in zip(row["share"], row["concentration"]))
        + "</tr>" for row in categories
    )
    headings = "".join(f'<th scope="col">{escape(area)}</th>' for area in area_types)
    base = escape(prefix, quote=True)
    chart_data = json.dumps(data, ensure_ascii=True).replace("<", r"\u003c")
    return f'''<link rel="stylesheet" href="{base}assets/flood.css">
<section class="flood-comparison" data-flood-comparison>
  <h2>What distinguishes flood-affected neighborhoods?</h2>
  <p>The study grouped affected areas by the places they contain. Compare the mix of shops, homes and other points of interest across five neighborhood types.</p>
  <div class="flood-controls" hidden>
    <label>Point of interest<select data-flood-category>{options}</select></label>
    <label>Measure<select data-flood-metric><option value="share">Share of all places (%)</option>
      <option value="concentration">Relative concentration (LQ)</option></select></label>
  </div>
  <div data-flood-reading aria-live="polite" aria-atomic="true">
    <h3 data-flood-title>Retail · Share of all places</h3>
    <ul class="flood-bars">{bars}</ul>
    <p data-flood-note>Each bar gives the percentage of all points of interest in that neighborhood type classified as retail.</p>
  </div>
  <details><summary>View all published values</summary>
    <div class="flood-table" tabindex="0" role="region" aria-label="Table 2 values">
      <table><caption>Share of places (%) / location quotient</caption>
        <thead><tr><th scope="col">Place category</th>{headings}</tr></thead><tbody>{table}</tbody></table>
    </div>
  </details>
  <p class="flood-source">Source · <a href="{escape(data["source"], quote=True)}">{escape(data["sourceLabel"])}</a></p>
  <script type="application/json" data-flood-values>{chart_data}</script>
</section><script defer src="{base}assets/flood.js"></script>'''
