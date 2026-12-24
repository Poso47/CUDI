// ---------- Revier-Spiel: Nest zeichnen, Bedienung über die Welt, Karten und Deck ----------
let rtool = {k:'dig'}, rdrag = null, rsheet = null;
const revOn = () => G && !G.demo && G.colonies[0].rev;
const ANTPIC = {};
function antPic(sp, st = cardLv(sp) || 1){   // kleines Bild der Art für Karten, in ihrer Stufe
  const k = sp+st; if (ANTPIC[k]) return ANTPIC[k];
  const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), L = biom(); x.imageSmoothingQuality = 'high';
  if (L && L.F5.ANT[sp]) try { x.translate(60,60); x.rotate(-Math.PI/2); x.drawImage(L.F5.tier(sp,st-1),-64,-64,128,128); return ANTPIC[k] = c.toDataURL(); } catch(e){ x.setTransform(1,0,0,1,0,0); }
  const set = antSprites(SPECIES[sp].col, sp); if (!set.photo) return '';
  const fr = set[TASKS[NATUR[sp].auf[0]].type][0], q = 112/fr.width; x.translate(60,60); x.rotate(-Math.PI/2); x.scale(q,q); x.drawImage(fr,-fr.width/2,-fr.height/2); return ANTPIC[k] = c.toDataURL();
}
const rarTag = sp => { const r = RAR[NATUR[sp].r]; return `<span class="rar" style="color:${r.c}">${r.s} ${r.n}</span>`; };
const spName = sp => SPECIES[sp].n.replace(/([a-zäöüß]{4,})(ameise)/, '$1\u00ad$2').replace('Blattschneider','Blatt\u00adschneider').replace('Argentinische','Argenti\u00adnische').replace('Schildkröten','Schild\u00adkröten').replace('Explodierende','Explo\u00addierende');
const taskTxt = sp => NATUR[sp].auf.map(t => TASKS[t].n).join(' · ');
function pathWord(n){ return n < 0 ? 'zu' : n <= 5 ? 'zu kurz' : n <= 8 ? 'knapp' : n <= 18 ? 'gut' : 'sehr lang'; }

function revRender(c,L,tt){
  const g = G, R = c.rev, N = c.nest, {ts, ox, oy} = L, run = speed > 0 && !modal;
  rasterZeigen(c,L,tt);
  // Vorräte als Stapel: Futter im Lager und bei der Königin, Chitin daneben
  const q0 = c.chambers[0], qx = ox+(q0.gx+1)*ts, qb = oy+(q0.gy+2)*ts-ts*.16, lag = zTiles(c,LAGER), rest = Math.max(0,c.food-R.qf), ln = lag.filter(i => tileC(L,i).y).sort((a,b) => b-a);
  let kug = Math.ceil(rest/4); for (const i of ln){ if (kug <= 0) break; const a = tileC(L,i), n = Math.min(10,kug); stapel('food',a.x,a.y+ts*.4,n,ts*.105,4); kug -= n; }
  const ch = Math.min(15,Math.ceil(c.mat.chit/3)); if (ch){ const i = ln.length ? ln[ln.length-1] : -1, a = i >= 0 ? tileC(L,i) : null; stapel('chit',a ? a.x : qx+ts*.62,a ? a.y+ts*.4 : qb+ts*.02,ch,ts*.1,5); }
  koenigin(c,L,tt); const qn = Math.min(12,Math.ceil(R.qf/5)); stapel('food',qx-ts*.55,qb+ts*.06,qn,ts*.085,5);
  // Beute, die noch im Gang liegt
  for (const d of R.drop){ const a = tileC(L,d.i); if (d.f >= 1) stapel('food',a.x-ts*.15,a.y+ts*.38,Math.min(6,Math.ceil(d.f/4)),ts*.1,3); if (d.ch >= 1) sorte('chit',a.x+ts*.24,a.y+ts*.28,ts*.13); }
  // Brut: nur bei der Königin und in der Brutstätte
  const jeF = {}; let qi = 0; R.brood.forEach((b,k) => { if (b.car && b.car.inn) return; if (b.home){ const j = qi++; return brutZeichnen(b,qx-ts*.1+(j%4)*ts*.24,qb+ts*.08-(j/4|0)*ts*.2,ts*.15,tt,k); } const n = jeF[b.i] = (jeF[b.i] || 0)+1, a = tileC(L,b.i); brutZeichnen(b,a.x+((n-1)%3-1)*ts*.3,a.y+ts*.36-((n-1)/3|0)*ts*.2,ts*.17,tt,k); });
  // Ameisen im Nest
  const pos = u => { const p = tileC(L,u.inn.i), q = tileC(L,u.inn.j), k = u.inn.i === u.inn.j ? 0 : Math.min(1,u.inn.t); return {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k, a:u.inn.i === u.inn.j ? null : Math.atan2(q.y-p.y,q.x-p.x)}; };
  const SL = {klein:[[-.25,-.2],[.25,-.2],[-.25,.26],[.25,.26]], mittel:[[-.2,-.14],[.2,.24]], 'groß':[[0,.08]], riesig:[[0,.08]]};
  const D = []; for (const a of c.ants){ if (!a.inn || a.dead) continue; const p = pos(a), gr = NATUR[a.sp].gr, len = antLen(a.sp)*ts, sl = gr && SL[gr][a.no%SL[gr].length], jx = sl ? sl[0] : ((a.no*31)%9-4)/18, jy = sl ? sl[1] : .1+((a.no*17)%9-4)/18; if (p.x < -ts*2 || p.x > VW+ts*2 || p.y < -ts*2 || p.y > VH+ts*2) continue; D.push({a,p,len,x:p.x+jx*ts,y:p.y+jy*ts}); }
  D.sort((a,b) => a.y-b.y); for (const d of D) oval(ctx,d.x,d.y+ts*.13,d.len*.36,d.len*.13,0,'rgba(60,25,8,.22)');
  for (const d of D){ const {a,p,len} = d; if (p.a !== null) a.na = p.a; let an = a.na ?? 0, x = d.x, y = d.y; const w = a.workT !== undefined && g.t-a.workT < .2;
    if (w && a.workI !== a.inn.i){ const q = tileC(L,a.workI); an = Math.atan2(q.y-y,q.x-x); x += Math.cos(tt*14+a.no)*1.3; if (run && Math.random() < .5){ const s = ts*(.05+Math.random()*.05); oval(ctx,x+Math.cos(an)*ts*.5+(Math.random()-.5)*ts*.3,y+Math.sin(an)*ts*.5+(Math.random()-.5)*ts*.3,s,s,0,'#b58a58'); } }
    if (a.task === 'speichern' && a.inn.i === a.inn.j){ an = Math.PI/2; y = p.y-ts*.22; }
    nestAnt(a.sp,stOf(c,a.sp),x,y,an,len,w ? tt*9 : p.a !== null ? tt*8+a.no : 0);
    const hx = x+Math.cos(an)*len*.52, hy = y+Math.sin(an)*len*.52, ld = a.carry ? 'food' : a.load; if (ld && SORTE[ld]) sorte(ld,hx,hy,ts*(ld === 'egg' ? .11 : .13));
    if (a.hitT && g.t-a.hitT < .15) oval(ctx,hx,hy,ts*.22,ts*.22,0,NATUR[a.sp].fx.acid ? 'rgba(217,255,138,.8)' : 'rgba(255,241,201,.8)');
    if (a.hp < a.maxHp) bar(x,y-len*.4-4,ts*.7,a.hp/a.maxHp,'#8fd16a');
  }
  // Eindringlinge
  R.inv.forEach((u,k) => { const p = pos(u), big = u.k === 'spider', off = ((k*29)%7-3)/7*ts*(big ? 0 : .4); if (p.a !== null) u.na = p.a; const x = p.x+off, y = p.y+off*.6; oval(ctx,x,y+ts*.2,ts*.5,ts*.16,0,'rgba(60,10,6,.3)');
    if (big){ const s = {x:0,y:0,a:0,ph:u.ph,hp:1,maxHp:1}; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(ts/22,ts/22); drawSpider(s); ctx.restore(); }
    else if (INV_X[u.k]) underAnt(x,y,u.na ?? 1.57, antLen(INV_X[u.k].sp)*ts/15, '#ff3b2e', INV_X[u.k].sp, 'soldier');
    else { const fr = insSprite(u.k,u.T,((u.ph|0)%6+6)%6), w = u.king ? ts*2.7 : Math.min(ts*1.9, bugSz(u.k,u.T)*1.68*ts/16), q = w/fr.width; ctx.save(); ctx.translate(x,y); ctx.rotate(u.na ?? 1.57); ctx.scale(q,q); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
    if (u.hitT && g.t-u.hitT < .12) oval(ctx,x,y,ts*.4,ts*.4,0,'rgba(255,255,255,.45)');
    bar(x,y-ts*(big ? 1.1 : .7),ts*(big ? 2 : .9),u.hp/u.maxHp,'#ff6a4a'); });
  // Aufwertung fertig: Schein über dem Revier
  if (R.neu && g.t-R.neu.t < 2.5){ const l = isR(R.neu.sp) ? rvTiles(c,R.neu.sp) : queenTiles(c), k = (g.t-R.neu.t)/2.5; ctx.fillStyle = `rgba(255,240,170,${.5*(1-k)})`; for (const i of l){ const a = tileC(L,i); ctx.beginPath(); ctx.arc(a.x,a.y,ts*(.4+k*.7),0,6.283); ctx.fill(); } }
  // Namen über den Bereichen
  const fs = Math.max(11,Math.min(17,ts*.36)); nText('Königin',qx,oy+q0.gy*ts-ts*.12,fs,'#ffc4e6');
  const Zl = {}; for (let i=0;i<N.rv.length;i++) if (N.rv[i]){ const z = Zl[N.rv[i]] = Zl[N.rv[i]] || {x:0,y:1e9,n:0,f:0}; z.x += i%NW+.5; z.y = Math.min(z.y,(i/NW)|0); z.n++; if (N.fit[i]) z.f++; }
  for (const k in Zl){ const id = +k, z = Zl[k], sp = id <= 10 && R.deck[id-1], X = ox+z.x/z.n*ts, Y = oy+z.y*ts-ts*.12, fertig2 = sp ? z.f >= NATUR[sp].min : z.f > 0; if (id <= 10 && !sp) continue;
    const t2 = z.f < z.n || !fertig2 ? z.f+' / '+(sp ? Math.max(z.n,NATUR[sp].min) : z.n)+' gebaut' : sp ? rvPop(c,sp)+' / '+rvCap(c,sp)+(stOf(c,sp) > 1 ? ' · Stufe '+stOf(c,sp) : '') : id === LAGER ? Math.floor(rest)+' Futter' : R.brood.filter(b => !b.home).length+' / '+z.f*BAU.brut+' Brut';
    nText(sp ? SPECIES[sp].n : zName(c,id),X,Y-fs*.95,fs,sp ? '#ffb59a' : id === LAGER ? '#a5d8ff' : '#ffc4e6'); nText(t2,X,Y,fs*.82,'#fff'); }
  if (rtool.k === 'queen' && hoverT){ const r = ROOM.queen, p = placeAt(c,'queen',hoverT.x,hoverT.y), ok = revSpotOk(c,p); ctx.fillStyle = ok ? 'rgba(90,200,110,.35)' : 'rgba(230,80,60,.35)'; ctx.strokeStyle = ok ? '#5fd07a' : '#e8553f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(ox+p.gx*ts+1,oy+p.gy*ts+1,r.w*ts-2,r.h*ts-2,6); ctx.fill(); ctx.stroke(); }
  // Zielhilfe des Tutorials
  const T = revTut(c); if (T && T.at){ const i = T.at(c); if (i >= 0){ const a = tileC(L,i), r = ts*(1+.18*Math.sin(tt*4)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x,a.y,r,0,6.283); ctx.stroke(); ctx.strokeStyle = '#efa63c'; ctx.beginPath(); ctx.arc(a.x,a.y,r+3,0,6.283); ctx.stroke(); } }
}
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
    {t:'Ziehe neben der Königin über mindestens 4 Blöcke. Gelbe Blöcke räumen deine Arbeiterinnen weg.', at:besides, done:c => c.nest.mk.filter(v => v === 1).length+c.nest.dug >= 4},
    {t:'Sie tragen die Erde Block für Block nach oben. Warte, bis die Fläche frei ist.', done:c => c.nest.dug >= 4},
    {t:'Gebaut wird nur auf freier Fläche. Tippe auf den Hammer und wähle „Brutstätte“.', knopf:'bau', done:c => (rtool.k === 'bau' && rtool.z === 'brut') || zPlan(c,'brut') >= 4},
    {t:'Ziehe über 4 freie Blöcke. Arbeiterinnen holen Futter und bauen damit.', at:freiAt, done:c => zPlan(c,'brut') >= 4},
    {t:'Jetzt fehlt Futter. Tippe auf den Pfeil nach oben.', knopf:'view', done:c => view === 'surface' || c.st.gathered > 5},
    {t:'Wähle „Spur“ und ziehe eine Linie vom Hügel zum Futter. Sammlerinnen folgen dem Duft.', done:c => c.st.gathered >= 6},
    {t:'Futter geht zur Königin, erst dann legt sie Eier. Tippe sie im Nest an und schalte „Nachlegen“ ein.', at:qTile, done:c => c.rev.auto.lasius || c.st.born > 0 || c.rev.brood.length > 1},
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
    {t:'Tippe das fertige Revier an und schalte „Revier füllen“ ein. Kriegerinnen sammeln nichts, sie beschützen das Volk.', at:c => rvTiles(c,'rufa')[0] ?? -1, done:c => c.rev.auto.rufa || rvPop(c,'rufa')},
    {t:'Im Revier stellst du die Aufgabe ein: „Kämpfen“ schickt sie bei Gefahr los, „Wache“ stellt sie an den Weg zur Königin. Ziel: 9 bis 18 Blöcke Weg.', done:c => pathLen(c) >= 9 && rvPop(c,'rufa') >= 3},
  ],
};
RTUT[3] = [
  {t:'Neu: Aufwerten. Besiegte Feinde lassen Chitin fallen. Tippe ein Revier an und wähle „Aufwerten“, dann verändern sich Raum und Tiere.', done:c => Object.keys(c.rev.lv).length > 0 || Object.keys(c.rev.ups).length > 0 || !c.rev.deck.some(sp => aufGeht(c,sp))},
];
RTUT[6] = [
  {t:'Neu: Dein Volk trägt jetzt fünf Arten. Baue Reviere für zwei kämpfende Arten.', knopf:'bau', done:c => revArten(c.rev.deck).filter(sp => zPlan(c,sp) >= NATUR[sp].min).length >= Math.min(2,revArten(c.rev.deck).length)},
];
RTUT[7] = [
  {t:'Geh nach oben und ziehe eine Spur zu den Blattläusen. Ihr Honigtau wächst immer nach.', done:c => (c.rev.honig || 0) >= 10},
  {t:'Marienkäfer fressen die Herde. Setze die Fahne neben die Läuse, dann warten deine Kriegerinnen dort.', done:c => !!c.rally || !c.rev.deck.some(sp => NATUR[sp].auf.includes('kampf'))},
];
RTUT[8] = [
  {t:'Halte Spuren von den Sandtrichtern fern. Setze die Fahne an einen Trichter, um den Ameisenlöwen anzugreifen.', done:c => !!c.rally || (G.bugKills || 0) > 0},
];
RTUT[13] = [
  {t:'Mittags glüht der Sand. Dann bleiben deine Sammlerinnen im Nest, nur die Silberameise läuft weiter. Bestelle sie bei der Königin.', at:qTile, done:c => !c.rev.deck.includes('cata') || c.rev.auto.cata || rvPop(c,'cata') > 0},
];
RTUT[22] = [
  {t:'Im Winter wächst draußen nichts nach. Baue ein großes Futterlager und bring die Königin auf Tiefe 9 oder tiefer.', done:c => qDeep(c) >= 9 && zTiles(c,LAGER).length > 0},
];
function revTut(c){ const l = G.opts.mode === 'story' && RTUT[G.opts.level]; if (!l) return null; const R = c.rev; R.tut = R.tut || 0; while (R.tut < l.length && l[R.tut].done(c)){ R.tut++; if (R.tut === l.length) toast('Gut gemacht! Ab hier entscheidest du.','good'); } return l[R.tut] || null; }

// ---------- Leiste und Anzeige ----------
function revHud(){
  const on = !!revOn(); $('app').classList.toggle('rev', on); $('app').classList.toggle('duel', duelOn()); $('rtut').hidden = true; $('rinfo').hidden = true; $('ralarm').hidden = true; if (!on) return;
  const c = G.colonies[0], R = c.rev, L = G.cfg.story;
  $('ralarm').hidden = !(R.inv.length && view === 'surface' && !modal); if (R.inv.length) $('ralarm').querySelector('b').textContent = R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest!';
  $('sPop').textContent = c.ants.length+(revCap(c) ? ' / '+revCap(c) : ''); $('sFood').textContent = Math.floor(c.food)+' / '+revStore(c);
  const bv = $('btnView'); bv.querySelector('b').textContent = view === 'under' ? 'Nach oben' : 'Ins Nest'; bv.classList.toggle('ab',view !== 'under'); bv.title = bv.querySelector('b').textContent;
  const T = revTut(c), kn = T && T.knopf; document.querySelectorAll('#bar .ruf').forEach(b => b.classList.remove('ruf')); bv.classList.toggle('ruf',kn === 'view'); if (T && !modal){ $('rtut').hidden = false; if ($('rtutT').textContent !== T.t) $('rtutT').textContent = T.t; }
  const n = pathLen(c), nx = waveAt(L,R.wave), boss = L.boss && !R.boss ? bossT(L)-G.t : null, nw = nx ? nx.t-G.t : 1e9;
  const alarm = R.inv.length ? R.inv.length+(R.inv.length > 1 ? ' Feinde' : ' Feind')+' im Nest' : boss !== null && boss < nw ? bossN(L)+' in '+fmtT(boss) : nx ? 'Angriff in '+fmtT(Math.max(0,nw)) : '';
  const h = `<span title="Weg vom Eingang zur Königin">Weg <b class="${n >= 9 && n <= 18 ? 'g' : 'w'}">${n} · ${pathWord(n)}</b></span>${duelOn() ? duelInfo() : ''}${heatOn() ? '<span class="a">Hitze</span>' : ''}${alarm ? `<span class="${R.inv.length ? 'a' : ''}">${alarm}</span>` : ''}`;
  $('rinfo').hidden = false; if ($('rinfo').innerHTML !== h) $('rinfo').innerHTML = h;
  revBar(c); if (kn && kn !== 'view' && view === 'under'){ const b = $('buildG').querySelector(`[data-rt="${kn}"]`); if (b) b.classList.add('ruf'); } if (modal === 'rsheet' && rsheet) revSheet();
}
const ICO = {   // eigene Symbole, einfarbig
  dig:'<path d="M33 9l6 6-13 13 3 3c-1 7-6 10-14 10H8v-7c0-8 3-13 10-14l3 3z"/><path d="M30 6l12 12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  bau:'<path d="M12 8h17l7 8-6 5-4-4H12z"/><path d="M20 20L10 40" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  fill:'<path d="M5 38c4-12 10-18 19-18s15 6 19 18z"/><path d="M24 4v11m-6-5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  weg:'<path d="M12 12l24 24M36 12L12 36" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
};
const ico = k => `<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${ICO[k]}</svg>`;
const abLager = () => G.opts.mode !== 'story' || G.opts.level >= 1, abChit = () => G.opts.mode !== 'story' || G.opts.level >= 3;
function bauWahl(c){   // was der Hammer bauen kann
  const l = [['brut','Brutstätte']]; if (abLager()) l.push(['lager','Futterlager']); for (const sp of c.rev.deck) if (isR(sp)) l.push([sp,SPECIES[sp].n]); return l; }
function revBar(c){
  const el = $('buildG'), bau = rtool.k === 'bau', b = (k,n) => `<button class="rk${k === 'dig' ? ' gross' : ''}" data-rt="${k}" aria-pressed="${rtool.k === k}" aria-label="${n}" title="${n}">${ico(k)}${rtool.k === k ? `<em>${n}</em>` : ''}</button>`;
  const h = rtool.k === 'queen' ? `<button class="rk gross" data-rt="none" aria-label="Abbrechen">${ico('weg')}<em>Neue Kammer antippen</em></button>` : (rtool.k === 'dig' && abLager() || rtool.k === 'fill' ? b('fill','Zuschütten') : '')+b('bau','Bauen')+b('dig','Graben');
  if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; }
  const w = $('bauwahl'); w.hidden = !(bau && view === 'under' && !modal); if (w.hidden) return;
  if (!rtool.z || !bauWahl(c).some(z => z[0] === rtool.z)) rtool.z = bauWahl(c)[0][0];
  const hw = `<div class="bwl">${bauWahl(c).map(([z,n]) => `<button data-bz="${z}" aria-pressed="${rtool.z === z}">${NATUR[z] ? `<img src="${antPic(z,stOf(c,z))}" alt="">` : `<i class="${z}"></i>`}<b>${n}</b></button>`).join('')}</div><small>${NATUR[rtool.z] ? `${zPlan(c,rtool.z)} von mindestens ${NATUR[rtool.z].min} Blöcken · ${NATUR[rtool.z].je >= 1 ? NATUR[rtool.z].je+(NATUR[rtool.z].je > 1 ? ' Tiere' : ' Tier')+' je Block' : '1 Tier auf 2 Blöcken'}` : rtool.z === 'brut' ? `Je Block ${BAU.brut} Eier und Platz für ${BAU.volk} Arbeiterinnen mehr` : `Je Block ${BAU.lager} Futter mehr Platz`} · ${BAU.futter} Futter je Block. Über freie Fläche ziehen.</small>`;
  if (w.dataset.h !== hw){ w.innerHTML = hw; w.dataset.h = hw; }
}
$('buildG').addEventListener('click', e => { const b = e.target.closest('[data-rt]'); if (!b || !revOn()) return; const k = b.dataset.rt; rtool = {k:rtool.k === k ? 'none' : k, z:rtool.z}; revHud(); });
$('bauwahl').addEventListener('click', e => { const b = e.target.closest('[data-bz]'); if (!b) return; rtool.z = b.dataset.bz; revHud(); });
// ---------- Eingabe im Nest ----------
let rpinch = null;
function revPinch(){   // zwei Finger: zoomen und verschieben; ein begonnener Strich zählt dann nicht
  const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; rdrag = null;
  rpinch = {ts:L.ts, d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)), x:(mx-L.ox)/L.ts, y:(my-L.oy)/L.ts};
}
function nestZoom(p,f){ const L = nestLayout(), x = (p.x-L.ox)/L.ts, y = (p.y-L.oy)/L.ts; ncam.ts = f > 1 ? Math.ceil(L.ts*f) : Math.floor(L.ts*f); ncam.ts = Math.max(nestFit(), Math.min(72, ncam.ts)); ncam.x = x-(p.x-VW/2)/ncam.ts; ncam.y = y-(p.y-VH*.46)/ncam.ts; }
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
  if (rpinch){ if (pts.size < 2) return; const [a,b] = [...pts.values()], L = nestLayout(), mx = (a.x+b.x)/2, my = (a.y+b.y)/2; ncam.ts = Math.max(nestFit(), Math.min(72, rpinch.ts*Math.hypot(a.x-b.x,a.y-b.y)/rpinch.d)); ncam.x = rpinch.x-(mx-VW/2)/ncam.ts; ncam.y = rpinch.y-(my-VH*.46)/ncam.ts; return; }
  if (!rdrag) return; hoverT = nestPick(p.x,p.y); if (Math.hypot(p.x-rdrag.p.x,p.y-rdrag.p.y) > 8) rdrag.moved = true;
  if (rdrag.pan && rdrag.moved){ const q = rdrag.l || rdrag.p; ncam.x -= (p.x-q.x)/ncam.ts; ncam.y -= (p.y-q.y)/ncam.ts; rdrag.l = p; return; }
  if (rdrag.on === null) return; const q = rdrag.l || rdrag.p, L = nestLayout(), n = Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/(L.ts*.4))+1;
  for (let k=1;k<=n;k++){ const t = nestPick(q.x+(p.x-q.x)*k/n, q.y+(p.y-q.y)*k/n); if (t) revPaint(t); } rdrag.l = p;
}
function revUp(){
  if (rpinch){ if (!pts.size) rpinch = null; return; }
  const d = rdrag, c = G.colonies[0]; rdrag = null; if (!d || !d.t) return;
  if (d.moved || d.on !== null) return;
  const {x,y} = d.t, i = nIdx(x,y);
  if (rtool.k === 'queen'){ const e = moveQueen(c,x,y); toast(e || 'Die Königin ist umgezogen.', e ? 'rain' : 'good'); if (!e) rtool = {k:'none'}; revHud(); return; }
  const r = roomAt(c,x,y); if (r === 0) return openRev({k:'queen'});
  const z = c.nest.rv[i]; if (z) return openRev(z <= 10 ? {k:'rv', sp:c.rev.deck[z-1]} : {k:z === LAGER ? 'lager' : 'brut'});
  toast(c.nest.t[i] === 3 ? 'Stein hält jeden auf, auch deine Gräberinnen.' : c.nest.t[i] === 0 ? 'Freie Fläche. Mit dem Hammer kannst du hier bauen.' : rtool.k === 'bau' ? 'Hier ist noch Erde. Grabe zuerst mit der Schaufel frei.' : 'Erde. Mit der Schaufel gräbst du sie weg.');
}
function openRev(s){ rsheet = s; rtool = {k:'none', z:rtool.z}; if (s.k === 'queen') G.colonies[0].rev.sawQ = true; openModal('rsheet'); revSheet(); }
function revCardRow(c,sp){
  if (isW(sp)) return wCardRow(c,sp);
  const R = c.rev, rv = isR(sp), have = rv ? rvTiles(c,sp).length : 0, min = NATUR[sp].min, plan = rv ? zPlan(c,sp) : 0, rdy = rvReady(c,sp), q = R.q.filter(x => x === sp).length+rvBrood(c,sp), full = rvPop(c,sp)+q >= rvCap(c,sp), st = stOf(c,sp);
  return `<div class="up rcard" style="border-color:${RAR[NATUR[sp].r].c}"><div class="rtop"><img src="${antPic(sp,st)}" alt=""><div><h3>${SPECIES[sp].n}</h3>${rarTag(sp)}<p>${taskTxt(sp)} · Stufe ${st}</p></div></div>
    <p class="rst">${!rv ? `${rvPop(c,sp)} im Volk${q ? ' · '+q+' in der Brut' : ''}${full ? ' · mehr Brutstätte schafft mehr Platz' : ''}` : rdy ? `${rvPop(c,sp)} von ${rvCap(c,sp)} Tieren${q ? ' · '+q+' in der Brut' : ''}` : plan ? `Revier: ${have} von ${Math.max(min,plan)} Blöcken gebaut` : `Braucht ein Revier mit mindestens ${min} Blöcken`}</p>
    ${rdy ? `<div class="rbtn"><button data-ra="one" data-sp="${sp}" ${full ? 'disabled' : ''}>1 Ei · ${broodCost(sp)} Futter</button><button data-ra="auto" data-sp="${sp}" class="${R.auto[sp] ? 'on' : ''}">${rv ? 'Revier füllen' : 'Nachlegen'}: ${R.auto[sp] ? 'an' : 'aus'}</button></div>` : ''}
    ${aufBtn(c,sp)}
    <div class="rbtn">${rv ? `<button class="lite" data-ra="draw" data-sp="${sp}">${plan ? 'Revier vergrößern' : 'Revier bauen'}</button>` : ''}${rsheet.k === 'queen' ? `<button class="lite" data-ra="open" data-sp="${sp}">Aufgabe</button>` : ''}</div></div>`;
}
function aufBtn(c,sp){   // Chitin wertet Raum und Tiere zusammen auf, die Kartenstufe begrenzt
  if (!abChit() || !rvReady(c,sp) || stOf(c,sp) >= 5) return ''; const u = c.rev.ups[sp], n = aufCost(c,sp);
  if (u) return `<p class="rst">Aufwertung: ${Math.floor(u.da)} von ${u.n} Chitin angekommen</p>`; if (!aufGeht(c,sp)) return `<p class="rst dim">Stufe ${stOf(c,sp)+1} braucht eine höhere Kartenstufe (Karte: ${cardLv(sp)})</p>`;
  return `<div class="rbtn"><button class="chit" data-ra="auf" data-sp="${sp}" ${c.mat.chit < n ? 'disabled' : ''}>Aufwerten auf Stufe ${stOf(c,sp)+1} · ${Math.floor(c.mat.chit)} / ${n} Chitin</button></div>`;
}
function revSheet(){
  const c = G.colonies[0], R = c.rev, s = rsheet; let t, sub, h;
  if (s.k === 'queen'){ const n = pathLen(c); t = G.opts.level < 3 ? 'Deine Königin' : QUEENS[c.qKey].n; sub = `Leben ${Math.ceil(c.hp)} / ${c.maxHp} · Futter bei ihr ${Math.floor(R.qf)} · Weg zu ihr: ${n} Blöcke (${pathWord(n)})${R.qf < 5 ? ' · Sie hungert und legt keine Eier' : ''}`;
    h = (G.opts.level < 3 ? '' : `<p class="qfx" style="border-color:${QUEENS[c.qKey].c}">${RQ[c.qKey].kann}</p>`)+R.deck.map(sp => revCardRow(c,sp)).join('')+`<div class="up"><h3>Brutstätte</h3><p>${R.brood.length} von ${brutCap(c)} Brutplätzen belegt. Bei der Königin liegen ${BAU.brut0}, jeder gebaute Block bringt ${BAU.brut} dazu.</p><button data-ra="zone" data-k="brut">Brutstätte ${zTiles(c,BRUT).length ? 'erweitern' : 'bauen'}</button></div>`+(G.opts.level >= 1 ? `<div class="up"><h3>Umziehen</h3><p>Die Königin zieht in eine freie Fläche von 2 × 2 Blöcken. Ein Weg von 9 bis 18 Blöcken schützt sie, ohne das Volk hungern zu lassen. Ab Tiefe 9 ist es gleichmäßig warm: Dort kostet die Brut am wenigsten (jetzt Tiefe ${qDeep(c)}${broodCost('lasius') > NATUR.lasius.cost ? ', +'+Math.round((depthF(c)-1)*100)+' % Brutkosten' : ''}).</p><button data-ra="move" ${R.inv.length ? 'disabled' : ''}>Neue Kammer wählen</button></div>` : '');
  } else if (s.k === 'lager'){ const n = zTiles(c,LAGER).length; t = 'Futterlager'; sub = `${Math.floor(Math.max(0,c.food-R.qf))} Futter liegt hier, ${Math.floor(R.qf)} bei der Königin.`;
    h = `<div class="up"><h3>Platz</h3><p>${n} Blöcke, das Volk kann ${revStore(c)} Futter aufbewahren. Arbeiterinnen tragen von hier Futter zur Königin und zu den Baustellen.</p><button data-ra="zone" data-k="lager">Erweitern</button></div>${abChit() ? `<div class="up"><h3>Chitin</h3><p>${Math.floor(c.mat.chit)} Stück. Damit wertest du Reviere und Tiere auf.</p></div>` : ''}<div class="up"><h3>Auflösen</h3><p>Die Fläche wird wieder frei, das Futter geht zur Königin.</p><button class="lite" data-ra="auflos" data-k="lager">Lager auflösen</button></div>`;
  } else if (s.k === 'brut'){ const n = zTiles(c,BRUT).length, B = R.brood.filter(b => !b.home), z = (a,b) => B.filter(q => q.t >= a && q.t < b).length; t = 'Brutstätte'; sub = `${B.length} von ${n*BAU.brut} Plätzen belegt. Hier wächst die Brut schneller als bei der Königin.`;
    h = `<div class="up"><h3>Brut</h3><p>${z(0,.3)} Eier · ${z(.3,.7)} Larven · ${z(.7,9)} Puppen${B.some(b => b.hungry) ? ' · Larven hungern, es fehlt Futter' : ''}</p></div><div class="up"><h3>Volk</h3><p>Platz für ${wCap(c)} Arbeiterinnen und Sammlerinnen, ${Math.ceil(wVoll(c))} belegt. Jeder Block schafft ${BAU.volk} Plätze mehr.</p><button data-ra="zone" data-k="brut">Erweitern</button></div><div class="up"><h3>Auflösen</h3><p>Geht nur, wenn keine Brut darin liegt.</p><button class="lite" data-ra="auflos" data-k="brut" ${B.length ? 'disabled' : ''}>Brutstätte auflösen</button></div>`;
  } else { const sp = s.sp, N = NATUR[sp], cur = R.task[sp]; t = (isW(sp) ? 'Verteidigerin: ' : isR(sp) ? 'Revier: ' : '')+SPECIES[sp].n; sub = N.kann;
    const opts = N.auf.length > 1 ? [...N.auf,'beide'] : N.auf;
    h = revCardRow(c,sp)+`<div class="up"><h3>Aufgabe</h3>${opts.map(k => `<button class="task ${cur === k ? 'on' : ''}" data-ra="task" data-sp="${sp}" data-k="${k}"><b>${k === 'beide' ? 'Beides' : TASKS[k].n}</b><span>${k === 'beide' ? 'Die Hälfte macht dies, die andere Hälfte das.' : TASKS[k].d}</span></button>`).join('')}</div>
      ${isR(sp) && zPlan(c,sp) ? `<div class="up"><h3>Auflösen</h3><p>Geht nur, wenn keine Tiere mehr darin leben.</p><button class="lite" data-ra="auflos" data-k="${sp}" ${rvPop(c,sp)+rvBrood(c,sp) ? 'disabled' : ''}>Revier auflösen</button></div>` : ''}<div class="up nat"><h3>In der Natur</h3><i>${SPECIES[sp].latin}</i><p>${N.natur}</p></div>`; }
  $('rTitle').textContent = t; $('rSub').textContent = sub; if ($('rBody').innerHTML !== h && $('rBody').dataset.h !== h){ $('rBody').innerHTML = h; $('rBody').dataset.h = h; }
}
$('rBody').addEventListener('click', e => { const b = e.target.closest('[data-ra]'); if (!b || b.disabled) return; const c = G.colonies[0], R = c.rev, sp = b.dataset.sp, a = b.dataset.ra;
  if (a === 'one') R.q.push(sp); else if (a === 'auto'){ R.auto[sp] = !R.auto[sp]; if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); } else if (a === 'task') setTask(c,sp,b.dataset.k);
  else if (a === 'open') rsheet = {k:'rv',sp}; else if (a === 'draw' || a === 'zone'){ rtool = {k:'bau', z:sp || b.dataset.k}; closeModal(); setView('under'); revHud(); if (freiAt(c) < 0) toast('Grabe zuerst mit der Schaufel freie Fläche.'); return; } else if (a === 'move'){ rtool = {k:'queen'}; closeModal(); revHud(); return; }
  else if (a === 'auf') aufwerten(c,sp); else if (a === 'auflos'){ const id = zoneId(c,b.dataset.k), N = c.nest; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id){ N.rv[i] = N.fit[i] = 0; delete N.pr[i]; } R.mv++; if (!NATUR[b.dataset.k]) R.qf = b.dataset.k === 'lager' ? c.food : R.qf; closeModal(); revHud(); return; }
  revSheet(); });

function beginStory(i){ const d = STORY[i].deck || cards.deck.slice(); rtool = {k:'none'}; begin({mode:'story', level:i, species:'lasius', queen:STORY[i].deck ? 'fertile' : cards.queen, deck:d}); G.tut = null; ncam.ts = Math.max(nestFit(), VH < 420 ? 40 : 44); ncam.x = NW/2; ncam.y = VH < 420 ? 2.1 : 4.6; hoverT = null; revHud(); }
function revEnd(won){
  const i = G.opts.level, L = STORY[i], first = won && i >= cards.won, got = [], K = KAP[kapOf(i)], nq = first ? Object.keys(RQ).filter(k => RQ[k].ab === i+1) : [], lv0 = {}; for (const k in cards.c) lv0[k] = cardLv(k);
  let nk = 0; if (won){ dayRoll(); misAdd('win',1); saveNek(); }
  if (first){ nk = L.rang > cards.rang ? RANG_N : 0; if (nk) nektar(nk, 'Rang '+L.rang+' erreicht'); cards.won = i+1; try { navigator.storage.persist().catch(() => {}); } catch(e){} if (L.rang) cards.rang = Math.max(cards.rang,L.rang); if (L.gibt) got.push(giveCard(L.gibt)); if (L.wabe) for (let k=0;k<3;k++) got.push(giveCard(rollCard())); if (cards.deck.length < rvn()) for (const g of got) if (cards.deck.length < rvn() && !cards.deck.includes(g.k)) cards.deck.push(g.k); saveCards(); }
  const last = i >= STORY.length-1, c = G.colonies[0]; if (won && last) achGive('herrscher');
  $('endTitle').textContent = won ? (i === K.bis ? 'Kapitel '+(kapOf(i)+1)+' geschafft: '+K.n : 'Level geschafft') : 'Deine Königin ist gefallen';
  $('endSub').textContent = won ? (first ? (L.rang ? 'Rang '+L.rang+(LVR.includes(L.rang) ? ': Kartenstufe '+(LVR.indexOf(L.rang)+1)+' ist jetzt möglich' : '')+'. ' : '')+(PLATZ.includes(i+1) ? 'Neuer Platz im Deck, jetzt '+rvn()+'. ' : '')+(nk ? '+'+nk+' Nektar. ' : '')+'Neue Karten für deine Sammlung:' : 'Dieses Level hattest du schon geschafft.') : pathLen(c) < 9 ? 'Der Weg zu ihr war nur '+pathLen(c)+' Blöcke lang. Grabe sie tiefer ein und stelle Kriegerinnen an den Weg.' : 'Mehr Kriegerinnen oder Wachen am Weg zur Königin halten Feinde länger auf.';
  $('endStars').innerHTML = got.map((g,k) => `<span class="won r${NATUR[g.k].r}" style="--rc:${RAR[NATUR[g.k].r].c};animation-delay:${.25+k*.45}s"><img src="${antPic(g.k)}" alt=""><b>${spName(g.k)}</b><small>${RAR[NATUR[g.k].r].s} ${g.neu ? 'Neu!' : cardLv(g.k) > (lv0[g.k] || 1) ? 'Stufe '+cardLv(g.k)+' erreicht!' : lvInfo(g.k).max ? 'höchste Stufe' : 'noch '+lvInfo(g.k).noch+' bis Stufe '+(cardLv(g.k)+1)}</small></span>`).join('')+nq.map(k => `<span class="won qw" style="--rc:${QUEENS[k].c};--qc:${QUEENS[k].c};animation-delay:${.25+got.length*.45}s"><i></i><b>${QUEENS[k].n}</b><small>Neue Königin</small></span>`).join('');
  $('endStats').innerHTML = [['Spielzeit',fmtT(G.t)],['Futter gesammelt',Math.floor(c.st.gathered)],['Ameisen geschlüpft',c.st.born],['Gegner besiegt',c.st.kills],['Eigene Verluste',c.st.lost],['Blöcke gegraben',c.nest.dug]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  if (won && !last){ $('btnAgain').textContent = STORY[i+1].deck ? 'Nächstes Level' : 'Deck wählen'; endAction = () => { settings.story = i+1; saveSettings(); if (STORY[i+1].deck) beginStory(i+1); else { $('end').hidden = true; showMenu('prep'); } }; }
  else { $('btnAgain').textContent = 'Nochmal'; endAction = () => beginStory(i); }
  setTimeout(() => { $('end').hidden = false; }, 900);
}

$('ralarm').addEventListener('click', () => { setView('under'); revHud(); });
