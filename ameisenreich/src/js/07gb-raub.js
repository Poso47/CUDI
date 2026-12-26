// ---------- Splitterraub: zweite Art des Duells ----------
// Jeder startet mit drei Splittern des Bernsteinherzens in einer eigenen Splitterkammer. Räuberinnen tragen sie heim.
// Ein Splitter wirkt nur, solange er auf einem Sockel liegt. Es gewinnt, wer alle sechs hat, sonst wer am Ende die meisten hat.
// Leitung wie im Duell: Was in meinem Nest und auf meiner Wiese passiert, rechnet mein Gerät. Verlässt eine Räuberin mein Gebiet,
// steht sie in DU.me.heim, und die andere Seite nimmt sie auf (jede Nummer nur einmal). So gibt es jeden Splitter immer genau einmal.
const RAUB = {dauer:390, nach:40, marsch:20, flug:12, dmg:1.25, seide:.72, ab:14};   // dauer in Spielzeit = 10 Minuten; Kräfte: Biss, kürzerer Marsch, Tempo der Feinde im eigenen Nest
const SPL = [['Riesenkraft','Deine Kriegerinnen beißen 25 % stärker'],['Flügel','Deine Räuberinnen sind 8 Sekunden früher da'],['Seide','Fäden bremsen Feinde in deinem Nest']];
const raubFrei = () => cards.won >= RAUB.ab, raubAn = () => duelOn() && DU.mo === 1, splB = (i,z = '') => `<img class="spl ${z}" src="${ASSETS['splitter'+i]}" alt="${SPL[i][0]}">`;
const splHab = () => (G.spl || []).filter(s => s.w === 'sockel').map(s => s.id), splKraft = k => raubAn() && G.spl.some(s => s.w === 'sockel' && s.id%3 === k);
const sockel = k => G.splK[k];
function raubStart(c){   // Kammer unter der Königin, ein Gang führt hinunter
  const g = G, N = c.nest, q = c.chambers[0], x = Math.min(NW-6,q.gx+4), y = Math.min(NH-4,q.gy+4), frei0 = (x,y) => { const i = nIdx(x,y); N.t[i] = 0; N.mk[i] = 0; };
  for (let j=q.gy+2;j<=y+1;j++) frei0(q.gx+1,j); for (let i=q.gx+1;i<x;i++) frei0(i,y+1); for (let j=0;j<2;j++) for (let i=0;i<3;i++) frei0(x+i,y+j);
  N.ver++; c.rev.mv++; g.splK = [0,1,2].map(i => nIdx(x+i,y+1)); g.splF = g.splK.concat([0,1,2].map(i => nIdx(x+i,y))); const h = DU.me.host ? 0 : 3; g.spl = [0,1,2].map(i => ({id:h+i, w:'sockel'})); g.splAn = []; g.heimN = 0; g.heimS = new Set();
}
const raubHinten = () => raubAn() && !!DU.peer && splHab().length < DU.peer.spl.length;   // Aufholen: Wer weniger Splitter hat, dessen Räuberinnen kennen den Weg schon und sind früher da
const splBau = i => !!(G && G.splF && G.splF.includes(i));   // hier wird nicht gebaut und nicht zugeschüttet
const lebt = (c,s) => s.a ? !s.a.dead && c.ants.includes(s.a) : s.u && s.u.hp > 0 && !s.u.gone && !s.u.done && (c.rev.inv.includes(s.u) || (c.rev.tr || []).includes(s.u));
const splOrt = o => o.inn ? {i:o.inn.i} : {x:o.x, y:o.y};
function splFrei(s){ if (s.a && s.a.spl === s) s.a.spl = null; if (s.u) s.u.spl = null; s.a = s.u = null; }
function splNimm(s,wer,o){ splFrei(s); s.w = 'getragen'; s[wer] = o; o.spl = s; s.o = splOrt(o); }
const zugVoll = u => !!u.at.beute || G.spl.some(s => s.u && s.u !== u && s.u.at === u.at);   // je Raubzug ein Splitter, die anderen geben Geleit
// Räuberin im Nest: zum nächsten Splitter, dann hinaus. Ohne freien Splitter kehrt sie um
function raubZiel(c,u){
  if (u.spl || zugVoll(u)) return flow(c,'ent',[ENT0()]); const l = G.spl.filter(s => s.w === 'sockel' || s.w === 'boden' && s.o.i !== undefined).map(s => s.w === 'sockel' ? sockel(s.id%3) : s.o.i);
  if (!l.length) return flow(c,'ent',[ENT0()]); return flow(c,'spl',l,l.join());
}
function raubDa(c,u){   // Räuberin ist an ihrem Ziel
  const i = u.inn.i; if (!u.spl && !zugVoll(u)){ const s = G.spl.find(s => s.w === 'sockel' ? sockel(s.id%3) === i : s.w === 'boden' && s.o.i === i);
    if (s){ const weg = s.w === 'sockel'; splNimm(s,'u',u); u.cd = 1; if (weg){ toast(SPL[s.id%3][0]+' gestohlen! Halte die Räuberin auf.','danger'); alarm('queen'); duelPush(); } return; } }
  if (i !== ENT0()) return; const R = c.rev; R.inv = R.inv.filter(o => o !== u); const s = u.spl, w = rnd()*6.283; delete u.inn; Object.assign(u, {tr:1, zur:1, x:c.x+Math.cos(w)*12, y:c.y+Math.sin(w)*12, a:w, r:6}); (R.tr = R.tr || []).push(u); if (s) s.o = splOrt(u);
}
function raubZurueck(c,u,dt){   // draußen auf dem Heimweg
  const w = Math.atan2(u.y-c.y,u.x-c.x); steerTo(u,u.x+Math.cos(w)*60,u.y+Math.sin(w)*60,.3); wander(u,.1); const x = u.x, y = u.y, sp = INV_X[u.k].spd*REV.pace*1.2*dt; u.ph += sp*.6; move(u,sp); u.zeit = (u.zeit || 0)+dt; if (u.x === x && u.y === y) u.a += .8;
  if (Math.hypot(c.x-u.x,c.y-u.y) > WA.trupp || u.zeit > 25){ const s = u.spl, w = u.at; u.gone = true; if (s){ u.at.beute = 1; splFrei(s); G.spl = G.spl.filter(o => o !== s); }
    const m = DU.me; m.heim = [...m.heim, {id:++G.heimN, r:m.r, sp:u.k.slice(2), h:Math.max(.1,Math.round(u.hp/u.maxHp*100)/100), s:s ? s.id : -1}].slice(-30); if (s){ toast(SPL[s.id%3][0]+' ist auf dem Weg ins andere Nest.','danger'); duelPush(); } }
}
// Eigene Ameise bringt einen Splitter auf seinen Sockel. true = der Schritt ist vergeben
function splSchritt(a,spd,k,dt){
  const s = a.spl || a.splZ, c = a.c; if (!s) return false; if (!a.spl && (s.w !== 'boden' || !raubAn())){ a.splZ = null; return false; }
  if (a.inn){
    if (a.spl){ const j = sockel(s.id%3), d = go(a,flow(c,'spk'+j,[j]),k); if (d){ splFrei(s); s.w = 'sockel'; a.splZ = null; toast(SPL[s.id%3][0]+' liegt in deiner Splitterkammer!','good'); sfx('thud',.7); duelPush(); } return true; }
    if (s.o.i === undefined){ if (go(a,flow(c,'ent',[ENT0()]),k)) leave(a); return true; }
    if (go(a,flow(c,'spb'+s.o.i,[s.o.i]),k)){ splNimm(s,'a',a); a.splZ = null; } return true; }
  if (a.spl || s.o.i !== undefined){ steerTo(a,c.x,c.y,.5); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) enter(a); else move(a,spd*dt); return true; }
  steerTo(a,s.o.x,s.o.y,.5); if (Math.hypot(s.o.x-a.x,s.o.y-a.y) < 11){ splNimm(s,'a',a); a.splZ = null; } else frei2(a,spd*dt); return true;
}
function raubStep(c,dt){
  const g = G, m = DU.me, p = DU.peer, R = c.rev;
  for (const h of p.heim) if (h.r === m.r && !g.heimS.has(h.id)){ g.heimS.add(h.id); g.splAn.push({...h, at:g.t+marsch(splKraft(1))}); if (h.s >= 0) toast(SPL[h.s%3][0]+' ist erbeutet! Ankunft in '+sek(marsch(splKraft(1)))+' Sekunden.','good'); }
  for (const h of g.splAn) if (!h.da && g.t >= h.at){ h.da = 1; const sp = R.deck.includes(h.sp) ? h.sp : R.deck.find(duelCan) || R.deck[0], a = revAnt(c,sp,ENT0()); a.hp = a.maxHp*h.h; if (h.s >= 0 && !g.spl.some(s => s.id === h.s)){ const s = {id:h.s}; g.spl.push(s); splNimm(s,'a',a); } }
  for (const s of g.spl) if (s.w === 'getragen'){ const o = s.a || s.u; if (lebt(c,s)) s.o = splOrt(o); else { splFrei(s); s.w = 'boden'; if (s.o.i !== undefined && c.nest.t[s.o.i] !== 0) s.o.i = ENT0(); toast(SPL[s.id%3][0]+' liegt am Boden!','rain'); } }
  if (g.steps%12 === 0) for (const s of g.spl) if (s.w === 'boden' && !c.ants.some(a => !a.dead && a.splZ === s)){   // die Nächste, die gerade kann, hebt ihn auf
    const da = s.o.i !== undefined ? flow(c,'spb'+s.o.i,[s.o.i]) : null; if (da && R.inv.some(u => da[u.inn.i] >= 0 && da[u.inn.i] < 2)) continue; let b = null, bd = 1e9;
    for (const a of c.ants) if (!a.dead && !a.spl && !a.splZ && !a.trg && !(a.tun > 0) && !a.gast && (!R.inv.length || a.task === 'kampf' || a.task === 'wache' || isW(a.sp))){ if (da ? !a.inn : a.inn && isZ(a.sp)) continue; const d = da ? da[a.inn.i] : a.inn ? 300+flow(c,'ent',[ENT0()])[a.inn.i]*20 : Math.hypot(a.x-s.o.x,a.y-s.o.y); if (d >= 0 && d < bd){ bd = d; b = a; } }
    if (b){ dropBrood(c,b); b.splZ = s; } }
  for (const s of g.spl) if (s.w === 'boden' && s.o.x !== undefined){ const u = (R.tr || []).find(u => u.hp > 0 && !u.gone && !u.spl && !zugVoll(u) && Math.hypot(u.x-s.o.x,u.y-s.o.y) < 14); if (u){ splNimm(s,'u',u); u.zur = 1; } }
  const h = splHab(); m.spl = h; if (h.length === 6){ m.fin = {r:m.r, n:6}; return duelEnd('win'); }
  const offen = h.length+p.spl.length < 6 && g.t < RAUB.dauer+RAUB.nach && !DU.lost; if (g.t >= RAUB.dauer && !m.fin && offen && !g.nach){ g.nach = 1; toast('Letzter Raub! Ein Splitter ist noch unterwegs. Gezählt wird, sobald er liegt.','danger'); alarm('now'); }
  if (g.t >= RAUB.dauer && !m.fin && !offen){ m.fin = {r:m.r, n:h.length}; toast('Zeit abgelaufen! Es wird gezählt.','rain'); duelPush(); }
}
const marsch = f => DU.mo && f ? RAUB.flug : DUEL_MARSCH;
// ---------- Computer als Gegner: gleiche Rechnung wie im normalen Duell, dazu Beute und Heimweg ----------
function pcRaub(me,s,z,t){   // z = Gedächtnis: spl, an (unterwegs zu ihm), seh (schon gebucht), nr
  for (const h of s.heim || []) if (h.r === s.r && !z.seh.has(h.id)){ z.seh.add(h.id); if (h.s >= 0) z.an.push({s:h.s, at:t+DUEL_MARSCH}); z.zurueck++; }
  for (const h of z.an) if (!h.da && t >= h.at){ h.da = 1; if (!z.spl.includes(h.s)) z.spl.push(h.s); } me.spl = z.spl.slice(); if ((t >= RAUB.dauer && (z.spl.length+(s.spl || []).length >= 6 || t >= RAUB.dauer+RAUB.nach) || z.spl.length === 6) && !me.fin) me.fin = {r:me.r, n:z.spl.length};
}
function pcBeute(me,z,o,A,D){   // unser Raubzug o trifft auf seine Verteidigung
  const l = o.l.flatMap(([sp,n]) => Array(n).fill(sp)), rest = Math.floor(l.length*Math.max(0,Math.min(1,A > D ? 1-.55*D/A : .5*(A/(D || 1)-.55))));
  for (let k=0;k<rest;k++) me.heim = [...me.heim,{id:++z.nr, r:me.r, sp:l[k], h:.6, s:k === 0 && z.spl.length ? z.spl.shift() : -1}].slice(-30);
}
// ---------- Anzeige ----------
const splZahl = l => [0,1,2].map(k => l.filter(i => i%3 === k).length);
function raubHud(){
  const el = $('raubH'), an = raubAn() && !!G.spl; el.hidden = !an; $('app').classList.toggle('raub',an); mitteHud(); if (mitteAn()) return; txt($('btnDuel').querySelector('b'),an ? 'Rauben' : 'Angreifen'); if (!an) return; const z = l => splZahl(l).map((n,i) => n ? `<i>${splB(i)}${n > 1 ? '<u>2</u>' : ''}</i>` : '<i class="leer"></i>').join(''), r = Math.max(0,RAUB.dauer-G.t);
  const h = `<span class="rk"><b>Du</b>${z(splHab())}</span><span class="ru ${r < 40 ? 'eng' : ''}">${fmtT(r)}</span><span class="rk">${z(DU.peer ? DU.peer.spl : [])}<b>${esc(DU.peer ? DU.peer.name : 'Gegner')}</b></span>`; if (el.innerHTML !== h && el.dataset.h !== h){ el.dataset.h = h; el.innerHTML = h; }
}
const raubInfo = () => { const u = G.spl.find(s => s.u), an = G.splAn.filter(h => !h.da && h.s >= 0), w = DU.inc.find(w => !w.in); return (u ? '<span class="a">Räuberin mit Splitter! Halte sie auf.</span>' : '')+an.map(h => `<span class="g">${SPL[h.s%3][0]} unterwegs: ${Math.max(0,Math.ceil((h.at-G.t)/TEMPO))} s</span>`).join('')+(DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : '')+(w ? `<span class="a">Räuber in ${Math.max(0,Math.ceil((w.at-G.t)/TEMPO))} s</span>` : ''); };
const SBILD = k => IMG['splitter'+k];
function splMal(k,x,y,s,schein){ const b = SBILD(k); if (schein){ const g = ctx.createRadialGradient(x,y,0,x,y,s); g.addColorStop(0,'rgba(255,190,60,.55)'); g.addColorStop(1,'rgba(255,170,40,0)'); ctx.fillStyle = g; ctx.fillRect(x-s,y-s,s*2,s*2); } if (b) ctx.drawImage(b,x-s/2,y-s/2,s,s); }
const splRing = (x,y,r) => { ctx.save(); ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = Math.max(2,r*.08); ctx.setLineDash([r*.22,r*.17]); ctx.lineDashOffset = -performance.now()/60; ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.stroke(); ctx.restore(); };
function raubKammer(c,L){   // unter den Ameisen: Schein und Sockel
  if (!raubAn() || !G.splK) return; const ts = L.ts, m = tileC(L,sockel(1)), g = ctx.createRadialGradient(m.x,m.y-ts*.3,0,m.x,m.y-ts*.3,ts*1.9); g.addColorStop(0,'rgba(255,190,60,.5)'); g.addColorStop(1,'rgba(255,170,40,0)'); ctx.save(); ctx.beginPath(); for (const i of G.splF){ const a = tileC(L,i); ctx.rect(a.x-ts*.5,a.y-ts*.5,ts+1,ts+1); } ctx.clip(); ctx.fillStyle = g; ctx.fillRect(m.x-ts*2,m.y-ts*2,ts*4,ts*4); ctx.restore();
  for (let k=0;k<3;k++){ const a = tileC(L,sockel(k)), y = a.y+ts*.3, l = G.spl.filter(s => s.w === 'sockel' && s.id%3 === k); ctx.lineWidth = Math.max(1.5,ts*.045); ctx.strokeStyle = '#1c0d05'; ctx.fillStyle = '#6d3319'; ctx.beginPath(); rrect(a.x-ts*.36,y,ts*.72,ts*.2,ts*.06); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b5623a'; ctx.beginPath(); rrect(a.x-ts*.33,y+ts*.02,ts*.66,ts*.08,ts*.04); ctx.fill(); if (!l.length){ ctx.fillStyle = '#2a1006'; ctx.beginPath(); rrect(a.x-ts*.2,y+ts*.03,ts*.4,ts*.06,ts*.03); ctx.fill(); }
    l.forEach((s,j) => splMal(k,a.x+(l.length > 1 ? (j-.5)*ts*.34 : 0),y-ts*(.27+.02*Math.sin(performance.now()/500+k)),ts*.66,0)); }
}
function rrect(x,y,w,h,r){ ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function raubOben(c,L,pos){   // über den Ameisen: getragene und liegende Splitter
  if (!raubAn() || !G.spl) return; const ts = L.ts; for (const s of G.spl){ const k = s.id%3; if (s.w === 'boden' && s.o.i !== undefined){ const a = tileC(L,s.o.i); splMal(k,a.x,a.y+ts*.15,ts*.55,1); } else if (s.w === 'getragen'){ const o = s.a || s.u; if (!o || !o.inn) continue; const p = pos(o); splMal(k,p.x,p.y-ts*.32,ts*.5,0); if (s.u) splRing(p.x,p.y,ts*.72); } }
}
function raubWiese(){ if (!raubAn() || !G.spl) return; for (const s of G.spl) if (s.w !== 'sockel' && s.o && s.o.x !== undefined){ const o = s.a || s.u || s.o; splMal(s.id%3,o.x,o.y-(s.w === 'boden' ? 0 : 13),s.w === 'boden' ? 26 : 22,s.w === 'boden'); if (s.u) splRing(o.x,o.y,20); } }
PRUEF_FRUEH.push(['Duell','Splitterraub: Bilder und Kräfte', () => { for (let i=0;i<3;i++) if (!ASSETS['splitter'+i]) throw Error('Splitter '+i+' fehlt'); if (marsch(0) !== DUEL_MARSCH) throw Error('Marsch'); }]);
