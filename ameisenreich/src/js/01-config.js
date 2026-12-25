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
const TEMPO = .65;   // Spielzeit je echter Sekunde: bremst alles gleichmäßig, die Schwierigkeit bleibt gleich
const sek = t => Math.max(5,Math.round(t/TEMPO/5)*5);   // echte Sekunden für Texte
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
  // Verteidigerinnen (wa:1): nur als Karte in Geschichte und Duell, nicht als eigenes Volk. Körper in 04g-wache.js
  tetra:   {n:'Rasenameise',          latin:'Tetramorium caespitum',    col:'#5f3d28', shape:'std',  sz:.85,  home:'meadow',  wa:1, d:'', mod:{}},
  crema:   {n:'Herzgasterameise',     latin:'Crematogaster scutellaris',col:'#d8401f', shape:'std',  sz:.9,   home:'forest',  wa:1, d:'', mod:{}},
  mega:    {n:'Matabele-Ameise',      latin:'Megaponera analis',        col:'#39404c', shape:'slim', sz:1.15, home:'desert',  wa:1, d:'', mod:{}},
  explo:   {n:'Explodierende Ameise', latin:'Colobopsis explodens',     col:'#a24a25', shape:'std',  sz:.95,  home:'jungle',  wa:1, d:'', mod:{}},
  dino:    {n:'Riesenameise',         latin:'Dinoponera gigantea',      col:'#2b2636', shape:'big',  sz:1.5,  home:'jungle',  wa:1, d:'', mod:{}},
};
// 15 Königinnen: d und mod gelten im freien Spiel, in der Geschichte und im Duell zählt RQ (04f). r = Seltenheit
const QUEENS = {
  fertile: {n:'Mutterkönigin',   r:0, c:'#ff8fb8', d:'Legt schneller (+20 % Brut) und hält ein größeres Volk (+15 %).', mod:{hatch:.8, cap:1.15}},
  digger:  {n:'Gräberkönigin',   r:0, c:'#c98a52', d:'Ihr Volk gräbt 25 % schneller.', mod:{dig:1.25}},
  gather:  {n:'Sammlerkönigin',  r:0, c:'#ffd23a', d:'Jede Arbeiterin trägt 1 Futter mehr, +6 % Tempo.', mod:{carry:1, spd:1.06}},
  runner:  {n:'Läuferkönigin',   r:0, c:'#c8d4e4', d:'Alle Ameisen laufen 10 % schneller.', mod:{spd:1.1}},
  fungus:  {n:'Pilzkönigin',     r:0, c:'#e8705a', d:'Pilzgärten bringen 40 % mehr, Lager +15 %.', mod:{fungus:1.4, store:1.15}},
  armor:   {n:'Panzerkönigin',   r:1, c:'#9aa6b4', d:'Der Bau hält 60 % mehr aus, alle Ameisen +10 % Leben.', mod:{qhp:1.6, hp:1.1}},
  warrior: {n:'Kriegerkönigin',  r:1, c:'#ff4a3a', d:'Ihre Töchter kämpfen härter: +20 % Schaden, Soldatinnen +25 % Leben.', mod:{dmg:1.2, shp:1.25}},
  weaver:  {n:'Weberkönigin',    r:1, c:'#8ed04a', d:'Schneiden 30 % mehr aus Blättern, Brut +10 %.', mod:{leaf:1.3, hatch:.9}},
  water:   {n:'Wasserkönigin',   r:1, c:'#3ab8c8', d:'Alle Ameisen +12 % Leben, der Winter kostet 20 % weniger.', mod:{hp:1.12, winter:.8}},
  scent:   {n:'Duftkönigin',     r:2, c:'#b36bff', d:'Duftspuren halten 70 % länger, Blattläuse geben +50 %.', mod:{scent:1.7, aphid:1.5}},
  venom:   {n:'Giftkönigin',     r:2, c:'#b8e02a', d:'Arbeiterinnen beißen 60 % stärker, alle +8 % Schaden.', mod:{wdmg:1.6, dmg:1.08}},
  frost:   {n:'Frostkönigin',    r:2, c:'#6fd8ff', d:'Kaum Winterhunger (−55 %), Lager +40 %.', mod:{winter:.45, store:1.4}},
  shadow:  {n:'Schattenkönigin', r:3, c:'#3ad7a0', d:'Spinnen beißen nur halb so stark, Ameisen +4 % Tempo.', mod:{spdr:.5, spd:1.04}},
  sun:     {n:'Sonnenkönigin',   r:3, c:'#ffb52e', d:'+8 % Tempo, +10 % Brut, Lager +20 %.', mod:{spd:1.08, hatch:.9, store:1.2}},
  stars:   {n:'Sternenkönigin',  r:3, c:'#8a8cff', d:'+12 % Leben, +8 % Schaden, größeres Volk (+10 %).', mod:{hp:1.12, dmg:1.08, cap:1.1}},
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
  herbst: {n:'Herbstwald', d:'Goldenes Laub überall. Der Wind deckt Futterstellen zu.', tex:'ground_autumn', grade:'saturate(1.35) contrast(1.06) brightness(1.02)', wash:'rgba(240,140,40,.10)', dark:.06, amb:[22,12,18], wie:'forest', herbst:true,
    rocks:['mrock0','mrock1','mrock2','rock6','rock7'], decor:[['bark',4,30,44,2],['twig',3,52,80,2.5],['shr',4,28,44,2.5],['fern',4,48,66,1],['root',3,50,70,1.2]]},
  fluss:  {n:'Flussufer',  d:'Saftiges Gras am Wasser. Steigt der Fluss, läuft er ins Nest.', tex:'ground_meadow', grade:'saturate(1.3) hue-rotate(20deg) contrast(1.05)', wash:'rgba(80,190,200,.12)', dark:.04, amb:[6,18,34], wie:'swamp', fluss:true,
    rocks:['rock0','rock1','rock2','rock6','rock8'], decor:[['weed',4,44,60,3],['grass',2,40,56,4],['proot',2,64,84,1.2],['clov',1,34,44,1.5],['shell',1,20,28,1]]},
  frost:  {n:'Frostland',  d:'Schnee und harter Boden. Bei Sturm müssen alle nach Hause.', tex:'ground_summer', grade:'saturate(.2) brightness(2.15) contrast(.8)', wash:'rgba(196,226,255,.34)', dark:.02, amb:[12,20,44], wie:'forest', schnee:true,
    rocks:['rock0','rock1','rock2','rock3','rock4'], rockFx:'saturate(.35) brightness(1.15)', decorFx:'saturate(.35) brightness(1.25) hue-rotate(20deg)', decor:[['twig',3,48,74,2],['bark',4,26,40,1.5],['grass',2,30,42,1.5]]},
  baum:   {n:'Weltenbaum', d:'Riesige Wurzeln, Leuchtpilze und Netze. Hier begann alles.', tex:'ground_jungle', grade:'saturate(1.5) hue-rotate(38deg) contrast(1.12) brightness(.92)', wash:'rgba(120,70,190,.14)', dark:.34, amb:[14,10,30], wie:'jungle', spores:true, wurzeln:true,
    rocks:['mrock0','mrock1','mrock2','mrock3'], decor:[['fern',4,64,86,3],['root',3,64,94,3],['shr',4,24,38,3],['cal',4,56,76,1.5]]},
};
const BIOME_KEYS = Object.keys(BIOMES);   // die letzten vier haben eigene Regeln (04m-gebiete.js)
const LEVEL_BIOMES = ['forest','meadow','forest','desert','jungle','swamp','meadow','volcano','cave'];
const SP_KEYS = Object.keys(SPECIES).filter(k => !SPECIES[k].wa);   // die Zähmbaren kommen erst in 01b dazu, sie sind kein eigenes Volk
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
  sugar:  {n:'Pilze',     amt:130, c:'#c98a3c', c2:'#c9c0ae'},
  crumb:  {n:'Nüsse',     amt:70,  c:'#d8a86a', c2:'#a87a42'},
  berry:  {n:'Beere',     amt:160, c:'#c2304a', c2:'#7d1a2c'},
  leaf:   {n:'Ähren',amt:100, c:'#e8bd4c', c2:'#4d7429'},
  aphid:  {n:'Blattläuse',amt:90,  c:'#b6d86a', c2:'#5f8a2e', regen:0.7},
  cake:   {n:'Apfel',     amt:260, c:'#d5402f', c2:'#c2304a'},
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
// Frühere Kampagne: steckt jetzt in der Geschichte (STORY). Die Regeln bleiben nur, damit alte Spielstände laden.
const LEVELS = [
  {n:'Erste Krümel', size:'small', nests:[], seasons:false, spiders:false, goals:[{k:'gather',v:200}]},
  {n:'Unter Tage', size:'small', nests:[], seasons:false, spiders:false, goals:[{k:'chambers',v:5},{k:'pop',v:90}]},
  {n:'Die Wolfsspinne', size:'small', nests:[], seasons:false, firstSpider:25, goals:[{k:'spider',v:1}]},
  {n:'Nachbarn im Laub', size:'small', nests:['firebug','earwig'], seasons:false, goals:[{k:'conquer'}]},
  {n:'Der erste Winter', size:'medium', nests:['roach'], seasons:true, goals:[{k:'survive',v:SEASON_LEN*4+5}]},
  {n:'Regenzeit', size:'medium', nests:['termite','roach'], seasons:false, rainEvery:55, goals:[{k:'conquer'}]},
  {n:'Wespenzeit', size:'medium', nests:['wasp','wasp'], seasons:true, goals:[{k:'conquer'}]},
  {n:'Zwei Fronten', size:'medium', nests:['termite','stag'], seasons:true, goals:[{k:'conquer'}]},
  {n:'Herrschaft über den Waldboden', size:'large', nests:['termite','wasp','earwig','stag'], seasons:true, goals:[{k:'conquer'}]},
  // --- Akt 2: die Welten jenseits des Waldes ---
  {n:'Trichter im Gras', biome:'meadow', size:'small', nests:[], seasons:false, firstSpider:400, goals:[{k:'bugs',v:2},{k:'gather',v:600}]},
  {n:'Hitze und Sand', biome:'desert', size:'medium', nests:['locust','ironclad'], seasons:false, goals:[{k:'stock',v:350},{k:'conquer'}]},
  {n:'Die Ernte', biome:'desert', size:'medium', nests:['locust','termite'], seasons:true, goals:[{k:'gather',v:1500},{k:'level',v:8}]},
  {n:'Stille Jäger', biome:'jungle', size:'medium', nests:['mantis','termite'], seasons:false, goals:[{k:'conquer'}]},
  {n:'Der Laufkäfer', biome:'jungle', size:'medium', nests:[], seasons:false, firstSpider:60, goals:[{k:'bugs',v:2},{k:'pop',v:120}]},
  {n:'Nebelmoor', biome:'swamp', size:'medium', nests:['roach','earwig','bombard'], seasons:false, rainEvery:60, goals:[{k:'kills',v:40},{k:'conquer'}]},
  {n:'Winter im Moor', biome:'swamp', size:'medium', nests:['earwig','roach'], seasons:true, goals:[{k:'survive',v:SEASON_LEN*4+5},{k:'research',v:8}]},
  {n:'Glut', biome:'volcano', size:'medium', nests:['bombard','bombard'], seasons:false, goals:[{k:'conquer'}]},
  {n:'Feuerprobe', biome:'volcano', size:'large', nests:['ironclad','termite','bombard'], seasons:true, goals:[{k:'conquer'}]},
  {n:'Ewige Nacht', biome:'cave', size:'medium', nests:['roach','earwig','termite'], seasons:false, goals:[{k:'conquer'}]},
  {n:'Das Heer der Tiefe', biome:'cave', size:'large', nests:['termite','termite','termite'], seasons:false, goals:[{k:'kills',v:100},{k:'conquer'}]},
  {n:'Das Reich', biome:'forest', size:'large', nests:['wasp','termite','mantis','stag','earwig'], seasons:true, goals:[{k:'level',v:12},{k:'conquer'}]},
];
const upCost = (u,l) => Math.round(u.base*Math.pow(1.8,l));
const fmtT = t => { t = Math.floor(t/TEMPO); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
