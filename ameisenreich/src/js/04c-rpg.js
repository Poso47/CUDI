// ---------- Fortschritt: Volk-Stufen, Talentbaum, aktive Fähigkeiten, Kammer-Ausbau ----------
// Alle Werte hier zentral; Wirkung läuft über M(c,k) (c.tm = Talent- und Kammer-Mods) und c.buff (aktive Fähigkeiten).
const LV_MAX = 30;
const xpNeed = l => Math.round(40*Math.pow(l,1.35)*TUNE.xpCurve);
const XP = {food:.6, born:4, kill:8, beast:80, chamber:60, upgrade:40};

// Talente: tree = Zweig, tier 1–4 (braucht 0/2/5/8 Punkte im Zweig), max = Ränge, mod = Wirkung je Rang
const TREES = {
  war:  {n:'Krieg',         c:'#e0573f', d:'Kampfkraft, Panzer und Verteidigung'},
  gath: {n:'Sammeln',       c:'#efa63c', d:'Tempo, Traglast und Vorräte'},
  brood:{n:'Brut & Bau',    c:'#8fd16a', d:'Wachstum, Pilze und Überleben'},
};
const TIER_REQ = [0,0,2,5,8];
const TALENTS = [
  {id:'jaw',    tree:'war',  tier:1, max:3, n:'Scharfe Kiefer',   d:r => '+'+8*r+' % Schaden aller Ameisen', mod:{dmg:.08}},
  {id:'chitin', tree:'war',  tier:1, max:3, n:'Chitinpanzer',     d:r => '+'+10*r+' % Lebenspunkte', mod:{hp:.10}},
  {id:'fort',   tree:'war',  tier:2, max:3, n:'Wehrhafter Bau',   d:r => '+'+12*r+' % Lebenspunkte des Baus', mod:{qhp:.12}},
  {id:'a_war',  tree:'war',  tier:2, max:1, n:'Kriegsruf',        act:'war',  d:() => 'Aktiv: 20 s lang +60 % Schaden für alle. Abklingzeit 90 s.'},
  {id:'hunter', tree:'war',  tier:3, max:3, n:'Bestienjägerin',   d:r => '−'+15*r+' % Schaden durch Spinnen, Käfer und Ameisenlöwen', mod:{spdr:-.15}},
  {id:'a_wall', tree:'war',  tier:4, max:1, n:'Erdwall',          act:'wall', d:() => 'Aktiv: Der Bau ist 12 s unverwundbar und heilt 25 %. Abklingzeit 150 s.'},
  {id:'legs',   tree:'gath', tier:1, max:3, n:'Flinke Beine',     d:r => '+'+6*r+' % Lauftempo', mod:{spd:.06}},
  {id:'crop',   tree:'gath', tier:1, max:2, n:'Großer Kropf',     d:r => '+'+r+' Futter Traglast je Ameise', add:{carry:1}},
  {id:'scent',  tree:'gath', tier:2, max:3, n:'Spurenleger',      d:r => '+'+15*r+' % Haltbarkeit der Duftspuren', mod:{scent:.15}},
  {id:'a_rush', tree:'gath', tier:2, max:1, n:'Duftsturm',        act:'rush', d:() => 'Aktiv: 15 s lang +50 % Tempo für alle. Abklingzeit 90 s.'},
  {id:'hoard',  tree:'gath', tier:3, max:3, n:'Vorratshüterin',   d:r => '+'+15*r+' % Lagerplatz', mod:{store:.15}},
  {id:'a_feast',tree:'gath', tier:4, max:1, n:'Erntefest',        act:'feast',d:() => 'Aktiv: Sofort Futter in Höhe von 30 % des Lagers. Abklingzeit 180 s.'},
  {id:'fert',   tree:'brood',tier:1, max:3, n:'Fruchtbarkeit',    d:r => '−'+8*r+' % Brutzeit', mod:{hatch:-.08}},
  {id:'nest',   tree:'brood',tier:1, max:3, n:'Großes Nest',      d:r => '+'+10*r+' % Platz im Volk', mod:{cap:.10}},
  {id:'fungi',  tree:'brood',tier:2, max:3, n:'Pilzzucht',        d:r => '+'+25*r+' % Pilzertrag', mod:{fungus:.25}},
  {id:'a_brood',tree:'brood',tier:2, max:1, n:'Brutschub',        act:'brood',d:() => 'Aktiv: Bis zu 5 Ameisen aus der Warteschlange schlüpfen sofort. Abklingzeit 120 s.'},
  {id:'winter', tree:'brood',tier:3, max:3, n:'Winterfett',       d:r => '−'+15*r+' % Futterverbrauch im Winter', mod:{winter:-.15}},
  {id:'a_heal', tree:'brood',tier:4, max:1, n:'Heilpheromon',     act:'heal', d:() => 'Aktiv: Alle Ameisen voll geheilt, der Bau +20 %. Abklingzeit 120 s.'},
];
const ACTS = {
  war:  {s:'Krieg', n:'Kriegsruf',    k:'4', cd:90,  dur:20, c:'#e0573f'},
  rush: {s:'Sturm', n:'Duftsturm',    k:'5', cd:90,  dur:15, c:'#efa63c'},
  brood:{s:'Brut', n:'Brutschub',    k:'6', cd:120, dur:0,  c:'#8fd16a'},
  wall: {s:'Wall', n:'Erdwall',      k:'7', cd:150, dur:12, c:'#b08a5a'},
  feast:{s:'Ernte', n:'Erntefest',    k:'8', cd:180, dur:0,  c:'#f2d36b'},
  heal: {s:'Heilen', n:'Heilpheromon', k:'9', cd:120, dur:0,  c:'#7fd4c8'},
};
// Kammer-Ausbau: Stufe 1–5, besondere Boni ab Stufe 3 und 5
const CH_MAX = 5;
const PERKS = {
  queen: ['Königliches Gelee: neue Ameisen +10 % Lebenspunkte', 'Königliches Gelee: +20 %'],
  brood: ['Zwillinge: 10 % Chance auf eine zweite Arbeiterin', 'Zwillinge: 20 % Chance'],
  store: ['Vorratspflege: −20 % Winterverbrauch', 'Vorratspflege: −40 %'],
  fungus:['Sporenregen: Pilzgärten heilen Ameisen im Bau', 'Sporenregen: doppelt so stark'],
  guard: ['Gegenwehr: Der Bau beißt Angreifer', 'Gegenwehr: doppelt so stark'],
};
const chLvl = ch => ch.lvl || 1;
const chMaxLvl = (c,type) => { let m = 0; for (const ch of c.chambers) if (ch && ch.done && ch.type === type) m = Math.max(m, chLvl(ch)); return m; };
const perkLv = (c,type) => { const l = chMaxLvl(c,type); return l >= 5 ? 2 : l >= 3 ? 1 : 0; };
const upgCost = (c,ch) => Math.round((CHAMBERS[ch.type].cost || 70)*chLvl(ch)*1.6);
const upgWork = ch => Math.round((CHAMBERS[ch.type].work || 30)*.7*chLvl(ch));

function rpgInit(c){
  c.xp = 0; c.lv = 1; c.tp = 0; c.tal = {}; c.cd = {}; c.buff = {};
  refreshMods(c);
}
function talRank(c,id){ return (c.tal && c.tal[id]) || 0; }
function treePts(c,tree){ let n = 0; for (const t of TALENTS) if (t.tree === tree) n += talRank(c,t.id); return n; }
function canLearn(c,t){ return c.tp > 0 && talRank(c,t.id) < t.max && treePts(c,t.tree) >= TIER_REQ[t.tier]; }
function learn(c,id){
  const t = TALENTS.find(t => t.id === id);
  if (!t || !canLearn(c,t)) return false;
  c.tp--; c.tal[id] = talRank(c,id)+1; refreshMods(c);
  if (t.mod && t.mod.qhp){ const r = c.hp/c.maxHp; c.maxHp = nestMax(c); c.hp = c.maxHp*r; }
  if (t.mod && t.mod.hp) for (const a of c.ants){ const m = antMaxHp(c,a.type); a.hp *= m/a.maxHp; a.maxHp = m; }
  return true;
}
// Talent- und Kammer-Wirkungen zu Faktoren zusammenrechnen (M() multipliziert sie ein)
function refreshMods(c){
  const tm = {}, ta = {};
  for (const t of TALENTS){
    const r = talRank(c,t.id); if (!r) continue;
    if (t.mod) for (const k in t.mod) tm[k] = (tm[k] ?? 1)*(1+t.mod[k]*r);
    if (t.add) for (const k in t.add) ta[k] = (ta[k] || 0)+t.add[k]*r;
  }
  const q = perkLv(c,'queen'); if (q) tm.hp = (tm.hp ?? 1)*(1+.1*q);
  const s = perkLv(c,'store'); if (s) tm.winter = (tm.winter ?? 1)*(1-.2*s);
  c.tm = tm; c.ta = ta;
}
function gainXp(c,amt){
  if (!c || !c.alive || G.demo || c.lv >= LV_MAX) return;
  c.xp += amt*TUNE.xpGain*(c.ai ? .8 : 1);
  while (c.lv < LV_MAX && c.xp >= xpNeed(c.lv)){
    c.xp -= xpNeed(c.lv); c.lv++; c.tp += (c.lv % 5 === 0) ? 2 : 1;
    if (c.isPlayer) levelUp(c);
    else aiLearn(c);
  }
}
function aiLearn(c){
  for (let k=0;k<4 && c.tp > 0;k++){
    const opts = TALENTS.filter(t => !t.act && canLearn(c,t));
    if (!opts.length) break;
    learn(c, opts[(rnd()*opts.length)|0].id);
  }
}
function actReady(c,a){ return !c.cd[a] || c.cd[a] <= 0; }
function hasAct(c,a){ return TALENTS.some(t => t.act === a && talRank(c,t.id)); }
function useAct(c,a){
  if (!hasAct(c,a) || !actReady(c,a) || !c.alive || G.over) return false;
  const A = ACTS[a];
  c.cd[a] = A.cd; if (A.dur) c.buff[a] = A.dur;
  if (a === 'brood'){ let k = 0; while (c.queue.length && k < 5 && c.ants.length < capOf(c)){ hatchOne(c); k++; } if (c.isPlayer) toast(k ? k+' Ameisen schlüpfen sofort!' : 'Keine Brut in der Warteschlange.', k ? 'good' : ''); if (!k) c.cd[a] = 5; }
  else if (a === 'feast'){ const f = Math.round(storeCap(c)*.3); addFood(c,f); if (c.isPlayer){ toast('Erntefest: +'+f+' Futter','good'); fxText(c.x, c.y-46, '+'+f, '#f2d36b'); } }
  else if (a === 'heal'){ for (const a2 of c.ants) a2.hp = a2.maxHp; c.hp = Math.min(c.maxHp, c.hp+c.maxHp*.2); if (c.isPlayer) toast('Heilpheromon: Das Volk ist geheilt.','good'); }
  else if (a === 'wall'){ c.hp = Math.min(c.maxHp, c.hp+c.maxHp*.25); if (c.isPlayer) toast('Erdwall! Der Bau ist für 12 Sekunden unverwundbar.','good'); }
  else if (c.isPlayer) toast(A.n+' aktiv!','good');
  if (c.isPlayer){ sfx('thud', .35); fxRing && fxRing(c.x, c.y, A.c); }
  return true;
}
function hatchOne(c){
  const type = c.queue.shift(); spawnAnt(c,type); c.st.born++; gainXp(c, XP.born);
  const tw = perkLv(c,'brood');
  if (type === 'worker' && tw && rnd() < .1*tw && c.ants.length < capOf(c)){ spawnAnt(c,'worker'); c.st.born++; if (c.isPlayer && G.t-(G.lastTwin||-99) > 20){ G.lastTwin = G.t; toast('Zwillinge geschlüpft!','good'); } }
}
// pro Simulationsschritt: Abklingzeiten, Buffs, Kammer-Boni
function rpgStep(c,dt){
  for (const k in c.cd) if (c.cd[k] > 0) c.cd[k] -= dt;
  for (const k in c.buff) if (c.buff[k] > 0) c.buff[k] -= dt;
  const sp = perkLv(c,'fungus');
  if (sp && G.steps % 30 === 0) for (const a of c.ants) if (a.hp < a.maxHp && Math.hypot(a.x-c.x,a.y-c.y) < NEST_R+30) a.hp = Math.min(a.maxHp, a.hp+a.maxHp*.04*sp);
  const gw = perkLv(c,'guard');
  if (gw && G.steps % 15 === 0){
    for (const o of G.colonies) if (o !== c) for (const a of o.ants)
      if (!a.dead && Math.abs(a.x-c.x) < NEST_R+16 && Math.abs(a.y-c.y) < NEST_R+16 && Math.hypot(a.x-c.x,a.y-c.y) < NEST_R+16){ hit({c, type:'nest'}, a, 9*gw); }
  }
  if (c.ai && !G.demo && G.steps % 90 === 0){   // KI nutzt ihre Fähigkeiten (sie lernt keine aktiven, also selten relevant)
    for (const a in ACTS) if (hasAct(c,a) && actReady(c,a) && ((a === 'wall' && c.hp < c.maxHp*.4) || (a === 'heal' && c.hp < c.maxHp*.5))) useAct(c,a);
  }
}
function upgradeChamber(c,i){
  const ch = c.chambers[i];
  if (!ch || !ch.done || chLvl(ch) >= CH_MAX || c.digSlot >= 0) return false;
  const cost = upgCost(c,ch); if (c.food < cost) return false;
  c.food -= cost; ch.upg = true; ch.prog = 0; c.digSlot = i; return true;
}
