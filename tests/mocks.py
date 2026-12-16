"""Simulated APIs for the Playwright tests: Open-Meteo (fc), OSRM (osrm), API Adresse (adr, adr2)."""
import json, math, random, sys
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
def fc(route):
    import datetime as dt
    q=parse_qs(urlparse(route.request.url).query)
    lats=q['latitude'][0].split(','); els=q['elevation'][0].split(','); sd=q['start_date'][0]; ed=q['end_date'][0]
    d0=dt.date.fromisoformat(sd); d1=dt.date.fromisoformat(ed); days=[]
    while d0<=d1: days.append(d0.isoformat()); d0+=dt.timedelta(days=1)
    N=24*len(days); out=[]
    for i,(la,el) in enumerate(zip(lats,els)):
        random.seed(i//2*7); el=float(el)
        times=[d+'T%02d:00'%h for d in days for h in range(24)]
        cl=[random.choice([5,10,20,80,90]) for _ in times]
        base_t=4-el/250
        sf=[0.0]*N
        if len(days)>=3:
            for k in range(24*(len(days)-3),24*(len(days)-3)+10): sf[k]=1.5   # ~15 cm the night before the second-to-last day
        if len(days)>=9:   # an older episode: 12 cm, 12 cm, a dry day, 11 cm -> one 35 cm episode (10 cm or more each side)
            for dd,amt in ((2,12),(3,12),(5,11)):
                for k in range(24*dd+2,24*dd+8): sf[k]=amt/6
        depth=[];acc=0.2+el/4000
        for x in sf: acc+=x/100; depth.append(round(acc,3))
        h={'time':times,'temperature_2m':[base_t+3*math.sin(k/24*6.28) for k in range(N)],'apparent_temperature':[base_t-6+3*math.sin(k/24*6.28) for k in range(N)],'cloud_cover':cl,
           'wind_speed_10m':[10+el/200 for _ in times],'wind_gusts_10m':[20+el/80+random.random()*20 for _ in times],
           'precipitation':[x*1.0 for x in sf],'sunshine_duration':[3600*(1-c/100) if 8<=k%24<=16 else 0 for k,c in enumerate(cl)],
           'snow_depth':depth,'freezing_level_height':[1800]*N,'snowfall':sf,
           # fog on the last day of the range, 8 h–17 h: shows the visibility tag in tests
           'temperature_850hPa':[2.0]*N,'temperature_700hPa':[-6.0]*N,'geopotential_height_850hPa':[1500.0]*N,'geopotential_height_700hPa':[3000.0]*N,
           'visibility':[300 if k>=24*(len(days)-1) and 8<=k%24<=17 else 30000 for k in range(N)]}
        dly={'time':days,'temperature_2m_max':[base_t+3-(j%2) for j in range(len(days))],'temperature_2m_min':[base_t-3-(j%2) for j in range(len(days))],'snowfall_sum':[0]*len(days),'weather_code':[1]*len(days)}
        out.append({'hourly':h,'daily':dly})
    route.fulfill(status=200,content_type='application/json',body=json.dumps(out),headers={'Access-Control-Allow-Origin':'*'})
def osrm(route):
    n=route.request.url.split('/driving/')[1].split('?')[0].count(';')
    route.fulfill(status=200,content_type='application/json',body=json.dumps({'durations':[[0]+[1800+900*i for i in range(n)]]}),headers={'Access-Control-Allow-Origin':'*'})
def adr(route):
    route.fulfill(status=200,content_type='application/json',body=json.dumps({'features':[{'properties':{'label':'Annecy 74000','score':.9},'geometry':{'coordinates':[6.12,45.9]}}]}),headers={'Access-Control-Allow-Origin':'*'})

def adr2(route):
    route.fulfill(status=200,content_type='application/json',body=json.dumps({'features':[{'properties':{'label':'12 Rue Royale 74000 Annecy','context':'74, Haute-Savoie','score':.9},'geometry':{'coordinates':[6.12,45.9]}},{'properties':{'label':'Rue Royale 74100 Annemasse','context':'74','score':.6},'geometry':{'coordinates':[6.2,46.2]}},{'properties':{'label':'Royale','context':'x','score':.5},'geometry':{'coordinates':[6.2,46.2]}}]}),headers={'Access-Control-Allow-Origin':'*'})
