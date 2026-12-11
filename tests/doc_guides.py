"""Regenerates the user guides docs/guide-*.md and their screenshots from the real in-app tour.
Usage (repo root): python3 tests/doc_guides.py   (APIs are simulated: figures in screenshots are examples)"""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
from common import serve, page, URL, ROOT, fake_club

DOCS = os.path.join(ROOT, 'docs'); IMG = os.path.join(DOCS, 'img')
MODES = [
    ('weekend', '', 'Week-end', 'Compare tes stations favorites samedi et dimanche, temps de route compris, et sache où et quand skier.'),
    ('sejour', 'sejour/', 'Mon séjour', 'Une station, tes jours de ski : la météo jour par jour, le meilleur jour et la neige fraîche.'),
    ('club', 'club/', 'Sorties du club', 'Le programme du Ski Club Annemassien, avec la météo de chaque sortie 15 jours avant.'),
]


def act(pg, mode, title):
    """Do what the step asks, like a first-time user would."""
    if title == 'Ajoute tes stations':
        for q, i in (('flai', 'flaine'), ('bor', 'le-grand-bornand')):
            pg.fill('#q', q); pg.wait_for_timeout(250); pg.click(f'[data-add="{i}"]'); pg.wait_for_timeout(500)
    elif title == 'Indique ton point de départ':
        pg.type('#addr', '12 rue roy'); pg.wait_for_timeout(700); pg.click('[data-a="0"]'); pg.wait_for_timeout(700)
    elif title == 'Choisis ta station':
        pg.fill('#tq', 'avo'); pg.wait_for_timeout(250); pg.click('[data-t="avoriaz"]'); pg.wait_for_timeout(900)


def shot(pg, name):
    png = pg.screenshot()
    Image.open(io.BytesIO(png)).convert('RGB').save(os.path.join(IMG, name), 'JPEG', quality=70, optimize=True)


def run(b, mode, path, label, pitch):
    pg = page(b, 390, 844, club=fake_club() if mode == 'club' else None)
    pg.goto(URL + path + ('?tour=1' if mode != 'weekend' else '')); pg.wait_for_timeout(1600)
    rows = []; k = 0
    while not pg.evaluate("document.getElementById('tour').hidden") and k < 30:
        pg.wait_for_timeout(500)
        tn, tt, tx = pg.evaluate("[document.getElementById('tn').textContent,document.getElementById('ttl').textContent,document.getElementById('ttx').innerText]")
        if pg.evaluate("!!document.querySelector('#ttx [data-pick]')"):
            shot(pg, 'accueil-choix.jpg')
            pg.click('[data-pick="weekend"]'); pg.wait_for_timeout(900); continue
        act(pg, mode, tt); pg.wait_for_timeout(400)
        name = f'{mode}-{k:02d}.jpg'; shot(pg, name)
        rows.append((tn, tt, tx, name)); k += 1
        pg.evaluate("document.getElementById('tnext').click()"); pg.wait_for_timeout(900)
    pg.context.close()
    md = [f'# Guide · {label}\n', f'{pitch}\n',
          f'Ce guide reprend, étape par étape, la visite guidée de la page [{label}](https://maximeculea.github.io/ou-skier-ce-weekend/{path}). '
          'Elle se lance toute seule à ta première visite ; tu peux la refaire depuis « Visite guidée », en bas de page. Les chiffres des captures sont des exemples.\n']
    for tn, tt, tx, name in rows:
        md.append(f'## {(tn + " · ") if tn else ""}{tt}\n\n{tx.strip()}\n\n<img src="img/{name}" alt="{tt}" width="300">\n')
    open(os.path.join(DOCS, f'guide-{mode}.md'), 'w').write('\n'.join(md))
    print(f'docs/guide-{mode}.md · {len(rows)} étapes')


def main():
    os.makedirs(IMG, exist_ok=True)
    for f in os.listdir(IMG):
        if f.endswith('.jpg'): os.remove(os.path.join(IMG, f))
    srv = serve()
    with sync_playwright() as p:
        b = p.chromium.launch()
        for m in MODES: run(b, *m)
        b.close()
    if srv: srv.terminate()
    import subprocess, sys
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'scripts', 'build_pages.py')], check=True)


if __name__ == '__main__':
    main()
