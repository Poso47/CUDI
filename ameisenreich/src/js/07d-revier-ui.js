// ---------- Revier-Spiel: Nest zeichnen, Bedienung über die Welt, Karten und Deck ----------
let rtool = {k:'dig'}, rdrag = null, rsheet = null;
const revOn = () => G && !G.demo && G.colonies[0].rev;
const ANTPIC = {};
function antPic(sp){   // kleines Bild der Art für Karten
  if (ANTPIC[sp]) return ANTPIC[sp];
  const set = antSprites(SPECIES[sp].col, sp); if (!set.photo) return '';
  const t = TASKS[NATUR[sp].auf[0]].type, fr = set[t][0], c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), k = 112/fr.width*(.72+.28*Math.min(1.45,SPECIES[sp].sz)/1.45);
  x.translate(60,60); x.rotate(-Math.PI/2); x.scale(k,k); x.drawImage(fr,-fr.width/2,-fr.height/2); return ANTPIC[sp] = c.toDataURL();
}
const rarTag = sp => { const r = RAR[NATUR[sp].r]; return `<span class="rar" style="color:${r.c}">${r.s} ${r.n}</span>`; };
const taskTxt = sp => NATUR[sp].auf.map(t => TASKS[t].n).join(' · ');
function pathWord(n){ return n < 0 ? 'zu' : n <= 5 ? 'zu kurz' : n <= 8 ? 'knapp' : n <= 18 ? 'gut' : 'sehr lang'; }

function revRender(c,L,tt){
  const g = G, R = c.rev, N = c.nest, {ts, ox, oy, W, H, sky} = L, run = speed > 0 && !modal;
  // Reviere: eigene Farbe je Art, Name in der Mitte
  R.deck.forEach((sp,k) => { const id = k+1; let sx = 0, sy = 1e9, n = 0;
    for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id){ const x = ox+(i%NW)*ts, y = oy+((i/NW)|0)*ts, free = N.t[i] === 0; sx += x+ts/2; sy = Math.min(sy,y); n++;
      ctx.globalAlpha = free ? .26 : .16; ctx.fillStyle = rcol[k]; ctx.fillRect(x,y,ts,ts); ctx.globalAlpha = free ? .95 : .6; ctx.strokeStyle = rcol[k]; ctx.lineWidth = 2; ctx.beginPath();
      const same = (j,ok) => ok && N.rv[j] === id;
      if (!same(i-NW,i>=NW)){ ctx.moveTo(x,y+1); ctx.lineTo(x+ts,y+1); } if (!same(i+NW,i<NW*(NH-1))){ ctx.moveTo(x,y+ts-1); ctx.lineTo(x+ts,y+ts-1); }
      if (!same(i-1,i%NW>0)){ ctx.moveTo(x+1,y); ctx.lineTo(x+1,y+ts); } if (!same(i+1,i%NW<NW-1)){ ctx.moveTo(x+ts-1,y); ctx.lineTo(x+ts-1,y+ts); } ctx.stroke(); ctx.globalAlpha = 1; }
    R['lab'+k] = n ? {x:sx/n, y:sy-10, n} : null; });
  // Markierungen und angegrabene Blöcke
  for (let i=0;i<N.mk.length;i++){ const m = N.mk[i], a = tileC(L,i), pr = N.pr[i];
    if (pr && N.t[i]){ const p = Math.min(1,pr/TILE_WORK[N.t[i]]); ctx.fillStyle = '#24170e'; ctx.beginPath(); ctx.arc(a.x,a.y,ts*.5*p,0,6.283); ctx.fill(); }
    if (!m) continue; ctx.setLineDash([4,3]); ctx.lineDashOffset = -tt*8; ctx.strokeStyle = m === 2 ? '#8fc8ff' : '#ffc44d'; ctx.lineWidth = 2; ctx.strokeRect(a.x-ts/2+3,a.y-ts/2+3,ts-6,ts-6); ctx.setLineDash([]); }
  c.chambers.forEach((ch,i) => { if (!ch || ch.gx === undefined) return; const r = ROOM[ch.type]; drawChamber({rx:r.w*ts/2-2, ry:r.h*ts/2-2, ts}, {x:ox+(ch.gx+r.w/2)*ts, y:oy+(ch.gy+r.h/2)*ts}, ch, c, i, tt); });
  // Brut: Ei, Larve, Puppe
  R.brood.forEach((b,k) => { let p = b.car && b.car.inn ? null : tileC(L,b.i); if (!p) return; const s = ts/26, dx = ((k*37)%15-7)*s, dy = ((k*53)%11-1)*s, z = SPECIES[b.sp].sz; ctx.strokeStyle = '#4a3820'; ctx.lineWidth = 1;
    ctx.save(); ctx.translate(p.x+dx,p.y+dy);
    if (b.t < .3){ ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0,0,3*s*z,2*s*z,.4,0,6.283); ctx.fill(); ctx.stroke(); }
    else if (b.t < .7){ const w = 4+(b.t-.3)*9; ctx.fillStyle = b.hungry ? '#c9b48a' : '#f6e7c2'; ctx.rotate(Math.sin(tt*2+k)*.25); ctx.beginPath(); ctx.ellipse(0,0,w*s*z,w*.55*s*z,0,0,6.283); ctx.fill(); ctx.stroke(); ctx.beginPath(); for (let q=-1;q<2;q++){ ctx.moveTo(q*w*.4*s*z,-w*.4*s*z); ctx.lineTo(q*w*.4*s*z,w*.4*s*z); } ctx.globalAlpha = .3; ctx.stroke(); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = '#d9b98a'; ctx.beginPath(); ctx.ellipse(0,0,7*s*z,3.6*s*z,.2,0,6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7a5630'; ctx.beginPath(); ctx.arc(-6*s*z,-1*s,1.2*s,0,6.283); ctx.fill(); }
    ctx.restore(); });
  // Ameisen im Nest
  const pos = u => { const p = tileC(L,u.inn.i), q = tileC(L,u.inn.j), k = u.inn.i === u.inn.j ? 0 : Math.min(1,u.inn.t); return {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k, a:u.inn.i === u.inn.j ? null : Math.atan2(q.y-p.y,q.x-p.x)}; };
  for (const a of c.ants){ if (!a.inn || a.dead) continue; const p = pos(a), jx = ((a.no*31)%9-4)/9*ts*.5, jy = ((a.no*17)%9-4)/9*ts*.45;
    if (p.a !== null) a.na = p.a; let an = a.na ?? 0, x = p.x+jx, y = p.y+jy; const w = a.workT !== undefined && g.t-a.workT < .2;
    if (w){ const q = tileC(L,a.workI); an = Math.atan2(q.y-y,q.x-x); x += Math.cos(tt*14+a.no)*1.3; if (run && rnd() < .5){ ctx.fillStyle = '#b58a58'; ctx.beginPath(); ctx.arc(x+Math.cos(an)*ts*.5+(rnd()-.5)*6, y+Math.sin(an)*ts*.5+(rnd()-.5)*6, 1.6, 0, 6.283); ctx.fill(); } }
    if (a.task === 'speichern'){ an = Math.PI/2; y -= ts*.2; }
    underAnt(x,y,an, ts/13*SPECIES[a.sp].sz*(a.task === 'speichern' ? 1.25 : 1), spCol(a), a.sp, a.type);
    const hx = x+Math.cos(an)*ts*.45, hy = y+Math.sin(an)*ts*.45;
    if (a.load === 'soil' || a.carry || a.load === 'egg'){ ctx.fillStyle = a.load === 'soil' ? '#a87a4a' : a.load === 'egg' ? '#fffaf0' : (FOOD[a.ck] || FOOD.crumb).c; ctx.strokeStyle = '#1a0f07'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx,hy,ts*.15,0,6.283); ctx.fill(); ctx.stroke(); }
    if (a.hitT && g.t-a.hitT < .15){ ctx.fillStyle = NATUR[a.sp].fx.acid ? 'rgba(217,255,138,.8)' : 'rgba(255,241,201,.8)'; ctx.beginPath(); ctx.arc(hx,hy,ts*.22,0,6.283); ctx.fill(); }
    if (a.hp < a.maxHp) bar(x,y-ts*.5,ts*.7,a.hp/a.maxHp,'#8fd16a');
  }
  // Eindringlinge
  R.inv.forEach((u,k) => { const p = pos(u), big = u.k === 'spider', off = ((k*29)%7-3)/7*ts*(big ? 0 : .4); if (p.a !== null) u.na = p.a; const x = p.x+off, y = p.y+off*.6;
    if (big){ const s = {x:0,y:0,a:0,ph:u.ph,hp:1,maxHp:1}; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(ts/22,ts/22); drawSpider(s); ctx.restore(); }
    else { const fr = insSprite(u.k,u.T,((u.ph|0)%6+6)%6), w = Math.min(ts*1.9, bugSz(u.k,u.T)*1.68*ts/16), q = w/fr.width; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(q,q); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
    if (u.hitT && g.t-u.hitT < .12){ ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(x,y,ts*.4,0,6.283); ctx.fill(); }
    bar(x,y-ts*(big ? 1.1 : .7),ts*(big ? 2 : .9),u.hp/u.maxHp,'#ff6a4a'); });
  // Namen der Reviere
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  R.deck.forEach((sp,k) => { const l = R['lab'+k]; if (!l) return; const have = rvTiles(c,sp).length, need = NATUR[sp].min, t1 = SPECIES[sp].n.split(' ').pop(), t2 = have < need ? have+' / '+need+' Blöcke' : rvPop(c,sp)+' / '+rvCap(c,sp);
    ctx.font = '700 12px "Fredoka", system-ui, sans-serif'; const w = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width)+14, y = l.y-ts*.1;
    ctx.fillStyle = 'rgba(20,13,8,.72)'; roundRect(l.x-w/2,y-15,w,30,7); ctx.fill(); ctx.fillStyle = rcol[k]; ctx.fillText(t1,l.x,y-6.5); ctx.fillStyle = '#fff'; ctx.fillText(t2,l.x,y+7); });
  // Vorschau beim Umziehen und Bauen
  if ((rtool.k === 'queen' || rtool.k === 'store') && hoverT){ const ty = rtool.k, r = ROOM[ty], p = placeAt(c,ty,hoverT.x,hoverT.y), ok = revSpotOk(c,ty,p); ctx.fillStyle = ok ? 'rgba(90,200,110,.35)' : 'rgba(230,80,60,.35)'; ctx.strokeStyle = ok ? '#5fd07a' : '#e8553f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(ox+p.gx*ts+1,oy+p.gy*ts+1,r.w*ts-2,r.h*ts-2,6); ctx.fill(); ctx.stroke(); }
  // Zielhilfe des Tutorials
  const T = revTut(c); if (T && T.at){ const i = T.at(c); if (i >= 0){ const a = tileC(L,i), r = ts*(1+.18*Math.sin(tt*4)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x,a.y,r,0,6.283); ctx.stroke(); ctx.strokeStyle = '#efa63c'; ctx.beginPath(); ctx.arc(a.x,a.y,r+3,0,6.283); ctx.stroke(); } }
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.strokeRect(ox+.5, oy-sky+.5, W-1, H+sky-1);
}
const revSpotOk = (c,ty,p) => { if (!spotOk(c,ty,p.gx,p.gy, ty === 'queen' ? 0 : undefined)) return false; const r = ROOM[ty]; if (ty !== 'queen') for (let y=p.gy;y<p.gy+r.h;y++) for (let x=p.gx;x<p.gx+r.w;x++) if (c.nest.rv[nIdx(x,y)] || nIdx(x,y) === ENT0()) return false; return true; };

// ---------- Tutorial: ein Schritt nach dem anderen, mit Ring an der richtigen Stelle ----------
const qTile = c => queenTiles(c)[0], planned = (c,sp) => c.nest.rv.reduce((s,v) => s+(v === rvId(c,sp) ? 1 : 0), 0);
const besides = c => { const q = c.chambers[0]; return nIdx(Math.min(NW-1,q.gx+3), q.gy); };
const RTUT = {
  0:[
    {t:'Das ist deine Königin. Tippe sie an.', at:qTile, done:c => c.rev.sawQ},
    {t:'Die Schwarze Wegameise braucht ein Revier. Tippe auf „Revier einzeichnen“.', done:c => rtool.k === 'rv' || planned(c,'lasius')},
    {t:'Ziehe neben der Kammer über mindestens 4 Erdblöcke. Mehr Blöcke heißt mehr Tiere.', at:besides, done:c => planned(c,'lasius') >= 4},
    {t:'Deine Ameisen tragen die Erde Block für Block nach oben. Warte, bis das Revier frei ist.', done:c => rvReady(c,'lasius')},
    {t:'Tippe auf das Revier und schalte „Revier füllen“ ein. Die Königin legt dann Eier.', at:c => rvTiles(c,'lasius')[0] ?? -1, done:c => c.rev.auto.lasius || c.rev.brood.length},
    {t:'Jetzt fehlt Futter. Tippe unten auf „Nach oben“.', done:c => view === 'surface' || c.st.gathered > 5},
    {t:'Wähle „Spur“ und ziehe eine Linie vom Hügel zum Futter. Sammlerinnen folgen dem Duft.', done:c => c.st.gathered >= 6},
    {t:'Sieh im Nest zu: Futter geht zur Königin, sie legt ein Ei, es kommt ins Revier, die Larve frisst, eine Ameise schlüpft.', done:c => c.st.born >= 3},
  ],
  1:[
    {t:'Tippe die Königin an und zeichne ein Revier für die Gelbe Wiesenameise ein. Sie ist deine Gräberin.', at:qTile, done:c => planned(c,'flavus') >= 4},
    {t:'Sobald es frei ist, tippe es an und schalte „Revier füllen“ ein.', at:c => rvTiles(c,'flavus')[0] ?? -1, done:c => c.rev.auto.flavus || rvPop(c,'flavus')},
    {t:'Grabe einen Gang nach unten und an seinem Ende eine freie Fläche von 2 × 2 Blöcken, mindestens in Tiefe 9.', done:c => { const m = flow(c,'ent',[ENT0()]); for (let y=9;y<NH-1;y++) for (let x=0;x<NW-1;x++) if (tileFree(c,x,y) && m[nIdx(x,y)] >= 0 && spotOk(c,'queen',x,y,0)) return true; return qDeep(c) >= 9; }},
    {t:'Tippe die Königin an, wähle „Umziehen“ und dann die neue Kammer. Je länger der Weg, desto sicherer ist sie.', at:qTile, done:c => qDeep(c) >= 9},
  ],
  2:[
    {t:'Gleich kommen Räuber. Zeichne ein Revier für die Rote Waldameise ein, am besten am Weg zur Königin.', at:qTile, done:c => planned(c,'rufa') >= 6},
    {t:'Fülle das Revier. Kriegerinnen sammeln kein Futter, sie beschützen das Volk.', at:c => rvTiles(c,'rufa')[0] ?? -1, done:c => c.rev.auto.rufa || rvPop(c,'rufa')},
    {t:'Tippe das Revier an: „Kämpfen“ schickt sie nach oben, „Wache“ stellt sie an den Weg zur Königin. Ziel: 9 bis 18 Blöcke Weg.', done:c => pathLen(c) >= 9 && rvPop(c,'rufa') >= 3},
  ],
};
RTUT[6] = [
  {t:'Neu: Dein Volk trägt jetzt vier Arten. Zeichne für jede ein Revier ein.', at:qTile, done:c => c.rev.deck.every(sp => planned(c,sp) >= NATUR[sp].min)},
];
RTUT[7] = [
  {t:'Geh nach oben und ziehe eine Spur zu den Blattläusen. Ihr Honigtau wächst immer nach.', done:c => (c.rev.honig || 0) >= 10},
  {t:'Marienkäfer fressen die Herde. Setze die Fahne neben die Läuse, dann warten deine Kriegerinnen dort.', done:c => !!c.rally || !c.rev.deck.some(sp => NATUR[sp].auf.includes('kampf'))},
];
RTUT[8] = [
  {t:'Halte Spuren von den Sandtrichtern fern. Setze die Fahne an einen Trichter, um den Ameisenlöwen anzugreifen.', done:c => !!c.rally || (G.bugKills || 0) > 0},
];
function revTut(c){ const l = G.opts.mode === 'story' && RTUT[G.opts.level]; if (!l) return null; const R = c.rev; R.tut = R.tut || 0; while (R.tut < l.length && l[R.tut].done(c)){ R.tut++; if (R.tut === l.length) toast('Gut gemacht! Ab hier entscheidest du.','good'); } return l[R.tut] || null; }

// ---------- Leiste und Anzeige ----------
function revHud(){
  const on = !!revOn(); $('app').classList.toggle('rev', on); $('rtut').hidden = true; $('rinfo').hidden = true; $('ralarm').hidden = true; if (!on) return;
  const c = G.colonies[0], R = c.rev, L = G.cfg.story;
  $('ralarm').hidden = !(R.inv.length && view === 'surface' && !modal); if (R.inv.length) $('ralarm').querySelector('b').textContent = R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest!';
  $('sPop').textContent = c.ants.length+(revCap(c) ? ' / '+revCap(c) : ''); $('sFood').textContent = Math.floor(c.food)+' / '+revStore(c);
  $('btnView').querySelector('b').textContent = view === 'under' ? 'Nach oben' : 'Ins Nest'; $('btnView').querySelector('small').textContent = view === 'under' ? 'Futter und Feinde' : 'Königin und Reviere';
  const T = revTut(c); if (T && !modal){ $('rtut').hidden = false; if ($('rtutT').textContent !== T.t) $('rtutT').textContent = T.t; }
  const n = pathLen(c), nx = waveAt(L,R.wave), boss = L.boss && !R.boss ? L.boss-G.t : null, nw = nx ? nx.t-G.t : 1e9;
  const alarm = R.inv.length ? R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest' : boss !== null && boss < nw ? 'Wolfsspinne in '+fmtT(boss) : nx ? 'Angriff in '+fmtT(Math.max(0,nw)) : '';
  const h = `<span title="Weg vom Eingang zur Königin">Weg <b class="${n >= 9 && n <= 18 ? 'g' : 'w'}">${n} · ${pathWord(n)}</b></span>${alarm ? `<span class="${R.inv.length ? 'a' : ''}">${alarm}</span>` : ''}`;
  $('rinfo').hidden = false; if ($('rinfo').innerHTML !== h) $('rinfo').innerHTML = h;
  revBar(c); if (modal === 'rsheet' && rsheet) revSheet();
}
function revBar(c){
  const el = $('buildG'), lv = G.opts.level, b = (k,n,s) => `<button class="brood" data-rt="${k}" aria-pressed="${rtool.k === k}"><b>${n}</b><small>${s}</small></button>`;
  const h = rtool.k === 'rv' ? `<button class="brood" data-rt="dig" aria-pressed="true"><b>Fertig</b><small>${SPECIES[rtool.sp].n}: ${planned(c,rtool.sp)} Blöcke, mindestens ${NATUR[rtool.sp].min}</small></button>`
    : rtool.k === 'queen' ? b('dig','Abbrechen','Neue Kammer der Königin antippen')
    : b('dig','Graben','Erde antippen oder ziehen')+(lv >= 1 ? b('fill','Zuschütten','1 Erde je Block') : '')+(lv >= 2 ? b('store','Futterlager',chamberCost(c,'store')+' Futter · '+roomSoil(c,'store')+' Erde · 2×2') : '');
  if (el.innerHTML !== h) el.innerHTML = h;
}
$('buildG').addEventListener('click', e => { const b = e.target.closest('[data-rt]'); if (!b || !revOn()) return; rtool = {k:b.dataset.rt}; revBar(G.colonies[0]); });
// ---------- Eingabe im Nest ----------
let rpinch = null;
function revPinch(){   // zwei Finger: zoomen und verschieben; ein begonnener Strich zählt dann nicht
  const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; rdrag = null;
  rpinch = {ts:L.ts, d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)), x:(mx-L.ox)/L.ts, y:(my-L.oy)/L.ts};
}
function nestZoom(p,f){ const L = nestLayout(), x = (p.x-L.ox)/L.ts, y = (p.y-L.oy)/L.ts; ncam.ts = f > 1 ? Math.ceil(L.ts*f) : Math.floor(L.ts*f); ncam.ts = Math.max(nestFit(), Math.min(64, ncam.ts)); ncam.x = x-(p.x-VW/2)/ncam.ts; ncam.y = y-(p.y-VH*.46)/ncam.ts; }
function revDown(p){
  const c = G.colonies[0], t = nestPick(p.x,p.y); hoverT = t; rdrag = {p, t, on:null, moved:false, pan:true}; if (!t) return;
  const i = nIdx(t.x,t.y), N = c.nest;
  if (rtool.k === 'rv') rdrag.on = N.rv[i] !== rvId(c,rtool.sp);
  else if (rtool.k === 'dig' && diggable(N.t[i])) rdrag.on = N.mk[i] !== 1;
  else if (rtool.k === 'fill') rdrag.on = N.mk[i] !== 2;
  if (rdrag.on !== null) revPaint(t);
  rdrag.pan = rdrag.on === null && rtool.k !== 'queen' && rtool.k !== 'store';
}
function revPaint(t){ const c = G.colonies[0], i = nIdx(t.x,t.y); if (rtool.k === 'rv') revAssign(c,i,rtool.sp,rdrag.on); else if (rtool.k === 'dig'){ if (rdrag.on || c.nest.mk[i] === 1) revMark(c,i,rdrag.on ? 1 : 0); } else if (rtool.k === 'fill'){ if (rdrag.on || c.nest.mk[i] === 2) revMark(c,i,rdrag.on ? 2 : 0); } }
function revMove(p){
  if (rpinch){ if (pts.size < 2) return; const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; ncam.ts = Math.max(nestFit(), Math.min(64, rpinch.ts*Math.hypot(a.x-b.x,a.y-b.y)/rpinch.d)); ncam.x = rpinch.x-(mx-VW/2)/ncam.ts; ncam.y = rpinch.y-(my-VH*.46)/ncam.ts; return; }
  if (!rdrag) return; hoverT = nestPick(p.x,p.y); if (Math.hypot(p.x-rdrag.p.x,p.y-rdrag.p.y) > 8) rdrag.moved = true;
  if (rdrag.pan && rdrag.moved){ const q = rdrag.l || rdrag.p; ncam.x -= (p.x-q.x)/ncam.ts; ncam.y -= (p.y-q.y)/ncam.ts; rdrag.l = p; return; }
  if (rdrag.on === null) return; const q = rdrag.l || rdrag.p, L = nestLayout(), n = Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/(L.ts*.4))+1;
  for (let k=1;k<=n;k++){ const t = nestPick(q.x+(p.x-q.x)*k/n, q.y+(p.y-q.y)*k/n); if (t) revPaint(t); } rdrag.l = p;
}
function revUp(){
  if (rpinch){ if (!pts.size) rpinch = null; return; }
  const d = rdrag, c = G.colonies[0]; rdrag = null; if (!d || !d.t) return;
  if (rtool.k === 'rv' && d.on && planned(c,rtool.sp) >= NATUR[rtool.sp].min){ toast('Revier geplant: '+planned(c,rtool.sp)+' Blöcke. Jetzt wird gegraben.','good'); rtool = {k:'dig'}; revHud(); return; }   // danach öffnet Antippen das Revier
  if (d.moved || d.on !== null) return;
  const {x,y} = d.t, i = nIdx(x,y);
  if (rtool.k === 'queen'){ const e = moveQueen(c,x,y); toast(e || 'Die Königin ist umgezogen.', e ? 'rain' : 'good'); if (!e) rtool = {k:'dig'}; return; }
  if (rtool.k === 'store'){ const p = placeAt(c,'store',x,y); if (!revSpotOk(c,'store',p)) toast('Das Futterlager braucht 2 × 2 freie Felder außerhalb der Reviere.','rain'); else if (!buildRoom(c,'store',x,y,true)) toast('Dafür fehlen Futter oder Erde, oder es wird schon gebaut.','rain'); else { c.rev.mv++; rtool = {k:'dig'}; } return; }
  const r = roomAt(c,x,y); if (r === 0) return openRev({k:'queen'});
  if (r > 0){ toast('Futterlager: +150 Lagerplatz.'); return; }
  if (c.nest.rv[i]) return openRev({k:'rv', sp:c.rev.deck[c.nest.rv[i]-1]});
  toast(c.nest.t[i] === 3 ? 'Stein hält jeden auf, auch deine Gräberinnen.' : 'Freier Gang. Reviere legst du bei der Königin an.');
}
function openRev(s){ rsheet = s; if (s.k === 'queen') G.colonies[0].rev.sawQ = true; openModal('rsheet'); revSheet(); }
function revCardRow(c,sp){
  const R = c.rev, id = rvId(c,sp), have = rvTiles(c,sp).length, min = NATUR[sp].min, plan = planned(c,sp), rdy = have >= min, q = R.q.filter(x => x === sp).length+rvBrood(c,sp), full = rvPop(c,sp)+q >= rvCap(c,sp);
  return `<div class="up rcard" style="border-color:${rcol[id-1]}"><div class="rtop"><img src="${antPic(sp)}" alt=""><div><h3>${SPECIES[sp].n}</h3>${rarTag(sp)}<p>${taskTxt(sp)}</p></div></div>
    <p class="rst">${rdy ? `${rvPop(c,sp)} von ${rvCap(c,sp)} Tieren${q ? ' · '+q+' in der Brut' : ''}` : plan ? `Revier: ${have} von ${min} Blöcken frei gegraben` : `Braucht ein Revier mit mindestens ${min} Blöcken`}</p>
    ${rdy ? `<div class="rbtn"><button data-ra="one" data-sp="${sp}" ${full ? 'disabled' : ''}>1 Ei · ${broodCost(sp)} Futter</button><button data-ra="auto" data-sp="${sp}" class="${R.auto[sp] ? 'on' : ''}">Revier füllen: ${R.auto[sp] ? 'an' : 'aus'}</button></div>` : ''}
    <div class="rbtn"><button class="lite" data-ra="draw" data-sp="${sp}">${plan ? 'Revier ändern' : 'Revier einzeichnen'}</button>${rsheet.k === 'queen' && plan ? `<button class="lite" data-ra="open" data-sp="${sp}">Aufgabe</button>` : ''}</div></div>`;
}
function revSheet(){
  const c = G.colonies[0], R = c.rev, s = rsheet; let t, sub, h;
  if (s.k === 'queen'){ const n = pathLen(c); t = G.opts.level < 3 ? 'Deine Königin' : QUEENS[c.qKey].n; sub = `Leben ${Math.ceil(c.hp)} / ${c.maxHp} · Futter ${Math.floor(c.food)} · Weg zu ihr: ${n} Blöcke (${pathWord(n)})${c.food < 5 ? ' · Sie hungert und legt keine Eier' : ''}`;
    h = (G.opts.level < 3 ? '' : `<p class="qfx" style="border-color:${QUEENS[c.qKey].c}">${RQ[c.qKey].kann}</p>`)+R.deck.map(sp => revCardRow(c,sp)).join('')+(G.opts.level >= 1 ? `<div class="up"><h3>Umziehen</h3><p>Die Königin zieht in eine freie Fläche von 2 × 2 Blöcken. Ein Weg von 9 bis 18 Blöcken schützt sie, ohne das Volk hungern zu lassen. Ab Tiefe 9 ist es gleichmäßig warm: Dort kostet die Brut am wenigsten (jetzt Tiefe ${qDeep(c)}${broodCost('lasius') > NATUR.lasius.cost ? ', +'+Math.round((depthF(c)-1)*100)+' % Brutkosten' : ''}).</p><button data-ra="move" ${R.inv.length ? 'disabled' : ''}>Neue Kammer wählen</button></div>` : '');
  } else { const sp = s.sp, N = NATUR[sp], cur = R.task[sp]; t = 'Revier: '+SPECIES[sp].n; sub = N.kann;
    const opts = N.auf.length > 1 ? [...N.auf,'beide'] : N.auf;
    h = revCardRow(c,sp)+`<div class="up"><h3>Aufgabe</h3>${opts.map(k => `<button class="task ${cur === k ? 'on' : ''}" data-ra="task" data-sp="${sp}" data-k="${k}"><b>${k === 'beide' ? 'Beides' : TASKS[k].n}</b><span>${k === 'beide' ? 'Die Hälfte macht dies, die andere Hälfte das.' : TASKS[k].d}</span></button>`).join('')}</div>
      <div class="up nat"><h3>In der Natur</h3><i>${SPECIES[sp].latin}</i><p>${N.natur}</p></div>`; }
  $('rTitle').textContent = t; $('rSub').textContent = sub; if ($('rBody').innerHTML !== h && $('rBody').dataset.h !== h){ $('rBody').innerHTML = h; $('rBody').dataset.h = h; }
}
$('rBody').addEventListener('click', e => { const b = e.target.closest('[data-ra]'); if (!b || b.disabled) return; const c = G.colonies[0], R = c.rev, sp = b.dataset.sp, a = b.dataset.ra;
  if (a === 'one') R.q.push(sp); else if (a === 'auto'){ R.auto[sp] = !R.auto[sp]; if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); } else if (a === 'task') setTask(c,sp,b.dataset.k);
  else if (a === 'open') rsheet = {k:'rv',sp}; else if (a === 'draw'){ rtool = {k:'rv',sp}; closeModal(); revBar(c); return; } else if (a === 'move'){ rtool = {k:'queen'}; closeModal(); revBar(c); return; }
  revSheet(); });

// ---------- Menü: Geschichte, Karten, Deck ----------
const deckOk = d => d.length && d.some(s => NATUR[s].auf.includes('sammeln')) && d.some(s => NATUR[s].auf.includes('graben'));
let cardSel = 'lasius';
const lvTxt = k => { const v = lvInfo(k); return `<b>Stufe ${v.lv}</b>${v.lv > 1 ? ` · ${Math.round((lvF(k)-1)*100)} % stärker` : ''} · ${v.max ? 'Mehr geht mit Rang '+cards.rang+' nicht. Der nächste Rang kommt mit der Prüfung am Kapitelende.' : `noch ${v.noch} ${v.noch > 1 ? 'doppelte Karten' : 'doppelte Karte'} bis Stufe ${v.lv+1}. Jede Stufe macht Leben, Biss, Graben, Tragen, Pflegen und Speichern 12 % besser.`}`; };
if (settings.story == null){ settings.mode = 'story'; settings.story = 0; }
function renderStory(){
  if (settings.story == null || settings.story > cards.won) settings.story = Math.min(cards.won, STORY.length-1);
  $('storyList').innerHTML = KAP.map((K,k) => `<h3 class="chap">Kapitel ${k+1} · ${K.n}${K.von > cards.won ? ' <small>öffnet nach Kapitel '+k+'</small>' : ''}</h3>`+STORY.slice(K.von,K.bis+1).map((L,j) => { const i = K.von+j; return `<button class="lv" data-st="${i}" aria-pressed="${settings.story === i}" ${i > cards.won ? 'disabled' : ''}><span class="num">${j+1}</span><span class="nm">${L.n}</span><span class="st">${i > cards.won ? 'gesperrt' : i < cards.won ? 'geschafft' : 'neu'}</span></button>`; }).join('')).join('');
  const L = STORY[settings.story], fix = L.deck; cards.deck = cards.deck.filter(k => cards.c[k]).slice(0,rvn()); const deck = fix || cards.deck;
  $('storyBrief').innerHTML = `<h3>${L.n}</h3><p>${L.story}</p><ul>${L.gibt ? `<li>Sichere Belohnung: Karte ${SPECIES[L.gibt].n}</li>` : ''}${L.wabe ? '<li>Belohnung: eine Wabe mit 3 Zufallskarten</li>' : ''}</ul>`;
  $('deckNow').innerHTML = `<p class="lbl">Dein Deck ${fix ? '(in diesem Level vorgegeben)' : deck.length+' / '+rvn()}</p><div class="deck">${deck.map(k => `<span class="dk"><img src="${antPic(k)}" alt="">${SPECIES[k].n}</span>`).join('')}</div>${!fix && !deckOk(deck) ? '<p class="warn">Dein Deck braucht mindestens eine Art, die sammelt, und eine, die gräbt.</p>' : ''}`;
  if (!RQ[cards.queen] || !qFree(cards.queen)) cards.queen = 'fertile'; const Q = cards.queen; $('queenNow').hidden = !!fix;
  $('queenNow').innerHTML = `<p class="lbl">Deine Königin</p><div class="qrow">${Object.keys(RQ).map(k => `<button class="qk" data-rq="${k}" aria-pressed="${k === Q}" style="--qc:${QUEENS[k].c}" ${qFree(k) ? '' : 'disabled'}><i></i><span>${qFree(k) ? QUEENS[k].n : 'nach Level '+RQ[k].ab}</span></button>`).join('')}</div><p class="qtx"><b>${RQ[Q].kann}</b> In der Natur: ${RQ[Q].natur}</p>`;
  $('btnStory').disabled = !fix && !deckOk(deck);
  $('cardsH').textContent = 'Deine Karten · '+Object.keys(cards.c).length+' von '+Object.keys(NATUR).length+' Arten · Rang '+cards.rang;
  $('cardGrid').innerHTML = Object.keys(NATUR).sort((a,b) => (!!cards.c[b]-!!cards.c[a]) || NATUR[a].r-NATUR[b].r).map(k => { const own = cards.c[k]; return `<button class="kc r${NATUR[k].r} ${own ? '' : 'no'} ${cards.deck.includes(k) ? 'ind' : ''}" data-kc="${k}" aria-pressed="${cardSel === k}" style="--rc:${RAR[NATUR[k].r].c}"><img src="${antPic(k)}" alt=""><b>${own ? SPECIES[k].n : 'Unbekannt'}</b><small>${RAR[NATUR[k].r].s} ${own ? taskTxt(k) : RAR[NATUR[k].r].n}</small>${own ? `<em>Stufe ${cardLv(k)}</em><span class="xp"><i style="width:${Math.round(lvInfo(k).p*100)}%"></i></span>` : ''}</button>`; }).join('');
  const k = cardSel, N = NATUR[k], own = cards.c[k];
  $('cardInfo').innerHTML = own ? `<h3>${SPECIES[k].n} ${rarTag(k)}</h3><i>${SPECIES[k].latin}</i><p class="lvl">${lvTxt(k)}</p><p><b>Aufgaben:</b> ${taskTxt(k)} · <b>Revier:</b> ab ${N.min} Blöcken · <b>Futter:</b> ${N.cost}</p><p><b>${N.kann.split(':')[0]}:</b>${N.kann.split(':').slice(1).join(':')}</p><p><b>In der Natur:</b> ${N.natur}</p><button data-deck="${k}">${cards.deck.includes(k) ? 'Aus dem Deck nehmen' : cards.deck.length >= rvn() ? 'Deck ist voll ('+rvn()+')' : 'Ins Deck'}</button>` : '<p>Diese Art hast du noch nicht gefunden. Karten bekommst du als Belohnung in der Geschichte.</p>';
}
$('storyList').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b && !b.disabled){ settings.story = +b.dataset.st; saveSettings(); renderStory(); } });
$('cardGrid').addEventListener('click', e => { const b = e.target.closest('[data-kc]'); if (b){ cardSel = b.dataset.kc; renderStory(); } });
$('cardInfo').addEventListener('click', e => { const b = e.target.closest('[data-deck]'); if (!b) return; const k = b.dataset.deck, i = cards.deck.indexOf(k); if (i >= 0) cards.deck.splice(i,1); else if (cards.deck.length < rvn()) cards.deck.push(k); saveCards(); renderStory(); });
$('queenNow').addEventListener('click', e => { const b = e.target.closest('[data-rq]'); if (b && !b.disabled){ cards.queen = b.dataset.rq; saveCards(); renderStory(); } });
$('btnStory').addEventListener('click', () => beginStory(settings.story));
function beginStory(i){ const d = STORY[i].deck || cards.deck.slice(); rtool = {k:'dig'}; begin({mode:'story', level:i, species:'lasius', queen:STORY[i].deck ? 'fertile' : cards.queen, deck:d}); G.tut = null; ncam.ts = Math.max(nestFit(), VW < 760 ? 30 : 34); ncam.x = NW/2; ncam.y = 6; hoverT = null; revHud(); }
function revEnd(won){
  const i = G.opts.level, L = STORY[i], first = won && i >= cards.won, got = [], K = KAP[kapOf(i)], nq = first ? Object.keys(RQ).filter(k => RQ[k].ab === i+1) : [], lv0 = {}; for (const k in cards.c) lv0[k] = cardLv(k);
  if (first){ cards.won = i+1; if (L.rang) cards.rang = Math.max(cards.rang,L.rang); if (L.gibt) got.push(giveCard(L.gibt)); if (L.wabe) for (let k=0;k<3;k++) got.push(giveCard(rollCard())); if (cards.deck.length < rvn()) for (const g of got) if (cards.deck.length < rvn() && !cards.deck.includes(g.k)) cards.deck.push(g.k); saveCards(); }
  const last = i >= STORY.length-1, c = G.colonies[0];
  $('endTitle').textContent = won ? (i === K.bis ? 'Kapitel '+(kapOf(i)+1)+' geschafft: '+K.n : 'Level geschafft') : 'Deine Königin ist gefallen';
  $('endSub').textContent = won ? (first ? (L.rang ? 'Rang '+L.rang+': '+rvn()+' Reviere und Kartenstufe '+(cards.rang+1)+'. ' : '')+'Neue Karten für deine Sammlung:' : 'Dieses Level hattest du schon geschafft.') : pathLen(c) < 9 ? 'Der Weg zu ihr war nur '+pathLen(c)+' Blöcke lang. Grabe sie tiefer ein und stelle Kriegerinnen an den Weg.' : 'Mehr Kriegerinnen oder Wachen am Weg zur Königin halten Feinde länger auf.';
  $('endStars').innerHTML = got.map((g,k) => `<span class="won r${NATUR[g.k].r}" style="--rc:${RAR[NATUR[g.k].r].c};animation-delay:${.25+k*.45}s"><img src="${antPic(g.k)}" alt=""><b>${SPECIES[g.k].n}</b><small>${RAR[NATUR[g.k].r].s} ${g.neu ? 'Neu!' : cardLv(g.k) > (lv0[g.k] || 1) ? 'Stufe '+cardLv(g.k)+' erreicht!' : lvInfo(g.k).max ? 'höchste Stufe' : 'noch '+lvInfo(g.k).noch+' bis Stufe '+(cardLv(g.k)+1)}</small></span>`).join('')+nq.map(k => `<span class="won qw" style="--rc:${QUEENS[k].c};--qc:${QUEENS[k].c};animation-delay:${.25+got.length*.45}s"><i></i><b>${QUEENS[k].n}</b><small>Neue Königin</small></span>`).join('');
  $('endStats').innerHTML = [['Spielzeit',fmtT(G.t)],['Futter gesammelt',Math.floor(c.st.gathered)],['Ameisen geschlüpft',c.st.born],['Gegner besiegt',c.st.kills],['Eigene Verluste',c.st.lost],['Blöcke gegraben',c.nest.dug]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  if (won && !last){ $('btnAgain').textContent = STORY[i+1].deck ? 'Nächstes Level' : 'Deck wählen'; endAction = () => { settings.story = i+1; saveSettings(); if (STORY[i+1].deck) beginStory(i+1); else { $('end').hidden = true; settings.mode = 'story'; showMenu(); } }; }
  else { $('btnAgain').textContent = 'Nochmal'; endAction = () => beginStory(i); }
  setTimeout(() => { $('end').hidden = false; }, 900);
}

$('ralarm').addEventListener('click', () => { setView('under'); revHud(); });
