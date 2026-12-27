// g.x0, g.y0: linke obere Ecke des Spielfelds. Nur in der endlosen Welt ungleich 0, dort wächst das Feld mit
const gi = (x,y) => (((y-G.y0)/CELL)|0)*G.GW + (((x-G.x0)/CELL)|0), drin = (x,y,r) => x > G.x0+r && y > G.y0+r && x < G.x0+G.W-r && y < G.y0+G.H-r;
function blocked(x,y){ if (!drin(x,y,1)) return true; return G.obst[gi(x,y)] === 1; }
function blockedR(x,y,r){ return blocked(x,y)||blocked(x+r,y)||blocked(x-r,y)||blocked(x,y+r)||blocked(x,y-r); }
function sample(grid,x,y){ if (!drin(x,y,0)) return 0; return grid[gi(x,y)]; }
function angDiff(a,b){ let d = b-a; while (d>Math.PI) d -= Math.PI*2; while (d<-Math.PI) d += Math.PI*2; return d; }
function steerTo(a,tx,ty,rate){ const d = angDiff(a.a, Math.atan2(ty-a.y,tx-a.x)); a.a += Math.max(-rate,Math.min(rate,d)); }
function wander(a,amt){ a.a += (rnd()-.5)*amt; }
function follow(a,grid){
  const SD = 16, o = .55;
  const l = sample(grid, a.x+Math.cos(a.a-o)*SD, a.y+Math.sin(a.a-o)*SD);
  const c = sample(grid, a.x+Math.cos(a.a)*SD,   a.y+Math.sin(a.a)*SD);
  const r = sample(grid, a.x+Math.cos(a.a+o)*SD, a.y+Math.sin(a.a+o)*SD);
  const m = Math.max(l,c,r);
  if (m < .02) return false;
  if (c >= l && c >= r) wander(a,.12);
  else if (l > r) a.a -= .2; else a.a += .2;
  wander(a,.12);
  return true;
}
function deposit(grid,a,decay){
  const i = gi(a.x,a.y);
  if (grid[i] < a.str) grid[i] = a.str;
  a.str *= decay;
}
function move(e,dist){
  if (G.nassF && G.nassF[gi(e.x,e.y)] && !zuFlug(e)) dist *= .45;   // im Wasser kommen alle nur langsam voran
  const nx = e.x+Math.cos(e.a)*dist, ny = e.y+Math.sin(e.a)*dist;
  if (blocked(nx,ny) && !(zuFlug(e) && drin(nx,ny,1))){ e.stk = G.t; e.a += (rnd()<.5?1:-1)*(.9+rnd()*1.3); return; }
  e.x = nx; e.y = ny;
}
function nearFood(x,y,range){
  let best = null, bd = range;
  for (const f of G.foods){
    if (f.amount < 1) continue;
    const d = Math.hypot(f.x-x,f.y-y) - f.r;
    if (d < bd){ bd = d; best = f; }
  }
  return best;
}
function buildHash(){
  const g = G;
  for (const b of g.buckets) b.length = 0;
  for (const c of g.colonies) for (const a of c.ants){
    if (a.inn) continue;   // unter der Erde
    const gx = Math.min(g.HW-1,((a.x-g.x0)/HC)|0), gy = Math.min(g.HH-1,((a.y-g.y0)/HC)|0);
    g.buckets[gy*g.HW+gx].push(a);
  }
}
function nearestEnemy(a,range,anyColony){
  const g = G, rc = Math.ceil(range/HC), cx = ((a.x-g.x0)/HC)|0, cy = ((a.y-g.y0)/HC)|0;
  let best = null, bd = range*range;
  for (let gy=Math.max(0,cy-rc); gy<=Math.min(g.HH-1,cy+rc); gy++)
    for (let gx=Math.max(0,cx-rc); gx<=Math.min(g.HW-1,cx+rc); gx++)
      for (const o of g.buckets[gy*g.HW+gx]){
        if (o.dead || (!anyColony && o.c === a.c) || (anyColony && o.sp && kUns(o))) continue;
        const dx = o.x-a.x, dy = o.y-a.y, d2 = dx*dx+dy*dy;
        if (d2 < bd){ bd = d2; best = o; }
      }
  return best;
}
function nearSpider(a,range){
  let best = null, bd = range;
  for (const s of G.spiders){ const d = Math.hypot(s.x-a.x,s.y-a.y); if (d < bd){ bd = d; best = s; } }
  return best;
}
function hit(att,e,dmg){ att.bisT = G.t; kHieb(att,e);
  e.hp -= dmg*(1+.25*(att.rk||0));
  if ((G.steps+(e.x|0))%3 === 0) fxHit(e.x,e.y,'#fff1c9');
  if (e.hp <= 0 && !e.dead){
    e.dead = true; att.c.st.kills++; e.c.st.lost++; gainXp(att.c, XP.kill); if (att.c.mat) att.c.mat.chit += .5;
    if (e.carry) dropCrumb(e.x,e.y,e.carry);
    fxDeath(e.x,e.y,e.c.color,e.sp || e.c.spKey,e.type,e.a);
    vetUp(att);
  }
}
function hitSpider(att,s,dmg){ att.bisT = G.t; kHieb(att,s); s.hp -= dmg*(1+.25*(att.rk||0))*(att.c ? CM(att.c, att.type, 'beast') : 1); s.lastBy = att.c; if (Math.random() < .3) fxHit(s.x,s.y,'#fff1c9'); }
function dropCrumb(x,y,amt){
  const f = G.foods.find(f => f.kind === 'carcass' && Math.hypot(f.x-x,f.y-y) < 25);
  if (f){ f.amount += amt; f.max = Math.max(f.max,f.amount); }
  else if (!blocked(x,y)) makeFood(x,y,'carcass',amt+3);
}
function reveal(x,y,r){
  const g = G, cx = ((x-g.x0)/FC)|0, cy = ((y-g.y0)/FC)|0;
  for (let gy=Math.max(0,cy-r); gy<=Math.min(g.FH-1,cy+r); gy++)
    for (let gx=Math.max(0,cx-r); gx<=Math.min(g.FW-1,cx+r); gx++){
      if ((gx-cx)**2+(gy-cy)**2 > r*r) continue;
      const i = gy*g.FW+gx;
      if (!g.fog[i]){ g.fog[i] = 1; g.fogDirty = true; }
    }
}
const seen = (x,y) => { const g = G; const gx = Math.floor((x-g.x0)/FC), gy = Math.floor((y-g.y0)/FC); return gx>=0&&gy>=0&&gx<g.FW&&gy<g.FH && g.fog[gy*g.FW+gx] === 1; };
function addFood(c,amt){ c.food = Math.min(storeCap(c), c.food+amt); }

// ---------- simulation ----------
function step(dt){
  const g = G;
  g.t += dt; g.steps++;
  if (g.seasons){ const si = Math.floor(g.t/SEASON_LEN); if (si !== g.seasonIdx){ g.seasonIdx = si; onSeason(); } }
  const S = g.S = season();
  if (!g.rain.on && g.t >= g.rain.next){
    if (S.rain > 0){ g.rain.on = true; g.rain.end = g.t+18; toast('Regen setzt ein. Duftspuren werden weggewaschen.','rain'); }
    else g.rain.next = g.t+30;
  }
  if (g.rain.on && g.t >= g.rain.end){
    g.rain.on = false; g.rain.next = g.t + g.cfg.rainEvery*(.6+rnd()*.8)/Math.max(.3,S.rain);
    toast('Der Regen hört auf.','rain');
  }
  if (g.steps % 3 === 0){
    for (const c of g.colonies){
      const hl = g.rain.on ? (c.rev ? 5 : 2.5) : (c.rev ? 48 : 28)*(1+.5*c.up.scent)*M(c,'scent')*(1+qKr(c,'gather'));
      const k = Math.pow(.5, dt*3/hl);
      for (const grid of [c.homeP, c.foodP]){
        for (let i=0;i<grid.length;i++){ const v = grid[i]; if (v){ const nv = v*k; grid[i] = nv < .004 ? 0 : nv; } }
      }
    }
  }
  if (g.t >= g.nextFood){
    g.nextFood = g.t + (16+rnd()*10)*(g.cfg.story ? 1.7 : 1)/Math.max(.5,S.food || 1)/TUNE.foodRate/(g.uw ? 3 : 1);   // Unendlichkeit: Futter wächst rund um den Hügel nach. Weiter draußen liegt welches, sobald man neues Land betritt
    if (S.food > 0 && g.foods.filter(f => !f.regen && !(g.uw && Math.hypot(f.x-g.opts.hx,f.y-g.opts.hy) > 1200)).length < (g.uw ? 30 : g.cfg.story ? Math.round(g.W*g.H/360000)+5 : Math.round(g.W*g.H/200000)+8)){
      const nah = g.uw ? 1200 : 1e9, p = findFree(rnd, g.uw ? 160 : 40, (x,y) => g.colonies.every(c => { const d = Math.hypot(x-c.x,y-c.y); return d > (g.cfg.story ? 330 : 210) && d < nah; }));
      const kinds = S.i === 2 && g.seasons ? ['berry','berry','crumb','leaf','fruit','fruit'] : ['sugar','crumb','berry','leaf','sugar','fruit'];
      if (p) makeFood(p.x,p.y, kinds[(rnd()*kinds.length)|0]);
    }
  }
  if (g.spidersOn && !S.winter && g.t >= g.nextSpider){
    g.nextSpider = g.t+100+rnd()*80;
    if (g.spiders.filter(s => !s.kind).length < (g.W > 3000 ? 2 : 1)){
      const p = findFree(rnd, 60, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 360));
      if (p){ g.spiders.push({x:p.x,y:p.y,a:rnd()*6,hp:TUNE.spiderHp,maxHp:TUNE.spiderHp,cd:0,ph:0,lastBy:null}); toast('Eine Wolfsspinne jagt im Revier. Soldatinnen können sie erlegen.','danger'); }
    }
  }
  if (g.spidersOn && !S.winter && g.t >= (g.nextBeetle ?? 999)){
    g.nextBeetle = g.t+150+rnd()*90;
    if (g.spiders.filter(s => s.kind === 'beetle').length < (g.W > 3000 ? 2 : 1)){
      const p = findFree(rnd, 60, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 300));
      if (p){ g.spiders.push({kind:'beetle',x:p.x,y:p.y,a:rnd()*6,hp:TUNE.beetleHp,maxHp:TUNE.beetleHp,cd:0,ph:0,lastBy:null}); toast('Ein Laufkäfer plündert Futterstellen. Gepanzert, aber eine Beute für viele Soldatinnen.','danger'); }
    }
  }
  if (!S.winter) for (const f of g.foods) if (f.regen && f.amount < f.max) f.amount = Math.min(f.max, f.amount+f.regen*dt);

  buildHash();
  for (const c of g.colonies){
    if (!c.alive) continue;
    colonyStep(c,dt);
    for (const a of c.ants) if (!a.dead) antStep(a,dt);
  }
  for (const s of g.spiders) (s.kind === 'beetle' ? beetleStep : s.kind === 'pit' ? pitStep : spiderStep)(s,dt);
  insectStep(dt); zStep(dt);
  eventsStep(dt); fxStep(dt);
  if (g.steps % 60 === 0) achCheck();
  for (const c of g.colonies) if (c.ants.some(a => a.dead) && (!c.rev || (kTote(c), true))){ if (c.rev) for (const a of c.ants) if (a.dead && a.inn) leiche(c,a); c.ants = c.ants.filter(a => !a.dead); }
  if (g.spiders.some(s => s.gone)) g.spiders = g.spiders.filter(s => !s.gone);
  if (g.spiders.some(s => s.hp <= 0)){
    for (const s of g.spiders) if (s.hp <= 0){ if (s.kind !== 'pit'){ const d = KD.get(s); if (d) kGnade(d.von,s); fxKadaver(s,s.kind === 'beetle' ? 68 : 81); }
      makeFood(s.x,s.y,'carcass',s.kind === 'beetle' ? 380 : s.kind === 'pit' ? 160 : 240);
      if (s.lastBy) gainXp(s.lastBy, XP.beast);
      if (s.big && g.colonies[0].rev) g.colonies[0].rev.lionK = true;
      if (s.lastBy && s.lastBy.mat){ const ch = s.kind === 'beetle' ? 12 : s.kind === 'pit' ? 6 : 8; s.lastBy.mat.chit += ch; if (s.lastBy.isPlayer) toast('+'+ch+' Chitin aus dem Panzer','good'); }
      if (s.lastBy && s.lastBy.isPlayer){ if (!s.kind) g.spiderKills++; else g.bugKills = (g.bugKills||0)+1; sfx('thud', .5); }
      toast(s.kind === 'beetle' ? 'Der Laufkäfer ist erlegt – ein riesiger Vorrat.' : s.kind === 'pit' ? (s.big ? 'Der Riesen-Ameisenlöwe ist besiegt!' : 'Der Ameisenlöwe ist besiegt. Die Falle ist entschärft.') : 'Die Spinne ist erlegt. Ihr Kadaver ist ein Festmahl.','good');
    }
    g.spiders = g.spiders.filter(s => s.hp > 0);
  }
  g.foods = g.foods.filter(f => f.amount >= 1 || f.regen);
  for (const f of g.foods) if (!f.regen) f.r = 4+Math.sqrt(Math.max(f.amount,1))*.8;

  if (!g.demo && g.steps % 8 === 0){
    const weit = qE(g.colonies[0],'k','h'); for (const a of g.colonies[0].ants) if (!a.inn || !g.uw) reveal(a.x,a.y, g.uw && a.task !== 'spaehen' ? 1 : Math.round((a.type === 'scout' ? 4+CA(a.c,'scout','sight') : 2)*(1+weit)));
  }
  for (const c of g.colonies) if (c.alive && c.hp <= 0) killColony(c);
  if (!g.over){
    if (g.demo){ if (!g.colonies.some(c => c.alive) || g.t > 900) newGame({mode:'demo', biome:G.biome}); }
    else {
      const p = g.colonies[0];
      if (!(p.rev && (p.rev.solo || G.t-(p.rev.frei ?? -99) < 60))) g.minHp = Math.min(g.minHp, p.hp/p.maxHp);   // am Anfang ist sie schwach, das kostet keinen Stern
      if (!p.alive) endGame(false);
      else if (g.steps % 15 === 0){ checkGoals(); if (g.goalDone.length && g.goalDone.every(Boolean)) endGame(true); }
    }
  }
}

function onSeason(){
  const g = G, S = season();
  if (S.winter){
    g.rain.on = false;
    g.rain.next = g.t+SEASON_LEN+10;
    if (g.spiders.some(s => s.kind !== 'pit')){ g.spiders = g.spiders.filter(s => s.kind === 'pit'); toast('Spinne und Käfer verkriechen sich für den Winter.'); }
    for (const c of g.colonies) if (c.ai) c.rally = null;
    insectWinter();
    toast('Der Winter beginnt. Draußen ist es kalt, das Volk zehrt von seinen Vorräten.','rain');
  }
  else if (S.i === 0) toast('Frühling. Die Brut schlüpft schneller, neues Futter wächst.','good');
  else if (S.i === 1) toast('Sommer. Die Ameisen sind flink, Futter ist reichlich.','good');
  else toast('Herbst. Fallobst liegt überall, aber der Winter naht. Lege Vorräte an.','rain');
}

function goalInfo(){
  const g = G, c = g.colonies[0];
  return g.goals.map((goal,i) => {
    let cur = 0, tgt = goal.v || 1, label = '', time = false;
    switch (goal.k){
      case 'gather':   cur = c.st.gathered; label = 'Futter sammeln'; break;
      case 'level': cur = c.lv; label = 'Volk-Stufe'; break;
      case 'chambers': cur = c.chambers.filter((ch,j) => ch && ch.done && j > 0).length; label = 'Kammern im Bau'; break;
      case 'pop':      cur = c.ants.length; label = 'Ameisen im Volk'; break;
      case 'spider':   cur = g.spiderKills; label = 'Wolfsspinne erlegen'; break;
      case 'conquer':  tgt = goal.v || Math.max(1,g.nestGoal); cur = Math.min(tgt,g.nestKills); label = 'Insektennester zerstören'; break;
      case 'survive':  cur = g.t; label = 'Ein Jahr überstehen'; time = true; break;
      case 'bugs':     cur = g.bugKills || 0; label = 'Käfer oder Ameisenlöwen erlegen'; break;
      case 'kills':    cur = c.st.kills; label = 'Insekten besiegen'; break;
      case 'stock':    cur = Math.floor(c.food); label = 'Vorrat anlegen'; break;
      case 'research': cur = Object.values(c.up).reduce((s,v) => s+v, 0); label = 'Forschungsstufen'; break;
    }
    const rg = c.rev && revGoal(g,c,goal); if (rg){ cur = rg[0]; label = rg[1]; }
    const done = g.goalDone[i] || cur >= tgt;
    return {label, cur:done ? tgt : cur, tgt, done, time};
  });
}
function checkGoals(){ goalInfo().forEach((s,i) => { if (s.done) G.goalDone[i] = true; }); }

function colonyStep(c,dt){
  if (c.rev) return revColony(c,dt);
  const g = G, S = g.S, n = c.n;
  n.worker = n.soldier = n.scout = n.nurse = n.digger = n.honey = 0;
  for (const a of c.ants) n[a.type]++;
  if (c.isPlayer && g.steps % 240 === 0 && n.worker < 4 && (!n.worker || (!c.queue.length && c.food < 10))){   // Notbrut: kein Steckenbleiben ohne Arbeiterinnen
    spawnAnt(c,'worker'); if (g.t-(g.lastRescue ?? -99) > 60){ g.lastRescue = g.t; toast('Notbrut: Die Königin zieht aus eigener Kraft Arbeiterinnen auf.','rain'); }
  }
  if (c.queue.length){
    c.hatchT += dt;
    if (c.hatchT >= hatchTime(c,c.queue[0]) && c.ants.length < capOf(c)){
      hatchOne(c); c.hatchT = 0;
    }
  }
  if (c.ants.length < 6 && c.queue.length === 0 && c.food < costOf(c,'worker')){
    c.emerg = (c.emerg || 0) + dt;
    if (c.emerg >= 12){
      c.emerg = 0; spawnAnt(c,'worker'); c.st.born++;
      if (c.isPlayer) toast('Die Königin zieht aus eigenen Reserven eine Arbeiterin auf.');
    }
  } else c.emerg = 0;
  if (c.auto && c.queue.length === 0 && c.food >= costOf(c,'worker')+(S.winter ? 80 : 5) && c.ants.length < capOf(c)) enqueue(c,'worker');
  if (c.nest) nestStep(c,dt);
  if (c.digSlot >= 0){
    const ch = c.chambers[c.digSlot];
    ch.prog += dt*(1+Math.min(n.worker,20)*.12+Math.min(n.digger,15)*.35*CM(c,'digger','dig'));
    if (ch.prog >= (ch.upg ? upgWork(ch) : CHAMBERS[ch.type].work)){
      const was = c.maxHp; c.digSlot = -1;
      if (ch.upg){ ch.upg = false; ch.prog = 0; ch.lvl = chLvl(ch)+1; gainXp(c, XP.upgrade);
        if (c.isPlayer){ toast(CHAMBERS[ch.type].n+' auf Stufe '+ch.lvl+' ausgebaut.','good'); if (ch.lvl === 3 || ch.lvl === 5) toast('Neuer Bonus: '+PERKS[ch.type][ch.lvl === 5 ? 1 : 0],'good'); } }
      else { ch.done = true; gainXp(c, XP.chamber); if (c.isPlayer) toast(CHAMBERS[ch.type].n+' fertig gegraben.','good'); }
      refreshMods(c); c.maxHp = nestMax(c); if (c.maxHp > was) c.hp = Math.min(c.maxHp, c.hp+(c.maxHp-was));
    }
  }
  const fg = chCount(c,'fungus');
  if (fg) addFood(c, .35*fg*M(c,'fungus')*dt);
  if (S.winter && c.ants.length){
    c.food -= c.ants.length*.015*M(c,'winter')*Math.max(.5, 1-.1*chCount(c,'honey'))*Math.max(.4, 1-.03*n.honey*CM(c,'honey','winter'))*TUNE.winterCost*dt;
    if (c.food < 0){
      c.food = 0; c.starve += dt;
      if (c.starve >= 2){
        c.starve = 0;
        const k = Math.max(1, Math.round(c.ants.length*.03));
        for (let i=0;i<k;i++){ const a = c.ants[(rnd()*c.ants.length)|0]; if (!a.dead){ a.dead = true; c.st.lost++; } }
        if (c.isPlayer && g.t-g.lastStarve > 15){ g.lastStarve = g.t; toast('Dein Volk hungert! Ameisen sterben, bis wieder Futter da ist.','danger'); }
      }
    } else c.starve = 0;
  }
  if (c.food > storeCap(c)) c.food = storeCap(c);
  if (g.t - c.lastHit > 8) c.hp = Math.min(c.maxHp, c.hp+3*dt);
  if (n.digger && c.hp < c.maxHp) c.hp = Math.min(c.maxHp, c.hp+n.digger*.8*CM(c,'digger','repair')*dt);   // Gräberinnen reparieren
  if (n.honey && CA(c,'honey','nectar')) addFood(c, n.honey*CA(c,'honey','nectar')*dt);
  if (n.nurse && g.steps % 30 === 0){   // Ammen pflegen Verletzte am Bau
    const h = .015*Math.min(n.nurse,12)*CM(c,'nurse','heal');
    for (const a of c.ants) if (a.hp < a.maxHp && Math.abs(a.x-c.x) < NEST_R+40 && Math.abs(a.y-c.y) < NEST_R+40) a.hp = Math.min(a.maxHp, a.hp+a.maxHp*h);
  }
  rpgStep(c,dt);
  if (c.ai){ c.aiT -= dt; if (c.aiT <= 0){ c.aiT = 1; aiThink(c); } }
}

function enqueue(c,type){
  if (TYPES[type].lv && c.lv < TYPES[type].lv) return false;
  const cost = costOf(c,type);
  if (c.food < cost || c.queue.length >= 12) return false;
  c.food -= cost; c.queue.push(type); return true;
}
function buyUp(c,k){
  const u = UPS.find(u => u.k === k), l = c.up[k];
  if (l >= 3) return false;
  const cost = upCost(u,l), chit = c.mat ? upChit(l) : 0;
  if (c.food < cost || (c.mat && c.mat.chit < chit)) return false;
  c.food -= cost; if (c.mat) c.mat.chit -= chit; c.up[k]++;
  if (k === 'armor') for (const a of c.ants){ const m = antMaxHp(c,a.type); a.hp *= m/a.maxHp; a.maxHp = m; }
  return true;
}
function startDig(c,i,type){
  if (c.digSlot >= 0 || !slotOpen(c,i)) return false;
  const cost = chamberCost(c,type);
  if (c.food < cost) return false;
  c.food -= cost; c.chambers[i] = {type, done:false, prog:0}; c.digSlot = i;
  return true;
}
function fillChamber(c,i){
  const ch = c.chambers[i];
  if (!ch || ch.type === 'queen') return false;
  if (!c.nest && SLOTS.some((s,j) => s.p === i && c.chambers[j])) return false;
  if (!ch.done){ c.digSlot = -1; c.chambers[i] = null; c.food = Math.min(storeCap(c), c.food+Math.round(chamberCost(c,ch.type)*.5)); if (c.mat) c.mat.soil += Math.round(roomSoil(c,ch.type)*.5); }
  else c.chambers[i] = null;
  c.maxHp = nestMax(c); c.hp = Math.min(c.hp, c.maxHp);
  return true;
}

function antStep(a,dt){
  if (a.c.rev) return revAntStep(a,dt);
  const c = a.c, T = TYPES[a.type], g = G;
  a.age += dt;
  if (a.age > a.life){ a.dead = true; if (a.carry) dropCrumb(a.x,a.y,a.carry); return; }
  if (a.cd > 0) a.cd -= dt;
  const spd = T.spd*.82*(1+.12*c.up.legs)*M(c,'spd')*CM(c,a.type,'spd')*(a.type === 'scout' && c.buff && c.buff.scout > 0 ? actPow(c,'scout') : 1)*g.S.spd*(g.rain.on ? .75 : 1)*TUNE.antSpeed;
  const dmg = T.dmg*(1+.35*c.up.jaw)*M(c,'dmg')*CM(c,a.type,'dmg')*(1+CA(c,a.type,'vet')*(a.rk||0))*(a.type === 'worker' ? M(c,'wdmg') : 1);
  if (a.type === 'soldier') soldierAI(a,dmg);
  else {
    if (a.cd <= 0){
      const e = nearestEnemy(a,9);
      if (e){ hit(a,e,dmg); a.cd = .7; }
      else { const s = nearSpider(a,14), b = s ? null : nearBug(a,7); if (s){ hitSpider(a,s,dmg); a.cd = .7; } else if (b){ hitBug(a,b,dmg); a.cd = .7; } }
    }
    if (a.type === 'worker') workerAI(a); else if (a.type === 'scout') scoutAI(a); else homeAI(a, T.home);
  }
  a.ph += spd*dt*.6;
  move(a, spd*dt);
}

function deliver(a){
  if (a.c.rev) return enter(a);   // Futter geht erst durch die Gänge zur Königin
  const c = a.c, g = G;
  if (a.carry){
    let amt = a.carry*(a.ck === 'leaf' ? M(c,'leaf') : a.ck === 'aphid' ? M(c,'aphid') : 1);
    if (c.ai && !g.demo) amt *= c.lvl;
    addFood(c,amt); c.st.gathered += amt; gainXp(c, amt*XP.food); if (c.mat && rnd() < .05) c.mat.chit += 1; a.carry = 0; a.ck = null;
  }
  a.state = 0; a.str = 1; a.a += Math.PI;
}

// Ammen, Gräberinnen, Honigtöpfe: bleiben in Reichweite des Baus
function homeAI(a,r){
  const c = a.c, d = Math.hypot(c.x-a.x, c.y-a.y);
  if (d > r) steerTo(a, c.x, c.y, .25); else wander(a, a.type === 'honey' ? .15 : .5);
}
function workerAI(a){
  const c = a.c;
  if (!c.rev && G.t-c.lastHit < 6 && Math.hypot(c.x-a.x,c.y-a.y) < 160){
    const e = nearestEnemy(a,60) || nearBug(a,60);
    if (e){ steerTo(a,e.x,e.y,.35); return; }
  }
  if (a.state === 0){
    deposit(c.homeP,a,c.rev ? .9977 : .9965);
    const f = nearFood(a.x,a.y,34*(1+qKr(c,'gather')));
    if (f){
      steerTo(a,f.x,f.y,.35);
      if (Math.hypot(f.x-a.x,f.y-a.y) < f.r+3 && f.laub > 0 && c.rev) gRaeumen(a,f);
      else if (Math.hypot(f.x-a.x,f.y-a.y) < f.r+3){
        const take = Math.min(f.amount, (c.rev ? REV.load*stF(a.sp)*kLast(a) : TYPES.worker.carry)+c.up.crop+carryAdd(c)+CA(c,'worker','carry'));
        if (take >= 1){ f.amount -= take; a.carry = take; a.ck = f.kind; tuSag(a,'auf','food'); a.state = 1; a.str = 1; if (c.rev) a.tu.dreh = 1; else a.a += Math.PI; }
      }
    } else if (!follow(a,c.foodP)) wander(a,.5);
  } else {
    deposit(c.foodP,a,c.rev ? .9977 : .9965);
    const d = Math.hypot(c.x-a.x,c.y-a.y);
    if (d < 110) steerTo(a,c.x,c.y,.3);
    else { if (!follow(a,c.homeP)) wander(a,.35); steerTo(a,c.x,c.y,.035); }
    if (d < NEST_R) deliver(a);
  }
}

function scoutAI(a){
  const c = a.c;
  if (a.state === 0){
    deposit(c.homeP,a,.997);
    const f = nearFood(a.x,a.y,70);
    if (f && f.amount > 8){
      steerTo(a,f.x,f.y,.3);
      if (Math.hypot(f.x-a.x,f.y-a.y) < f.r+4){ a.state = 1; a.str = 1; a.a += Math.PI; }
    } else {
      wander(a,.45);
      if (Math.hypot(c.x-a.x,c.y-a.y) < 220) steerTo(a, a.x*2-c.x, a.y*2-c.y, .03);
    }
  } else {
    deposit(c.foodP,a,.9985);
    follow(a,c.homeP);
    steerTo(a,c.x,c.y,.12);
    if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) deliver(a);
  }
}

function soldierAI(a,dmg){
  const c = a.c, g = G;
  const e = nearestEnemy(a,70), s = nearSpider(a,80);
  let t = e, td = e ? Math.hypot(e.x-a.x,e.y-a.y) : 1e9;
  if (s){ const sd = Math.hypot(s.x-a.x,s.y-a.y); if (sd < td){ t = s; td = sd; } }
  const b = nearBug(a, c.rally ? 60 : 85);
  if (b && Math.hypot(b.x-a.x,b.y-a.y)-b.r < td){
    steerTo(a,b.x,b.y,.4);
    if (Math.hypot(b.x-a.x,b.y-a.y) < b.r+9 && a.cd <= 0){ hitBug(a,b,dmg); a.cd = .6; }
    return;
  }
  if (t){
    steerTo(a,t.x,t.y,.4);
    if (td < (t === s ? (s.kind === 'pit' ? 24*(s.big || 1) : s.kind === 'beetle' ? 20 : 16) : 10) && a.cd <= 0){
      if (t === s) hitSpider(a,s,dmg); else hit(a,t,dmg);
      a.cd = .6;
    }
    return;
  }
  const ns = nearNest(a, 70);
  if (ns){
    const d = Math.hypot(ns.x-a.x,ns.y-a.y);
    steerTo(a,ns.x,ns.y,.3); if (d < 34){ wander(a,.6); if (a.cd <= 0){ hitNest(a,ns,dmg); a.cd = .6; } }
    return;
  }
  for (const o of g.colonies){
    if (o === c || !o.alive) continue;
    const d = Math.hypot(o.x-a.x,o.y-a.y);
    if (d < NEST_R+10){
      steerTo(a,o.x,o.y,.3); wander(a,.6);
      if (a.cd <= 0){
        if (!(o.buff && o.buff.wall > 0)) o.hp -= dmg*.4*TUNE.nestDmg; o.lastHit = g.t; a.cd = .6;
        if (o.isPlayer && g.t-g.lastWarn > 12){ g.lastWarn = g.t; toast(c.name+' greifen deinen Bau an!','danger'); }
      }
      return;
    }
  }
  if (c.rally){
    const d = Math.hypot(c.rally.x-a.x,c.rally.y-a.y);
    if (d > 30){ steerTo(a,c.rally.x,c.rally.y,.15); wander(a,.25); } else wander(a,.9);
  } else {
    if (Math.hypot(c.x-a.x,c.y-a.y) > 120) steerTo(a,c.x,c.y,.12);
    wander(a,.45);
  }
}

function spiderStep(s,dt){
  const g = G; if (wHalt(s,dt)) return;
  if (s.boss){ const p = g.colonies[0], d = Math.hypot(p.x-s.x,p.y-s.y);
    if (d < NEST_R+8){ invade(p,'spider',0,s.hp,s.maxHp,true); p.rev.waveOn = true; s.gone = true; return; }
    if (!nearestEnemy({x:s.x,y:s.y,c:null},15,true)){ steerTo(s,p.x,p.y,.2); s.ph += 34*dt*.25; move(s,34*dt); return; } }
  if (s.cd > 0) s.cd -= dt;
  if (s.eat > 0){ s.eat -= dt; return; }
  const t = nearestEnemy({x:s.x,y:s.y,c:null},150*qSicht(),true);
  let spd = 20;
  if (t){
    steerTo(s,t.x,t.y,.2); spd = 34;
    if (Math.hypot(t.x-s.x,t.y-s.y) < 16 && s.cd <= 0){
      t.hp -= wTeilen(t, TUNE.spiderBite*(t.c ? M(t.c,'spdr') : 1)); s.cd = 1.1; s.bisT = G.t; kHieb(s,t); fxHit(t.x,t.y,'#e0573f');
      if (t.hp <= 0 && !t.dead){ t.dead = true; t.c.st.lost++; s.eat = 3; if (t.carry) dropCrumb(t.x,t.y,t.carry); }
    }
  } else wander(s,.3);
  for (const c of g.colonies){ if (c.alive && !s.boss && Math.hypot(c.x-s.x,c.y-s.y) < 90) steerTo(s, s.x*2-c.x, s.y*2-c.y, .15); }
  s.ph += spd*dt*.25;
  move(s, spd*dt);
}

// Laufkäfer: frisst Futterstellen leer, beißt nur zurück, wenn Ameisen ihn bedrängen
function beetleStep(s,dt){
  const g = G; if (wHalt(s,dt)) return;
  if (s.cd > 0) s.cd -= dt;
  let food = null, fd = 260;
  for (const f of g.foods){ if (f.regen || f.amount < 1) continue; const d = Math.hypot(f.x-s.x,f.y-s.y); if (d < fd){ fd = d; food = f; } }
  let spd = 14;
  if (food){ if (fd > 12){ steerTo(s,food.x,food.y,.15); spd = 18; } else { spd = 0; food.amount -= 5*dt; } }
  else wander(s,.25);
  const t = nearestEnemy({x:s.x,y:s.y,c:null},20,true);
  if (t && s.cd <= 0){ t.hp -= TUNE.spiderBite*.8*(t.c ? M(t.c,'spdr') : 1); s.cd = 1.4; s.bisT = G.t; kHieb(s,t); fxHit(t.x,t.y,'#e0573f');
    if (t.hp <= 0 && !t.dead){ t.dead = true; t.c.st.lost++; fxDeath(t.x,t.y,t.c.color,t.sp || t.c.spKey,t.type,t.a); if (t.carry) dropCrumb(t.x,t.y,t.carry); } }
  for (const c of g.colonies){ if (c.alive && Math.hypot(c.x-s.x,c.y-s.y) < 90) steerTo(s, s.x*2-c.x, s.y*2-c.y, .15); }
  s.ph += spd*dt*.3;
  if (spd) move(s, spd*dt);
}
// Ameisenlöwe: Trichter zieht Ameisen hinein, unten wird gebissen
const PIT_R = 30;
const pitR = s => PIT_R*(s.big || 1);
function pitStep(s,dt){
  const g = G, R0 = pitR(s); if (g.S && g.S.winter) return;
  s.ph += dt;
  if (s.big){   // Riesen-Ameisenlöwe: der Trichter wächst, Sandwürfe treffen Ameisen am Rand
    s.big = Math.min(3.4, s.big+dt*.0024); s.cd -= dt;
    if (s.cd <= 0){ const near = g.colonies[0].ants.filter(a => !a.inn && !a.dead && Math.hypot(a.x-s.x,a.y-s.y) < R0+75);
      if (near.length){ s.cd = 5; const t = near[(rnd()*near.length)|0]; fxDust(t.x,t.y,14,24); fxRing(t.x,t.y,'#e8cf98');
        for (const a of near) if (Math.hypot(a.x-t.x,a.y-t.y) < 26){ a.hp -= 9; const d = Math.hypot(s.x-a.x,s.y-a.y) || 1; const nx = a.x+(s.x-a.x)/d*14, ny = a.y+(s.y-a.y)/d*14; if (!blocked(nx,ny)){ a.x = nx; a.y = ny; } if (a.hp <= 0){ a.dead = true; a.c.st.lost++; fxDeath(a.x,a.y,a.c.color,a.sp || a.c.spKey,a.type,a.a); } } } }
    for (const f of g.foods) if (!f.regen && Math.hypot(f.x-s.x,f.y-s.y) < R0*.8) f.amount -= 6*dt;
  }
  for (const c of g.colonies){ if (!c.alive) continue;
    for (const a of c.ants){ if (a.dead || a.inn || (a.sp && NATUR[a.sp].fx.jump)) continue;
      const dx = s.x-a.x, dy = s.y-a.y, d = Math.hypot(dx,dy); if (d > R0) continue;
      const pull = (1-d/R0)*26*dt + 4*dt; a.x += dx/(d||1)*Math.min(pull, d); a.y += dy/(d||1)*Math.min(pull, d);
      if (d < 9*(s.big || 1)){ a.hp -= 14*dt*(M(c,'spdr')); if (a.hp <= 0){ a.dead = true; c.st.lost++; g.stat.pit = (g.stat.pit||0)+1; fxDeath(a.x,a.y,c.color,a.sp || c.spKey,a.type,a.a); if (a.carry) dropCrumb(a.x,a.y,a.carry); s.hp = Math.min(s.maxHp, s.hp+8); } }
    } }
}

function killColony(c){
  const g = G;
  c.alive = false; c.hp = 0;
  for (const a of c.ants) a.dead = true;
  c.ants = []; c.queue = []; c.rally = null;
  makeFood(c.x+30, c.y, 'carcass', Math.round(150+c.food*.5));
  for (const o of g.colonies) if (o.rally && o.rally.col === c) o.rally = null;
  if (!c.isPlayer) toast('Die Königin der '+c.name+' ist gefallen.','good');
}

function aiThink(c){
  const g = G, S = g.S;
  const n = {...c.n};
  for (const q of c.queue) n[q]++;
  const pop = c.ants.length + c.queue.length;
  const reserve = S.winter ? 60 : (S.i === 2 && g.seasons ? 40 : 0);
  if (c.digSlot < 0 && !c.plan){
    if (pop >= capOf(c)-6) c.plan = 'brood';
    else if (c.food >= storeCap(c)*.75) c.plan = 'store';
    else if (g.t > 120 && chCount(c,'fungus') < 2 && rnd() < .03) c.plan = 'fungus';
    else if (g.t > 240 && chCount(c,'guard') < 1 && rnd() < .02) c.plan = 'guard';
  }
  if (c.plan){
    const i = c.chambers.findIndex((ch,j) => slotOpen(c,j));
    if (i < 0 || c.digSlot >= 0) c.plan = null;
    else if (startDig(c,i,c.plan)) c.plan = null;
  }
  const saving = c.plan && g.t-c.lastHit >= 5 && n.worker >= 8;
  const popMax = g.demo ? 999 : 24 + TUNE.aiGrow*c.lvl*g.t/60;   // Gegner wachsen planbar mit der Spielzeit, kein Davonlaufen
  if (!saving && c.queue.length < 2 && pop < Math.min(capOf(c), popMax)){
    let type = 'worker';
    if (n.scout < 2) type = 'scout';
    else if (n.soldier < pop*c.sold || g.t-c.lastHit < 5) type = 'soldier';
    else if (n.worker >= 14 && c.lv >= TYPES.nurse.lv && n.nurse < 4) type = 'nurse';
    else if (n.worker >= 16 && c.lv >= TYPES.digger.lv && n.digger < 3) type = 'digger';
    else if (n.worker >= 18 && c.lv >= TYPES.honey.lv && n.honey < 4) type = 'honey';
    if (c.food >= costOf(c,type)+reserve) enqueue(c,type);
  }
  if (c.food > 140+reserve && rnd() < .3){
    const opts = UPS.filter(u => c.up[u.k] < 3 && upCost(u,c.up[u.k]) <= c.food-60);
    if (opts.length) buyUp(c, opts[(rnd()*opts.length)|0].k);
  }
  if (c.rally && (n.soldier < 4 || (c.rally.col && !c.rally.col.alive) || g.t-c.lastHit < 3 || S.winter)) c.rally = null;
  if (!c.rally && !S.winter && n.soldier >= c.attackAt && g.t > (g.demo ? 60 : c.grace) && rnd() < .25){
    const others = g.colonies.filter(o => o !== c && o.alive);
    if (!others.length){ const n = g.nests.slice().sort((p,q) => Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y))[0]; if (n) c.rally = {x:n.x, y:n.y, col:null}; return; }
    let tgt = others.sort((p,q) => Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y))[0];
    const pl = others.find(o => o.isPlayer);
    if (pl && rnd() < .55) tgt = pl;
    c.rally = {x:tgt.x, y:tgt.y, col:tgt};
    if (tgt.isPlayer) toast(c.name+' sammeln Soldatinnen für einen Angriff auf dich.','danger');
  }
}

// ---------- rendering: surface ----------
const $ = id => document.getElementById(id);
const cv = $('world'), ctx = cv.getContext('2d');
const mini = $('mini'), mctx = mini.getContext('2d');
