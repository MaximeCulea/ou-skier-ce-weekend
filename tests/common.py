"""Shared helpers for the Playwright scripts. Run from the repo root: python3 tests/smoke.py"""
import datetime as dt, json, os, subprocess, sys, time, socket
sys.path.insert(0, os.path.dirname(__file__))
from mocks import fc, osrm, adr2  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8765
URL = f'http://localhost:{PORT}/'


def serve():
    """Start a static server on the repo (returns the process, or None if one already answers)."""
    s = socket.socket()
    if s.connect_ex(('localhost', PORT)) == 0:
        s.close(); return None
    s.close()
    p = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    return p


def fake_club(today=None):
    """A club programme around today, so outings have forecasts."""
    t = today or dt.date.today()
    d = lambda n: (t + dt.timedelta(n)).isoformat()
    return {"club": "Ski Club Annemassien", "season": "2026-2027", "source": "https://ski-club-annemassien.clubffs.fr/", "checked": t.isoformat(),
            "outings": [{"date": d(-7), "station": "flaine", "note": "Début des cours"}, {"date": d(5), "station": "les-contamines", "label": "Les Contamines (Notre-Dame de la Gorge)"},
                        {"date": d(12), "station": "combloux", "bus": True}, {"date": d(26), "station": "praz-de-lys-sommand", "label": "Sommand", "note": "Fin des cours"}]}


def page(browser, width=390, height=844, state=None, club=None, scheme='light'):
    """New page with mocked APIs, optional localStorage state and club programme."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, color_scheme=scheme)
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    pg = ctx.new_page()
    pg.errors = []
    pg.on('pageerror', lambda e: pg.errors.append(str(e)))
    pg.route('**/api.open-meteo.com/**', fc)
    pg.route('**/router.project-osrm.org/**', osrm)
    pg.route('**/api-adresse.data.gouv.fr/**', adr2)
    pg.route('**/nominatim**', lambda r: r.abort())
    pg.route('**/raw.githubusercontent.com/**', lambda r: r.abort())
    if club is not None:
        pg.route('**/data/club.json', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(club)))
    if state is not None:
        pg.add_init_script('localStorage.setItem("skiwe.v1",%s)' % json.dumps(json.dumps(state)))
    return pg


SEEN = {"ui": {"tour": 1, "tourSj": 1, "tourCl": 1}, "v2": 1, "v3": 1, "v4": 1, "v5": 1}
