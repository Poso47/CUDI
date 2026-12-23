// ---------- Der Bau als Ameisenfarm-Kasten: Erde wegräumen, Kammern platzieren, Material ----------
// Blöcke: 0 frei (abgebaut), 1 Erde, 2 Lehm (hart), 3 Stein (nicht abbaubar), 4 Wurzel (zäh), 5 Dreck (locker)
// Fundstücke: 0 nichts, 1 Chitinstück, 2 Samenvorrat
const NW = 26, NH = 24;
const TILE_WORK = [0, 2, 6, 0, 4, 1.2], TILE_SOIL = [0, 1, 2, 0, 1, 1];
const ROOM = {queen:{w:2,h:2}, brood:{w:2,h:2,soil:8}, store:{w:2,h:2,soil:6}, fungus:{w:3,h:2,soil:12}, guard:{w:2,h:2,soil:10}, honey:{w:2,h:2,soil:10}};
const FIND = {1:{n:'Chitinstück', chit:4}, 2:{n:'Samenvorrat', food:20}};
const nIdx = (x,y) => y*NW+x;
const inNest = (x,y) => x >= 0 && y >= 0 && x < NW && y < NH;
const upChit = l => 3*(l+1), chUpChit = ch => 3*chLvl(ch);   // Chitin für Forschung und Kammer-Ausbau

function initNest(c, seed){
  const R = mulberry32(seed || 4242), t = new Uint8Array(NW*NH).fill(1), it = new Uint8Array(NW*NH), cx = NW>>1;
  for (let y=0;y<NH;y++) for (let x=0;x<NW;x++){ const d = y/NH; if (d > .35 && R() < .12+d*.45) t[nIdx(x,y)] = 2; else if (d < .45 && R() < .38-d*.6) t[nIdx(x,y)] = 5; }
  for (let k=0;k<8;k++){   // Steine
    const sx = (R()*NW)|0, sy = 3+((R()*(NH-3))|0), r = k < 3 ? .6 : 1.5+R()*1.2;
    if (Math.abs(sx-cx) < 4 && sy < 8) continue;
    for (let y=sy-2;y<=sy+2;y++) for (let x=sx-2;x<=sx+2;x++) if (inNest(x,y) && Math.hypot(x-sx,(y-sy)*1.3) <= r) t[nIdx(x,y)] = 3;
  }
  for (let k=0;k<6;k++){   // Wurzeln von oben
    let x = (R()*NW)|0; if (Math.abs(x-cx) < 3) continue;
    for (let y=0, n=3+((R()*5)|0); y<n; y++){ if (inNest(x,y) && t[nIdx(x,y)] !== 3) t[nIdx(x,y)] = 4; if (R() < .3) x += R() < .5 ? -1 : 1; }
  }
  for (let k=0;k<26;k++){   // Fundstücke im Boden
    const x = (R()*NW)|0, y = 2+((R()*(NH-2))|0), i = nIdx(x,y);
    if (t[i] === 1 || t[i] === 2) it[i] = k < 14 ? 1 : 2;
  }
  // Einstieg: schmaler Schacht zur winzigen Brutkammer der Königin (2 × 2)
  for (let y=0;y<3;y++){ t[nIdx(cx,y)] = 0; it[nIdx(cx,y)] = 0; }
  for (let y=3;y<5;y++) for (let x=cx-1;x<cx+1;x++){ t[nIdx(x,y)] = 0; it[nIdx(x,y)] = 0; }
  for (let y=0;y<6;y++) for (let x=cx-2;x<cx+2;x++) if (t[nIdx(x,y)] === 3) t[nIdx(x,y)] = 1;
  // Kein Einmauern: alles Grabbare muss vom Schacht aus erreichbar sein, sonst wird der sperrende Stein zu Lehm
  for (;;){
    const seen = new Uint8Array(NW*NH), q = [nIdx(cx,0)]; seen[q[0]] = 1;
    for (let h=0;h<q.length;h++){ const x = q[h]%NW, y = (q[h]/NW)|0; for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) if (inNest(x+dx,y+dy)){ const j = nIdx(x+dx,y+dy); if (!seen[j] && t[j] !== 3){ seen[j] = 1; q.push(j); } } }
    if (!t.some((v,i) => v !== 3 && !seen[i])) break;
    const w = t.findIndex((v,i) => v === 3 && [[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy]) => { const x = i%NW+dx, y = ((i/NW)|0)+dy; return inNest(x,y) && seen[nIdx(x,y)]; }));
    if (w < 0) break; t[w] = 2;
  }
  c.nest = {t, it, mk:new Uint8Array(NW*NH), cur:-1, cp:0, ver:1, dug:0};
  c.mat = c.mat || {soil:6, chit:3};
  return {gx:cx-1, gy:3};
}
const tileFree = (c,x,y) => inNest(x,y) && c.nest.t[nIdx(x,y)] === 0;
const roomAt = (c,x,y) => c.chambers.findIndex(ch => ch && ch.gx !== undefined && x >= ch.gx && x < ch.gx+ROOM[ch.type].w && y >= ch.gy && y < ch.gy+ROOM[ch.type].h);
const diggable = v => v === 1 || v === 2 || v === 4 || v === 5;
function reachable(c,i){ const x = i%NW, y = (i/NW)|0; return (y === 0 && x === NW>>1) || tileFree(c,x-1,y) || tileFree(c,x+1,y) || tileFree(c,x,y-1) || tileFree(c,x,y+1); }
function markTile(c,x,y,on){
  if (!inNest(x,y)) return false;
  const i = nIdx(x,y); if (!diggable(c.nest.t[i])) return false;
  if (c.nest.mk[i] === (on ? 1 : 0)) return false;
  c.nest.mk[i] = on ? 1 : 0; if (!on && c.nest.cur === i){ c.nest.cur = -1; c.nest.cp = 0; }
  return true;
}
function nextDigTile(c){
  const N = c.nest, last = N.last ?? nIdx(NW>>1, 4); let best = -1, bd = 1e9;
  for (let i=0;i<N.mk.length;i++) if (N.mk[i] && diggable(N.t[i]) && reachable(c,i)){
    const d = Math.abs(i%NW-last%NW) + Math.abs(((i/NW)|0)-((last/NW)|0))*1.2;
    if (d < bd){ bd = d; best = i; }
  }
  return best;
}
function digRate(c){ return (1+Math.min(c.n.worker,20)*.12+Math.min(c.n.digger,15)*.35*CM(c,'digger','dig'))*M(c,'dig'); }
function nestStep(c,dt){
  const N = c.nest; if (!N) return;
  if (N.cur < 0 || !N.mk[N.cur] || !diggable(N.t[N.cur])){ N.cur = nextDigTile(c); N.cp = 0; if (N.cur < 0) return; }
  N.cp += dt*digRate(c)*(c.digSlot >= 0 ? .6 : 1);
  if (N.cp < TILE_WORK[N.t[N.cur]]) return;
  const i = N.cur, v = N.t[i], f = N.it[i];
  N.t[i] = 0; N.mk[i] = 0; N.it[i] = 0; N.cur = -1; N.cp = 0; N.last = i; N.ver++; N.dug++;
  if (c.isPlayer){ N.ev = N.ev || []; if (N.ev.length < 20) N.ev.push(i); }
  c.mat.soil += TILE_SOIL[v]; gainXp(c, 1);
  if (f === 1){ c.mat.chit += FIND[1].chit*CM(c,'digger','find'); if (c.isPlayer) toast('Chitinstück ausgegraben: +'+Math.round(FIND[1].chit*CM(c,'digger','find'))+' Chitin','good'); }
  if (f === 2){ addFood(c, FIND[2].food); if (c.isPlayer) toast('Samenvorrat ausgegraben: +'+FIND[2].food+' Futter','good'); }
  if (c.isPlayer) sfx('click', .12);
}
// Platz für eine Kammer finden, die das angetippte Feld enthält
function roomSpot(c,type,x,y){
  const {w,h} = ROOM[type];
  for (let oy=0;oy<h;oy++) for (let ox=0;ox<w;ox++){
    const gx = x-ox, gy = y-oy; let ok = true;
    for (let yy=gy;yy<gy+h && ok;yy++) for (let xx=gx;xx<gx+w && ok;xx++) if (!tileFree(c,xx,yy) || roomAt(c,xx,yy) >= 0) ok = false;
    if (ok) return {gx, gy};
  }
  return null;
}
const roomSoil = (c,type) => Math.round((ROOM[type].soil || 0)*M(c,'chcost'));
// Bauteil genau an Feld (x,y) setzen (Feld = linke obere Ecke der Mitte); skip = Index, der beim Versetzen ignoriert wird
function placeAt(c,type,x,y){ const {w,h} = ROOM[type]; return {gx:x-((w-1)>>1), gy:y-((h-1)>>1)}; }
function spotOk(c,type,gx,gy,skip){
  const {w,h} = ROOM[type];
  for (let yy=gy;yy<gy+h;yy++) for (let xx=gx;xx<gx+w;xx++){ if (!tileFree(c,xx,yy)) return false; const r = roomAt(c,xx,yy); if (r >= 0 && r !== skip) return false; }
  return true;
}
function canBuild(c,type){ return c.digSlot < 0 && c.food >= chamberCost(c,type) && c.mat.soil >= roomSoil(c,type); }
function moveRoom(c,i,x,y){ const ch = c.chambers[i]; if (!ch) return false; const p = placeAt(c,ch.type,x,y); if (!spotOk(c,ch.type,p.gx,p.gy,i)) return false; ch.gx = p.gx; ch.gy = p.gy; return true; }
function buildRoom(c,type,x,y,exact){
  const sp = exact ? (p => spotOk(c,type,p.gx,p.gy) ? p : null)(placeAt(c,type,x,y)) : roomSpot(c,type,x,y), cost = chamberCost(c,type), soil = roomSoil(c,type);
  if (!sp || c.digSlot >= 0 || c.food < cost || c.mat.soil < soil) return false;
  c.food -= cost; c.mat.soil -= soil;
  let i = c.chambers.findIndex(ch => !ch); if (i < 0) i = c.chambers.length;
  c.chambers[i] = {type, done:false, prog:0, gx:sp.gx, gy:sp.gy}; c.digSlot = i;
  return true;
}
// Alte Spielstände (feste Kammerplätze) in den Kasten übertragen
function migrateNest(c){
  const q = initNest(c, 4242), cx = NW>>1;
  const spots = [[cx-5,3],[cx+3,3],[cx-5,7],[cx+3,7],[cx-1,7],[cx-5,11],[cx+3,11],[cx-1,11],[cx-5,15],[cx+3,15],[cx-1,15]];
  let k = 0;
  c.chambers = c.chambers.map(ch => {
    if (!ch) return null;
    if (ch.type === 'queen') return {...ch, gx:q.gx, gy:q.gy};
    const [gx,gy] = spots[k++ % spots.length], {w,h} = ROOM[ch.type];
    for (let y=gy;y<gy+h;y++) for (let x=gx;x<gx+w;x++) if (inNest(x,y)){ c.nest.t[nIdx(x,y)] = 0; c.nest.it[nIdx(x,y)] = 0; }
    for (let x=Math.min(gx,cx);x<=Math.max(gx+w-1,cx);x++) c.nest.t[nIdx(x,gy)] = 0;   // Gang zur Mitte
    for (let y=3;y<=gy;y++) c.nest.t[nIdx(cx,y)] = 0;
    return {...ch, gx, gy};
  }).filter(Boolean);
  c.digSlot = c.chambers.findIndex(ch => !ch.done || ch.upg);
}
const packNest = N => ({t:String.fromCharCode(...N.t.map(v => 48+v)), it:String.fromCharCode(...N.it.map(v => 48+v)), mk:String.fromCharCode(...N.mk.map(v => 48+v)), dug:N.dug, last:N.last});
function unpackNest(s){
  const u = str => Uint8Array.from(str, ch => ch.charCodeAt(0)-48);
  return {t:u(s.t), it:u(s.it), mk:u(s.mk), cur:-1, cp:0, ver:1, dug:s.dug||0, last:s.last};
}
