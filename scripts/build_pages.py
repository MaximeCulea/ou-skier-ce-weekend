"""Builds the site's reading pages from the Markdown sources, with the app's header, footer and styles.

  docs/README.md      -> guides/index.html
  docs/guide-*.md     -> guides/<mode>/index.html
  CHANGELOG.md        -> nouveautes/index.html

Run after a release or a guide regeneration (release.py and tests/doc_guides.py call it):
  python3 scripts/build_pages.py
Footer and header markup mirror TPL() in app.js: keep them in step.
"""
import html, json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://maximeculea.github.io/ou-skier-ce-weekend/'
GH = 'https://github.com/MaximeCulea/ou-skier-ce-weekend'
APP = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
VERSION = re.search(r"const VERSION='([^']+)'", APP).group(1)
LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1d4fd8"/><circle cx="46" cy="18" r="8" fill="#ffc21a"/><path d="M4 54 22 26l8 10 8-14 22 32Z" fill="#fff"/><path d="M38 22 60 54H47L41 37Z" fill="#c9d8ff"/><path d="M22 26 30 36l-5-2-6 4Z" fill="#c9d8ff"/></svg>'
MODES = {'weekend': ('Week-end', ''), 'sejour': ('Mon séjour', 'sejour/'), 'club': ('Sorties du club', 'club/')}


def footer_mountains():
    """The footer ridge comes from MNT in app.js, so both stay identical."""
    m = re.search(r'const MNT=\(\(\)=>\{.*?\n  return \{hero,foot\}\}\)\(\);', APP, re.S)
    js = m.group(0) + '\nprocess.stdout.write(MNT.foot())'
    return subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout


def inline(t, R, here):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)

    def link(m):
        label, url = m.group(1), m.group(2)
        g = re.match(r'guide-(\w+)\.md$', url)
        if g:
            url = ('' if here == 'guides' else '../') + g.group(1) + '/'
        elif url.startswith(SITE):
            url = R + url[len(SITE):]
        ext = url.startswith('http')
        return f'<a href="{url}"' + (' target="_blank" rel="noopener"' if ext else '') + f'>{label}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, t)


def md(text, R, here):
    out, para, lst, table = [], [], [], []

    def flush():
        if para:
            out.append('<p>' + inline(' '.join(para), R, here) + '</p>'); para.clear()
        if lst:
            out.append('<ul>' + ''.join('<li>' + inline(x, R, here) + '</li>' for x in lst) + '</ul>'); lst.clear()
        if table:
            rows = [r for r in table if not re.match(r'^\|\s*-', r)]
            cells = lambda r: [c.strip() for c in r.strip('|').split('|')]
            h = '<tr>' + ''.join('<th>' + inline(c, R, here) + '</th>' for c in cells(rows[0])) + '</tr>'
            b = ''.join('<tr>' + ''.join('<td>' + inline(c, R, here) + '</td>' for c in cells(r)) + '</tr>' for r in rows[1:])
            out.append(f'<table><thead>{h}</thead><tbody>{b}</tbody></table>'); table.clear()
    for line in text.splitlines():
        s = line.strip()
        if not s:
            flush(); continue
        if s.startswith('<img'):
            flush()
            src = re.search(r'src="([^"]+)"', s).group(1)
            alt = re.search(r'alt="([^"]*)"', s).group(1)
            out.append(f'<figure><img src="{R}docs/{src}" alt="{html.escape(alt)}" loading="lazy"></figure>'); continue
        h = re.match(r'^(#{1,3}) (.*)', s)
        if h:
            flush(); n = len(h.group(1))
            out.append(f'<h{n}>' + inline(h.group(2), R, here) + f'</h{n}>'); continue
        if s.startswith('|'):
            table.append(s); continue
        if s.startswith('- '):
            lst.append(s[2:]); continue
        para.append(s)
    flush()
    return '\n'.join(out)


def page(path, title, desc, body, active=None):
    depth = path.count('/') + 1
    R = '../' * depth
    nav = ''.join(f'<a href="{R}{p}"' + (' aria-current="page"' if k == active else '') + f'>{l.replace("Mon séjour","Séjour").replace("Sorties du club","Club")}</a>' for k, (l, p) in MODES.items())
    doc = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} · Où skier ce week-end ?</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)} · Où skier ce week-end ?">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{path}/">
<meta property="og:locale" content="fr_FR">
<link rel="icon" href="{R}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{R}apple-touch-icon.png">
<meta name="theme-color" content="#1d4fd8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{R}app.css?v={VERSION}">
</head>
<body class="docpage">
<!-- Generated by scripts/build_pages.py: edit the Markdown source, not this file. -->
<header class="bar" id="bar"><div class="wrap barin">
  <a class="brand" href="{R}" aria-label="Où skier ce week-end ? Accueil">{LOGO}<h1>Où skier ce week-end ?</h1></a>
  <button class="burger" id="burger" aria-expanded="false" aria-controls="nav" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
  <nav class="nav" id="nav" aria-label="Modes"><span class="modes">{nav}</span><span class="nv">Version {VERSION}</span></nav>
</div></header>
<main class="band doc"><div class="wrap">
{body}
</div></main>
<footer class="foot">
  <svg class="fm" viewBox="-1200 0 3600 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{MOUNT}</svg>
  <div class="wrap fin">
    <div class="fb">{LOGO}<div><p class="fname">Où skier ce week-end ?</p>
      <p class="fs">Fait avec <span class="fh" aria-label="amour">♥</span> par Maxime CULEA en Haute-Savoie <a class="fver" href="{R}nouveautes/">(v{VERSION})</a></p></div></div>
    <nav class="fnav" aria-label="Pied de page"><h2>Les modes</h2><a href="{R}">Week-end</a><a href="{R}sejour/">Mon séjour</a><a href="{R}club/">Sorties du club</a><h2>Le projet</h2><a href="{R}guides/">Guides</a><a href="{R}nouveautes/">Nouveautés</a><a href="{GH}" target="_blank" rel="noopener">GitHub</a></nav>
  </div>
</footer>
<script>document.getElementById('burger').onclick=function(){{var n=document.getElementById('nav'),o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)}}</script>
</body>
</html>
'''
    os.makedirs(os.path.join(ROOT, path), exist_ok=True)
    open(os.path.join(ROOT, path, 'index.html'), 'w', encoding='utf-8').write(doc)
    return path


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def main():
    global MOUNT
    MOUNT = footer_mountains()
    built = [page('guides', 'Guides', 'Les guides des trois modes de l’app, étape par étape, avec captures.', md(read('docs/README.md').replace('# Documentation utilisateur', '# Les guides', 1), '../', 'guides'))]
    for k, (label, _) in MODES.items():
        src = read(f'docs/guide-{k}.md')
        lead = re.search(r'^\n?([^#\n<][^\n]+)', src.split('\n', 2)[2] if src.count('\n') > 2 else '', re.M)
        built.append(page(f'guides/{k}', f'Guide {label}', lead.group(1) if lead else f'Guide {label}', md(src, '../../', f'guides/{k}'), k))
    built.append(page('nouveautes', 'Nouveautés', 'Le journal des versions de l’app, avec les nouveautés de chaque mise en ligne.', md(re.sub(r'\nRègle :[^\n]*\n', '\n', read('CHANGELOG.md')).replace('# Journal des modifications', '# Nouveautés', 1), '../', 'nouveautes')))
    print('pages : ' + ', '.join(p + '/' for p in built))


if __name__ == '__main__':
    main()
