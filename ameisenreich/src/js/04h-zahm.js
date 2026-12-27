// ---------- Zähmen, Blütenduft und unbekannte Larven ----------
// Ablauf: Tier taucht irgendwo auf → schwächen (Fahne, grüner Bereich) → Lieblingsfutter → Duftspur bis zum Nest → Karte.
// Zustand je Level: G.zz. Das wilde Tier ist ein bug mit b.z, damit Kampf, Nebel und Sprites mitlaufen. ph: 1 wild, 2 erschöpft, 3 folgt der Spur, 4 flieht
const ZAB = 20, LAB = 25;   // ab diesen Leveln
const ZT = {zone:[.34,.24,.16,.10], futter:[3,6,10,16], dauer:[20,15,11,8], reakt:[5,4,3.2,2.6], jaeger:[0,1,2,3], kampf:[60,60,60,60], ruhe:100, stueck:260, takt:[70,60], bleibt:260, lump:6};
const LT = {futter:[20,40,75,120], level:[1,1,2,3], max:3, takt:[170,90]};
const zLv = () => elAn() ? cards.won : G.opts.level;   // in der Unendlichkeit zählt, was man schon freigeschaltet hat
const zAn = () => !!(G && (G.opts.mode === 'story' || elAn()) && G.cfg.story && zLv()+1 >= ZAB && G.colonies[0].rev), lAn = () => zAn() && zLv()+1 >= LAB;
const zGross = sp => ({'groß':1, riesig:1})[NATUR[sp].gr] || 0, zGr = sp => ({klein:.95, mittel:1.25, 'groß':1.65, riesig:2.1})[NATUR[sp].gr];
const zBedarf = sp => ZT.futter[NATUR[sp].r]+2*zGross(sp), zMag = sp => ZFAM[SPECIES[sp].zahm].mag;
const ZCHIT = {r:[0,2,4,7], gr:{'groß':1, riesig:3}}, zChit = sp => isZ(sp) ? ZCHIT.r[NATUR[sp].r]+(ZCHIT.gr[NATUR[sp].gr] || 0) : 0;   // Chitin beim Einzug: je seltener und größer, desto mehr
const zFrisch = () => ({next:35+rnd()*25, blt:[], bt:5, lar:[], lt:60+rnd()*60, gr:0, duft:1, neu:[], n:0});
const zz = () => G.zz || (G.zz = zFrisch());
const zWild = () => G.bugs.find(b => b.z && b.hp > 0) || null;
const zRar = () => { const r = rnd(); return r < .78 ? 0 : r < .95 ? 1 : r < .99 ? 2 : 3; };   // 78/17/4/1

// Wegekarte auf der Oberfläche: Abstand jedes Feldes zum Ziel, um Steine herum
function zWeg(key,x,y){
  const g = G, C = g.zweg || (g.zweg = {}); let k = key+'.'+((x/CELL)|0)+'.'+((y/CELL)|0); if (g.uw && key.startsWith('erbe')) key = k = 'erbe'+((x/CELL)|0)+'.'+((y/CELL)|0); if (C[key] && C[key].k === k) return C[key].d; const ende = !g.uw ? 1e9 : key.startsWith('erbe') ? 1500 : 9000; if (g.uw){ const A = Object.keys(C).filter(q => q !== 'nest'); if (A.length > 7) delete C[A[0]]; }   // endlose Welt: jedes Ziel behält seine Karte, die älteste fliegt raus
  const W = g.GW, H = g.GH, d = new Int32Array(W*H).fill(-1), B = [[]], s = gi(x,y); d[s] = 0; B[0].push(s);
  const eng = i => g.obst[i-1] || g.obst[i+1] || g.obst[i-W] || g.obst[i+W];
  for (let q=0;q<B.length && q < ende;q++){ const L = B[q]; if (!L) continue; for (const i of L){ if (d[i] !== q) continue; const cx = i%W, cy = (i/W)|0;
    for (let dy=-1;dy<2;dy++) for (let dx=-1;dx<2;dx++){ if (!dx && !dy) continue; const nx = cx+dx, ny = cy+dy; if (nx < 1 || ny < 1 || nx >= W-1 || ny >= H-1) continue; const n = ny*W+nx; if (g.obst[n] || (dx && dy && (g.obst[cy*W+nx] || g.obst[ny*W+cx]))) continue;
      const v = q+(dx && dy ? 14 : 10)+(eng(n) ? 12 : 0); if (d[n] < 0 || v < d[n]){ d[n] = v; (B[v] = B[v] || []).push(n); } } } B[q] = null; }
  C[key] = {k,d}; return d;
}
const zDist = (d,x,y) => { const v = d[gi(x,y)]; return v < 0 ? -1 : v*CELL/10; };
function zSchritt(o,d,dist){   // ein Stück entlang der Wegekarte
  const W = G.GW, i = gi(o.x,o.y); let b = -1, bv = d[i] < 0 ? 1e9 : d[i];
  for (const n of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1]) if (d[n] >= 0 && d[n] < bv && !(n%W !== i%W && ((n/W)|0) !== ((i/W)|0) && (G.obst[((i/W)|0)*W+n%W] || G.obst[((n/W)|0)*W+i%W]))){ bv = d[n]; b = n; }
  if (b < 0) return false; const tx = G.x0+(b%W+.5)*CELL, ty = G.y0+(((b/W)|0)+.5)*CELL, w = Math.atan2(ty-o.y,tx-o.x); o.a += Math.max(-.35,Math.min(.35,angDiff(o.a,w)));
  const nx = o.x+Math.cos(w)*dist, ny = o.y+Math.sin(w)*dist; if (!blocked(nx,ny)){ o.x = nx; o.y = ny; } else { o.x = tx; o.y = ty; } return true;
}
function frei2(a,dist){   // fliegen und springen: Steine zählen nicht, nur der Kartenrand
  a.x = Math.max(G.x0+6,Math.min(G.x0+G.W-6,a.x+Math.cos(a.a)*dist)); a.y = Math.max(G.y0+6,Math.min(G.y0+G.H-6,a.y+Math.sin(a.a)*dist)); if (!drin(a.x,a.y,8)) a.a += 1.6; }

// ---------- Fähigkeiten der gezähmten Arten ----------
const nahBrut = (c,i) => queenTiles(c).some(q => tdist(q,i) < 4) || zTiles(c,BRUT).some(q => tdist(q,i) < 4);
function zTreffer(c,a,u,dmg){   // Treffer im Nest
  const f = NATUR[a.sp].fx; a.lt = G.t; if (isZ(a.sp)) kTreffer(c,a,u,dmg); zuTreffer(c,a,u,dmg);
  if (f.wolke) for (const o of c.rev.inv) if (o !== u && o.hp > 0 && tdist(o.inn.i,u.inn.i) < 2) invHit(c,a,o,dmg,true);
  if (f.wurf && !u.king && G.t-(a.wt ?? -99) > f.wurf){ a.wt = G.t; const m = flow(c,'ent',[ENT0()]); let i = u.inn.i; for (let k=0;k<2;k++){ const n = nb4(i).find(j => m[j] >= 0 && m[j] < m[i]); if (n === undefined) break; i = n; } u.inn = {i, j:i, t:1}; u.stun = Math.max(u.stun || 0,.4); }
}
let zNeben = false;
function zTrifft(a,b,dmg){   // Treffer draußen
  const f = NATUR[a.sp] && NATUR[a.sp].fx; if (!f || zNeben) return; a.lt = G.t; if (isZ(a.sp)) kTreffer(a.c,a,b,dmg); zuTreffer(a.c,a,b,dmg);
  if (f.wolke){ zNeben = true; for (const o of G.bugs.slice()) if (o !== b && o.hp > 0 && !o.z && Math.hypot(o.x-b.x,o.y-b.y) < 26) hitBug(a,o,dmg); zNeben = false; }
  if (f.wurf && !b.king && !b.z && G.t-(a.wt ?? -99) > f.wurf){ a.wt = G.t; const w = Math.atan2(b.y-a.y,b.x-a.x), x = b.x+Math.cos(w)*34, y = b.y+Math.sin(w)*34; if (!blocked(x,y)){ b.x = x; b.y = y; } }
}
function zSchutz(a,d){
  const f = NATUR[a.sp] && NATUR[a.sp].fx; if (!f) return d; if (a.tot > G.t) return 0; d = zuBiss(a,kGebissen(a,d)); if (!d) return 0; d = qSchutz(a,d);
  if (!a.inn && f.flug) d *= .5;
  if (f.tot && a.hp-d < a.maxHp*.3 && G.t-(a.tot || -99) > 20){ a.tot = G.t+f.tot; return 0; }
  return d;
}
function zEinzug(c,sp){   // Gezähmte legen keine Eier bei der Königin: sie kommen von draußen und ziehen ein
  nimm(c,broodCost(sp)); c.mat.chit -= zChit(sp); const a = revAnt(c,sp,ENT0()), p = edgeSpot(c); a.inn = null; a.x = p.x; a.y = p.y; a.a = Math.atan2(c.y-p.y,c.x-p.x); c.st.born++; c.rev.eggT = REV.eggT; return a; }

// ---------- Wildes Tier ----------
function zNeu(sp){   // rein zufällig irgendwo auf der Karte
  const c = G.colonies[0], d = zWeg('nest',c.x,c.y), p = findFree(rnd,200,(x,y) => zDist(d,x,y) > 150); if (!p) return null; const N = NATUR[sp], I = ZFAM[N.zahm].ins, hp = Math.round((140+N.hp*3)*(1+.35*N.r));
  const b = addBug({k:I,T:0,x:p.x,y:p.y}); Object.assign(b,{n:null, x:p.x, y:p.y, hp, maxHp:hp, r:9*zGr(sp), z:{sp, r:N.r, ph:1, t:0, kt:0, f:0, seg:[]}}); return b;
}
const zHi = z => .08+ZT.zone[z.r];
const zTempo = z => ZT.zone[z.r]/ZT.reakt[z.r];   // Anteil Leben je Sekunde: auch ein großes Heer lässt genug Zeit zum Zurückziehen
function zSchaden(b,d){ const k = Math.min(d, Math.max(0,b.z.bud ?? 0)); b.z.bud = (b.z.bud ?? 0)-k; return k; }
function zVerloren(b){ const c = G.colonies[0]; zFahne(b,false); toast(SPECIES[b.z.sp].n+' ist gestorben. Zieh deine Kriegerinnen früher zurück.','danger'); b.z.ph = 4; }
function zFahne(b,an){ const c = G.colonies[0]; if (an){ b.z.fahne = true; c.rally = {x:b.x,y:b.y,col:null}; } else { if (b.z.fahne) c.rally = null; b.z.fahne = false; } }
function zTier(b,dt){
  const g = G, z = b.z, c = g.colonies[0], N = NATUR[z.sp]; z.t += dt; z.bud = Math.min(b.maxHp*zTempo(z)*.4,(z.bud || 0)+b.maxHp*zTempo(z)*dt); const sp0 = Math.min(46,N.spd); let v = 0;
  if (z.ph === 4){ v = 62; z.weg = (z.weg || 0)+dt; steerTo(b,b.x*2-c.x,b.y*2-c.y,.2); b.ph += v*dt*.3; frei2(b,v*dt); if (z.weg > 7) b.hp = -1; return; }
  if (z.ph === 1){
    if (z.fahne && c.rally){ c.rally.x = b.x; c.rally.y = b.y; }
    const h = b.hp/b.maxHp, ruhe = g.t-(b.lh ?? -99), t = nearestEnemy({x:b.x,y:b.y,c:null},b.r+12,true);
    if (ruhe < 4){ z.kt += dt; if (t && !t.dead){ steerTo(b,t.x,t.y,.2); if (b.cd <= 0){ b.cd = 1.2; bite(b,t,3+N.dmg*.4); } } else v = sp0*.4; }
    else { v = sp0*.45; wander(b,.4); if (h > zHi(z)) b.hp = Math.min(b.maxHp,b.hp+b.maxHp*.012*dt); }
    if (h <= zHi(z) && ruhe > 1.5 && !z.fahne){ z.ph = 2; z.rt = ZT.ruhe; toast(SPECIES[z.sp].n+' ist erschöpft. Bring ihr Lieblingsfutter.','good'); sfx('thud',.4); return; }
    if (z.kt > ZT.kampf[z.r] || z.t > ZT.bleibt){ const k = z.kt > 5; zFahne(b,false); z.ph = 4; if (z.seen) toast(k ? 'Der Kampf dauerte zu lange. '+SPECIES[z.sp].n+' flieht.' : SPECIES[z.sp].n+' ist weitergezogen.','rain'); return; }
  } else if (z.ph === 2){
    z.rt -= dt; if (z.rt <= 0){ z.ph = 1; z.t = Math.min(z.t,ZT.bleibt-90); z.kt = 0; z.f = 0; b.hp = b.maxHp*.7; toast(SPECIES[z.sp].n+' hat sich erholt und ist wieder wild.','danger'); return; }
    if (z.f >= zBedarf(z.sp)){ z.ph = 3; z.wart = 0; z.seg = []; b.hp = b.maxHp*.7; for (let i=0;i<ZT.jaeger[z.r];i++) z.jag = (z.jag || 0)+1; z.jt = g.t+8; toast(SPECIES[z.sp].n+' vertraut dir. Lege eine Duftspur zum Nest.','good'); sfx('thud',.5); return; }
  } else {
    const d = zWeg('nest',c.x,c.y), D = zDist(d,b.x,b.y); z.seg = z.seg.filter(s => s.end > g.t && s.bis < D-2);
    if (z.jag > 0 && g.t >= z.jt){ z.jag--; z.jt = g.t+10; zJaeger(b); }
    if (Math.hypot(c.x-b.x,c.y-b.y) < NEST_R+10) return zFertig(b);
    if (z.seg.length){ z.wart = 0; v = Math.max(24,Math.min(50,zStueck()/(ZT.dauer[z.r]*.7))); b.ph += v*dt*.3; if (!zSchritt(b,d,v*dt)) frei2(b,v*dt); return; }
    z.wart += dt; if (z.wart > 60){ z.ph = 2; z.rt = 60; z.f = Math.floor(zBedarf(z.sp)/2); toast('Ohne Duftspur verliert '+SPECIES[z.sp].n+' das Vertrauen. Füttere noch einmal nach.','danger'); }
  }
  b.idle = !v; if (v){ b.ph += v*dt*.3; bugMove(b,v*dt); }
}
const zStueck = () => ZT.stueck*(1+qE(G.colonies[0],'r','t'));
const zBlueten = b => { const c = G.colonies[0], D = zDist(zWeg('nest',c.x,c.y),b.x,b.y), l = b.z.seg.reduce((m,s) => Math.min(m,s.bis),D); return Math.max(0,Math.ceil((l-NEST_R)/zStueck())); };   // noch nötig bis zum Nest
function zBluete(b){   // eine Blüte legen: verlängert die Spur um ein Stück, verfliegt nach wenigen Sekunden
  const Z = zz(), c = G.colonies[0], z = b.z; if (z.ph !== 3 || Z.duft < 1 || !zBlueten(b)) return false; Z.duft--;
  const von = z.seg.reduce((m,s) => Math.min(m,s.bis), zDist(zWeg('nest',c.x,c.y),b.x,b.y)); z.seg.push({von, bis:Math.max(0,von-zStueck()), end:G.t+ZT.dauer[z.r]}); sfx('click',.2); return true;
}
function zJaeger(b){ for (let k=0;k<30;k++){ const w = rnd()*6.283, x = b.x+Math.cos(w)*170, y = b.y+Math.sin(w)*170; if (blockedR(x,y,12)) continue; const j = addBug({k:'earwig',T:0,x,y}); Object.assign(j,{n:null, od:9999, jagd:true}); toast('Ein Räuber hat es auf dein Tier abgesehen. Schütze es mit der Fahne.','danger'); return; } }
function zJagd(b,dt){
  const w = zWild(); if (!w || w.z.ph !== 3){ b.hp = -1; return; }
  const t = nearestEnemy({x:b.x,y:b.y,c:null},18,true), hart = G.t-(b.lh ?? -99) < 3;
  if (t && hart){ steerTo(b,t.x,t.y,.3); if (b.cd <= 0){ b.cd = 1; bite(b,t,INSECTS.earwig.dmg); } return; }
  steerTo(b,w.x,w.y,.25); if (Math.hypot(w.x-b.x,w.y-b.y) < w.r+9){ if (b.cd <= 0){ b.cd = 1.4; w.hp -= w.maxHp*.015; fxHit(w.x,w.y,'#e0573f'); if (w.hp <= 0) zVerloren(w); } return; }
  b.ph += 9*dt; bugMove(b,36*dt);
}
function zFertig(b){
  const Z = zz(), sp = b.z.sp, g = giveCard(sp); saveCards(); Z.neu.push(g); Z.n++; dayRoll(); misAdd('zahm',1); saveNek(); tat('zahm'); b.hp = -1; b.z.ph = 4; zFahne(b,false); fxDust(b.x,b.y,10,20); fxRing(b.x,b.y,'#8fe07a'); sfx('thud',.7);
  toast(SPECIES[sp].n+(g.neu ? ' ist gezähmt! Neue Karte in deiner Sammlung.' : ' ist gezähmt! Noch eine Karte dazu.'),'good');
}

// ---------- Botinnen: holen Lieblingsfutter, Blüten und Larven ----------
function zBoten(){
  const g = G, c = g.colonies[0], Z = zz(), w = zWild(), frei = c.ants.filter(a => a.sp && a.task === 'sammeln' && !a.inn && !a.dead && !a.bote && !a.carry); if (!frei.length) return;
  const J = c.ants.filter(a => a.bote && !a.dead).map(a => a.bote), nah = (x,y) => { let b = -1, bd = 1e9; frei.forEach((a,i) => { const d = Math.hypot(a.x-x,a.y-y); if (d < bd){ bd = d; b = i; } }); return b < 0 ? null : frei.splice(b,1)[0]; };
  const gib = (o,k) => { if (J.some(j => j.o === o)) return; const a = nah(o.x,o.y); if (a) a.bote = {k,o,p:0}; };
  for (const l of Z.lar) if (seen(l.x,l.y) && cards.lar.length+J.filter(j => j.k === 'larve').length < LT.max) gib(l,'larve');
  for (const f of Z.blt) if (seen(f.x,f.y)) gib(f,'bluete');
  if (w && w.z.ph === 2 && w.z.ruf){ let n = Math.min(6, zBedarf(w.z.sp)-w.z.f)-J.filter(j => j.k === 'futter').length; while (n-- > 0){ const a = nah(w.x,w.y); if (!a) break; a.bote = {k:'futter',o:w,p:0}; } }
}
const zQuelle = (w,x,y) => { const m = zMag(w.z.sp); let b = null, bd = 1e9; for (const f of G.foods) if (f.kind === m && f.amount >= 1){ const d = Math.hypot(f.x-x,f.y-y); if (d < bd){ bd = d; b = f; } } return b; };
function zBote(a,spd,dt){
  const c = a.c, B = a.bote, Z = zz(), aus = () => { a.bote = null; a.state = a.carry ? 1 : 0; a.str = 1; }, zu = (o,key,r) => { if (Math.hypot(o.x-a.x,o.y-a.y) < r) return true; if (Math.hypot(o.x-a.x,o.y-a.y) < 24 || !zSchritt(a,zWeg(key,o.x,o.y),spd*dt)){ steerTo(a,o.x,o.y,.6); move(a,spd*dt); } return false; };
  B.t = (B.t || 0)+dt; if (B.t > 150) return aus();
  if (B.k === 'futter'){ const w = B.o; if (w.hp <= 0 || w.z.ph !== 2) return aus();
    if (!B.p){ const f = B.f && B.f.amount >= 1 ? B.f : B.f = zQuelle(w,w.x,w.y); if (!f) return aus(); if (zu(f,'f'+f.seed,f.r+5)){ const n = Math.min(ZT.lump,f.amount); f.amount -= n; a.carry = n; a.ck = f.kind; B.p = 1; } return; }
    if (zu(w,'wild',w.r+8)){ a.carry = 0; a.ck = null; w.z.f++; w.z.rt += 12; w.z.herz = G.t; a.bote = null; a.state = 0; a.str = 1; } return; }
  if (!B.p){ const L = B.k === 'larve' ? Z.lar : Z.blt, i = L.indexOf(B.o); if (i < 0) return aus(); if (zu(B.o,'b'+Math.round(B.o.x)+'.'+Math.round(B.o.y),9)){ L.splice(i,1); B.p = 1; B.t = 0; } return; }
  if (zu(c,'nest',NEST_R)){ if (B.k === 'bluete'){ Z.duft = Math.min(20,Z.duft+1); fxRing(c.x,c.y,'#ff86c8'); } else zLarveHeim(B.o); a.bote = null; enter(a); }
}

// ---------- Unbekannte Larven ----------
function zLarveHeim(l){ if (cards.lar.length >= LT.max) return; cards.lar.push({sp:l.sp, r:l.r, f:0, lv:0}); saveCards(); toast('Eine '+['glatte','haarige','stachelige','goldene'][l.r]+' Larve ist im Nest. '+(zTiles(G.colonies[0],BRUT).length ? 'Deine Arbeiterinnen füttern sie.' : 'Sie braucht eine Brutstätte, um gefüttert zu werden.'),'good'); }
const zLarveNeu = () => { const r = zRar(); return {sp:rollSp(r,[],true) || rollSp(0,[],true), r}; };
function zGraben(c,i){ if (!lAn() || !c.isPlayer) return; const Z = zz(); if (Z.gr >= 1 || cards.lar.length >= LT.max || rnd() > .012) return; Z.gr++; zLarveHeim(zLarveNeu()); }
function zLarvenJob(a){   // Arbeiterin füttert, solange genug im Lager liegt
  const c = a.c; if (!lAn() || !c.isPlayer || c.food-c.rev.qf < 25 || !zTiles(c,BRUT).length || c.ants.some(o => o.job && o.job.k === 'larve' && !o.dead)) return false;
  const l = cards.lar.find(l => l.f < LT.futter[l.r]); if (!l) return false; a.job = {k:'larve', p:0, res:'food', n:Math.min(5,LT.futter[l.r]-l.f), l}; return true;
}
function zLarveSatt(l,n){ if (!cards.lar.includes(l)) return; l.f = Math.min(LT.futter[l.r],l.f+n); if (l.f >= LT.futter[l.r]) toast('Die Larve ist satt und verpuppt sich. Sie wächst mit jedem geschafften Level.','good'); saveCards(); }
function zLarvenLevel(){   // geschafftes Level: satte Larven wachsen, fertige schlüpfen
  const out = []; if (!lAn()) return out; cards.lar = cards.lar.filter(l => { if (l.f < LT.futter[l.r]) return true; if (++l.lv < LT.level[l.r]) return true; out.push(giveCard(l.sp)); if (l.r === 3) tat('larve'); return false; }); saveCards(); return out; }

// ---------- Takt und Speichern ----------
function zStep(dt){
  const g = G; if (!zAn() || g.over) return; const c = g.colonies[0], Z = zz(), w = zWild();
  for (const a of c.ants) if (a.tot > g.t) a.hp = Math.min(a.maxHp,a.hp+a.maxHp*.08*dt);
  if (!w && g.t >= Z.next){ Z.next = g.t+ZT.takt[0]+rnd()*ZT.takt[1]; const erst = !ZAHM_KEYS.some(k => cards.c[k]), r = erst ? 0 : zRar(), l = ZAHM_KEYS.filter(k => NATUR[k].r === r); zNeu(l[(rnd()*l.length)|0]); }
  if (w){ Z.next = Math.max(Z.next,g.t+45); if (!w.z.seen && seen(w.x,w.y)){ w.z.seen = true; toast('Ein wildes Tier: '+SPECIES[w.z.sp].n+', '+RAR[w.z.r].n.toLowerCase()+'.','good'); }
    if (w.z.fahne && !c.rally) w.z.fahne = false;
    if (w.z.ph === 2 && g.steps%60 === 0 && !(q => q && Math.hypot(q.x-w.x,q.y-w.y) < 560)(zQuelle(w,w.x,w.y))){ const p = findFree(rnd,120,(x,y) => Math.hypot(x-w.x,y-w.y) > 160 && Math.hypot(x-w.x,y-w.y) < 520); if (p){ makeFood(p.x,p.y,zMag(w.z.sp)); reveal(p.x,p.y,2); } } }   // das Lieblingsfutter wächst immer irgendwo in der Gegend
  if (g.t >= Z.bt){ Z.bt = g.t+38+rnd()*24; if (Z.blt.length < 5) for (let i=0;i<(g.t < 10 ? 3 : 1);i++){ const p = findFree(rnd,80,(x,y) => Math.hypot(x-c.x,y-c.y) > 150); if (p) Z.blt.push({x:p.x,y:p.y}); } }
  if (lAn() && g.t >= Z.lt){ Z.lt = g.t+LT.takt[0]+rnd()*LT.takt[1]; if (!Z.lar.length && cards.lar.length < LT.max){ const p = findFree(rnd,120,(x,y) => Math.hypot(x-c.x,y-c.y) > 220); if (p) Z.lar.push({...zLarveNeu(), x:p.x, y:p.y}); } }
  if (g.steps%30 === 0) zBoten();
}
function zPack(){ if (!G.zz) return undefined; const w = zWild(), Z = G.zz; return {Z:{...Z, neu:Z.neu, blt:Z.blt, lar:Z.lar}, w:w ? {x:r1(w.x), y:r1(w.y), hp:r1(w.hp), z:{...w.z, seg:[], jag:w.z.jag || 0, fahne:false}} : null}; }
function zUnpack(d){ if (!d || !d.Z) return; G.zz = {...zFrisch(), ...d.Z}; if (d.w && NATUR[d.w.z.sp]){ const b = zNeu(d.w.z.sp); if (b) Object.assign(b,{x:d.w.x, y:d.w.y, hp:d.w.hp, z:d.w.z}); } }

// ---------- Zeichnen draußen ----------
const ZB = {};
function zBild(sp,st,f){ if (isG(sp)) return zuBild(SPECIES[sp].zu,st,f); const k = sp+st; if (!ZB[k]){ const L = biom(); let b = tierBild(sp,st); if (!b) try { b = L.F5.TIER[sp][st-1](); } catch(e){ const i = insSprite(ZFAM[SPECIES[sp].zahm].ins,0,0); b = i; } ZB[k] = b; } return ZB[k]; }
function zHerz(x,y,s,v){ ctx.beginPath(); ctx.moveTo(x,y+s*.9); ctx.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35); ctx.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9); ctx.fillStyle = v ? '#ff5a8a' : 'rgba(30,16,10,.75)'; ctx.fill(); ctx.lineWidth = s*.24; ctx.strokeStyle = v ? '#5a1030' : '#ffd0de'; ctx.stroke(); }
function duftBlume(x,a,b,r){ x.lineWidth = Math.max(.6,r*.18); for (let i=0;i<5;i++){ const t = i*1.2566-1.57; oval(x,a+Math.cos(t)*r*.6,b+Math.sin(t)*r*.6,r*.5,r*.36,t,'#ff86c8','#6a1748'); } oval(x,a,b,r*.36,r*.36,0,'#ffe36a','#6a1748'); }
function zLarve(ctx,x,y,s,k,w = 0){   // Seltenheit sichtbar: glatt, haarig, Stacheln, goldene Flammen
  ctx.save(); ctx.translate(x,y); ctx.rotate(w); ctx.lineJoin = ctx.lineCap = 'round'; const F = [['#f4e3bd','#d9bd86'],['#bcd8f0','#7ba6cf'],['#d9b8f4','#9a6cc8'],['#ffe08a','#e0a030']][k], ra = '#3d1a0e', N = 6, P = Array.from({length:N},(_,i) => { const t = i/(N-1); return [(-.95+t*1.9)*s,-Math.sin(t*3.14)*s*.34,s*(.3+.13*Math.sin(t*3.14+.25))]; });
  if (k === 3){ const g = ctx.createRadialGradient(0,-s*.2,s*.2,0,-s*.2,s*1.7); g.addColorStop(0,'rgba(255,215,90,.6)'); g.addColorStop(1,'rgba(255,215,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,-s*.2,s*1.7,0,7); ctx.fill(); }
  if (k === 1) for (const [w,c] of [[.12,ra],[.055,'#e8f4ff']]){ ctx.strokeStyle = c; ctx.lineWidth = s*w; for (const [a,b,r] of P) for (const d of [-.5,0,.5]){ ctx.beginPath(); ctx.moveTo(a+d*r,b-r*.8); ctx.lineTo(a+d*r*1.8,b-r*1.75); ctx.stroke(); } }
  if (k === 2){ ctx.fillStyle = '#f0dcff'; ctx.strokeStyle = ra; ctx.lineWidth = s*.06; for (const [a,b,r] of P.slice(0,5)){ ctx.beginPath(); ctx.moveTo(a-r*.42,b-r*.8); ctx.lineTo(a-r*.1,b-r*2.05); ctx.lineTo(a+r*.42,b-r*.8); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (k === 3){ ctx.fillStyle = '#fff0b0'; ctx.strokeStyle = ra; ctx.lineWidth = s*.06; for (const [a,b,r] of P.slice(0,5)) for (const d of [-1,1]){ ctx.beginPath(); ctx.moveTo(a,b-r*.7); ctx.quadraticCurveTo(a+d*r*.95,b-r*1.2,a+d*r*.5,b-r*1.9); ctx.quadraticCurveTo(a+d*r*.1,b-r*1.3,a,b-r*.7); ctx.fill(); ctx.stroke(); } }
  ctx.fillStyle = ra; for (const [a,b,r] of P){ ctx.beginPath(); ctx.ellipse(a,b,r+s*.06,r*1.08+s*.06,0,0,7); ctx.fill(); } for (const [a,b,r] of P){ ctx.fillStyle = F[0]; ctx.beginPath(); ctx.ellipse(a,b,r,r*1.08,0,0,7); ctx.fill(); }
  ctx.strokeStyle = F[1]; ctx.lineWidth = s*.055; for (let i=0;i<N-1;i++){ const [a,b,r] = P[i]; ctx.beginPath(); ctx.arc(a-r*.1,b,r*1.02,-1,1); ctx.stroke(); }
  const [a,b,r] = P[N-1]; ctx.fillStyle = '#a8602c'; ctx.strokeStyle = ra; ctx.lineWidth = s*.06; ctx.beginPath(); ctx.arc(a+r*.72,b+r*.05,r*.62,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a+r*.88,b-r*.08,r*.24,0,7); ctx.fill(); ctx.fillStyle = '#1c0f08'; ctx.beginPath(); ctx.arc(a+r*.94,b-r*.06,r*.13,0,7); ctx.fill(); ctx.restore();
}
const ZS = {};
function zSchatten(sp){ if (ZS[sp]) return ZS[sp]; let q = null; const s = tierBild(sp,1,240) || (() => { const L = biom(); try { return L.F5.tier(sp,0,0); } catch(e){ return null; } })(); const [c,x] = mkCv(120,120); if (s){ x.drawImage(s,0,0,120,120); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#5a2c12'; x.fillRect(0,0,120,120); } return ZS[sp] = c; }
function zPuppe(x,X,Y,s,l){   // im Kokon ist nur der Schatten zu sehen
  oval(x,X,Y,s*1.7,s*1.2,0,'rgba(255,220,130,.3)'); x.lineWidth = Math.max(1,s*.12); oval(x,X,Y,s*1.35,s*.86,-.06,'#e9c98e','#3d1a0e'); x.globalAlpha = .5; x.drawImage(zSchatten(l.sp),X-s*.85,Y-s*.85,s*1.7,s*1.7); x.globalAlpha = 1; }
function zNest(c,L){   // Larven liegen in der Brutstätte, ohne Brutstätte bei der Königin
  if (!lAn() || !cards.lar.length) return; const {ts} = L, B = zTiles(c,BRUT), leer = i => c.rev.brood.filter(b => !b.home && !b.car && b.i === i).length, l = B.slice().sort((x,y) => leer(x)-leer(y) || y-x).concat(queenTiles(c)[2]);
  cards.lar.forEach((v,k) => { const a = tileC(L,l[Math.min(k,l.length-1)]), n = LT.futter[v.r], x = a.x+(l.length < 3 ? (k-1)*ts*.35 : 0), y = a.y+ts*.2; if (v.f >= n) zPuppe(ctx,x,y,ts*.27,v); else { zLarve(ctx,x,y,ts*.26,v.r); bar(x,y-ts*.52,ts*.6,v.f/n,'#8fd36a'); } });
}
function zZeichnen(b,tt){ if (kZeig(KAUS,b,b.z.sp,1,b.x,b.y,b.a,26*ANT_VIS*1.35*zGr(b.z.sp),{fe:1})) return;
  const z = b.z, w = 26*ANT_VIS*1.35*zGr(z.sp), [ak,ap] = twAkt(b,twGeht(b,b.x,b.y,w,'tier')); ctx.save(); ctx.translate(b.x,b.y); oval(ctx,0,w*.1,w*.34,w*.2,0,'rgba(0,0,0,.25)'); if (!(twAn(z.sp) && twZeig(z.sp,1,ak,ap,0,0,b.a,w))){ const im = zBild(z.sp,1); ctx.rotate(b.a); ctx.drawImage(im,-w/2,-w/2,w,w); } ctx.restore();
}
function zOben(tt){
  if (!zAn()) return; const Z = zz(), c = G.colonies[0], w = zWild();
  for (const f of Z.blt) if (seen(f.x,f.y)){ const s = 8+Math.sin(tt*2+f.x)*.5; oval(ctx,f.x,f.y,s*1.7,s*1.7,0,'rgba(255,150,210,.22)'); duftBlume(ctx,f.x,f.y,s); }
  for (const l of Z.lar) if (seen(l.x,l.y)) zLarve(ctx,l.x,l.y,9,l.r,Math.sin(tt*1.5)*.08);
  for (const a of c.ants) if (a.bote && a.bote.p && !a.inn){ const x = a.x+Math.cos(a.a)*13, y = a.y+Math.sin(a.a)*13; if (a.bote.k === 'bluete') duftBlume(ctx,x,y,5); else if (a.bote.k === 'larve') zLarve(ctx,x,y,6,a.bote.o.r); }
  if (!w || !seen(w.x,w.y)) return; const z = w.z, by = w.y-22*zGr(z.sp)-8, bw = 44;
  if (z.ph === 1){ const h = Math.max(0,w.hp/w.maxHp), hi = zHi(z); ctx.fillStyle = 'rgba(20,10,5,.85)'; ctx.fillRect(w.x-bw/2-1.5,by-1.5,bw+3,8); ctx.fillStyle = '#e0573f'; ctx.fillRect(w.x-bw/2,by,bw*h,5); ctx.fillStyle = 'rgba(120,230,100,.75)'; ctx.fillRect(w.x-bw/2+bw*.0,by,bw*hi,5); ctx.fillStyle = '#fff'; ctx.fillRect(w.x-bw/2+bw*h-1,by-2.5,2,10); }
  if (z.ph === 2){ const n = zBedarf(z.sp); for (let i=0;i<3;i++) zHerz(w.x+(i-1)*13,by,5,z.f/n >= (i+1)/3-.001); }
  if (z.ph === 3){ const d = zWeg('nest',c.x,c.y), o = {x:w.x,y:w.y,a:0}, D0 = zDist(d,w.x,w.y); let D = D0; for (let i=0;i<220 && z.seg.length;i++){ if (!zSchritt(o,d,8)) break; D = zDist(d,o.x,o.y); const s = z.seg.find(s => D <= s.von && D >= s.bis); if (!s) break; if (i%2){ const k = Math.max(0,Math.min(1,(s.end-G.t)/3)); ctx.globalAlpha = .35+.6*k; duftBlume(ctx,o.x+Math.sin(i)*3,o.y+Math.cos(i*1.7)*3,3.4); ctx.globalAlpha = 1; } }
    wBalken(w.x,by,bw*.7,w.hp/w.maxHp,'#8fd16a'); }
}
function zMini(m,sx,sy){ if (!zAn()) return; const Z = zz(), w = zWild(), P = (x,y,c,r) => { m.fillStyle = c; m.beginPath(); m.arc(x*sx,y*sy,r,0,6.283); m.fill(); }; for (const f of Z.blt) if (seen(f.x,f.y)) P(f.x,f.y,'#ff86c8',2); for (const l of Z.lar) if (seen(l.x,l.y)) P(l.x,l.y,'#ffe08a',2.5); if (w && w.z.seen){ P(w.x,w.y,'#120d09',4.5); P(w.x,w.y,'#8fe07a',3.2); } }
