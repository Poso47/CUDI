// ---------- Revier-Spiel: Nest zeichnen, Bedienung über die Welt, Karten und Deck ----------
let rtool = {k:'dig'}, rdrag = null, rsheet = null, rpan = null, rhalt = false, rdown = false;   // rpan = Feld unten beim Antippen, rsheet = Info-Seite
const revOn = () => G && !G.demo && G.colonies[0].rev;
const ANTPIC = {};
function antPic(sp, st = cardLv(sp) || 1){   // kleines Bild der Art für Karten, in ihrer Stufe
  const k = sp+st; if (ANTPIC[k]) return ANTPIC[k];
  const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), L = biom(); x.imageSmoothingQuality = 'high';
  { const b = tierKarte(sp,st,200); if (b) return ANTPIC[k] = b.toDataURL(); }
  if (L && istBild(sp)) try { x.translate(60,60); x.rotate(-Math.PI/2); x.drawImage(zBild(sp,st),-64,-64,128,128); return ANTPIC[k] = c.toDataURL(); } catch(e){ x.setTransform(1,0,0,1,0,0); }
  if (L && L.F5.ANT[sp]) try { x.translate(60,60); x.rotate(-Math.PI/2); x.drawImage(L.F5.tier(sp,st-1),-64,-64,128,128); return ANTPIC[k] = c.toDataURL(); } catch(e){ x.setTransform(1,0,0,1,0,0); }
  const set = antSprites(SPECIES[sp].col, sp); if (!set.photo) return '';
  const fr = set[TASKS[NATUR[sp].auf[0]].type][0], q = 112/fr.width; x.translate(60,60); x.rotate(-Math.PI/2); x.scale(q,q); x.drawImage(fr,-fr.width/2,-fr.height/2); return ANTPIC[k] = c.toDataURL();
}
const rarTag = sp => { const r = RAR[NATUR[sp].r]; return `<span class="rar" style="color:${r.c}">${r.s} ${r.n}</span>`; };
const qName = q => QUEENS[q].n.replace(/([a-zäöüß]{3,})(königin|herrin|kaiserin)/, '$1\u00ad$2');
const spName = sp => SPECIES[sp].n.replace(/([A-ZÄÖÜa-zäöüß]{4,})(ameise|termite|käfer|schröter|schrecke|mantis|wespe|schabe|ohrwurm|wanze)/, '$1\u00ad$2').replace('Blattschneider','Blatt\u00adschneider').replace('Argentinische','Argenti\u00adnische').replace('Schildkröten','Schild\u00adkröten').replace('Explodierende','Explo\u00addierende').replace('Schnappkiefer','Schnapp\u00adkiefer').replace('Wegameise','Weg\u00adameise');
const taskTxt = sp => NATUR[sp].auf.map(t => TASKS[t].n).join(' · ');
function pathWord(n){ return n < 0 ? 'zu' : n <= 5 ? 'zu kurz' : n <= 8 ? 'knapp' : n <= 18 ? 'gut' : 'sehr lang'; }

function revRender(c,L,tt){
  const g = G, R = c.rev, N = c.nest, {ts, ox, oy} = L, run = speed > 0 && !modal;
  rasterZeigen(c,L,tt);
  bauWeich(c,ox,oy,ts,false);
  // Im Lager steigt das Futter als Schicht, links davon liegt Chitin. Bei der Königin: links Futter, dann Chitin, rechts Eier
  const q0 = c.chambers[0], qx = ox+(q0.gx+1)*ts, qb = oy+(q0.gy+2)*ts-ts*.1, lag = zTiles(c,LAGER), rest = Math.max(0,c.food-R.qf), bo = amBoden(c,lag).sort((a,b) => a-b), wand = i => (N.t[i-1] !== 0 ? .07 : 0)-(N.t[i+1] !== 0 ? .07 : 0);
  const chN = Math.min(6,Math.ceil(c.mat.chit/6)), chP = bo.length > 1 && abChit() ? bo[0] : -1, eng = bo.length === 1 && chN > 0;
  if (lag.length){ const B = lagerBild(c,lag,Math.min(1,rest/Math.max(1,revStore(c)-BAU.qf)),chP,eng); if (chN) fluegelH(tileC(L,bo[0]).x+(eng ? -.25 : wand(bo[0])*1.2)*ts,tileC(L,bo[0]).y+ts*.42,chN,ts*(eng ? .085 : .15)); ctx.drawImage(B.cv,ox+B.bx*ts,oy+B.by*ts,B.W*ts,B.H*ts); }
  bauWeich(c,ox,oy,ts,true);
  const chQ = chN > 0 && !bo.length, brutUnten = () => { if (R.qf < 1) return; const zp = R.zug ? Math.max(0,Math.min(1,(R.zug.s-R.zug.L)/Math.max(.1,R.zug.ende))) : 1, v = Math.min(1,R.qf/BAU.qf)*zp; if (zp <= 0) return; schicht(ctx,qx-ts*.84,qx-ts*(chQ ? .34 : .04),qb+ts*.02,ts*(.1+.26*v),1,1,ts,R); };
  // Beute, die noch im Gang liegt
  for (const d of R.drop){ const a = tileC(L,d.i); if (d.f >= 1) schicht(ctx,a.x-ts*.42,a.x+ts*.06,a.y+ts*.42,ts*(.1+Math.min(.16,d.f*.006)),1,1,ts,R); if (d.ch >= 1) sorte('chit',a.x+ts*.27,a.y+ts*.34,ts*.15); }
  if (R.zug && R.zug.qf >= 1){ const Z = R.zug, v = Math.min(1,Z.qf/BAU.qf)*Math.max(0,1-Z.s/Math.max(1,Z.ende)), ax = ox+(Z.alt.gx+1)*ts; if (v > .02) schicht(ctx,ax-ts*.84,ax-ts*.04,oy+(Z.alt.gy+2)*ts-ts*.08,ts*(.1+.26*v),1,1,ts,R); }   // was in der alten Kammer noch liegt
  const brutZeichen = (b,x,y,ts) => { if (b.seide > g.t) vSeide(x,y,ts*.13); if (b.hitT && g.t-b.hitT < .2) oval(ctx,x,y,ts*.17,ts*.14,0,'rgba(255,90,60,.6)'); if (b.hp < VO.brutHp) bar(x,y-ts*.2,ts*.3,b.hp/VO.brutHp,'#ffd84a'); };
  // Brut: jedes Tier behält seinen Platz, solange es wächst
  const voll = {}; for (const b of R.brood){ const f = b.home ? 'q' : b.i; if (b.car && b.car.inn){ b.sf = null; continue; } if (b.sf === f && !(voll[f] = voll[f] || new Set()).has(b.sl)) voll[f].add(b.sl); else b.sf = null; }
  const LV = {}, eier = []; R.brood.forEach((b,k) => { if (b.car && b.car.inn) return; const f = b.home ? 'q' : b.i, S = voll[f] = voll[f] || new Set(); if (b.sf !== f){ let n = 0; while (S.has(n)) n++; S.add(n); b.sf = f; b.sl = n; }
    if (b.home){ if (!R.zug) eier.push([b,k]); } else { const a = tileC(L,b.i), w = N.rv[b.i] === BRUT, p = w ? wiege(b.sl) : [(b.sl%3-1)*.27,.38], x = a.x+p[0]*ts, y = a.y+(p[1]+(w ? .045 : 0))*ts; if (b.t >= .3 && b.t < .7) (LV[b.i] = LV[b.i] || []).push({x,y}); brutZeichnen(b,x,y,ts*(w ? .105 : .118),tt,k); brutZeichen(b,x,y-ts*.07,ts); } });
  // Ameisen im Nest
  const pos = u => { const p = tileC(L,u.inn.i), q = tileC(L,u.inn.j), k = u.inn.i === u.inn.j ? 0 : Math.min(1,u.inn.t); return {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k, a:u.inn.i === u.inn.j ? null : Math.atan2(q.y-p.y,q.x-p.x)}; };
  const SL = {klein:[[-.25,-.2],[.25,-.2],[-.25,.26],[.25,.26]], mittel:[[-.2,-.14],[.2,.24]], 'groß':[[0,.08]], riesig:[[0,.08]]};
  // Stehende Ameisen bekommen je Block einen freien Platz und gehen weich dorthin
  const SW = [[-.26,-.24],[.26,.24],[.26,-.24],[-.26,.24]], Pl = {}, QT = queenTiles(c); for (const a of c.ants) if (a.inn && !a.dead && a.inn.i === a.inn.j && a.nt === a.inn.i){ const S = Pl[a.nt] = Pl[a.nt] || new Set(); if (S.has(a.ns)) a.nt = -1; else S.add(a.ns); }
  const D = []; for (const a of c.ants){ if (!a.inn || a.dead) continue; const p = pos(a), gr = NATUR[a.sp].gr, len = antLen(a.sp)*ts, steht = a.inn.i === a.inn.j, qi = QT.indexOf(a.inn.i); let sl = gr ? SL[gr] : SW, t = [0,.02];
    if (steht){ if (a.nt !== a.inn.i){ const S = Pl[a.inn.i] = Pl[a.inn.i] || new Set(); let n = 0; while (S.has(n) && n < sl.length-1) n++; S.add(n); a.nt = a.inn.i; a.ns = n; } t = sl[a.ns%sl.length]; if (qi >= 0 && !a.job) t = qi < 2 ? [(qi%2 ? 1 : -1)*(a.ns%2 ? .02 : .32),-.36] : [(qi%2 ? 1 : -1)*(a.ns%2 ? .34 : -.16),-1.02]; if (a.ns >= sl.length-1 && sl.length > 1) t = [t[0]*(1-.7*hash2(a.no,3,1)),t[1]*(1-.7*hash2(a.no,5,2))]; }
    else { a.nt = -1; if (len < ts*.9){ const l = (hash2(a.no,1,7)-.5)*.62, q = (hash2(a.no,2,9)-.5)*.42, dx = Math.cos(p.a), dy = Math.sin(p.a); t = [dx*l-dy*q,dy*l+dx*q+.02]; } }   // jede läuft auf ihrer eigenen Linie, nie zwei genau übereinander
    const bp = steht && a.workT !== undefined && g.t-a.workT < .2 ? bauPlatz(c,a,len/ts) : null; if (bp) t = [bp.x,bp.y]; a.bp = bp;   // an der Baustelle steht jede an ihrem eigenen Klumpen
    if (a.nx === undefined){ a.nx = t[0]; a.ny = t[1]; } else { a.nx += (t[0]-a.nx)*.1; a.ny += (t[1]-a.ny)*.1; }
    if (p.x < -ts*2 || p.x > VW+ts*2 || p.y < -ts*2 || p.y > VH+ts*2) continue; D.push({a,p,len,x:p.x+a.nx*ts,y:p.y+a.ny*ts}); }
  raubKammer(c,L); blutMal(true,ox,oy,ts); KNEST = kOrt('nest',g.t,ts*KNK,ctx,DPR,(x,y) => { const a = Math.floor((x-ox)/ts), b = Math.floor((y-oy)/ts); return inNest(a,b) && N.t[nIdx(a,b)] === 0; },125,ox,oy); kWirk(KNEST,1); D.sort((a,b) => a.y-b.y); for (const d of D) oval(ctx,d.x,d.y+ts*.13,d.len*.36,d.len*.13,0,'rgba(60,25,8,.22)');
  const kY = R.zug && R.zug.s < R.zug.L ? oy+(zugOrt(R.zug,R.zug.s)[1]+.3)*ts : oy+(q0.gy+1.3)*ts; let kD = false; const kZ = () => { kD = true; koenigin(c,L,tt); brutUnten(); if (chQ) fluegelH(qx-ts*.12,qb,chN,ts*.075); for (const [b,k] of eier){ const [ex,ey,eg] = eiOrt(b,qx+ts*.18+(b.sl%3)*ts*.255,qb-(b.sl/3|0)*ts*.2,qx,qb,ts); brutZeichnen(b,ex,ey,ts*.11*eg,tt,k); } for (const [b] of eier) brutZeichen(b,qx+ts*.18+(b.sl%3)*ts*.255,qb-(b.sl/3|0)*ts*.2-ts*.06,ts); vPilz(c,L); };
  for (const d of D){ if (!kD && d.y > kY) kZ(); const {a,p,len} = d; if (p.a !== null) a.na = p.a; let an = a.na ?? 0, x = d.x, y = d.y; const w = a.workT !== undefined && g.t-a.workT < .2;
    if (w && a.bp){ let q = a.bp.w-an; q = Math.atan2(Math.sin(q),Math.cos(q)); an = a.na = an+q*.2; const s = (knetDruck(a)-.35)*ts*.05; x += Math.cos(an)*s; y += Math.sin(an)*s; }   // Kopf und Vorderbeine drücken im Takt
    else if (w && a.workI !== a.inn.i){ const q = tileC(L,a.workI); an = Math.atan2(q.y-y,q.x-x); x += Math.cos(tt*14+a.no)*1.3; if (run && Math.random() < .5){ const s = ts*(.05+Math.random()*.05); oval(ctx,x+Math.cos(an)*ts*.5+(Math.random()-.5)*ts*.3,y+Math.sin(an)*ts*.5+(Math.random()-.5)*ts*.3,s,s,0,'#b58a58'); } }
    if (a.task === 'speichern' && a.inn.i === a.inn.j){ an = Math.PI/2; y = p.y-ts*.22; }
    const sq = schlT(a), am = !w && a.task === 'pflegen' && p.a === null && !a.load && tuT(a) < 0 && LV[a.inn.i]; if (sq >= 0) schlHuelle(sq,x,y,ts); if (am){ let l = am[0]; for (const o of am) if (Math.hypot(o.x-x,o.y-y) < Math.hypot(l.x-x,l.y-y)) l = o; an = a.na = pflegt(a,x,y,l,ts); }
    if (ur(a.sp) === 'o1' && R.inv.length) y = p.y-ts*.3;
    blutSpur(a,(x-ox)/ts,(y+ts*.12-oy)/ts,true,len/ts); twGeht(a,(x-ox)/ts,(y-oy)/ts,len/ts*ART_K,isZ(a.sp) || isK(a.sp) ? 'tier' : 'ameise'); const [ak,ap] = twAkt(a,p.a !== null,w || a.task === 'pflegen' && a.job && p.a === null || !!am && (performance.now()/2600+(a.no || 0)*.37)%1 < .45,a.carry || a.load || a.zug && a.zug.da && (a.zug.e || a.zug.f)), kz = sq >= 0 ? null : kZeig(KNEST,a,a.sp,stOf(c,a.sp),x,y,an,len*ART_K); if (kz){ x = kz.x; y = kz.y; an = kz.an; } else nestAnt(a.sp,stOf(c,a.sp),x,y,an,len*schlGr(sq),ak,ap);
    kTier(a,x,y,an,len);
    if (ur(a.sp) === 'myrmeco' && a.bauch > 1){ const q = Math.sqrt(a.bauch/VO.topf)*len*.3; oval(ctx,x-Math.cos(an)*len*.24,y-Math.sin(an)*len*.24,q,q*.92,0,'rgba(255,184,40,.85)','#7a4408'); oval(ctx,x-Math.cos(an)*len*.24-q*.3,y-Math.sin(an)*len*.24-q*.3,q*.28,q*.2,0,'rgba(255,245,200,.9)'); }
    if (a.gast){ ctx.strokeStyle = 'rgba(255,216,74,.85)'; ctx.lineWidth = Math.max(1.5,ts*.035); ctx.beginPath(); ctx.arc(x,y,len*.6,0,6.283); ctx.stroke(); }
    const hx = x+Math.cos(an)*len*.52, hy = y+Math.sin(an)*len*.52, ld = a.carry ? 'food' : a.load; if (a.zug && a.zug.da) zugLast(a,hx,hy,an,ts,R); if (tuZeig(a,hx,hy,Math.max(hy,p.y+ts*.38),an,ts,R,ld)){} else if (ld === 'food' && !(w && a.bp)) klumpen([[a.carry && a.ck || a.job && a.job.k === 'beute' && 'carcass' || mixArt(R,a.no),hx,hy,a.no]],ts*.14); else if (ld && ld !== 'food' && SORTE[ld]) sorte(ld,hx,hy,ts*(ld === 'egg' ? .11 : ld === 'chit' ? .17 : .13));
    if (!kz && a.hitT && g.t-a.hitT < .3) bissFx(hx,hy,an,(g.t-a.hitT)/.3,ts*.62,NATUR[a.sp].fx.acid);
    if (a.hp < a.maxHp) bar(x,y-len*.4-4,ts*.7,a.hp/a.maxHp,'#8fd16a');
  }
  if (!kD) kZ();
  leichen(L);
  // Eindringlinge
  const iA = (u,p) => { blutSpur(u,(p.x-ox)/ts,(p.y+ts*.15-oy)/ts,true,.75); const Z = u.k === 'spider' || u.k === 'ladybug'; twGeht(u,(p.x-ox)/ts,(p.y-oy)/ts,u.king ? 2.5 : INV_X[u.k] && INV_X[u.k].sp ? antLen(INV_X[u.k].sp)*ART_K : nestLen(u.k,u.T,1)*(u.k === 'ladybug' ? 2 : 1.5),Z ? 'wolf' : INV_X[u.k] && INV_X[u.k].sp && !isZ(INV_X[u.k].sp) ? 'ameise' : 'tier'); return u.liegt > g.t ? ['tot',1] : twAkt(u,p.a !== null); };
  R.inv.forEach((u,k) => { const p = pos(u), big = u.k === 'spider', off = ((k*29)%7-3)/7*ts*(big ? 0 : .4); if (p.a !== null) u.na = p.a; let x = p.x+off, y = p.y+off*.6, kz = null; const fs = INV_X[u.k] && INV_X[u.k].sp;
    if (!(u.liegt > g.t) && kKampf(u,g.t)){ iA(u,p); const Q = u.king && kKingO(kingOf(gbL(),R),ts*2.5) || (fs ? [fs,1,antLen(fs)*ts*ART_K,{vor:(a,b) => { ctx.strokeStyle = 'rgba(255,60,40,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(a,b+ts*.1,ts*.5,ts*.3,0,0,6.283); ctx.stroke(); }}] : kFeindO(u,u.king ? ts*1.9 : nestLen(u.k,u.T,ts))); kz = kZeig(KNEST,u,Q[0],Q[1],x,y,u.na ?? 1.57,Q[2],Q[3]); }
    if (kz){ x = kz.x; y = kz.y; } else oval(ctx,x,y+ts*.2,ts*.5,ts*.16,0,'rgba(60,10,6,.3)');
    if (kz){} else if (big){ const s = {x:0,y:0,a:0,ph:u.ph,hp:1,maxHp:1,akt:iA(u,p)}; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(ts/22,ts/22); drawSpider(s); ctx.restore(); }
    else if (INV_X[u.k] && INV_X[u.k].sp && istBild(INV_X[u.k].sp)){ ctx.strokeStyle = 'rgba(255,60,40,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x,y+ts*.1,ts*.5,ts*.3,0,0,6.283); ctx.stroke(); nestAnt(INV_X[u.k].sp,1,x,y,u.na ?? 1.57,antLen(INV_X[u.k].sp)*ts,...iA(u,p)); }
    else if (INV_X[u.k] && twAn(INV_X[u.k].sp)){ ctx.strokeStyle = 'rgba(255,60,40,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x,y+ts*.1,ts*.5,ts*.3,0,0,6.283); ctx.stroke(); nestAnt(INV_X[u.k].sp,1,x,y,u.na ?? 1.57,antLen(INV_X[u.k].sp)*ts,...iA(u,p)); }
    else if (INV_X[u.k]) underAnt(x,y,u.na ?? 1.57, antLen(INV_X[u.k].sp)*ts/15, '#ff3b2e', INV_X[u.k].sp, 'soldier');
    else if (u.king && kingBild(kingOf(gbL(),R),x,y,u.na ?? 1.57,ts*2.5,u.ph,...iA(u,p))){}
    else if (twFeind(u.k,u.T,...iA(u,p),x,y,u.na ?? 1.57,u.king ? ts*1.9 : nestLen(u.k,u.T,ts))){}
    else { const fr = insSprite(u.k,u.T,((u.ph|0)%6+6)%6), w = u.king ? ts*2.7 : Math.min(ts*1.9, bugSz(u.k,u.T)*1.68*ts/16), q = w/fr.width; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(q,q); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
    if (!kz && u.hitT && g.t-u.hitT < .25) bissFx(x,y,k,(g.t-u.hitT)/.25,ts*(big || u.king ? 1.1 : .7));
    bar(x,y-ts*(big ? 1.1 : u.king ? 1.45 : .7),ts*(big ? 2 : .9),u.hp/u.maxHp,'#ff6a4a'); });
  kWirk(KNEST,0); dunkelheit(c,L,tt);
  gNest(c,L,tt); zNest(c,L); kNestBild(c,L,tt); raubOben(c,L,pos); flutNest(c,L,tt); belUnten(ctx,L); faNest(c,L,tt,ts,pos);
  if (R.fund && g.t-R.fund.t < 2){ const F = R.fund, k = (g.t-F.t)/2, a = tileC(L,F.i), y = a.y-ts*k*.9; ctx.globalAlpha = Math.min(1,(1-k)*2.5); for (let j=0;j<7;j++){ const w = j*.9+k; ctx.strokeStyle = 'rgba(255,232,150,.8)'; ctx.lineWidth = ts*.05; ctx.beginPath(); ctx.moveTo(a.x+Math.cos(w)*ts*(.35+k*.3),y+Math.sin(w)*ts*(.35+k*.3)); ctx.lineTo(a.x+Math.cos(w)*ts*(.5+k*.4),y+Math.sin(w)*ts*(.5+k*.4)); ctx.stroke(); } if (F.k === 'chit') sorte('chit',a.x,y,ts*.24); else klumpen([0,1,2].map(j => ['leaf',a.x+(j-1)*ts*.2,y+(j%2)*ts*.13,j]),ts*.13); nText('+'+F.n,a.x+ts*.5,y-ts*.32,Math.max(12,ts*.3),'#fff3b0'); ctx.globalAlpha = 1; }
  // Aufwertung fertig: Schein über dem Revier
  if (R.neu && g.t-R.neu.t < 2.5){ const l = isR(R.neu.sp) ? rvTiles(c,R.neu.sp) : queenTiles(c), k = (g.t-R.neu.t)/2.5; ctx.fillStyle = `rgba(255,240,170,${.5*(1-k)})`; for (const i of l){ const a = tileC(L,i); ctx.beginPath(); ctx.arc(a.x,a.y,ts*(.4+k*.7),0,6.283); ctx.fill(); } }
  // Namen über den Bereichen: passen sich der Breite an, weichen einander aus und bleiben unter keiner Anzeige liegen
  const fs = Math.max(11,Math.min(17,ts*.36)), NA = []; const name = (X,Y,z1,col,z2,br) => { ctx.font = `700 ${fs}px "Fredoka", system-ui, sans-serif`; const w = ctx.measureText(z1).width, f = Math.max(10.5,Math.min(fs,fs*br/w)), W2 = Math.max(w*f/fs, z2 ? ctx.measureText(z2).width*.82*f/fs : 0)/2+4, h = z2 ? f*1.95 : f*1.05; NA.push({X:VW > W2*2 && X > -W2 && X < VW+W2 ? Math.max(W2,Math.min(VW-W2,X)) : X,Y,z1,z2,f,col,W2,h}); };
  if (raubAn() && G.splK){ const a = tileC(L,sockel(1)); name(a.x,a.y-ts*1.64,'Splitterkammer','#ffd45e','',ts*3); }
  const Zl = {}; for (let i=0;i<N.rv.length;i++) if (N.rv[i]){ const z = Zl[N.rv[i]] = Zl[N.rv[i]] || {x:0,y:1e9,n:0,f:0,a:1e9,b:0}, X = i%NW; z.x += X+.5; z.a = Math.min(z.a,X); z.b = Math.max(z.b,X+1); z.y = Math.min(z.y,(i/NW)|0); z.u = Math.max(z.u || 0,((i/NW)|0)+1); z.n++; if (N.fit[i]) z.f++; }
  for (const k in Zl){ const id = +k, z = Zl[k], sp = id <= 10 && R.deck[id-1], X = ox+z.x/z.n*ts, mx = Math.floor(z.x/z.n), unten = z.y > 0 && z.u < NH && N.t[nIdx(mx,z.y-1)] === 0 && N.t[nIdx(mx,z.u)] !== 0, Y = unten ? oy+z.u*ts+ts*.22+fs*1.95 : oy+z.y*ts-ts*.14, fertig2 = sp ? z.f >= NATUR[sp].min : z.f > 0; if (id <= 10 && !sp) continue;
    if (z.f < z.n || !fertig2) name(X,Y,z.f+' / '+(sp ? Math.max(z.n,NATUR[sp].min) : z.n),'#ffe9b0','',(z.b-z.a)*ts); }   // Namen stehen nur im Feld, wenn man den Raum antippt. Hier nur der Stand einer Baustelle
  const fertigN = []; NA.sort((a,b) => b.Y-a.Y || a.X-b.X); for (const n of NA){ for (let v=0;v<6;v++){ const o = fertigN.find(o => Math.abs(o.X-n.X) < o.W2+n.W2 && n.Y > o.Y-o.h-n.f*.2 && n.Y-n.h < o.Y+o.f*.2); if (!o) break; n.Y = o.Y-o.h-n.f*.35; } fertigN.push(n);
    const r = chips.find(r => n.X+n.W2 > r[0] && n.X-n.W2 < r[2] && n.Y+n.f*.5 > r[1] && n.Y-n.h < r[3]); if (r){ const y = r[3]+n.h; if (y-n.Y > ts*.9+n.f) continue; n.Y = y; } nText(n.z1,n.X,n.z2 ? n.Y-n.f*.95 : n.Y,n.f,n.col); if (n.z2) nText(n.z2,n.X,n.Y,n.f*.82,'#fff'); }
  if (rtool.k === 'queen' && hoverT){ const r = ROOM.queen, p = placeAt(c,'queen',hoverT.x,hoverT.y), ok = revSpotOk(c,p); ctx.fillStyle = ok ? 'rgba(90,200,110,.35)' : 'rgba(230,80,60,.35)'; ctx.strokeStyle = ok ? '#5fd07a' : '#e8553f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(ox+p.gx*ts+1,oy+p.gy*ts+1,r.w*ts-2,r.h*ts-2,6); ctx.fill(); ctx.stroke(); }
  // Zielhilfe des Tutorials
  const T = !settings.tippZu && !nJetzt && revTut(c); if (T && T.at){ const i = T.at(c); if (i >= 0){ const kq = QT.includes(i), a = kq ? {x:qx, y:oy+(q0.gy+1)*ts} : tileC(L,i), r = ts*((kq ? 1.35 : 1)+.12*Math.sin(tt*4)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x,a.y,r,0,6.283); ctx.stroke(); ctx.strokeStyle = '#efa63c'; ctx.beginPath(); ctx.arc(a.x,a.y,r+3,0,6.283); ctx.stroke(); } }
}
// Am Anfang ist es dunkel, nur um die Königin ist Licht. Ist der Weg nach oben frei, wird es langsam hell und Tageslicht fällt durch den Schacht
function dunkelheit(c,L,tt){
  const R = c.rev, h = R.solo ? 0 : R.frei === undefined ? 1 : Math.min(1,(G.t-R.frei)/5); if (h >= 1 && G.t-(R.frei ?? -99) > 14) return; const {ts,ox,oy} = L, q = c.chambers[0], x = ox+(q.gx+1)*ts, y = oy+(q.gy+1.1)*ts;
  if (h < 1){ const r = ts*(3.1+h*9+Math.sin(tt*1.3)*.05), g = ctx.createRadialGradient(x,y,ts*1.1,x,y,r), k = .84*(1-h); g.addColorStop(0,'rgba(18,6,10,0)'); g.addColorStop(.55,`rgba(18,6,10,${k*.62})`); g.addColorStop(1,`rgba(14,4,8,${k})`); ctx.fillStyle = g; ctx.fillRect(0,0,VW,VH); }
  if (!R.solo && c.nest.t[ENT0()] === 0){ const k = Math.min(1,(G.t-R.frei)/2)*Math.min(1,Math.max(0,(14-(G.t-R.frei))/6)), sx = ox+((NW>>1)+.5)*ts, e = oy+(q.gy+1.9)*ts, g = ctx.createLinearGradient(0,oy,0,e); g.addColorStop(0,`rgba(255,240,180,${.62*k})`); g.addColorStop(1,'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx-ts*.42,oy); ctx.lineTo(sx+ts*.42,oy); ctx.lineTo(sx+ts*.85,e); ctx.lineTo(sx-ts*1.15,e); ctx.closePath(); ctx.fill(); }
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
    {t:'Lektion eins, {name}: Allein stirbst du. Tippe dich an und leg dein erstes Ei.', at:qTile, done:c => c.rev.sawQ},
    {t:'Ein Ei. Mehr hatte ich auch nicht. Warte, bis die erste Arbeiterin schlüpft.', done:c => c.ants.length > 0 || !c.rev.solo},
    {t:'Sie kann graben, aber nicht denken. Das machst du. Tippe auf {dig}.', knopf:'dig', done:c => rtool.k === 'dig' || !c.rev.solo || c.nest.mk.includes(1)},
    {t:'Ziehe von dir gerade nach oben bis an die Oberfläche.', stark:1, at:c => schacht(c)[1], done:c => !c.rev.solo || schacht(c).every(i => c.nest.t[i] === 0 || c.nest.mk[i] === 1)},
    {t:'Block für Block. Gleich fällt Licht herein. Nicht blinzeln.', stark:1, done:c => !c.rev.solo},
    {t:'Mein letztes Futter reicht für genau eine Sammlerin. Tippe dich an, wähle die gelbe Ameise und dann {egg}.', at:qTile, feld:['flavus','one'], done:c => c.rev.q.length > 0 || rvPop(c,'flavus')+rvBrood(c,'flavus') > 0 || c.st.gathered > 0},
    {t:'Sie wächst. Du wartest nicht, du schaust dich um. Tippe auf {up}.', knopf:'view', done:c => view === 'surface' || c.st.gathered >= 5},
    {t:'Wähle {trail} und ziehe eine Spur vom Hügel zum Futter. Sie laufen der Nase nach.', knopf:'trail', done:c => c.st.gathered >= 5},
    {t:'Futter! Tippe dich an, wähle die gelbe Ameise und dann {auto}. So kommen Sammlerinnen von selbst nach.', at:qTile, feld:['flavus','auto'], done:c => c.rev.auto.flavus || rvPop(c,'flavus') >= 4},
    {t:'Mehr Volk braucht Platz. Tippe auf {dig} und ziehe neben dir über mindestens 8 Blöcke.', knopf:'dig', at:besides, done:c => freiN(c) >= 8 || freiN(c)+c.nest.mk.filter(v => v === 1).length >= 8},
    {t:'Gebaut wird nur auf freier Fläche. Tippe auf {bau}, wähle {brut}, die Brutstätte, und ziehe über 4 freie Blöcke.', knopf:'bau', done:c => zPlan(c,'brut') >= 4},
    {t:'Wer nichts lagert, verhungert. Baue daneben 4 Blöcke {lager}, das Futterlager.', knopf:'bau', done:c => zPlan(c,'lager') >= 4},
    {t:'Tippe dich an, wähle die schwarze Ameise und dann {auto}. Sie graben, bauen und tragen die Brut.', at:qTile, feld:['lasius','auto'], done:c => c.rev.auto.lasius || rvPop(c,'lasius') > 3},
    {t:'Du sitzt zu weit oben. Grabe einen Gang nach unten und an seinem Ende eine freie Fläche von 2 × 2 Blöcken, mindestens in Tiefe 9.', knopf:'dig', done:c => { const m = flow(c,'ent',[ENT0()]); for (let y=9;y<NH-1;y++) for (let x=0;x<NW-1;x++) if (tileFree(c,x,y) && m[nIdx(x,y)] >= 0 && spotOk(c,'queen',x,y,0)) return true; return qDeep(c) >= 9; }},
    {t:'Tippe dich an, dann {zieh} und die neue Kammer. Je länger der Weg, desto länger lebst du.', at:qTile, feld:['koen','move'], done:c => qDeep(c) >= 9},
    {t:'Jetzt brauchst du Zähne. Tippe auf {bau}, wähle die Rote Waldameise und ziehe über 3 freie Blöcke am Weg zu dir.', knopf:'bau', done:c => zPlan(c,'rufa') >= 3},
    {t:'Tippe das fertige Revier an und dann {auto}. Kriegerinnen sammeln nichts. Sie beißen.', at:c => rvTiles(c,'rufa')[0] ?? -1, feld:['rufa','auto'], done:c => c.rev.auto.rufa || rvPop(c,'rufa') > 0},
    {t:'Drei Kriegerinnen, dann kommen die ersten Räuber. {duell} schickt sie bei Gefahr los, {wache} stellt sie an den Weg zu dir.', at:c => rvTiles(c,'rufa')[0] ?? -1, feld:['rufa','task'], done:c => c.rev.wave > 0},
    {t:'Zwei Ohrwürmer. Schau zu, {name}. So klingt Zuhause.', stark:1, done:c => c.rev.waveOk > 0},
  ],
};
RTUT[1] = [
  {t:'Neu: Aufwerten. Besiegte Feinde lassen {chit} fallen. Ist ein Revier groß genug, tippe es an und dann {star}: Raum und Tiere verändern sich.', at:c => { const sp = c.rev.deck.find(k => isR(k) && rvReady(c,k)); return sp ? rvTiles(c,sp)[0] : -1; }, feld:['','auf'], done:c => Object.keys(c.rev.lv).length > 0 || Object.keys(c.rev.ups).length > 0 || !c.rev.deck.some(sp => aufGeht(c,sp))},
];
RTUT[4] = [
  {t:'Neu: der Schwerpunkt. Tippe die Königin an und dann {tropfen}. Sie verteilt drei Dufttropfen auf Futter, Graben, Brut und Schutz.', at:qTile, feld:['koen','duft'], done:c => Object.keys(DUFT0).some(k => duVon(c)[k] !== DUFT0[k]) || rpan && rpan.k === 'duft'},
];
RTUT[6] = [
  {t:'Neu: Dein Volk trägt jetzt fünf Arten. Baue Reviere für zwei kämpfende Arten.', knopf:'bau', done:c => revArten(c.rev.deck).filter(sp => zPlan(c,sp) >= NATUR[sp].min).length >= Math.min(2,revArten(c.rev.deck).length)},
];
RTUT[7] = [
  {t:'Geh nach oben und ziehe eine Spur zu den Blattläusen. Ihr Honigtau wächst immer nach.', done:c => (c.rev.honig || 0) >= 10},
  {t:'Marienkäfer fressen die Herde. Setze {flag} neben die Läuse, dann warten deine Kriegerinnen dort.', knopf:'flag', done:c => !!c.rally || !c.rev.deck.some(sp => NATUR[sp].auf.includes('kampf'))},
];
RTUT[8] = [
  {t:'Halte Spuren von den Sandtrichtern fern. Setze {flag} an einen Trichter, um den Ameisenlöwen anzugreifen.', knopf:'flag', done:c => !!c.rally || (G.bugKills || 0) > 0},
];
RTUT[13] = [
  {t:'Mittags glüht der Sand. Dann bleiben deine Sammlerinnen im Nest, nur die Silberameise läuft weiter. Bestelle sie bei der Königin.', at:qTile, feld:['cata','auto'], done:c => !c.rev.deck.includes('cata') || c.rev.auto.cata || rvPop(c,'cata') > 0},
];
RTUT[22] = [
  {t:'Im Winter wächst draußen nichts nach. Baue ein großes Futterlager und bring die Königin auf Tiefe 9 oder tiefer.', done:c => qDeep(c) >= 9 && zTiles(c,LAGER).length > 0},
];
function revTut(c){ const l = G.opts.mode === 'story' && RTUT[G.opts.level]; if (!l || cards.won > G.opts.level) return null;   // jede Neuheit nur einmal, nicht beim Wiederholen
  const R = c.rev; R.tut = R.tut || 0; for (let k=l.length-1;k>R.tut;k--) if (l[k].stark && l[k].done(c)){ R.tut = k; break; }   // wer schon weiter ist, bekommt keine alten Schritte mehr gezeigt
  while (R.tut < l.length && l[R.tut].done(c)){ R.tut++; if (R.tut === l.length) toast('Gut gemacht! Ab hier entscheidest du.','good'); } return l[R.tut] || null; }

const SYMN = {dig:'Graben', bau:'Bauen', brut:'Brutstätte', up:'Nach oben', trail:'Duftspur', auto:'Immer voll halten', egg:'Ei legen', lager:'Futterlager', zieh:'Umziehen', duell:'Kämpfen', wache:'Wache', chit:'Chitin', star:'Aufwerten', tropfen:'Schwerpunkt', flag:'Angriff hier', plus:'Vergrößern', weg:'Auflösen', herz:'Füttern', duft:'Duftspur aus Blüten', food:'Futter', down:'Einziehen lassen'};
const mitSym = t => t.replace(/\{(\w+)\}/g, (_,k) => `<span class="ts" role="img" aria-label="${SYMN[k]}">${sym(k)}</span>`);   // Symbole im Satz
// ---------- Leiste und Anzeige ----------
const tippKlapp = zu => { settings.tippZu = zu; saveSettings(); revHud(); };   // zusammengeklappt bleibt ein kleiner Knopf „Tipp“, er leuchtet bei einem neuen Schritt
$('rtutX').addEventListener('click', () => { if (nWeg()) return; const R = G.colonies[0].rev; if (R) R.tutZu = R.tut; tippKlapp(true); }); $('rtutK').addEventListener('click', () => tippKlapp(false));
$('goals').addEventListener('click', () => { if (revOn()){ $('goals').classList.toggle('auf'); revHud(); } });
const txt = (k,v) => { const e = typeof k === 'string' ? $(k) : k, t = String(v); if (e.textContent !== t) e.textContent = t; };   // nur schreiben, was sich geändert hat: sonst rechnet der Browser das Bedienfeld jedes Mal neu
// Maße der Schilder oben links. Gelesen wird am Anfang des nächsten Bildes: Dann steht das Bedienfeld schon fest und der Browser muss nichts doppelt ausrechnen
let chipNeu = false;
function chipMess(){ chipNeu = false; if (!revOn()) return;
  if (!$('rinfo').hidden){ const t = ($('goals').hidden ? 8 : $('goals').offsetTop+$('goals').offsetHeight+6)+'px'; if ($('rinfo').style.top !== t) $('rinfo').style.top = t; }
  chips = ['goals','rinfo','rtut','rtutK'].map($).filter(e => e && !e.hidden && e.offsetWidth).map(e => { const l = e.id === 'rtut' && getComputedStyle(e).transform !== 'none' ? e.offsetLeft-e.offsetWidth/2 : e.offsetLeft; return [l-2,e.offsetTop-2,l+e.offsetWidth+2,e.offsetTop+e.offsetHeight+2]; }); }
function revHud(){
  const on = !!revOn(); $('app').classList.toggle('rev', on); $('app').classList.toggle('duel', duelOn()); const weg = (k,v = true) => { const e = $(k); if (e.hidden !== v) e.hidden = v; }; if (geistEl || !on){ weg('rtut'); weg('rtutK'); if (geistEl) return; weg('rinfo'); weg('ralarm'); } meldOrt(on); if (!on) return;
  const c = G.colonies[0], R = c.rev, L = G.cfg.story;
  if (elAn()) weg('goals'); weg('ralarm',!(R.inv.length && view === 'surface' && !modal)); if (R.inv.length) $('ralarm').querySelector('b').textContent = R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest!';
  txt('sPop',c.ants.length+(revCap(c) ? ' / '+revCap(c) : '')); txt('sFood',Math.floor(c.food)+' / '+revStore(c)); $('sFood').classList.toggle('full',c.food >= revStore(c)-1);
  const bv = $('btnView'), vn = view === 'under' ? 'Nach oben' : 'Ins Nest'; if (bv.title !== vn || !bv.querySelector('.sy')){ bv.querySelector('.sy')?.remove(); bv.insertAdjacentHTML('afterbegin',sym(view === 'under' ? 'up' : 'down')); bv.title = vn; bv.setAttribute('aria-label',vn); bv.querySelector('b').textContent = vn; }
  const nN = nSpiel(), T = nN || revTut(c), kn = T && T.knopf; const klein = T && !nN && !modal && settings.tippZu, gross = !klein && T && !modal && (!rpan || T.at); weg('rtutK',!klein); weg('rtut',!gross); if (klein){ $('rtutK').classList.toggle('neu',R.tutZu !== R.tut); } else if (gross){ if ($('rtutT')._t !== T.t){ $('rtutT')._t = T.t; $('rtutT').innerHTML = mitSym(T.t.replace(/\{name\}/g,esc(koenName()))); } $('rtut').classList.toggle('geist',geistDa()); }
  const fn = fnAn(), nx = fn ? (R.probeT && !R.wave ? {t:R.probeT} : null) : waveAt(L,R.wave,R.wz) || (R.probeT && !R.wave ? {t:R.probeT} : null), boss = L.boss && !R.boss ? bossT(L,R)-G.t : null, nw = nx ? nx.t-G.t : 1e9;
  const alarm = R.inv.length ? R.inv.length+' im Nest' : fn && R.waveOn && fnDa() ? fnDa()+' kommen' : boss !== null && boss < nw ? 'Boss '+fmtT(Math.max(0,boss)) : nx ? fmtT(Math.max(0,nw)) : '';
  const at = $('sAtt'); at.hidden = !alarm; txt(at.querySelector('b'),alarm); at.classList.toggle('a',R.inv.length > 0); at.title = R.inv.length ? 'Feinde im Nest' : boss !== null && boss < nw ? bossN(L)+' kommt' : 'Nächster Angriff';
  $('app').querySelector('.stat-mat').hidden = !abChit(); revZeit(); zahmHud(); raubHud();
  const h = (elAn() ? '<span>'+elZeit(G.t)+'</span>' : '')+(duelOn() ? duelInfo() : '')+(heatOn() ? '<span class="a">'+(frostOn() ? 'Schneesturm' : 'Hitze')+'</span>' : '')+(R0gb() >= 1 ? '<span class="a">Hochwasser</span>' : ''); weg('rinfo',!h); if ($('rinfo').innerHTML !== h) $('rinfo').innerHTML = h;
  chipNeu = true;
  revBar(c); revPan(c); let b = null;   // der Knopf, der als Nächstes dran ist, pulsiert
  if (T && rpan && T.feld){ const [w,ra] = T.feld, an = !w || (w === 'koen' ? rpan.k === 'queen' || rpan.k === 'duft' : rpan.sp === w); b = an ? $('rpanB').querySelector(`[data-ra="${ra}"]:not([aria-pressed="true"])`) : $('rpanB').querySelector(`.md[data-id="${w}"]`); }
  else if (kn && kn !== 'view' && view === 'under') b = $('tools').querySelector(`[data-t="${kn}"]`) ? $('btnView') : rpan ? $('rpanX') : $('buildG').querySelector(`[data-rt="${kn}"]`) || (rtool.k !== kn && $('buildG').querySelector('[data-rt="none"]')); else if (kn && view === 'surface' && tool !== kn) b = $('tools').querySelector(`[data-t="${kn}"]`);
  if (kn === 'view') b = b && b !== bv ? [b,bv] : [bv]; else b = b ? [b] : []; for (const e of document.querySelectorAll('#app .ruf')) if (!b.includes(e)) e.classList.remove('ruf'); for (const e of b) if (!e.classList.contains('ruf')) e.classList.add('ruf');
}
function revZeit(){ const p = $('rPause'), k = speed ? 'pause' : 'spiel'; if (p.dataset.k !== k){ p.dataset.k = k; p.innerHTML = sym(k); p.setAttribute('aria-label', speed ? 'Pause' : 'Weiter'); } p.classList.toggle('a',!speed); txt($('rTempo').querySelector('b'),(speed || rtempo)+'×'); }
let rtempo = 1;
$('rPause').addEventListener('click', () => { if (speed) rtempo = speed; setSpeed(speed ? 0 : rtempo); revZeit(); });
$('rTempo').addEventListener('click', () => { rtempo = (speed || rtempo)%3+1; setSpeed(rtempo); revZeit(); });
const tonTxt = () => { $('mTon').textContent = AUD.on ? 'Ton ausschalten' : 'Ton einschalten'; };
$('rMenu').addEventListener('click', () => { tonTxt(); $('mHome').textContent = duelOn() ? 'Duell verlassen' : 'Speichern und zum Hauptmenü'; openModal('msheet'); });
$('mTon').addEventListener('click', () => { audToggle(); tonTxt(); });
$('mHome').addEventListener('click', () => { closeModal(); if (duelOn()){ openSend(); DU.quit = true; renderSend(); } else toMenu(); });

$('buildG').addEventListener('click', e => { const b = e.target.closest('[data-rt]'); if (!b || !revOn()) return; const k = b.dataset.rt; rpan = null; rtool = {k:rtool.k === k ? 'none' : k, z:rtool.z}; revHud(); });
$('bauwahl').addEventListener('click', e => { const b = e.target.closest('[data-bz]'); if (!b) return; rtool.z = b.dataset.bz; revHud(); });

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
  if (rtool.k === 'bau'){ if (N.rv[i] === zoneId(c,rtool.z) && !N.fit[i]) rdrag.on = false; else if (!N.rv[i] && frei(c,i)){ if (zuNah(c,i,rtool.z)) toast('Zwischen zwei Revieren bleibt ein Block frei.','rain'); else rdrag.on = true; } }
  else if (rtool.k === 'dig' && diggable(N.t[i])) rdrag.on = N.mk[i] !== 1;
  else if (rtool.k === 'fill' && (N.t[i] === 0 || N.mk[i] === 2)) rdrag.on = N.mk[i] !== 2;
  if (rdrag.on !== null) revPaint(t);
  rdrag.pan = rdrag.on === null && rtool.k !== 'queen';
}
function revPaint(t){ const c = G.colonies[0], i = nIdx(t.x,t.y); if (rtool.k === 'bau') revBau(c,i,rtool.z,rdrag.on); else if (rtool.k === 'dig'){ if (rdrag.on || c.nest.mk[i] === 1) revMark(c,i,rdrag.on ? 1 : 0); } else if (rtool.k === 'fill'){ if (rfrag) return; if (rdrag.on){ const f = c.nest.mk[i] !== 2 && fuellbar(c,i) && stVerlust(c,i); if (f){ rfrag = {...f,i,c}; rdrag.on = null; if (navigator.vibrate) try { navigator.vibrate(18); } catch(e){} revHud(); return; } } if (rdrag.on || c.nest.mk[i] === 2) revMark(c,i,rdrag.on ? 2 : 0); } }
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
  if (d.moved || d.on !== null || rfrag) return;
  const {x,y} = d.t, i = nIdx(x,y);
  if (rpan && !(roomAt(c,x,y) === 0 || c.nest.rv[i])){ rpan = null; return revHud(); }
  if (rtool.k === 'queen'){ const e = moveQueen(c,x,y); toast(e || 'Die Königin zieht um.', e ? 'rain' : 'good'); if (!e) rtool = {k:'none'}; revHud(); return; }
  const r = roomAt(c,x,y); if (r === 0){ const so = c.rev.solo; openRev({k:'queen'},i); return so ? undefined : hofTipp(); }
  const z = c.nest.rv[i]; if (z) return openRev(z <= 10 ? {k:'rv', sp:c.rev.deck[z-1]} : {k:z === LAGER ? 'lager' : 'brut'},i);
  toast(c.nest.t[i] === 3 ? 'Stein hält jeden auf, auch deine Gräberinnen.' : c.nest.t[i] === 0 ? 'Freie Fläche. Mit dem Hammer kannst du hier bauen.' : rtool.k === 'bau' ? 'Hier ist noch Erde. Grabe zuerst mit der Schaufel frei.' : 'Erde. Mit der Schaufel gräbst du sie weg.');
}
function openRev(s,i = -1){ { const R = G.colonies[0].rev; if (R.solo){ if (s.k === 'queen') R.sawQ = true; return revHud(); } }   // am Anfang gibt es noch nichts zu bestellen: Antippen heißt, sie legt ihr Ei
  rpan = s; rdown = false; rtool = {k:'none', z:rtool.z}; if (s.k === 'queen') G.colonies[0].rev.sawQ = true; $('rpanB').scrollLeft = 0; revHud(); panFrei(i); }
function revSheet(){   // Info-Seite: nur zum Lesen, die Knöpfe sind im Feld
  const c = G.colonies[0], R = c.rev, s = rsheet, T = (h,p) => `<div class="up"><h3>${h}</h3><p>${mitSym(p)}</p></div>`; let t, sub, h;
  if (s.k === 'queen'){ const n = pathLen(c); t = G.opts.level < 1 ? 'Deine Königin' : QUEENS[c.qKey].n; sub = `Leben ${Math.ceil(c.hp)} von ${c.maxHp} · Futter bei ihr ${Math.floor(R.qf)} · Weg zu ihr: ${n} Blöcke (${pathWord(n)})`;
    h = (G.opts.level < 1 ? '' : T(RQ[c.qKey].f,RQ[c.qKey].kann+` Jetzt ${qZahl(c.qKey,qSt(c))} ${RQ[c.qKey].e}.`))+qeListe(c.qKey,qSt(c),c.qe)+`<div class="up qw"><h3>${QST[qSt(c)-1]}, Stufe ${qSt(c)} von 5</h3>${QTEIL.map(T => { const q = qTeil(c,T), z = T.ab[q.st]; return `<p><b>${T.n}</b><span class="qb">${[1,2,3,4,5].map(i => `<i class="${i <= q.st ? 'on' : ''}"></i>`).join('')}</span><small>${z ? q.v+' von '+z : 'voll'}</small></p>`; }).join('')}<p>Sie wächst mit dem Durchschnitt aus allen vieren und schrumpft in dieser Runde nicht mehr.</p></div>`+T('Eier','Sie legt nur Eier, wenn genug Futter bei ihr liegt. Wähle unten eine Art: {egg} bestellt ein Tier, {auto} legt von selbst nach, daneben steht ihre Aufgabe.')+T('Brutstätte',`Bei der Königin ist Platz für ${BAU.brut0} Eier, jeder gebaute Block bringt ${BAU.brut} dazu.`)
      +(abZug() ? T('Umziehen',`Die Königin zieht in eine freie Fläche von 2 × 2 Blöcken. Ein Weg von 9 bis 18 Blöcken schützt sie, ohne das Volk hungern zu lassen. Ab Tiefe 9 ist es gleichmäßig warm: Dort kostet die Brut am wenigsten (jetzt Tiefe ${qDeep(c)}${broodCost('lasius') > NATUR.lasius.cost ? ', +'+Math.round((depthF(c)-1)*100)+' % Brutkosten' : ''}).`) : '');
  } else if (s.k === 'lager'){ t = 'Futterlager'; sub = `${Math.floor(Math.max(0,c.food-R.qf))} Futter liegt hier, ${Math.floor(R.qf)} bei der Königin.`;
    h = T('Platz',`${zTiles(c,LAGER).length} Blöcke. Das Volk kann ${revStore(c)} Futter aufbewahren. Arbeiterinnen tragen von hier Futter zur Königin und zu den Baustellen.`)+T('Futter','Alles Futter zählt gleich viel. Im Lager wird es zu einer Masse, die mit jedem Klumpen steigt. Reicht sie bis oben, ist das Lager voll.')+(abChit() ? T('Chitin',`${Math.floor(c.mat.chit)} Stück. Damit wertest du Reviere und Tiere auf.`) : '')+T('Auflösen','Die Fläche wird wieder frei, das Futter geht zur Königin.');
  } else if (s.k === 'brut'){ const n = zTiles(c,BRUT).length, B = R.brood.filter(b => !b.home), z = (a,b) => B.filter(q => q.t >= a && q.t < b).length; t = 'Brutstätte'; sub = `${B.length} von ${n*BAU.brut} Plätzen belegt. Hier wächst die Brut schneller als bei der Königin.`;
    h = T('Brut',`${z(0,.3)} Eier · ${z(.3,.7)} Larven · ${z(.7,9)} Puppen${B.some(b => b.hungry) ? ' · Larven hungern, es fehlt Futter' : ''}`)+T('Volk',`Platz für ${wCap(c)} Arbeiterinnen und Sammlerinnen, ${Math.ceil(wVoll(c))} belegt. Jeder Block schafft ${BAU.volk} Plätze mehr.`)+T('Auflösen','Geht nur, wenn keine Brut darin liegt.');
  } else { const sp = s.sp, N = NATUR[sp]; t = SPECIES[sp].n; sub = N.kann;
    h = `<div class="up rcard" style="border-color:${RAR[N.r].c}"><div class="rtop">${tierL(sp,stOf(c,sp))}<div>${rarTag(sp)}<p>${isW(sp) ? 'Verteidigerin, braucht kein Revier' : (isR(sp) ? 'Lebt in ihrem Revier' : 'Arbeitet im ganzen Nest')+' · Stufe '+stOf(c,sp)}</p></div></div></div>`+T('Aufgaben',N.auf.map(k => `<b>${TASKS[k].n}</b>: ${TASKS[k].d}.`).join('<br>'))
      +(isZ(sp) ? T('Einzug',`Kostet ${broodCost(sp)} Futter${zChit(sp) ? ` und ${zChit(sp)} Chitin` : ''}. Es kommt von draußen und legt keine Eier.`) : '')+(isR(sp) ? T('Revier',`${N.min > 1 ? `Mindestens ${N.min} Blöcke.` : 'Ein Block reicht für den Anfang.'} ${N.je >= 1 ? N.je+(N.je > 1 ? ' Tiere' : ' Tier')+' je Block' : '1 Tier auf 2 Blöcken'}. Je größer das Revier, desto höher darf es steigen: Stufe 2 ab ${N.st[1]}, Stufe 3 ab ${N.st[2]}, Stufe 4 ab ${N.st[3]}, Stufe 5 ab ${N.st[4]} Blöcken. Wer zuschüttet, verliert Stufen. Auflösen geht nur, wenn keine Tiere mehr darin leben.`) : '')+(abChit() && !isW(sp) && stOf(c,sp) < 5 ? T('Aufwerten',aufGeht(c,sp) ? `Stufe ${stOf(c,sp)+1} kostet ${aufCost(c,sp)} Chitin. Dafür braucht das Revier ${aufBl(c,sp) || 0} Blöcke, jetzt sind es ${rvBl(c,sp)}. Tiere und Revier verändern sich.` : `Stufe ${stOf(c,sp)+1} braucht eine höhere Kartenstufe (Karte: ${cardLv(sp)}).`) : '')
      +`<div class="up nat"><h3>In der Natur</h3><i>${SPECIES[sp].latin}</i><p>${N.natur}</p></div>`; }
  $('rTitle').textContent = t; $('rSub').textContent = sub; $('rBody').innerHTML = h;
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && rpan && !modal){ rpan = null; revHud(); } });

function beginStory(i){ const d = STORY[i].deck || cards.deck.slice(); rtool = {k:'none'}; rpan = null; if (RTUT[i] && cards.won <= i) settings.tippZu = false;   // etwas Neues: der Geist meldet sich wieder
  begin({mode:'story', level:i, species:'lasius', queen:cards.queen, deck:d}); G.tut = null; camStart(); hoverT = null; revHud(); if (!navigator.webdriver || /[?&#]geist/.test(location.href)) geistStart(); }
function revEnd(won){
  const i = G.opts.level, L = STORY[i], first = won && i >= cards.won, got = [], K = KAP[kapOf(i)], vl0 = cards.vl, lv0 = {}; for (const k in cards.c) lv0[k] = cardLv(k);
  let nk = 0; { dayRoll(); misLevel(G.colonies[0]); if (won){ misAdd('win',1); if (sterneVon().every(Boolean)) misAdd('stern',1); } saveNek(); }
  if (first){ nk = L.rang > cards.rang ? RANG_N : 0; if (nk) nektar(nk, 'Rang '+L.rang+' erreicht'); cards.won = i+1; nk += startGeschenk(); try { navigator.storage.persist().catch(() => {}); } catch(e){} if (L.rang) cards.rang = Math.max(cards.rang,L.rang); if (L.gibt) for (const k of [].concat(L.gibt)) got.push(giveCard(k)); if (L.wabe) for (let k=0;k<3;k++) got.push(giveCard(rollCard())); if (cards.deck.length < rvn()) for (const g of got) if (cards.deck.length < rvn() && !cards.deck.includes(g.k)) cards.deck.push(g.k); saveCards(); }
  const E = expEnde(won,first), nq = Object.keys(RQ).filter(k => RQ[k].ab > vl0 && RQ[k].ab <= cards.vl && !cards.kq.includes(k));
  if (G.zz) for (const k of G.zz.neu) got.push(k); if (won) got.push(...zLarvenLevel());
  const last = i >= STORY.length-1, c = G.colonies[0], sj = sjCheck(); achPruef();
  $('endTitle').textContent = won ? (i === K.bis ? 'Kapitel '+(kapOf(i)+1)+' geschafft: '+K.n : 'Level geschafft') : 'Deine Königin ist gefallen';
  $('endSub').textContent = won ? (first ? (i+1 === RAUB.ab ? 'Im Duell wartet jetzt der Splitterraub. ' : '')+(L.rang ? 'Rang '+L.rang+(LVR.includes(L.rang) ? ': Kartenstufe '+(LVR.indexOf(L.rang)+1)+' ist jetzt möglich' : '')+'. ' : '')+(nk ? '+'+nk+' Nektar. ' : '')+(sj ? '+'+sj+' Sonnenjuwelen. ' : '')+'Neue Karten für deine Sammlung:' : got.length ? 'Neue Karten für deine Sammlung:' : 'Dieses Level hattest du schon geschafft.') : pathLen(c) < 9 ? 'Der Weg zu ihr war nur '+pathLen(c)+' Blöcke lang. Grabe sie tiefer ein und stelle Kriegerinnen an den Weg.' : 'Mehr Kriegerinnen oder Wachen am Weg zur Königin halten Feinde länger auf.';
  { const w = won && i === K.bis; $('endWende').hidden = !w; $('endWende').textContent = w ? mitName(WENDE[kapOf(i)]) : ''; }
  { const er = zuErbEnde(c); $('endExp').innerHTML = E.html+(er ? `<p class="erbz">Erbgut gefunden: ${er}</p>` : ''); }
  $('endStars').innerHTML = got.map((g,k) => `<span class="won r${NATUR[g.k].r}" style="--rc:${RAR[NATUR[g.k].r].c};animation-delay:${.25+k*.45}s">${tierL(g.k)}<b>${spName(g.k)}</b><small>${RAR[NATUR[g.k].r].s} ${g.neu ? 'Neu!' : cardLv(g.k) > (lv0[g.k] || 1) ? 'Stufe '+cardLv(g.k)+' erreicht!' : lvInfo(g.k).max ? 'höchste Stufe' : 'noch '+lvInfo(g.k).noch+' bis Stufe '+(cardLv(g.k)+1)}</small></span>`).join('')+nq.map(k => `<span class="won qwn" style="--rc:${RAR[QUEENS[k].r].c};animation-delay:${.25+got.length*.45}s">${koenL(k)}<b>${qName(k)}</b><small>Neue Königin</small></span>`).join('');
  endZahlen(c.st.gathered,c.st.born,c.st.kills,c.nest.dug);
  $('btnMenu').hidden = first && !i;
  if (first && !i){ settings.fuehr = 1; saveSettings(); $('btnAgain').textContent = 'Weiter'; endAction = () => { settings.story = 1; saveSettings(); $('end').hidden = true; showMenu(); }; }   // der Geist zeigt Karten und Schatzkammer
  else if (won && !last){ $('btnAgain').textContent = STORY[i+1].deck ? 'Nächstes Level' : 'Deck wählen'; endAction = () => { settings.story = i+1; saveSettings(); if (STORY[i+1].deck) beginStory(i+1); else { $('end').hidden = true; showMenu('prep'); } }; }
  else { $('btnAgain').textContent = 'Nochmal'; endAction = () => beginStory(i); }
  const hw = hofSagt(won ? 'sieg' : 'niederlage',2500); const g0 = G; setTimeout(() => { if (G !== g0) return; hofStill(); $('end').hidden = false; }, hw ? 2400 : 900);   // inzwischen läuft schon etwas anderes: nicht mehr aufklappen
}

$('ralarm').addEventListener('click', () => { setView('under'); revHud(); });

function R0gb(){ const c = G.colonies[0]; return c && c.rev && c.rev.gb ? c.rev.gb.v || 0 : 0; }
