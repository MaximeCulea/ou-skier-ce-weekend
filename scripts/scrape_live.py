#!/usr/bin/env python3
"""Relève l'ouverture des domaines et la neige mesurée sur les bulletins des stations.

Lit data/stations.json (clé "live" de chaque station) et écrit le JSON sur la sortie
standard, au format :
{
  "generated": "2026-12-03T13:40:00Z",
  "stations": {
    "flaine": {
      "at": "2026-12-03T13:36:00Z", "source": "lumiplan", "url": "...",
      "lifts": {"open": 3, "total": 18}, "slopes": {"open": 5, "total": 60},
      "snow": [{"alt": 1600, "cm": 23}, {"alt": 2500, "cm": 250}],
      "snowBase": 23, "snowTop": 250, "hours": {"from": "09:00", "to": "16:05"}
    }
  },
  "errors": {"station-id": "message"}
}
Bibliothèque standard uniquement. Une requête par station et par passage.
"""
import datetime as dt
import html
import json
import re
import sys
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

UA = "ou-skier-ce-weekend/1.0 (+https://github.com/MaximeCulea/ou-skier-ce-weekend)"
PARIS = ZoneInfo("Europe/Paris")
LUMIPLAN = "https://bulletinv3.lumiplan.pro/bulletin.php?station={code}&lang=fr"

LIFT_RE = re.compile(r"LIFT|GONDOLA|CHAIR|CARPET|CABLE|FUNI|TRAM")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "fr"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def iso(d):
    return d.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def span_hours(pairs):
    # Horaires de ski de jour uniquement : écarte navettes, ski de nuit et remontées piétonnes.
    pairs = [p for p in pairs if p[0] and p[1] and "07:30" <= p[0] <= "10:30" and "14:30" <= p[1] <= "18:00"]
    if not pairs:
        return None
    return {"from": min(p[0] for p in pairs), "to": max(p[1] for p in pairs)}


def snow_summary(snow):
    snow = sorted(snow, key=lambda s: s["alt"])
    # Un 0 au-dessus d'une altitude enneigée, ou des 0 partout, veut dire « non renseigné ».
    lower_snow = False
    kept = []
    for s in snow:
        if s["cm"] > 0:
            lower_snow = True
            kept.append(s)
        elif not lower_snow:
            kept.append(s)
    snow = kept if any(s["cm"] > 0 for s in kept) else []
    out = {"snow": snow, "snowBase": None, "snowTop": None}
    if snow:
        out["snowBase"] = snow[0]["cm"]
        out["snowTop"] = snow[-1]["cm"]
    return out


def parse_lumiplan(page):
    """Bulletin Lumiplan : blocs .POI_info (type, nom, horaires, état) et cartes météo par altitude."""
    page = html.unescape(page)
    lifts, slopes, hours = [0, 0], [0, 0], []
    for chunk in page.split('class="POI_info"')[1:]:
        typ = re.search(r"image/type/([A-Z_]+)\.svg", chunk)
        state = re.search(r"lp_runway_trail_([a-z_]+)\.svg", chunk)
        if not typ or not state:
            continue
        typ, is_open = typ.group(1), state.group(1) == "opened"
        if typ.startswith("DOWNHILL_SKIING"):
            slopes[1] += 1
            slopes[0] += is_open
        elif LIFT_RE.search(typ):
            lifts[1] += 1
            lifts[0] += is_open
            h = re.search(r'class="heure">\s*<span>\s*(\d\d:\d\d)\s*</span>.*?<span>\s*(\d\d:\d\d)', chunk, re.S)
            if h and typ != "MAGIC_CARPET":
                hours.append((h.group(1), h.group(2)))
    # Neige : chaque altitude « - 1600 m » précède la hauteur « image_neige … 23 cm » de sa carte.
    marks = [(m.start(), "alt", int(m.group(1))) for m in re.finditer(r"<h2[^>]*>\s*-\s*(\d{3,4})\s*m\s*</h2>", page)]
    marks += [(m.start(), "cm", int(m.group(1))) for m in re.finditer(r'image_neige.*?<span class="text">\s*(\d+)\s*cm', page, re.S)]
    snow, alt = [], None
    for _, kind, val in sorted(marks):
        if kind == "alt":
            alt = val
        elif alt is not None:
            snow.append({"alt": alt, "cm": val})
            alt = None
    at = None
    m = re.search(r"Mis\s+à\s+jour\s+le\s+(\d\d)/(\d\d)/(\d{4})\s+à\s+(\d\d):(\d\d)", page)
    if m:
        d, mo, y, hh, mi = map(int, m.groups())
        at = iso(dt.datetime(y, mo, d, hh, mi, tzinfo=PARIS))
    return {
        "at": at,
        "lifts": {"open": lifts[0], "total": lifts[1]} if lifts[1] else None,
        "slopes": {"open": slopes[0], "total": slopes[1]} if slopes[1] else None,
        "hours": span_hours(hours),
        **snow_summary(snow),
    }


def parse_woody(page):
    """Pages « ouvertures » des sites Woody (Portes du Soleil, Le Grand-Bornand…) : secteurs, li.item, .status."""
    page = html.unescape(page)
    lifts, slopes, hours = [0, 0], [0, 0], []
    for chunk in page.split("sector-sub-header")[1:]:
        title = re.search(r'<span class="title">\s*([^<]+?)\s*</span>', chunk)
        title = title.group(1).lower() if title else ""
        kind = "lift" if ("lift" in title or "remont" in title) else "slope" if ("slope" in title or "piste" in title) else None
        if not kind:
            continue
        for attrs, body in re.findall(r'<li class="item"([^>]*)>(.*?)</li>', chunk, re.S):
            status = re.search(r'<span class="status[^"]*">\s*([^<]*?)\s*</span>', body)
            is_open = bool(status and re.match(r"(open|ouvert)", status.group(1), re.I))
            if kind == "slope":
                color = re.search(r'data-color="(\w+)"', attrs)
                if not color or color.group(1) not in ("green", "blue", "red", "black"):
                    continue
                slopes[1] += 1
                slopes[0] += is_open
            else:
                lifts[1] += 1
                lifts[0] += is_open
                t = re.findall(r"(\d\d)[:h](\d\d)", re.sub(r"<[^>]+>", " ", re.search(r'class="horaires">(.*?)</div>', body, re.S).group(1)) if 'class="horaires"' in body else "")
                if len(t) >= 2:
                    hours.append(("%s:%s" % t[0], "%s:%s" % t[-1]))
    snow = []
    for attrs, cm in re.findall(r'<span class="value"([^>]*)>\s*(\d+)\s*<small>\s*cm', page):
        alt = re.search(r'w-tooltip-down="(\d{3,4})\s*m"', attrs)
        if alt:
            snow.append({"alt": int(alt.group(1)), "cm": int(cm)})
    return {
        "at": None,
        "lifts": {"open": lifts[0], "total": lifts[1]} if lifts[1] else None,
        "slopes": {"open": slopes[0], "total": slopes[1]} if slopes[1] else None,
        "hours": span_hours(hours),
        **snow_summary(snow),
    }


def scrape(stations, now=None):
    now = now or dt.datetime.now(dt.timezone.utc)
    out, errors = {}, {}
    for sid, info in stations.items():
        live = info.get("live")
        if not live:
            continue
        try:
            if live["type"] == "lumiplan":
                url = LUMIPLAN.format(code=live["code"])
                data = parse_lumiplan(fetch(url))
            elif live["type"] == "woody":
                url = live["url"]
                data = parse_woody(fetch(url))
            else:
                raise ValueError("type inconnu : %s" % live["type"])
            if not (data["lifts"] or data["slopes"] or data["snow"]):
                raise ValueError("aucune donnée reconnue dans la page")
            data["at"] = data["at"] or iso(now)
            data["source"] = live["type"]
            data["url"] = url
            out[sid] = data
        except Exception as e:  # une station en panne ne bloque pas les autres
            errors[sid] = str(e)[:200]
    return {"generated": iso(now), "stations": out, "errors": errors}


def main():
    root = Path(__file__).resolve().parent.parent
    stations = json.loads((root / "data" / "stations.json").read_text("utf-8"))["stations"]
    result = scrape(stations)
    json.dump(result, sys.stdout, ensure_ascii=False, indent=1)
    sys.stdout.write("\n")
    print("%d stations relevées, %d en erreur" % (len(result["stations"]), len(result["errors"])), file=sys.stderr)
    for sid, err in result["errors"].items():
        print("  %s : %s" % (sid, err), file=sys.stderr)
    return 0 if result["stations"] else 1


if __name__ == "__main__":
    sys.exit(main())
