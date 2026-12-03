"""Tests de l'extracteur, sur des extraits fidèles aux pages observées le 3 décembre 2026.

Lancer : python3 -m unittest scripts/test_scrape_live.py
"""
import datetime as dt
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scrape_live as s  # noqa: E402


def poi(typ, name, state, hours=None):
    h = '<div class="heure"><span>%s</span> <span> - </span> <span>%s </span></div>' % hours if hours else ""
    return ('<div class="POI_info"><div class="poi_type_picto"><img src="image/type/%s.svg" class="img_type" alt="pistes/remontées"></div>'
            '<div class="poi_content"><div class="nom_heure"><span class="nom">%s</span>%s</div></div>'
            '<div class="picto"><img src="image/type/DEFAULT_IMAGE_TRANSPARENTE.svg" class="img_status" alt="statut damage">'
            '<img src="image/etats/lp_runway_trail_%s.svg" class="img_status" alt="statut ouverture"></div></div>') % (typ, name, h, state)


def card(name, alt, cm):
    return ('<div class="meteo_card"><div class="bloc_title"><h2 class="bloc_title_text">%s</h2><h2>- %d m</h2></div>'
            '<div class="card-content meteo_row"><div class="meteo"><div class="meteo_matin"><img class="image_weather" src="image/meteo/skyStatus/EM-02.svg">'
            '<span class="subtext">Matin</span> <span class="text">1°C</span></div>'
            '<div class="meteo_matin"><img class="image_neige" src="image/meteo/neige.svg"><span class="text">%d cm</span><span class="subtext">Fraîche</span></div>'
            '<div class="meteo_matin"><img class="calendrier_neige" src="image/meteo/cal.svg"><span class="text">10 cm</span><span class="text_italic">01/12/2026</span></div>'
            '</div></div></div>') % (name, alt, cm)


LUMIPLAN = (
    '<html><body><div class="intro_maj">Mis &agrave; jour le 03/12/2026 &agrave; 14:36</div>'
    '<div class="legende"><img src="image/etats/lp_runway_trail_opened.svg"> Ouvert</div>'
    '<div class="bloc_meteo">' + card("FORUM", 1600, 23) + card("GRANDES PLATIERES", 2500, 250) + '</div>'
    '<div class="POI_title"><div class="title">Remontées Mécaniques</div></div>'
    + poi("GONDOLA", "TC AUP DE VERAN", "opened", ("09:00", "16:00"))
    + poi("CHAIRLIFT", "TS GERATS", "closed", ("09:00", "16:05"))
    + poi("MAGIC_CARPET", "TAPIS BISSAC", "opened", ("08:50", "17:30"))
    + poi("SURFACE_LIFT", "TK VERET", "out_period")
    + '<div class="POI_title"><div class="title">Pistes et activités</div></div>'
    + poi("DOWNHILL_SKIING_BLUE", "CENTRALE", "opened")
    + poi("DOWNHILL_SKIING_RED", "FAUST", "scheduled")
    + poi("SKI_TOURING_YELLOW", "RANDO", "opened")
    + poi("CROSS_COUNTRY_SKIING_GREEN", "FOND", "opened")
    + '</body></html>'
)


def item(color, name, status_cls, status, hours=""):
    return ('<li class="item" data-color="%s"><span class="wicon wicon-woody-icons align-center wicon-009-station-ski-alpin %s"></span>'
            '<span class="show-for-sr">Piste</span><span class="title">%s</span><div class="horaires">%s</div>'
            '<span class="status %s">%s</span></li>') % (color, color, name, hours, status_cls, status)


WOODY = (
    '<div class="snowflake-snowdepth-wrapper isRel"><div class="title-wrapper"><span class="title h6">Total snow depth</span></div>'
    '<div class="snowdepth-levels"><div class="global"><span class="value" w-tooltip-down="2200m" data-snowflake-live="snowdepth-summary-min-snow">145<small>cm</small></span></div></div></div>'
    '<div class="sector-sub-header"><span class="title">Slopes</span><span class="val">3/3</span></div><ul class="sector-content list-unstyled">'
    + item("blue", "Aller chavanette", "open", "Opened")
    + item("red", "Creux de la neige", "close", "Closed")
    + item("yellow", "Rando jordieres", "open", "Opened")
    + '</ul><div class="sector-sub-header"><span class="title">Ski lifts</span><span class="val">2/2</span></div><ul class="sector-content list-unstyled">'
    + item("", "TS Chavanette", "open", "Opened", "<span>09:00</span> - <span>16:30</span>")
    + item("", "TK Arare", "prepare", "Coming soon")
    + '</ul><div class="sector-sub-header"><span class="title">Liaisons</span></div><ul>' + item("", "Liaison", "open", "Opened") + '</ul>'
)


class TestLumiplan(unittest.TestCase):
    def setUp(self):
        self.r = s.parse_lumiplan(LUMIPLAN)

    def test_counts_only_alpine_slopes_and_lifts(self):
        self.assertEqual(self.r["lifts"], {"open": 2, "total": 4})
        self.assertEqual(self.r["slopes"], {"open": 1, "total": 2})

    def test_snow_by_altitude(self):
        self.assertEqual(self.r["snow"], [{"alt": 1600, "cm": 23}, {"alt": 2500, "cm": 250}])
        self.assertEqual((self.r["snowBase"], self.r["snowTop"]), (23, 250))

    def test_hours_ignore_magic_carpets(self):
        self.assertEqual(self.r["hours"], {"from": "09:00", "to": "16:05"})

    def test_update_time_paris_to_utc(self):
        self.assertEqual(self.r["at"], "2026-12-03T13:36:00Z")


class TestWoody(unittest.TestCase):
    def setUp(self):
        self.r = s.parse_woody(WOODY)

    def test_counts(self):
        self.assertEqual(self.r["slopes"], {"open": 1, "total": 2})
        self.assertEqual(self.r["lifts"], {"open": 1, "total": 2})

    def test_snow_and_hours(self):
        self.assertEqual(self.r["snow"], [{"alt": 2200, "cm": 145}])
        self.assertEqual(self.r["hours"], {"from": "09:00", "to": "16:30"})


class TestCleaning(unittest.TestCase):
    def test_zero_snow_means_missing(self):
        self.assertEqual(s.snow_summary([{"alt": 1040, "cm": 0}, {"alt": 2500, "cm": 0}])["snow"], [])
        r = s.snow_summary([{"alt": 1650, "cm": 57}, {"alt": 1900, "cm": 0}])
        self.assertEqual((r["snowBase"], r["snowTop"]), (57, 57))
        r = s.snow_summary([{"alt": 1000, "cm": 0}, {"alt": 2100, "cm": 145}])
        self.assertEqual((r["snowBase"], r["snowTop"]), (0, 145))

    def test_hours_keep_daytime_skiing_only(self):
        self.assertEqual(s.span_hours([("06:00", "23:30"), ("08:45", "16:30"), ("09:00", "17:00")]), {"from": "08:45", "to": "17:00"})
        self.assertIsNone(s.span_hours([("18:00", "21:00")]))


class TestScrape(unittest.TestCase):
    def test_errors_do_not_block_other_stations(self):
        pages = {"https://bulletinv3.lumiplan.pro/bulletin.php?station=ok&lang=fr": LUMIPLAN}

        def fake(url):
            if url not in pages:
                raise OSError("timeout")
            return pages[url]
        s.fetch, orig = fake, s.fetch
        try:
            res = s.scrape({"a": {"live": {"type": "lumiplan", "code": "ok"}},
                            "b": {"live": {"type": "lumiplan", "code": "ko"}},
                            "c": {}}, now=dt.datetime(2026, 12, 3, 13, 40, tzinfo=dt.timezone.utc))
        finally:
            s.fetch = orig
        self.assertEqual(list(res["stations"]), ["a"])
        self.assertIn("b", res["errors"])
        self.assertEqual(res["generated"], "2026-12-03T13:40:00Z")


if __name__ == "__main__":
    unittest.main()
