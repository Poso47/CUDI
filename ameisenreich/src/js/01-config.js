'use strict';
// ---------- constants ----------
// Balance-Regler: im Debug-Fenster (F2) live änderbar. Neue Werte hier eintragen.
const TUNE_DEF = {
  antSpeed: 1, hatch: 1, foodRate: 1, winterCost: 1, nestDmg: 1,
  spiderHp: 320, spiderBite: 30, aiAggro: 1, aiGrace: 1, eventRate: 1,
};
const TUNE_INFO = {
  antSpeed:[.5,2,.05,'Lauftempo aller Ameisen'], hatch:[.3,3,.05,'Brutdauer (×)'], foodRate:[.3,3,.05,'Neues Futter (×)'],
  winterCost:[0,3,.05,'Winterverbrauch (×)'], nestDmg:[.2,3,.05,'Schaden am Bau (×)'], spiderHp:[80,900,10,'Spinne Leben'],
  spiderBite:[5,80,1,'Spinne Biss'], aiAggro:[.3,3,.05,'Gegner-Angriffslust (×)'], aiGrace:[.2,3,.05,'Schonzeit Gegner (×)'],
  eventRate:[0,3,.05,'Ereignisse (×, 0 = aus)'],
};
const TUNE = Object.assign({}, TUNE_DEF);
try { Object.assign(TUNE, JSON.parse(localStorage.getItem('ameisenreich.tune')||'{}')); } catch(e){}
const STEP = 1/30, CELL = 10, FC = 40, HC = 48, NEST_R = 22, SEASON_LEN = 120;
const TYPES = {
  worker:  {n:'Arbeiterin', cost:10, hp:10, dmg:1, spd:38, carry:2, life:300, time:3},
  soldier: {n:'Soldatin',   cost:28, hp:42, dmg:6, spd:33, carry:0, life:380, time:6},
  scout:   {n:'Späherin',   cost:16, hp:8,  dmg:1, spd:64, carry:0, life:230, time:4},
};
const TYPE_IDX = ['worker','soldier','scout'];
const SPECIES = {
  rufa:    {n:'Waldameise',           latin:'Formica rufa',             d:'Ausgewogen und robust. Ideal für den Einstieg.', mod:{}},
  atta:    {n:'Blattschneiderameise', latin:'Atta cephalotes',          d:'Pilzgärten liefern doppelt, Blätter +50 %. Zähe, aber langsame Soldatinnen.', mod:{fungus:2, leaf:1.5, spd:.9, shp:1.25}},
  eciton:  {n:'Wanderameise',         latin:'Eciton burchellii',        d:'+30 % Schaden, schnellere Brut und Beine. Kleinere Vorratskammern.', mod:{dmg:1.3, hatch:.8, spd:1.08, store:.6}},
  myrmeco: {n:'Honigtopfameise',      latin:'Myrmecocystus mexicanus',  d:'Doppelte Vorräte, halber Winterverbrauch, Blattläuse ×2. Schwächer im Kampf.', mod:{store:2, winter:.5, aphid:2, dmg:.85}},
  solen:   {n:'Feuerameise',          latin:'Solenopsis invicta',       d:'Arbeiterinnen stechen kräftig und kosten nur 8 Futter. Weniger Lebenspunkte.', mod:{wdmg:2.5, wcost:8, hp:.85, dmg:1.1}},
};
const SP_KEYS = Object.keys(SPECIES);
const DIFF = {easy:{rivals:1,lvl:.8}, normal:{rivals:2,lvl:1}, hard:{rivals:3,lvl:1.25}};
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
};
const SEASONS = [
  {i:0, n:'Frühling', hatch:1.25, spd:1,   food:1,   rain:1},
  {i:1, n:'Sommer',   hatch:1,    spd:1.1, food:1.3, rain:.6},
  {i:2, n:'Herbst',   hatch:.9,   spd:1,   food:1.5, rain:1.6},
  {i:3, n:'Winter',   hatch:.5,   spd:.55, food:0,   rain:0, winter:true},
];
const NEUTRAL = {i:1, n:'Sommer', hatch:1, spd:1, food:1, rain:1};
const CHAMBERS = {
  queen:  {n:'Königinnenkammer', d:'Hier legt die Königin ihre Eier. Fällt der Bau, ist das Spiel verloren.'},
  brood:  {n:'Brutkammer',   d:'+30 Plätze im Volk, Brut schlüpft 15 % schneller.', cost:40, work:25},
  store:  {n:'Vorratskammer',d:'+250 Lagerplatz für Futter. Wichtig vor dem Winter.', cost:30, work:20},
  fungus: {n:'Pilzgarten',   d:'Erzeugt stetig Futter (+0,35 pro Sekunde), auch im Winter.', cost:60, work:35},
  guard:  {n:'Wachkammer',   d:'+400 Lebenspunkte für den Bau, Soldatinnen schlüpfen 25 % schneller.', cost:50, work:30},
};
const BUILDABLE = ['brood','store','fungus','guard'];
// nest cross-section: x in [-1,1], depth y in [0,1], p = parent chamber (tunnel connection)
const SLOTS = [
  {x:0,    y:.2,  p:-1}, {x:-.45, y:.3,  p:0}, {x:.45, y:.3,  p:0},
  {x:-.18, y:.52, p:0},  {x:.2,   y:.54, p:0}, {x:-.72,y:.56, p:1},
  {x:.74,  y:.58, p:2},  {x:-.42, y:.78, p:3}, {x:.04, y:.82, p:4},
  {x:.46,  y:.8,  p:4},  {x:-.8,  y:.88, p:5}, {x:.84, y:.92, p:6},
];
const LEVELS = [
  {n:'Erste Krümel', size:'small', rivals:[], seasons:false, spiders:false, par:300,
   story:'Ein junges Volk erwacht. Lerne, wie Duftspuren deine Arbeiterinnen zum Futter führen.',
   tip:'Wähle das Werkzeug „Spur" und ziehe eine Linie vom Bau zum Zucker.', goals:[{k:'gather',v:200}]},
  {n:'Unter Tage', size:'small', rivals:[], seasons:false, spiders:false, par:480,
   story:'Dein Bau braucht Platz. Grabe Kammern, damit das Volk wachsen kann.',
   tip:'Öffne mit „Bau" den Querschnitt und tippe auf eine freie Stelle.', goals:[{k:'chambers',v:5},{k:'pop',v:90}]},
  {n:'Die Wolfsspinne', size:'small', rivals:[], seasons:false, firstSpider:25, par:300,
   story:'Ein Jäger streift durch das Revier. Züchte Soldatinnen und erlege ihn.',
   tip:'Setze die Kampffahne neben die Spinne, sobald du sechs Soldatinnen hast.', goals:[{k:'spider',v:1}]},
  {n:'Nachbarn', size:'small', rivals:[{sp:'rufa',lvl:.8}], seasons:false, par:720,
   story:'Hinter den Steinen lebt ein fremdes Volk. Nur eine Königin kann bleiben.',
   tip:'Erforsche Kiefer und Panzer, bevor du angreifst.', goals:[{k:'conquer'}]},
  {n:'Der erste Winter', size:'medium', rivals:[{sp:'myrmeco',lvl:.8}], seasons:true, par:485,
   story:'Sammle im Sommer und Herbst genug Vorräte, um den Winter zu überstehen.',
   tip:'Im Winter verbraucht jede Ameise Futter. Grabe Vorratskammern und Pilzgärten.', goals:[{k:'survive',v:SEASON_LEN*4+5}]},
  {n:'Regenzeit', size:'medium', rivals:[{sp:'atta',lvl:1}], seasons:false, rainEvery:55, par:900,
   story:'Ständiger Regen wäscht jede Spur weg. Späherinnen sind jetzt Gold wert.',
   tip:'Späherinnen legen nach jedem Fund eine frische Spur zum Bau.', goals:[{k:'conquer'}]},
  {n:'Die Wanderameisen kommen', size:'medium', rivals:[{sp:'eciton',lvl:1.15,aggressive:true}], seasons:true, par:900,
   story:'Ein nomadisches Heer zieht heran. Halte stand und schlag zurück.',
   tip:'Eine Wachkammer stärkt deinen Bau. Halte Soldatinnen zu Hause, bis der erste Angriff abgewehrt ist.', goals:[{k:'conquer'}]},
  {n:'Zwei Fronten', size:'medium', rivals:[{sp:'solen',lvl:1},{sp:'rufa',lvl:1}], seasons:true, par:1200,
   story:'Zwei Völker beanspruchen dein Revier. Spiele sie gegeneinander aus.',
   tip:'Rivalen greifen sich auch gegenseitig an. Schlag zu, wenn einer geschwächt ist.', goals:[{k:'conquer'}]},
  {n:'Herrschaft über den Waldboden', size:'large', rivals:[{sp:'eciton',lvl:1.1},{sp:'solen',lvl:1.1},{sp:'atta',lvl:1.1}], seasons:true, par:1800,
   story:'Das große Finale. Drei mächtige Völker, ein riesiges Revier, harte Winter.',
   tip:'Baue früh Pilzgärten, damit der Winter dich nicht ausbremst.', goals:[{k:'conquer'}]},
];
const upCost = (u,l) => Math.round(u.base*Math.pow(1.8,l));
const fmtT = t => { t = Math.floor(t); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
