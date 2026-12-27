#!/usr/bin/env python3
"""
Write sitemap.xml, the list of public pages that search engines read.

    python3 tools/build_sitemap.py            # rewrite sitemap.xml
    python3 tools/build_sitemap.py --check    # exit non-zero if it is out of date

A page is listed when it has a description, does not ask to be left out of
search ("noindex"), is not redirected in _redirects, and names itself (not
another page) as its main address. Run it after adding or removing a page.
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://www.finmango.org'
# One-off forms from the 2026 event, a print sheet, and the empty shell that shows one note at a time
SKIP = {'/barrier-breakers-apply', '/barrier-breakers-projects', '/barrier-breakers-rsvp', '/one-pager', '/post', '/404'}

moved = set()
with open('_redirects', encoding='utf-8') as f:
    for line in f:
        if line.startswith('/') and '*' not in line:
            moved.add(re.sub(r'\.html$', '', line.split()[0]))

found = []
files = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '*.html'], capture_output=True, text=True, check=True).stdout.split()
for name in files:
    if name.startswith(('apps/', 'career/', 'templates/', 'scripts/')) or not os.path.exists(name):
        continue
    with open(name, encoding='utf-8') as f:
        page = f.read()
    url = '/' + re.sub(r'(^|/)index$', r'\1', name[:-5])
    if url in SKIP or url in moved or 'content="noindex' in page or 'name="description"' not in page:
        continue
    main = re.search(r'rel="canonical" href="https?://(?:www\.)?finmango\.org([^"]*)"', page)
    if main and re.sub(r'\.html$', '', main.group(1)).rstrip('/') != url.rstrip('/'):
        continue
    found.append(url)

found.sort()
out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
out += ''.join('  <url><loc>%s%s</loc></url>\n' % (SITE, u) for u in found) + '</urlset>\n'
old = open('sitemap.xml', encoding='utf-8').read() if os.path.exists('sitemap.xml') else ''
if '--check' in sys.argv:
    print('sitemap.xml is up to date' if old == out else 'sitemap.xml is out of date: run python3 tools/build_sitemap.py')
    sys.exit(0 if old == out else 1)
with open('sitemap.xml', 'w', encoding='utf-8') as f:
    f.write(out)
print(len(found), 'pages in sitemap.xml')
