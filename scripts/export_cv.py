"""Regenerate the two direct CV downloads with a local Chrome/Edge browser."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = 'https://yhyjoy.github.io/hanyu_yin.github.io/'


def build():
    subprocess.run([sys.executable, '-B', str(ROOT/'scripts/build.py')], check=True)


def export():
    candidates = [os.getenv('CHROME'), shutil.which('google-chrome'), shutil.which('chromium'),
                  r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                  r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    browser = next((p for p in candidates if p and Path(p).is_file()), None)
    if not browser:
        raise SystemExit('Set CHROME to the path of your Chrome or Edge executable.')
    build()
    versions = {}
    dest = ROOT/'assets/cv'
    dest.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as scratch:
        tmp = Path(scratch)
        for lang, route in [('en','cv/'), ('zh','zh/cv/')]:
            page = ROOT / route / 'index.html'
            html = page.read_text(encoding='utf-8')
            versions[lang] = re.search(r'data-cv-version="([a-f0-9]+)"', html)[1]
            # Load styles, fonts and seals from disk. Keep paper links public in the PDF.
            html = html.replace('<head>', '<head><base href="'+page.as_uri()+'">', 1)
            html = re.sub(r'(<a\b[^>]* href=")([^"]+)"',
                          lambda m:m[1]+urljoin(PUBLIC+route,m[2])+'"', html)
            html = re.sub(r'<script\b.*?</script>', '', html, flags=re.S)
            document = tmp / (lang+'.html')
            document.write_text(html, encoding='utf-8')
            out = tmp / f'Hanyu-Yin-{lang}.pdf'
            subprocess.run([browser, '--headless', '--no-first-run', '--disable-extensions',
                            '--user-data-dir='+str(tmp/'profile'), '--no-pdf-header-footer',
                            '--print-to-pdf='+str(out), document.as_uri()],
                           check=True, timeout=60, capture_output=True)
            if not out.is_file() or out.stat().st_size<10000:
                raise RuntimeError('No printable output for '+lang)
        for file in tmp.glob('*.pdf'):
            shutil.copyfile(file, dest/file.name)
    (ROOT/'content/cv-version.json').write_text(json.dumps(versions,indent=2)+'\n',encoding='utf-8')
    build()


if __name__ == '__main__':
    export()
