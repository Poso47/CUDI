// ---------- Fortschritt: Volk-Stufen, Talentbaum, aktive Fähigkeiten, Kammer-Ausbau ----------
// Alle Werte hier zentral; Wirkung läuft über M(c,k) (c.tm = Talent- und Kammer-Mods) und c.buff (aktive Fähigkeiten).
const LV_MAX = 30;
const xpNeed = l => Math.round(40*Math.pow(l,1.35)*TUNE.xpCurve);
const XP = {food:.6, born:4, kill:8, beast:80, chamber:60, upgrade:40};

// Kasten-Talente: Jede Volk-Stufe gibt Punkte, die gezielt einer Kaste zugutekommen.
// tree = Kaste, tier 1–4 (braucht 0/2/5/8 Punkte in dieser Kaste), max = Ränge.
// cm = Faktor nur für diese Kaste (je Rang), ca = Zuschlag nur für diese Kaste, mod = Faktor fürs ganze Volk.
const TREES = {
  worker: {n:'Sammlerinnen', c:'#efa63c', d:'Arbeiterinnen: Tempo, Traglast, Ausdauer, Ertrag'},
  soldier:{n:'Kriegerinnen', c:'#e0573f', d:'Soldatinnen: Biss, Panzer, Ausbildung, Jagd'},
  scout:  {n:'Späherinnen',  c:'#7fc6e8', d:'Späherinnen: Tempo, Sicht, Ausdauer, Spuren'},
  queen:  {n:'Königin & Bau',c:'#8fd16a', d:'Brut, Platz, Vorräte, Verteidigung des Baus'},
  nurse:  {n:'Ammen',        c:'#f0a6c8', d:'Brutpflege und Heilung (ab Stufe 4)'},
  digger: {n:'Gräberinnen',  c:'#c49a6c', d:'Graben, Reparieren, Ausbau (ab Stufe 6)'},
  honey:  {n:'Honigtöpfe',   c:'#f5c542', d:'Vorrat, Winter, Nektar (ab Stufe 9)'},
};
const TIER_REQ = [0,0,2,5,8];
const TALENTS = [
  {id:'w_legs',  tree:'worker', tier:1, max:3, n:'Flinke Füße',       d:r => 'Arbeiterinnen +'+8*r+' % Tempo', cm:{worker:{spd:.08}}},
  {id:'w_crop',  tree:'worker', tier:1, max:3, n:'Großer Kropf',      d:r => 'Arbeiterinnen tragen +'+r+' Futter', ca:{worker:{carry:1}}},
  {id:'w_tough', tree:'worker', tier:2, max:3, n:'Zähe Sammlerinnen', d:r => 'Arbeiterinnen +'+20*r+' % Lebenspunkte und Lebensdauer', cm:{worker:{hp:.2, life:.2}}},
  {id:'w_leaf',  tree:'worker', tier:2, max:2, n:'Blattkunde',        d:r => '+'+20*r+' % Ertrag aus Blättern und Blattläusen', mod:{leaf:.2, aphid:.2}},
  {id:'w_bite',  tree:'worker', tier:3, max:3, n:'Wehrhafte Sammlerinnen', d:r => 'Arbeiterinnen +'+40*r+' % Schaden', cm:{worker:{dmg:.4}}},
  {id:'w_scent', tree:'worker', tier:3, max:2, n:'Spurenmeisterin',   d:r => 'Duftspuren halten +'+20*r+' % länger', mod:{scent:.2}},
  {id:'w_breed', tree:'worker', tier:4, max:3, n:'Fleißige Brut',     d:r => 'Arbeiterinnen −'+15*r+' % Brutzeit und −'+10*r+' % Kosten', cm:{worker:{hatch:-.15, cost:-.1}}},
  {id:'s_jaw',   tree:'soldier',tier:1, max:3, n:'Scharfe Kiefer',    d:r => 'Soldatinnen +'+12*r+' % Schaden', cm:{soldier:{dmg:.12}}},
  {id:'s_armor', tree:'soldier',tier:1, max:3, n:'Chitinpanzer',      d:r => 'Soldatinnen +'+15*r+' % Lebenspunkte', cm:{soldier:{hp:.15}}},
  {id:'s_run',   tree:'soldier',tier:2, max:3, n:'Sturmlauf',         d:r => 'Soldatinnen +'+8*r+' % Tempo', cm:{soldier:{spd:.08}}},
  {id:'s_hunt',  tree:'soldier',tier:2, max:3, n:'Bestienjägerin',    d:r => 'Soldatinnen +'+20*r+' % Schaden gegen Spinnen, Käfer, Ameisenlöwen', cm:{soldier:{beast:.2}}},
  {id:'s_train', tree:'soldier',tier:3, max:3, n:'Schnelle Ausbildung',d:r => 'Soldatinnen −'+12*r+' % Brutzeit und −'+8*r+' % Kosten', cm:{soldier:{hatch:-.12, cost:-.08}}},
  {id:'s_drill', tree:'soldier',tier:3, max:2, n:'Veteraninnen-Drill',d:r => 'Ränge werden '+50*r+' % schneller erreicht', ca:{soldier:{drill:.5}}},
  {id:'s_elite', tree:'soldier',tier:4, max:3, n:'Elitegarde',        d:r => 'Soldatinnen leben '+25*r+' % länger, Veteraninnen-Bonus +'+10*r+' %', cm:{soldier:{life:.25}}, ca:{soldier:{vet:.1}}},
  {id:'c_wind',  tree:'scout',  tier:1, max:3, n:'Windläuferin',      d:r => 'Späherinnen +'+10*r+' % Tempo', cm:{scout:{spd:.1}}},
  {id:'c_eye',   tree:'scout',  tier:1, max:3, n:'Weite Sicht',       d:r => 'Späherinnen decken +'+r+' Felder weiter auf', ca:{scout:{sight:1}}},
  {id:'c_shell', tree:'scout',  tier:2, max:3, n:'Leichter Panzer',   d:r => 'Späherinnen +'+30*r+' % Lebenspunkte', cm:{scout:{hp:.3}}},
  {id:'c_long',  tree:'scout',  tier:2, max:2, n:'Lange Wege',        d:r => 'Späherinnen leben +'+30*r+' % länger', cm:{scout:{life:.3}}},
  {id:'c_mark',  tree:'scout',  tier:3, max:3, n:'Fährtenleserin',    d:r => 'Ameisen weichen Spinnen besser aus: −'+12*r+' % Schaden durch Tiere', mod:{spdr:-.12}},
  {id:'c_cheap', tree:'scout',  tier:3, max:2, n:'Kundschafter-Netz', d:r => 'Späherinnen −'+20*r+' % Kosten und Brutzeit', cm:{scout:{cost:-.2, hatch:-.2}}},
  {id:'c_bite',  tree:'scout',  tier:4, max:3, n:'Giftige Späherin',  d:r => 'Späherinnen +'+80*r+' % Schaden', cm:{scout:{dmg:.8}}},
  {id:'q_fert',  tree:'queen',  tier:1, max:3, n:'Fruchtbarkeit',     d:r => 'Alle Ameisen −'+8*r+' % Brutzeit', mod:{hatch:-.08}},
  {id:'q_nest',  tree:'queen',  tier:1, max:3, n:'Großes Nest',       d:r => '+'+10*r+' % Platz im Volk', mod:{cap:.10}},
  {id:'q_fort',  tree:'queen',  tier:2, max:3, n:'Wehrhafter Bau',    d:r => '+'+12*r+' % Lebenspunkte des Baus', mod:{qhp:.12}},
  {id:'q_hoard', tree:'queen',  tier:2, max:3, n:'Vorratshüterin',    d:r => '+'+15*r+' % Lagerplatz', mod:{store:.15}},
  {id:'q_fungi', tree:'queen',  tier:3, max:3, n:'Pilzzucht',         d:r => '+'+25*r+' % Pilzertrag', mod:{fungus:.25}},
  {id:'q_winter',tree:'queen',  tier:3, max:3, n:'Winterfett',        d:r => '−'+15*r+' % Futterverbrauch im Winter', mod:{winter:-.15}},
  {id:'n_care',  tree:'nurse',  tier:1, max:3, n:'Fürsorge',          d:r => 'Ammen beschleunigen die Brut +'+15*r+' % stärker', cm:{nurse:{care:.15}}},
  {id:'n_milk',  tree:'nurse',  tier:2, max:3, n:'Ammenmilch',        d:r => 'Alle Ameisen +'+6*r+' % Lebenspunkte', mod:{hp:.06}},
  {id:'n_heal',  tree:'nurse',  tier:3, max:3, n:'Wundpflege',        d:r => 'Ammen heilen +'+40*r+' % mehr', cm:{nurse:{heal:.4}}},
  {id:'n_nest',  tree:'nurse',  tier:4, max:2, n:'Große Kinderstube', d:r => 'Ammen −'+20*r+' % Kosten und Brutzeit, +'+5*r+' % Platz im Volk', cm:{nurse:{cost:-.2, hatch:-.2}}, mod:{cap:.05}},
  {id:'d_dig',   tree:'digger', tier:1, max:3, n:'Schaufelkiefer',    d:r => 'Gräberinnen graben +'+25*r+' % schneller', cm:{digger:{dig:.25}}},
  {id:'d_fix',   tree:'digger', tier:2, max:3, n:'Mörtelspucke',      d:r => 'Gräberinnen reparieren den Bau +'+40*r+' % schneller', cm:{digger:{repair:.4}}},
  {id:'d_tough', tree:'digger', tier:3, max:3, n:'Grabpanzer',        d:r => 'Gräberinnen +'+30*r+' % Lebenspunkte und +'+50*r+' % Schaden', cm:{digger:{hp:.3, dmg:.5}}},
  {id:'d_build', tree:'digger', tier:4, max:2, n:'Tunnelbaumeisterin',d:r => 'Kammern und Ausbau −'+12*r+' % Kosten', mod:{chcost:-.12}},
  {id:'h_store', tree:'honey',  tier:1, max:3, n:'Dehnbarer Kropf',   d:r => 'Jeder Honigtopf speichert +'+25*r+' % mehr', cm:{honey:{store:.25}}},
  {id:'h_winter',tree:'honey',  tier:2, max:3, n:'Winterhonig',       d:r => 'Honigtöpfe senken den Winterverbrauch +'+35*r+' % stärker', cm:{honey:{winter:.35}}},
  {id:'h_skin',  tree:'honey',  tier:3, max:2, n:'Zähe Haut',         d:r => 'Honigtöpfe +'+50*r+' % Lebenspunkte und Lebensdauer', cm:{honey:{hp:.5, life:.5}}},
  {id:'h_nectar',tree:'honey',  tier:4, max:3, n:'Nektarquelle',      d:r => 'Jeder Honigtopf erzeugt '+(.05*r).toFixed(2).replace('.',',')+' Futter pro Sekunde', ca:{honey:{nectar:.05}}},
  {id:'q_crown', tree:'queen',  tier:4, max:2, n:'Ahnenkrone',        d:r => 'Alle aktiven Fähigkeiten laden '+15*r+' % schneller', ca:{queen:{cdr:.15}}},
];
// Aktive Fähigkeiten: schalten sich mit der Volk-Stufe frei. Ihre Stärke wächst mit den Punkten in ihrer Kaste (tree).
const ACTS = {
  rush: {lv:3,  tree:'worker', s:'Sturm',  n:'Duftsturm',     k:'4', cd:90,  dur:15, c:'#efa63c', d:c => `15 s lang +${Math.round((actPow(c,'rush')-1)*100)} % Tempo für alle.`},
  brood:{lv:5,  tree:'queen',  s:'Brut',   n:'Brutschub',     k:'5', cd:120, dur:0,  c:'#8fd16a', d:c => `Bis zu ${actPow(c,'brood')} Ameisen aus der Warteschlange schlüpfen sofort.`},
  war:  {lv:8,  tree:'soldier',s:'Krieg',  n:'Kriegsruf',     k:'6', cd:90,  dur:20, c:'#e0573f', d:c => `20 s lang +${Math.round((actPow(c,'war')-1)*100)} % Schaden für alle.`},
  scout:{lv:10, tree:'scout',  s:'Blick',  n:'Späherblick',   k:'7', cd:100, dur:15, c:'#7fc6e8', d:c => `Jede Späherin deckt sofort ein großes Gebiet auf und läuft 15 s lang ${actPow(c,'scout')}× so schnell.`},
  feast:{lv:13, tree:'worker', s:'Ernte',  n:'Erntefest',     k:'8', cd:180, dur:0,  c:'#f2d36b', d:c => `Sofort Futter in Höhe von ${Math.round(actPow(c,'feast')*100)} % des Lagers.`},
  heal: {lv:16, tree:'queen',  s:'Heilen', n:'Heilpheromon',  k:'9', cd:120, dur:0,  c:'#7fd4c8', d:c => `Alle Ameisen voll geheilt, der Bau +${Math.round(actPow(c,'heal')*100)} %.`},
  wall: {lv:20, tree:'soldier',s:'Wall',   n:'Erdwall',       k:'0', cd:150, dur:12, c:'#b08a5a', d:c => `Der Bau ist ${actPow(c,'wall')} s unverwundbar und heilt 25 %.`},
};
function actPow(c,a){
  const p = treePts(c, ACTS[a].tree);
  switch (a){
    case 'rush': return 1.5+.03*p;
    case 'brood': return 5+Math.floor(p/3);
    case 'war': return 1.6+.04*p;
    case 'scout': return Math.round((2+.1*p)*10)/10;
    case 'feast': return .3+.02*p;
    case 'heal': return .2+.02*p;
    case 'wall': return 12+Math.floor(p/2);
  }
  return 1;
}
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
const upgCost = (c,ch) => Math.round((CHAMBERS[ch.type].cost || 70)*chLvl(ch)*1.6*M(c,'chcost'));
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
  if ((t.mod && t.mod.hp) || (t.cm && Object.values(t.cm).some(m => m.hp))) for (const a of c.ants){ const m = antMaxHp(c,a.type); a.hp *= m/a.maxHp; a.maxHp = m; }
  return true;
}
// Talent- und Kammer-Wirkungen zu Faktoren zusammenrechnen (M() multipliziert sie ein)
function refreshMods(c){
  const tm = {}, ta = {}, cm = {}, ca = {};
  for (const k in TREES){ cm[k] = {}; ca[k] = {}; }
  for (const t of TALENTS){
    const r = talRank(c,t.id); if (!r) continue;
    if (t.mod) for (const k in t.mod) tm[k] = (tm[k] ?? 1)*(1+t.mod[k]*r);
    if (t.cm) for (const ty in t.cm) for (const k in t.cm[ty]) cm[ty][k] = (cm[ty][k] ?? 1)*(1+t.cm[ty][k]*r);
    if (t.ca) for (const ty in t.ca) for (const k in t.ca[ty]) ca[ty][k] = (ca[ty][k] || 0)+t.ca[ty][k]*r;
  }
  c.cm = cm; c.ca = ca;
  const q = perkLv(c,'queen'); if (q) tm.hp = (tm.hp ?? 1)*(1+.1*q);
  const s = perkLv(c,'store'); if (s) tm.winter = (tm.winter ?? 1)*(1-.2*s);
  c.tm = tm; c.ta = ta;
}
function gainXp(c,amt){
  if (!c || c.rev || !c.alive || G.demo || c.lv >= LV_MAX) return;
  c.xp += amt*TUNE.xpGain*(c.ai ? .8 : 1);
  while (c.lv < LV_MAX && c.xp >= xpNeed(c.lv)){
    c.xp -= xpNeed(c.lv); c.lv++; c.tp += (c.lv % 5 === 0) ? 2 : 1;
    if (c.isPlayer){ levelUp(c); for (const a in ACTS) if (ACTS[a].lv === c.lv) toast('Neue Fähigkeit: '+ACTS[a].n+' (Taste '+ACTS[a].k+')','good');
      for (const t of TYPE_IDX) if (TYPES[t].lv === c.lv) toast('Neue Kaste: '+TYPES[t].n+' – '+TYPES[t].d,'good'); }
    else aiLearn(c);
  }
}
function aiLearn(c){
  for (let k=0;k<4 && c.tp > 0;k++){
    const opts = TALENTS.filter(t => canLearn(c,t));
    if (!opts.length) break;
    learn(c, opts[(rnd()*opts.length)|0].id);
  }
}
function actReady(c,a){ return !c.cd[a] || c.cd[a] <= 0; }
function hasAct(c,a){ return c.lv >= ACTS[a].lv; }
function useAct(c,a){   // Fähigkeit auslösen (Spieler oder KI)
  if (!hasAct(c,a) || !actReady(c,a) || !c.alive || G.over) return false;
  const A = ACTS[a];
  c.cd[a] = A.cd*(1-CA(c,'queen','cdr')); if (A.dur) c.buff[a] = a === 'wall' ? actPow(c,'wall') : A.dur;
  if (a === 'brood'){ let k = 0; const mx = actPow(c,'brood'); while (c.queue.length && k < mx && c.ants.length < capOf(c)){ hatchOne(c); k++; } if (c.isPlayer) toast(k ? k+' Ameisen schlüpfen sofort!' : 'Keine Brut in der Warteschlange.', k ? 'good' : ''); if (!k) c.cd[a] = 5; }
  else if (a === 'feast'){ const f = Math.round(storeCap(c)*actPow(c,'feast')); addFood(c,f); if (c.isPlayer){ toast('Erntefest: +'+f+' Futter','good'); fxText(c.x, c.y-46, '+'+f, '#f2d36b'); } }
  else if (a === 'heal'){ for (const a2 of c.ants) a2.hp = a2.maxHp; c.hp = Math.min(c.maxHp, c.hp+c.maxHp*actPow(c,'heal')); if (c.isPlayer) toast('Heilpheromon: Das Volk ist geheilt.','good'); }
  else if (a === 'wall'){ c.hp = Math.min(c.maxHp, c.hp+c.maxHp*.25); if (c.isPlayer) toast('Erdwall! Der Bau ist für '+actPow(c,'wall')+' Sekunden unverwundbar.','good'); }
  else if (a === 'scout'){ let n = 0; for (const s2 of c.ants) if (s2.type === 'scout'){ reveal(s2.x, s2.y, 14); n++; } if (c.isPlayer) toast(n ? 'Späherblick: '+n+' Späherinnen erkunden das Land.' : 'Späherblick: Du hast keine Späherinnen.', n ? 'good' : ''); if (!n) c.cd[a] = 5; }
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
    for (const b of G.bugs) if (b.hp > 0 && Math.hypot(b.x-c.x,b.y-c.y) < NEST_R+20) hitBug({c, type:'nest'}, b, 9*gw);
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
  const cost = upgCost(c,ch), chit = c.mat ? chUpChit(ch) : 0;
  if (c.food < cost || (c.mat && c.mat.chit < chit)) return false;
  c.food -= cost; if (c.mat) c.mat.chit -= chit; ch.upg = true; ch.prog = 0; c.digSlot = i; return true;
}
// Kasten-Wirkungen: Faktor bzw. Zuschlag für eine Kaste (fehlt etwas, gilt 1 bzw. 0)
const CM = (c,t,k) => (c.cm && c.cm[t] && c.cm[t][k]) ?? 1;
const CA = (c,t,k) => (c.ca && c.ca[t] && c.ca[t][k]) || 0;
