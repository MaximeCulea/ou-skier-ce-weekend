#!/usr/bin/env python3
"""Publish a new version: bumps VERSION/VDATE in app.js, the ?v= cache key in the three pages,
and adds a section at the top of CHANGELOG.md.

Usage:
  python3 scripts/release.py patch|minor|major|X.Y.Z "Titre de la version" "Point 1" "Point 2" ...

Every push to main gets a version (patch at least), so the footer of the live site tells which one you see.
"""
import datetime, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['index.html', 'sejour/index.html', 'club/index.html']


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    kind, title, points = sys.argv[1], sys.argv[2], sys.argv[3:]
    app = (ROOT / 'app.js').read_text()
    cur = re.search(r"const VERSION='(\d+)\.(\d+)\.(\d+)'", app)
    M, m, p = map(int, cur.groups())
    if kind == 'major': new = f'{M+1}.0.0'
    elif kind == 'minor': new = f'{M}.{m+1}.0'
    elif kind == 'patch': new = f'{M}.{m}.{p+1}'
    elif re.fullmatch(r'\d+\.\d+\.\d+', kind): new = kind
    else: sys.exit('Version invalide : ' + kind)
    today = datetime.date.today().isoformat()
    app = re.sub(r"const VERSION='[^']*',VDATE='[^']*';", f"const VERSION='{new}',VDATE='{today}';", app)
    (ROOT / 'app.js').write_text(app)
    for page in PAGES:
        f = ROOT / page
        f.write_text(re.sub(r'(app\.(?:js|css))\?v=[^"]+"', rf'\1?v={new}"', f.read_text()))
    log = ROOT / 'CHANGELOG.md'
    text = log.read_text()
    entry = f'## {new} · {today}\n\n**{title}**\n\n' + ''.join(f'- {x}\n' for x in points) + '\n'
    head, sep, rest = text.partition('\n## ')
    log.write_text(head.rstrip() + '\n\n' + entry + ('## ' + rest if sep else ''))
    import subprocess
    subprocess.run([sys.executable, str(ROOT / 'scripts' / 'build_pages.py')], check=True)
    print(f'{cur.group(0)[15:-1]} → {new} ({today}). Commit puis push.')


if __name__ == '__main__':
    main()
