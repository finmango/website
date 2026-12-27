#!/usr/bin/env python3
"""
Point every page at its own sharing picture (images/share/<page>.jpg, made by
scripts/share-images.js) and fill in any missing sharing tags, so a link shows
the right picture, title and description in messages and on social media.

    python3 tools/stamp_share_tags.py            # rewrite pages
    python3 tools/stamp_share_tags.py --check    # exit 1 if a page is out of step

The ?v= on the picture changes with its contents, so apps fetch the new one.
"""
import glob, hashlib, html, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CHECK = '--check' in sys.argv
SITE = 'https://www.finmango.org/'


def meta(s, key):
    for m in re.finditer(r'<meta\b[^>]*>', s):
        if re.search(r'(?:property|name)="%s"' % re.escape(key), m.group(0)):
            c = re.search(r'content="([^"]*)"', m.group(0), re.S)
            return m, (c.group(1) if c else '')
    return None, None


def put(s, key, value):
    """Set a tag, adding it before </head> if the page has none."""
    attr = 'name' if key.startswith('twitter:') else 'property'
    tag = '<meta %s="%s" content="%s">' % (attr, key, value)
    m, old = meta(s, key)
    if m:
        return s if old == value else s[:m.start()] + tag + s[m.end():]
    i = s.index('</head>')
    return s[:i] + '  ' + tag + '\n' + s[i:]


urls = re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml', encoding='utf-8').read())
changed = 0
for url in urls:
    slug = url[len(SITE):] or 'index'
    slug = slug + 'index' if slug.endswith('/') else slug
    if not os.path.exists(slug + '.html'):
        slug += '/index'
    page = slug + '.html'
    s = before = open(page, encoding='utf-8', newline='').read()
    title = re.sub(r'\s+', ' ', re.search(r'<title>(.*?)</title>', s, re.S).group(1)).strip().replace('"', '&quot;')
    desc = re.sub(r'\s+', ' ', meta(s, 'description')[1] or '').strip()
    pic = 'images/share/%s.jpg' % slug.replace('/', '-')
    if os.path.exists(pic):
        v = hashlib.md5(open(pic, 'rb').read()).hexdigest()[:8]
        img = '%s%s?v=%s' % (SITE, pic, v)
        s = put(s, 'og:image', img)
        s = put(s, 'og:image:width', '1200')
        s = put(s, 'og:image:height', '630')
        s = put(s, 'og:image:alt', title)
    img = meta(s, 'og:image')[1]
    s = put(s, 'twitter:image', img)
    s = put(s, 'twitter:card', 'summary_large_image')
    for key, value in (('og:title', title), ('og:description', desc), ('og:url', url)):
        if value and not meta(s, key)[1]:
            s = put(s, key, value)
    if s != before:
        changed += 1
        if not CHECK:
            open(page, 'w', encoding='utf-8', newline='').write(s)
print('%d of %d pages %s' % (changed, len(urls), 'out of step' if CHECK else 'updated'))
sys.exit(1 if CHECK and changed else 0)
