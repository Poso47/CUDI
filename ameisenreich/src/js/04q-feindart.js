// ---------- Die 20 Feinde: jede Art hat eine eigene Angriffsart mit sichtbarem Auslöser und einer Gegenentscheidung ----------
// Nur in der Geschichte (fnAn). Freies Spiel, Demo und Duell rechnen wie bisher.
// ab = Level, ab dem die Art kommt · r = Rolle im Trupp (masse, dieb, stoer, brech; fern = bleibt draußen) · n = [beim ersten Mal, auf Level 50]
// kap = Gebiete, in denen sie gern vorkommt · w = Zuschlag auf den Kampfwert, wenn die Angriffsart mehr anrichtet als ihre Bisse
const FAT = {
  earwig:  {ab:1,  r:'masse', n:[2,24],  kap:[0,1,4,6,7,8,9]},
  firebug: {ab:4,  r:'masse', n:[6,40],  kap:[0,1,7,10], w:1.15},
  roach:   {ab:5,  r:'dieb',  n:[4,30],  kap:[0,3,4,6,7,9]},
  locust:  {ab:7,  r:'masse', n:[8,30],  kap:[1,2,5,7]},
  ladybug: {ab:8,  r:'fern',  n:[3,10],  kap:[1]},
  loewe:   {ab:9,  r:'fern',  n:[1,4],   kap:[1,2,8]},
  bombard: {ab:10, r:'stoer', n:[2,9],   kap:[2,4,5]},
  wasp:    {ab:11, r:'dieb',  n:[4,26],  kap:[1,3,7,8,10], w:1.3},
  mantis:  {ab:12, r:'fern',  n:[1,3],   kap:[1,3,7]},
  mist:    {ab:14, r:'stoer', n:[1,4],   kap:[2,5,7,8]},
  zikade:  {ab:15, r:'stoer', n:[1,4],   kap:[2,3,7,10], w:1.8},
  ironclad:{ab:16, r:'brech', n:[1,6],   kap:[2,5,9,10]},
  termite: {ab:18, r:'masse', n:[10,70], kap:[3,5,6,10]},
  lauf:    {ab:19, r:'brech', n:[1,5],   kap:[3,4,7,8,9]},
  stag:    {ab:20, r:'brech', n:[1,4],   kap:[3,4,7,10]},
  toten:   {ab:23, r:'fern',  n:[2,8],   kap:[4,7,9]},
  grille:  {ab:29, r:'brech', n:[1,5],   kap:[6,8,10], w:1.3},
  raupe:   {ab:33, r:'dieb',  n:[1,4],   kap:[7,8,10], w:1.2},
  libelle: {ab:38, r:'dieb',  n:[1,5],   kap:[8,10]},
  raub:    {ab:42, r:'stoer', n:[1,4],   kap:[9,10]},
};
const faErst = k => FAT[k].ab-1;   // auf diesem Level tritt die Art zum ersten Mal auf, allein und in kleiner Zahl. Dafür weicht ein Angriff der Ohrwürmer
for (const k in FAT){ const L = STORY[faErst(k)], f = FAT[k], W = L.waves; if (f.ab < 4 || k === 'roach' || k === 'locust' || k === 'ladybug' || k === 'loewe') continue; L.neu = k; if (f.r === 'fern') continue;
  let i = W.findIndex(w => w.k === k); if (i < 0){ i = W.findIndex((w,j) => j && w.k === 'earwig'); if (i < 0) i = Math.min(1,W.length-1); W[i] = {t:W[i].t, k, n:f.n[0]/REV.wn, T:W[i].T, mit:f.r === 'stoer' && k !== 'raub' ? {k:W[i].k, n:W[i].n*.45} : null}; } W[i].neu = 1; }
{ const W = STORY[4].waves, i = W.findIndex(w => w.k === 'bombard'); if (i >= 0) W[i] = {...W[i], k:'firebug', n:18}; }   // Level 5: der Bombardierkäfer kommt erst auf Level 10

// ---------- Wer wohnt draußen, wer marschiert zusammen, wann ----------
// nest = Nester draußen, T = höchste Stufe eines Nests, arten = Arten je Trupp, dazu das Verhalten je Kapitel
function fnStufe(i){ const L = i+1, z = (a,b,c,d,e,f,g) => L < 7 ? a : L < 14 ? b : L < 22 ? c : L < 26 ? d : L < 32 ? e : L < 42 ? f : g;
  return {nest:L > 45 ? 5 : z(2,3,3,4,4,4,4), T:L > 28 && L < 32 ? 4 : z(1,2,L > 17 ? 3 : 2,3,3,4,5), arten:z(1,1.5,2,2.5,3,3,3.5), seiten:L > 21, vorn:L > 25, schein:L > 31, spaet:L > 45}; }
const fnStreu = i => i < 0 ? [.72,1.28] : i < 6 ? [.85,1.15] : i < 25 ? [.72,1.28] : [.6,1.45];   // Abstand zum nächsten Angriff
const faWert = (k,T=1) => Math.sqrt(INSECTS[k].hp*(1+.2*T)/(1-bugArm(k,T))*Math.max(1.5,INSECTS[k].dmg)*(1+.14*T))*(FAT[k].w || 1);   // Kampfwert eines Tiers
const faGrenze = (k,i) => { const f = FAT[k], q = Math.max(0,Math.min(1,(i+1-f.ab)/(50-f.ab))); return Math.max(1,Math.round((f.n[0]+(f.n[1]-f.n[0])*q)*1.15)); };
function faZieh(R,l,g){ let s = 0; const w = l.map(k => { const x = Math.max(0,g(k)); s += x; return x; }); let r = R()*s; for (let i=0;i<l.length;i++){ r -= w[i]; if (r <= 0 && w[i]) return l[i]; } return l[0]; }
function fnBesetzung(L,i,R){   // die Hauptart des Levels, die neue Art, dann passende Bekannte aus dem Gebiet
  const Z = {}; for (const w of L.waves) if (!w.neu || w.k !== L.neu) Z[w.k] = (Z[w.k] || 0)+1; const haupt = Object.keys(Z).sort((a,b) => Z[b]-Z[a]), S = fnStufe(i), kap = kapOf(i), P = [];
  const rein = k => { if (k && !P.includes(k)) P.push(k); }; rein(haupt[0]); rein(L.neu); if (L.herd) rein('ladybug'); if (i < 6){ L.waves.forEach(w => rein(w.k)); return P; } for (const k of L.nests || []) rein(k);
  if (i > 10 && L.neu !== 'toten' && R() < .45){ const l = ['mantis','toten','ladybug'].filter(k => FAT[k].ab <= i && !P.includes(k) && (k === 'ladybug' ? L.aphids : FAT[k].kap.includes(kap))); if (l.length) rein(l[(R()*l.length)|0]); }
  for (let n=0;n<8 && P.filter(k => FAT[k].r !== 'fern').length < Math.ceil(S.arten)+1 && P.length < S.nest+1;n++){ const l = Object.keys(FAT).filter(k => FAT[k].ab <= i && FAT[k].r !== 'fern' && !P.includes(k)); if (!l.length) break;
    rein(faZieh(R,l,k => (haupt.includes(k) ? 2.2 : 0)+(FAT[k].kap.includes(kap) ? 1.6 : .12)*(P.some(o => FAT[o].r === FAT[k].r) ? .3 : 1)*(i+1-FAT[k].ab < 8 ? 1.4 : 1))); }
  return P; }
function fnMischung(c,w){   // aus der Menge des Levels wird ein gemischter Trupp gleicher Stärke
  const R = c.rev, i = G.opts.level, N = fnZahl(c,w), S = fnStufe(i), boss = R.boss && !R.bossK && (G.cfg.story.king || G.cfg.story.kings), solo = [{k:w.k, n:N, T:w.T}];
  if (w.neu && w.mit) return [{k:w.k, n:Math.max(1,Math.min(N,faGrenze(w.k,i))), T:w.T},{k:w.mit.k, n:Math.max(1,Math.round(w.mit.n*REV.wn*fnFaktor(c))), T:w.T}]; if (i < 6 || w.neu || boss || !FAT[w.k]) return solo;
  let z = R.wave*13; const wu = () => wuerfel(R.wz || 1,300+z++), B = N*faWert(w.k,w.T), da = (G.fnP || []).filter(k => FAT[k].r !== 'fern' && (k !== G.cfg.story.neu || R.wave > 1+G.cfg.story.waves.findIndex(x => x.neu)));
  let E = null; for (let v=0;v<4;v++){ const masse = da.filter(k => FAT[k].r === 'masse'), k0 = !da.length || wu() < .5 && da.includes(w.k) ? w.k : (masse.length ? masse : da)[(wu()*(masse.length || da.length))|0], l = [k0]; let m = Math.floor(S.arten)+(wu() < S.arten%1 ? 1 : 0)+(fnFaktor(c) >= 1.15 ? 1 : 0);
    for (const k of da.slice().sort(() => wu()-.5)) if (l.length < m && !l.includes(k) && !l.some(o => FAT[o].r === FAT[k].r && FAT[k].r !== 'masse')) l.push(k); E = l; if (l.slice().sort().join() !== R.fnV) break; }
  R.fnV = E.slice().sort().join(); const T = [[1],[.65,.35],[.55,.25,.2],[.5,.2,.16,.14],[.46,.18,.14,.12,.1]][Math.min(4,E.length-1)];
  return E.map((k,j) => ({k, n:Math.max(1,Math.min(faGrenze(k,i),Math.round(B*(T[j] || .1)/faWert(k,w.T)))), T:w.T})); }
const faHerde = c => faAn() && G.opts.level > 6 && fnNest(c,'ladybug').length && G.foods.some(f => f.kind === 'aphid' && f.amount > 5) ? {t:210, every:190, n:Math.max(2,Math.round(faGrenze('ladybug',G.opts.level)*.5))} : null;   // wo ein Marienkäfernest steht, holen sie sich die Blattläuse
const fnFlut = c => { const L = G.cfg.story; return !!L.flut && G.opts.level > 35 && gbZ(c).fw; };
const fnZeit = (c,w) => fnAn() ? Math.max(w.t-(fnFlut(c) ? 40 : 0),c.rev.ruheT || 0) : w.t;   // mit dem Hochwasser kommen sie früher
function fnVorbei(c){ if (!fnAn()) return; const R = c.rev, n = c.ants.filter(a => a.task === 'kampf' || a.task === 'wache').length, w = waveAt(G.cfg.story,R.wave,R.wz), schwer = R.sold0 > 3 && n < R.sold0/2, p = w ? Math.max(0,w.t-G.t) : 0; R.feig = 0; R.ruheT = G.t+(schwer ? Math.max(68,Math.min(p+90,p*1.5)) : 45); }   // nach einem Angriff ist immer Ruhe, nach schweren Verlusten länger
const faPits = L => { const i = G.opts.level; if (!faAn() || L.lion || i < 9 || !FAT.loewe.kap.includes(kapOf(i)) || rnd() > .5) return 0; return Math.max(1,Math.round(faGrenze('loewe',i)*(.5+rnd()*.5))); };
const faTorZu = a => !!a.c.rev.kugel || faRuft(a.c) && SAM(a);
const FBIT = ['tarn','lagSchon','kug','flucht','geht','schein','ent','boden'];
const faBits = o => { let m = 0; if (o.liegt > G.t) o.boden = 1; else o.boden = 0; FBIT.forEach((k,i) => { if (o[k]) m |= 1<<i; }); return m; };
const faAusBits = m => { const o = {}; if (m) FBIT.forEach((k,i) => { if (m & 1<<i) o[k] = 1; }); if (o.boden) o.liegt = (G ? G.t : 0)+3; if (o.tarn) o.tT = G ? G.t : 0; return o; };
function faTod(b){ if (b.halt) faLos(b); if (b.k === 'lauf' && faAn()) G.bugKills = (G.bugKills || 0)+1; }
const faAn = () => typeof fnAn === 'function' && fnAn(), faVolk = () => G.colonies[0], faD = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const faTempo = b => 1.2*INSECTS[b.k].spd*(1+.03*b.T)*(G.rain.on ? (INSECTS[b.k].fly ? .5 : .8) : 1);
function faText(o,t,col = '#fff1c9'){ if (o.inn) kFx(faVolk(),o,'text',1.3,t); else fxText(o.x,o.y-16,t,col); }
function faSag(k,t,art = 'danger',gap = 40){ const S = G.faS || (G.faS = {}); if (G.t-(S[k] ?? -999) < gap) return; S[k] = G.t; toast(t,art); }   // jede Meldung höchstens alle paar Sekunden
const faGeh = (b,x,y,spd,dt,q = .2) => { steerTo(b,x,y,q); wander(b,.15); b.ph += spd*dt*.3; b.idle = false; bugMove(b,spd*dt); };
function faHeim(b,dt){   // zurück ins eigene Nest oder über den Rand, dort ist sie weg
  const n = fnNest(b,b.k)[0], c = faVolk(), sp = faTempo(b)*1.1; if (n){ if (faD(b,n) < 26){ n.loot += b.carry || 0; b.carry = 0; b.hp = -1; } else faGeh(b,n.x,n.y,sp,dt); }
  else if (faD(b,c) > 560 || b.x < 34 || b.y < 34 || b.x > G.W-34 || b.y > G.H-34) b.hp = -1; else faGeh(b,b.x*2-c.x,b.y*2-c.y,sp,dt); return true; }
const faDraussen = (c,f) => c.ants.filter(a => !a.inn && !a.dead && !a.pack && !a.wurf && f(a)), SAM = a => a.task === 'sammeln' || a.task === 'spaehen';
const faNah = (o,l,r) => { let b = null, d = r; for (const a of l){ const q = faD(a,o); if (q < d){ d = q; b = a; } } return b; };
const faSaeure = (x,y,r) => faVolk().ants.some(a => !a.inn && !a.dead && NATUR[a.sp].fx.acid && Math.hypot(a.x-x,a.y-y) < r);
const faEcht = b => faAn() && !b.king && !b.z && !b.boss;

// ---- Ohrwurm: packt eine Ameise. Sie kommt frei, sobald eine zweite zubeißt
function faPacken(b,a){ if (!faEcht(b) || b.k !== 'earwig' || b.halt || a.pack || a.dead) return; if (b.packT === undefined) b.packT = G.t+.8; if (b.packT > G.t || rnd() > .5) return; b.packT = G.t+5; b.halt = a; a.pack = {o:b, t:G.t+6}; faText(b,'Gepackt!','#ff9a7a'); }
function faLos(b,frei){ const a = b.halt; b.halt = null; if (a && a.pack && a.pack.o === b){ a.pack = null; a.cd = .3; if (frei) faText(b,'Frei!','#b8f07a'); } }
function faHaelt(b,dt){ const a = b.halt; if (!a) return false; if (a.dead || !a.pack || a.pack.o !== b || !a.inn !== !b.inn || G.t > a.pack.t){ faLos(b); b.cd = 1.4; return false; }
  if (!b.inn){ a.x = b.x+Math.cos(b.a)*b.r*1.9; a.y = b.y+Math.sin(b.a)*b.r*1.9; a.a = b.a+2.3+Math.sin(G.t*13)*.35; } a.hp -= INSECTS.earwig.dmg*.16*TUNE.insDmg*(1+.14*b.T)*dt; if (a.hp <= 0){ a.dead = true; const c = a.c; c.st.lost++; if (!a.inn) fxDeath(a.x,a.y,c.color,a.sp,a.type,a.a); else dropBrood(c,a); faLos(b); }
  b.bisT = b.hitA = G.t-.3; return true; }
function faFest(a,dt){   // Ameise: gepackt, geschleudert oder mit einer Raupe unterwegs. true = Schritt vergeben
  if (a.pack){ const o = a.pack.o; if (o.hp > 0 && !o.gone && o.halt === a) return true; a.pack = null; }
  if (a.wurf){ const w = a.wurf; if (G.t < w.bis){ if (!a.inn){ const x = a.x+w.vx*dt, y = a.y+w.vy*dt; if (!blocked(x,y)){ a.x = x; a.y = y; } a.a += 9*dt; } return true; } a.wurf = null; }
  if (a.traegt){ const b = a.traegt, c = a.c; if (b.hp <= 0 || b.trag !== a || !b.tarn){ a.traegt = null; return false; } if (a.inn){ b.trag = null; a.traegt = null; return false; }
    steerTo(a,c.x,c.y,.35); move(a,revSpd(a)*.75*dt); b.x = a.x+Math.cos(a.a)*11; b.y = a.y+Math.sin(a.a)*11; b.a = a.a+1.57; if (faD(a,c) < NEST_R){ if (c.rev.kugel) return true; a.traegt = null; faRaupeRein(c,b); enter(a); } return true; }
  return false; }

// ---- Feuerwanze: im Kern des Klumpens kaum zu treffen, bis Bisse von mehreren Seiten ihn aufbrechen
function faKlumpen(){ const g = G; if (g.klS === g.steps) return g.kl; g.klS = g.steps; let n = 0, x = 0, y = 0; for (const b of g.bugs) if (b.k === 'firebug' && b.wave && b.hp > 0 && !(b.raus > g.t)){ n++; x += b.x; y += b.y; } return g.kl = n > 4 ? {n, x:x/n, y:y/n, r:4.6*Math.sqrt(n)} : null; }
const faSeiten = L => new Set(L.filter(s => G.t-s[1] < 2.5).map(s => s[0])).size;
function faKern(b){ const K = faKlumpen(); return !!K && !(G.klAuf > G.t) && faD(b,K) < K.r*.72; }

// ---- Wird ein Feind getroffen: Faktor auf den Schaden. a = Angreiferin (draußen mit x und y)
function faTreffer(a,b,neben){
  if (!faEcht(b)) return 1; let f = 1; if (b.halt && a !== b.halt) faLos(b,true); if (b.tarn){ faEnttarnt(b); }
  if (b.liegt > G.t) return b.k === 'ironclad' ? 1.7 : 1;
  if (b.k === 'firebug' && b.wave && !neben){ const K = faKlumpen(); if (K && !(G.klAuf > G.t)){ const w = Math.atan2(a.y-K.y,a.x-K.x), L = G.klW = (G.klW || []).filter(s => G.t-s[1] < 2.5); L.push([Math.floor((w+Math.PI)/6.284*6),G.t]); if (faSeiten(L) > 2){ G.klAuf = G.t+7; fxRing(K.x,K.y,'#ff8a4a'); fxText(K.x,K.y-18,'Der Klumpen bricht auf!','#ffd37a'); } else if (faD(b,K) < K.r*.72) f = NATUR[a.sp] && NATUR[a.sp].fx.acid ? 1 : .15; } }
  if (b.k === 'stag' && !neben){ const d = Math.abs(angDiff(b.a,Math.atan2(a.y-b.y,a.x-b.x))); f = d < .9 ? .55 : 1.35; }
  if (b.k === 'libelle' && !neben && !(NATUR[a.sp] && NATUR[a.sp].fx.acid)) f = .45;
  if (b.k === 'raub' && b.ent) f = 1.5;
  if (b.k === 'termite' && b.n) faAlleRaus(b,a);
  if (b.wave) faHilfe(b);
  return f; }
function faNachTreffer(b){   // Panzerkäfer: bei halber Kraft fällt er um und steht wieder auf
  if (!faEcht(b) || b.k !== 'ironclad' || b.hp <= 0 || b.lagSchon || b.hp > b.maxHp*.5) return; b.lagSchon = 1; b.liegt = G.t+6; b.mark = 0; b.play = 0; faText(b,'Tot?','#cfe0ea'); faSag('tot','Der Panzerkäfer stellt sich tot. Tippe ihn an, dann beißen alle weiter.'); }
function faSteht(b){ if (!b.liegt || b.liegt > G.t) return false; b.liegt = 0; b.mark = 0; b.hp = Math.min(b.maxHp,b.hp+b.maxHp*.3); faText(b,'Er steht wieder auf!','#ff9a7a'); if (!b.inn) fxDust(b.x,b.y,8,b.r); return false; }
const faZu = b => b.tarn || b.liegt > G.t && !b.mark;   // das greifen Ameisen nicht von selbst an
function faSicht(c){ const R = c.rev; if (R.siS !== G.steps || R.siN !== R.inv.length){ R.siS = G.steps; R.siN = R.inv.length; R.si = faAn() ? R.inv.filter(u => !faZu(u)) : R.inv; } return R.si; }

// ---- Termite: Greifst du eine an, kommt der ganze Bau. Ab Level 18 rufen auch andere Trupps einmal Hilfe aus dem Nest
function faAlleRaus(b,a){ const n = b.n; for (const o of G.bugs) if (o.n === n && o.hp > 0){ o.lh = G.t; if (!o.tg || o.tg.dead) o.tg = a; } if (G.t-(n.ganz ?? -99) > 25){ n.ganz = G.t; fxRing(n.x,n.y,'#ff7a5c'); fxText(n.x,n.y-40,'Der ganze Bau kommt!','#ff9a7a'); faSag('bau','Du hast eine Termite angegriffen. Jetzt kommt der ganze Bau!'); } }
function faHilfe(b){ const c = faVolk(), R = c.rev; if (!R.waveOn || R.hilfe === R.wave || G.opts.level < 17 || R.feig) return; const n = fnNest(c,b.k)[0]; if (!n) return; R.hilfe = R.wave; const m = Math.max(1,Math.round((b.k === 'termite' ? .3 : .15)*(R.tn || 6))); for (let i=0;i<m;i++) faAus(n,b.k,b.T,i); fxRing(b.x,b.y,'#ffb347'); faSag('hilfe',(m > 1 ? m+' '+INSECTS[b.k].pl+' kommen' : 'Eine weitere kommt')+' aus dem Nest zu Hilfe.'); }
function faAus(n,k,T,i){ const b = addBug({k, T, x:n.x, y:n.y}); b.n = null; b.od = 9999; b.raid = 9999; b.wave = true; b.raus = G.t+i*FN.raus; if (k === 'raupe' || k === 'raub') b.tarn = 1; if (k === 'mist') b.kug = 1; return b; }

// ---- Schritt draußen je Art. true = Schritt vergeben
const FAB = {
  firebug(b,dt){ const K = b.wave && faKlumpen(); if (!K || b.tg) return false; const d = faD(b,K); if (d > K.r+16){ if (faD(b,faVolk()) > NEST_R+30){ faGeh(b,K.x,K.y,faTempo(b)*1.35,dt); return true; } } else if (d > K.r*.7){ b.x += (K.x-b.x)*.5*dt; b.y += (K.y-b.y)*.5*dt; } return false; },
  locust(b,dt,c){ if (!b.wave || !c.rev.waveOn || b.tg) return false; if (b.kahl === undefined) b.kahl = G.t+42; if (G.t > b.kahl) return false; if (!b.fz || b.fz.amount < 1 || !G.foods.includes(b.fz)){ b.fz = null; let bd = 1e9; for (const f of G.foods) if (!f.regen && f.amount >= 1){ const d = faD(f,b)+faD(f,c)*.6; if (faD(f,c) < 560 && d < bd){ bd = d; b.fz = f; } } if (!b.fz){ b.kahl = 0; return false; } }
    const f = b.fz; if (b.kr === undefined) b.kr = rnd()*6.28; const fx = f.x+Math.cos(b.kr)*(f.r+5), fy = f.y+Math.sin(b.kr)*(f.r+5); if (Math.hypot(fx-b.x,fy-b.y) < 8){ steerTo(b,f.x,f.y,.4); f.amount = Math.max(0,f.amount-.42*dt); b.hitA = G.t-.2; b.idle = true; wander(b,.2); faSag('kahl','Heuschrecken fressen draußen deine Futterstellen kahl!'); return true; }
    const h = (b.ph*.35)%1; faGeh(b,fx,fy,faTempo(b)*(h < .45 ? 1.9 : .15),dt); b.ph += faTempo(b)*dt*(h < .45 ? 0 : .25); return true; },
  ladybug(b,dt){ if (b.geht) return faHeim(b,dt); if (b.herd || !b.n) return false; const n = b.n, h = faD(b,n); if (h > 46) steerTo(b,n.x,n.y,.2); wander(b,.4); b.ph += 6*dt; bugMove(b,INSECTS.ladybug.spd*.3*dt); return true; },
  bombard(b,dt){ if (b.lade){ b.lade -= dt; if (b.lade > 0) return true; b.lade = 0; const x = b.lx, y = b.ly, l = faVolk().ants.filter(a => !a.dead && !a.inn && Math.hypot(a.x-x,a.y-y) < 26); faWolke(b,x,y); for (const a of l) bite(b,a,INSECTS.bombard.dmg*(l.length > 2 ? 1.15 : .45)); b.cd = 2.6; return true; }
    const t = b.tg; if (t && !t.dead && b.cd <= 0 && faD(t,b) < 36){ b.lade = .75; b.lx = t.x; b.ly = t.y; b.a = Math.atan2(t.y-b.y,t.x-b.x)+Math.PI; return true; } return false; },
  mantis(b,dt,c){ if (b.wave || !b.n) return false; if (b.auf > G.t || b.tg) return false; if ((G.steps+(b.x|0))%20 === 0 && (G.t-(b.lh ?? -99) < 1 || c.ants.some(a => !a.inn && !a.dead && a.task === 'spaehen' && faD(a,b) < 110))){ b.auf = G.t+14; fxRing(b.x,b.y,'#ffd37a'); fxText(b.x,b.y-24,'Entdeckt!','#ffe9a0'); faSag('lauer','Eine Gottesanbeterin lauert am Weg. Deine Sammlerinnen machen jetzt einen Bogen um sie.'); return false; }
    if (!b.wo || G.t > b.woT){ const l = faDraussen(c,a => SAM(a) && faD(a,b.n) < 460 && faD(a,c) > 120); b.woT = G.t+45+rnd()*20; b.wo = l.length ? {x:l[(rnd()*l.length)|0].x+(rnd()-.5)*30,y:l[(rnd()*l.length)|0].y+(rnd()-.5)*30} : null; if (b.wo && blockedR(b.wo.x,b.wo.y,10)) b.wo = null; }
    if (!b.wo) return false; if (faD(b,b.wo) > 12) faGeh(b,b.wo.x,b.wo.y,INSECTS.mantis.spd*1.1,dt); else b.idle = true; return true; },
  mist(b,dt,c){ if (!b.wave) return false; const R = c.rev, d = faD(b,c); if (b.geht) return faHeim(b,dt); if (d < NEST_R+9){ if (b.kug){ b.kug = 0; faKugel(c,b.T); } b.geht = 1; return true; } if (R.marsch && b.via) return false; if (b.tg && b.tg.pack) return false; faGeh(b,c.x,c.y,faTempo(b)*.85,dt); if (R.marsch && d < FN.fund) fnFund(c,b); return true; },
  zikade(b,dt,c){ if (!b.wave) return false; if (b.geht) return faHeim(b,dt); if (!c.rev.waveOn && !b.singt) return false; if (!b.singt){ if (faD(b,c) > 330) return false; b.singt = G.t; faSag('sing','Eine Singzikade übertönt den Alarm. Deine Soldaten kommen später. Setze die Fahne auf sie.'); }
    b.idle = true; b.bisT = -9; const T = G.t-b.singt; if (T > 60 || T > 8 && !G.bugs.some(o => o.wave && o.hp > 0 && o.k !== 'zikade' && !o.geht) && !c.rev.inv.length){ b.geht = 1; } return true; },
  ironclad(b){ if (b.liegt > G.t) return true; return faSteht(b); },
  lauf(b,dt,c){ if (b.geht) return faHeim(b,dt); if (!b.wave) return false; if (!c.rev.waveOn) return false; if (b.jT === undefined){ b.jT = G.t+45; faSag('hetz','Laufkäfer hetzen deine Sammlerinnen! Tippe einen an, dann rennen alle ins Nest.'); }
    if ((G.steps+(b.T*3))%12 === 0 || !b.jz || b.jz.dead || b.jz.inn){ b.jz = faNah(b,faDraussen(c,SAM),460); if (b.jz) b.jL = G.t; } if (G.t > b.jT || G.t-(b.jL ?? b.jT) > 6){ b.geht = 1; return true; } const a = b.jz; if (!a){ wander(b,.5); bugMove(b,faTempo(b)*.4*dt); return true; }
    if (faD(a,b) < b.r+7){ if (b.cd <= 0){ b.a = Math.atan2(a.y-b.y,a.x-b.x); bite(b,a,INSECTS.lauf.dmg); b.cd = .9; } return true; } faGeh(b,a.x,a.y,faTempo(b),dt,.3); return true; },
  stag(b,dt){ if (b.hol){ b.hol -= dt; if (b.hol > 0) return true; b.hol = 0; let n = 0; for (const a of faVolk().ants){ if (a.dead || a.inn || a.pack) continue; const d = faD(a,b), w = angDiff(b.a,Math.atan2(a.y-b.y,a.x-b.x)); if (d > b.r+22 || Math.abs(w) > 1.15) continue; const s = b.a+(w < 0 ? -1.25 : 1.25)+(rnd()-.5)*.4; bite(b,a,INSECTS.stag.dmg*.6); a.wurf = {vx:Math.cos(s)*150, vy:Math.sin(s)*150, bis:G.t+.34}; n++; } if (n){ fxDust(b.x+Math.cos(b.a)*b.r,b.y+Math.sin(b.a)*b.r,6,8); sfx('thud',.35); } b.cd = 2; b.hitA = G.t-.35; return true; }
    const t = b.tg; if (t && !t.dead && b.cd <= 0 && faD(t,b) < b.r+12){ b.a = Math.atan2(t.y-b.y,t.x-b.x); b.hol = .45; b.hitA = G.t; return true; } return false; },
  toten(b,dt,c){ if (b.wave || !b.n || b.raid > 0) return false; const L = G.tote || (G.tote = []); if (b.gr){ b.gr -= dt; b.hitA = G.t-.25; if (b.gr <= 0){ (G.graeb = G.graeb || []).push({x:b.x, y:b.y, t:G.t+55, T:b.T, hp:5}); faSag('grab','Totengräber haben Gefallene vergraben. Tippe auf den Erdhügel, dann stören deine Kriegerinnen das Grab.'); b.gr = 0; } return true; }
    if (b.tz && !L.includes(b.tz)) b.tz = null; if (!b.tz && (G.steps+(b.T|0))%60 === 0 && (G.graeb || []).length < 3){ const l = L.filter(f => !f.wer && faD(f,b.n) < 640 && !G.bugs.some(o => o !== b && o.tz === f)); b.tz = faNah(b,l,900); } if (!b.tz || b.tg) return false;
    if (faD(b,b.tz) < 7){ L.splice(L.indexOf(b.tz),1); b.tz = null; b.gr = 6; fxDust(b.x,b.y,5,8); return true; } faGeh(b,b.tz.x,b.tz.y,INSECTS.toten.spd,dt); return true; },
  grille(b,dt,c){ if (!b.wave || !c.rev.waveOn) return false; if (b.gr){ b.gr -= dt; b.hitA = G.t-.2; if (G.steps%8 === 0) fxDust(b.x,b.y,2,9); if (b.gr <= 0) faBeben(c,b); return true; } if (faD(b,c) < 250){ b.gr = 2; return true; } return false; },
  raupe(b,dt,c){ if (!b.wave || !b.tarn) return false; if (b.trag){ if (b.trag.dead || b.trag.traegt !== b) b.trag = null; else return true; } const d = faD(b,c); if (c.rev.marsch && d < FN.fund) fnFund(c,b); if (d > 210) return false;
    if ((G.steps+(b.x|0))%15 === 0){ const a = faNah(b,faDraussen(c,o => SAM(o) && !o.carry && !o.traegt),130); if (a){ b.trag = a; a.traegt = b; faText(b,'Brut gefunden!','#ffb8c8'); return true; } } if (d < NEST_R+6 && !c.rev.kugel){ faRaupeRein(c,b); return true; } faGeh(b,c.x,c.y,faTempo(b),dt); return true; },
  libelle(b,dt,c){ if (!b.wave) return false; if (b.geht) return faHeim(b,dt); const R = c.rev, sp = faTempo(b); if (!R.waveOn) return false; if (b.jT === undefined) b.jT = G.t+70;
    if (b.beute){ const n = fnNest(b,'libelle')[0]; b.carry = Math.max(b.carry,1); if (n && faD(b,n) > 30 || !n && faD(b,c) < 520) faGeh(b,n ? n.x : b.x*2-c.x,n ? n.y : b.y*2-c.y,sp,dt); else { if (n) n.loot += b.carry; b.carry = 0; b.beute = 0; b.zug2 = (b.zug2 || 0)+1; if (b.zug2 > 1) b.hp = -1; } return true; }
    if (b.sturz){ const a = b.sturz; if (a.dead || a.inn){ b.sturz = null; return true; } b.sT -= dt; if (faSaeure(a.x,a.y,80)){ b.sturz = null; b.cd = 5; b.hp -= 7; faText(a,'Vertrieben!','#d9ff8a'); fxHit(b.x,b.y,'#d9ff8a'); return true; } faGeh(b,a.x,a.y,sp*(b.sT < .5 ? 1.5 : .9),dt,.35);
      if (faD(a,b) < 13 && b.sT <= 0){ b.carry = a.carry || 1; a.dead = true; c.st.lost++; b.beute = {sp:a.sp}; b.sturz = null; b.cd = 3; fxDust(a.x,a.y,6,8); faText(b,'Geschnappt!','#ff9a7a'); faSag('luft','Libellen holen Trägerinnen aus der Luft. Säure vertreibt sie, begleite deine Trägerinnen mit Spritzerinnen.'); } return true; }
    if (G.t > b.jT){ b.geht = 1; return true; } if (b.cd <= 0 && (G.steps+(b.x|0))%12 === 0){ const frei = a => SAM(a) && !G.bugs.some(o => o.sturz === a), l = faDraussen(c,a => frei(a) && a.carry > 0), a = faNah(b,l.length ? l : faDraussen(c,frei),340); if (a){ b.sturz = a; b.sT = 1.2; return true; } } if (b.kr === undefined) b.kr = rnd()*6.28; const w = G.t*.5+b.kr; faGeh(b,c.x+Math.cos(w)*170,c.y+Math.sin(w)*120,sp*.7,dt); return true; },
  raub(b,dt,c){ if (!b.wave || !b.tarn) return false; const d = faD(b,c); if (c.rev.marsch && d < FN.fund) fnFund(c,b); if (b.via && c.rev.marsch) return false; if (d < NEST_R+6 && !c.rev.kugel){ faRein(c,b); return true; } faGeh(b,c.x,c.y,faTempo(b),dt); return true; },
};
function faBug(b,dt,i){
  if (!faAn() || b.king || b.boss) return false; const c = faVolk();
  if (b.halt && faHaelt(b,dt)) return true;
  if (b.flucht) return faHeim(b,dt);
  if (b.schein){ if (faD(b,c) < 235){ b.flucht = 1; } else if (!b.tg){ faGeh(b,c.x,c.y,faTempo(b),dt); if (c.rev.marsch && faD(b,c) < FN.fund) fnFund(c,b); return true; } }
  if (b.wave && c.rev.kugel && faD(b,c) < NEST_R+14 && !b.tg){ b.idle = true; wander(b,.6); bugMove(b,8*dt); return true; }   // der Eingang ist zu, auch für sie
  const f = FAB[b.k]; return f ? f(b,dt,c) : false; }
function faWolke(b,x,y){ fxRing(x,y,'#ffb347'); fxDust(x,y,12,16); (G.wolk = G.wolk || []).push({x,y,t:G.t}); sfx('thud',.25); }

// ---- Mistkugel im Eingang: niemand kommt hinein oder hinaus, bis sie weg ist
function faKugel(c,T){ const R = c.rev, h = 16+4*T; if (R.kugel) R.kugel.hp = Math.min(48,R.kugel.hp+h*.6); else R.kugel = {hp:h, m:h, t:G.t, ruf:0}; R.kugel.m = Math.max(R.kugel.m,R.kugel.hp); fxDust(c.x,c.y,16,18); sfx('thud',.6); toast('Eine Mistkugel verstopft deinen Eingang! Tippe sie an, dann ziehen alle daran.','danger'); }
function faZieht(c,dt){ const R = c.rev, K = R.kugel; if (!K) return; let n = 0; for (const a of c.ants){ if (a.dead || a.pack) continue; if (a.inn ? a.inn.i === ENT0() || tdist(a.inn.i,ENT0()) === 1 : faD(a,c) < NEST_R+12) n++; } K.n = n; K.hp -= dt*(.4+Math.min(14,n)*(K.ruf ? .55 : .16)); if (K.hp <= 0){ R.kugel = null; fxDust(c.x,c.y,14,18); sfx('good',.3); toast('Der Eingang ist wieder frei.','good'); } }

// ---- Maulwurfsgrille: die Erde bebt, dann bricht sie in eine Kammer
function faBeben(c,b){ const R = c.rev, N = c.nest, q = queenTiles(c), l = zTiles(c,LAGER).concat(zTiles(c,BRUT)).filter(i => N.t[i] === 0 && i > NW*2 && !q.includes(i)), o = l.length ? l : N.t.map ? [...N.t.keys()].filter(i => N.t[i] === 0 && i > NW*2 && flow(c,'ent',[ENT0()])[i] >= 0 && !q.includes(i)) : [], i = o.length ? o[(rnd()*o.length)|0] : ENT0();
  (R.beben = R.beben || []).push({k:b.k, T:b.T, hp:b.hp, m:b.maxHp, i, t:G.t+9, ruf:0}); b.hp = -1; b.weg = 1; fxDust(b.x,b.y,12,12); toast('Die Erde bebt! Eine Maulwurfsgrille gräbt sich in dein Nest. Tippe die bebende Stelle an, dann wartet ein Trupp auf sie.','danger'); alarm('nest'); }
function faBebt(c){ const R = c.rev; for (const e of (R.beben || []).slice()) if (G.t >= e.t){ R.beben.splice(R.beben.indexOf(e),1); const n = c.ants.filter(a => a.inn && !a.dead && (a.task === 'kampf' || a.task === 'wache') && tdist(a.inn.i,e.i) <= 2).length; faRein(c,{k:e.k, T:e.T, hp:e.hp*(n > 2 ? .65 : 1), maxHp:e.m, wave:true},e.i); const u = R.inv[R.inv.length-1]; if (n > 2){ u.stun = 3; faText(u,'Erwartet!','#b8f07a'); } } }
function faRein(c,b,i){ invade(c,b.k,b.T,b.hp,b.maxHp,b.wave,false); const u = c.rev.inv[c.rev.inv.length-1]; if (i !== undefined && c.nest.t[i] === 0) u.inn = {i, j:i, t:1}; if (b.tarn){ u.tarn = 1; u.tT = G.t; u.fz = ''; } b.hp = -1; return u; }

// ---- Raupe und Raubwanze: getarnt im Nest, bis du sie antippst
function faRaupeRein(c,b){ const l = brutOrte(c), z = l.length ? l : zTiles(c,BRUT).filter(i => c.nest.t[i] === 0); faRein(c,b,z.length ? z[(rnd()*z.length)|0] : undefined); }
function faEnttarnt(o,tipp){ if (!o.tarn) return; o.tarn = 0; o.ent = 1; if (o.trag){ o.trag.traegt = null; o.trag = null; } faText(o,'Enttarnt!','#ffe9a0'); if (!o.inn) fxRing(o.x,o.y,'#ffd37a'); if (tipp) sfx('good',.35); }
const faBeissbar = (c,u) => c.ants.filter(a => a.inn && !a.dead && tdist(a.inn.i,u.inn.i) <= 1).filter((a,i,l) => kBeissbar(u,a,l)).filter((a,i,l) => !NATUR[a.sp].fx.warn || l.every(o => NATUR[o.sp].fx.warn));   // Schutzkräfte der Ameisen gelten auch gegen besondere Angriffe
const FAI = {
  earwig:(c,u,dt) => !!u.halt && faHaelt(u,dt),
  ironclad:(c,u) => u.liegt > G.t || faSteht(u),
  bombard(c,u,dt){ const n = () => faBeissbar(c,u); if (u.lade){ u.lade -= dt; if (u.lade > 0) return true; u.lade = 0; u.wolkT = G.t; const l = n().slice(0,7); for (const a of l) faBiss(c,u,a,INSECTS.bombard.dmg*(l.length > 2 ? 1.15 : .45)); u.cd = 2.6; return true; } if (u.cd <= 0 && n().length){ u.lade = .75; return true; } return false; },
  stag(c,u,dt){ if (u.hol){ u.hol -= dt; if (u.hol > 0) return true; u.hol = 0; const l = faBeissbar(c,u).filter(a => !a.pack).slice(0,5); for (const a of l){ faBiss(c,u,a,INSECTS.stag.dmg*.6); if (a.dead) continue; const z = nb4(a.inn.i).filter(j => c.nest.t[j] === 0 && tdist(j,u.inn.i) > tdist(a.inn.i,u.inn.i)); if (z.length){ const j = z[(rnd()*z.length)|0]; a.inn = {i:j, j, t:1}; } a.wurf = {vx:0, vy:0, bis:G.t+.8}; } u.cd = 2; u.hitA = G.t-.3; return true; }
    if (u.cd <= 0 && faBeissbar(c,u).length){ u.hol = .45; u.hitA = G.t; return true; } return false; },
  wasp(c,u,dt){ const R = c.rev; if (u.larve){ const m = flow(c,'ent',[ENT0()]); if (go(u,m,faSchritt(u,dt)) && !R.kugel){ u.gone = true; faSag('larve','Eine Wespe entkommt mit einer Larve!','danger',12); } return true; }
    const O = brutOrte(c); if (!O.length) return false; u.fz = 'b'; u.brut = true; const m = brutWeg(c); if (!m || m[u.inn.i] < 0) return false; if (m[u.inn.i] > 0 || u.inn.t < 1){ go(u,m,faSchritt(u,dt)); u.greif = 0; return true; }
    const g = c.ants.some(a => a.inn && !a.dead && !a.pack && (a.task === 'wache' || a.task === 'kampf') && tdist(a.inn.i,u.inn.i) <= 1); if (g) return false; u.greif = (u.greif || 0)+dt; u.hitA = G.t-.2; if (u.greif > 2.6){ const b = R.brood.find(b => !b.car && b.i === u.inn.i && !b.home); if (b){ R.brood.splice(R.brood.indexOf(b),1); u.larve = {sp:b.sp, t:b.t}; c.st.brut = (c.st.brut || 0)+1; c.lastHit = G.t; faText(u,'Larve gestohlen!','#ff9a7a'); alarm('nest'); } u.greif = 0; } return true; },
  raupe(c,u,dt){ if (!u.tarn) return false; const R = c.rev, O = brutOrte(c); if (G.t-u.tT > 50 || !O.length && G.t-u.tT > 8 || (u.satt || 0) > 2){ faEnttarnt(u); faSag('raupe','Eine Bläulingsraupe saß zwischen deiner Brut!','danger',5); return true; } if (!O.length) return true; const m = brutWeg(c); if (m && m[u.inn.i] > 0 || u.inn.t < 1){ go(u,m,faSchritt(u,dt)); return true; }
    u.frisst = (u.frisst || 0)+dt; if (u.frisst > 9){ u.frisst = 0; const b = R.brood.find(b => !b.car && b.i === u.inn.i); if (b){ R.brood.splice(R.brood.indexOf(b),1); c.st.brut = (c.st.brut || 0)+1; u.satt = (u.satt || 0)+1; u.hitA = G.t; u.hp = Math.min(u.maxHp,u.hp+8); faText(u,'Schmatz','#ffb8c8'); faSag('schmatz','In deiner Brutkammer verschwinden Larven. Eine davon ist keine. Tippe sie an.'); } } return true; },
  raub(c,u,dt){ if (!u.tarn) return false; u.stT = (u.stT ?? 3)-dt; const l = faBeissbar(c,u); if (l.length && u.stT <= 0){ const a = l[(rnd()*l.length)|0]; faBiss(c,u,a,INSECTS.raub.dmg*1.3); u.hitA = G.t; u.stT = 4.5; u.stN = (u.stN || 0)+1; faText(u,'Stich!','#ff9a7a'); faSag('raub','Etwas sticht deine Ameisen von hinten. Tippe auf den wackelnden Haufen.'); if (u.stN > 4){ faEnttarnt(u); return true; } }
    const m = qMap(c); if (m[u.inn.i] > 1 || u.inn.t < 1){ if (!l.length || u.inn.t < 1) go(u,m,faSchritt(u,dt)*.8); } else { faEnttarnt(u); } return true; },
};
const faSchritt = (u,dt) => INSECTS[u.k].spd*REV.crawl/REV.tile*dt*(u.leim > 0 ? .4 : 1);
function faBiss(c,u,a,d){ kHieb(u,a); const F = NATUR[a.sp].fx; kVon = u; a.hp -= zSchutz(a,d*(1+.14*u.T)*TUNE.insDmg*(F.shield && a.task === 'wache' ? F.shield : 1)); kVon = null; a.hitT = G.t; if (F.thorn){ u.hp -= F.thorn; if (u.hp <= 0 && !u.done){ u.done = true; invDead(c,u,a); } } if (a.hp <= 0){ a.dead = true; c.st.lost++; if (u.at) u.at.k++; dropBrood(c,a); } }
function faInv(c,u,dt){ if (!faAn() || u.king || u.at || !INSECTS[u.k]) return false; const f = FAI[u.k]; return f ? f(c,u,dt) : false; }
function faTreffInn(c,a,u,neben){   // Faktor im Nest
  if (!faAn() || u.king || u.at || !INSECTS[u.k]) return 1; if (u.halt && a !== u.halt) faLos(u,true); if (u.tarn) faEnttarnt(u); if (u.liegt > G.t) return u.k === 'ironclad' ? 1.7 : 1;
  if (u.k === 'firebug' && !neben && !NATUR[a.sp].fx.acid && c.rev.inv.filter(o => o !== u && o.k === 'firebug' && tdist(o.inn.i,u.inn.i) <= 1).length > 3){ u.sei = (u.sei || []).filter(s => G.t-s[1] < 2.5); u.sei.push([a.inn ? a.inn.i : -1,G.t]); if (faSeiten(u.sei) < 2) return .4; }
  return u.k === 'raub' && u.ent ? 1.5 : 1; }
function faEntkommt(c,u){ if (!faAn()) return; const b = addBug({k:u.k, T:u.T, x:c.x, y:c.y}); b.hp = Math.max(1,u.hp); b.maxHp = u.maxHp; b.n = null; b.od = 9999; b.carry = Math.round(u.loot); b.flucht = 1; }   // die Schabe rennt draußen heim: Wer ihr den Weg abschneidet, bekommt das Futter zurück
function faBeuteTot(c,u){ if (u.halt) faLos(u); if (u.larve){ const i = u.inn && c.nest.t[u.inn.i] === 0 ? u.inn.i : queenTiles(c)[2]; c.rev.brood.push({sp:u.larve.sp, t:u.larve.t, home:false, i, car:null}); faText(u,'Larve gerettet!','#b8f07a'); u.larve = null; } }

// ---- Einmal je Schritt: Kugel, Beben, Gräber, Gefallene, Heimruf
const faStumm = c => { if (!faAn() || c.rally || !c.rev.waveOn || G.t-(c.rev.fundT ?? -99) > 25) return false; if (c.stS !== G.steps){ c.stS = G.steps; c.stL = G.bugs.some(b => b.singt && b.hp > 0 && !b.geht); } return c.stL; };
const faRuft = c => faAn() && c.rev.heimT > G.t;
function faTot(x,y){ if (!faAn()) return; const L = G.tote || (G.tote = []); L.push({x,y,t:G.t,a:Math.random()*6.283}); if (L.length > 24) L.shift(); }
function faStep(c,dt){ if (!faAn()) return; const g = G, R = c.rev; faZieht(c,dt); faBebt(c); if (g.wolk && g.wolk.length && g.t-g.wolk[0].t > 2.4) g.wolk.shift();
  if (g.steps%30) return; if (g.tote) g.tote = g.tote.filter(f => g.t-f.t < 60 && !c.ants.some(a => !a.inn && !a.dead && g.t-f.t > 3 && faD(a,f) < 16));
  if (g.graeb && g.graeb.length) for (const q of g.graeb.slice()){ const n = c.ants.filter(a => !a.inn && !a.dead && a.task === 'kampf' && faD(a,q) < 44).length; if (n) q.hp -= .5*n; if (q.hp <= 0){ g.graeb.splice(g.graeb.indexOf(q),1); fxDust(q.x,q.y,10,12); toast('Das Grab ist zerstört, bevor etwas schlüpfen konnte.','good'); if (c.rally && Math.hypot(c.rally.x-q.x,c.rally.y-q.y) < 30) c.rally = null; }
    else if (g.t >= q.t){ g.graeb.splice(g.graeb.indexOf(q),1); const n0 = fnNest(q,'toten')[0], m = g.opts.level > 35 ? 3 : 2; for (let i=0;i<m;i++){ const b = addBug(n0 ? n0 : {k:'toten',T:q.T,x:q.x,y:q.y}); b.x = q.x+(i-.5)*9; b.y = q.y; if (!n0) b.n = null; b.od = 9999; b.raid = 60; b.wave = false; } fxDust(q.x,q.y,14,14); toast('Aus dem Grab sind neue Totengräber geschlüpft. Sie laufen auf dein Nest zu!','danger'); } }
  if (g.opts.level > 5) for (const n of g.nests){ n.wT = (n.wT ?? g.t); if (g.t-n.wT > 240){ n.wT = g.t; if (n.T < fnStufe().T-1 && g.t-n.lastHit > 60){ n.T++; const m = nestHp(n.k,n.T); n.hp += m-n.maxHp; n.maxHp = m; if (seen(n.x,n.y)) fxDust(n.x,n.y,14,24); } } }
  if (R.waveOn && !R.feig && g.opts.level > 5 && R.tn > 5){ const l = g.bugs.filter(b => b.wave && b.hp > 0), k = l.length+R.inv.filter(u => u.wave).length; if (k && k < R.tn*.34){ R.feig = 1; const f = l.filter(b => !b.king && !b.geht && !b.tarn && faD(b,c) > 60); if (f.length && wuerfel(R.wz || 1,R.wave+400) < .55){ f.forEach(b => { b.flucht = 1; }); faSag('feig','Der Rest des Trupps flieht zu seinem Nest.','good',5); } } }
}
// ---- Antippen: draußen (Weltmaß) und im Nest (Block)
function faTipp(p){ if (!faAn()) return false; const c = faVolk(), R = c.rev, g = G;
  if (R.kugel && Math.hypot(p.x-c.x,p.y-c.y) < 34){ R.kugel.ruf = 1; toast('Alle ziehen an der Kugel!','good'); return true; }
  const b = g.bugs.filter(b => b.hp > 0 && !(b.raus > g.t) && (b.tarn || b.liegt > g.t || b.k === 'lauf' && b.wave || b.k === 'libelle' && b.wave) && seen(b.x,b.y)).sort((x,y) => faD(x,p)-faD(y,p))[0]; if (b && faD(b,p) < b.r+26){
    if (b.tarn){ faEnttarnt(b,true); return true; } if (b.liegt > g.t){ b.mark = 1; faText(b,'Weiterbeißen!','#b8f07a'); sfx('good',.3); return true; } faHeimruf(c); return true; }
  const q = (g.graeb || []).find(q => faD(q,p) < 30); if (q){ c.rally = {x:q.x, y:q.y, col:null}; toast('Deine Kriegerinnen laufen zum Grab.','good'); return true; } return false; }
function faHeimruf(c){ c.rev.heimT = G.t+25; fxRing(c.x,c.y,'#ffe9a0'); toast('Alle Sammlerinnen rennen ins Nest und warten dort 25 Sekunden.','good'); sfx('click',.3); }
function faTippU(p){ if (!faAn()) return false; const c = faVolk(), R = c.rev, i = p.y*NW+p.x; if (R.kugel && tdist(i,ENT0()) <= 1){ R.kugel.ruf = 1; toast('Alle ziehen an der Kugel!','good'); return true; }
  const u = R.inv.find(u => u.hp > 0 && (u.tarn || u.liegt > G.t) && (u.inn.i === i || u.inn.j === i || tdist(u.inn.i,i) <= 1)); if (u){ if (u.tarn) faEnttarnt(u,true); else { u.mark = 1; faText(u,'Weiterbeißen!','#b8f07a'); } return true; }
  const e = (R.beben || []).find(e => tdist(e.i,i) <= 1); if (e){ e.ruf = 1; toast('Deine Kämpferinnen warten an der bebenden Stelle.','good'); return true; } return false; }
const faPosten = c => { const e = faAn() && (c.rev.beben || []).find(e => e.ruf); return e ? e.i : -1; };
// ---- Speichern: was der Spielstand sonst vergisst
const faPack = () => { const c = faVolk(), R = c && c.rev, g = G; return R ? {k:R.kugel ? [r1(R.kugel.hp),r1(R.kugel.m),R.kugel.ruf] : 0, b:(R.beben || []).map(e => [e.k,e.T,r1(e.hp),e.m,e.i,r1(e.t),e.ruf]), g:(g.graeb || []).map(q => [r1(q.x),r1(q.y),r1(q.t),q.T,r1(q.hp)]), p:g.fnP || null, w:g.nests.map(n => r1(n.wT ?? g.t))} : null; };
function faUnpack(d){ const g = G; g.graeb = []; g.tote = []; if (!d) return; g.graeb = (d.g || []).map(q => ({x:q[0],y:q[1],t:q[2],T:q[3],hp:q[4]})); g.fnP = Array.isArray(d.p) ? d.p.filter(k => FAT[k]) : null; (d.w || []).forEach((t,i) => { if (g.nests[i]) g.nests[i].wT = t; }); g.faLad = {k:d.k,b:d.b}; }
function faUnpackRev(c){ const d = G.faLad; if (!d) return; G.faLad = null; if (d.k) c.rev.kugel = {hp:d.k[0],m:d.k[1],ruf:d.k[2],t:G.t}; c.rev.beben = (d.b || []).filter(e => INSECTS[e[0]]).map(e => ({k:e[0],T:e[1],hp:e[2],m:e[3],i:e[4],t:e[5],ruf:e[6]})); }
