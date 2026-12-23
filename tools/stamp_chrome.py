#!/usr/bin/env python3
"""
Stamp the shared chrome (nav + mobile menu, footer, chrome script) from
templates/ into every root-level page that carries chrome markers. This is
the ONE command to run after editing templates/nav.html, templates/footer.html
or templates/chrome-script.html:

    python3 tools/stamp_chrome.py            # rewrite marked pages
    python3 tools/stamp_chrome.py --init     # also add markers to pages that
                                             # have the chrome but no markers
    python3 tools/stamp_chrome.py --check    # exit non-zero if anything would
                                             # change (CI guard)

Markers in a page look like:

    <!-- chrome:nav active="about.html" -->   ... <!-- /chrome:nav -->
    <!-- chrome:footer -->                    ... <!-- /chrome:footer -->
    <!-- chrome:script -->                    ... <!-- /chrome:script -->

The optional active="..." href marks that page, and its section heading, as
current in both the desktop menu and the phone menu.

It also keeps the ?v= on css/site.css and css/pages.css in step with the files
themselves, so browsers fetch the new styles after an edit.

Only root-level *.html files are stamped (subdirectory apps like judges/ and
ai-ready/ manage their own chrome). Pages without chrome (social/print
graphics templates) are ignored.
"""
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

MODE_INIT = '--init' in sys.argv
MODE_CHECK = '--check' in sys.argv


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


TPL = {
    'nav': read('templates/nav.html').rstrip(),
    'footer': read('templates/footer.html').rstrip(),
    'script': read('templates/chrome-script.html').rstrip(),
}

MARK = {
    'nav': (re.compile(
        r'<!-- chrome:nav( active="(?P<active>[^"]*)")? -->.*?<!-- /chrome:nav -->',
        re.S), '<!-- chrome:nav{a} -->\n{body}\n  <!-- /chrome:nav -->'),
    'footer': (re.compile(
        r'<!-- chrome:footer -->.*?<!-- /chrome:footer -->', re.S),
        '<!-- chrome:footer -->\n{body}\n  <!-- /chrome:footer -->'),
    'script': (re.compile(
        r'<!-- chrome:script -->.*?<!-- /chrome:script -->', re.S),
        '<!-- chrome:script -->\n{body}\n  <!-- /chrome:script -->'),
}


# Pages grouped under each nav heading. On these the section's heading carries
# the active marker, and the page's own links in the menus are marked current.
SECTION_PAGES = {
    'about': ('about.html', 'history.html', 'approach.html', 'posts.html',
              'get-involved.html'),
    'research': ('research.html', 'barometer.html', 'research-reports.html',
                 'research-publications.html', 'affordability-lab.html',
                 'covid-19-open-data-project.html'),
    'programs': ('education.html', 'barrier-breakers.html', 'ambassadors.html'),
    'help': ('resources.html', 'food-assistance-calculator.html',
             'food-desert-analyzer.html', 'disaster-desk.html',
             'housing-calculator.html', 'rent-vs-buy.html'),
}


def apply_active(nav_html, active):
    """Add aria-current to the nav entries matching `active`."""
    if not active:
        return nav_html
    for section, pages in SECTION_PAGES.items():
        if active in pages:
            nav_html = nav_html.replace(
                f'class="lead" data-section="{section}"',
                f'class="lead" data-section="{section}" aria-current="true"')
            nav_html = nav_html.replace(
                f'<details name="menu" data-section="{section}">',
                f'<details name="menu" data-section="{section}" open>')
    for tail in ('>', ' class="more">'):
        nav_html = nav_html.replace(f'<a href="{active}"{tail}',
                                    f'<a href="{active}" aria-current="page"{tail}')
    return nav_html


def balanced_div_end(content, start):
    """Position just after the </div> matching the <div…> opening at start."""
    pos = content.find('>', start) + 1
    depth = 1
    while depth and pos < len(content):
        m = re.compile(r'<div\b|</div>').search(content, pos)
        if not m:
            return -1
        depth += 1 if m.group(0) != '</div>' else -1
        pos = m.end()
    return pos


def init_markers(content):
    """Wrap an unmarked page's existing chrome in markers (one-time)."""
    notes = []

    # nav + mobile menu = one block, <nav id="nav"> … mobile-menu </div>
    if '<!-- chrome:nav' not in content:
        nav_start = content.find('<nav id="nav">')
        mm_start = content.find('<div class="mobile-menu" id="mobileMenu">')
        if nav_start >= 0 and mm_start > nav_start:
            mm_end = balanced_div_end(content, mm_start)
            if mm_end > 0:
                old = content[nav_start:mm_end]
                m = re.search(r'<a href="([^"]+)" aria-current="page">', old)
                active = f' active="{m.group(1)}"' if m else ''
                content = (content[:nav_start]
                           + f'<!-- chrome:nav{active} -->\n  '
                           + old + '\n  <!-- /chrome:nav -->'
                           + content[mm_end:])
                notes.append('nav-marked')

    if '<!-- chrome:footer -->' not in content:
        f_start = content.find('<footer>')
        f_end = content.find('</footer>', f_start)
        if f_start >= 0 and f_end > 0:
            f_end += len('</footer>')
            content = (content[:f_start] + '<!-- chrome:footer -->\n  '
                       + content[f_start:f_end]
                       + '\n  <!-- /chrome:footer -->' + content[f_end:])
            notes.append('footer-marked')

    if '<!-- chrome:script -->' not in content:
        anchor = '// Navigation scroll effect'
        a_pos = content.find(anchor)
        if a_pos >= 0:
            s_start = content.rfind('<script>', 0, a_pos)
            s_end = content.find('</script>', a_pos)
            if s_start >= 0 and s_end > 0:
                s_end += len('</script>')
                body = content[s_start:s_end]
                # Refuse unless every line of the script already exists in the
                # canonical template — pages sometimes append page-specific JS
                # to the chrome script, which stamping would delete.
                tpl_lines = {l.strip() for l in TPL['script'].splitlines()}
                tpl_lines.update(('<script>', '</script>', ''))
                foreign = [l for l in body.splitlines()
                           if l.strip() not in tpl_lines]
                if foreign:
                    notes.append('script-SKIPPED-page-specific-code')
                else:
                    content = (content[:s_start] + '<!-- chrome:script -->\n  '
                               + body + '\n  <!-- /chrome:script -->'
                               + content[s_end:])
                    notes.append('script-marked')

    return content, notes


def style_version(name):
    """Short fingerprint of a stylesheet, used as its cache-buster."""
    with open(name, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


STYLES = {n: style_version(n) for n in ('css/site.css', 'css/pages.css')}

changed, skipped, would_change = [], [], []
for fname in sorted(os.listdir(ROOT)):
    if not fname.endswith('.html'):
        continue
    original = read(fname)
    content = original

    # Only pages on the editorial design system carry the shared chrome;
    # legacy pages get markers as part of their migration instead.
    if MODE_INIT and 'css/site.css' in content:
        content, notes = init_markers(content)
        if notes:
            print(f'  init {fname}: {", ".join(notes)}')

    if '<!-- chrome:' not in content:
        skipped.append(fname)
        continue

    for kind, (rx, fmt) in MARK.items():
        m = rx.search(content)
        if not m:
            continue
        body = TPL[kind]
        a = ''
        if kind == 'nav':
            active = m.groupdict().get('active')
            body = apply_active(body, active)
            a = f' active="{active}"' if active else ''
        replacement = fmt.format(a=a, body=body)
        content = content[:m.start()] + replacement + content[m.end():]

    for name, version in STYLES.items():
        content = re.sub(re.escape(name) + r'(\?v=[^"]*)?"',
                         f'{name}?v={version}"', content)

    if content != original:
        would_change.append(fname)
        if not MODE_CHECK:
            with open(fname, 'w', encoding='utf-8') as f:
                f.write(content)
            changed.append(fname)

# Barrier Breakers has its own header and footer but shares css/pages.css.
for fname in sorted(os.listdir(os.path.join(ROOT, 'barrier-breakers'))):
    fname = f'barrier-breakers/{fname}'
    if not fname.endswith('.html'):
        continue
    original = read(fname)
    content = re.sub(r'css/pages\.css(\?v=[^"]*)?"',
                     f'css/pages.css?v={STYLES["css/pages.css"]}"', original)
    if content != original:
        would_change.append(fname)
        if not MODE_CHECK:
            with open(fname, 'w', encoding='utf-8') as f:
                f.write(content)
            changed.append(fname)

if MODE_CHECK:
    if would_change:
        print('STALE CHROME (run tools/stamp_chrome.py):',
              ', '.join(would_change))
        sys.exit(1)
    print('chrome in sync everywhere')
else:
    print(f'\nstamped {len(changed)} pages; '
          f'{len(skipped)} pages have no chrome markers')
