// ---------- Wilde Insekten: Nester mit langsamer Zucht, Verhalten je Art ----------
// Neue Art: hier eintragen, Zeichnung in 05c-insects-draw.js. beh = Verhalten, arm = Anteil des Schadens, den der Panzer schluckt,
// cap = Tiere je Nest, breed = Sekunden je Tier, lv = ab welcher Bedrohungsstufe die Art auftaucht, ag = Angriffsradius, sz = Körperlänge.
const INSECTS = {
  firebug:  {n:'Feuerwanze',      pl:'Feuerwanzen',      nest:'leaf',  beh:'graze', hp:16, dmg:1.5,spd:16, arm:0,   cap:18, breed:13, lv:0, ag:18, sz:13, nhp:260, food:3,  chit:.3, bio:['forest','meadow'], d:'Kommen als dichter Klumpen. Am Rand sind sie leicht zu beißen, im Kern kaum.'},
  termite:  {n:'Termite',         pl:'Termiten',         nest:'mound', beh:'swarm', hp:13, dmg:2.5,spd:24, arm:0,   cap:36, breed:8,  lv:0, ag:70, sz:11, nhp:520, food:3,  chit:.2, bio:['desert','jungle','cave','volcano','forest'], d:'Riesige Schwärme. Greifst du den Hügel an, kommen alle.'},
  roach:    {n:'Schabe',          pl:'Schaben',          nest:'leaf',  beh:'thief', hp:20, dmg:1,  spd:52, arm:.1,  cap:20, breed:12, lv:0, ag:0,  sz:16, nhp:280, food:4,  chit:.4, bio:['forest','jungle','swamp','cave'], d:'Schnelle Diebe. Fliehen vor Soldatinnen und horten Futter im Nest.'},
  earwig:   {n:'Ohrwurm',         pl:'Ohrwürmer',        nest:'burrow',beh:'guard', hp:48, dmg:5,  spd:26, arm:.2,  cap:9,  breed:24, lv:0, ag:80, sz:20, nhp:320, food:8,  chit:1,  bio:['forest','meadow','swamp','cave'], d:'Bewachen ihre Brut. Am Nest kneifen sie viel härter zu.'},
  locust:   {n:'Heuschrecke',     pl:'Heuschrecken',     nest:'burrow',beh:'plague',hp:22, dmg:2,  spd:46, arm:.05, cap:26, breed:11, lv:1, ag:14, sz:19, nhp:260, food:5,  chit:.4, bio:['desert','meadow'], d:'Ziehen als Schwarm von Futter zu Futter und fressen es kahl.'},
  wasp:     {n:'Wespe',           pl:'Wespen',           nest:'paper', beh:'raid',  hp:24, dmg:6,  spd:66, arm:.1,  cap:14, breed:18, lv:1, ag:110,sz:18, nhp:360, food:5,  chit:.6, fly:true, raid:150, bio:['forest','meadow','jungle'], d:'Fliegen über Steine und überfallen deinen Bau. Im Winter sterben die meisten.'},
  bombard:  {n:'Bombardierkäfer', pl:'Bombardierkäfer',  nest:'burrow',beh:'spray', hp:70, dmg:7,  spd:20, arm:.4,  cap:6,  breed:36, lv:2, ag:75, sz:22, nhp:380, food:14, chit:2.5,bio:['desert','volcano','swamp'], d:'Gepanzert. Sprüht eine heiße Wolke, die mehrere Ameisen trifft.'},
  mantis:   {n:'Gottesanbeterin', pl:'Gottesanbeterinnen',nest:'foam', beh:'ambush',hp:150,dmg:26, spd:22, arm:.15, cap:3,  breed:60, lv:2, ag:46, sz:40, nhp:240, food:45, chit:4,  bio:['jungle','meadow','forest'], d:'Lauert fast unsichtbar und schlägt blitzschnell zu.'},
  ironclad: {n:'Panzerkäfer',     pl:'Panzerkäfer',      nest:'wood',  beh:'dead',  hp:90, dmg:4,  spd:11, arm:.68, cap:5,  breed:55, lv:2, ag:26, sz:26, nhp:460, food:16, chit:7,  bio:['desert','volcano','cave'], d:'Der dickste Panzer von allen. Stellt sich tot, dann hält er noch mehr aus.'},
  stag:     {n:'Hirschkäfer',     pl:'Hirschkäfer',      nest:'wood',  beh:'tank',  hp:170,dmg:15, spd:15, arm:.55, cap:4,  breed:60, lv:3, ag:95, sz:38, nhp:520, food:45, chit:9,  raid:230, bio:['forest','jungle','swamp'], d:'Dicker Panzer, riesige Zangen. Schleudert Ameisen zur Seite.'},
  ladybug:  {n:'Marienkäfer',     pl:'Marienkäfer',      nest:'marien',beh:'herd',  hp:42, dmg:2,  spd:30, arm:.35, cap:6,  breed:40, lv:9, ag:0,  sz:17, nhp:240, food:5,  chit:1,   bio:[], d:'Fressen deine Blattläuse, dein Lager rühren sie nicht an.'},
  // Ab hier nur in der Geschichte: bio leer, darum tauchen sie im freien Spiel nicht auf. Angriffsart in 04q-feindart.js
  mist:    {n:'Mistkäfer', pl:'Mistkäfer', nest:'sand', beh:'kugel', hp:110, dmg:4, spd:17, arm:0.45, cap:3, breed:60, lv:9, ag:20, sz:24, nhp:360, food:18, chit:3, bio:[], d:'Rollt eine Kugel in deinen Eingang und verstopft ihn.'},
  zikade:  {n:'Singzikade', pl:'Singzikaden', nest:'stamm', beh:'singt', hp:60, dmg:1, spd:30, arm:0.2, cap:3, breed:60, lv:9, ag:0, sz:24, nhp:300, food:14, chit:1.5, fly:true, bio:[], d:'Singt so laut, dass deine Soldaten den Alarm überhören.'},
  lauf:    {n:'Laufkäfer', pl:'Laufkäfer', nest:'moos', beh:'hetzt', hp:85, dmg:9, spd:56, arm:0.35, cap:3, breed:60, lv:9, ag:60, sz:30, nhp:380, food:22, chit:4, bio:[], d:'Hetzt draußen deine Sammlerinnen.'},
  toten:   {n:'Totengräber', pl:'Totengräber', nest:'grab', beh:'vergräbt', hp:70, dmg:5, spd:28, arm:0.3, cap:4, breed:55, lv:9, ag:40, sz:22, nhp:320, food:12, chit:2, bio:[], d:'Vergräbt Gefallene und zieht damit neue Käfer groß.'},
  grille:  {n:'Maulwurfsgrille', pl:'Maulwurfsgrillen', nest:'gang', beh:'unten', hp:120, dmg:9, spd:20, arm:0.3, cap:3, breed:60, lv:9, ag:34, sz:29, nhp:360, food:24, chit:3, bio:[], d:'Gräbt sich von unten in eine Kammer.'},
  raupe:   {n:'Bläulingsraupe', pl:'Bläulingsraupen', nest:'knopf', beh:'tarnt', hp:62, dmg:1, spd:14, arm:0, cap:3, breed:60, lv:9, ag:0, sz:18, nhp:240, food:16, chit:0.3, bio:[], d:'Riecht wie Brut. Deine Ameisen tragen sie selbst hinein, und dort frisst sie Larven.'},
  libelle: {n:'Libelle', pl:'Libellen', nest:'tuempel', beh:'sturz', hp:58, dmg:8, spd:78, arm:0.1, cap:3, breed:60, lv:9, ag:0, sz:33, nhp:300, food:14, chit:1, fly:true, bio:[], d:'Schnappt Trägerinnen aus der Luft.'},
  raub:    {n:'Raubwanze', pl:'Raubwanzen', nest:'spalte', beh:'tarnt', hp:78, dmg:9, spd:18, arm:0.2, cap:3, breed:60, lv:9, ag:0, sz:26, nhp:320, food:16, chit:2, bio:[], d:'Trägt tote Ameisen als Tarnung. Wachen erkennen sie nicht.'},
};
const INS_KEYS = Object.keys(INSECTS), T_MAX = 5;
const insT = () => {   // Bedrohungsstufe: wächst mit deiner Volk-Stufe, dem Level und der Schwierigkeit
  const g = G, c = g.colonies[0], o = g.opts;
  return Math.max(0, Math.min(T_MAX, Math.floor((c.lv-1)/3.2 + (o.mode === 'campaign' ? o.level/9 : o.mode === 'story' || o.mode === 'endlos' ? (kapOf(o.level) > 3 ? 2 : kapOf(o.level) > 0 ? 1 : 0) : ({easy:-.5, normal:0, hard:1})[o.diff] || 0))));
};
const bugArm = (k,T) => { const a = INSECTS[k].arm; return a < .15 ? a : Math.min(.85, a+.035*T); };
const bugHp = (k,T) => Math.round(INSECTS[k].hp*(1+.2*T)*TUNE.insHp), bugSz = (k,T) => INSECTS[k].sz*(1+.05*T);
const nestCap = n => Math.max(1, Math.round(INSECTS[n.k].cap*(G.cfg.story ? .65*Math.min(1.3, G.cfg.story.nestX || 1) : 1)*(n.zu ? FN.kap : 1)*(.75+.12*n.T))), nestHp = (k,T) => Math.round(INSECTS[k].nhp*(G.cfg.story ? .6*(G.cfg.story.nestX || 1) : 1)*(1+.25*T));
const nestBugs = n => { let k = 0; for (const b of G.bugs) if (b.n === n && b.hp > 0) k++; return k; };

function addNest(k,x,y,T,zu){
  const n = {k, x, y, T, hp:nestHp(k,T), maxHp:nestHp(k,T), bt:0, raid:0, lastHit:-99, loot:0, known:false, fd:null, zu:!!zu};
  n.raid = INSECTS[k].raid ? G.t + TUNE.aiGrace*(G.cfg.story ? 430 : 220) + rnd()*40 : 0;
  G.nests.push(n);
  for (let i=Math.ceil(nestCap(n)*.4); i>0; i--) addBug(n);
  return n;
}
function addBug(n){
  const a = rnd()*6.283, b = {k:n.k, T:n.T, n, x:n.x+Math.cos(a)*12, y:n.y+Math.sin(a)*12, a, hp:bugHp(n.k,n.T), cd:0, ph:rnd()*6, raid:0, carry:0, play:0, tg:null, od:0};
  if (blocked(b.x,b.y)){ b.x = n.x; b.y = n.y; }
  b.maxHp = b.hp; b.r = bugSz(b.k,b.T)*.42; G.bugs.push(b); return b;
}
function pickInsect(R){   // passend zur Welt und zur Bedrohung, neue Arten zuerst
  const T = insT(), pool = INS_KEYS.filter(k => INSECTS[k].bio.includes(G.biome) && INSECTS[k].lv <= T);
  const fresh = pool.filter(k => !G.nests.some(n => n.k === k)), p = fresh.length ? fresh : pool.length ? pool : ['termite'];
  return p[(R()*p.length)|0];
}
const nestSpot = R => findFree(R, 80, (x,y) => G.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 430) && G.nests.every(n => Math.hypot(x-n.x,y-n.y) > 300))
  || findFree(R, 80, (x,y) => G.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 360) && G.nests.every(n => Math.hypot(x-n.x,y-n.y) > 180));

function vetUp(att){
  if (att.type !== 'soldier') return;
  att.k = (att.k||0)+1;
  const kk = att.k*(1+CA(att.c,'soldier','drill')), rk = kk >= 8 ? 2 : kk >= 3 ? 1 : 0;
  if (rk > (att.rk||0)){ att.rk = rk; att.maxHp *= 1.25; att.hp = att.maxHp; fxRing(att.x,att.y,'#ffd37a');
    if (att.c.isPlayer){ G.stat.vets++; if (rk === 2) toast('Eine Soldatin ist jetzt Veteranin ★★ – stärker und zäher.','good'); } }
}
// Ameise trifft Insekt: der Panzer schluckt Schaden, Kiefer-Forschung knackt ihn
function hitBug(att,b,dmg){ att.bisT = G.t; kHieb(att,b);
  if (b.hp <= 0) return;
  const I = INSECTS[b.k], c = att.c;
  if (I.fly && rnd() < .2) return;
  if (b.z && b.z.ph !== 1) return; let arm = b.z ? .1+.08*b.z.r : bugArm(b.k,b.T); if (b.play > 0) arm = Math.min(.93, arm+.15);
  arm *= 1-.1*c.up.jaw; if (b.umg > G.t) arm = 0; dmg *= faTreffer(att,b,zNeben);
  const d = dmg*(1+.25*(att.rk||0))*(1-arm)*(att.type ? CM(c, att.type === 'nest' ? 'soldier' : att.type, 'beast') : 1); b.hp -= b.z ? zSchaden(b,d) : d; if (att.sp) zTrifft(att,b,dmg);
  b.lh = G.t; if (b.n) b.n.alarm = G.t; faNachTreffer(b);
  if (rnd() < .3) fxHit(b.x,b.y, arm > .4 ? '#cfe0ea' : '#fff1c9');
  if (I.beh === 'dead' && !faEcht(b) && b.play <= 0 && rnd() < .12) b.play = 3;
  if (b.hp <= 0){ const gw = att.c === c ? kgWirk(c,att,b) : ''; if (b.z) zVerloren(b); else zuSieg(c,att,b,!!(b.king || b.boss)); kSieg(att); faTod(b);
    c.st.kills++; gainXp(c, 5+b.maxHp*.12*(1+arm)); if (c.mat) c.mat.chit += I.chit*(1+.15*b.T)*(1+qE(c,'r','g'));
    { const n = (I.food+b.carry)*(gw === 'doppelt' ? 2 : 1); if (gw === 'lager') rein(c,n,0,'carcass'); else dropCrumb(b.x,b.y,n); } fxDust(b.x,b.y,4,b.r); fxKadaver(b,b.z ? 26*ANT_VIS*1.35*zGr(b.z.sp) : bugSz(b.k,b.T)*(b.king ? 1.9 : 1)); if (I.chit >= 2.5 && c.isPlayer) fxText(b.x,b.y-14,'+'+Math.round(I.chit*(1+.15*b.T))+' Chitin','#9fe0d6');
    vetUp(att);
  }
}
function hitNest(a,n,dmg){ a.bisT = G.t; kHieb(a,n);
  n.hp -= dmg*.5*TUNE.nestDmg; n.lastHit = n.alarm = G.t;
  if (rnd() < .2) fxDust(n.x+(rnd()-.5)*30,n.y+(rnd()-.5)*30,2,4);
  if (n.hp <= 0 && !n.gone){
    n.gone = true; fnWeg(n); const c = a.c, I = INSECTS[n.k];
    G.nestKills++; gainXp(c, XP.beast*(1+.35*n.T)); if (c.mat) c.mat.chit += Math.round(6+I.arm*14+2*n.T);
    makeFood(n.x,n.y,'carcass', Math.round(120+40*n.T+n.loot)); fxRing(n.x,n.y,'#ffd37a'); fxDust(n.x,n.y,24,30); sfx('thud',.6);
    for (const b of G.bugs) if (b.n === n){ b.n = null; b.od = 25; b.raid = 0; }
    if (c.rally && Math.hypot(c.rally.x-n.x,c.rally.y-n.y) < 60) c.rally = null;
    if (c.isPlayer) toast('Nest zerstört: '+I.pl+'. Beute und Chitin gehören dir'+(n.loot > 5 ? ', samt '+Math.round(n.loot)+' gestohlenem Futter' : '')+'.','good');
  }
}
function buildBugHash(){
  const g = G; if (!g.bugBk) g.bugBk = Array.from({length:g.HW*g.HH}, () => []);
  for (const b of g.bugBk) b.length = 0;
  for (const b of g.bugs) if (!(b.raus > g.t)) g.bugBk[Math.max(0,Math.min(g.HH-1,((b.y-g.y0)/HC)|0))*g.HW + Math.max(0,Math.min(g.HW-1,((b.x-g.x0)/HC)|0))].push(b);
}
function nearBug(a,range){
  const g = G; if (!g.bugs.length || !g.bugBk) return null;
  const rc = Math.ceil(range/HC), cx = ((a.x-g.x0)/HC)|0, cy = ((a.y-g.y0)/HC)|0; let best = null, bd = range;
  for (let gy=Math.max(0,cy-rc); gy<=Math.min(g.HH-1,cy+rc); gy++) for (let gx=Math.max(0,cx-rc); gx<=Math.min(g.HW-1,cx+rc); gx++)
    for (const b of g.bugBk[gy*g.HW+gx]){ if (b.hp <= 0 || faZu(b) || (b.z && (b.z.ph !== 1 || !(a.c && a.c.rally)))) continue; const d = Math.hypot(b.x-a.x,b.y-a.y)-b.r; if (d < bd){ bd = d; best = b; } }
  return best;
}
const nearNest = (a,range) => { for (const n of G.nests) if (!n.gone && Math.hypot(n.x-a.x,n.y-a.y) < range) return n; return null; };

function bite(b,t,dmg){ b.bisT = G.t; kHieb(b,t);
  kVon = b; t.hp -= wTeilen(t, dmg*(1+.14*b.T)*TUNE.insDmg*(t.c ? M(t.c,'spdr') : 1)); kVon = null; if (rnd() < .5) fxHit(t.x,t.y,'#e0573f');
  if (t.hp <= 0 && !t.dead){ t.dead = true; t.c.st.lost++; fxDeath(t.x,t.y,t.c.color,t.sp || t.c.spKey,t.type,t.a); if (t.carry) dropCrumb(t.x,t.y,t.carry); faTot(t.x,t.y); }
  else if (b.k === 'earwig') faPacken(b,t);
}
function bugMove(b,dist){
  if (!INSECTS[b.k].fly) return move(b,dist);
  b.x += Math.cos(b.a)*dist; b.y += Math.sin(b.a)*dist;
  if (!drin(b.x,b.y,20)){ b.x = Math.max(G.x0+20,Math.min(G.x0+G.W-20,b.x)); b.y = Math.max(G.y0+20,Math.min(G.y0+G.H-20,b.y)); b.a += 2; }
}
function bugStep(b,dt,i){
  const g = G, I = INSECTS[b.k], n = b.n, beh = I.beh, winter = g.S && g.S.winter && g.biome !== 'cave';
  if (b.cd > 0) b.cd -= dt;
  if (b.play > 0){ b.play -= dt; return; }
  if (b.raus > g.t) return;
  if (kBug(b,dt)) return; if (wHalt(b,dt)) return; if (b.z) return zTier(b,dt); if (b.jagd) return zJagd(b,dt); if (faBug(b,dt)) return;
  if (!n){ b.od -= dt; if (b.od <= 0) b.hp = -1; }   // Nest weg: das Tier irrt umher und verschwindet
  const hx = n ? n.x : b.hut ? b.hut.x : b.x, hy = n ? n.y : b.hut ? b.hut.y : b.y, hd = Math.hypot(hx-b.x,hy-b.y), alarm = n && g.t-(n.alarm ?? -99) < 5;
  const hurt = g.t-(b.lh ?? -99) < 3;
  // Ziel suchen, reihum statt in jedem Schritt
  if ((g.steps+i)%6 === 0 || (b.tg && b.tg.dead)){
    const ag = winter ? 22 : b.wave ? b.k === 'bombard' ? 32 : Math.max(13,b.r+9) : b.raid > 0 ? 80 : alarm && beh !== 'thief' ? Math.max(I.ag,190) : hurt ? Math.max(I.ag,50) : I.ag*qSicht();
    b.tg = ag ? nearestEnemy({x:b.x,y:b.y,c:null}, ag, true) : null;
    if (b.tg && b.tg.task === 'sammeln'){ const v = qE(b.tg.c,'r','s'); if (v && !b.wave && !hurt && Math.hypot(b.tg.x-b.x,b.tg.y-b.y) > ag*(1-v)) b.tg = null; }
    const leash = beh === 'swarm' ? 320 : beh === 'raid' ? 300 : beh === 'tank' ? 260 : 200;
    if (b.tg && n && b.raid <= 0 && !hurt && Math.hypot(b.tg.x-hx,b.tg.y-hy) > leash) b.tg = null;
  }
  let t = b.tg, spd = (b.wave ? 1.5 : 1)*(g.cfg.story ? .8 : .85)*I.spd*(1+.03*b.T)*(g.rain.on ? (I.fly ? .5 : .8) : 1)*(winter ? .5 : 1), go = true;
  if (beh === 'thief' && !b.wave){   // Schabe: rennt vor Soldatinnen weg, stiehlt Futter
    const s = (g.steps+i)%4 === 0 ? (b.fear = nearestEnemy({x:b.x,y:b.y,c:null},55,true)) : b.fear;
    if (s && !s.dead && s.type === 'soldier'){ steerTo(b, b.x*2-s.x, b.y*2-s.y, .4); spd *= 1.25; b.ph += spd*dt*.3; return bugMove(b,spd*dt); }
    if (b.carry && n){ steerTo(b,hx,hy,.25); wander(b,.2); if (hd < 18){ n.loot += b.carry; b.carry = 0; } }
    else {
      const f = winter ? null : nearFood(b.x,b.y,170);
      if (f){ steerTo(b,f.x,f.y,.25); wander(b,.2); if (Math.hypot(f.x-b.x,f.y-b.y) < f.r+5){ const k = Math.min(5,f.amount); f.amount -= k; b.carry = k; } }
      else { wander(b,.5); if (hd > (winter ? 40 : 420)) steerTo(b,hx,hy,.15); }
    }
    b.ph += spd*dt*.3; return bugMove(b,spd*dt);
  }
  if (beh === 'herd' && !(t && !t.dead && hurt && Math.hypot(t.x-b.x,t.y-b.y) < 26)){   // Marienkäfer: frisst Blattläuse, satt zieht er weiter
    let f = null, fd = 1e9; for (const o of g.foods) if (o.kind === 'aphid' && o.amount >= 1){ const d = Math.hypot(o.x-b.x,o.y-b.y); if (d < fd){ fd = d; f = o; } }
    if (f && fd > f.r+4){ steerTo(b,f.x,f.y,.2); wander(b,.15); b.ph += spd*dt*.3; return bugMove(b,spd*dt); }
    if (f){ f.amount = Math.max(0,f.amount-1.1*dt); b.carry += 1.1*dt; if (b.carry > 60){ b.carry = 0; b.hp = -1; } return; }
    wander(b,.4); b.ph += spd*dt*.2; return bugMove(b,spd*.6*dt);
  }
  if (t && !t.dead){
    const d = Math.hypot(t.x-b.x,t.y-b.y), reach = beh === 'spray' ? 34 : beh === 'ambush' ? 32 : b.r+7;
    steerTo(b,t.x,t.y, I.fly ? .3 : .22);
    if (beh === 'ambush' && d < reach+16) spd *= 2.6;
    if (d < reach){
      go = false;
      if (b.cd <= 0){
        if (beh === 'spray'){   // heiße Wolke nach vorn
          b.cd = 2.6; fxDust(t.x,t.y,8,12); fxRing(t.x,t.y,'#ffb347');
          for (const c of g.colonies) for (const a of c.ants) if (!a.dead && Math.hypot(a.x-t.x,a.y-t.y) < 20) bite(b,a,I.dmg);
        } else {
          bite(b,t, I.dmg*(beh === 'guard' && hd < 70 ? 1.7 : 1)); b.cd = beh === 'ambush' ? 1.7 : beh === 'tank' ? 1.3 : I.fly ? .9 : 1; b.hit = g.t;
          if (beh === 'tank'){ const kx = t.x+Math.cos(b.a)*16, ky = t.y+Math.sin(b.a)*16; if (!blocked(kx,ky)){ t.x = kx; t.y = ky; } }
        }
      }
    }
  } else if (b.raid > 0 && (n || b.wave)){   // Überfall auf den Bau des Spielers
    b.raid -= dt; const p = g.colonies[0]; if (g.uw && b.wave && p.rev && elUmweg(b,p,spd*dt)) return; if (b.wave && p.rev && fnSuch(b,dt,spd)) return;
    if (!p.alive) b.raid = 0;
    const d = Math.hypot(p.x-b.x,p.y-b.y);
    if (d < NEST_R+6 && p.rev){ invade(p,b.k,b.T,b.hp,b.maxHp,b.wave,b.king); b.hp = -1; return; }
    if (d < NEST_R+6){ go = false; if (b.cd <= 0){ b.cd = 1; if (!(p.buff && p.buff.wall > 0)) p.hp -= I.dmg*(1+.14*b.T)*.14*TUNE.nestDmg; p.lastHit = g.t;
      if (p.isPlayer && g.t-g.lastWarn > 12){ g.lastWarn = g.t; toast(I.pl+' greifen deinen Bau an!','danger'); } } }
    else { steerTo(b,p.x,p.y,.2); wander(b,.25); }
  } else if (beh === 'plague' && n && !winter){   // Schwarm mit gemeinsamem Ziel, hüpfend
    const f = n.fd;
    if (f && f.amount >= 1){ const d = Math.hypot(f.x-b.x,f.y-b.y);
      if (d < f.r+10){ go = false; f.amount -= .35*dt; wander(b,.3); }
      else { steerTo(b,f.x,f.y,.12); wander(b,.4); } }
    else { wander(b,.5); if (hd > 90) steerTo(b,hx,hy,.12); }
    const h = (b.ph*.35)%1; spd *= h < .45 ? 2 : .12;
  } else if (beh === 'ambush'){ if (hd > 210) steerTo(b,hx,hy,.2); else if ((g.t*.1+i*.37)%1 < .75) go = false; else wander(b,.3); }
  else { const R0 = winter ? 30 : beh === 'swarm' ? 150 : beh === 'graze' ? 90 : beh === 'guard' ? 55 : beh === 'raid' ? 130 : beh === 'tank' ? 130 : 100;
    if (hd > R0) steerTo(b,hx,hy,.12); wander(b,.4); spd *= .7; }
  b.ph += (go || I.fly ? spd : 0)*dt*.3; b.idle = !go;
  if (go) bugMove(b,spd*dt);
}
function insectStep(dt){
  const g = G; if (!g.nests.length && !g.bugs.length && !g.insMax && !(g.nestNeu && g.nestNeu.length)) return;
  buildBugHash();
  const T = insT(), S = g.S, winter = S && S.winter && g.biome !== 'cave';
  for (const n of g.nests){
    const I = INSECTS[n.k]; if (n.ruht) continue;   // endlose Welt: weit weg von allen Ameisen steht das Leben still
    if (!winter && nestBugs(n) < nestCap(n)){ n.bt += dt; if (n.bt >= I.breed*TUNE.insBreed){ n.bt = 0;
      if (T > n.T){ n.T++; const m = nestHp(n.k,n.T); n.hp += m-n.maxHp; n.maxHp = m; }   // die nächste Brut wird stärker
      addBug(n); } }
    if (n.hp < n.maxHp && g.t-n.lastHit > 12) n.hp = Math.min(n.maxHp, n.hp+3*dt);
    if (I.beh === 'plague' && (g.steps%90 === 0 || (n.fd && n.fd.amount < 1))){ let bd = 750; n.fd = null; for (const f of g.foods){ if (f.regen || f.amount < 12) continue; const d = Math.hypot(f.x-n.x,f.y-n.y); if (d < bd){ bd = d; n.fd = f; } } }
    if (I.raid && !n.zu && !winter && !g.demo && g.t >= n.raid){
      n.raid = g.t + I.raid*(g.cfg.story ? 1.7 : 1)*(.85+rnd()*.4)/TUNE.aiAggro; const own = g.bugs.filter(b => b.n === n && b.hp > 0), k = Math.ceil(own.length*(.3+.04*n.T));
      if (own.length >= (I.cap > 6 ? 4 : 2)){ own.slice(0,k).forEach(b => { b.raid = 45; }); toast(I.pl+' ('+k+') sind auf dem Weg zu deinem Bau!','danger'); }
    }
    if (!n.known && !g.demo && g.steps%15 === 0 && seen(n.x,n.y)){ n.known = true; toast('Nest entdeckt: '+I.pl+'. '+I.d, I.dmg > 4 ? 'danger' : 'rain'); }
  }
  for (let i=0;i<g.bugs.length;i++) if (g.bugs[i].hp > 0 && !(g.bugs[i].n && g.bugs[i].n.ruht && !(g.bugs[i].raid > 0))) bugStep(g.bugs[i],dt,i);
  fnStep(); if (g.nests.some(n => n.gone)) g.nests = g.nests.filter(n => !n.gone);
  if (g.bugs.some(b => b.hp <= 0)) g.bugs = g.bugs.filter(b => b.hp > 0);
  if (g.insMax && !winter && g.t >= g.nextNest){   // neue Nester im Lauf des Spiels
    g.nextNest = g.t + (g.cfg.nests ? 60 : (90+rnd()*50)*TUNE.insBreed);
    if (g.nests.length < g.insMax){ const p = nestSpot(rnd); if (p){ const n = addNest(pickInsect(rnd),p.x,p.y,T); if (!g.demo) toast('Ein neues Insektennest entsteht: '+INSECTS[n.k].pl+'.','danger'); } }
  }
}
function insectWinter(){
  let k = 0;
  for (const n of G.nests) if (n.k === 'wasp'){ const own = G.bugs.filter(b => b.n === n); own.slice(2).forEach(b => { b.hp = -1; k++; }); }
  for (const b of G.bugs) if (!b.wave) b.raid = 0;
  if (k) toast('Der Frost hat die meisten Wespen geholt. Ihr Nest ist jetzt schwach.','good');
}
const packInsects = () => ({nk:G.nestKills, nn:Math.round(G.nextNest), im:G.insMax, ns:G.nests.map(n => [n.k,r1(n.x),r1(n.y),n.T,r1(n.hp),r1(n.bt),r1(n.raid),r1(n.loot),n.known?1:0,n.zu?1:0]), nw:(G.nestNeu || []).map(w => [w.k,w.zu,r1(w.t)]),
  bs:G.bugs.filter(b => !b.z && !b.jagd && !b.hut).map(b => [b.k,b.T,G.nests.indexOf(b.n),r1(b.x),r1(b.y),r1(b.a),r1(b.hp),r1(b.raid),r1(b.carry),r1(b.od),b.king?3:b.wave?1:b.herd?2:0,b.king?b.maxHp:0,faBits(b)]), z:zPack(), fa:faPack()});
function unpackInsects(d){
  const g = G; g.nestKills = d.nk; g.nextNest = d.nn; g.insMax = d.im;
  g.nests = d.ns.map(r => ({k:r[0],x:r[1],y:r[2],T:r[3],hp:r[4],maxHp:nestHp(r[0],r[3]),bt:r[5],raid:r[6],loot:r[7],known:!!r[8],lastHit:-99,fd:null,zu:!!r[9]})); g.nestNeu = (d.nw || []).filter(r => INSECTS[r[0]]).map(r => ({k:r[0],zu:r[1],t:r[2]}));
  g.bugs = d.bs.filter(r => INSECTS[r[0]]).map(r => ({k:r[0],T:r[1],n:g.nests[r[2]]||null,x:r[3],y:r[4],a:r[5],hp:r[6],maxHp:r[11]||bugHp(r[0],r[1]),r:bugSz(r[0],r[1])*.42*(r[10]===3?1.7:1),raid:r[7],carry:r[8],od:r[9],wave:r[10]===1||r[10]===3,king:r[10]===3,herd:r[10]===2,cd:0,ph:rnd()*6,play:0,tg:null,...faAusBits(r[12])}));
  zUnpack(d.z); faUnpack(d.fa);
}
