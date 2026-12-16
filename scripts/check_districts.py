"""Validate every material history. Optionally compare it to a read-only BMAT data directory."""
from pathlib import Path
import argparse
import json
import sqlite3
from collections import Counter
from itertools import groupby

DATA = Path(__file__).resolve().parents[1] / 'content/districts.json'


def classify(history):
    if not history:
        return 'context'
    if 'other' in history.values() or sorted(history) != list(history):
        raise ValueError('Ineligible category or unsorted observations')
    runs = [len(list(group)) for _, group in groupby(history.values())]
    if len(runs) == 1 and runs[0] >= 3:
        return 'consistent'
    if len(runs) == 2 and min(runs) >= 2:
        return 'single change'
    raise ValueError('Unstable or insufficient observations')


def read_originals(path, ids):
    db = sqlite3.connect(path.resolve().as_uri() + '?mode=ro', uri=True)
    try:
        db.execute('pragma query_only = on')
        marks = ','.join('?' for i in ids)
        # Original id and GeoPackage fid overlap in most files. Always verify the id column.
        rows = dict(db.execute(f'SELECT id,materials FROM buildings WHERE fid IN ({marks}) AND id=fid', list(ids)))
        missing = set(ids) - rows.keys()
        if missing:
            marks = ','.join('?' for i in missing)
            rows.update(db.execute(f'SELECT id,materials FROM buildings WHERE id IN ({marks})', list(missing)))
        return rows
    finally:
        db.close()


def verify(source=None):
    cities = json.loads(DATA.read_text(encoding='utf8'))['cities']
    files = {p.parent.name: p for p in source.rglob('*_material.gpkg')} if source else {}
    totals = Counter()
    for city in cities:
        name = city['name']
        ids = set()
        for area in city['areas']:
            counts = Counter()
            for b in area['buildings']:
                i = b['id']
                if i in ids:
                    raise ValueError(f'Duplicate {name} #{i}')
                ids.add(i)
                counts[classify(b['years'])] += 1
            if not counts['consistent'] or not counts['single change']:
                raise ValueError(f'{name} has an empty filter')
            if area['default'] not in [b['id'] for b in area['buildings'] if b['years']]:
                raise ValueError(f'{name} missing default')
            totals.update(counts)
        if not source:
            continue
        rows = read_originals(files[name],ids)
        for area in city['areas']:
            for b in area['buildings']:
                raw = rows[b['id']]
                if b['years']:
                    years = sorted(tuple(part.strip().split(':')) for part in raw.split(';') if part.strip())
                    if years != list(b['years'].items()):
                        raise ValueError(f"Original history differs for {name} #{b['id']}")
    label = 'Verified against source' if source else 'Checked histories'
    print(f"{label}: {len(cities)} cities, {sum(len(c['areas']) for c in cities)} areas, {dict(totals)}")


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', nargs='?', type=Path, help='root directory containing the original GeoPackages')
    verify(parser.parse_args().source)

