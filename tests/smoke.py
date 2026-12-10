"""Smoke test of the three pages at 390 and 1100 px: no JS error, no horizontal scroll, full guide walk.
Usage (repo root): python3 tests/smoke.py"""
import datetime as dt
from playwright.sync_api import sync_playwright
from common import serve, page, URL, SEEN, fake_club

AVO = {"id": "avoriaz", "name": "Avoriaz", "lat": 46.191, "lon": 6.773, "base": 1800, "top": 2466}
FLA = {"id": "flaine", "name": "Flaine", "lat": 46.006, "lon": 6.689, "base": 1600, "top": 2500}
t = dt.date.today()
STATES = {
    '': {**SEEN, "favs": [FLA], "addr": {"label": "12 Rue Royale 74000 Annecy", "lat": 45.9, "lon": 6.12}},
    'sejour/': {**SEEN, "trip": {"f": AVO, "from": (t + dt.timedelta(3)).isoformat(), "to": (t + dt.timedelta(5)).isoformat()}},
    'club/': SEEN,
}


def walk(pg):
    pg.evaluate("document.getElementById('tourgo').click()"); pg.wait_for_timeout(700)
    n = 0
    while not pg.evaluate("document.getElementById('tour').hidden") and n < 30:
        pg.evaluate("document.getElementById('tnext').disabled||document.getElementById('tnext').click()"); pg.wait_for_timeout(500); n += 1
    return n


def main():
    srv = serve(); bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for path, st in STATES.items():
            for w in (390, 1100):
                pg = page(b, w, state=st, club=fake_club() if path == 'club/' else None)
                pg.goto(URL + path); pg.wait_for_timeout(1500)
                sw = pg.evaluate('document.documentElement.scrollWidth'); steps = walk(pg)
                ok = not pg.errors and sw <= w and steps > 5
                bad += not ok
                print(('OK ' if ok else 'KO ') + f'/{path} {w}px · steps {steps} · scrollWidth {sw} · errors {pg.errors}')
                pg.context.close()
        b.close()
    if srv: srv.terminate()
    raise SystemExit(bad)


if __name__ == '__main__':
    main()
