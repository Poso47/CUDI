// ---------- Revier-Spiel: Nest zeichnen, Bedienung über die Welt, Karten und Deck ----------
let rtool = {k:'dig'}, rdrag = null, rsheet = null, rpan = null, rhalt = false, rdown = false;   // rpan = Feld unten beim Antippen, rsheet = Info-Seite
const revOn = () => G && !G.demo && G.colonies[0].rev;
const ANTPIC = {};
function antPic(sp, st = cardLv(sp) || 1){   // kleines Bild der Art für Karten, in ihrer Stufe
  const k = sp+st; if (ANTPIC[k]) return ANTPIC[k];
  const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), L = biom(); x.imageSmoothingQuality = 'high';
  { const b = tierBild(sp,st,256); if (b){ c.width = c.height = 200; x.imageSmoothingQuality = 'high'; x.translate(100,100); x.rotate(-Math.PI/2); x.drawImage(b,-107,-107,214,214); return ANTPIC[k] = c.toDataURL(); } }
  if (L && istBild(sp)) try { x.translate(60,60); x.rotate(-Math.PI/2); x.drawImage(zBild(sp,st),-64,-64,128,128); return ANTPIC[k] = c.toDataURL(); } catch(e){ x.setTransform(1,0,0,1,0,0); }
  if (L && L.F5.ANT[sp]) try { x.translate(60,60); x.rotate(-Math.PI/2); x.drawImage(L.F5.tier(sp,st-1),-64,-64,128,128); return ANTPIC[k] = c.toDataURL(); } catch(e){ x.setTransform(1,0,0,1,0,0); }
  const set = antSprites(SPECIES[sp].col, sp); if (!set.photo) return '';
  const fr = set[TASKS[NATUR[sp].auf[0]].type][0], q = 112/fr.width; x.translate(60,60); x.rotate(-Math.PI/2); x.scale(q,q); x.drawImage(fr,-fr.width/2,-fr.height/2); return ANTPIC[k] = c.toDataURL();
}
const rarTag = sp => { const r = RAR[NATUR[sp].r]; return `<span class="rar" style="color:${r.c}">${r.s} ${r.n}</span>`; };
const qName = q => QUEENS[q].n.replace(/([a-zäöüß]{3,})(königin|herrin|kaiserin)/, '$1\u00ad$2');
const spName = sp => SPECIES[sp].n.replace(/([a-zäöüß]{4,})(ameise|termite|käfer|schröter|schrecke|mantis|wespe|schabe|ohrwurm|wanze)/, '$1\u00ad$2').replace('Blattschneider','Blatt\u00adschneider').replace('Argentinische','Argenti\u00adnische').replace('Schildkröten','Schild\u00adkröten').replace('Explodierende','Explo\u00addierende').replace('Schnappkiefer','Schnapp\u00adkiefer').replace('Wegameise','Weg\u00adameise');
const taskTxt = sp => NATUR[sp].auf.map(t => TASKS[t].n).join(' · ');
function pathWord(n){ return n < 0 ? 'zu' : n <= 5 ? 'zu kurz' : n <= 8 ? 'knapp' : n <= 18 ? 'gut' : 'sehr lang'; }

function revRender(c,L,tt){
  const g = G, R = c.rev, N = c.nest, {ts, ox, oy} = L, run = speed > 0 && !modal;
  rasterZeigen(c,L,tt);
  // Im Lager steigt das Futter als Schicht, links davon liegt Chitin. Bei der Königin: links Futter, dann Chitin, rechts Eier
  const q0 = c.chambers[0], qx = ox+(q0.gx+1)*ts, qb = oy+(q0.gy+2)*ts-ts*.1, lag = zTiles(c,LAGER), rest = Math.max(0,c.food-R.qf), bo = amBoden(c,lag).sort((a,b) => a-b), wand = i => (N.t[i-1] !== 0 ? .07 : 0)-(N.t[i+1] !== 0 ? .07 : 0);
  const chN = Math.min(6,Math.ceil(c.mat.chit/6)), chP = bo.length > 1 && abChit() ? bo[0] : -1, eng = bo.length === 1 && chN > 0;
  if (lag.length){ const B = lagerBild(c,lag,Math.min(1,rest/Math.max(1,revStore(c)-BAU.qf)),chP,eng); if (chN) fluegelH(tileC(L,bo[0]).x+(eng ? -.25 : wand(bo[0])*1.2)*ts,tileC(L,bo[0]).y+ts*.42,chN,ts*(eng ? .085 : .15)); ctx.drawImage(B.cv,ox+B.bx*ts,oy+B.by*ts,B.W*ts,B.H*ts); }
  const chQ = chN > 0 && !bo.length, brutUnten = () => { if (R.qf < 1) return; const v = Math.min(1,R.qf/BAU.qf); schicht(ctx,qx-ts*.84,qx-ts*(chQ ? .34 : .04),qb+ts*.02,ts*(.1+.26*v),1,1,ts,R); };
  // Beute, die noch im Gang liegt
  for (const d of R.drop){ const a = tileC(L,d.i); if (d.f >= 1) schicht(ctx,a.x-ts*.42,a.x+ts*.06,a.y+ts*.42,ts*(.1+Math.min(.16,d.f*.006)),1,1,ts,R); if (d.ch >= 1) sorte('chit',a.x+ts*.27,a.y+ts*.34,ts*.15); }
  const brutZeichen = (b,x,y,ts) => { if (b.seide > g.t) vSeide(x,y,ts*.13); if (b.hitT && g.t-b.hitT < .2) oval(ctx,x,y,ts*.17,ts*.14,0,'rgba(255,90,60,.6)'); if (b.hp < VO.brutHp) bar(x,y-ts*.2,ts*.3,b.hp/VO.brutHp,'#ffd84a'); };
  // Brut: jedes Tier behält seinen Platz, solange es wächst
  const voll = {}; for (const b of R.brood){ const f = b.home ? 'q' : b.i; if (b.car && b.car.inn){ b.sf = null; continue; } if (b.sf === f && !(voll[f] = voll[f] || new Set()).has(b.sl)) voll[f].add(b.sl); else b.sf = null; }
  const eier = []; R.brood.forEach((b,k) => { if (b.car && b.car.inn) return; const f = b.home ? 'q' : b.i, S = voll[f] = voll[f] || new Set(); if (b.sf !== f){ let n = 0; while (S.has(n)) n++; S.add(n); b.sf = f; b.sl = n; }
    if (b.home) eier.push([b,k]); else { const a = tileC(L,b.i), w = N.rv[b.i] === BRUT, p = w ? wiege(b.sl) : [(b.sl%3-1)*.27,.38], x = a.x+p[0]*ts, y = a.y+(p[1]+(w ? .09 : 0))*ts; brutZeichnen(b,x,y,ts*(w ? .105 : .118),tt,k); brutZeichen(b,x,y-ts*.07,ts); } });
  // Ameisen im Nest
  const pos = u => { const p = tileC(L,u.inn.i), q = tileC(L,u.inn.j), k = u.inn.i === u.inn.j ? 0 : Math.min(1,u.inn.t); return {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k, a:u.inn.i === u.inn.j ? null : Math.atan2(q.y-p.y,q.x-p.x)}; };
  const SL = {klein:[[-.25,-.2],[.25,-.2],[-.25,.26],[.25,.26]], mittel:[[-.2,-.14],[.2,.24]], 'groß':[[0,.08]], riesig:[[0,.08]]};
  // Stehende Ameisen bekommen je Block einen freien Platz und gehen weich dorthin
  const SW = [[-.26,-.24],[.26,.24],[.26,-.24],[-.26,.24]], Pl = {}, QT = queenTiles(c); for (const a of c.ants) if (a.inn && !a.dead && a.inn.i === a.inn.j && a.nt === a.inn.i){ const S = Pl[a.nt] = Pl[a.nt] || new Set(); if (S.has(a.ns)) a.nt = -1; else S.add(a.ns); }
  const D = []; for (const a of c.ants){ if (!a.inn || a.dead) continue; const p = pos(a), gr = NATUR[a.sp].gr, len = antLen(a.sp)*ts, steht = a.inn.i === a.inn.j, qi = QT.indexOf(a.inn.i); let sl = gr ? SL[gr] : SW, t = [0,.02];
    if (steht){ if (a.nt !== a.inn.i){ const S = Pl[a.inn.i] = Pl[a.inn.i] || new Set(); let n = 0; while (S.has(n) && n < sl.length-1) n++; S.add(n); a.nt = a.inn.i; a.ns = n; } t = sl[a.ns%sl.length]; if (qi >= 0 && !a.job) t = qi < 2 ? [(qi%2 ? 1 : -1)*(a.ns%2 ? .02 : .32),-.36] : [(qi%2 ? 1 : -1)*(a.ns%2 ? .34 : -.16),-1.02]; } else a.nt = -1;
    if (a.nx === undefined){ a.nx = t[0]; a.ny = t[1]; } else { a.nx += (t[0]-a.nx)*.1; a.ny += (t[1]-a.ny)*.1; }
    if (p.x < -ts*2 || p.x > VW+ts*2 || p.y < -ts*2 || p.y > VH+ts*2) continue; D.push({a,p,len,x:p.x+a.nx*ts,y:p.y+a.ny*ts}); }
  raubKammer(c,L); D.sort((a,b) => a.y-b.y); for (const d of D) oval(ctx,d.x,d.y+ts*.13,d.len*.36,d.len*.13,0,'rgba(60,25,8,.22)');
  const kY = oy+(q0.gy+1.3)*ts; let kD = false; const kZ = () => { kD = true; koenigin(c,L,tt); brutUnten(); if (chQ) fluegelH(qx-ts*.12,qb,chN,ts*.075); for (const [b,k] of eier) brutZeichnen(b,qx+ts*.18+(b.sl%3)*ts*.255,qb-(b.sl/3|0)*ts*.2,ts*.11,tt,k); for (const [b] of eier) brutZeichen(b,qx+ts*.18+(b.sl%3)*ts*.255,qb-(b.sl/3|0)*ts*.2-ts*.06,ts); vPilz(c,L); };
  for (const d of D){ if (!kD && d.y > kY) kZ(); const {a,p,len} = d; if (p.a !== null) a.na = p.a; let an = a.na ?? 0, x = d.x, y = d.y; const w = a.workT !== undefined && g.t-a.workT < .2;
    if (w && a.workI !== a.inn.i){ const q = tileC(L,a.workI); an = Math.atan2(q.y-y,q.x-x); x += Math.cos(tt*14+a.no)*1.3; if (run && Math.random() < .5){ const s = ts*(.05+Math.random()*.05); oval(ctx,x+Math.cos(an)*ts*.5+(Math.random()-.5)*ts*.3,y+Math.sin(an)*ts*.5+(Math.random()-.5)*ts*.3,s,s,0,'#b58a58'); } }
    if (a.task === 'speichern' && a.inn.i === a.inn.j){ an = Math.PI/2; y = p.y-ts*.22; }
    if (ur(a.sp) === 'o1' && R.inv.length) y = p.y-ts*.3;
    twGeht(a,(x-ox)/ts,(y-oy)/ts,len/ts*ART_K,isZ(a.sp) || isK(a.sp) ? 'tier' : 'ameise'); const [ak,ap] = twAkt(a,p.a !== null,w || a.task === 'pflegen' && a.job && p.a === null,a.carry || a.load); nestAnt(a.sp,stOf(c,a.sp),x,y,an,len,ak,ap);
    kTier(a,x,y,an,len);
    if (ur(a.sp) === 'myrmeco' && a.bauch > 1){ const q = Math.sqrt(a.bauch/VO.topf)*len*.3; oval(ctx,x-Math.cos(an)*len*.24,y-Math.sin(an)*len*.24,q,q*.92,0,'rgba(255,184,40,.85)','#7a4408'); oval(ctx,x-Math.cos(an)*len*.24-q*.3,y-Math.sin(an)*len*.24-q*.3,q*.28,q*.2,0,'rgba(255,245,200,.9)'); }
    if (a.gast){ ctx.strokeStyle = 'rgba(255,216,74,.85)'; ctx.lineWidth = Math.max(1.5,ts*.035); ctx.beginPath(); ctx.arc(x,y,len*.6,0,6.283); ctx.stroke(); }
    const hx = x+Math.cos(an)*len*.52, hy = y+Math.sin(an)*len*.52, ld = a.carry ? 'food' : a.load; if (ld === 'food') klumpen([[a.carry && a.ck || a.job && a.job.k === 'beute' && 'carcass' || mixArt(R,a.no),hx,hy,a.no]],ts*.14); else if (ld && SORTE[ld]) sorte(ld,hx,hy,ts*(ld === 'egg' ? .11 : ld === 'chit' ? .17 : .13));
    if (a.hitT && g.t-a.hitT < .3) bissFx(hx,hy,an,(g.t-a.hitT)/.3,ts*.62,NATUR[a.sp].fx.acid);
    if (a.hp < a.maxHp) bar(x,y-len*.4-4,ts*.7,a.hp/a.maxHp,'#8fd16a');
  }
  if (!kD) kZ();
  leichen(L);
  // Eindringlinge
  const iA = (u,p) => { const Z = u.k === 'spider' || u.k === 'ladybug'; twGeht(u,(p.x-ox)/ts,(p.y-oy)/ts,u.king ? 2.5 : INV_X[u.k] && INV_X[u.k].sp ? antLen(INV_X[u.k].sp)*ART_K : nestLen(u.k,u.T,1)*(u.k === 'ladybug' ? 2 : 1.5),Z ? 'wolf' : INV_X[u.k] && INV_X[u.k].sp && !isZ(INV_X[u.k].sp) ? 'ameise' : 'tier'); return twAkt(u,p.a !== null); };
  R.inv.forEach((u,k) => { const p = pos(u), big = u.k === 'spider', off = ((k*29)%7-3)/7*ts*(big ? 0 : .4); if (p.a !== null) u.na = p.a; const x = p.x+off, y = p.y+off*.6; oval(ctx,x,y+ts*.2,ts*.5,ts*.16,0,'rgba(60,10,6,.3)');
    if (big){ const s = {x:0,y:0,a:0,ph:u.ph,hp:1,maxHp:1,akt:iA(u,p)}; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(ts/22,ts/22); drawSpider(s); ctx.restore(); }
    else if (INV_X[u.k] && INV_X[u.k].sp && istBild(INV_X[u.k].sp)){ ctx.strokeStyle = 'rgba(255,60,40,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x,y+ts*.1,ts*.5,ts*.3,0,0,6.283); ctx.stroke(); nestAnt(INV_X[u.k].sp,1,x,y,u.na ?? 1.57,antLen(INV_X[u.k].sp)*ts,...iA(u,p)); }
    else if (INV_X[u.k] && twAn(INV_X[u.k].sp)){ ctx.strokeStyle = 'rgba(255,60,40,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x,y+ts*.1,ts*.5,ts*.3,0,0,6.283); ctx.stroke(); nestAnt(INV_X[u.k].sp,1,x,y,u.na ?? 1.57,antLen(INV_X[u.k].sp)*ts,...iA(u,p)); }
    else if (INV_X[u.k]) underAnt(x,y,u.na ?? 1.57, antLen(INV_X[u.k].sp)*ts/15, '#ff3b2e', INV_X[u.k].sp, 'soldier');
    else if (u.king && kingBild(kingOf(gbL(),R),x,y,u.na ?? 1.57,ts*2.5,u.ph,...iA(u,p))){}
    else if (twFeind(u.k,u.T,...iA(u,p),x,y,u.na ?? 1.57,u.king ? ts*1.9 : nestLen(u.k,u.T,ts))){}
    else { const fr = insSprite(u.k,u.T,((u.ph|0)%6+6)%6), w = u.king ? ts*2.7 : Math.min(ts*1.9, bugSz(u.k,u.T)*1.68*ts/16), q = w/fr.width; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(q,q); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
    if (u.hitT && g.t-u.hitT < .25) bissFx(x,y,k,(g.t-u.hitT)/.25,ts*(big || u.king ? 1.1 : .7));
    bar(x,y-ts*(big ? 1.1 : u.king ? 1.45 : .7),ts*(big ? 2 : .9),u.hp/u.maxHp,'#ff6a4a'); });
  gNest(c,L,tt); zNest(c,L); kNestBild(c,L,tt); raubOben(c,L,pos);
  if (R.fund && g.t-R.fund.t < 2){ const F = R.fund, k = (g.t-F.t)/2, a = tileC(L,F.i), y = a.y-ts*k*.9; ctx.globalAlpha = Math.min(1,(1-k)*2.5); for (let j=0;j<7;j++){ const w = j*.9+k; ctx.strokeStyle = 'rgba(255,232,150,.8)'; ctx.lineWidth = ts*.05; ctx.beginPath(); ctx.moveTo(a.x+Math.cos(w)*ts*(.35+k*.3),y+Math.sin(w)*ts*(.35+k*.3)); ctx.lineTo(a.x+Math.cos(w)*ts*(.5+k*.4),y+Math.sin(w)*ts*(.5+k*.4)); ctx.stroke(); } if (F.k === 'chit') sorte('chit',a.x,y,ts*.24); else klumpen([0,1,2].map(j => ['leaf',a.x+(j-1)*ts*.2,y+(j%2)*ts*.13,j]),ts*.13); nText('+'+F.n,a.x+ts*.5,y-ts*.32,Math.max(12,ts*.3),'#fff3b0'); ctx.globalAlpha = 1; }
  // Aufwertung fertig: Schein über dem Revier
  if (R.neu && g.t-R.neu.t < 2.5){ const l = isR(R.neu.sp) ? rvTiles(c,R.neu.sp) : queenTiles(c), k = (g.t-R.neu.t)/2.5; ctx.fillStyle = `rgba(255,240,170,${.5*(1-k)})`; for (const i of l){ const a = tileC(L,i); ctx.beginPath(); ctx.arc(a.x,a.y,ts*(.4+k*.7),0,6.283); ctx.fill(); } }
  // Namen über den Bereichen: passen sich der Breite an, weichen einander aus und bleiben unter keiner Anzeige liegen
  const fs = Math.max(11,Math.min(17,ts*.36)), NA = []; const name = (X,Y,z1,col,z2,br) => { ctx.font = `700 ${fs}px "Fredoka", system-ui, sans-serif`; const w = ctx.measureText(z1).width, f = Math.max(10.5,Math.min(fs,fs*br/w)), W2 = Math.max(w*f/fs, z2 ? ctx.measureText(z2).width*.82*f/fs : 0)/2+4, h = z2 ? f*1.95 : f*1.05; NA.push({X:VW > W2*2 && X > -W2 && X < VW+W2 ? Math.max(W2,Math.min(VW-W2,X)) : X,Y,z1,z2,f,col,W2,h}); };
  name(qx,oy+q0.gy*ts-ts*.14,'Königin','#ffc4e6','',ts*2.2); if (raubAn() && G.splK){ const a = tileC(L,sockel(1)); name(a.x,a.y-ts*1.64,'Splitterkammer','#ffd45e','',ts*3); }
  const Zl = {}; for (let i=0;i<N.rv.length;i++) if (N.rv[i]){ const z = Zl[N.rv[i]] = Zl[N.rv[i]] || {x:0,y:1e9,n:0,f:0,a:1e9,b:0}, X = i%NW; z.x += X+.5; z.a = Math.min(z.a,X); z.b = Math.max(z.b,X+1); z.y = Math.min(z.y,(i/NW)|0); z.n++; if (N.fit[i]) z.f++; }
  for (const k in Zl){ const id = +k, z = Zl[k], sp = id <= 10 && R.deck[id-1], X = ox+z.x/z.n*ts, Y = oy+z.y*ts-ts*.14, fertig2 = sp ? z.f >= NATUR[sp].min : z.f > 0; if (id <= 10 && !sp) continue;
    const t2 = z.f < z.n || !fertig2 ? z.f+' / '+(sp ? Math.max(z.n,NATUR[sp].min) : z.n)+' gebaut' : sp ? rvPop(c,sp)+' / '+rvCap(c,sp)+(stOf(c,sp) > 1 ? ' · Stufe '+stOf(c,sp) : '') : id === LAGER ? Math.floor(rest)+' Futter' : R.brood.filter(b => !b.home).length+' / '+z.f*BAU.brut+' Brut';
    name(X,Y,sp ? SPECIES[sp].n : zName(c,id),sp ? '#ffb59a' : id === LAGER ? '#a5d8ff' : '#ffc4e6',t2,(z.b-z.a)*ts); }
  const fertigN = []; NA.sort((a,b) => b.Y-a.Y || a.X-b.X); for (const n of NA){ for (let v=0;v<6;v++){ const o = fertigN.find(o => Math.abs(o.X-n.X) < o.W2+n.W2 && n.Y > o.Y-o.h-n.f*.2 && n.Y-n.h < o.Y+o.f*.2); if (!o) break; n.Y = o.Y-o.h-n.f*.35; } fertigN.push(n);
    const r = chips.find(r => n.X+n.W2 > r[0] && n.X-n.W2 < r[2] && n.Y+n.f*.5 > r[1] && n.Y-n.h < r[3]); if (r){ const y = r[3]+n.h; if (y-n.Y > ts*.9+n.f) continue; n.Y = y; } nText(n.z1,n.X,n.z2 ? n.Y-n.f*.95 : n.Y,n.f,n.col); if (n.z2) nText(n.z2,n.X,n.Y,n.f*.82,'#fff'); }
  if (rtool.k === 'queen' && hoverT){ const r = ROOM.queen, p = placeAt(c,'queen',hoverT.x,hoverT.y), ok = revSpotOk(c,p); ctx.fillStyle = ok ? 'rgba(90,200,110,.35)' : 'rgba(230,80,60,.35)'; ctx.strokeStyle = ok ? '#5fd07a' : '#e8553f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(ox+p.gx*ts+1,oy+p.gy*ts+1,r.w*ts-2,r.h*ts-2,6); ctx.fill(); ctx.stroke(); }
  // Zielhilfe des Tutorials
  const T = R.tutZu !== R.tut && revTut(c); if (T && T.at){ const i = T.at(c); if (i >= 0){ const kq = QT.includes(i), a = kq ? {x:qx, y:oy+(q0.gy+1)*ts} : tileC(L,i), r = ts*((kq ? 1.35 : 1)+.12*Math.sin(tt*4)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x,a.y,r,0,6.283); ctx.stroke(); ctx.strokeStyle = '#efa63c'; ctx.beginPath(); ctx.arc(a.x,a.y,r+3,0,6.283); ctx.stroke(); } }
}
let chips = [];   // Flächen der Anzeigen oben, dort steht kein Name
const revSpotOk = (c,p) => spotOk(c,'queen',p.gx,p.gy,0);

// ---------- Tutorial: ein Schritt nach dem anderen, mit Ring an der richtigen Stelle ----------
const qTile = c => queenTiles(c)[0], zPlan = (c,z) => { const id = zoneId(c,z); return c.nest.rv.reduce((s,v) => s+(v === id ? 1 : 0), 0); }, planned = zPlan;
const besides = c => { const q = c.chambers[0]; return nIdx(Math.min(NW-1,q.gx+3), q.gy); };
const freiN = c => { let n = 0; for (let i=0;i<c.nest.rv.length;i++) if (frei(c,i) || c.nest.rv[i]) n++; return n; };
const freiAt = c => { for (let i=0;i<c.nest.rv.length;i++) if (frei(c,i) && !c.nest.rv[i] && i > NW*3) return i; return -1; };
const RTUT = {
  0:[
    {t:'Das ist deine Königin. Tippe sie an.', at:qTile, done:c => c.rev.sawQ},
    {t:'Tippe auf die Schaufel. In der Erde erscheint ein Raster.', knopf:'dig', done:c => rtool.k === 'dig' || c.nest.dug > 3 || c.nest.mk.includes(1)},
    {t:'Ziehe neben der Königin über mindestens 4 Blöcke. Gelbe Blöcke räumen deine Arbeiterinnen weg.', stark:1, at:besides, done:c => c.nest.mk.filter(v => v === 1).length+c.nest.dug >= 4},
    {t:'Sie tragen die Erde Block für Block nach oben. Warte, bis die Fläche frei ist.', stark:1, done:c => c.nest.dug >= 4},
    {t:'Gebaut wird nur auf freier Fläche. Tippe auf den Hammer und wähle „Brutstätte“.', knopf:'bau', done:c => (rtool.k === 'bau' && rtool.z === 'brut') || zPlan(c,'brut') >= 4},
    {t:'Ziehe über 4 freie Blöcke. Arbeiterinnen holen Futter und bauen damit.', stark:1, at:freiAt, done:c => zPlan(c,'brut') >= 4},
    {t:'Jetzt fehlt Futter. Tippe auf den Pfeil nach oben.', knopf:'view', done:c => view === 'surface' || c.st.gathered >= 20},
    {t:'Wähle „Duftspur“ und ziehe eine Linie vom Hügel zum Futter. Sammlerinnen folgen dem Duft.', done:c => c.st.gathered >= 20},
    {t:'Futter geht zur Königin, erst dann legt sie Eier. Tippe sie im Nest an und drücke bei ihr auf den grünen Kreis.', at:qTile, done:c => c.rev.auto.lasius || c.st.born > 0 || c.rev.brood.length > 1},
    {t:'Sieh zu: Ei, Larve, Puppe, Ameise. Arbeiterinnen tragen die Eier in die Brutstätte und füttern sie.', done:c => c.st.born >= 3},
  ],
  1:[
    {t:'Neu: das Futterlager. Grabe Platz, tippe auf den Hammer und baue 4 Blöcke Lager.', knopf:'bau', done:c => zPlan(c,'lager') >= 4},
    {t:'Tippe die Königin an und lass Gelbe Wiesenameisen schlüpfen. Sie graben und bauen am besten.', at:qTile, done:c => c.rev.auto.flavus || rvPop(c,'flavus')},
    {t:'Grabe einen Gang nach unten und an seinem Ende eine freie Fläche von 2 × 2 Blöcken, mindestens in Tiefe 9.', knopf:'dig', done:c => { const m = flow(c,'ent',[ENT0()]); for (let y=9;y<NH-1;y++) for (let x=0;x<NW-1;x++) if (tileFree(c,x,y) && m[nIdx(x,y)] >= 0 && spotOk(c,'queen',x,y,0)) return true; return qDeep(c) >= 9; }},
    {t:'Tippe die Königin an, wähle „Umziehen“ und dann die neue Kammer. Je länger der Weg, desto sicherer ist sie.', at:qTile, done:c => qDeep(c) >= 9},
  ],
  2:[
    {t:'Gleich kommen Räuber. Nur Kämpferinnen brauchen ein Revier. Grabe 6 Blöcke frei, am besten am Weg zur Königin.', knopf:'dig', done:c => zPlan(c,'rufa') > 0 || freiN(c) >= 12},
    {t:'Hammer antippen, „Rote Waldameise“ wählen und über 6 freie Blöcke ziehen.', knopf:'bau', done:c => zPlan(c,'rufa') >= 6},
    {t:'Tippe das fertige Revier an und drücke „Immer voll“. Kriegerinnen sammeln nichts, sie beschützen das Volk.', at:c => rvTiles(c,'rufa')[0] ?? -1, done:c => c.rev.auto.rufa || rvPop(c,'rufa')},
    {t:'Tippe das Revier an und wähle die Aufgabe: „Kämpfen“ schickt sie bei Gefahr los, „Wache“ stellt sie an den Weg zur Königin. Ziel: 9 bis 18 Blöcke Weg.', done:c => pathLen(c) >= 9 && rvPop(c,'rufa') >= 3},
  ],
};
RTUT[3] = [
  {t:'Neu: Aufwerten. Besiegte Feinde lassen Chitin fallen. Tippe ein Revier an und drücke „Aufwerten“, dann verändern sich Raum und Tiere.', done:c => Object.keys(c.rev.lv).length > 0 || Object.keys(c.rev.ups).length > 0 || !c.rev.deck.some(sp => aufGeht(c,sp))},
];
RTUT[4] = [
  {t:'Neu: der Schwerpunkt. Tippe die Königin an und wähle „Schwerpunkt“. Sie verteilt drei Dufttropfen auf Futter, Graben, Brut und Schutz.', at:qTile, done:c => Object.keys(DUFT0).some(k => duVon(c)[k] !== DUFT0[k]) || rpan && rpan.k === 'duft'},
];
RTUT[6] = [
  {t:'Neu: Dein Volk trägt jetzt fünf Arten. Baue Reviere für zwei kämpfende Arten.', knopf:'bau', done:c => revArten(c.rev.deck).filter(sp => zPlan(c,sp) >= NATUR[sp].min).length >= Math.min(2,revArten(c.rev.deck).length)},
];
RTUT[7] = [
  {t:'Geh nach oben und ziehe eine Spur zu den Blattläusen. Ihr Honigtau wächst immer nach.', done:c => (c.rev.honig || 0) >= 10},
  {t:'Marienkäfer fressen die Herde. Setze mit „Angriff hier“ die Fahne neben die Läuse, dann warten deine Kriegerinnen dort.', done:c => !!c.rally || !c.rev.deck.some(sp => NATUR[sp].auf.includes('kampf'))},
];
RTUT[8] = [
  {t:'Halte Spuren von den Sandtrichtern fern. Setze mit „Angriff hier“ die Fahne an einen Trichter, um den Ameisenlöwen anzugreifen.', done:c => !!c.rally || (G.bugKills || 0) > 0},
];
RTUT[13] = [
  {t:'Mittags glüht der Sand. Dann bleiben deine Sammlerinnen im Nest, nur die Silberameise läuft weiter. Bestelle sie bei der Königin.', at:qTile, done:c => !c.rev.deck.includes('cata') || c.rev.auto.cata || rvPop(c,'cata') > 0},
];
RTUT[22] = [
  {t:'Im Winter wächst draußen nichts nach. Baue ein großes Futterlager und bring die Königin auf Tiefe 9 oder tiefer.', done:c => qDeep(c) >= 9 && zTiles(c,LAGER).length > 0},
];
function revTut(c){ const l = G.opts.mode === 'story' && RTUT[G.opts.level]; if (!l) return null; const R = c.rev; R.tut = R.tut || 0; for (let k=l.length-1;k>R.tut;k--) if (l[k].stark && l[k].done(c)){ R.tut = k; break; }   // wer schon weiter ist, bekommt keine alten Schritte mehr gezeigt
  while (R.tut < l.length && l[R.tut].done(c)){ R.tut++; if (R.tut === l.length) toast('Gut gemacht! Ab hier entscheidest du.','good'); } return l[R.tut] || null; }

// ---------- Leiste und Anzeige ----------
$('rtutX').addEventListener('click', () => { const R = G.colonies[0].rev; if (R){ R.tutZu = R.tut; revHud(); } });   // schließt diesen Schritt, der nächste meldet sich wieder
$('goals').addEventListener('click', () => { if (revOn()){ $('goals').classList.toggle('zu'); revHud(); } });
function revHud(){
  const on = !!revOn(); $('app').classList.toggle('rev', on); $('app').classList.toggle('duel', duelOn()); $('rtut').hidden = true; $('rinfo').hidden = true; $('ralarm').hidden = true; if (!on) return;
  const c = G.colonies[0], R = c.rev, L = G.cfg.story;
  $('ralarm').hidden = !(R.inv.length && view === 'surface' && !modal); if (R.inv.length) $('ralarm').querySelector('b').textContent = R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest!';
  $('sPop').textContent = c.ants.length+(revCap(c) ? ' / '+revCap(c) : ''); $('sFood').textContent = Math.floor(c.food)+' / '+revStore(c); $('sFood').classList.toggle('full',c.food >= revStore(c)-1);
  const bv = $('btnView'), vn = view === 'under' ? 'Nach oben' : 'Ins Nest'; if (bv.title !== vn || !bv.querySelector('.sy')){ bv.querySelector('.sy')?.remove(); bv.insertAdjacentHTML('afterbegin',sym(view === 'under' ? 'up' : 'down')); bv.title = vn; } bv.querySelector('b').textContent = vn;
  const T = revTut(c), kn = T && T.knopf; document.querySelectorAll('#app .ruf').forEach(b => b.classList.remove('ruf')); bv.classList.toggle('ruf',kn === 'view'); if (T && !modal && R.tutZu !== R.tut && (!rpan || T.at === qTile)){ $('rtut').hidden = false; if ($('rtutT').textContent !== T.t) $('rtutT').textContent = T.t; }
  const nx = waveAt(L,R.wave), boss = L.boss && !R.boss ? bossT(L,R)-G.t : null, nw = nx ? nx.t-G.t : 1e9;
  const alarm = R.inv.length ? R.inv.length+' im Nest' : boss !== null && boss < nw ? 'Boss '+fmtT(Math.max(0,boss)) : nx ? fmtT(Math.max(0,nw)) : '';
  const at = $('sAtt'); at.hidden = !alarm; at.querySelector('b').textContent = alarm; at.classList.toggle('a',R.inv.length > 0); at.title = R.inv.length ? 'Feinde im Nest' : boss !== null && boss < nw ? bossN(L)+' kommt' : 'Nächster Angriff';
  $('app').querySelector('.stat-mat').hidden = !abChit(); revZeit(); zahmHud(); raubHud();
  const h = (duelOn() ? duelInfo() : '')+(heatOn() ? '<span class="a">'+(frostOn() ? 'Schneesturm' : 'Hitze')+'</span>' : '')+(R0gb() >= 1 ? '<span class="a">Hochwasser</span>' : ''); $('rinfo').hidden = !h; if ($('rinfo').innerHTML !== h) $('rinfo').innerHTML = h;
  if (h) $('rinfo').style.top = ($('goals').hidden ? 8 : $('goals').offsetTop+$('goals').offsetHeight+6)+'px';
  chips = ['goals','rinfo','rtut'].map($).filter(e => e && !e.hidden && e.offsetWidth).map(e => { const l = e.id === 'rtut' && getComputedStyle(e).transform !== 'none' ? e.offsetLeft-e.offsetWidth/2 : e.offsetLeft; return [l-2,e.offsetTop-2,l+e.offsetWidth+2,e.offsetTop+e.offsetHeight+2]; });
  revBar(c); revPan(c); if (kn && kn !== 'view' && view === 'under'){ const b = rpan ? $('rpanX') : $('buildG').querySelector(`[data-rt="${kn}"]`) || (rtool.k !== kn && $('buildG').querySelector('[data-rt="none"]')); if (b) b.classList.add('ruf'); }
}
function revZeit(){ const p = $('rPause'), k = speed ? 'pause' : 'spiel'; if (p.dataset.k !== k){ p.dataset.k = k; p.innerHTML = sym(k); p.setAttribute('aria-label', speed ? 'Pause' : 'Weiter'); } p.classList.toggle('a',!speed); $('rTempo').querySelector('b').textContent = (speed || rtempo)+'×'; }
let rtempo = 1;
$('rPause').addEventListener('click', () => { if (speed) rtempo = speed; setSpeed(speed ? 0 : rtempo); revZeit(); });
$('rTempo').addEventListener('click', () => { rtempo = (speed || rtempo)%3+1; setSpeed(rtempo); revZeit(); });
const tonTxt = () => { $('mTon').textContent = AUD.on ? 'Ton ausschalten' : 'Ton einschalten'; };
$('rMenu').addEventListener('click', () => { tonTxt(); $('mHome').textContent = duelOn() ? 'Duell verlassen' : 'Speichern und zum Hauptmenü'; openModal('msheet'); });
$('mTon').addEventListener('click', () => { audToggle(); tonTxt(); });
$('mHome').addEventListener('click', () => { closeModal(); if (duelOn()){ openSend(); DU.quit = true; renderSend(); } else toMenu(); });

const abLager = () => G.opts.mode !== 'story' || G.opts.level >= 1, abChit = () => G.opts.mode !== 'story' || G.opts.level >= 3, abZug = () => G.opts.mode !== 'story' || G.opts.level >= 1, abDuft = () => G.opts.mode !== 'story' || G.opts.level >= 4;
const zSym = z => NATUR[z] ? `<img src="${antPic(z,stOf(G.colonies[0],z))}" alt="">` : sym(z);
const preis = (k,n) => `<i class="pr">${k ? sym(k) : ''}${n}</i>`;
const knopf = (attr,bild,n,cl = '',pr = '') => `<button class="rb ${cl}" ${attr}><span>${bild}${pr}</span>${n}</button>`;   // runder Knopf mit Symbol, Preis und einem Wort
function bauWahl(c){   // was der Hammer bauen kann
  const l = [['brut','Brutstätte']]; if (abLager()) l.push(['lager','Futterlager']); for (const sp of c.rev.deck) if (isR(sp)) l.push([sp,spName(sp)]); return l; }
function revBar(c){   // unten rechts: nur die Werkzeuge, die gerade gebraucht werden
  const el = $('buildG'), k0 = rtool.k, b = (k,s,n,cl = '') => `<button class="rk ${cl}" data-rt="${k}" aria-pressed="${k0 === k}" aria-label="${n}">${sym(s)}<b>${n}</b></button>`;
  const h = k0 === 'dig' || k0 === 'fill' ? (abLager() ? b('fill','fill','Zuschütten','klein') : '')+b('none','ok','Fertig','gn klein')+b('dig','dig','Graben') : k0 === 'bau' ? b('none','ok','Fertig','gn') : k0 === 'queen' ? b('none','weg','Abbrechen','rot2') : b('bau','bau','Bauen')+b('dig','dig','Graben');
  if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; }
  const w = $('bauwahl'); w.hidden = !((k0 === 'bau' || k0 === 'queen') && view === 'under' && !modal); if (w.hidden) return;
  if (k0 === 'queen'){ const hq = '<small>Tippe eine freie Fläche von 2 × 2 Blöcken an.</small>'; if (w.dataset.h !== hq) w.innerHTML = w.dataset.h = hq; return; }
  if (!rtool.z || !bauWahl(c).some(z => z[0] === rtool.z)) rtool.z = bauWahl(c)[0][0];
  const z = rtool.z, hw = `<div class="rl">${bauWahl(c).map(([k,n]) => knopf(`data-bz="${k}" aria-pressed="${z === k}"`,zSym(k),n,z === k ? 'on' : '',preis('food',BAU.futter))).join('')}</div><small>${NATUR[z] ? `${Math.min(zPlan(c,z),NATUR[z].min)} von mindestens ${NATUR[z].min} Blöcken` : z === 'brut' ? 'Mehr Platz für Eier und Arbeiterinnen' : 'Mehr Platz für Futter'}. Ziehe über freie Fläche.</small>`;
  if (w.dataset.h !== hw){ const l = w.querySelector('.rl'), x = l ? l.scrollLeft : 0; w.innerHTML = hw; w.dataset.h = hw; w.querySelector('.rl').scrollLeft = x; }
}
$('buildG').addEventListener('click', e => { const b = e.target.closest('[data-rt]'); if (!b || !revOn()) return; const k = b.dataset.rt; rpan = null; rtool = {k:rtool.k === k ? 'none' : k, z:rtool.z}; revHud(); });
$('bauwahl').addEventListener('click', e => { const b = e.target.closest('[data-bz]'); if (!b) return; rtool.z = b.dataset.bz; revHud(); });

// ---------- Feld unten: was man antippt, zeigt seine Funktionen als Symbole ----------
const TSYM = {sammeln:'food', graben:'dig', pflegen:'pflegen', kampf:'duell', wache:'wache', spaehen:'spaehen', speichern:'speichern', patrouille:'wache', beide:'task'};
function legen(c,sp){   // darf gerade ein Ei gelegt werden? Text = Grund, warum nicht
  const R = c.rev, q = R.q.filter(x => x === sp).length+rvBrood(c,sp), n = rvPop(c,sp), max = isW(sp) ? wMax(sp) : rvCap(c,sp);
  return {n, q, max, nein:!isW(sp) && !rvReady(c,sp) ? 'Baue zuerst ein Revier für diese Art.' : n+q < max ? '' : isW(sp) ? 'Mehr Tiere dieser Art gehen nicht.' : isR(sp) ? 'Das Revier ist voll. Vergrößere es.' : 'Kein Platz mehr. Vergrößere die Brutstätte.'}; }
const zahl = (c,sp) => { const L = legen(c,sp); return sym('volk')+L.n+(isR(sp) || isW(sp) ? ' / '+L.max : '')+(L.q ? `<em>+${L.q}</em>` : ''); };
function karte(c,sp){   // eine Art im Feld der Königin
  const L = legen(c,sp), an = c.rev.auto[sp], rdy = isW(sp) || rvReady(c,sp), plan = isR(sp) ? zPlan(c,sp) : 0;
  return `<div class="rc" style="--rc:${RAR[NATUR[sp].r].c}"><button class="rcb" data-ra="open" data-sp="${sp}" aria-label="${SPECIES[sp].n} öffnen"><img src="${antPic(sp,stOf(c,sp))}" alt=""><b>${spName(sp)}</b><small>${zahl(c,sp)}</small></button>${rdy
    ? `<div class="rcz"><button class="ei${zChit(sp) ? ' zwei' : ''}" data-ra="one" data-sp="${sp}" aria-disabled="${!!L.nein}" aria-label="${isZ(sp) ? 'Eins zieht ein' : '1 Ei'} für ${broodCost(sp)} Futter${zChit(sp) ? ' und '+zChit(sp)+' Chitin' : ''}">${zChit(sp) ? '' : sym(isZ(sp) ? 'down' : 'egg')}${sym('food')}${broodCost(sp)}${zChit(sp) ? sym('chit')+zChit(sp) : ''}</button><button class="lo" data-ra="auto" data-sp="${sp}" aria-pressed="${!!an}" aria-label="Immer voll halten">${sym('auto')}</button></div>`
    : `<button class="ei bauen" data-ra="draw" data-sp="${sp}">${sym('bau')}${plan ? rvTiles(c,sp).length+' / '+Math.max(plan,NATUR[sp].min)+' gebaut' : 'Revier bauen'}</button>`}</div>`; }
function aufKnopf(c,sp){   // Chitin wertet Raum und Tiere zusammen auf, die Kartenstufe begrenzt
  if (!abChit() || isW(sp) || !rvReady(c,sp) || stOf(c,sp) >= 5) return ''; const u = c.rev.ups[sp], n = aufCost(c,sp), geht = aufGeht(c,sp);
  return knopf(`data-ra="auf" data-sp="${sp}" aria-disabled="${!!u || !geht || c.mat.chit < n}"`,sym('star'),'Aufwerten',u ? 'bl on' : 'bl',preis('chit',u ? Math.floor(u.da)+'/'+u.n : n)); }
const kopfB = (bild,n,sub,pips = '') => `<div class="rh">${bild}<b>${n}</b>${pips}<small>${sub}</small></div>`, strich = '<hr>';
function panHtml(c){
  const R = c.rev, p = rpan;
  if (p.k === 'queen'){ const n = pathLen(c), hung = R.qf < 5; return [`${sym('food')} ${Math.floor(R.qf)} bei der Königin${hung ? '. <b>Sie hungert und legt keine Eier</b>' : ''} · ${sym('egg')} ${R.brood.length} von ${brutCap(c)} Brutplätzen${abZug() ? ` · Weg zu ihr <b class="${n >= 9 && n <= 18 ? 'g' : 'w'}">${n < 0 ? pathWord(n) : n+', '+pathWord(n)}</b>` : ''}`,
    R.deck.map(sp => karte(c,sp)).join('')+strich+knopf('data-ra="zone" data-k="brut"',sym('brut'),'Brutstätte','ros',preis('food',BAU.futter))+(abDuft() ? knopf('data-ra="duft"',sym('tropfen'),'Schwerpunkt','ros') : '')+(abZug() ? knopf(`data-ra="move" aria-disabled="${R.inv.length > 0}"`,sym('zieh'),'Umziehen','ros') : '')+knopf('data-ra="info"',sym('info'),'Info')]; }
  if (p.k === 'duft'){ const D = duVon(c), w = k => Math.round(duMehr(c,k)*100); return ['Die Königin verteilt drei Dufttropfen. Tippe an, was wichtiger werden soll.',
    Object.keys(DUFT).map(k => `<button class="rb duf ${D[k] > DUFT0[k] ? 'on' : ''}" data-ra="tropf" data-k="${k}" aria-label="${DUFT[k].n}: ${D[k]} von 3 Tropfen"><span>${sym(DUFT[k].s)}</span>${DUFT[k].n}<i class="trp">${[1,2,3].map(i => `<u class="${i <= D[k] ? 'v' : ''}"></u>`).join('')}</i><small class="${w(k) > 0 ? 'g' : w(k) < 0 ? 'w' : ''}">${w(k) ? (w(k) > 0 ? '+' : '−')+Math.abs(w(k))+' %' : 'normal'}</small></button>`).join('')+strich+knopf('data-ra="koen"',sym('krone'),'Zurück')]; }
  if (p.k === 'lager') return ['',kopfB(sym('lager'),'Futterlager',sym('food')+Math.floor(Math.max(0,c.food-R.qf))+' / '+revStore(c))+knopf('data-ra="zone" data-k="lager"',sym('plus'),'Vergrößern','',preis('food',BAU.futter))+knopf('data-ra="info"',sym('info'),'Info')+strich+knopf('data-ra="auflos" data-k="lager"',sym('weg'),'Auflösen','rot2')];
  if (p.k === 'brut'){ const B = R.brood.filter(b => !b.home); return ['',kopfB(sym('brut'),'Brutstätte',sym('egg')+B.length+' / '+zTiles(c,BRUT).length*BAU.brut)+knopf('data-ra="zone" data-k="brut"',sym('plus'),'Vergrößern','',preis('food',BAU.futter))+knopf('data-ra="info"',sym('info'),'Info')+strich+knopf(`data-ra="auflos" data-k="brut" aria-disabled="${B.length > 0}"`,sym('weg'),'Auflösen','rot2')]; }
  const sp = p.sp, N = NATUR[sp], st = stOf(c,sp), L = legen(c,sp), plan = isR(sp) ? zPlan(c,sp) : 0, rdy = isW(sp) || rvReady(c,sp);
  const pips = abChit() && !isW(sp) ? `<span class="pip" aria-label="Stufe ${st}">${[1,2,3,4,5].map(i => `<i class="${i <= st ? 'v' : ''}"></i>`).join('')}</span>` : '';
  return ['',kopfB(`<img src="${antPic(sp,st)}" alt="">`,spName(sp),rdy ? zahl(c,sp) : rvTiles(c,sp).length+' / '+Math.max(plan,N.min)+' gebaut',pips)
    +(rdy ? knopf(`data-ra="one" data-sp="${sp}" aria-disabled="${!!L.nein}"`,sym(isZ(sp) ? 'down' : 'egg'),isZ(sp) ? 'Einziehen' : 'Ei legen','ros',preis('food',broodCost(sp))+(zChit(sp) ? preis('chit',zChit(sp)) : ''))+knopf(`data-ra="auto" data-sp="${sp}" aria-pressed="${!!R.auto[sp]}"`,sym('auto'),'Immer voll',R.auto[sp] ? 'on' : '') : '')
    +aufKnopf(c,sp)+(isR(sp) ? knopf(`data-ra="draw" data-sp="${sp}"`,sym(rdy ? 'plus' : 'bau'),rdy ? 'Vergrößern' : 'Bauen','',preis('food',BAU.futter)) : '')
    +(N.auf.length > 1 ? strich+[...N.auf,'beide'].map(k => knopf(`data-ra="task" data-sp="${sp}" data-k="${k}" aria-pressed="${R.task[sp] === k}"`,sym(TSYM[k]),k === 'beide' ? 'Beides' : TASKS[k].n,R.task[sp] === k ? 'on' : '')).join('')+strich : '')
    +knopf('data-ra="info"',sym('info'),'Info')+(plan ? knopf(`data-ra="auflos" data-k="${sp}" aria-disabled="${rvPop(c,sp)+rvBrood(c,sp) > 0}"`,sym('weg'),'Auflösen','rot2') : '')];
}
function revPan(c){ const el = $('rpan'); if (view !== 'under' || rtool.k !== 'none' || G.over) rpan = null; if (!rpan && rcam){ if (Math.abs(ncam.y-rcam.n) < .01) ncam.y = rcam.v; rcam = null; } const an = !!rpan && !modal; $('app').classList.toggle('feld',an); el.hidden = !an; if (!an || rhalt) return;
  const [s,h] = panHtml(c), B = $('rpanB'), S = $('rpanS'); S.hidden = !s; if (S.dataset.h !== s) S.innerHTML = S.dataset.h = s; if (B.dataset.h !== h){ B.innerHTML = B.dataset.h = h; } el.classList.toggle('breit',rpan.k === 'queen'); mehr(); }
const mehr = () => { const B = $('rpanB'); $('rpan').classList.toggle('mehr',B.scrollWidth-B.clientWidth-B.scrollLeft > 12); };   // rechts geht es noch weiter
$('rpanB').addEventListener('scroll', mehr, {passive:true});
function panFrei(i){   // das Angetippte bleibt über dem Feld sichtbar
  const el = $('rpan'); if (el.hidden || i < 0) return; const L = nestLayout(), m = tileC(L,i).y, d = Math.min(m+L.ts*.9-(VH-el.offsetHeight-20), m-L.ts*.9); if (d > 0){ const v = ncam.y; ncam.y += d/L.ts; nestLayout(); rcam = {v, n:ncam.y}; } }
let rcam = null;   // beim Schließen zurück an die alte Stelle, außer man hat selbst geschoben
{ const el = $('rpan'); el.addEventListener('pointerdown', () => { rhalt = rdown = true; });
  el.addEventListener('click', e => { if (!rdown && e.detail) e.stopPropagation(); }, true);   // der Tipp, der das Feld öffnet, darf darin nichts auslösen
  for (const t of ['pointerup','pointercancel']) addEventListener(t, () => { if (rhalt) setTimeout(() => { rhalt = false; }, 60); }); }   // nicht neu zeichnen, solange ein Finger drückt
$('rpanX').addEventListener('click', () => { rpan = null; revHud(); });
// ---------- Eingabe im Nest ----------
let rpinch = null;
function revPinch(){   // zwei Finger: zoomen und verschieben; ein begonnener Strich zählt dann nicht
  const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; rdrag = null; camAuto = false;
  rpinch = {ts:L.ts, d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)), x:(mx-L.ox)/L.ts, y:(my-L.oy)/L.ts};
}
function nestZoom(p,f){ camAuto = false; const L = nestLayout(), x = (p.x-L.ox)/L.ts, y = (p.y-L.oy)/L.ts; ncam.ts = f > 1 ? Math.ceil(L.ts*f) : Math.floor(L.ts*f); ncam.ts = Math.max(nestFit(), Math.min(CAMZ, ncam.ts)); ncam.x = x-(p.x-VW/2)/ncam.ts; ncam.y = y-(p.y-VH*.46)/ncam.ts; }
function revDown(p){
  const c = G.colonies[0], t = nestPick(p.x,p.y); hoverT = t; rdrag = {p, t, on:null, moved:false, pan:true}; if (!t) return;
  const i = nIdx(t.x,t.y), N = c.nest;
  if (rtool.k === 'bau'){ if (N.rv[i] === zoneId(c,rtool.z) && !N.fit[i]) rdrag.on = false; else if (!N.rv[i] && frei(c,i)) rdrag.on = true; }
  else if (rtool.k === 'dig' && diggable(N.t[i])) rdrag.on = N.mk[i] !== 1;
  else if (rtool.k === 'fill' && (N.t[i] === 0 || N.mk[i] === 2)) rdrag.on = N.mk[i] !== 2;
  if (rdrag.on !== null) revPaint(t);
  rdrag.pan = rdrag.on === null && rtool.k !== 'queen';
}
function revPaint(t){ const c = G.colonies[0], i = nIdx(t.x,t.y); if (rtool.k === 'bau') revBau(c,i,rtool.z,rdrag.on); else if (rtool.k === 'dig'){ if (rdrag.on || c.nest.mk[i] === 1) revMark(c,i,rdrag.on ? 1 : 0); } else if (rtool.k === 'fill'){ if (rdrag.on || c.nest.mk[i] === 2) revMark(c,i,rdrag.on ? 2 : 0); } }
function revMove(p){
  if (rpinch){ if (pts.size < 2) return; const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; ncam.ts = Math.max(nestFit(), Math.min(CAMZ, rpinch.ts*Math.hypot(a.x-b.x,a.y-b.y)/rpinch.d)); ncam.x = rpinch.x-(mx-VW/2)/ncam.ts; ncam.y = rpinch.y-(my-VH*.46)/ncam.ts; return; }
  if (!rdrag) return; hoverT = nestPick(p.x,p.y); if (Math.hypot(p.x-rdrag.p.x,p.y-rdrag.p.y) > 8) rdrag.moved = true;
  if (rdrag.pan && rdrag.moved){ camAuto = false; const q = rdrag.l || rdrag.p; ncam.x -= (p.x-q.x)/ncam.ts; ncam.y -= (p.y-q.y)/ncam.ts; rdrag.l = p; return; }
  if (rdrag.on === null) return; const q = rdrag.l || rdrag.p, L = nestLayout(), n = Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/(L.ts*.4))+1;
  for (let k=1;k<=n;k++){ const t = nestPick(q.x+(p.x-q.x)*k/n, q.y+(p.y-q.y)*k/n); if (t) revPaint(t); } rdrag.l = p;
}
function revUp(){
  if (rpinch){ if (!pts.size) rpinch = null; return; }
  const d = rdrag, c = G.colonies[0]; rdrag = null; if (!d || !d.t) return;
  if (d.moved || d.on !== null) return;
  const {x,y} = d.t, i = nIdx(x,y);
  if (rpan && !(roomAt(c,x,y) === 0 || c.nest.rv[i])){ rpan = null; return revHud(); }
  if (rtool.k === 'queen'){ const e = moveQueen(c,x,y); toast(e || 'Die Königin ist umgezogen.', e ? 'rain' : 'good'); if (!e) rtool = {k:'none'}; revHud(); return; }
  const r = roomAt(c,x,y); if (r === 0){ openRev({k:'queen'},i); return hofTipp(); }
  const z = c.nest.rv[i]; if (z) return openRev(z <= 10 ? {k:'rv', sp:c.rev.deck[z-1]} : {k:z === LAGER ? 'lager' : 'brut'},i);
  toast(c.nest.t[i] === 3 ? 'Stein hält jeden auf, auch deine Gräberinnen.' : c.nest.t[i] === 0 ? 'Freie Fläche. Mit dem Hammer kannst du hier bauen.' : rtool.k === 'bau' ? 'Hier ist noch Erde. Grabe zuerst mit der Schaufel frei.' : 'Erde. Mit der Schaufel gräbst du sie weg.');
}
function openRev(s,i = -1){ rpan = s; rdown = false; rtool = {k:'none', z:rtool.z}; if (s.k === 'queen') G.colonies[0].rev.sawQ = true; $('rpanB').scrollLeft = 0; revHud(); panFrei(i); }
function revSheet(){   // Info-Seite: nur zum Lesen, die Knöpfe sind im Feld
  const c = G.colonies[0], R = c.rev, s = rsheet, T = (h,p) => `<div class="up"><h3>${h}</h3><p>${p}</p></div>`; let t, sub, h;
  if (s.k === 'queen'){ const n = pathLen(c); t = G.opts.level < 3 ? 'Deine Königin' : QUEENS[c.qKey].n; sub = `Leben ${Math.ceil(c.hp)} von ${c.maxHp} · Futter bei ihr ${Math.floor(R.qf)} · Weg zu ihr: ${n} Blöcke (${pathWord(n)})`;
    h = (G.opts.level < 3 ? '' : T(RQ[c.qKey].f,RQ[c.qKey].kann+` Jetzt ${qZahl(c.qKey,qSt(c))} ${RQ[c.qKey].e}.`))+qeListe(c.qKey,qSt(c),c.qe)+`<div class="up qw"><h3>${QST[qSt(c)-1]}, Stufe ${qSt(c)} von 5</h3>${QTEIL.map(T => { const q = qTeil(c,T), z = T.ab[q.st]; return `<p><b>${T.n}</b><span class="qb">${[1,2,3,4,5].map(i => `<i class="${i <= q.st ? 'on' : ''}"></i>`).join('')}</span><small>${z ? q.v+' von '+z : 'voll'}</small></p>`; }).join('')}<p>Sie wächst mit dem Durchschnitt aus allen vieren und schrumpft in dieser Runde nicht mehr.</p></div>`+T('Eier','Sie legt nur Eier, wenn genug Futter bei ihr liegt. „Ei legen“ bestellt ein Tier, „Immer voll“ legt von selbst nach. Tippe auf das Bild einer Art, um ihre Aufgabe einzustellen.')+T('Brutstätte',`Bei der Königin ist Platz für ${BAU.brut0} Eier, jeder gebaute Block bringt ${BAU.brut} dazu.`)
      +(abZug() ? T('Umziehen',`Die Königin zieht in eine freie Fläche von 2 × 2 Blöcken. Ein Weg von 9 bis 18 Blöcken schützt sie, ohne das Volk hungern zu lassen. Ab Tiefe 9 ist es gleichmäßig warm: Dort kostet die Brut am wenigsten (jetzt Tiefe ${qDeep(c)}${broodCost('lasius') > NATUR.lasius.cost ? ', +'+Math.round((depthF(c)-1)*100)+' % Brutkosten' : ''}).`) : '');
  } else if (s.k === 'lager'){ t = 'Futterlager'; sub = `${Math.floor(Math.max(0,c.food-R.qf))} Futter liegt hier, ${Math.floor(R.qf)} bei der Königin.`;
    h = T('Platz',`${zTiles(c,LAGER).length} Blöcke. Das Volk kann ${revStore(c)} Futter aufbewahren. Arbeiterinnen tragen von hier Futter zur Königin und zu den Baustellen.`)+T('Futter','Alles Futter zählt gleich viel. Im Lager wird es zu einer Masse, die mit jedem Klumpen steigt. Reicht sie bis oben, ist das Lager voll.')+(abChit() ? T('Chitin',`${Math.floor(c.mat.chit)} Stück. Damit wertest du Reviere und Tiere auf.`) : '')+T('Auflösen','Die Fläche wird wieder frei, das Futter geht zur Königin.');
  } else if (s.k === 'brut'){ const n = zTiles(c,BRUT).length, B = R.brood.filter(b => !b.home), z = (a,b) => B.filter(q => q.t >= a && q.t < b).length; t = 'Brutstätte'; sub = `${B.length} von ${n*BAU.brut} Plätzen belegt. Hier wächst die Brut schneller als bei der Königin.`;
    h = T('Brut',`${z(0,.3)} Eier · ${z(.3,.7)} Larven · ${z(.7,9)} Puppen${B.some(b => b.hungry) ? ' · Larven hungern, es fehlt Futter' : ''}`)+T('Volk',`Platz für ${wCap(c)} Arbeiterinnen und Sammlerinnen, ${Math.ceil(wVoll(c))} belegt. Jeder Block schafft ${BAU.volk} Plätze mehr.`)+T('Auflösen','Geht nur, wenn keine Brut darin liegt.');
  } else { const sp = s.sp, N = NATUR[sp]; t = SPECIES[sp].n; sub = N.kann;
    h = `<div class="up rcard" style="border-color:${RAR[N.r].c}"><div class="rtop"><img src="${antPic(sp,stOf(c,sp))}" alt=""><div>${rarTag(sp)}<p>${isW(sp) ? 'Verteidigerin, braucht kein Revier' : (isR(sp) ? 'Lebt in ihrem Revier' : 'Arbeitet im ganzen Nest')+' · Stufe '+stOf(c,sp)}</p></div></div></div>`+T('Aufgaben',N.auf.map(k => `<b>${TASKS[k].n}</b>: ${TASKS[k].d}.`).join('<br>'))
      +(isZ(sp) ? T('Einzug',`Kostet ${broodCost(sp)} Futter${zChit(sp) ? ` und ${zChit(sp)} Chitin` : ''}. Es kommt von draußen und legt keine Eier.`) : '')+(isR(sp) ? T('Revier',`Mindestens ${N.min} Blöcke. ${N.je >= 1 ? N.je+(N.je > 1 ? ' Tiere' : ' Tier')+' je Block' : '1 Tier auf 2 Blöcken'}. Auflösen geht nur, wenn keine Tiere mehr darin leben.`) : '')+(abChit() && !isW(sp) && stOf(c,sp) < 5 ? T('Aufwerten',aufGeht(c,sp) ? `Stufe ${stOf(c,sp)+1} kostet ${aufCost(c,sp)} Chitin. Tiere und Revier verändern sich.` : `Stufe ${stOf(c,sp)+1} braucht eine höhere Kartenstufe (Karte: ${cardLv(sp)}).`) : '')
      +`<div class="up nat"><h3>In der Natur</h3><i>${SPECIES[sp].latin}</i><p>${N.natur}</p></div>`; }
  $('rTitle').textContent = t; $('rSub').textContent = sub; $('rBody').innerHTML = h;
}
$('rpanB').addEventListener('click', e => { const b = e.target.closest('[data-ra]'); if (!b || !rpan) return; const c = G.colonies[0], R = c.rev, sp = b.dataset.sp, a = b.dataset.ra, k = b.dataset.k, nein = b.getAttribute('aria-disabled') === 'true';
  if (nein){ const n = sp && aufCost(c,sp); toast(a === 'one' ? legen(c,sp).nein : a === 'auf' ? (R.ups[sp] ? 'Die Aufwertung läuft. Arbeiterinnen bringen das Chitin.' : !aufGeht(c,sp) ? 'Dafür braucht die Karte eine höhere Stufe.' : 'Es fehlt Chitin: '+Math.floor(c.mat.chit)+' von '+n+'.') : a === 'move' ? 'Umziehen geht erst, wenn keine Feinde im Nest sind.' : k === 'brut' ? 'Auflösen geht nur ohne Brut.' : 'Auflösen geht nur, wenn keine Tiere mehr darin leben.'); return; }
  rhalt = false;
  if (a === 'one'){ R.q.push(sp); if (c.mat.chit < zChit(sp)) toast(`Zieht ein, sobald ${zChit(sp)} Chitin da sind. Besiege Insekten.`); } else if (a === 'auto'){ R.auto[sp] = !R.auto[sp]; if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); } else if (a === 'task') setTask(c,sp,k);
  else if (a === 'open'){ rpan = {k:'rv',sp}; $('rpanB').scrollLeft = 0; } else if (a === 'duft' || a === 'koen'){ rpan = {k:a === 'duft' ? 'duft' : 'queen'}; $('rpanB').scrollLeft = 0; } else if (a === 'tropf'){ duTipp(c,k); sfx('click',.2); } else if (a === 'info'){ rsheet = rpan; revSheet(); openModal('rsheet'); }
  else if (a === 'draw' || a === 'zone'){ rpan = null; rtool = {k:'bau', z:sp || k}; if (freiAt(c) < 0) toast('Grabe zuerst mit der Schaufel freie Fläche.'); } else if (a === 'move'){ rpan = null; rtool = {k:'queen'}; }
  else if (a === 'auf') aufwerten(c,sp); else if (a === 'auflos'){ const id = zoneId(c,k), N = c.nest; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id){ N.rv[i] = N.fit[i] = 0; delete N.pr[i]; } R.mv++; if (!NATUR[k]) R.qf = k === 'lager' ? c.food : R.qf; rpan = null; }
  revHud(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && rpan && !modal){ rpan = null; revHud(); } });

function beginStory(i){ const d = STORY[i].deck || cards.deck.slice(); rtool = {k:'none'}; rpan = null; begin({mode:'story', level:i, species:'lasius', queen:STORY[i].deck ? 'fertile' : cards.queen, deck:d}); G.tut = null; camStart(); hoverT = null; revHud(); }
function revEnd(won){
  const i = G.opts.level, L = STORY[i], first = won && i >= cards.won, got = [], K = KAP[kapOf(i)], vl0 = cards.vl, lv0 = {}; for (const k in cards.c) lv0[k] = cardLv(k);
  let nk = 0; if (won){ dayRoll(); misAdd('win',1); saveNek(); }
  if (first){ nk = L.rang > cards.rang ? RANG_N : 0; if (nk) nektar(nk, 'Rang '+L.rang+' erreicht'); cards.won = i+1; try { navigator.storage.persist().catch(() => {}); } catch(e){} if (L.rang) cards.rang = Math.max(cards.rang,L.rang); if (L.gibt) got.push(giveCard(L.gibt)); if (L.wabe) for (let k=0;k<3;k++) got.push(giveCard(rollCard())); if (cards.deck.length < rvn()) for (const g of got) if (cards.deck.length < rvn() && !cards.deck.includes(g.k)) cards.deck.push(g.k); saveCards(); }
  const E = expEnde(won,first), nq = Object.keys(RQ).filter(k => RQ[k].ab > vl0 && RQ[k].ab <= cards.vl && !cards.kq.includes(k));
  if (G.zz) for (const k of G.zz.neu) got.push(k); if (won) got.push(...zLarvenLevel());
  const last = i >= STORY.length-1, c = G.colonies[0]; if (won && last) achGive('herrscher');
  $('endTitle').textContent = won ? (i === K.bis ? 'Kapitel '+(kapOf(i)+1)+' geschafft: '+K.n : 'Level geschafft') : 'Deine Königin ist gefallen';
  $('endSub').textContent = won ? (first ? (i+1 === RAUB.ab ? 'Im Duell wartet jetzt der Splitterraub. ' : '')+(L.rang ? 'Rang '+L.rang+(LVR.includes(L.rang) ? ': Kartenstufe '+(LVR.indexOf(L.rang)+1)+' ist jetzt möglich' : '')+'. ' : '')+(nk ? '+'+nk+' Nektar. ' : '')+'Neue Karten für deine Sammlung:' : got.length ? 'Neue Karten für deine Sammlung:' : 'Dieses Level hattest du schon geschafft.') : pathLen(c) < 9 ? 'Der Weg zu ihr war nur '+pathLen(c)+' Blöcke lang. Grabe sie tiefer ein und stelle Kriegerinnen an den Weg.' : 'Mehr Kriegerinnen oder Wachen am Weg zur Königin halten Feinde länger auf.';
  { const w = won && i === K.bis; $('endWende').hidden = !w; $('endWende').textContent = w ? WENDE[kapOf(i)] : ''; }
  { const er = zuErbEnde(c); $('endExp').innerHTML = E.html+(er ? `<p class="erbz">Erbgut gefunden: ${er}</p>` : ''); }
  $('endStars').innerHTML = got.map((g,k) => `<span class="won r${NATUR[g.k].r}" style="--rc:${RAR[NATUR[g.k].r].c};animation-delay:${.25+k*.45}s"><img src="${antPic(g.k)}" alt=""><b>${spName(g.k)}</b><small>${RAR[NATUR[g.k].r].s} ${g.neu ? 'Neu!' : cardLv(g.k) > (lv0[g.k] || 1) ? 'Stufe '+cardLv(g.k)+' erreicht!' : lvInfo(g.k).max ? 'höchste Stufe' : 'noch '+lvInfo(g.k).noch+' bis Stufe '+(cardLv(g.k)+1)}</small></span>`).join('')+nq.map(k => `<span class="won qwn" style="--rc:${RAR[QUEENS[k].r].c};animation-delay:${.25+got.length*.45}s"><img src="${queenPic(k)}" alt=""><b>${qName(k)}</b><small>Neue Königin</small></span>`).join('');
  endZahlen(c.st.gathered,c.st.born,c.st.kills,c.nest.dug);
  if (won && !last){ $('btnAgain').textContent = STORY[i+1].deck ? 'Nächstes Level' : 'Deck wählen'; endAction = () => { settings.story = i+1; saveSettings(); if (STORY[i+1].deck) beginStory(i+1); else { $('end').hidden = true; showMenu('prep'); } }; }
  else { $('btnAgain').textContent = 'Nochmal'; endAction = () => beginStory(i); }
  const hw = hofSagt(won ? 'sieg' : 'niederlage',2500); setTimeout(() => { hofStill(); $('end').hidden = false; }, hw ? 2400 : 900);
}

$('ralarm').addEventListener('click', () => { setView('under'); revHud(); });

function R0gb(){ const c = G.colonies[0]; return c && c.rev && c.rev.gb ? c.rev.gb.v || 0 : 0; }
