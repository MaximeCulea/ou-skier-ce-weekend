/* Où skier ce week-end ? : shared core for every page (week-end, séjour).
   A page sets window.APP_MODE, loads app.css + app.js and gets the same strates:
   header, hero + mountain, ridge, tiles, settings, data, guide, pre-footer, footer, tour. */
(function(){
/* version shown in the footer, the menu and Données; bumped on every push by scripts/release.py */
const VERSION='1.1.8',VDATE='2026-12-19';
const MODE=window.APP_MODE||'weekend',TR=MODE==='sejour',CL=MODE==='club',SJ=TR||CL;
const BASE=new URL('.',document.currentScript.src).href,R=BASE;
const TPL=()=>`
<header class="bar" id="bar"><div class="wrap barin">
  <a class="brand" href="#top" aria-label="Où skier ce week-end ? Haut de page"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1d4fd8"/><circle cx="46" cy="18" r="8" fill="#ffc21a"/><path d="M4 54 22 26l8 10 8-14 22 32Z" fill="#fff"/><path d="M38 22 60 54H47L41 37Z" fill="#c9d8ff"/><path d="M22 26 30 36l-5-2-6 4Z" fill="#c9d8ff"/></svg><h1>Où skier ce week-end ?</h1></a>
  <button class="shr" id="share" aria-expanded="false" aria-controls="sharebox" aria-label="Partager"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg><span>Partager</span></button>
  <button class="burger" id="burger" aria-expanded="false" aria-controls="nav" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
  <nav class="nav" id="nav" aria-label="Actions"><span class="modes"><a href="${R}"${SJ?"":" aria-current=\"page\""}>Week-end</a><a href="${R}sejour/"${TR?" aria-current=\"page\"":""}>Séjour</a><a href="${R}club/"${CL?" aria-current=\"page\"":""}>Club</a></span><a href="#reglages">Réglages</a><a href="#donnees">Données <small id="age"></small></a><a href="#guide">Visite guidée</a><span class="nv">Version ${VERSION}</span></nav>
</div>
  <div class="sbox" id="sharebox" hidden role="dialog" aria-label="Partager">
    <p class="sbt">Partager ${TR?"ton séjour":CL?"les sorties du club":"l’app"}</p>
    <button class="sopt" id="sh-set"><b>${TR?"Avec mon séjour et mes réglages":CL?"Avec mes réglages":"Avec mes stations et mes réglages"}</b><small id="sh-what"></small></button>
    <button class="sopt" id="sh-app"><b>Le lien de l’app, sans réglages</b><small>Chacun configure ses propres ${TR?"séjour et critères":CL?"critères":"stations et critères"}.</small></button>
  </div>
</header>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<div class="stale" id="stale" hidden><div class="wrap"><span id="stxt"></span> <button class="btn sm" id="rf2">Actualiser maintenant</button></div></div>
<section class="band top" id="top" style="padding-bottom:12px">
  <div class="wrap">
    <p id="sub" style="margin-top:0">Prévisions samedi et dimanche, en bas et au sommet de tes stations.</p>
    <div class="verdict">
      <div class="vcard" id="hero"><p>Chargement des prévisions…</p></div>
      <div class="fig" id="fig" aria-label="Profil de la station recommandée"><svg id="svg"></svg></div>
    </div>
    <div class="sem" id="sem" role="group" aria-label="La semaine avant" data-tour="sem" hidden></div>
  </div>
</section>

<div class="hridge" aria-hidden="true"><svg id="chain" viewBox="-1200 0 3600 170" preserveAspectRatio="xMidYMax slice"></svg></div>
<main>
  <section class="band" id="sec-rank"><div class="wrap">
    <div id="note"></div>
    <h2>${TR?"Jour par jour":CL?"Les sorties":"Classement"}</h2>
    <div class="seg wk" role="group" aria-label="Jour">
      <button id="v-sat" aria-pressed="false">Samedi</button>
      <button id="v-sun" aria-pressed="false">Dimanche</button>
      <button id="v-best" aria-pressed="false">Meilleur jour par station</button>
    </div>
    <div class="rank" id="rank"></div>
  </div></section>


  <section class="band" id="sec-set" style="padding-top:0"><div class="wrap">
    <details class="fold" id="reglages">
      <summary><h2>Réglages</h2><span class="rc" id="ssum"></span></summary>
      <div class="fold-in">
        <div class="set">
          <div class="panel sj">
            <h3>Mon séjour</h3>
            <div data-tour="trip" class="tt"><label for="tq">Station</label>
            <input type="text" id="tq" placeholder="Ex. Avoriaz, Flaine…" autocomplete="off">
            <div class="sugg" id="tsugg"></div></div>
            <div data-tour="dates" class="tt"><div class="inl" style="margin-top:10px">
              <div style="flex:1 1 130px"><label for="tfrom">Du</label><input type="date" id="tfrom"></div>
              <div style="flex:1 1 130px"><label for="tto">Au</label><input type="date" id="tto"></div>
            </div></div>
          </div>
          <div class="panel wk">
            <h3>Point de départ</h3>
            <div data-tour="dep" class="tt"><label for="addr">Ton adresse</label>
            <input type="text" id="addr" placeholder="Commence à taper : 12 rue Royale, Annecy" autocomplete="off">
            <div class="sugg" id="asugg"></div>
            <div class="inl" style="margin-top:8px"><button class="btn" id="geo">Me localiser</button></div>
            <p class="hint" id="addrinfo" aria-live="polite"></p></div>
            <h3 style="margin-top:22px">Mes stations et mes parkings</h3>
            <div data-tour="sta" class="tt"><label for="q">Ajouter une station</label>
            <input type="text" id="q" placeholder="Ex. Flaine, Megève, Verbier…" autocomplete="off">
            <div class="sugg" id="sugg"></div></div>
            <div class="fvs" id="favs"></div>
            <details class="sub" id="custom" style="margin-top:10px">
              <summary>Station absente de la liste ?</summary>
              <div class="inl"><input type="text" id="cq" placeholder="Nom du village"><button class="btn" id="cgo">Chercher</button></div>
              <div class="sugg" id="csugg"></div>
              <div class="inl" style="margin-top:6px">
                <div style="flex:1 1 120px"><label for="cb">Alt. bas (m)</label><input type="number" id="cb" inputmode="numeric"></div>
                <div style="flex:1 1 120px"><label for="ct">Alt. sommet (m)</label><input type="number" id="ct" inputmode="numeric"></div>
              </div>
              <button class="btn pri" id="cadd" style="margin-top:10px" disabled>Ajouter cette station</button>
            </details>
          </div>
          <div class="panel">
            <div data-tour="w" class="tt"><h3>Ce qui compte : 100 points</h3>
            <div class="seg sm" id="presets" role="group" aria-label="Profils"></div>
            <div id="wctl"></div>
            <div class="tot100"><span>Total</span><b id="wtot">100 / 100</b></div></div>
            <div data-tour="g" class="tt"><h3 style="margin-top:18px">Seuils éliminatoires</h3>
            <div id="gctl"></div></div>
            <div data-tour="r" class="tt wk"><h3 style="margin-top:18px">Arbitrage route</h3>
            <div id="rctl"></div>
            <p class="hint" id="routehint"></p></div>
            <button class="btn" id="reset" style="margin-top:10px">Réglages par défaut</button>
          </div>
        </div>
      </div>
    </details>
  </div></section>
  <section class="band" id="sec-data" style="padding-top:0"><div class="wrap">
    <details class="fold" id="donnees">
      <summary><h2>Données</h2><span class="rc" id="dsum"></span></summary>
      <div class="fold-in">
        <div class="inl" style="align-items:center;margin-bottom:10px"><button class="btn pri" id="rf">Actualiser les données</button><span class="hint" id="dage" style="margin:0"></span></div>
        <div class="scroll"><table class="src"><thead><tr><th>Donnée</th><th>Source</th><th>Mise à jour</th></tr></thead><tbody id="srcs"></tbody></table></div>
        <details class="sub why" open><summary>Comment la note est calculée</summary>
        <p>Sur les heures de ski (9 h à 16 h), tes 100 points sont répartis entre soleil (surtout au sommet), vent, froid et neige. La neige est notée en bas (40 %) et en haut (60 %), mesurée sur le bulletin des pistes quand il existe, sinon estimée par le modèle. Chaque niveau est comparé à la meilleure de tes stations : en haut, au-delà de ta « neige suffisante », toutes sont à égalité ; en bas, dès la moitié de ce seuil. Le bas, c’est le point de mesure le plus bas du bulletin (le village ou le pied des pistes) : une station sans neige en bas perd donc des points, même avec beaucoup de neige au sommet. La fraîcheur compte aussi : la neige tombée les trois jours avant 8 h (la veille à 100 %, l’avant-veille à 70 %, trois jours avant à 40 %), comparée aux autres ${CL?'sorties affichées':SJ?'jours du séjour':'stations'}, pèse 30 % du critère neige dès qu’il en est tombé ; la neige du jour même ne compte pas, elle gâche surtout la visibilité. Deux seuils éliminatoires s'appliquent ensuite : des rafales au sommet au-dessus de ta limite (jusqu'à −70 %) ou une neige sous ton minimum (jusqu'à −50 %). ${CL?'Pour les sorties du club, la route ne compte pas.':SJ?'En séjour, la route ne compte pas.':'Enfin, chaque demi-heure de route retire un nombre fixe de points (5 par défaut), sans lien avec la météo.'}</p>
        <p class="hint">La limite pluie/neige est estimée à partir de l’isotherme 0 °C d’Open-Meteo, moins 300 m. Limites : les trajets ne tiennent pas compte du trafic ni des conditions hivernales ; les altitudes et coordonnées des stations sont approximatives ; sans relevé du bulletin des pistes (voyant gris), la hauteur de neige est une estimation du modèle météo.</p>
        </details>
      </div>
    </details>
  </div></section>


  <section class="band" style="padding-top:0"><div class="wrap">
    <details class="fold" id="guide">
      <summary><h2>Visite guidée</h2><span class="rc" id="gsum"></span></summary>
      <div class="fold-in">
        <div class="prog"><i id="gprog"></i></div>
        <ol class="steps" id="steps"></ol>
        <button class="btn pri" id="tourgo" style="margin-top:12px">Refaire la visite guidée</button>
      </div>
    </details>
  </div></section>

  <section class="pre" aria-label="${TR?"Ton séjour":CL?"Le club":"Ton week-end"} en bref"><div class="wrap"><ul class="pf" id="pf"></ul></div></section>
  <footer class="foot">
    <svg class="fm" id="fmnt" viewBox="-1200 0 3600 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true"></svg>
    <div class="wrap fin">
      <div class="fb"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1d4fd8"/><circle cx="46" cy="18" r="8" fill="#ffc21a"/><path d="M4 54 22 26l8 10 8-14 22 32Z" fill="#fff"/><path d="M38 22 60 54H47L41 37Z" fill="#c9d8ff"/><path d="M22 26 30 36l-5-2-6 4Z" fill="#c9d8ff"/></svg><div><p class="fname">Où skier ce week-end ?</p>
        <p class="fs">Fait avec <span class="fh" aria-label="amour">♥</span> par Maxime CULEA en Haute-Savoie <a class="fver" href="${R}nouveautes/" title="Version du ${new Date(VDATE+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}">(v${VERSION})</a></p></div></div>
      <nav class="fnav" aria-label="Pied de page"><h2>Les modes</h2><a href="${R}">Week-end</a><a href="${R}sejour/">Mon séjour</a><a href="${R}club/">Sorties du club</a><h2>Le projet</h2><a href="${R}guides/">Guides</a><a href="${R}nouveautes/">Nouveautés</a><a href="https://github.com/MaximeCulea/ou-skier-ce-weekend" target="_blank" rel="noopener">GitHub</a></nav>
    </div>
  </footer>
<div id="tour" hidden><div class="tspot" id="tspot"></div><div class="tbub" id="tbub" role="dialog" aria-modal="false" aria-labelledby="ttl"><span class="tarr" id="tarr"></span><p class="tn" id="tn"></p><h3 id="ttl"></h3><p id="ttx"></p><div class="tact"><button class="tskip" id="tskip">Passer</button><button class="btn pri" id="tnext">Suivant</button></div></div></div>
</main>

`;
document.body.dataset.mode=MODE;document.getElementById('app').innerHTML=TPL();
{
const CAT=[
["La Clusaz",45.904,6.423,1100,2600],["Le Grand-Bornand",45.942,6.428,1000,2100],["Manigod",45.861,6.371,1400,1810],["Flaine",46.006,6.689,1600,2500],["Les Carroz",46.025,6.640,1140,2500],["Samoëns",46.083,6.727,720,2500],["Morillon",46.084,6.677,700,2500],["Avoriaz",46.191,6.773,1800,2466],["Morzine",46.179,6.709,1000,2460],["Les Gets",46.159,6.669,1172,2002],["Châtel",46.270,6.841,1200,2200],["La Chapelle-d'Abondance",46.295,6.786,1010,1700],["Praz de Lys-Sommand",46.143,6.597,1450,2000],["Hirmentaz",46.259,6.456,1000,1600],["Les Brasses",46.181,6.420,900,1500],["Le Semnoz",45.798,6.105,1450,1700],["La Sambuy",45.716,6.290,1150,1850],["Megève",45.857,6.617,1113,2353],["Saint-Gervais",45.892,6.712,850,2353],["Les Contamines",45.821,6.727,1164,2500],["Combloux",45.896,6.641,1000,1853],["Les Houches",45.890,6.799,950,1900],["Chamonix Brévent-Flégère",45.923,6.869,1035,2525],["Argentière Grands Montets",45.983,6.927,1235,2765],["Le Tour Balme",46.000,6.950,1453,2270],["Praz-sur-Arly",45.837,6.571,1036,2069],["Notre-Dame-de-Bellecombe",45.809,6.519,1130,2069],["Crest-Voland",45.792,6.502,1230,2069],["Les Saisies",45.758,6.533,1650,2069],["Arêches-Beaufort",45.687,6.564,1050,2300],
["Val d'Isère",45.448,6.980,1850,3456],["Tignes",45.469,6.906,2100,3456],["Les Arcs",45.572,6.807,1200,3226],["La Plagne",45.507,6.677,1250,3250],["La Rosière",45.627,6.849,1176,2800],["Sainte-Foy-Tarentaise",45.583,6.900,1550,2620],["Courchevel",45.415,6.634,1300,2738],["Méribel",45.397,6.566,1400,2952],["Val Thorens",45.298,6.580,2300,3230],["Les Menuires",45.323,6.538,1850,2850],["La Tania",45.432,6.596,1350,2738],["Pralognan",45.381,6.721,1410,2355],["Valmorel",45.461,6.443,1250,2550],["Saint-François-Longchamp",45.411,6.360,1450,2550],["La Toussuire",45.256,6.290,1400,2620],["Le Corbier",45.236,6.268,1450,2620],["Saint-Sorlin-d'Arves",45.220,6.234,1550,2620],["Valloire",45.165,6.430,1430,2600],["Valmeinier",45.180,6.480,1500,2600],["Val Cenis",45.280,6.900,1300,2800],["Aussois",45.228,6.741,1500,2750],["Bonneval-sur-Arc",45.372,7.050,1800,3000],["La Norma",45.200,6.700,1350,2750],["Les Karellis",45.226,6.405,1600,2520],["La Féclaz",45.645,5.985,1350,1550],["Le Collet d'Allevard",45.380,6.130,1450,2100],
["Alpe d'Huez",45.093,6.071,1250,3330],["Les 2 Alpes",45.010,6.123,1300,3568],["Chamrousse",45.127,5.877,1650,2250],["Les 7 Laux",45.250,6.010,1350,2400],["Villard-de-Lans",45.073,5.551,1050,2050],["Autrans",45.175,5.542,1050,1710],
["Serre Chevalier",44.936,6.556,1200,2800],["Montgenèvre",44.932,6.725,1860,2700],["Vars",44.574,6.698,1650,2750],["Risoul",44.620,6.637,1850,2750],["Orcières",44.695,6.326,1850,2725],["Puy-Saint-Vincent",44.825,6.488,1400,2700],["SuperDévoluy",44.670,5.920,1500,2510],["Isola 2000",44.187,7.155,1800,2610],["Auron",44.226,6.931,1600,2450],["Pra-Loup",44.373,6.605,1500,2600],
["Les Rousses",46.485,6.063,1120,1680],["Monts Jura (Lélex-Crozet)",46.300,5.937,900,1680],["Métabief",46.773,6.346,900,1430],
["Verbier",46.096,7.228,1500,3330],["Champéry",46.177,6.869,1050,2275],["Villars",46.300,7.056,1250,2120],["Les Diablerets",46.350,7.159,1150,2120],["Leysin",46.343,7.012,1260,2205],["Nendaz",46.186,7.293,1400,3330],["Veysonnaz",46.198,7.335,1300,2700],["Crans-Montana",46.311,7.481,1500,3000],["Anzère",46.296,7.398,1500,2420],["Ovronnaz",46.198,7.170,1350,2500],["Grimentz",46.179,7.577,1570,2900],["Zinal",46.134,7.627,1670,2895],["Zermatt",46.020,7.749,1620,3883],["Saas-Fee",46.108,7.928,1800,3600],["Adelboden",46.493,7.560,1350,2360],["Grindelwald",46.624,8.041,1034,2500],["Wengen",46.606,7.922,1270,2320],["Mürren",46.559,7.892,1650,2970],["Engelberg",46.820,8.405,1050,3020],["Andermatt",46.635,8.594,1440,2961],["Laax",46.808,9.260,1100,3018],["Davos",46.800,9.836,1560,2844],["St. Moritz",46.498,9.838,1820,3057],
["Courmayeur",45.796,6.970,1224,2755],["La Thuile",45.715,6.951,1441,2641],["Cervinia",45.934,7.630,2050,3480],["Pila",45.735,7.311,1800,2700],["Sestrières",44.956,6.879,2035,2820],
["Saint-Lary",42.817,0.322,1700,2515],["Grand Tourmalet",42.910,0.180,1400,2500],["Peyragudes",42.791,0.452,1600,2400],["Cauterets",42.868,-0.124,1730,2415],["Font-Romeu",42.505,2.035,1750,2213],
["La Bresse-Hohneck",48.020,6.990,900,1350],["Gérardmer",48.054,6.873,750,1150],["Super-Besse",45.508,2.854,1350,1850],["Le Lioran",45.081,2.751,1160,1850]
].map(([name,lat,lon,base,top])=>({id:slug(name),name,lat,lon,base,top}));
const OFFICIAL={"la-clusaz":"https://www.laclusaz.com","le-grand-bornand":"https://www.legrandbornand.com","flaine":"https://www.flaine.com","les-carroz":"https://www.lescarroz.com","samoens":"https://www.samoens.com","avoriaz":"https://www.avoriaz.com","morzine":"https://www.morzine-avoriaz.com","les-gets":"https://www.lesgets.com","chatel":"https://www.chatel.com","megeve":"https://www.megeve.com","saint-gervais":"https://www.saintgervais.com","les-contamines":"https://www.lescontamines.com","combloux":"https://www.combloux.com","chamonix-brevent-flegere":"https://www.chamonix.com","argentiere-grands-montets":"https://www.chamonix.com","le-tour-balme":"https://www.chamonix.com","les-houches":"https://www.chamonix.com","les-saisies":"https://www.lessaisies.com","val-d-isere":"https://www.valdisere.com","tignes":"https://www.tignes.net","les-arcs":"https://www.lesarcs.com","la-plagne":"https://www.la-plagne.com","la-rosiere":"https://www.larosiere.net","courchevel":"https://www.courchevel.com","meribel":"https://www.meribel.net","val-thorens":"https://www.valthorens.com","les-menuires":"https://lesmenuires.com","valloire":"https://www.valloire.net","alpe-d-huez":"https://www.alpedhuez.com","les-2-alpes":"https://www.les2alpes.com","chamrousse":"https://www.chamrousse.com","serre-chevalier":"https://www.serre-chevalier.com","verbier":"https://www.verbier.ch","zermatt":"https://www.zermatt.ch","saas-fee":"https://www.saas-fee.ch","crans-montana":"https://www.crans-montana.ch","courmayeur":"https://www.courmayeurmontblanc.it"};
function slug(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
const KEY='skiwe.v1';
const DEFW={sun:40,wind:20,cold:20,snow:20},DEFR=5,DEFG={gust:60,snow:15,enough:60};
const CRIT=[["sun","Soleil","surtout au sommet"],["wind","Vent","moins il y en a, mieux c'est"],["cold","Froid","neige qui reste bonne"],["snow","Neige","hauteur au-dessus du minimum"]];
const PRESETS=[["Équilibré",{sun:40,wind:20,cold:20,snow:20}],["Grand soleil",{sun:65,wind:15,cold:15,snow:5}],["Pas de vent",{sun:40,wind:35,cold:15,snow:10}],["Bonne neige",{sun:35,wind:20,cold:20,snow:25}]];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let S=load()||{};
S.favs=S.example?[]:(S.favs||[]);delete S.example;
if(!S.v2){S.w={...DEFW};S.v2=1}
S.w=S.w||{...DEFW};
if(S.route==null)S.route=S.w.route!=null?S.w.route:DEFR;delete S.w.route;
S.g={...DEFG,...(S.g||{})};
if(!S.v3){S.g.snow=DEFG.snow;S.v3=1}
if(!S.v4){if(S.route===10)S.route=DEFR;S.v4=1;save()}
if(!S.v5){const w=S.w;if(w.sun===50&&w.wind===20&&w.cold===20&&w.snow===10)S.w={...DEFW};S.v5=1;save()}
S.done=S.done||{};S.touched=S.touched||{};S.ui=S.ui||{};
normW();
let WX=null,DRV={},VIEW=null,CUST=null,updAt=null,SEL=null;
const OPEN=new Set(),PAN={};
let LIVE={},LIVE_AT=null;
/* live station data: published hourly by .github/workflows/live.yml on the live-data branch */
const LIVE_URLS=['https://raw.githubusercontent.com/MaximeCulea/ou-skier-ce-weekend/live-data/live.json',BASE+'data/live.json'];
/* the last bulletin is kept too, for a weak network in the resort (liveFor still drops readings over 30 h) */
try{const j=JSON.parse(localStorage.getItem('skiwe.live'));if(j&&j.stations){LIVE=j.stations;LIVE_AT=j.generated||null}}catch(e){}
(async()=>{for(const u of LIVE_URLS){try{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)continue;const j=await r.json();if(j&&j.stations){LIVE=j.stations;LIVE_AT=j.generated||null;try{localStorage.setItem('skiwe.live',JSON.stringify(j))}catch(e){}if(WX)render();else tick();return}}catch(e){}}})();
function liveFor(id){const l=LIVE[id];if(!l||!LIVE_AT)return null;const g=Date.now()-new Date(LIVE_AT),a=Date.now()-new Date(l.at);return g<26*36e5&&a<30*36e5?l:null}
const hhmm=s=>new Date(s).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
/* lifts open now, or the opening hours when the domain is closed.
   The count is shown only if the bulletin was read today during the opening hours: a night reading says 0 open. */
function liveNow(l,pre){const hm2=s=>s.replace(/^0/,'').replace(':',' h '),p2=n=>String(n).padStart(2,'0'),hhmm=d=>p2(d.getHours())+':'+p2(d.getMinutes()),
    now=new Date(),cur=hhmm(now),H=l.hours,at=l.at?new Date(l.at):null,atToday=at&&ymd(at)===TODAY,atH=at?hhmm(at):'';
  const cnt=l.lifts?l.lifts.open+'/'+l.lifts.total+' remontées':l.slopes?l.slopes.open+'/'+l.slopes.total+' pistes':'';
  if(H&&cur<H.from)return 'Ouvre à '+hm2(H.from)+' · jusqu’à '+hm2(H.to);
  if(H&&cur>=H.to)return 'Fermé · '+hm2(H.from)+' – '+hm2(H.to);
  const fresh=atToday&&(!H||atH>=H.from);
  if(H)return fresh&&cnt?(pre?'Aujourd’hui : ':'')+cnt+' · jusqu’à '+hm2(H.to):'Ouvert jusqu’à '+hm2(H.to);
  return fresh&&cnt?(pre?'Aujourd’hui : ':'')+cnt:''}

function normW(){const t=CRIT.reduce((s,[k])=>s+(+S.w[k]||0),0);
  if(!t){S.w={...DEFW};return}
  CRIT.forEach(([k])=>S.w[k]=Math.round((+S.w[k]||0)*100/t));
  const d=100-CRIT.reduce((s,[k])=>s+S.w[k],0);if(d){const big=CRIT.map(([k])=>k).sort((a,b)=>S.w[b]-S.w[a])[0];S.w[big]+=d}}
function setW(k,v){
  v=clamp(Math.round(v));const others=CRIT.map(([j])=>j).filter(j=>j!==k),rest=100-v,o=others.reduce((s,j)=>s+S.w[j],0);
  others.forEach(j=>S.w[j]=o>0?S.w[j]*rest/o:rest/others.length);
  others.forEach(j=>S.w[j]=Math.round(S.w[j]));S.w[k]=v;
  const d=100-CRIT.reduce((s,[j])=>s+S.w[j],0);if(d){const t=[...others].sort((a,b)=>S.w[b]-S.w[a])[0];S.w[t]+=d}
}

function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekend(){const t=new Date();t.setHours(12,0,0,0);const w=t.getDay();let sat,sun;
  if(w===0){sun=new Date(t);sat=new Date(t);sat.setDate(t.getDate()+6)}else{sat=new Date(t);sat.setDate(t.getDate()+(6-w));sun=new Date(sat);sun.setDate(sat.getDate()+1)}
  return {sat:ymd(sat),sun:ymd(sun),satD:sat,sunD:sun,ahead:Math.round((sun-t)/864e5)}}
const WE=weekend();
const fmtD=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
/* the plan: which stations on which days. Week-end: favourites × Sat/Sun. Séjour: one station × the trip days */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const addD=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ymd(d)};
const TODAY=ymd(new Date()),MAXD=addD(TODAY,15);
/* Monday of this week: the week strip counts the snow fallen since then */
const MONW=(()=>{const d=new Date(TODAY+'T12:00');return addD(TODAY,-((d.getDay()+6)%7))})();
const wxFrom=s=>{const a=addD(s,-4),b=addD(TODAY,-10);return a<b?a:b};
let DAYS=[],OUT=[],CLUB=null;
/* club: the season's outings (data/club.json). Forecast window: the two previous outings and the next ones up to J+15 */
const OUTW=()=>{const past=OUT.filter(o=>o.date<TODAY).slice(-2);return [...past,...OUT.filter(o=>o.date>=TODAY&&o.date<=MAXD)]};
const MON=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.','');
function buildDays(){
  if(CL){DAYS=OUTW().map(o=>o.day);const nx=OUT.find(o=>o.date>=TODAY);
    $('sub').textContent=CLUB?CLUB.club+', saison '+CLUB.season+(nx?' : prochaine sortie '+fmtD(nx.day.D)+', '+nx.f.name+'.':' : saison terminée.'):'Chargement du programme du club…';return}
  if(!SJ){DAYS=[{k:'sat',label:'Samedi',sh:'Sam.',date:WE.sat,D:WE.satD},{k:'sun',label:'Dimanche',sh:'Dim.',date:WE.sun,D:WE.sunD}].sort((a,b)=>a.D-b.D);
    $('sub').textContent='Prévisions du '+fmtD(WE.satD)+' et du '+fmtD(WE.sunD)+', en bas et au sommet de tes stations.';return}
  DAYS=[];const T=S.trip||{};
  if(T.from&&T.to){for(let s=T.from<TODAY?TODAY:T.from;s<=T.to&&DAYS.length<7;s=addD(s,1)){const D=new Date(s+'T12:00'),w=D.toLocaleDateString('fr-FR',{weekday:'long'});
    DAYS.push({k:s,label:cap(w),sh:cap(w.slice(0,3))+'.',date:s,D})}}
  const dF=new Date(T.from+'T12:00'),dT=new Date(T.to+'T12:00');
  $('sub').textContent=T.f&&DAYS.length?'Ton séjour à '+T.f.name+(T.from===T.to?' : le '+fmtD(dF):' : du '+fmtD(dF)+' au '+fmtD(dT))+', en bas et au sommet.':'Prépare ton séjour : une station, tes dates, et la météo jour par jour.';
}
buildDays();

const SLOTS=[9,11,13,15];
const FAVS=()=>CL?OUTW().map(o=>o.f):TR?(S.trip&&S.trip.f?[S.trip.f]:[]):S.favs;
const READY=()=>CL?OUT.length>0:FAVS().length>0&&DAYS.length>0;

async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}

/* Weather is kept in localStorage: in a resort with a weak network the page shows the last data at once,
   with its time, and refreshes in the background. Fresh (< 30 min) data is not fetched again. */
let OFF=false,WXK='';
function wxStore(k,d){try{localStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}
  try{Object.keys(localStorage).filter(x=>x.startsWith('skiwe.w7.')).map(x=>{let t=0;try{t=JSON.parse(localStorage.getItem(x)).t}catch(e){}return [x,t]}).sort((p,q)=>q[1]-p[1]).slice(6).forEach(([x])=>localStorage.removeItem(x))}catch(e){}}
async function wxLoad(k,get,force){WXK=k;let c=null;try{c=JSON.parse(localStorage.getItem(k))}catch(e){}
  const use=(d,t,off)=>{WX=d;updAt=new Date(t);OFF=off;fixTops()};
  if(c&&!force&&Date.now()-c.t<18e5){use(c.d,c.t,false);return}
  if(c&&!force){use(c.d,c.t,false);
    get().then(d=>{wxStore(k,d);if(WXK===k){use(d,Date.now(),false);render();tick()}}).catch(()=>{if(WXK===k){OFF=true;tick()}});return}
  try{const d=await get();wxStore(k,d);use(d,Date.now(),false)}catch(e){if(c){use(c.d,c.t,true);return}throw e}}
async function fetchWx(force){
  if(CL){const W=OUTW();if(!W.length){WX={};return}
    return wxLoad('skiwe.w7.c.'+TODAY+W.map(o=>o.f.wk).join('|'),async()=>{
      const res=await Promise.all(W.map(o=>getJSON('https://api.open-meteo.com/v1/forecast?latitude='+o.f.lat+','+o.f.lat+'&longitude='+o.f.lon+','+o.f.lon+'&elevation='+o.f.base+','+o.f.top+
        '&hourly=temperature_2m,apparent_temperature,cloud_cover,wind_speed_10m,wind_gusts_10m,precipitation,sunshine_duration,snow_depth,freezing_level_height,snowfall,visibility,temperature_850hPa,temperature_700hPa,geopotential_height_850hPa,geopotential_height_700hPa'+
        '&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,snowfall_sum,weather_code&timezone=Europe%2FParis&wind_speed_unit=kmh&start_date='+wxFrom(o.date)+'&end_date='+o.date)));
      const d={};W.forEach((o,i)=>{const x=Array.isArray(res[i])?res[i]:[res[i]];d[o.f.wk]={base:x[0],top:x[1]}});return d},force)}
  if(!FAVS().length||!DAYS.length){WX=null;return}
  return wxLoad('skiwe.w7.'+TODAY+FAVS().map(f=>f.id+f.base+f.top).join('|')+DAYS[0].date+DAYS[DAYS.length-1].date,async()=>{
    const lat=[],lon=[],el=[];
    FAVS().forEach(f=>{lat.push(f.lat,f.lat);lon.push(f.lon,f.lon);el.push(f.base,f.top)});
    const u='https://api.open-meteo.com/v1/forecast?latitude='+lat.join(',')+'&longitude='+lon.join(',')+'&elevation='+el.join(',')+
      '&hourly=temperature_2m,apparent_temperature,cloud_cover,wind_speed_10m,wind_gusts_10m,precipitation,sunshine_duration,snow_depth,freezing_level_height,snowfall,visibility,temperature_850hPa,temperature_700hPa,geopotential_height_850hPa,geopotential_height_700hPa'+
      '&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,snowfall_sum,weather_code&timezone=Europe%2FParis&wind_speed_unit=kmh&start_date='+wxFrom(DAYS[0].date)+'&end_date='+(DAYS[DAYS.length-1].date>MAXD?MAXD:DAYS[DAYS.length-1].date);
    let x=await getJSON(u);if(!Array.isArray(x))x=[x];
    const d={};FAVS().forEach((f,i)=>{d[f.id]={base:x[2*i],top:x[2*i+1]}});return d},force);
}
/* Summit temperature. The model brings temperatures to each altitude with a standard lapse rate, which misses
   temperature inversions (mild summits above a cold valley). The free air at the summit's height, interpolated
   between the 850 and 700 hPa levels, does see them: the summit is never colder than that air minus 1 °C. */
function fixTop(w,alt){const h=w&&w.top&&w.top.hourly;if(!h||!h.temperature_850hPa||w.top.fixed)return;
  h.time.forEach((t,i)=>{const z1=h.geopotential_height_850hPa[i],z2=h.geopotential_height_700hPa[i],t1=h.temperature_850hPa[i],t2=h.temperature_700hPa[i];
    if([z1,z2,t1,t2,h.temperature_2m[i]].some(v=>v==null)||z2<=z1)return;
    const d=t1+(t2-t1)*(alt-z1)/(z2-z1)-1-h.temperature_2m[i];
    if(d>0){h.temperature_2m[i]+=d;if(h.apparent_temperature&&h.apparent_temperature[i]!=null)h.apparent_temperature[i]+=d}});
  const dl=w.top.daily;dl.time.forEach((day,j)=>{const ix=[];h.time.forEach((t,i)=>{if(t.startsWith(day))ix.push(i)});if(!ix.length)return;
    const v=a=>ix.map(i=>a[i]).filter(x=>x!=null);
    const T=v(h.temperature_2m);if(T.length){dl.temperature_2m_min[j]=Math.min(...T);dl.temperature_2m_max[j]=Math.max(...T)}
    if(h.apparent_temperature&&dl.apparent_temperature_min){const A=v(h.apparent_temperature);if(A.length){dl.apparent_temperature_min[j]=Math.min(...A);dl.apparent_temperature_max[j]=Math.max(...A)}}});
  w.top.fixed=1}
function fixTops(){if(!WX)return;if(CL)OUTW().forEach(o=>fixTop(WX[o.f.wk],o.f.top));else FAVS().forEach(f=>fixTop(WX[f.id],f.top))}

/* destination = chosen parking (data/stations.json) or the station point */
function parkingOf(f){const ps=(LINKS[f.id]||{}).parkings||[],id=(S.park||{})[f.id];
  if(id==='center')return null;
  if(id==='custom'){const c=(S.parkC||{})[f.id];if(c)return {id:'c'+c.lat.toFixed(4)+','+c.lon.toFixed(4),name:c.name,lat:c.lat,lon:c.lon,custom:true,note:'Lieu choisi par toi'}}
  return ps.find(p=>p.id===id)||ps[0]||null}
function destOf(f){const P=parkingOf(f);return P?{lat:P.lat,lon:P.lon,key:f.id+'@'+P.id}:{lat:f.lat,lon:f.lon,key:f.id}}
async function fetchDrives(){
  DRV={};if(SJ||!S.addr||!FAVS().length)return;
  const ck='skiwe.drv.'+S.addr.lat+','+S.addr.lon;let cache={};
  try{cache=JSON.parse(localStorage.getItem(ck))||{}}catch(e){}
  const D=FAVS().map(f=>({f,d:destOf(f)})),miss=D.filter(x=>cache[x.d.key]==null);
  if(miss.length){
    const pts=[S.addr.lon+','+S.addr.lat,...miss.map(x=>x.d.lon+','+x.d.lat)].join(';');
    const r=await getJSON('https://router.project-osrm.org/table/v1/driving/'+pts+'?sources=0&annotations=duration');
    miss.forEach((x,i)=>{const s=r.durations&&r.durations[0][i+1];cache[x.d.key]=s==null?-1:Math.round(s/60)});
    try{localStorage.setItem(ck,JSON.stringify(cache))}catch(e){}
  }
  D.forEach(x=>{if(cache[x.d.key]>=0)DRV[x.f.id]=cache[x.d.key]});
}

function point(o,date){
  const h=o.hourly,idx=[];h.time.forEach((t,i)=>{if(t.startsWith(date)){const hr=+t.slice(11,13);if(hr>=9&&hr<=16)idx.push(i)}});
  const avg=a=>idx.reduce((s,i)=>s+(a[i]??0),0)/idx.length,mx=a=>Math.max(...idx.map(i=>a[i]??0)),sum=a=>idx.reduce((s,i)=>s+(a[i]??0),0);
  const di=o.daily.time.indexOf(date),noon=h.time.indexOf(date+'T12:00');if(di<0||!idx.length)return null;
  /* fresh snow fallen before 8 am: night before 100 %, day before 70 %, two days before 40 % */
  const sf=h.snowfall||[],sd=h.snow_depth||[],i8=h.time.indexOf(date+'T08:00'),win=(a,b)=>{const i0=Math.max(0,i8-b),i1=i8-a;let s=0;for(let i=i0;i<i1;i++)s+=sf[i]||0;
    /* past snowfall the snow depth does not confirm (rise under 40 % of it, 1 cm at least) did not settle: it is not fresh snow */
    if(sd[i0]!=null&&sd[i1]!=null&&h.time[i1]<=new Date().toISOString().slice(0,13)&&(sd[i1]-sd[i0])*100<Math.max(1,.4*s))return 0;return s};
  const f1=i8>=0?win(0,24):0,f2=i8>=0?win(24,48):0,f3=i8>=0?win(48,72):0;
  return {tMin:o.daily.temperature_2m_min[di],tMax:o.daily.temperature_2m_max[di],tSki:avg(h.temperature_2m),fSki:h.apparent_temperature?avg(h.apparent_temperature):avg(h.temperature_2m),fMin:(o.daily.apparent_temperature_min||o.daily.temperature_2m_min)[di],fMax:(o.daily.apparent_temperature_max||o.daily.temperature_2m_max)[di],cloud:avg(h.cloud_cover),
    sunH:sum(h.sunshine_duration)/3600,gust:mx(h.wind_gusts_10m),wind:avg(h.wind_speed_10m),precip:sum(h.precipitation),
    snow:noon>=0?(h.snow_depth[noon]??0):0,fl:avg(h.freezing_level_height),
    /* hours of the ski day under 1 km of visibility: fog or white-out */
    fogH:h.visibility?idx.filter(i=>h.visibility[i]!=null&&h.visibility[i]<1000).length:0,freshW:f1+.7*f2+.4*f3,fresh72:f1+f2+f3,fresh24:f1,snowDay:sf.length?sum(sf):0}
}
function hourly(o,date,H){const h=o.hourly,i=h.time.indexOf(date+'T'+String(H).padStart(2,'0')+':00');if(i<0)return null;
  return {t:h.temperature_2m[i],f:(h.apparent_temperature||h.temperature_2m)[i],c:h.cloud_cover[i],s:(h.sunshine_duration[i]||0)/60,w:h.wind_speed_10m[i],g:h.wind_gusts_10m[i],p:h.precipitation[i],v:h.visibility?h.visibility[i]:null}}
const sky=p=>clamp(.5*(100-p.cloud)+.5*Math.min(100,p.sunH/7*100)-p.precip*6);

/* one measured depth shows alone; two show bottom / top; model estimates carry a ~ */
const snowTxt=r=>r.one?r0(r.snT)+' cm':(r.measured?'':'~')+r0(r.snB)+'/'+r0(r.snT)+' cm';
function score(f,day){
  const w=WX&&WX[f.wk||f.id];if(!w)return null;
  const b=point(w.base,day.date),t=point(w.top,day.date);if(!b||!t)return null;
  /* fog costs up to 60 % of the sky score, in proportion to the foggy hours */
  const fogH=Math.max(t.fogH,b.fogH),sSun=(.75*sky(t)+.25*sky(b))*(1-.6*Math.min(1,fogH/7));
  const g=.8*t.gust+.2*b.gust,sWind=clamp(100-(g-10)*1.6);
  const cb=clamp(100-(b.tMax+3)*9),tt=t.tSki,ct=tt>-8?clamp(100-(tt+8)*8):tt<-18?clamp(100-(-18-tt)*6):100,sCold=.4*cb+.6*ct;
  const L=liveFor(f.id),measured=!!(L&&L.snow&&L.snow.length);
  let snB=b.snow*100,snT=t.snow*100;
  let one=false;if(measured){const pts=[...L.snow].sort((x,y)=>x.alt-y.alt);snT=pts[pts.length-1].cm;if(pts.length>1)snB=pts[0].cm;else{snB=snT;one=true}}
  const snow=(.4*snB+.6*snT)/100;
  const windF=t.gust<=S.g.gust?1:Math.max(.3,1-(t.gust-S.g.gust)/40);
  const tags=[];
  if(b.cloud>=70&&t.cloud<=35)tags.push(['good','Mer de nuages, soleil au-dessus']);
  else if(sky(t)>=80)tags.push(['good','Grand soleil au sommet']);
  else if(sSun<35)tags.push(['','Ciel chargé']);
  if(windF<1){}
  else if(t.gust>=70)tags.push(['warn','Risque de fermeture des remontées']);
  else if(g<30)tags.push(['','Peu de vent']);
  if(b.precip>1&&b.tSki>1)tags.push(['warn','Pluie en bas']);
  if(b.tMax>6)tags.push(['warn','Doux, neige lourde en bas']);
  else if(t.tSki<=-6&&g<40)tags.push(['','Bien froid au sommet']);
  const fw=.4*b.freshW+.6*t.freshW;
  if(t.snowDay>=2||b.snowDay>=2)tags.push(['warn','Il neige, visibilité réduite']);
  else if(fogH>=3)tags.push(['warn',fogH>=6?'Jour blanc probable':'Brouillard probable']);
  if(t.fresh72>=3)tags.push(['good','Neige fraîche +'+Math.round(t.fresh72)+' cm'+(t.fresh24>=.6*t.fresh72?' cette nuit':' en 72 h')]);
  return {f,day,b,t,snow,snB,snT,measured,one,sSun,sWind,sCold,windF,tags,fw,fogH,wet:t.precip+b.precip>=.5||t.snowDay>=1||b.snowDay>=1}
}
/* snow: compared between stations, capped at "enough", gate only when really short */
function snowPass(list){
  const en=S.g.enough/100,mn=S.g.snow/100,W=S.w;
  const enC=S.g.enough,enB=enC/2;
  (SJ?[list]:DAYS.map(d=>list.filter(r=>r.day.k===d.k))).forEach(L=>{const mF=Math.max(0,...L.map(r=>r.fw)),bB=Math.max(0,...L.map(r=>Math.min(r.snB,enB))),bT=Math.max(0,...L.map(r=>Math.min(r.snT,enC)));
    L.forEach(r=>{
      // bas plafonné à la moitié de « neige suffisante », haut au plafond ; chacun comparé à la meilleure de tes stations
      const dep=.4*(bB>0?Math.min(r.snB,enB)/bB*100:100)+.6*(bT>0?Math.min(r.snT,enC)/bT*100:100);
      // fraîcheur : neige tombée les 3 jours avant, comparée aux autres éléments du plan (rien si personne n'en a eu)
      r.sDepth=dep;r.sFresh=mF>=2?Math.min(100,r.fw/mF*100):null;
      r.sSnow=r.sFresh==null?dep:.7*dep+.3*r.sFresh;
      r.snowF=r.snow>=mn?1:.5+.5*(mn>0?r.snow/mn:1);
      r.base=(W.sun*r.sSun+W.wind*r.sWind+W.cold*r.sCold+W.snow*r.sSnow)/100;
      r.met=r.base*r.windF*r.snowF;
      const lost=[];
      if(r.windF<1)lost.push(['warn',r.t.gust>=70?'Remontées menacées par le vent':'Trop de vent']);
      if(r.snowF<1)lost.push(['warn','Peu de neige']);
      r.tags.unshift(...lost);
    })});
  return list
}
function withRoute(list){
  const ds_=list.map(r=>DRV[r.f.id]).filter(x=>x!=null),min=ds_.length?Math.min(...ds_):null;
  list.forEach(r=>{const d=SJ?null:DRV[r.f.id];r.drive=d??null;r.pen=d!=null?S.route*d/30:0;r.total=r.met-r.pen});
  return list
}
const hm=m=>m==null?'—':(m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'):m+' min');
const r0=x=>Math.round(x);
const deg=x=>(r0(x)>0?'+':'')+r0(x)+'°';
const dec=x=>x.toFixed(1).replace('.',',');
const pct=f=>f<1?'−'+r0((1-f)*100)+' %':'—';

/* séjour: the day before the first day, shown light, for comparison only */
const PREV=()=>{if(!TR||!DAYS.length)return null;const s=addD(DAYS[0].date,-1),D=new Date(s+'T12:00'),w=D.toLocaleDateString('fr-FR',{weekday:'long'});return {k:'prev',label:cap(w),sh:cap(w.slice(0,3))+'.',date:s,D,prev:true}};
function allScores(){if(CL)return withRoute(snowPass(OUTW().map(o=>score(o.f,o.day)).filter(Boolean)));const P=PREV(),ds=P?[P,...DAYS]:DAYS;return withRoute(snowPass(FAVS().flatMap(f=>ds.map(d=>score(f,d))).filter(Boolean)))}
const bestOf=all=>[...all].filter(r=>!r.day.prev).sort((a,b)=>b.total-a.total)[0];
const figRow=(all,best)=>SJ&&SEL&&all.find(r=>r.day.k===SEL)||best;

/* ---------- guide ---------- */
const CHECK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STEPS_WK=[
 {id:'s1',t:'Ajoute tes stations',d:'Tape les premières lettres (« clu » pour La Clusaz) et touche la station. Ajoute toutes celles à comparer : le classement les met face à face.',auto:()=>FAVS().length>=1,tg:'[data-tour="sta"]',top:1},
 {id:'s4',t:'Indique ton point de départ',d:'Tape ton adresse et choisis-la dans la liste, ou touche « Me localiser ». Sans départ, la route ne compte pas dans la note.',auto:()=>!!S.addr,tg:'[data-tour="dep"]',top:1},
 {id:'s4b',t:'Choisis où tu te gares',d:'Pour chaque station : un parking connu, le centre ou un lieu à toi. Le temps de route est calculé jusque-là.',opt:true,auto:()=>!!(S.park&&Object.keys(S.park).length),tg:'#favs',need:READY},
 {id:'s5',t:'Répartis tes 100 points',d:'Choisis un profil ou ajuste avec + et − : les autres critères s’adaptent, le total reste à 100.',auto:()=>!!(S.touched.w||S.done.s5),tg:'[data-tour="w"]',keep:1},
 {id:'s6',t:'Fixe tes limites',d:'Au-delà des rafales maximum au sommet, ou sous la neige minimum en bas, la note chute fortement, quel que soit le reste.',auto:()=>!!(S.touched.g||S.done.s6),tg:'[data-tour="g"]',keep:1},
 {id:'s7',t:'Règle le poids de la route',d:'Chaque demi-heure de route retire ces points à la note, quelle que soit la météo.',auto:()=>!!(S.touched.route||S.done.s7),tg:'[data-tour="r"]',keep:1}];
const STEPS_SJ=[
 {id:'j1',t:'Choisis ta station',d:'Tape les premières lettres (« avo » pour Avoriaz) et touche la station de ton séjour.',auto:()=>!!(S.trip&&S.trip.f),tg:'[data-tour="trip"]',top:1},
 {id:'j2',t:'Choisis tes dates',d:'Du premier au dernier jour de ski, 7 jours au plus. Les prévisions arrivent 16 jours avant.',auto:()=>DAYS.length>0,tg:'[data-tour="dates"]',top:1},
 {id:'s5',t:'Répartis tes 100 points',d:'Les mêmes que pour le week-end : choisis un profil ou ajuste avec + et −, le total reste à 100.',auto:()=>!!(S.touched.w||S.done.s5),tg:'[data-tour="w"]',keep:1},
 {id:'s6',t:'Fixe tes limites',d:'Au-delà des rafales maximum au sommet, ou sous la neige minimum en bas, la note chute fortement, quel que soit le reste.',auto:()=>!!(S.touched.g||S.done.s6),tg:'[data-tour="g"]',keep:1}];
const STEPS=TR?STEPS_SJ:CL?STEPS_SJ.filter(s=>s.id[0]==='s'):STEPS_WK;
const T1=()=>document.querySelector('#rank .sta:not(.eve)'),T1q=q=>{const x=T1();return x&&x.querySelector(q)};
const T1open=()=>{const h=T1q('.hd');if(h&&h.getAttribute('aria-expanded')!=='true')h.click()};
const TOUR_0={id:'s0',intro:1,t:CL?'Les sorties du ski club':SJ?'Prépare ton séjour au ski':'Bienvenue sur Où skier ce week-end ?',d:CL?'Le programme du Ski Club Annemassien, avec la météo de chaque sortie en bas et au sommet, 15 jours avant. Chaque sortie est comparée aux sorties voisines : une sortie après une bonne chute de neige ressort tout de suite.':SJ?'Une station, tes dates de ski, et la météo jour par jour : soleil, vent, froid et neige, en bas et au sommet. Le meilleur jour ressort tout seul et la neige fraîche est signalée. On règle tout en quelques étapes.':'Une application pour trouver la meilleure de tes stations où skier ce week-end. Elle compare samedi et dimanche : soleil, vent, froid et neige, en bas et au sommet, puis le temps de route depuis chez toi. On règle tout ensemble en quelques étapes.'};
const TOUR_X=[
 {t:'Tes réglages restent ici',d:CL?'Tes points et tes limites, les mêmes que pour le week-end, se retrouvent dans Réglages et se modifient à tout moment.':SJ?'Station, dates, points et limites : tout se retrouve dans Réglages, sous les jours du séjour, et se modifie à tout moment.':'Stations, départ, parkings, points, limites et route : tout se retrouve dans Réglages, sous le classement, et se modifie à tout moment.',tg:'#reglages',closeSet:1},
 {t:CL?'Les sorties':TR?'Jour par jour':'Lis ton classement',need:()=>!!T1(),d:CL?'Les prochaines sorties avec leur note, plus les deux dernières pour comparer. Les sorties plus lointaines s’affichent en attendant leurs prévisions, 15 jours avant.':SJ?'Une tuile par jour, dans l’ordre du séjour, avec sa note et la météo clé. Le meilleur jour porte un badge, la neige fraîche et les jours de neige sont signalés.':'Chaque tuile donne la note du jour choisi et la météo clé. Les stations sont triées de la meilleure à la moins bonne.',tg:'#rank .sta:not(.eve)',need:READY,closeSet:1},
 {tile:1,t:'Les infos pratiques',d:'« + d’infos pratiques » ouvre les liens officiels de la station (forfaits, plan des pistes, ouverture) et ton parking.',tg:'#rank .sta:not(.eve) .inf',need:()=>!!T1(),closeSet:1,pre:()=>{const m=T1q('.more');if(m&&m.getAttribute('aria-expanded')!=='true')m.click()}},
 {tile:1,t:'Le détail station',d:'La météo heure par heure, au sommet et en bas. Soleil : minutes de soleil dans l’heure. Ressenti : la température perçue avec le vent. Visibilité en rouge sous 1 km (brouillard). Journée : de 9 h à 16 h, températures mini et maxi sur 24 h. Rafales en rouge au-dessus de ta limite.',tg:'#rank .sta:not(.eve) .sin',need:()=>!!T1(),closeSet:1,pre:()=>{T1open();setTimeout(()=>{const b=T1q('[data-pan="wx"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()},60)}},
 {tile:1,t:'Le détail de la note',d:'Chaque critère rapporte au plus les points que tu lui as donnés, puis les malus (rafales, neige, route) sont retirés : tu vois d’un coup d’œil pourquoi une station ou un jour passe devant. La flèche à côté d’une note (↑6, ↓4) dit de combien elle a bougé depuis hier, ou depuis ton passage précédent du jour si elle a bougé de 5 points ou plus ; ici, la ligne du dessous dit quels critères ont changé. Changer tes réglages remet ce suivi à zéro.',tg:'#rank .sta:not(.eve) .sin',need:()=>!!T1(),closeSet:1,pre:()=>{T1open();setTimeout(()=>{const b=T1q('[data-pan="nt"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()},60)}},
 {t:'Partage',d:CL?'Envoie l’app à quelqu’un du club, avec tes réglages ou sans.':SJ?'Envoie ton séjour avec tes réglages à ceux qui viennent avec toi, ou juste le lien de l’app.':'Envoie l’app telle quelle, ou avec tes stations et tes réglages : tes amis les retrouvent en un clic, sans ton adresse.',tg:'#share',closeSet:1,need:READY},
 {t:'Change de mode',d:'Week-end, séjour ou club : passe de l’un à l’autre ici. Tes points et tes limites te suivent, chaque mode garde ses stations ou ses dates.',get tg(){return matchMedia('(max-width:700px)').matches?'#burger':'#nav .modes'},closeSet:1},
 {t:'Garde un œil sur les données',d:'Météo et bulletins des pistes se mettent à jour seuls ; actualise-les ici si besoin.',tg:'#donnees',need:()=>!!T1(),closeSet:1,pre:()=>{$('donnees').open=true}},
 {t:CL?'La prochaine sortie':SJ?'Le résumé du séjour':'Le verdict du week-end',d:CL?'En haut de page, la prochaine sortie et sa note, avec bus et remarques du club. Touche une autre sortie : la montagne affiche sa météo et sa tuile s’allume plus bas.':SJ?'En haut de page, la note de chaque jour. Touche un jour : la montagne affiche sa météo et sa tuile s’allume plus bas.':'En haut de page : la station et le jour conseillés, avec leur note. Juste dessous, pourquoi ce jour passe devant l’autre, et ce que donne la station la plus proche.',tg:'#hero',need:()=>!!T1(),closeSet:1,pre:()=>{$('donnees').open=false}},
 {t:SJ?'Pourquoi ce jour ?':'Samedi ou dimanche ?',d:SJ?'Ces pastilles comparent le meilleur jour au suivant, critère par critère : en vert ce qui est mieux, en rouge ce qui est moins bien.':'Ces pastilles montrent les points gagnés ou perdus par critère d’un jour à l’autre : en vert ce qui s’améliore, en rouge ce qui se dégrade.',tg:'#hero .dd',need:()=>!!document.querySelector('#hero .dd'),closeSet:1},
 {t:'La semaine d’ici là',d:'Sous le verdict, la dernière neige à cette station (quantité et date, ou « Il neige »), estimée par le modèle météo, d’où le ~. À 7 jours ou moins, chaque jour jusqu’à '+(CL?'la sortie':TR?'ton départ':'samedi')+' : neige au sommet, températures mini et maxi en bas, limite pluie-neige quand il tombe quelque chose. Il suit la station du verdict.',tg:'#sem',need:()=>!$('sem').hidden,closeSet:1,pre:()=>{const nx=CL&&SEMNX();if(nx&&SEL!==nx.day.k){SEL=nx.day.k;render()}}},
 {t:'La montagne de la station',d:'Le sommet et le bas, avec température, ressenti et rafales. Les points passent au rouge quand le vent ou la neige posent problème, le pointillé marque la limite pluie-neige et le soleil se voile avec les nuages. Tu peux refaire cette visite en bas de page, dans « Visite guidée ».',tg:'#fig',need:READY,closeSet:1}];
const isDone=s=>!!(S.done[s.id]||(s.auto&&s.auto()));
const req=STEPS.filter(s=>!s.opt);
const allReq=()=>req.every(isDone);
let wasAll=allReq();
function renderGuide(){
  const n=req.filter(isDone).length;
  $('gsum').textContent=n===req.length?'Faite':n+' / '+req.length+' étapes faites';$('guide').classList.toggle('slim',n===req.length);
  $('gprog').style.width=(n/req.length*100)+'%';
  $('steps').innerHTML=STEPS.map(s=>{const d=isDone(s),a=s.auto&&s.auto();
    return '<li class="step'+(d?' done':'')+'"><button class="chk" data-step="'+s.id+'" aria-pressed="'+d+'" aria-label="'+esc((d?'Fait : ':'Marquer comme fait : ')+s.t)+'"'+(a?' title="Vérifié automatiquement"':'')+'>'+CHECK+'</button>'+
    '<span class="st">'+esc(s.t)+(s.opt?'<span class="opt">facultatif</span>':'')+'</span><span class="sd">'+esc(s.d)+'</span></li>'}).join('');
  const all=allReq();
  wasAll=all;
}
$('steps').addEventListener('click',e=>{
  const c=e.target.closest('[data-step]');
  if(c){const s=STEPS.find(x=>x.id===c.dataset.step);if(s.auto&&s.auto())return;S.done[s.id]=!S.done[s.id];save();renderGuide();return}
});
/* ---------- step-by-step tour: spotlight + bubble on the real controls ---------- */
const TOUR={on:false,i:0,list:[],done:null};
/* first visit on the home page: choose how you ski before the tour of that page */
const FORCE_TOUR=new URLSearchParams(location.search).get('tour')==='1';
const FIRST=()=>!SJ&&!S.favs.length&&!(S.trip&&S.trip.f)&&!S.ui.tour&&!S.ui.tourSj&&!S.ui.tourCl;
const TOUR_M={modes:1,t:'Comment tu skies ?',d:''};
const MODES=[['weekend','Un week-end','Compare tes stations samedi et dimanche, temps de route compris.'],['sejour','Un séjour','Une station, plusieurs jours : la météo jour par jour.'],['club','Les sorties du club','Le programme du Ski Club Annemassien, sortie par sortie.']];
function tourStart(){
  TOUR.snap={open:[...OPEN],pan:JSON.parse(JSON.stringify(PAN)),don:$('donnees').open};
  TOUR.list=[...(FIRST()?[TOUR_M]:[]),TOUR_0,...STEPS,...TOUR_X];TOUR.i=-1;TOUR.on=true;$('tour').hidden=false;document.body.classList.add('touring');
  $('guide').open=false;tourGo(1);requestAnimationFrame(tPlace)}
/* put tiles, panels and folds back as they were before the tour */
function tRestore(){const s=TOUR.snap;if(!s)return;OPEN.clear();s.open.forEach(k=>OPEN.add(k));Object.keys(PAN).forEach(k=>delete PAN[k]);Object.assign(PAN,JSON.parse(JSON.stringify(s.pan)));if(WX)render()}
function tourEnd(){TOUR.on=false;tRestore();if(TOUR.snap)$('donnees').open=TOUR.snap.don;$('tbub').classList.remove('mini');$('tour').hidden=true;document.body.classList.remove('touring');S.ui[(TR?'tourSj':CL?'tourCl':'tour')]=1;save();
  if(READY())$('reglages').open=false;scrollTo({top:0,behavior:'smooth'})}
function tourGo(d){
  let i=TOUR.i+d;while(i>=0&&i<TOUR.list.length&&TOUR.list[i].need&&!TOUR.list[i].need())i+=d;
  if(i<0)i=0;if(i>=TOUR.list.length){tourEnd();return}
  const was=TOUR.list[TOUR.i];if(was&&was.tile&&!TOUR.list[i].tile)tRestore();if(was&&was.tg==='#donnees'&&TOUR.snap)$('donnees').open=TOUR.snap.don;
  const lead=TOUR.list.filter(x=>x.intro||x.modes).length;TOUR.i=i;const s=TOUR.list[i],n=TOUR.list.length-lead,k=i-lead+1;
  if(s.closeSet)$('reglages').open=false;else if(!s.intro)$('reglages').open=true;
  if(s.pre)s.pre();
  $('tn').textContent=s.intro||s.modes?'':k+'/'+n+(s.opt?' · facultatif':'');$('ttl').textContent=s.t;
  if(s.modes)$('ttx').innerHTML='<span class="tmodes">'+MODES.map(([m,l,d])=>'<button class="sopt" data-pick="'+m+'"><b>'+l+'</b><small>'+d+'</small></button>').join('')+'<small class="tmsw">Tu pourras passer d’un mode à l’autre à tout moment, en haut de page'+(matchMedia('(max-width:700px)').matches?' dans le menu':'')+'.</small></span>';else $('ttx').textContent=s.d;
  $('tnext').hidden=!!s.modes;
  const last=!TOUR.list.slice(i+1).some(x=>!x.need||x.need());TOUR.last=last;
  TOUR.done=null;TOUR.lt=null;
  const el=s.tg&&document.querySelector(s.tg);if(s.intro)scrollTo({top:0});else if(el){el.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:s.top?'center':'start'});
    const f=el.matches('input')?el:el.querySelector('input[type=text]');if(f&&s.top)setTimeout(()=>f.focus({preventScroll:true}),400)}
}
function tPlace(){
  if(!TOUR.on)return;const s=TOUR.list[TOUR.i],el=s.tg&&document.querySelector(s.tg),sp=$('tspot'),b=$('tbub'),ar=$('tarr');
  const d=!!(s.auto&&s.auto());if(d!==TOUR.done){TOUR.done=d;b.classList.toggle('ok',d);const nx=$('tnext'),must=s.auto&&!s.opt&&!d;
    nx.disabled=!!(must&&!s.keep);nx.textContent=s.intro?'C’est parti':must&&s.keep?'Garder ces valeurs':TOUR.last?'Terminer':'Suivant'}
  const VV=window.visualViewport,vt=VV?VV.offsetTop:0,vh=VV?VV.height:innerHeight,vw=document.documentElement.clientWidth,hd=$('bar').offsetHeight,g=14,pd=8;
  /* keyboard open on this step's field: keep only the title and the buttons, above the field */
  const ae=document.activeElement,kb=VV&&VV.height<innerHeight-120&&el&&ae&&el.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName);
  if(kb!==b.classList.contains('mini'))b.classList.toggle('mini',!!kb);
  b.style.maxHeight=(vh-hd-24)+'px';const bw=b.offsetWidth,bh=b.offsetHeight;
  if(!el){sp.style.cssText='left:50%;top:50%;width:0;height:0';b.style.left=(vw-bw)/2+'px';b.style.top=(vt+(vh-bh)/2)+'px';ar.hidden=true;requestAnimationFrame(tPlace);return}
  const r=el.getBoundingClientRect();
  /* content above changed (a station added, a panel opened): bring the target back */
  if(TOUR.lt!=null&&Math.abs(r.top-TOUR.lt)>30&&scrollY===TOUR.ly&&(r.top<$('bar').offsetHeight||r.bottom>innerHeight)){el.scrollIntoView({block:s.top?'center':'start'});TOUR.lt=null;requestAnimationFrame(tPlace);return}
  TOUR.lt=r.top;TOUR.ly=scrollY;
  sp.style.left=(r.left-pd)+'px';sp.style.top=(r.top-pd)+'px';sp.style.width=(r.width+2*pd)+'px';sp.style.height=(r.height+2*pd)+'px';
  const below=vt+vh-r.bottom-pd-g,above=r.top-pd-g-hd-vt;let top,dir;
  if(kb){const want=vt+hd+8+bh+g+pd,dl=ae.getBoundingClientRect().top-want;if(Math.abs(dl)>6&&!TOUR.kbs){TOUR.kbs=1;scrollBy(0,dl);setTimeout(()=>TOUR.kbs=0,250)}top=ae.getBoundingClientRect().top-pd-g-bh;dir='dn'}
  else if(s.top&&above>=bh+4){top=r.top-pd-g-bh;dir='dn'}else if(below>=bh+4){top=r.bottom+pd+g;dir='up'}else if(above>=bh+4){top=r.top-pd-g-bh;dir='dn'}else{top=vt+vh-bh-12;dir=''}
  top=Math.min(Math.max(top,vt+hd+8),vt+vh-bh-8);
  const left=Math.min(Math.max(r.left+r.width/2-bw/2,12),vw-bw-12);
  b.style.left=left+'px';b.style.top=top+'px';ar.hidden=!dir;ar.className='tarr '+dir;ar.style.left=Math.min(Math.max(r.left+r.width/2-left,22),bw-22)+'px';
  requestAnimationFrame(tPlace)}
$('ttx').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;const m=b.dataset.pick;if(m==='weekend'){tourGo(1);return}
  location.href=R+m+'/?tour=1'});
$('tnext').onclick=()=>{const s=TOUR.list[TOUR.i];if(s.keep&&!(s.auto&&s.auto())){S.done[s.id]=true;save();renderGuide()}tourGo(1)};$('tskip').onclick=tourEnd;$('tourgo').onclick=tourStart;
addEventListener('keydown',e=>{if(TOUR.on&&e.key==='Escape')tourEnd()});
function goTo(id){
  $('reglages').open=true;if(id==='cq')$('custom').open=true;
  const el=$(id);el.scrollIntoView({behavior:'smooth',block:'center'});
  const f=el.matches('input,button,select')?el:el.querySelector('input,button,select');if(f)setTimeout(()=>f.focus({preventScroll:true}),350)}

/* ---------- rendering ---------- */
/* Score changes. Each new weather load records every station × day score, criterion by criterion (localStorage
   skiwe.hist). A tile then shows the change since yesterday (the last score seen on an earlier day), or since the
   previous load today when the score moved by 5 points or more in the day. Shown from 3 points. Changing the
   settings (points, limits, route, address, parking) restarts the history, so only weather changes show. */
const HK='skiwe.hist';let DLT={},HIST_AT=0,BEST_Y=null;
const histKey=r=>(r.f.wk||r.f.id)+'|'+r.day.date;
const histCfg=()=>JSON.stringify([S.w,S.g,S.route,S.addr?[S.addr.lat,S.addr.lon]:0,S.park||0,S.parkC||0]);
function histUpdate(all,best){
  if(!updAt||+updAt===HIST_AT||!all.length)return;HIST_AT=+updAt;
  let H={};try{H=JSON.parse(localStorage.getItem(HK))||{}}catch(e){}
  if(H.cfg!==histCfg())H={cfg:histCfg(),k:{},b:{}};
  DLT={};const t=+updAt,old=addD(TODAY,-4),dd=s=>s===addD(TODAY,-1)?'Hier':'Le '+fmtD2(s);
  all.forEach(r=>{if(r.day.prev)return;const k=histKey(r);
    const v={n:r.total,c:{soleil:r.sSun*S.w.sun/100,vent:r.sWind*S.w.wind/100,froid:r.sCold*S.w.cold/100,neige:r.sSnow*S.w.snow/100,malus:r.total-r.base}};
    const e=H.k[k]||{};if(e.cur&&e.cur.d!==TODAY){e.prev=e.cur;delete e.cur}
    let ref=null,lab='';
    if(e.cur&&Math.abs(v.n-e.cur.n)>=5){ref=e.cur;lab='Depuis '+fmtT(new Date(e.cur.t))}else if(e.prev){ref=e.prev;lab=dd(e.prev.d)}
    if(ref&&Math.abs(v.n-ref.n)>=3)DLT[k]={d:v.n-ref.n,lab,from:ref.n,to:v.n,c:Object.keys(v.c).map(x=>[x,v.c[x]-((ref.c||{})[x]||0)]).filter(([,x])=>Math.abs(x)>=1)};
    e.cur={d:TODAY,t,n:v.n,c:v.c};H.k[k]=e});
  /* the advised station or day: a line in the verdict when it differs from yesterday's (week-end and séjour) */
  BEST_Y=null;
  if(!CL&&best){const lab=TR?best.day.label+' '+best.day.D.getDate():best.f.name+', '+best.day.label.toLowerCase(),e=H.b[MODE]||{};
    if(e.cur&&e.cur.d!==TODAY){e.prev=e.cur;delete e.cur}
    if(e.prev&&e.prev.key!==histKey(best))BEST_Y=dd(e.prev.d)+', c’était '+e.prev.lab+'.';
    e.cur={d:TODAY,key:histKey(best),lab};H.b[MODE]=e}
  Object.keys(H.k).forEach(k=>{if(k.split('|')[1]<old)delete H.k[k]});
  try{localStorage.setItem(HK,JSON.stringify(H))}catch(e){}}
const dltTag=r=>{const x=DLT[histKey(r)];return x?'<i class="dlt '+(x.d>0?'up':'down')+'" title="'+esc(x.lab)+'">'+(x.d>0?'↑':'↓')+r0(Math.abs(x.d))+'</i>':''};
const dltLine=r=>{const x=DLT[histKey(r)];if(!x)return '';const sg=v=>(v>0?'+':'−')+r0(Math.abs(v));
  return '<p class="ndl">'+esc(x.lab+' '+r0(x.from)+' → '+r0(x.to)+(x.c.length?' : '+x.c.map(([k,v])=>k+' '+sg(v)).join(', '):''))+'</p>'};

function render(){
  const all=allScores();
  const best=all.length?bestOf(all):null;
  histUpdate(all,best);
  if(!VIEW&&best)VIEW=best.day.k;
  if(SJ&&best&&!all.some(r=>r.day.k===SEL&&!r.day.prev)){const nx=CL&&all.filter(r=>r.day.date>=TODAY).sort((a,b)=>a.day.D-b.day.D)[0];SEL=(nx||best).day.k}
  if(!SJ)['best','sat','sun'].forEach(j=>{$('v-'+j).setAttribute('aria-pressed',j===VIEW);if(j!=='best'){const d=DAYS.find(x=>x.k===j);$('v-'+j).textContent=d.label+' '+d.D.getDate()+(best&&best.day.k===j?' · conseillé':'')}});
  renderHero(all,best);if(BEST_Y&&READY())$('hero').insertAdjacentHTML('beforeend','<p class="vbef">'+esc(BEST_Y)+'</p>');renderWeek(all,best);renderList(all,best);renderPre();renderFavs();renderGuide();renderSum();
  const n=[];
  if(!SJ&&WE.ahead>5)n.push('Le week-end est encore loin : prévision à confirmer d’ici jeudi.');
  if(TR&&READY()){const a=Math.round((DAYS[0].D-new Date())/864e5);
    if(DAYS[DAYS.length-1].date>MAXD)n.push('Les prévisions s’arrêtent au '+fmtD(new Date(MAXD+'T12:00'))+' : les jours suivants apparaîtront au fil de la semaine.');
    else if(a>5)n.push('Ton séjour est encore loin : prévision à confirmer quelques jours avant.')}
  if(!$('note').querySelector('.err'))$('note').innerHTML=n.map(t=>'<div class="msg">'+esc(t)+'</div>').join('');
}
function renderSum(){
  if(CL){$('ssum').textContent=CRIT.map(([k,l])=>l+' '+S.w[k]).join(' · ')+' · rafales max '+S.g.gust+' · neige '+S.g.snow+' à '+S.g.enough+' cm';return}
  if(SJ){const T=S.trip||{};$('ssum').textContent=(T.f?T.f.name:'pas de station')+(DAYS.length?' · '+DAYS[0].sh+' '+DAYS[0].D.getDate()+' → '+DAYS[DAYS.length-1].sh+' '+DAYS[DAYS.length-1].D.getDate():' · pas de dates')+' · '+CRIT.map(([k,l])=>l+' '+S.w[k]).join(' · ')+' · rafales max '+S.g.gust+' · neige '+S.g.snow+' à '+S.g.enough+' cm';return}
  const a=S.addr?S.addr.label.split(',')[0]:'pas de départ';
  $('ssum').textContent=FAVS().length+' station'+(FAVS().length>1?'s':'')+' · '+a+' · '+CRIT.map(([k,l])=>l+' '+S.w[k]).join(' · ')+' · rafales max '+S.g.gust+' · neige '+S.g.snow+' à '+S.g.enough+' cm';
}

/* why one day beats the other: points won or lost per criterion */
function dayDiff(a,b){
  const F=(a.windF*a.snowF+b.windF*b.snowF)/2,KS={sun:'sSun',wind:'sWind',cold:'sCold',snow:'sSnow'};
  const parts=CRIT.map(([k,l])=>[l,S.w[k]*(a[KS[k]]-b[KS[k]])/100*F]);
  const bm=(a.base+b.base)/2;
  if(a.windF!==b.windF)parts.push(['Rafales (seuil)',bm*(a.windF-b.windF)]);
  if(a.snowF!==b.snowF)parts.push(['Neige (seuil)',bm*(a.snowF-b.snowF)]);
  const shown=parts.filter(([,v])=>Math.abs(v)>=.5).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]));
  if(!shown.length)return '';
  return '<p class="dd"><span>'+esc(a.day.label)+' face à '+esc(b.day.label.toLowerCase())+'</span>'+shown.map(([l,v])=>'<span class="ddc '+(v>0?'up':'dn')+'">'+esc(l)+' '+(v>0?'+':'−')+Math.max(1,r0(Math.abs(v)))+'</span>').join('')+'</p>'}
$('hero').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;SEL=b.dataset.day;render();
  const t=document.querySelector('#rank .sta.sel');if(t){t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}});
function renderHero(all,best){
  const h=$('hero');
  document.querySelector('.verdict').classList.toggle('empty',!READY());document.body.classList.toggle('nofav',!READY());
  document.querySelector('.verdict').classList.toggle('nofig',CL&&OUT.length>0&&!all.length);
  if(CL&&OUT.length&&!all.length){const nx=OUT.find(o=>o.date>=TODAY);h.innerHTML=nx?'<p class="vday">Prochaine sortie · '+esc(fmtD(nx.day.D))+'</p><p class="big vname">'+esc(nx.f.name)+'</p>'+(nx.note||nx.bus?'<div class="tags">'+(nx.bus?'<span class="tag">Bus obligatoire</span>':'')+(nx.note?'<span class="tag">'+esc(nx.note)+'</span>':'')+'</div>':'')+'<p class="vwhy">Les prévisions arrivent 15 jours avant, à partir du '+esc(fmtD(new Date(addD(nx.date,-15)+'T12:00')))+'.</p>':'<p class="vday">Saison terminée</p><p class="big vname">Rendez-vous l’hiver prochain</p>';drawFig(null);return}
  if(!READY()){h.innerHTML='<p class="vday">'+(SJ?'Mon séjour':'Bienvenue')+'</p><p class="big vname">'+(SJ?'Prépare ton séjour':'Ajoute ta première station')+'</p>'+
    '<p style="margin:16px 0 0"><button class="btn pri" id="go1">Commencer</button></p>';
    $('go1').onclick=tourStart;drawFig(null);return}
  if(!best){drawFig(null);return}
  const other=SJ?[...all].filter(r=>r.day.k!==best.day.k).sort((a,b)=>b.total-a.total)[0]:all.filter(r=>r.f.id===best.f.id&&r.day.k!==best.day.k)[0];
  let vs='';
  if(best.drive!=null){const closest=[...all].filter(r=>r.day.k===best.day.k&&r.drive!=null).sort((a,b)=>a.drive-b.drive)[0];
    if(closest&&closest.f.id!==best.f.id)vs=closest.f.name+' est plus proche ('+hm(closest.drive)+' contre '+hm(best.drive)+') mais moins bien notée : '+r0(closest.total)+' contre '+r0(best.total)+'.';
    else vs='C’est aussi la plus proche : '+hm(best.drive)+' de route.'}
  const dd=other?(best.total-other.total):0;
  const cmp=other?' ('+r0(best.total)+' contre '+r0(other.total)+')':'';
  const same=other&&r0(best.total)===r0(other.total);
  const dayTxt=SJ?(other?(same?'Les meilleurs jours se valent : '+best.day.label.toLowerCase()+' et '+other.day.label.toLowerCase()+'.':best.day.label+' passe devant '+other.day.label.toLowerCase()+cmp+'.'):''):other?(same?'Samedi ou dimanche, c’est identique ici.':dd<5?'Samedi ou dimanche, c’est presque pareil ici'+cmp+'.':best.day.label+' est meilleur que '+other.day.label.toLowerCase()+' de '+r0(dd)+' points'+cmp+'.'):'';
  if(SJ){const days=all.filter(r=>!r.day.prev).sort((a,b)=>a.day.D-b.day.D),sel=figRow(all,best),gap=r0(best.total-sel.total);
    if(CL){const o=OUT.find(x=>x.f.wk===sel.f.wk)||{},prv=days[days.indexOf(sel)-1],nx=days.find(r=>r.day.date>=TODAY);
      h.innerHTML='<p class="vday">'+esc((sel===nx?'Prochaine sortie · ':sel.day.date<TODAY?'Sortie passée · ':'Sortie · ')+fmtD(sel.day.D))+'</p><p class="big vname">'+esc(sel.f.name)+'</p>'+
        '<div class="dstrip" role="group" aria-label="Sorties">'+days.map(r=>'<button class="dsd'+(r.day.k===SEL?' on':'')+(r.day.date<TODAY?' past':'')+'" data-day="'+esc(r.day.k)+'" aria-pressed="'+(r.day.k===SEL)+'"><small>'+esc(r.day.sh)+'</small><b>'+r0(r.total)+'</b>'+(r===nx?'<i>prochaine</i>':'')+'</button>').join('')+'</div>'+
        (o.bus||o.note?'<div class="tags">'+(o.bus?'<span class="tag">Bus obligatoire</span>':'')+(o.note?'<span class="tag">'+esc(o.note)+'</span>':'')+'</div>':'')+
        (prv?'<p class="vwhy">'+esc(r0(sel.total)===r0(prv.total)?'Même note que la sortie précédente ('+prv.f.name+').':(()=>{const g=r0(Math.abs(sel.total-prv.total));return g+' point'+(g>1?'s':'')+' de '+(sel.total>prv.total?'plus':'moins')})()+' que la sortie précédente ('+prv.f.name+').')+'</p>':'');
      drawFig(sel);return}
    h.innerHTML='<p class="vday">Séjour · '+esc(days[0].day.sh.toLowerCase()+' '+days[0].day.D.getDate()+(days.length>1?' → '+days[days.length-1].day.sh.toLowerCase()+' '+days[days.length-1].day.D.getDate():''))+'</p><p class="big vname">'+esc(best.f.name)+'</p>'+
      '<div class="dstrip" role="group" aria-label="Jours du séjour">'+days.map(r=>'<button class="dsd'+(r.day.k===SEL?' on':'')+(r===best?' top':'')+'" data-day="'+esc(r.day.k)+'" aria-pressed="'+(r.day.k===SEL)+'"><small>'+esc(r.day.sh+' '+r.day.D.getDate())+'</small><b>'+r0(r.total)+'</b>'+(r===best&&days.length>1?'<i>meilleur</i>':'')+'</button>').join('')+'</div>'+
      (days.length<2?'':'<p class="vwhy">'+esc(sel===best?sel.day.label+' '+sel.day.D.getDate()+' : '+((S.trip||{}).from<TODAY?'le meilleur des jours qui restent.':'le meilleur jour du séjour.'):sel.day.label+' '+sel.day.D.getDate()+' : '+(gap<1?'à égalité avec le meilleur jour.':gap+' point'+(gap>1?'s':'')+' de moins que '+best.day.label.toLowerCase()+'.'))+'</p>');
    drawFig(sel);return}
  const strip='';
  h.innerHTML='<p class="vday">'+(SJ?'Meilleur jour · ':'')+esc(best.day.label+' '+best.day.D.getDate())+' · note '+r0(best.total)+'/100</p><p class="big vname">'+esc(best.f.name)+'</p>'+strip+
    '<div class="tags">'+best.tags.map(([c,t])=>'<span class="tag '+c+'">'+esc(t)+'</span>').join('')+'</div>'+
    '<p class="vwhy">'+esc(dayTxt)+'</p>'+(other?dayDiff(best,other):'')+(vs?'<p class="vvs">'+esc(vs)+'</p>':'');
  drawFig(best);
}

/* The week strip under the verdict. First the last snow at the hero's station, in every mode: the latest snow
   episode over the last 10 days. A snow day has 2 cm or more; an episode is consecutive snow days; one dry day
   splits it, unless 10 cm or more fell on each side (then little has melted and the two add up). Past days count
   only if the model's snow depth rose too. Then, up to 7 days ahead, one case per day until the eve of the ski day. */
function wkDay(w,date){const t=w.top.hourly,b=w.base.daily,ix=[];t.time.forEach((x,i)=>{if(x.startsWith(date))ix.push(i)});const di=b.time.indexOf(date);
  if(ix.length<20||di<0)return null;const sn=ix.reduce((s,i)=>s+((t.snowfall||[])[i]||0),0),pr=ix.reduce((s,i)=>s+((t.precipitation||[])[i]||0),0),fl=ix.reduce((s,i)=>s+(t.freezing_level_height[i]||0),0)/ix.length;
  const sd=t.snow_depth||[],rise=sd[ix[0]]!=null&&sd[ix[ix.length-1]]!=null?(sd[ix[ix.length-1]]-sd[ix[0]])*100:null;
  return {sn,snc:date<TODAY&&rise!=null&&rise<Math.max(1,.4*sn)?0:sn,wet:pr>=.5||sn>=1,tMin:b.temperature_2m_min[di],tMax:b.temperature_2m_max[di],L:Math.max(0,Math.round((fl-300)/100)*100)}}
function lastSnow(w){const days=[];for(let k=0;k<=10;k++){const s=addD(TODAY,-k),d=wkDay(w,s);if(!d)break;days.push({s,cm:d.snc})}
  if(!days.length)return null;
  const run=i=>{let j=i,t=0;while(j<days.length&&days[j].cm>=2){t+=days[j].cm;j++}return {end:j,t}};
  let i=days.findIndex(d=>d.cm>=2);if(i<0)return {none:days.length-1};
  let r=run(i),from=r.end-1,tot=r.t;
  while(r.end+1<days.length&&days[r.end].cm<2&&days[r.end+1].cm>=2){const o=run(r.end+1);if(tot<10||o.t<10)break;tot+=o.t;from=o.end-1;r=o}
  return {to:days[i].s,from:days[from].s,cm:tot,now:days[i].s===TODAY}}
function renderWeek(all,best){
  const el=$('sem');let r=null,first=null;
  if(READY()&&best){r=CL?figRow(all,best):best;first=CL?r.day.date:DAYS[0].date}
  const w=r&&WX&&WX[r.f.wk||r.f.id],gap=first?Math.round((new Date(first+'T12:00')-new Date(TODAY+'T12:00'))/864e5):0;
  const off=()=>{el.hidden=true;el.innerHTML=''};
  if(!w)return off();
  const cm=x=>Math.round(x)+' cm',dm=s=>{const D=new Date(s+'T12:00');return D.getDate()+' '+D.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+'.'},out=[];
  const ls=lastSnow(w);
  if(ls)out.push(ls.none!=null?'<div class="cum"><small>Dernière neige</small><b>'+ic('snow')+'Rien</b><span>depuis '+ls.none+' jours</span></div>':
    '<div class="cum sn"><small>'+(ls.now?'Il neige':'Dernière neige')+'</small><b>'+ic('snow')+'~'+cm(ls.cm)+'</b><span>'+esc(ls.now?(ls.from===ls.to?'aujourd’hui':'depuis le '+dm(ls.from)):ls.from===ls.to?'le '+dm(ls.to):'du '+new Date(ls.from+'T12:00').getDate()+' au '+dm(ls.to))+'</span></div>');
  let n=0;
  if(gap>=1&&gap<=7)for(let s=TODAY;s<first;s=addD(s,1)){const d=wkDay(w,s);if(!d)break;const D=new Date(s+'T12:00');n++;
    out.push('<div class="'+(s===TODAY?'tod':'')+(d.sn>=1?' sn':'')+'"><small>'+esc(s===TODAY?'Aujourd’hui':cap(D.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''))+' '+D.getDate())+'</small><b>'+ic('snow')+cm(d.sn)+'</b><span>'+deg(d.tMin)+' / '+deg(d.tMax)+'</span>'+(d.wet&&d.L?'<span>'+d.L.toLocaleString('fr-FR')+' m</span>':'')+'</div>')}
  if(!out.length)return off();
  const until=CL?'la sortie':TR?'ton départ':'samedi',stn=esc(r.f.name.split(/[,(]/)[0].trim());
  el.innerHTML='<p class="semt"><b>'+(n?'D’ici '+until+' · ':'Neige · ')+stn+'</b>'+(n?'<span>Neige au sommet · températures en bas · limite pluie-neige</span>':'')+'</p><div class="semr">'+out.join('')+'</div>';el.hidden=false}

function drawFig(r){
  const s=$('svg'),W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
  if(!r){s.innerHTML='';return}
  const pad=16,yT=Math.max(H*.3,pad+50),xT=W*.55,base=H,xBp=W*.34,yBp=H-pad-76,at=k=>yT+(yBp-yT)*k;
  const ridge='M0 '+base+' L0 '+(H-pad-62)+' L'+(W*.16)+' '+(H-pad-66)+' L'+xBp+' '+yBp+' L'+(xT-34)+' '+at(.3)+' L'+xT+' '+yT+' L'+(xT+40)+' '+at(.15)+' L'+(W*.74)+' '+at(.5)+' L'+(W*.86)+' '+at(.35)+' L'+W+' '+at(.7)+' L'+W+' '+base+' Z';
  const sunR=10+r.t.sunH*2.2;
    const tline=p=>deg(p.tMin)+' / '+deg(p.tMax)+' · rafales '+r0(p.gust)+' km/h',fline=p=>'ressenti '+deg(p.fMin)+' / '+deg(p.fMax);
  const cx=W-pad-30,cy=pad+30,cl=clamp((r.t.cloud-30)/60,0,1);
  const cloud=cl>0?'<g fill="#e8eefc" opacity="'+(.35+.6*cl).toFixed(2)+'"><ellipse cx="'+(cx-14)+'" cy="'+(cy+14)+'" rx="26" ry="11"/><ellipse cx="'+(cx-2)+'" cy="'+(cy+6)+'" rx="15" ry="12"/><ellipse cx="'+(cx+16)+'" cy="'+(cy+15)+'" rx="18" ry="9"/></g>':'';
  const yA=a=>yBp+(a-r.f.base)/((r.f.top-r.f.base)||1)*(yT-yBp),L=r.t.fl>0?Math.max(0,Math.round((r.t.fl-300)/100)*100):null;
  let rain='';
  if(r.wet&&L!=null&&L>r.f.base){const lab=L>=r.f.top?'Pluie jusqu’au sommet':'Pluie/neige ~'+L.toLocaleString('fr-FR')+' m',lw=lab.length*7.2+12;
    /* the line stays below the summit texts (top three lines) and above the base texts; the label sits under the sun */
    const y=L>=r.f.top?null:Math.min(Math.max(yA(L),pad+58),H-pad-58),ly=y==null?Math.max(cy+sunR+20,pad+70):y+(y<H/2?20:-8);
    rain=(y==null?'':'<line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="rgba(13,19,33,.45)" stroke-width="3"/><line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5"/>')+
      '<rect x="'+(W-pad-lw)+'" y="'+(ly-15)+'" width="'+lw+'" height="20" rx="10" fill="rgba(13,19,33,.72)"/><text x="'+(W-pad-6)+'" y="'+ly+'" text-anchor="end" style="font-size:12px">'+esc(lab)+'</text>'}
  const topBad=r.windF<1,baseBad=r.snowF<1||(r.b.precip>1&&r.b.tSki>1)||r.b.tMax>6,dc=b=>b?'#d62839':'#16a34a';
  s.innerHTML='<circle cx="'+cx+'" cy="'+cy+'" r="'+sunR+'" fill="#ffc21a" opacity="'+(.3+.7*(1-r.t.cloud/100)).toFixed(2)+'"/>'+cloud+
    '<path d="'+ridge+'" fill="rgba(255,255,255,.92)"/><path d="'+ridge+'" fill="none" stroke="rgba(13,19,33,.15)"/>'+rain+
    '<circle cx="'+xT+'" cy="'+yT+'" r="6" fill="'+dc(topBad)+'" stroke="#fff" stroke-width="2"/><circle cx="'+xBp+'" cy="'+yBp+'" r="6" fill="'+dc(baseBad)+'" stroke="#fff" stroke-width="2"/>'+
    '<text x="'+pad+'" y="'+(pad+12)+'">'+esc('Sommet '+r.f.top+' m')+'</text><text x="'+pad+'" y="'+(pad+30)+'" style="font-weight:500">'+esc(tline(r.t))+'</text><text x="'+pad+'" y="'+(pad+47)+'" style="font-weight:500;opacity:.85">'+esc(fline(r.t))+'</text>'+
    '<text x="'+pad+'" y="'+(H-pad-35)+'" style="fill:#0d1321">'+esc('Bas '+r.f.base+' m')+'</text><text x="'+pad+'" y="'+(H-pad-17)+'" style="fill:#0d1321;font-weight:500">'+esc(tline(r.b))+'</text><text x="'+pad+'" y="'+(H-pad)+'" style="fill:#3d4659;font-weight:500">'+esc(fline(r.b))+'</text>';
}
const ro=new ResizeObserver(()=>{const all=allScores();if(all.length)drawFig(figRow(all,bestOf(all)))});
ro.observe($('fig'));

function gq(q){return 'https://www.google.com/search?q='+encodeURIComponent(q)}
/* verified links live in data/stations.json (same origin); unknown ones fall back to targeted searches */
let LINKS={},LINKS_AT=null;
fetch(BASE+'data/stations.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(async j=>{if(j&&j.stations){LINKS=j.stations;LINKS_AT=j.checked;try{await fetchDrives()}catch(e){}if(WX)render()}}).catch(()=>{});
const euro=v=>(Math.round(v*100)/100).toLocaleString('fr-FR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})+' €';
function passOf(f){const p=(LINKS[f.id]||{}).pass;return p&&typeof p==='object'?p:null}
function parkBlock(f){
  const v=LINKS[f.id]||{},ps=v.parkings||[],P=parkingOf(f),pa=v.pass;let h='<div class="pk">';
  if(pa)h+='<div class="pkp"><b>Forfait adulte 1 jour</b> '+esc(euro(pa.day))+' · '+esc(pa.area)+' · saison '+esc(pa.season)+' · <a href="'+esc(pa.src)+'" target="_blank" rel="noopener">source ↗</a></div>';
  if(P)h+='<div><b>Mon parking</b> '+esc(P.name)+'<p class="hint" style="margin:4px 0 0">'+esc([P.price,P.note].filter(Boolean).join(' · '))+
      (P.booking?' · <a href="'+esc(P.booking)+'" target="_blank" rel="noopener">Réserver ↗</a>':'')+
      (v.parkingsInfo?' · <a href="'+esc(v.parkingsInfo)+'" target="_blank" rel="noopener">Tous les parkings ↗</a>':'')+
      ' · <a href="#" data-goto="pk-'+esc(f.id)+'">changer</a></p></div>';
  else h+='<p class="hint" style="margin:0">Temps de route calculé jusqu\u2019au centre de la station · <a href="#" data-goto="pk-'+esc(f.id)+'">choisir un parking</a></p>';
  return h+'</div>'}
function links(f){
  const v=LINKS[f.id]||{},site=v.site||f.site||OFFICIAL[f.id],tk=v.tickets||(typeof v.pass==='string'?v.pass:null);
  const it=(t,d,u,ok)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener"><b>'+esc(t)+' ↗</b>'+esc(d)+(ok?'':' <span class="hint">(recherche)</span>')+'</a>';
  return '<div class="info">'+
    (site?it('Site officiel',site.replace(/^https?:\/\/(www\.)?/,''),site,true):'')+
    it('Forfaits en ligne','Acheter ou recharger',tk||gq(f.name+' forfait ski achat en ligne site officiel'),!!tk)+
    it('Plan des pistes','Plan de la saison',v.map||gq(f.name+' plan des pistes'),!!v.map)+
    it('Ouverture du domaine','Pistes et remontées ouvertes',v.open||gq(f.name+' état des pistes ouverture remontées'),!!v.open)+
    it('Horaires des remontées',v.hours?'Remontée par remontée':'En général 9 h – 16 h 30',v.hours||gq(f.name+' horaires remontées mécaniques'),!!v.hours)+
    '</div>'+parkBlock(f)+(LINKS[f.id]&&LINKS_AT?'<p class="hint">Liens officiels vérifiés le '+esc(new Date(LINKS_AT+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))+'.</p>':'<p class="hint">Station pas encore référencée : les liens lancent une recherche ciblée.</p>');
}
function wxTable(f,rs,bk){
  const w=WX[f.wk||f.id];
  const C={top:['t',f.top,'Sommet',[['T°',x=>deg(x.t),p=>deg(p.tMin)+'/'+deg(p.tMax)],['Ressenti',x=>deg(x.f),p=>deg(p.fMin)+'/'+deg(p.fMax)],['Soleil',x=>r0(x.s)+'′',p=>dec(p.sunH)+' h'],['Rafales',x=>gs(x.g),p=>gs(p.gust)],['Visib.',x=>vis(x.v),p=>p.fogH?'<span class="wv">'+p.fogH+' h</span>':'—']]],
           base:['b',f.base,'Bas',[['T°',x=>deg(x.t),p=>deg(p.tMin)+'/'+deg(p.tMax)],['Ressenti',x=>deg(x.f),p=>deg(p.fMin)+'/'+deg(p.fMax)],['Soleil',x=>r0(x.s)+'′',p=>dec(p.sunH)+' h'],['Rafales',x=>gs(x.g),p=>gs(p.gust)],['Visib.',x=>vis(x.v),p=>p.fogH?'<span class="wv">'+p.fogH+' h</span>':'—']]]};
  const tbl=k=>{const [pk,alt,lab,cols]=C[k];
    const head='<tr><th class="lv" colspan="6">'+lab+' · '+alt+' m</th></tr><tr><th></th>'+cols.map(([l])=>'<th>'+l+'</th>').join('')+'</tr>';
    const body=rs.map(r=>{const d=r.day;
      return (rs.length>1?'<tr class="grp"><th colspan="6">'+esc(d.label+' '+d.D.getDate())+(d.k===bk?' · conseillé':'')+'</th></tr>':'')+
        SLOTS.map(H=>{const x=hourly(w[k],d.date,H);return '<tr><th>'+H+' h</th>'+cols.map(([,fn])=>'<td>'+(x?fn(x):'—')+'</td>').join('')+'</tr>'}).join('')+
        '<tr class="dsum"><th>Journée</th>'+cols.map(([,,dfn])=>'<td>'+dfn(r[pk])+'</td>').join('')+'</tr>'}).join('');
    return '<table class="dt wx"><thead>'+head+'</thead><tbody>'+body+'</tbody></table>'};
  return '<div class="wxg">'+tbl('top')+tbl('base')+'</div>';
}
/* rain/snow limit ≈ 0 °C isotherm − 300 m, ski hours average, rounded to 100 m */
const snowLine=r=>{const v=r.t.fl;return v>0?'~'+(Math.max(0,Math.round((v-300)/100)*100)).toLocaleString('fr-FR')+' m':'—'};
const vis=v=>v==null?'—':v<1000?'<span class="wv">'+(v<100?'<0,1':dec(v/1000))+' km</span>':v>=10000?'10+ km':r0(v/1000)+' km';
const gs=g=>'<span'+(g>S.g.gust?' class="wv"':'')+'>'+r0(g)+'</span>';
function noteTable(rs,bk){
  const c=(l,v,max,sc,cls)=>'<span class="nc'+(cls?' '+cls:'')+'"><small>'+l+'</small><b>'+v+(max!=null?'<i>/'+max+'</i>':'')+'</b>'+(sc!=null?'<em><u style="width:'+clamp(sc)+'%"></u></em>':'')+'</span>';
  const op=x=>'<span class="no" aria-hidden="true">'+x+'</span>';
  const KS=[['sun','Soleil','sSun'],['wind','Vent','sWind'],['cold','Froid','sCold'],['snow','Neige','sSnow']];
  return '<div class="nt">'+rs.map(r=>{
    const parts=KS.map(([k,l,f])=>c(l,r0(r[f]*S.w[k]/100),S.w[k],r[f]));
    const g=[];
    if(r.windF<1)g.push(c('Rafales > '+S.g.gust,'−'+r0(r.base*(1-r.windF)),null,null,'bad'));
    if(r.snowF<1)g.push(c('Neige < '+S.g.snow+' cm','−'+r0(r.base*r.windF*(1-r.snowF)),null,null,'bad'));
    if(r.drive!=null&&r.pen>0.5)g.push(c('Route '+hm(r.drive),'−'+r0(r.pen),null,null,'bad'));
    return '<div class="ntd'+(r.day.k===bk?' day':'')+'">'+(rs.length>1?'<p class="nth">'+esc(r.day.label+' '+r.day.D.getDate())+(r.day.k===bk?' <span class="best">conseillé</span>':'')+'</p>':'')+'<div class="ntr">'+
      '<span class="ng">'+parts.join(op('+'))+'</span><span class="ng">'+op('=')+c('Météo',r0(r.base),null,null,'sub')+g.join('')+op('=')+c('Note',r0(r.total),null,null,'tot')+'</span></div>'+dltLine(r)+'</div>'}).join('')+
    '</div>';
}
function renderList(all,best){
  const rowFor=f=>{const rs=all.filter(r=>r.f.id===f.id);if(!rs.length)return null;
    return VIEW==='best'?rs.reduce((a,b)=>b.total>a.total?b:a):rs.find(r=>r.day.k===VIEW)||rs[0]};
  const items=SJ?all.filter(r=>!r.day.prev).sort((a,b)=>a.day.D-b.day.D).map(r=>({f:r.f,r,key:r.day.k})):FAVS().map(f=>({f,r:rowFor(f),key:f.id})).sort((a,b)=>(b.r?b.r.total:-1)-(a.r?a.r.total:-1));
  const topK=SJ&&all.length>1?bestOf(all).day.k:null;
  const far=CL?OUT.filter(o=>!OUTW().includes(o)&&o.date>=TODAY).map(o=>'<article class="sta eve" aria-label="Sortie à venir"><div class="evr"><span class="evd"><small>'+esc(o.day.label)+'</small>'+esc(MON(o.day.D))+'</span><span class="evk"><b>'+esc(o.f.name)+'</b></span>'+(o.bus?'<span class="evk">Bus obligatoire</span>':'')+(o.note?'<span class="evk">'+esc(o.note)+'</span>':'')+'<span class="evs evf">dès le '+esc(MON(new Date(addD(o.date,-15)+'T12:00')))+'</span></div></article>').join(''):'';
  if(!items.length){$('rank').innerHTML=far;return}
  const pv=SJ&&all.find(r=>r.day.prev);
  const eve=pv?'<article class="sta eve" aria-label="Veille du séjour, pour comparer"><div class="evr"><span class="evd"><small>Veille</small>'+esc(pv.day.sh+' '+pv.day.D.getDate())+'</span>'+
    '<span class="evk">Soleil <b>'+dec(pv.t.sunH)+' h</b></span><span class="evk">Rafales <b>'+r0(pv.t.gust)+' km/h</b></span><span class="evk">T° sommet <b>'+deg(pv.t.tSki)+'</b></span><span class="evk">Neige <b>'+snowTxt(pv)+'</b></span>'+
    '<span class="evs">'+r0(pv.total)+'</span></div></article>':'';
  $('rank').innerHTML=eve+items.map(({f,r,key},i)=>{
    const OC=CL&&OUT.find(o=>o.f.wk===key);
    const id=esc(key);
    if(!r)return '<article class="sta"><div class="hd"><span class="n">'+(i+1)+'</span><div class="mid"><h3>'+esc(f.name)+'</h3><span class="alt">Pas de prévision disponible.</span></div></div></article>';
    const rsAll=SJ?[r]:all.filter(x=>x.f.id===f.id),rs=SJ?[r]:VIEW==='best'?rsAll:rsAll.filter(x=>x.day.k===VIEW),hi=rsAll.reduce((a,b)=>b.total>a.total?b:a);
    const bk=!SJ&&VIEW==='best'&&rs.length>1&&Math.abs(rs[0].total-rs[1].total)>=3?hi.day.k:null;
    const open=OPEN.has(key),P=PAN[key]||(PAN[key]={wx:true,nt:false,info:false}),L=SJ&&r.day.date!==TODAY?null:liveFor(f.id);
    const tb=(k,l)=>'<button data-pan="'+k+'" data-f="'+id+'" aria-pressed="'+P[k]+'">'+l+'</button>';
    const PK=parkingOf(f),PA=passOf(f);
    const it=(x,c)=>'<span class="it'+(c?' '+c:'')+'">'+x+'</span>';
    const lv=L?liveNow(L,!SJ):'',LV=lv?it(esc(lv)):'';
    const meta=CL?(OC&&OC.bus?it('Bus obligatoire'):'')+(OC&&OC.note?it(esc(OC.note)):'')+(r.wet?it('pluie/neige '+esc(snowLine(r))):'')+(r.day.date<TODAY?it('sortie passée'):'')+LV:SJ?(r.wet?it('pluie/neige '+esc(snowLine(r))):'')+LV+it(esc(f.base+' → '+f.top+' m'),'dm'):(r.drive!=null?it(esc(hm(r.drive))+' de route'+(PK?'<span class="dm"> jusqu\u2019à '+esc(PK.name.split(/[,(]/)[0].trim())+'</span>':'')+(r.pen>0.5?' (−'+r0(r.pen)+' pts)':'')):'')+LV+
      it(esc(f.base+' → '+f.top+' m'),'dm')+(PA?it('forfait '+esc(euro(PA.day))+(PA.season!=='2026-2027'?' ('+esc(PA.season)+')':''),'dm'):'')+(r.wet?it('pluie/neige '+esc(snowLine(r)),'dm'):'');
    const kp=(l,v,bad,tip,x)=>'<span'+(bad?' class="bad"':'')+' title="'+esc(tip)+'"><small>'+l+'</small><b>'+v+'</b>'+(x?'<small>'+x+'</small>':'')+'</span>';
    const kpi='<div class="kpi">'+kp('Soleil',dec(r.t.sunH)+' h',false,'Heures de soleil au sommet, de 9 h à 16 h')+kp('Rafales',r0(r.t.gust)+' km/h',r.windF<1,'Rafales max au sommet (ta limite : '+S.g.gust+' km/h)')+
      kp('T° sommet',deg(r.t.tSki),false,'Température moyenne au sommet sur les heures de ski, et température ressentie avec le vent','ressenti '+deg(r.t.fSki))+kp(r.one?'Neige mesurée':'Neige bas / haut',snowTxt(r),r.snowF<1,r.measured?'Mesurée sur le bulletin des pistes':'Estimée par le modèle météo')+'</div>';
    const tg=r.tags.filter(([c])=>c).slice(0,3),gc=r.total>=65?'':r.total>=40?'mid':'low';
    return '<article class="sta'+(open?' open':'')+(SJ&&key===SEL?' sel':'')+'" data-f="'+id+'">'+
      '<div class="hd" role="button" tabindex="0" aria-expanded="'+open+'" data-toggle="'+id+'">'+
        '<span class="n">'+(SJ?'':(i+1))+'</span>'+
        '<div class="mid"><h3>'+(SJ?'':'<span class="ni">'+(i+1)+'.</span>')+esc(TR?r.day.label+' '+r.day.D.getDate()+' '+r.day.D.toLocaleDateString('fr-FR',{month:'long'}):f.name)+(key===topK?'<span class="tag best">'+(CL?'Meilleure sortie':'Meilleur jour')+'</span>':'')+(tg.length?'<span class="tags">'+tg.map(([c,t])=>'<span class="tag '+c+'">'+esc(t)+'</span>').join('')+'</span>':'')+'</h3>'+
          '<span class="alt">'+meta+(TR&&i>0?'':'<a href="#" class="more" data-info="'+id+'" aria-expanded="'+P.info+'">'+(P.info?'− d’infos pratiques':'+ d’infos pratiques')+'</a>')+'</span></div>'+
        '<span class="scr"><b>'+r0(r.total)+dltTag(r)+'</b><span>'+(CL?esc(r.day.label.slice(0,3)+'. '+MON(r.day.D)):TR?'':esc(r.day.label))+'</span></span>'+
        '<span class="chev" aria-hidden="true"></span>'+
        kpi+'<span class="gauge"><i class="'+gc+'" style="width:'+clamp(r.total)+'%"></i></span>'+
      '</div>'+
      (P.info?'<div class="inf">'+links(f)+'</div>':'')+
      (open?'<div class="sin"><div class="seg sm">'+tb('wx','Détail station')+tb('nt','Détail de la note')+'</div>'+(P.wx?wxTable(f,rs,bk):'')+(P.nt?noteTable(rs,bk):'')+'</div>':'')+
      '</article>'}).join('')+far;
}
function toggleSta(id){if(SJ)SEL=id;if(OPEN.has(id))OPEN.delete(id);else{OPEN.add(id);const P=PAN[id];if(P&&!P.wx&&!P.nt)P.wx=true}render()}
$('rank').addEventListener('click',e=>{
  const g=e.target.closest('[data-goto]');if(g){e.preventDefault();goTo(g.dataset.goto);return}
  const m=e.target.closest('[data-info]');
  if(m){e.preventDefault();e.stopPropagation();const P=PAN[m.dataset.info];P.info=!P.info;render();return}
  const b=e.target.closest('[data-pan]');
  if(b){const P=PAN[b.dataset.f],k=b.dataset.pan,was=P[k];P.wx=false;P.nt=false;P[k]=!was;render();return}
  if(e.target.closest('a,button'))return;
  const h=e.target.closest('[data-toggle]');if(h)toggleSta(h.dataset.toggle)});
$('rank').addEventListener('keydown',e=>{const h=e.target.closest('[data-toggle]');if(h&&e.target===h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleSta(h.dataset.toggle);setTimeout(()=>{const n=document.querySelector('[data-toggle="'+CSS.escape(h.dataset.toggle)+'"]');if(n)n.focus()},0)}});

const PEDIT=new Set();
function renderFavs(force){
  if(!force&&$('favs').contains(document.activeElement)&&document.activeElement.matches('input'))return;
  $('favs').innerHTML=S.favs.map(f=>{const id=esc(f.id),ps=(LINKS[f.id]||{}).parkings||[],cur=(S.park||{})[f.id],P=parkingOf(f),c=(S.parkC||{})[f.id];
    const sel=cur==='center'?'center':cur==='custom'&&c?'custom':(P&&!P.custom?P.id:'center');
    const opts=ps.map(p=>'<option value="'+esc(p.id)+'"'+(sel===p.id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+
      '<option value="center"'+(sel==='center'?' selected':'')+'>Centre de la station</option>'+
      (c?'<option value="custom"'+(sel==='custom'?' selected':'')+'>'+esc(c.name)+'</option>':'')+'<option value="search">Autre lieu…</option>';
    const edit=PEDIT.has(f.id);
    return '<div class="fv"><div class="fvh"><b>'+esc(f.name)+'</b><button class="btn sm" data-rm="'+id+'" aria-label="Retirer '+esc(f.name)+'">Retirer</button></div>'+
      '<label for="pk-'+id+'">Parking</label><select id="pk-'+id+'" data-park="'+id+'">'+opts+'</select>'+
      (edit?'<input type="text" data-pq="'+id+'" placeholder="Chercher un parking ou un lieu…" autocomplete="off" style="margin-top:6px"><div class="sugg" data-ps="'+id+'"></div>':'')+
      (P&&!edit?'<p class="hint" style="margin:4px 0 0">'+esc([P.price,P.note].filter(Boolean).join(' · '))+(P.booking?' · <a href="'+esc(P.booking)+'" target="_blank" rel="noopener">Réserver ↗</a>':'')+'</p>':'')+
      '</div>'}).join('');
}
async function placeSearch(v){let res=[];
  try{const r=await getJSON('https://api-adresse.data.gouv.fr/search/?autocomplete=1&limit=5&q='+encodeURIComponent(v));
    res=(r.features||[]).map(f=>({label:f.properties.label,sub:f.properties.context||'',lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1]}))}catch(e){}
  try{const r=await getJSON('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=fr,ch,it&accept-language=fr&q='+encodeURIComponent(v));
    res=res.concat(r.map(x=>({label:x.display_name.split(',').slice(0,2).join(','),sub:x.display_name.split(',').slice(2,4).join(',').trim(),lat:+x.lat,lon:+x.lon})))}catch(e){}
  return res.slice(0,7)}
let PQ={},pqT=null;
async function setPark(id,val){S.park=S.park||{};S.park[id]=val;save();try{await fetchDrives()}catch(e){}render();renderFavs(true)}
$('favs').addEventListener('change',e=>{const s=e.target.closest('[data-park]');if(!s)return;const id=s.dataset.park;
  if(s.value==='search'){PEDIT.add(id);renderFavs(true);const i=document.querySelector('[data-pq="'+CSS.escape(id)+'"]');if(i)i.focus();return}
  PEDIT.delete(id);setPark(id,s.value)});
$('favs').addEventListener('input',e=>{const i=e.target.closest('[data-pq]');if(!i)return;const id=i.dataset.pq,v=i.value.trim();clearTimeout(pqT);
  const box=document.querySelector('[data-ps="'+CSS.escape(id)+'"]');if(v.length<3){box.innerHTML='';return}
  pqT=setTimeout(async()=>{const res=await placeSearch(v);PQ[id]=res;box.innerHTML=res.length?res.map((x,k)=>'<button data-pc="'+k+'" data-pf="'+esc(id)+'">'+esc(x.label)+(x.sub?' <span class="hint">'+esc(x.sub)+'</span>':'')+'</button>').join(''):'<p class="hint">Aucun lieu trouvé.</p>'},300)});
$('favs').addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(!b)return;const id=b.dataset.pf,x=PQ[id][+b.dataset.pc];
  S.parkC=S.parkC||{};S.parkC[id]={name:x.label.split(',')[0],lat:x.lat,lon:x.lon};PEDIT.delete(id);setPark(id,'custom')});

function setNote(t,err){$('note').innerHTML='<div class="msg'+(err?' err':'')+'">'+esc(t)+'</div>'}

async function refresh(force){
  try{await fetchWx(force)}catch(e){setNote('Impossible de récupérer la météo ('+e.message+'). Vérifie ta connexion puis « Actualiser ».',true)}
  try{await fetchDrives()}catch(e){setNote('Temps de route indisponibles pour l’instant (service OSRM). Le classement ignore la route.',true)}
  render();tick();
}

function addFav(f){if(S.favs.some(x=>x.id===f.id))return;S.favs.push(f);save();$('q').value='';$('sugg').innerHTML='';refresh();if(TOUR.on)$('q').focus({preventScroll:true})}

$('q').addEventListener('input',()=>{const v=norm($('q').value.trim());
  if(v.length<2){$('sugg').innerHTML='';return}
  const m=CAT.filter(c=>norm(c.name).includes(v)&&!S.favs.some(f=>f.id===c.id)).slice(0,6);
  $('sugg').innerHTML=m.length?m.map(c=>'<button data-add="'+c.id+'">'+esc(c.name)+' <span class="hint">'+c.base+'–'+c.top+' m</span></button>').join(''):'<p class="hint">Pas dans la liste : utilise « Station absente de la liste ? ».</p>'});
$('sugg').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addFav(CAT.find(c=>c.id===b.dataset.add))});
$('favs').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;S.favs=S.favs.filter(f=>f.id!==b.dataset.rm);save();refresh()});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){const b=$('sugg').querySelector('[data-add]');if(b)b.click()}});

$('cgo').addEventListener('click',async()=>{const v=$('cq').value.trim();if(!v)return;
  try{const r=await getJSON('https://geocoding-api.open-meteo.com/v1/search?count=5&language=fr&name='+encodeURIComponent(v));
    const res=r.results||[];CUST=null;$('cadd').disabled=true;
    $('csugg').innerHTML=res.length?res.map((x,i)=>'<button data-c="'+i+'">'+esc(x.name+(x.admin1?', '+x.admin1:'')+(x.country?' ('+x.country+')':''))+' <span class="hint">'+esc(Math.round(x.elevation||0))+' m</span></button>').join(''):'<p class="hint">Aucun lieu trouvé.</p>';
    $('csugg').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const x=res[+b.dataset.c];CUST={name:x.name,lat:x.latitude,lon:x.longitude};
      $('cb').value=Math.round(x.elevation||1000);$('ct').value=Math.round((x.elevation||1000)+700);$('cadd').disabled=false;
      [...$('csugg').children].forEach(c=>c.style.outline=c===b?'2px solid var(--blue)':'')};
  }catch(e){$('csugg').innerHTML='<p class="hint">Recherche impossible pour le moment.</p>'}});
$('cadd').addEventListener('click',()=>{if(!CUST)return;const b=+$('cb').value,t=+$('ct').value;if(!(b>0&&t>b)){$('ct').focus();return}
  S.done.s3=true;
  addFav({id:'c-'+slug(CUST.name)+'-'+Math.round(CUST.lat*100),name:CUST.name,lat:CUST.lat,lon:CUST.lon,base:b,top:t});CUST=null;$('cadd').disabled=true;$('csugg').innerHTML='';$('cq').value=''});

/* ---------- share: plain link, or a link carrying this page's plan and criteria ---------- */
function shareUrl(withSet){const u=new URL(location.pathname,location.origin);if(!withSet)return u.href;const p=new URLSearchParams();
  if(CL){}
  else if(SJ){const T=S.trip||{};if(T.f&&CAT.some(c=>c.id===T.f.id)){p.set('s',T.f.id);if(T.from){p.set('du',T.from);p.set('au',T.to||T.from)}}}
  else{const ids=S.favs.filter(f=>CAT.some(c=>c.id===f.id)).map(f=>f.id);if(ids.length)p.set('st',ids.join(','));p.set('r',S.route)}
  p.set('w',CRIT.map(([k])=>S.w[k]).join('.'));p.set('g',[S.g.gust,S.g.snow,S.g.enough].join('.'));u.search='?'+p;return u.href}
function toast(m){const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(e.__t);e.__t=setTimeout(()=>e.hidden=true,3500)}
async function doShare(withSet){const url=shareUrl(withSet),title=document.title;
  $('sharebox').hidden=true;$('share').setAttribute('aria-expanded','false');
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);toast(withSet?'Lien copié, avec tes réglages.':'Lien de l’app copié.')}catch(e){toast(url)}}
$('share').addEventListener('click',e=>{e.stopPropagation();const o=$('sharebox').hidden;$('sharebox').hidden=!o;$('share').setAttribute('aria-expanded',o);
  if(o){const T=S.trip||{};$('sh-what').textContent=CL?'Tes 100 points et tes limites ; le programme du club est le même pour tous.':SJ?(T.f?T.f.name+(DAYS.length?', '+DAYS[0].sh.toLowerCase()+' '+DAYS[0].D.getDate()+' → '+DAYS[DAYS.length-1].sh.toLowerCase()+' '+DAYS[DAYS.length-1].D.getDate():'')+', tes 100 points et tes limites.':'Choisis d’abord ta station.'):
    (S.favs.length?S.favs.length+' station'+(S.favs.length>1?'s':'')+', tes 100 points, tes limites et la route. Ni ton adresse ni tes parkings.':'Tes 100 points, tes limites et la route.');
    $('sh-set').disabled=TR&&!T.f;$('sh-set').focus()}});
$('sh-set').addEventListener('click',()=>doShare(true));$('sh-app').addEventListener('click',()=>doShare(false));
document.addEventListener('click',e=>{if(!$('sharebox').hidden&&!e.target.closest('#sharebox,#share')){$('sharebox').hidden=true;$('share').setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sharebox').hidden){$('sharebox').hidden=true;$('share').setAttribute('aria-expanded','false');$('share').focus()}});
/* a shared link presets the plan and the criteria, then the URL is cleaned */
(()=>{const q=new URLSearchParams(location.search);if(![...q.keys()].length)return;let n=[];
  const nums=k=>(q.get(k)||'').split('.').map(Number);
  const w=nums('w');if(w.length===4&&w.every(x=>x>=0&&x<=100)){CRIT.forEach(([k],i)=>S.w[k]=w[i]);normW();n.push('les points')}
  const g=nums('g');if(g.length===3&&g.every(x=>x>0)){S.g={gust:g[0],snow:g[1],enough:g[2]};n.push('les limites')}
  if(!SJ&&q.get('r')!=null&&!isNaN(+q.get('r'))){S.route=clamp(+q.get('r'),0,30)}
  if(!SJ&&q.get('st')){let a=0;q.get('st').split(',').forEach(id=>{const c=CAT.find(x=>x.id===id);if(c&&!S.favs.some(f=>f.id===id)){S.favs.push(c);a++}});if(a)n.unshift(a+' station'+(a>1?'s':''))}
  const qf=TR&&CAT.find(c=>c.id===q.get('s'));
  if(qf){S.trip={f:qf,from:/^\d{4}-\d{2}-\d{2}$/.test(q.get('du')||'')?q.get('du'):null,to:q.get('au')||q.get('du')||null};n.unshift('le séjour')}
  if(n.length){S.ui[(TR?'tourSj':CL?'tourCl':'tour')]=S.ui[(TR?'tourSj':CL?'tourCl':'tour')]||(n.length>0&&(CL||(SJ?!!qf:S.favs.length>0))?1:0);save();setTimeout(()=>toast('Lien appliqué : '+n.join(', ')+' partagés.'),900)}
  history.replaceState(null,'',location.pathname+location.hash)})();

/* ---------- séjour: station + dates ---------- */
function setTrip(p){S.trip={...(S.trip||{}),...p};const T=S.trip;
  if(T.from&&T.from<TODAY&&(!T.to||T.to<TODAY))T.from=TODAY;
  if(T.from&&(!T.to||T.to<T.from))T.to=T.from;
  if(T.from&&T.to>addD(T.from,6))T.to=addD(T.from,6);
  save();buildDays();tripUI();refresh()}
function tripUI(){const T=S.trip||{};$('tq').value=T.f?T.f.name:'';$('tfrom').value=T.from||'';$('tto').value=T.to||'';
  $('tfrom').min=T.from&&T.from<TODAY?T.from:TODAY;$('tto').min=T.from||TODAY;$('tto').max=T.from?addD(T.from,6):''}
if(TR){
  $('tq').addEventListener('input',()=>{const v=norm($('tq').value.trim());if(v.length<2){$('tsugg').innerHTML='';return}
    const m=CAT.filter(c=>norm(c.name).includes(v)).slice(0,6);
    $('tsugg').innerHTML=m.length?m.map(c=>'<button data-t="'+c.id+'">'+esc(c.name)+' <span class="hint" style="margin:0">'+c.base+'–'+c.top+' m</span></button>').join(''):'<p class="hint">Aucune station trouvée.</p>'});
  $('tsugg').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;$('tsugg').innerHTML='';
    const T=S.trip||{},f=CAT.find(c=>c.id===b.dataset.t);setTrip(T.from?{f}:{f,from:WE.sat<TODAY?TODAY:WE.sat,to:WE.sun})});
  $('tq').addEventListener('keydown',e=>{if(e.key==='Enter'){const b=$('tsugg').querySelector('[data-t]');if(b)b.click()}});
  $('tfrom').addEventListener('change',()=>setTrip({from:$('tfrom').value||null}));
  $('tto').addEventListener('change',()=>setTrip({to:$('tto').value||null}));
  if(S.trip){const T=S.trip;if(T.to&&T.to<TODAY){T.from=null;T.to=null}save()}
  buildDays();tripUI();
}

/* ---------- address autocomplete + geolocation ---------- */
let AS=[],aTimer=null,aSeq=0;
function setAddr(a){S.addr=a;save();$('addr').value=a.label;$('asugg').innerHTML='';$('addrinfo').textContent='';refresh()}
async function suggestAddr(v){
  const seq=++aSeq;let res=[];
  try{const r=await getJSON('https://api-adresse.data.gouv.fr/search/?autocomplete=1&limit=5&q='+encodeURIComponent(v));
    res=(r.features||[]).map(f=>({label:f.properties.label,sub:f.properties.context||'',lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1]}))}catch(e){}
  if(res.length<3){try{const r=await getJSON('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=fr,ch,it&accept-language=fr&q='+encodeURIComponent(v));
    res=res.concat(r.map(x=>({label:x.display_name.split(',').slice(0,3).join(','),sub:x.display_name.split(',').slice(3).join(',').trim(),lat:+x.lat,lon:+x.lon})))}catch(e){}}
  if(seq!==aSeq)return;
  AS=res.slice(0,6);
  $('asugg').innerHTML=AS.length?AS.map((x,i)=>'<button data-a="'+i+'">'+esc(x.label)+(x.sub?' <span class="hint">'+esc(x.sub)+'</span>':'')+'</button>').join(''):'<p class="hint">Aucune adresse trouvée.</p>';
}
$('addr').addEventListener('input',()=>{const v=$('addr').value.trim();clearTimeout(aTimer);
  if(v.length<3){$('asugg').innerHTML='';AS=[];return}aTimer=setTimeout(()=>suggestAddr(v),250)});
$('addr').addEventListener('keydown',e=>{if(e.key==='Enter'&&AS[0]){e.preventDefault();setAddr(AS[0])}});
$('asugg').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)setAddr(AS[+b.dataset.a])});
$('geo').addEventListener('click',()=>{
  if(!navigator.geolocation){$('addrinfo').textContent='La localisation n’est pas disponible sur cet appareil.';return}
  $('addrinfo').textContent='Localisation en cours…';
  navigator.geolocation.getCurrentPosition(async p=>{const lat=p.coords.latitude,lon=p.coords.longitude;let label=null;
    try{const r=await getJSON('https://api-adresse.data.gouv.fr/reverse/?lon='+lon+'&lat='+lat);if(r.features&&r.features[0])label=r.features[0].properties.label}catch(e){}
    if(!label){try{const r=await getJSON('https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=fr&lat='+lat+'&lon='+lon);const a=r.address||{};const street=[a.house_number,a.road||a.pedestrian||a.square].filter(Boolean).join(' '),city=[a.postcode,a.city||a.town||a.village||a.municipality].filter(Boolean).join(' ');label=[street,city].filter(Boolean).join(', ')||(r.display_name||'').split(',').slice(0,3).join(',')}catch(e){}}
    setAddr({label:label||'Ma position ('+lat.toFixed(3)+', '+lon.toFixed(3)+')',lat,lon})},
  err=>{$('addrinfo').textContent=err.code===1?'Localisation refusée : autorise-la dans ton navigateur, ou tape ton adresse.':'Position introuvable pour le moment, tape ton adresse.'},{enableHighAccuracy:false,timeout:10000})});

/* ---------- steppers ---------- */
function stepper(id,val,unit){return '<span class="stw"><button class="stp" data-inc="-1" data-k="'+id+'" aria-label="Moins">−</button><input type="number" id="n-'+id+'" value="'+val+'" inputmode="numeric" aria-label="Valeur"><button class="stp" data-inc="1" data-k="'+id+'" aria-label="Plus">+</button></span><span class="unit">'+(unit||'')+'</span>'}
const GATES=[["gust","Rafales max au sommet","au-delà : jusqu'à −70 %","km/h",5,20,120],["snow","Neige minimum","bas et haut combinés ; en dessous : jusqu'à −50 %","cm",5,0,100],["enough","Neige suffisante","au-delà, plus de neige ne rapporte rien","cm",10,20,200]];
function renderCtl(){
  $('presets').innerHTML=PRESETS.map(([n,w],i)=>'<button data-pre="'+i+'" aria-pressed="'+CRIT.every(([k])=>w[k]===S.w[k])+'">'+n+'</button>').join('');
  $('wctl').innerHTML=CRIT.map(([k,l,s])=>'<div class="ctl"><span class="lb">'+l+'<small>'+s+'</small></span>'+stepper(k,S.w[k],'pts')+'</div>').join('');
  $('wtot').textContent=CRIT.reduce((s,[k])=>s+S.w[k],0)+' / 100';
  $('gctl').innerHTML=GATES.map(([k,l,s,u])=>'<div class="ctl"><span class="lb">'+l+'<small>'+s+'</small></span>'+stepper('g'+k,S.g[k],u)+'</div>').join('');
  $('rctl').innerHTML='<div class="ctl"><span class="lb">Points retirés<small>par demi-heure de route</small></span>'+stepper('route',S.route,'pts')+'</div>';
  $('routehint').textContent=S.route?'1 h de route = −'+2*S.route+' points.':'La route n’est pas prise en compte.';
}
function applyCtl(k,v){
  if(CRIT.some(([c])=>c===k)){setW(k,v);S.touched.w=true}
  else if(k[0]==='g'&&k!=='g'){const G=GATES.find(x=>'g'+x[0]===k);S.g[G[0]]=clamp(Math.round(v),G[5],G[6]);S.touched.g=true}
  else if(k==='route'){S.route=clamp(Math.round(v),0,30);S.touched.route=true}
  save();renderCtl();render();
  const n=$('n-'+k);if(n)n.focus({preventScroll:true});
}
const STEP={route:1,genough:10};
document.querySelector('.set').addEventListener('click',e=>{
  const b=e.target.closest('[data-inc]');
  if(b){const k=b.dataset.k,cur=+$('n-'+k).value||0,st=STEP[k]||5;applyCtl(k,cur+(+b.dataset.inc)*st);const nb=document.querySelector('[data-inc="'+b.dataset.inc+'"][data-k="'+k+'"]');if(nb)nb.focus({preventScroll:true});return}
  const p=e.target.closest('[data-pre]');if(p){S.w={...PRESETS[+p.dataset.pre][1]};S.touched.w=true;save();renderCtl();render()}});
document.querySelector('.set').addEventListener('change',e=>{const m=e.target.id&&e.target.id.match(/^n-(.+)$/);if(m)applyCtl(m[1],+e.target.value)});
renderCtl();
$('reset').addEventListener('click',()=>{S.w={...DEFW};S.route=DEFR;S.g={...DEFG};save();renderCtl();render()});
['best','sat','sun'].forEach(k=>$('v-'+k).addEventListener('click',()=>{VIEW=k;render()}));
async function fullRefresh(){
  const b=$('rf');b.disabled=true;b.textContent='Actualisation…';
  try{Object.keys(sessionStorage).filter(k=>k.startsWith('skiwe.wx')).forEach(k=>sessionStorage.removeItem(k))}catch(e){}
  if(S.addr){try{localStorage.removeItem('skiwe.drv.'+S.addr.lat+','+S.addr.lon)}catch(e){}}
  $('note').innerHTML='';await refresh(true);b.disabled=false;b.textContent='Actualiser les données';tick();
}
$('rf').addEventListener('click',fullRefresh);$('rf2').addEventListener('click',fullRefresh);
function fmtT(d){return d?d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'—'}
function fmtD2(s){return s?new Date(s+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):'—'}
function renderSrc(){
  const nL=Object.keys(LINKS).length,nLive=Object.keys(LIVE).length;
  const rows=[
   ['Météo','<a href="https://open-meteo.com/">Open-Meteo</a>, calculée à l\u2019altitude du bas et du sommet de chaque station',updAt?'aujourd\u2019hui '+fmtT(updAt):'—'],
   ...(SJ?[]:[['Trajets','<a href="https://project-osrm.org/">OSRM</a> (OpenStreetMap), sans trafic',S.addr&&Object.keys(DRV).length?'calculés pour ton départ':'—'],
   ['Adresse','API Adresse (data.gouv.fr), OpenStreetMap hors France',S.addr?esc(S.addr.label):'—']]),
   ...(CL&&CLUB?[['Programme du club','<a href="'+esc(CLUB.source)+'">Site du '+esc(CLUB.club)+'</a>, dates de février et mars corrigées en 2027','vérifié le '+fmtD2(CLUB.checked)]]:[]),
   ['Version de l’app','<a href="https://github.com/MaximeCulea/ou-skier-ce-weekend/blob/main/CHANGELOG.md">Journal des modifications</a>','v'+VERSION+' du '+fmtD2(VDATE)],
   ['Liens pratiques','Sites officiels des stations, vérifiés à la main ('+nL+' stations)',LINKS_AT?'vérifiés le '+fmtD2(LINKS_AT):'—'],
   ['Ouverture et neige mesurée','Bulletins des pistes (Lumiplan, Portes du Soleil) : tous les jours à 7 h et 13 h, plus jeudi 19 h et du vendredi au dimanche 9 h et 19 h ('+nLive+' stations)',nLive&&LIVE_AT?'relevé à '+fmtT(new Date(LIVE_AT))+(Date.now()-new Date(LIVE_AT)>26*36e5?' (ancien)':'')+' '+(LIVE_AT?new Date(LIVE_AT).toLocaleDateString('fr-FR',{weekday:'short'}):''):'pas encore de relevé']];
  $('srcs').innerHTML=rows.map(([a,b,c])=>'<tr><th>'+a+'</th><td class="d">'+b+'</td><td class="t">'+c+'</td></tr>').join('');
}
const IC={pin:'<path d="M12 21s-6-5.4-6-10a6 6 0 0 1 12 0c0 4.6-6 10-6 10Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="11" r="2" fill="currentColor"/>',
  mtn:'<path d="M3 19 9.5 8l3.5 5.5L15.5 10 21 19Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  clk:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'};
const ic=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';
/* pre-footer recap + the chain of favourite summits */
function renderPre(){
  const n=FAVS().length,li=(k,a,b)=>'<li>'+ic(k)+'<span>'+a+(b?' <small>'+b+'</small>':'')+'</span></li>';
  const nl=Object.keys(LIVE).length;
  $('pf').innerHTML=
    (CL?(()=>{const nx=OUT.find(o=>o.date>=TODAY);return li('mtn',CLUB?esc(CLUB.club):'Club','saison '+(CLUB?CLUB.season:''))+li('pin',nx?esc(nx.f.name):'Saison terminée',nx?esc(MON(nx.day.D)):'')})():SJ?li('mtn',n?esc(FAVS()[0].name):'<a href="#reglages">Choisis ta station</a>',n?FAVS()[0].base+' → '+FAVS()[0].top+' m':'')+
      li('pin',DAYS.length?esc(DAYS[0].sh+' '+DAYS[0].D.getDate()+' → '+DAYS[DAYS.length-1].sh+' '+DAYS[DAYS.length-1].D.getDate()):'<a href="#reglages">Choisis tes dates</a>',DAYS.length?DAYS.length+' jour'+(DAYS.length>1?'s':''):''):
    li('pin',S.addr?esc(S.addr.label.split(',')[0]):'<a href="#reglages">Indique ton départ</a>',S.addr?'départ':'')+
    li('mtn',n?esc(n+' station'+(n>1?'s':'')):'<a href="#reglages">Ajoute une station</a>',n?'comparée'+(n>1?'s':''):''))+
    li('clk',updAt?'Météo de '+fmtT(updAt):'Météo en attente','Open-Meteo')+
    li('snow',nl&&LIVE_AT?'Bulletin de '+fmtT(new Date(LIVE_AT)):'Pas de bulletin',nl?nl+' stations':'');
  drawChain();
}
/* decorative ridge between the hero and the tiles: five layers of summits, drawn once, moved by the parallax */
/* decorative mountains (hero → tiles, and the footer background): fixed random seed, ridges by midpoint displacement */
const MNT=(()=>{let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,F=n=>n.toFixed(1);
  const md=(a,b,r,d)=>{if(!d)return[b];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2+(rnd()-.5)*r*Math.abs(b[0]-a[0])];return md(a,m,r*.55,d-1).concat(md(m,b,r*.55,d-1))};
  const ridge=(c,r,d=4)=>{let p=[c[0]];for(let i=0;i<c.length-1;i++)p=p.concat(md(c[i],c[i+1],r,d));return p};
  /* fills run 30 units below the frame so the bottom row is never an antialiased seam */
  const path=(p,H=200)=>'M'+F(p[0][0])+' '+H+' '+p.map(q=>'L'+F(q[0])+' '+F(q[1])).join(' ')+' L'+F(p[p.length-1][0])+' '+H+' Z';
  const col=m=>m?'color-mix(in srgb,var(--bg) '+m+'%,var(--blue))':'var(--bg)';
  /* one plane of summits [x, y], with snow fading down from the tops, cut to the ridge by a clip path */
  /* the 1200-wide pattern repeated left and right, slightly varied, so very wide screens never crop the summits */
  const T=s=>[-1,0,1].flatMap(k=>s.map(([x,y])=>[x+k*1200+(k?(rnd()-.5)*50:0),y+(k?(rnd()-.5)*8:0)]));
  function layer(id,sums,colY,mix,rough,snow){sums=T(sums);const c=[[-1300,colY+10]];sums.forEach((s,i)=>{c.push(s);const n=sums[i+1];if(n)c.push([(s[0]+n[0])/2+(rnd()-.5)*40,colY+(rnd()-.5)*16])});c.push([2500,colY+10]);
    const d=path(ridge(c,rough));
    const caps=sums.filter(s=>s[1]<colY-35).map(s=>{const h=(colY-s[1])*(.3+rnd()*.1),w=Math.min((colY-s[1])*1.1,60),e=ridge([[s[0]-w,s[1]+h],[s[0]+w,s[1]+h]],.25,3);
      return 'M'+F(s[0]-w)+' '+F(s[1]-8)+' L'+F(s[0]+w)+' '+F(s[1]-8)+' '+e.reverse().map(q=>'L'+F(q[0])+' '+F(q[1])).join(' ')+' Z'}).join(' ');
    return '<g class="px'+id+'"><path d="'+d+'" style="fill:'+col(mix)+'"/>'+(snow&&caps?'<clipPath id="chc'+id+'"><path d="'+d+'"/></clipPath><path clip-path="url(#chc'+id+')" fill="url(#snowg)" opacity="'+snow+'" d="'+caps+'"/>':'')+'</g>'}
  function firs(x0,x1,yg,hmin,hmax){let d='',x=x0;while(x<x1){const h=hmin+rnd()*(hmax-hmin),w=h*.42,yb=yg+rnd()*4;
    d+='M'+F(x)+' '+F(yb)+' L'+F(x+w*.5)+' '+F(yb-h*.45)+' L'+F(x+w*.3)+' '+F(yb-h*.45)+' L'+F(x+w*.62)+' '+F(yb-h*.75)+' L'+F(x+w*.45)+' '+F(yb-h*.75)+' L'+F(x+w*.75)+' '+F(yb-h)+' L'+F(x+w*1.05)+' '+F(yb-h*.75)+' L'+F(x+w*.88)+' '+F(yb-h*.75)+' L'+F(x+w*1.2)+' '+F(yb-h*.45)+' L'+F(x+w)+' '+F(yb-h*.45)+' L'+F(x+w*1.5)+' '+F(yb)+' Z ';x+=w*(.7+rnd())}return d}
  /* two snowy planes, then a marked foreground with groves of firs */
  const hero=()=>{seed=5;const fg=ridge([[-1300,130]].concat(T([[90,128],[330,120],[600,132],[860,118],[1100,130]]),[[2500,128]]),.08,4);
    const gr=fg.filter((q,i)=>i%2==0&&rnd()<.55).map(q=>firs(q[0],q[0]+18+rnd()*40,q[1]+3,12,30)).join('');
    return '<defs><linearGradient id="snowg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
      layer(0,[[60,52],[250,18],[430,60],[620,6],[800,44],[990,24],[1170,58]],96,18,.16,1)+
      layer(1,[[150,74],[360,58],[540,84],[730,50],[930,78],[1110,62]],122,45,.14,.8)+
      '<g class="px2"><path d="'+path(fg)+'" style="fill:var(--bg)"/><path d="'+gr+'" style="fill:var(--bg)"/></g>'};
  /* footer: a ridge with firs in the footer colour, rising into the pre-footer */
  const foot=()=>{seed=21;const far=ridge([[-1300,70]].concat(T([[110,30],[300,52],[460,18],[650,48],[830,26],[1030,50],[1150,34]]),[[2500,70]]),.14,4),
    g=ridge([[-1300,74]].concat(T([[200,66],[460,72],[720,62],[980,70]]),[[2500,72]]),.06,4),gr=g.filter((q,i)=>i%2==0&&rnd()<.6).map(q=>firs(q[0],q[0]+20+rnd()*50,q[1]+3,10,24)).join('');
    return '<path d="'+path(far,120)+'" style="fill:color-mix(in srgb,var(--foot) 45%,color-mix(in srgb,var(--blue) 22%,var(--bg)))"/><path d="'+path(g,120)+' '+gr+'" style="fill:var(--foot)"/>'};
  return {hero,foot}})();
function drawChain(){const h=$('chain');if(h&&!h.firstChild){h.innerHTML=MNT.hero();parallax()}const f=$('fmnt');if(f&&!f.firstChild)f.innerHTML=MNT.foot()}
/* parallax: far ridges lag behind while the hero scrolls away */
let pxT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)');
function parallax(){if(RM.matches)return;const h=$('chain');if(!h)return;const y=Math.min(Math.max(scrollY,0),900);
  /* far layers slide sideways and sink slower than the near ones: depth while the hero scrolls away */
  [[-.14,.11],[.09,.07],[-.035,.03]].forEach(([vx,vy],k)=>{const p=h.querySelector('.px'+k);if(p)p.style.transform='translate('+(y*vx).toFixed(1)+'px,'+Math.min(y*vy,60).toFixed(1)+'px)'});
  const fg=$('svg');if(fg){const sun=fg.querySelector('circle');if(sun)sun.style.transform='translateY('+(y*.06).toFixed(1)+'px)'}}
addEventListener('scroll',()=>{if(!pxT)pxT=requestAnimationFrame(()=>{pxT=0;parallax()})},{passive:true});
addEventListener('resize',()=>{clearTimeout(window.__rp);window.__rp=setTimeout(renderPre,150)});
function tick(){
  renderSrc();renderPre();
  $('dsum').textContent=updAt?'Météo récupérée à '+fmtT(updAt)+(LINKS_AT?' · liens vérifiés le '+fmtD2(LINKS_AT):''):'';
  $('dage').textContent=updAt?'Dernière récupération de la météo : '+fmtT(updAt)+'.':'';
  if(!updAt){$('age').textContent='';$('stale').hidden=true;return}
  if(OFF){$('stale').hidden=false;$('stxt').textContent='Hors connexion : météo de '+fmtT(updAt)+(ymd(updAt)!==TODAY?' le '+fmtD2(ymd(updAt)):'')+'.';return}
  const m=Math.round((Date.now()-updAt)/6e4);
  $('age').textContent=m<1?'à l’instant':m<60?'il y a '+m+' min':'il y a '+Math.floor(m/60)+' h';
  const old=m>=60||ymd(updAt)!==ymd(new Date());
  $('stale').hidden=!old||!FAVS().length;
  if(old)$('stxt').textContent='Les prévisions datent de '+(m<60*24?Math.floor(m/60)+' h':'plus d’un jour')+' : actualise pour avoir les dernières.';
}
setInterval(tick,6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
$('burger').addEventListener('click',()=>{const o=$('nav').classList.toggle('open');$('burger').setAttribute('aria-expanded',o)});
$('nav').addEventListener('click',e=>{if(e.target.closest('a')){$('nav').classList.remove('open');$('burger').setAttribute('aria-expanded','false')}});
const onScroll=()=>$('bar').classList.toggle('compact',scrollY>30);addEventListener('scroll',onScroll,{passive:true});onScroll();

/* folds: settings folded once configured; guide open until required steps done */
$('guide').open=false;
$('reglages').open=CL?false:SJ?!READY():!(FAVS().length&&S.addr);
if(FORCE_TOUR||(!READY()&&!S.ui[(TR?'tourSj':CL?'tourCl':'tour')]))setTimeout(tourStart,700);
function onHash(){const h=location.hash.slice(1);if(h==='guide'||h==='reglages'||h==='donnees'){$(h).open=true;$(h).scrollIntoView({behavior:'smooth',block:'start'})}}
window.addEventListener('hashchange',onHash);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();onHash()}});

if(S.addr)$('addr').value=S.addr.label;
renderFavs();renderGuide();renderSum();
onHash();
if(CL){fetch(BASE+'data/club.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{CLUB=j;
  OUT=(j.outings||[]).map(o=>{const c=CAT.find(x=>x.id===o.station);if(!c)return null;const D=new Date(o.date+'T12:00'),w=D.toLocaleDateString('fr-FR',{weekday:'long'});
    return {...o,f:{...c,name:o.label||c.name,wk:o.date},day:{k:o.date,label:cap(w),sh:MON(D),date:o.date,D}}}).filter(Boolean).sort((a,b)=>a.date<b.date?-1:1);
  buildDays();refresh()}).catch(()=>setNote('Programme du club indisponible pour l’instant. Réessaie plus tard.',true))}
else refresh();
}
})();
