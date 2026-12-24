// ---------- Verteidigerinnen: ohne Revier, immer draußen. Sie gehen um den Eingang auf Patrouille und fangen Angreifer ab, bevor sie ins Nest kommen ----------
// Quellen: NATUR.md. Neue Verteidigerin: SPECIES (wa:1), NATUR (auf:['patrouille']), Körper in WBAU, Fähigkeit in WKRAFT.
const WA = {cap:[6,4,3,1],   // höchstens so viele Tiere je Art, nach Seltenheit
  ring:84, auge:170, nah:105,   // Runde um den Eingang, Sicht auf Angreifer, Sicht auf andere Tiere
  heil:.5,                      // Leben je Sekunde in ruhigen Zeiten
  druck:{weit:44, dauer:1.3, tempo:52, pause:6, ruhe:5.5}, not:.45, holen:270, pflege:2.2,
  knall:{ab:3, r:48, dmg:45, kleb:5}, griff:.5, trupp:190};
const isW = sp => !!SPECIES[sp].wa, wMax = sp => WA.cap[NATUR[sp].r], revArten = d => d.filter(sp => !isW(sp));
const wDa = c => c.ants.some(a => isW(a.sp) && !a.inn && !a.dead);
const wAb = (a,o) => Math.hypot(a.x-o.x,a.y-o.y), wReich = o => o.tr ? 12 : INSECTS[o.k] ? o.r+9 : o.kind === 'beetle' ? 20 : 17, wStark = o => o.king || o.boss;
function wFeinde(c){   // Angreifer nahe am Nest, einmal je Schritt
  const g = G; if (c.wf && c.wf.s === g.steps) return c.wf.l;
  const l = [], d = o => Math.hypot(o.x-c.x,o.y-c.y);
  for (const b of g.bugs) if (b.hp > 0 && d(b) < (b.raid > 0 || b.wave ? WA.auge : WA.nah)) l.push(b);
  for (const s of g.spiders) if (s.kind !== 'pit' && s.hp > 0 && !s.gone && d(s) < (s.boss ? WA.auge : WA.nah)) l.push(s);
  for (const u of c.rev.tr || []) if (u.hp > 0 && !u.gone) l.push(u);
  c.wf = {s:g.steps, l}; return l;
}
function wHieb(a,o,dmg){
  if (o.tr){ o.hp -= dmg; if (rnd() < .4) fxHit(o.x,o.y,'#fff1c9'); if (o.hp <= 0 && !o.done){ o.done = true; fxDeath(o.x,o.y,'#ff3b2e',INV_X[o.k].sp,'soldier'); invDead(a.c,o,a); } }
  else if (INSECTS[o.k]) hitBug(a,o,dmg); else hitSpider(a,o,dmg);
}
function wTot(a){ if (a.dead) return; a.dead = true; a.c.st.lost++; fxDeath(a.x,a.y,SPECIES[a.sp].col,a.sp,a.type); }
// Treffer auf eine Ameise: Rasenameisen im Schulterschluss teilen ihn, eine Getragene wird von ihrer Trägerin geschützt
function wTeilen(t,dmg){
  if (t.trg && !t.trg.dead){ t.trg.hp -= dmg; if (t.trg.hp <= 0) wTot(t.trg); return 0; }
  if (!t.kette) return dmg; const S = t.kette.filter(o => !o.dead), k = dmg/S.length; let rest = dmg;
  for (const o of S) if (o !== t && o.hp > k){ o.hp -= k; o.hitT = G.t; rest -= k; } t.hitT = G.t; return rest;
}
const wLauf = (o,dist) => INSECTS[o.k] ? bugMove(o,dist) : move(o,dist);
// Angreifer unter einer Fähigkeit: zurückgedrängt, festgeklebt oder festgehalten. true = sein eigener Zug fällt aus
function wHalt(o,dt){
  const c = G.colonies[0]; if (!c.rev) return false;
  if (o.weg > 0){ o.weg -= dt; const zu = Math.atan2(c.y-o.y,c.x-o.x); o.a = zu+Math.PI; wLauf(o,WA.druck.tempo*(wStark(o) ? .4 : 1)*dt); o.a = zu; o.ph += dt*9; return true; }
  if (o.kleb > 0){ o.kleb -= dt; return true; }
  let h = o.fest, f = WA.griff; if (h && (h.dead || h.griff !== o)) h = o.fest = null;
  if (!h && !wStark(o) && !(INSECTS[o.k] && INSECTS[o.k].fly)){ let d = wReich(o); for (const a of wReihe(c)) if (a.kette && a.kette.length > 1 && !a.dead && wAb(a,o) < d){ d = wAb(a,o); h = a; } f = 1; if (h) steerTo(o,h.x,h.y,.4); }   // an der Reihe der Rasenameisen kommt keiner vorbei
  if (!h) return false; const kerf = !!INSECTS[o.k]; if (!kerf && !o.tr) o.cd = (o.cd || 0)-dt; o.a += Math.sin(G.t*16)*.05;
  if (!(o.cd > 0)){ o.cd = 1.2; if (o.tr) trBiss(o,h,f); else if (kerf) bite(o,h,INSECTS[o.k].dmg*(o.king ? G.cfg.story.king.dmg : 1)*f); else { h.hp -= wTeilen(h,TUNE.spiderBite*f); fxHit(h.x,h.y,'#e0573f'); if (h.hp <= 0) wTot(h); } }
  return true;
}

// ---------- Fähigkeiten: true = sie bestimmt diesen Schritt ----------
const WKRAFT = {
  tetra(a,F,spd,dt){   // Schulterschluss: Schwestern haken sich zwischen Feind und Eingang ein und teilen jeden Treffer
    const c = a.c, S = c.ants.filter(o => o.sp === a.sp && !o.inn && !o.dead && !o.trg); a.kette = null; if (S.length < 2 || !F.length) return false;
    let f = null, fd = 1e9; for (const o of F){ const d = Math.hypot(o.x-c.x,o.y-c.y); if (d < fd){ fd = d; f = o; } }
    const w = Math.atan2(f.y-c.y,f.x-c.x), r = Math.max(NEST_R+16, Math.min(WA.ring+8, fd-14)), q = (S.indexOf(a)-(S.length-1)/2)*13, x = c.x+Math.cos(w)*r-Math.sin(w)*q, y = c.y+Math.sin(w)*r+Math.cos(w)*q, d = Math.hypot(x-a.x,y-a.y);
    if (d < 16) a.kette = S.filter(o => wAb(a,o) < 13*S.length);   // steht in der Reihe
    const n = wNah(a,F); if (n && wAb(a,n) < wReich(n)){ steerTo(a,n.x,n.y,.4); wBeiss(a,n); return true; }
    if (d > 4){ steerTo(a,x,y,.4); move(a,Math.min(d,spd*1.3*dt)); } else steerTo(a,f.x,f.y,.3); return true;
  },
  crema(a,F,spd,dt){   // Abwehrgift: hebt den herzförmigen Hinterleib über den Kopf und treibt alle vor sich zurück
    if (a.pau > 0) a.pau -= dt; if (a.heb > 0){ a.heb -= dt; if (a.heb <= 0) wSpruehen(a,F); return true; }
    if (a.pau > 0) return false; const n = F.find(o => wAb(a,o) < 32+wReich(o)*.4 && !(o.ruhe > G.t)); if (!n) return false;
    a.a = Math.atan2(n.y-a.y,n.x-a.x); a.heb = .5; a.pau = WA.druck.pause; return true;
  },
  mega(a,F,spd,dt){   // Sanitäterin: trägt Schwerverletzte zum Eingang und leckt ihre Wunden
    const c = a.c; let p = a.trag; if (p && (p.dead || p.inn)) p = a.trag = null;
    if (p){
      const d = Math.hypot(c.x-a.x,c.y-a.y);
      if (a.pfl > 0){ a.pfl -= dt; p.hp = Math.min(p.maxHp, p.hp+p.maxHp*dt/WA.pflege*.6); if (a.pfl <= 0){ p.trg = null; a.trag = null; fxRing(p.x,p.y,'#9dffb0'); } return true; }
      steerTo(a,c.x,c.y,.4); move(a,spd*1.1*dt); p.x = a.x+Math.cos(a.a)*13; p.y = a.y+Math.sin(a.a)*13; p.a = a.a+1.57; if (d < NEST_R+20) a.pfl = WA.pflege; return true;
    }
    if (!a.hol || a.hol.dead || a.hol.inn || a.hol.trg || G.steps%12 === a.no%12){ let b = null, bd = 1e9; for (const o of c.ants) if (o !== a && !o.inn && !o.dead && !o.trg && o.hp < o.maxHp*WA.not && Math.hypot(o.x-c.x,o.y-c.y) < WA.holen && !c.ants.some(m => m !== a && !m.dead && m.hol === o)){ const d = wAb(a,o); if (d < bd){ bd = d; b = o; } } a.hol = b; }
    const o = a.hol; if (!o) return false; steerTo(a,o.x,o.y,.5); if (wAb(a,o) < 12){ o.trg = a; a.trag = o; a.hol = null; o.kette = null; if (o.griff){ o.griff.fest = null; o.griff = null; } } else move(a,spd*1.4*dt); return true;
  },
  explo(a,F,spd,dt){   // Letzter Schlag: reißt den eigenen Hinterleib auf, der gelbe Kleber trifft alle um sie
    if (a.zuend > 0){ a.zuend -= dt; if (a.zuend <= 0) wPlatzen(a,F); return true; }
    const n = F.filter(o => wAb(a,o) < 26+wReich(o)*.5); if (n.length >= WA.knall.ab || (n.length && (a.hp < a.maxHp*.4 || n.some(o => o.maxHp >= 150)))){ a.zuend = .6; return true; } return false;
  },
  dino(a,F,spd,dt){   // Klammergriff: packt den stärksten Angreifer an den Kiefern. Solange sie lebt, kommt er keinen Schritt weiter
    let g = a.griff; if (g && (!F.includes(g) || g.fest !== a)) g = a.griff = null;
    let s = null; for (const o of F) if (!s || o.maxHp > s.maxHp || (o.maxHp === s.maxHp && wAb(a,o) < wAb(a,s))) s = o; if (!s) return false;
    if (g && s.maxHp <= g.maxHp*1.5){ steerTo(a,g.x,g.y,.6); const r = wReich(g)-1, w = Math.atan2(a.y-g.y,a.x-g.x); a.x = g.x+Math.cos(w)*r; a.y = g.y+Math.sin(w)*r; wBeiss(a,g,.9); return true; }
    if (g){ g.fest = null; a.griff = null; } steerTo(a,s.x,s.y,.5); if (wAb(a,s) < wReich(s)){ a.griff = s; s.fest = a; fxRing(s.x,s.y,'#fff3dc'); } else move(a,spd*1.5*dt); return true;
  },
};
const wNah = (a,F) => { let b = null, bd = 1e9; for (const o of F){ const d = wAb(a,o)-wReich(o); if (d < bd){ bd = d; b = o; } } return b; };
function wBeiss(a,o,pause=.7){ if (a.cd <= 0){ a.cd = pause; wHieb(a,o,revDmg(a)); } }
function wSpruehen(a,F){
  for (let i=0;i<16;i++){ const w = a.a+(Math.random()-.5)*1.5, v = 60+Math.random()*90; fxPush({k:'bit',x:a.x+Math.cos(a.a)*8,y:a.y+Math.sin(a.a)*8,vx:Math.cos(w)*v,vy:Math.sin(w)*v,t:0,l:.55,c:i%2 ? '#f6f2c4' : '#d8e58a'}); }
  for (const o of F) if (!(o.ruhe > G.t) && wAb(a,o) < WA.druck.weit+wReich(o)*.5 && Math.abs(angDiff(a.a, Math.atan2(o.y-a.y,o.x-a.x))) < 1.1){ o.weg = WA.druck.dauer; o.ruhe = G.t+WA.druck.ruhe; if (o.fest){ o.fest.griff = null; o.fest = null; } }
  sfx('click',.25);
}
function wPlatzen(a,F){
  const R = a.c.rev, K = WA.knall; R.goo = (R.goo || []).filter(q => G.t-q.t < 9); R.goo.push({x:a.x, y:a.y, t:G.t, n:a.no}); wTot(a);
  for (let i=0;i<26;i++){ const w = Math.random()*6.283, v = 50+Math.random()*130; fxPush({k:'bit',x:a.x,y:a.y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,t:0,l:.7,c:i%3 ? '#ffd21c' : '#fff08a'}); }
  for (const o of F) if (wAb(a,o) < K.r+wReich(o)*.5){ o.kleb = K.kleb*(wStark(o) ? .4 : 1); wHieb(a,o,K.dmg*lvF(a.sp)); }
  sfx('thud',.6);
}

// ---------- Ein Schritt draußen ----------
function wReihe(c){ if (c.wr && c.wr.s === (G.steps/30|0) && c.wr.n === c.ants.length) return c.wr.l; const l = c.ants.filter(a => isW(a.sp) && !a.inn && !a.dead); l.sort((a,b) => a.no*7%5-b.no*7%5 || a.no-b.no); c.wr = {s:G.steps/30|0, n:c.ants.length, l}; return l; }
function wStep(a,spd,dt){
  if (a.trg){ if (a.trg.dead || a.trg.trag !== a) a.trg = null; return; }   // wird gerade getragen oder gepflegt
  const c = a.c, F = wFeinde(c); if (a.hitT === undefined) a.hitT = -9;
  if (a.hp <= 0) return wTot(a); if (!F.length && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp+WA.heil*dt);
  if (WKRAFT[a.sp](a,F,spd,dt)) return;
  if (F.length){ const o = wNah(a,F); steerTo(a,o.x,o.y,.4); if (wAb(a,o) < wReich(o)) wBeiss(a,o); else move(a,spd*1.25*dt); return; }
  // Patrouille: Runde um den Eingang, ab und zu bleibt eine stehen und schaut sich um
  if (a.rast > 0){ a.rast -= dt; a.a += Math.sin(G.t*4+a.no)*.03; return; } if (rnd() < .08*dt) a.rast = .5+rnd()*.9;
  const S = wReihe(c), soll = Math.max(0,S.indexOf(a))/(S.length || 1)*6.283+G.t*.24, w = Math.atan2(a.y-c.y,a.x-c.x), vor = angDiff(w,soll), r = WA.ring+(a.no%3)*8;   // jede hat ihren Platz auf der Runde. Wer gerade erst hinauskam, steht noch nicht in der Reihe (nie durch 0 teilen, angDiff liefe endlos)
  if (a.um > 0) a.um -= dt; else steerTo(a, c.x+Math.cos(w+Math.max(-.5,Math.min(.5,vor || .2)))*r, c.y+Math.sin(w+Math.max(-.5,Math.min(.5,vor || .2)))*r, .2);
  const x = a.x, y = a.y; move(a,spd*(Math.abs(vor) > .3 ? 1.15 : .85)*dt); if (a.x === x && a.y === y) a.um = .5;   // Stein im Weg: kurz ausweichen
}

// ---------- Duell: Sind Verteidigerinnen draußen, müssen fremde Trupps erst an ihnen vorbei ----------
function trRein(c,u,i){ const R = c.rev, w = u.at.w0 ?? (u.at.w0 = rnd()*6.283), z = w+(rnd()-.5)*.5, r = WA.trupp-30+(i%5)*9; R.tr = R.tr || [];
  let x = c.x+Math.cos(z)*r, y = c.y+Math.sin(z)*r; for (let k=0;k<20 && blocked(x,y);k++){ const q = w+(rnd()-.5)*(.6+k*.2); x = c.x+Math.cos(q)*r; y = c.y+Math.sin(q)*r; }
  delete u.inn; R.tr.push(Object.assign(u, {tr:1, x, y, a:w+Math.PI, r:6})); }
function trBiss(u,t,f=1){ t.hp -= wTeilen(t, INV_X[u.k].dmg*TUNE.insDmg*TUNE_D.dmg*(u.f || 1)*f); t.hitT = G.t; if (rnd() < .5) fxHit(t.x,t.y,'#e0573f'); if (t.hp <= 0 && !t.dead){ wTot(t); u.at.k++; } }
function trStep(c,dt){
  const R = c.rev; if (!R.tr || !R.tr.length) return;
  for (const u of R.tr){ if (u.hp <= 0) continue; if (u.cd > 0) u.cd -= dt; if (u.stun > 0){ u.stun -= dt; continue; } if (wHalt(u,dt)) continue;
    let t = null, td = 15; for (const a of c.ants) if (!a.inn && !a.dead && isW(a.sp)){ const d = wAb(a,u); if (d < td){ td = d; t = a; } }
    if (t){ steerTo(u,t.x,t.y,.4); if (u.cd <= 0){ u.cd = 1.1; trBiss(u,t); } continue; }
    steerTo(u,c.x,c.y,.3); wander(u,.15); const sp = INV_X[u.k].spd*REV.pace*1.2*dt; u.ph += sp*.6; move(u,sp);
    if (Math.hypot(c.x-u.x,c.y-u.y) < NEST_R+4){ u.gone = true; if (u.fest) u.fest.griff = null; R.inv.push({k:u.k, T:0, hp:u.hp, maxHp:u.maxHp, f:u.f, at:u.at, inn:{i:ENT0(), j:ENT0(), t:1}, cd:0, ph:u.ph, loot:0, stun:0, ven:0}); if (!u.at.drin){ u.at.drin = true; toast(DU.peer.name+'s Kriegerinnen sind im Nest!','danger'); alarm('nest'); } } }
  R.tr = R.tr.filter(u => u.hp > 0 && !u.gone);
}

// ---------- Königin: Zeile einer Verteidigerin, ohne Revier ----------
function wCardRow(c,sp){
  const R = c.rev, max = wMax(sp), n = rvPop(c,sp), q = R.q.filter(x => x === sp).length+rvBrood(c,sp);
  return `<div class="up rcard" style="border-color:${RAR[NATUR[sp].r].c}"><div class="rtop"><img src="${antPic(sp)}" alt=""><div><h3>${SPECIES[sp].n}</h3>${rarTag(sp)}<p>Verteidigerin · ${taskTxt(sp)}</p></div></div>
    <p class="rst">${n} von ${max} ${max > 1 ? 'Tieren' : 'Tier'}${q ? ' · '+q+' in der Brut' : ''} · braucht kein Revier</p>
    <div class="rbtn"><button data-ra="one" data-sp="${sp}" ${n+q >= max ? 'disabled' : ''}>1 Ei · ${broodCost(sp)} Futter</button><button data-ra="auto" data-sp="${sp}" class="${R.auto[sp] ? 'on' : ''}">Nachlegen: ${R.auto[sp] ? 'an' : 'aus'}</button></div>
    ${rsheet.k === 'queen' ? `<div class="rbtn"><button class="lite" data-ra="open" data-sp="${sp}">Fähigkeit</button></div>` : ''}</div>`;
}

// ---------- Zeichnen ----------
// Körper der fünf, gemalt mit den Pinseln von pixelAnt: e = Ellipse, l = Linie, T = Farbtöne. bein = Beinfarbe, weit = Spannweite, dick = kräftige Beine
const WBAU = {
  tetra:{bein:'#a06c30', weit:7.4, k(e,T){ e(-5.5,0,4.3,3.5,T('#4a2f1f')); e(-2.0,0,.9,1.2,T('#5f3d28')); e(-.6,0,.8,1.1,T('#5f3d28')); e(1.6,0,2.3,1.9,T('#5f3d28')); e(4.7,-1.1,2.3,1.7,T('#5f3d28')); e(4.7,1.1,2.3,1.7,T('#5f3d28')); e(5.4,0,2.5,2.2,T('#5f3d28')); },
    l(l,D){ for (const s of [-1,1]) l(-.2,s*1.3,-2.2,s*2.7,D); }},
  crema:{bein:'#3a2320', weit:7.6, k(e,T){ e(-9.6,0,1.5,.9,T('#1d1418')); e(-7.6,0,2.7,2.3,T('#1d1418')); e(-5.0,1.7,3.2,2.7,T('#1d1418')); e(-5.0,-1.7,3.2,2.7,T('#1d1418')); e(-1.0,0,1.0,.8,T('#7a2a1c')); e(1.4,0,2.2,1.5,T('#7a2a1c')); e(5.0,0,2.7,2.5,T('#d8401f')); }, l(){}},
  mega:{bein:'#23272f', weit:9.4, k(e,T){ e(-6.0,0,4.8,3.1,T('#39404c')); e(-8.0,0,.45,2.3,T('#aab4c2')); e(-5.6,0,.45,2.8,T('#aab4c2')); e(-3.2,0,.45,2.2,T('#aab4c2')); e(-.7,0,1.0,1.7,T('#39404c')); e(2.1,0,2.9,1.7,T('#39404c')); e(6.4,0,3.0,2.5,T('#39404c')); },
    l(l,D){ for (const s of [-1,1]){ l(8.9,s*1.7,10.9,s*.9,D); l(8.9,s*1.4,10.9,s*.6,D); } }},
  explo:{bein:'#6b2f16', weit:7.8, k(e,T){ e(-5.8,0,5.3,4.4,T('#ffd21c')); e(-8.7,0,.6,2.9,T('#a24a25')); e(-6.0,0,.6,4.1,T('#a24a25')); e(-3.2,0,.6,3.5,T('#a24a25')); e(-.8,0,.9,.8,T('#a24a25')); e(1.5,0,2.3,1.5,T('#a24a25')); e(5.1,0,2.4,2.2,T('#a24a25')); }, l(){}},
  dino:{bein:'#15121a', weit:9.8, dick:true, k(e,T){ e(-8.0,0,3.4,2.6,T('#2b2636')); e(-4.4,0,2.9,2.9,T('#2b2636')); e(-1.0,0,1.0,1.8,T('#2b2636')); e(1.9,0,3.0,1.8,T('#2b2636')); e(6.0,0,3.1,2.8,T('#2b2636')); },
    l(l,D,p){ l(-11.2,0,-11.9,0,[230,200,120]); for (const s of [-1,1]){ for (const q of [0,p]){ l(8.6,s*(1.9+q),10.9,s*(2.3+q),D); l(10.9,s*(2.3+q),11.8,s*(.7+q),D); } } }},
};
function wBoden(){   // unter den Ameisen: gelber Kleber der Explodierenden
  const R = G.colonies[0].rev; if (!R || !R.goo) return;
  for (const q of R.goo){ const t = G.t-q.t; if (t > 9) continue; const r = Math.min(1,.45+t*4)*WA.knall.r*.8; ctx.globalAlpha = Math.min(1,(9-t)/3); ctx.fillStyle = '#e0a800'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i=0;i<=28;i++){ const w = i/28*6.283, k = r*(.78+.22*Math.sin(w*7+q.n)*Math.cos(w*3+q.n)); ctx.lineTo(q.x+Math.cos(w)*k, q.y+Math.sin(w)*k); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe04a'; ctx.beginPath(); for (let i=0;i<7;i++){ const w = i*2.4+q.n, k = r*(.2+.09*i); ctx.moveTo(q.x+Math.cos(w)*k+4,q.y+Math.sin(w)*k); ctx.arc(q.x+Math.cos(w)*k,q.y+Math.sin(w)*k,3+i%3*1.6,0,6.283); } ctx.fill(); ctx.globalAlpha = 1; }
}
const wBalken = (x,y,w,p,col) => { ctx.fillStyle = 'rgba(10,6,3,.75)'; ctx.fillRect(x-w/2-1,y-1,w+2,5); ctx.fillStyle = col; ctx.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,p)),3); };
function wOben(){   // über den Tieren: jede Fähigkeit hat ihr eigenes Bild
  const c = G.colonies[0], R = c.rev; if (!R) return; const tt = performance.now()/1000;
  for (const u of R.tr || []){ if (u.hp <= 0) continue; const fr = antSprites('#ff3b2e',INV_X[u.k].sp).soldier, f = fr[(u.ph*2|0)%4], k = 26*ANT_VIS*SPECIES[INV_X[u.k].sp].sz*1.3/f.width; ctx.save(); ctx.translate(u.x,u.y); ctx.strokeStyle = 'rgba(255,60,40,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0,0,11,0,6.283); ctx.stroke(); ctx.rotate(u.a); ctx.scale(k,k); ctx.drawImage(f,-f.width/2,-f.height/2); ctx.restore(); wBalken(u.x,u.y-15,16,u.hp/u.maxHp,'#ff6a4a'); }
  for (const o of wFeinde(c)) if (o.kleb > 0){ ctx.fillStyle = '#ffd21c'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 1; for (let i=0;i<6;i++){ const w = i*1.05, r = (o.r || 12)*.8; ctx.beginPath(); ctx.arc(o.x+Math.cos(w)*r,o.y+Math.sin(w)*r,2.6+(i%2)*1.4,0,6.283); ctx.fill(); ctx.stroke(); } }
  for (const a of c.ants){ if (a.inn || a.dead) continue; if (a.trg){ wBalken(a.x,a.y-15,16,a.hp/a.maxHp,'#9dffb0'); continue; } if (!isW(a.sp)) continue;
    if (a.kette){ const i = a.kette.indexOf(a), n = a.kette[i+1]; if (n && !n.dead && n.kette && wAb(a,n) < 30){ const v = G.t-Math.max(a.hitT || -9,n.hitT || -9) < .22; ctx.lineCap = 'round'; for (const [b,f] of [[v ? 7 : 5,'#2a1a0c'],[v ? 4 : 2.4,v ? '#fff' : '#ffcf5a']]){ ctx.strokeStyle = f; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(n.x,n.y); ctx.stroke(); } } }
    if (a.heb > 0){ const p = 1-a.heb/.5, x = a.x+Math.cos(a.a)*(2+p*7), y = a.y+Math.sin(a.a)*(2+p*7), s = 1+p*.55; ctx.save(); ctx.translate(x,y); ctx.rotate(a.a); ctx.scale(s,s); ctx.fillStyle = '#1d1418'; ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(9,0); ctx.bezierCurveTo(4,-9,-8,-9,-4,0); ctx.bezierCurveTo(-8,9,4,9,9,0); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f6f2c4'; ctx.beginPath(); ctx.arc(10.5,0,1.2+p*2.2,0,6.283); ctx.fill(); ctx.restore(); }
    if (a.pfl > 0 && a.trag){ const p = a.trag, k = 1-a.pfl/WA.pflege; ctx.strokeStyle = 'rgba(10,30,14,.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x,p.y,15,0,6.283); ctx.stroke(); ctx.strokeStyle = '#9dffb0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x,p.y,15,-1.57,-1.57+6.283*k); ctx.stroke(); ctx.fillStyle = '#fff'; for (let i=0;i<3;i++){ const q = (tt*1.3+i/3)%1; ctx.globalAlpha = 1-q; ctx.beginPath(); ctx.arc(p.x+Math.sin(i*2.4)*7,p.y-q*14,1.8,0,6.283); ctx.fill(); } ctx.globalAlpha = 1; }
    if (a.zuend > 0){ const p = 1-a.zuend/.6, x = a.x-Math.cos(a.a)*9, y = a.y-Math.sin(a.a)*9; ctx.fillStyle = Math.sin(tt*34) > 0 ? '#fff6b0' : '#ffd21c'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x,y,8+p*8,0,6.283); ctx.fill(); ctx.stroke(); }
    if (a.griff){ const o = a.griff, r = (o.r || 13)*.8, w = Math.atan2(a.y-o.y,a.x-o.x), z = .5+.12*Math.sin(tt*9); ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(w); ctx.lineCap = 'round'; for (const [b,f] of [[6,'#0c0a10'],[2.6,'#b9a7e8']]){ ctx.strokeStyle = f; ctx.lineWidth = b; for (const s of [-1,1]){ ctx.beginPath(); ctx.arc(0,0,r+3,s > 0 ? z : -z-1.5,s > 0 ? z+1.5 : -z); ctx.stroke(); } } ctx.restore(); }
    if (a.hp < a.maxHp*.98) wBalken(a.x,a.y-11-SPECIES[a.sp].sz*7,18,a.hp/a.maxHp,a.hp < a.maxHp*WA.not ? '#ffb14d' : '#8fd16a');
  }
}
