'use strict';
// ---------- constants ----------
// Balance-Regler: im Debug-Fenster (F2) live änderbar. Neue Werte hier eintragen.
const TUNE_DEF = {
  antSpeed: 1, hatch: 1, foodRate: 1, winterCost: 1, nestDmg: 1,
  spiderHp: 320, spiderBite: 30, beetleHp: 520, pitHp: 240, aiAggro: 1, aiGrace: 1, aiGrow: 4.5, insHp: 1, insDmg: 1, insBreed: 1.6, eventRate: 1, xpGain: 1, xpCurve: 1,
};
const TUNE_INFO = {
  antSpeed:[.5,2,.05,'Lauftempo aller Ameisen'], hatch:[.3,3,.05,'Brutdauer (×)'], foodRate:[.3,3,.05,'Neues Futter (×)'],
  winterCost:[0,3,.05,'Winterverbrauch (×)'], nestDmg:[.2,3,.05,'Schaden am Bau (×)'], spiderHp:[80,900,10,'Spinne Leben'], beetleHp:[100,1500,10,'Laufkäfer Leben'], pitHp:[60,800,10,'Ameisenlöwe Leben'],
  spiderBite:[5,80,1,'Spinne Biss'], aiAggro:[.3,3,.05,'Überfälle der Insekten (×)'], aiGrace:[.2,3,.05,'Schonzeit vor Überfällen (×)'],  aiGrow:[1,12,.5,'KI-Volk Wachstum (nur Volk gegen Volk)'], insHp:[.3,3,.05,'Insekten Leben (×)'], insDmg:[.3,3,.05,'Insekten Biss (×)'], insBreed:[.3,4,.05,'Insekten Brutdauer (×)'],
  eventRate:[0,3,.05,'Ereignisse (×, 0 = aus)'], xpGain:[0,5,.1,'Erfahrung (×)'], xpCurve:[.3,3,.05,'Stufen-Kosten (×)'],
};
const TUNE = Object.assign({}, TUNE_DEF);
try { Object.assign(TUNE, JSON.parse(localStorage.getItem('ameisenreich.tune')||'{}')); } catch(e){}
const STEP = 1/30, CELL = 10, FC = 40, HC = 48, NEST_R = 22, SEASON_LEN = 120;
const TYPES = {
  worker:  {n:'Arbeiterin', cost:10, hp:10, dmg:1, spd:38, carry:2, life:300, time:3},
  soldier: {n:'Soldatin',   cost:28, hp:42, dmg:6, spd:33, carry:0, life:380, time:6},
  scout:   {n:'Späherin',   cost:16, hp:8,  dmg:1, spd:64, carry:0, life:230, time:4},
  // Kasten, die die Volk-Stufe freischaltet (lv); sie bleiben am Bau
  nurse:   {n:'Amme',       cost:14, hp:9,  dmg:.5,spd:30, carry:0, life:340, time:3, lv:4, home:NEST_R+28, d:'Beschleunigt die Brut und pflegt verletzte Ameisen am Bau.'},
  digger:  {n:'Gräberin',   cost:18, hp:18, dmg:2, spd:28, carry:0, life:360, time:4, lv:6, home:NEST_R+36, d:'Gräbt Kammern schneller und repariert den Bau.'},
  honey:   {n:'Honigtopf',  cost:26, hp:22, dmg:0, spd:8,  carry:0, life:700, time:6, lv:9, home:NEST_R*.55, d:'Lebender Vorratsspeicher: mehr Lagerplatz, weniger Hunger im Winter.'},
};
const TYPE_IDX = ['worker','soldier','scout','nurse','digger','honey'];
const TYPE_SZ = {worker:1, soldier:1.3, scout:.88, nurse:.92, digger:1.12, honey:1.3};   // Größe der Figur
// 20 Ameisenarten: col = Körperfarbe, shape = Körperbau (std/big/slim), sz = Größe, home = Heimat-Biom (+10 % Tempo dort)
// mod-Schlüssel: dmg hp shp spd hatch store winter aphid fungus leaf wdmg wcost carry(+n) scent cap qhp spdr
const SPECIES = {
  rufa:    {n:'Rote Waldameise',      latin:'Formica rufa',             col:'#8a3a1e', shape:'std',  sz:1,    home:'forest',  d:'Ausgewogen und robust. Ideal für den Einstieg.', mod:{}},
  atta:    {n:'Blattschneiderameise', latin:'Atta cephalotes',          col:'#a5521f', shape:'big',  sz:1.1,  home:'jungle',  d:'Pilzgärten liefern doppelt, Blätter +50 %. Zähe, aber langsame Soldatinnen.', mod:{fungus:2, leaf:1.5, spd:.9, shp:1.25}},
  eciton:  {n:'Wanderameise',         latin:'Eciton burchellii',        col:'#7a4b2a', shape:'slim', sz:1.05, home:'jungle',  d:'+30 % Schaden, schnellere Brut und Beine. Kleinere Vorratskammern.', mod:{dmg:1.3, hatch:.8, spd:1.08, store:.6}},
  myrmeco: {n:'Honigtopfameise',      latin:'Myrmecocystus mexicanus',  col:'#d6a24a', shape:'std',  sz:1,    home:'desert',  d:'Doppelte Vorräte, halber Winterverbrauch, Blattläuse ×2. Schwächer im Kampf.', mod:{store:2, winter:.5, aphid:2, dmg:.85}},
  solen:   {n:'Feuerameise',          latin:'Solenopsis invicta',       col:'#d2361a', shape:'std',  sz:.85,  home:'meadow',  d:'Arbeiterinnen stechen kräftig und kosten nur 8 Futter. Weniger Lebenspunkte.', mod:{wdmg:2.5, wcost:8, hp:.85, dmg:1.1}},
  lasius:  {n:'Schwarze Wegameise',   latin:'Lasius niger',             col:'#1d1916', shape:'std',  sz:.9,   home:'meadow',  d:'Vermehrt sich rasant (+15 % Brut), aber zierlich gebaut.', mod:{hatch:.85, hp:.9, cap:1.15}},
  flavus:  {n:'Gelbe Wiesenameise',   latin:'Lasius flavus',            col:'#e0b43a', shape:'std',  sz:.85,  home:'meadow',  d:'Meisterin der Blattlauszucht (×2,5). Meidet den Kampf.', mod:{aphid:2.5, dmg:.8, winter:.8}},
  campo:   {n:'Rossameise',           latin:'Camponotus ligniperda',    col:'#141110', shape:'big',  sz:1.3,  home:'forest',  d:'Große, zähe Holzameise: +35 % Leben, trägt mehr. Teure Arbeiterinnen.', mod:{hp:1.35, carry:1, spd:.92, wcost:13}},
  oeco:    {n:'Weberameise',          latin:'Oecophylla smaragdina',    col:'#e2862a', shape:'slim', sz:1.05, home:'jungle',  d:'Flink und angriffslustig: +12 % Tempo, +10 % Schaden.', mod:{spd:1.12, dmg:1.1, hp:.95}},
  cata:    {n:'Silberameise',         latin:'Cataglyphis bombycina',    col:'#cfd4da', shape:'slim', sz:1,    home:'desert',  d:'Schnellste Ameise der Wüste (+30 % Tempo), aber zerbrechlich.', mod:{spd:1.3, hp:.8, carry:1}},
  myrmecia:{n:'Bulldoggenameise',     latin:'Myrmecia gulosa',          col:'#b5381c', shape:'big',  sz:1.35, home:'desert',  d:'Riesige Kiefer: +60 % Schaden. Langsame Brut.', mod:{dmg:1.6, hp:1.2, hatch:1.3, cap:.85}},
  parapo:  {n:'Patronenameise',       latin:'Paraponera clavata',       col:'#2a1912', shape:'big',  sz:1.45, home:'jungle',  d:'Der schmerzhafteste Stich der Welt: Arbeiterinnen und Soldatinnen beißen hart. Sehr teuer.', mod:{dmg:1.7, wdmg:2, hatch:1.45, wcost:14, cap:.8}},
  odonto:  {n:'Schnappkieferameise',  latin:'Odontomachus bauri',       col:'#8a5a30', shape:'big',  sz:1.1,  home:'jungle',  d:'Blitzschnelle Kiefer: +35 % Schaden, flinke Beine.', mod:{dmg:1.35, spd:1.05, hp:.9}},
  rhyti:   {n:'Grüne Metallameise',   latin:'Rhytidoponera metallica',  col:'#2f9a62', shape:'std',  sz:.95,  home:'swamp',   d:'Schillernder Panzer (+15 % Leben), Duftspuren halten 40 % länger.', mod:{hp:1.15, scent:1.4}},
  pogono:  {n:'Ernteameise',          latin:'Pogonomyrmex barbatus',    col:'#a3401c', shape:'std',  sz:1.05, home:'desert',  d:'Sammelt Samen für schlechte Zeiten: +60 % Lager, weniger Winterhunger.', mod:{store:1.6, winter:.7}},
  lino:    {n:'Argentinische Ameise', latin:'Linepithema humile',       col:'#5e4a38', shape:'slim', sz:.8,   home:'meadow',  d:'Superkolonie: viel mehr Platz (+30 %) und schnelle Brut, aber winzig.', mod:{hatch:.75, hp:.75, cap:1.3}},
  tapino:  {n:'Geisterameise',        latin:'Tapinoma melanocephalum',  col:'#e8dcc0', shape:'slim', sz:.75,  home:'cave',    d:'Fast durchsichtig und flink. Spinnen finden sie schwer (−40 % Biss).', mod:{spd:1.15, hp:.8, spdr:.6, cap:1.2}},
  cephal:  {n:'Schildkrötenameise',   latin:'Cephalotes atratus',       col:'#1f2e22', shape:'big',  sz:1.15, home:'swamp',   d:'Lebende Panzer: +50 % Leben, Bau hält mehr aus. Gemächlich.', mod:{hp:1.5, shp:1.3, spd:.85, qhp:1.3}},
  dorylus: {n:'Treiberameise',        latin:'Dorylus wilverthi',        col:'#94401a', shape:'big',  sz:1.05, home:'volcano', d:'Wanderhorden: starke Kiefer, schnelle Brut, kaum Vorräte.', mod:{dmg:1.25, hatch:.85, store:.6, spd:1.05}},
  polyrh:  {n:'Goldene Dornameise',   latin:'Polyrhachis ammon',        col:'#d4a62a', shape:'std',  sz:1,    home:'cave',    d:'Goldene Dornen schützen: Spinnen beißen 40 % schwächer, +10 % Leben.', mod:{spdr:.6, hp:1.1, scent:1.2}},
};
// 7 Königinnen: wirken zusätzlich zur Art
const QUEENS = {
  fertile: {n:'Mutterkönigin',  c:'#ff8fb8', d:'Legt schneller (+20 % Brut) und hält ein größeres Volk (+15 %).', mod:{hatch:.8, cap:1.15}},
  warrior: {n:'Kriegerkönigin', c:'#ff4a3a', d:'Ihre Töchter kämpfen härter: +20 % Schaden, Soldatinnen +25 % Leben.', mod:{dmg:1.2, shp:1.25}},
  gather:  {n:'Sammlerkönigin', c:'#ffd23a', d:'Jede Arbeiterin trägt 1 Futter mehr, +6 % Tempo.', mod:{carry:1, spd:1.06}},
  armor:   {n:'Panzerkönigin',  c:'#9aa6b4', d:'Der Bau hält 60 % mehr aus, alle Ameisen +10 % Leben.', mod:{qhp:1.6, hp:1.1}},
  scent:   {n:'Duftkönigin',    c:'#b36bff', d:'Duftspuren halten 70 % länger, Blattläuse geben +50 %.', mod:{scent:1.7, aphid:1.5}},
  frost:   {n:'Frostkönigin',   c:'#6fd8ff', d:'Kaum Winterhunger (−55 %), Lager +40 %.', mod:{winter:.45, store:1.4}},
  shadow:  {n:'Schattenkönigin',c:'#3ad7a0', d:'Spinnen beißen nur halb so stark, Ameisen +4 % Tempo.', mod:{spdr:.5, spd:1.04}},
};
const Q_KEYS = Object.keys(QUEENS);
// 7 Biome (Welten): Boden, Bewuchs, Steine, Farbstimmung, Dunkelheit, Besonderheiten
const BIOMES = {
  forest: {n:'Mischwald',   d:'Moos, Farne und Laub. Vier Jahreszeiten im Wechsel.', tex:null, grade:'saturate(1.3) contrast(1.08)', wash:null, dark:0, amb:[6,10,28],
    rocks:['rock0','rock1','rock2','rock3','rock4','rock5','rock6','rock7','rock8'], stump:true, decor:null},
  meadow: {n:'Blumenwiese', d:'Bunt und hell: Blüten überall, viele Blattläuse.', tex:'ground_meadow', grade:'saturate(1.6) hue-rotate(22deg) brightness(1.04) contrast(1.06)', wash:'rgba(110,210,70,.12)', dark:0, amb:[10,14,40],
    rocks:['rock6','rock7','rock8'], decor:[['urs',3,44,60,3],['peri',4,40,54,3],['gaz',1,48,60,1.5],['emp',2,42,56,1.5],['heli',1,54,70,1],['net',2,38,50,1.5],['clov',1,34,44,2],['dand',4,46,64,2.5],['grass',2,34,46,3]]},
  desert: {n:'Wüste',       d:'Gleißender Sand, Sukkulenten und Steinplatten. Wenig Futter, schnelle Beine.', tex:'ground_desert', grade:'saturate(1.45) sepia(.12) contrast(1.12) brightness(1.03)', wash:'rgba(255,150,40,.10)', dark:0, amb:[30,12,40],
    rocks:['dst0','dst1','dst2','dst3','dst4'], decor:[['succ',4,40,58,3],['ice',3,36,48,2],['leip',2,46,62,1.5],['qbr',1,40,56,1.5],['qlf',1,34,44,1],['shell',1,24,30,.6]]},
  jungle: {n:'Dschungel',   d:'Dichtes Blätterdach, sattes Grün, Sonnenflecken im Schatten.', tex:'ground_jungle', grade:'saturate(1.7) hue-rotate(18deg) contrast(1.15) brightness(.85)', wash:'rgba(20,120,60,.14)', dark:.28, amb:[2,24,14], dapple:true,
    rocks:['mrock0','mrock1','mrock2','mrock3'], decor:[['cal',4,56,76,3],['ant',4,60,84,3],['weed',4,44,60,3],['fern',4,64,86,2],['root',3,54,74,1.5]]},
  swamp:  {n:'Sumpf',       d:'Moderige Tümpel, Wurzeln und Nebel. Düster und feucht.', tex:'ground_swamp', grade:'saturate(1.35) hue-rotate(28deg) brightness(.8) contrast(1.12)', wash:'rgba(40,110,90,.16)', dark:.34, amb:[4,22,22], pools:true,
    rocks:['mrock0','mrock1','mrock2','mrock3'], decor:[['proot',2,70,96,2],['root',3,54,74,2],['net',2,38,50,2],['weed',4,44,58,1.5],['fern',4,58,76,2],['grass',2,36,48,3]]},
  volcano:{n:'Vulkanland',  d:'Schwarze Asche und glühende Lavaspalten. Hitze und Funkenregen.', tex:'ground_volcano', grade:'saturate(.7) brightness(.55) contrast(1.35)', wash:'rgba(120,30,10,.18)', dark:.42, amb:[22,4,2], lava:true, embers:true,
    rocks:['moon0','moon1','moon2'], rockFx:'brightness(.45) contrast(1.2) sepia(.3)', decor:[['twig',3,52,80,2],['qbr',1,40,56,2],['bark',4,26,38,1]]},
  cave:   {n:'Pilzhöhle',   d:'Ewige Nacht. Leuchtpilze und Kristalle spenden buntes Licht.', tex:'ground_cave', grade:'saturate(.9) brightness(.55) hue-rotate(195deg) contrast(1.2)', wash:'rgba(60,30,120,.2)', dark:.66, amb:[8,4,22], spores:true,
    rocks:['moon0','moon1','moon2'], rockFx:'brightness(.5) hue-rotate(200deg) saturate(.6)', decor:[['shr',4,24,36,4],['cry',3,24,34,2.5],['root',3,50,70,1.5]]},
};
const BIOME_KEYS = Object.keys(BIOMES);
const LEVEL_BIOMES = ['forest','meadow','forest','desert','jungle','swamp','meadow','volcano','cave'];
const SP_KEYS = Object.keys(SPECIES);
// start = Nester zu Beginn, max = gleichzeitig, goal = zu zerstörende Nester
const DIFF = {easy:{start:2,max:3,goal:3}, normal:{start:3,max:4,goal:5}, hard:{start:4,max:6,goal:8}};
const SIZES = {small:{w:1800,h:1200}, medium:{w:2400,h:1600}, large:{w:3200,h:2200}};
const COLS = [{adj:'Gelbe',c:'#efa63c'},{adj:'Rote',c:'#e0573f'},{adj:'Violette',c:'#a58bea'},{adj:'Türkise',c:'#58c4b4'}];
const UPS = [
  {k:'jaw',   n:'Kräftige Kiefer', d:'+35 % Bissschaden für alle Kasten.', base:60},
  {k:'armor', n:'Chitinpanzer',    d:'+30 % Lebenspunkte, auch für lebende Ameisen.', base:60},
  {k:'legs',  n:'Lange Beine',     d:'+12 % Laufgeschwindigkeit.', base:50},
  {k:'crop',  n:'Sozialmagen',     d:'Arbeiterinnen tragen +1 Futter pro Gang.', base:45},
  {k:'scent', n:'Duftdrüse',       d:'Deine Duftspuren halten 50 % länger.', base:40},
  {k:'brood', n:'Ammenpflege',     d:'Brut schlüpft 15 % schneller, +20 Plätze im Volk.', base:70},
];
const FOOD = {
  sugar:  {n:'Zucker',    amt:130, c:'#f4efe4', c2:'#c9c0ae'},
  crumb:  {n:'Brotkrume', amt:70,  c:'#d8a86a', c2:'#a87a42'},
  berry:  {n:'Beere',     amt:160, c:'#c2304a', c2:'#7d1a2c'},
  leaf:   {n:'Blattstück',amt:100, c:'#7fae4a', c2:'#4d7429'},
  aphid:  {n:'Blattläuse',amt:90,  c:'#b6d86a', c2:'#5f8a2e', regen:0.7},
  cake:   {n:'Kuchen',    amt:260, c:'#8a5a3a', c2:'#c2304a'},
  carcass:{n:'Kadaver',   amt:200, c:'#6b5a4c', c2:'#3e3229'},
  fruit:  {n:'Fallobst',  amt:340, c:'#d8463a', c2:'#7a1e16'},
};
const SEASONS = [
  {i:0, n:'Frühling', hatch:1.25, spd:1,   food:1,   rain:1},
  {i:1, n:'Sommer',   hatch:1,    spd:1.1, food:1.3, rain:.6},
  {i:2, n:'Herbst',   hatch:.9,   spd:1,   food:1.5, rain:1.6},
  {i:3, n:'Winter',   hatch:.5,   spd:.55, food:0,   rain:0, winter:true},
];
const NEUTRAL = {i:1, n:'Sommer', hatch:1, spd:1, food:1, rain:1};
const CHAMBERS = {
  queen:  {n:'Königinnen-Brutkammer', d:'Hier legt die Königin ihre Eier. Fällt der Bau, ist das Spiel verloren.'},
  brood:  {n:'Brutkammer',   d:'+30 Plätze im Volk, Brut schlüpft 15 % schneller.', cost:40, work:25},
  store:  {n:'Futterkammer',d:'+250 Lagerplatz für Futter. Wichtig vor dem Winter.', cost:30, work:20},
  fungus: {n:'Pilzgarten',   d:'Erzeugt stetig Futter (+0,35 pro Sekunde), auch im Winter.', cost:60, work:35},
  honey:  {n:'Honigkammer',  d:'+120 Lagerplatz, Winterverbrauch −10 %.', cost:45, work:25},
  guard:  {n:'Wachkammer',   d:'+400 Lebenspunkte für den Bau, Soldatinnen schlüpfen 25 % schneller.', cost:50, work:30},
};
const BUILDABLE = ['brood','store','fungus','guard','honey'];
// nest cross-section: x in [-1,1], depth y in [0,1], p = parent chamber (tunnel connection)
const SLOTS = [
  {x:0,    y:.2,  p:-1}, {x:-.45, y:.3,  p:0}, {x:.45, y:.3,  p:0},
  {x:-.18, y:.52, p:0},  {x:.2,   y:.54, p:0}, {x:-.72,y:.56, p:1},
  {x:.74,  y:.58, p:2},  {x:-.42, y:.78, p:3}, {x:.04, y:.82, p:4},
  {x:.46,  y:.8,  p:4},  {x:-.8,  y:.88, p:5}, {x:.84, y:.92, p:6},
];
const LEVELS = [
  {n:'Erste Krümel', size:'small', nests:[], seasons:false, spiders:false, par:300,
   story:'Ein junges Volk erwacht. Lerne, wie Duftspuren deine Arbeiterinnen zum Futter führen.',
   tip:'Wähle das Werkzeug „Spur" und ziehe eine Linie vom Bau zum Zucker.', goals:[{k:'gather',v:200}]},
  {n:'Unter Tage', size:'small', nests:[], seasons:false, spiders:false, par:480,
   story:'Dein Bau braucht Platz. Grabe Kammern, damit das Volk wachsen kann.',
   tip:'Öffne mit „Bau" den Querschnitt und tippe auf eine freie Stelle.', goals:[{k:'chambers',v:5},{k:'pop',v:90}]},
  {n:'Die Wolfsspinne', size:'small', nests:[], seasons:false, firstSpider:25, par:300,
   story:'Ein Jäger streift durch das Revier. Züchte Soldatinnen und erlege ihn.',
   tip:'Setze die Kampffahne neben die Spinne, sobald du sechs Soldatinnen hast.', goals:[{k:'spider',v:1}]},
  {n:'Nachbarn im Laub', size:'small', nests:['firebug','earwig'], seasons:false, par:720,
   story:'Im Laub nebenan wohnen Feuerwanzen und Ohrwürmer. Zerstöre beide Nester, um Platz zu schaffen.',
   tip:'Feuerwanzen sind friedlich. Ohrwürmer kneifen am Nest viel härter, also greife geschlossen an.', goals:[{k:'conquer'}]},
  {n:'Der erste Winter', size:'medium', nests:['roach'], seasons:true, par:485,
   story:'Sammle im Sommer und Herbst genug Vorräte, um den Winter zu überstehen.',
   tip:'Im Winter verbraucht jede Ameise Futter. Grabe Vorratskammern und Pilzgärten.', goals:[{k:'survive',v:SEASON_LEN*4+5}]},
  {n:'Regenzeit', size:'medium', nests:['termite','roach'], seasons:false, rainEvery:55, par:900,
   story:'Ständiger Regen wäscht jede Spur weg, und Schaben stehlen dir das Futter.',
   tip:'Schaben fliehen vor Soldatinnen. Ihr gestohlenes Futter liegt im Nest.', goals:[{k:'conquer'}]},
  {n:'Wespenzeit', size:'medium', nests:['wasp','wasp'], seasons:true, par:900,
   story:'Zwei Wespennester hängen über dem Revier. Sie fliegen über jedes Hindernis und überfallen deinen Bau.',
   tip:'Eine Wachkammer stärkt deinen Bau. Im Winter sterben die meisten Wespen, dann ist ihr Nest schwach.', goals:[{k:'conquer'}]},
  {n:'Zwei Fronten', size:'medium', nests:['termite','stag'], seasons:true, par:1200,
   story:'Auf der einen Seite ein Termitenheer, auf der anderen Hirschkäfer mit dicken Panzern.',
   tip:'Kiefer-Forschung knackt Panzer. Gegen Termiten zählt die Menge deiner Soldatinnen.', goals:[{k:'conquer'}]},
  {n:'Herrschaft über den Waldboden', size:'large', nests:['termite','wasp','earwig','stag'], seasons:true, par:1800,
   story:'Die erste große Schlacht: vier Nester, ein riesiges Revier, harte Winter.',
   tip:'Baue früh Pilzgärten, damit der Winter dich nicht ausbremst.', goals:[{k:'conquer'}]},
  // --- Akt 2: die Welten jenseits des Waldes ---
  {n:'Trichter im Gras', biome:'meadow', size:'small', nests:[], seasons:false, firstSpider:400, par:540,
   story:'Auf der Blumenwiese lauern Ameisenlöwen in Sandtrichtern. Wer hineinrutscht, kommt selten zurück.',
   tip:'Führe deine Spuren um die Trichter herum und schicke Soldatinnen mit der Fahne hinein.', goals:[{k:'bugs',v:2},{k:'gather',v:600}]},
  {n:'Hitze und Sand', biome:'desert', size:'medium', nests:['locust','ironclad'], seasons:false, par:900,
   story:'In der Wüste ist Futter selten. Heuschrecken fressen jede Stelle kahl, und Panzerkäfer sind fast unverwundbar.',
   tip:'Zerstöre zuerst das Heuschreckennest, sonst bleibt dir kein Futter.', goals:[{k:'stock',v:350},{k:'conquer'}]},
  {n:'Die Ernte', biome:'desert', size:'medium', nests:['locust','termite'], seasons:true, par:780,
   story:'Heuschrecken ziehen von Futter zu Futter. Sammle mehr, als sie fressen.',
   tip:'Forsche „Sozialmagen“, damit jede Arbeiterin mehr trägt.', goals:[{k:'gather',v:1500},{k:'level',v:8}]},
  {n:'Stille Jäger', biome:'jungle', size:'medium', nests:['mantis','termite'], seasons:false, par:1100,
   story:'Unter dem Blätterdach lauern Gottesanbeterinnen, fast unsichtbar.',
   tip:'Schicke Soldatinnen in Gruppen. Eine einzelne Ameise hat gegen die Fangarme keine Chance.', goals:[{k:'conquer'}]},
  {n:'Der Laufkäfer', biome:'jungle', size:'medium', nests:[], seasons:false, firstSpider:60, par:720,
   story:'Gepanzerte Laufkäfer plündern jede Futterstelle. Ein Käfer ernährt ein ganzes Volk.',
   tip:'Ein Käfer braucht viele Soldatinnen auf einmal. Sammle sie mit der Fahne und greife geschlossen an.', goals:[{k:'bugs',v:2},{k:'pop',v:120}]},
  {n:'Nebelmoor', biome:'swamp', size:'medium', nests:['roach','earwig','bombard'], seasons:false, rainEvery:60, par:1000,
   story:'Im Sumpf regnet es ständig. Die Spuren verschwinden, kaum dass sie gelegt sind.',
   tip:'Viele Späherinnen halten die Wege frisch. Bombardierkäfer treffen mehrere Ameisen auf einmal.', goals:[{k:'kills',v:40},{k:'conquer'}]},
  {n:'Winter im Moor', biome:'swamp', size:'medium', nests:['earwig','roach'], seasons:true, par:600,
   story:'Kalte Nebel ziehen auf. Nur ein gut erforschtes Volk übersteht das Jahr.',
   tip:'Jede Forschungsstufe zählt. Pilzgärten liefern auch im Winter Futter.', goals:[{k:'survive',v:SEASON_LEN*4+5},{k:'research',v:8}]},
  {n:'Glut', biome:'volcano', size:'medium', nests:['bombard','bombard'], seasons:false, par:1000,
   story:'Zwischen Lavaspalten brüten Bombardierkäfer. Ihre Wolken sind so heiß wie der Boden.',
   tip:'Viele Soldatinnen auf einmal, denn die Wolke braucht Zeit zum Nachladen.', goals:[{k:'conquer'}]},
  {n:'Feuerprobe', biome:'volcano', size:'large', nests:['ironclad','termite','bombard'], seasons:true, par:1500,
   story:'Panzerkäfer, Termiten und Bombardierkäfer: dicke Schale, große Zahl, heiße Waffen.',
   tip:'Erst Kiefer erforschen, dann zuschlagen. Chitin aus Panzern hilft dir dabei.', goals:[{k:'conquer'}]},
  {n:'Ewige Nacht', biome:'cave', size:'medium', nests:['roach','earwig','termite'], seasons:false, par:1200,
   story:'In der Pilzhöhle ist es immer dunkel. Nur Leuchtpilze und Kristalle spenden Licht.',
   tip:'Der Nebel des Krieges ist hier dicht. Späherinnen sind deine Augen.', goals:[{k:'conquer'}]},
  {n:'Das Heer der Tiefe', biome:'cave', size:'large', nests:['termite','termite','termite'], seasons:false, par:1300,
   story:'Aus den Tiefen der Höhle kommt das größte Termitenheer, das je gesehen wurde.',
   tip:'Verteidige zuerst, dann nimm dir einen Hügel nach dem anderen vor.', goals:[{k:'kills',v:100},{k:'conquer'}]},
  {n:'Das Reich', biome:'forest', size:'large', nests:['wasp','termite','mantis','stag','earwig'], seasons:true, par:2100,
   story:'Das große Finale: fünf Nester, ein riesiges Revier, Spinnen, Käfer und Winter. Wer hier siegt, herrscht über alles.',
   tip:'Nutze alles, was du gelernt hast: Kammern, Forschung, Späherinnen, Fahne und Geduld.', goals:[{k:'level',v:12},{k:'conquer'}]},
];
const upCost = (u,l) => Math.round(u.base*Math.pow(1.8,l));
const fmtT = t => { t = Math.floor(t); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
