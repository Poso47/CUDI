// ---------- Feindnester: jeder Trupp kommt aus einem Nest, sucht den Hügel und hat eigene Ziele ----------
// Zerstörte Nester entstehen später an anderer Stelle neu. Gewarnt wird erst, wenn die Feinde den Hügel gefunden haben.
const FN = {max:3, kap:.5, neu:[170,290], fund:430, raus:.16, glueck:.15, f:[.75,1.4]};
const fnAn = () => !!(G && G.cfg.story && (G.opts.mode === 'story' || elAn()) && !G.demo);
// Wer in diesem Level draußen wohnt, würfelt fnBesetzung (04q-feindart.js). n.zu = zählt nicht als Ziel und überfällt nicht zusätzlich
function fnStart(g,R){
  const L = g.cfg.story; if (g.opts.mode !== 'story' || g.demo || !L.waves) return;
  g.fnP = fnBesetzung(L,g.opts.level,R); const max = fnStufe(g.opts.level).nest;
  for (const k of g.fnP) if (INSECTS[k].nest && g.nests.length < max && !g.nests.some(n => n.k === k)) fnSetz(k,R);
}
function fnSetz(k,R){ const p = nestSpot(R); if (!p) return null; const n = addNest(k,p.x,p.y,Math.min(insT(),fnStufe(G.opts.level).T-1),true); return n; }
function fnWeg(n){ if (fnAn()) (G.nestNeu = G.nestNeu || []).push({k:n.k, zu:n.zu ? 1 : 0, t:G.t+(FN.neu[0]+rnd()*(FN.neu[1]-FN.neu[0]))*(elAn() ? 5 : 1)}); }
function fnStep(){ const l = G.nestNeu; if (!l || !l.length || G.steps%60) return; for (const w of l.slice()) if (G.t >= w.t){ l.splice(l.indexOf(w),1); const n = fnSetz(w.k,rnd); if (n) n.zu = true; else { w.t = G.t+30; l.push(w); } } }
const fnNest = (c,k) => G.nests.filter(n => n.k === k && !n.gone).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));
// ---- Stärke nach Spieler: Kraft des Volks gegen die Kraft, die in diesem Level zu dieser Zeit üblich ist
function fnKraft(c){ let s = 0; for (const a of c.ants) if (!a.dead && !a.gast) s += (a.task === 'kampf' || a.task === 'wache' ? 1 : .25)*a.maxHp*NATUR[a.sp].dmg*stF(a.sp); return s; }
function fnMerk(c){ const R = c.rev; if (G.steps%300) return; const k = fnKraft(c); R.kraft = Math.max(k,(R.kraft || 0)*.96); }   // sinkt nur langsam: absichtlich klein bleiben bringt nichts
const fnSoll = (l,t) => { const q = Math.max(0,Math.min(1,(t-240)/360)), a = 620+82*l, b = 3300+300*l; return a*Math.pow(b/a,q); };   // übliche Kraft nach 4 und nach 10 Minuten, gemessen mit revier-bot über Level 2 bis 50 (26.12.)
function fnFaktor(c){ if (!fnAn()) return 1; return Math.max(FN.f[0],Math.min(FN.f[1],Math.sqrt(Math.max(c.rev.kraft || 0,fnKraft(c))/fnSoll(G.opts.level,G.t)))); }
function fnZahl(c,w){ if (!fnAn() || G.opts.level < 2) return w.n; return Math.max(1,Math.round(w.n*fnFaktor(c)*(1-FN.glueck+2*FN.glueck*wuerfel(c.rev.wz || 1,c.rev.wave+170)))); }
// ---- Der Trupp: verlässt das Nest einer nach dem anderen, sucht, findet
const fnTempo = k => 1.5*.8*INSECTS[k].spd;
const fnFrueh = (c,w) => { if (!fnAn()) return 0; const n = fnNest(c,w.k)[0]; return n ? Math.min(60,Math.max(0,Math.hypot(n.x-c.x,n.y-c.y)-FN.fund)/fnTempo(w.k)) : 0; };   // so viel eher bricht er auf, damit er zur geplanten Zeit da ist
function fnTrupp(c,w){   // false = aus keinem Nest, dann wie früher vom Rand
  if (!fnAn()) return false; const R = c.rev, S = fnStufe(G.opts.level), weg = [], l = [];
  for (const q of fnMischung(c,w)){ const o = fnNest(c,q.k); if (o.length) l.push({...q, o}); else if ((G.nestNeu || []).some(x => x.k === q.k)) weg.push(q.k); else l.push({...q, o:null}); }
  if (!l.length){ if (!weg.length) return false; toast('Kein Angriff: Das Nest der '+INSECTS[weg[0]].pl+' ist zerstört.','good'); if (!R.waveOn && !R.marsch) R.waveOk = R.wave; return true; }
  if (l.every(q => !q.o)) return false;
  const VOR = {brech:0, masse:1, dieb:2, stoer:3}, v = q => VOR[FAT[q.k].r] ?? 1; if (S.vorn) l.sort((a,b) => v(a)-v(b));   // Panzer laufen vorn
  let m = 0; const zwei = S.seiten && l.reduce((s,q) => s+q.n,0) > 3;
  for (const q of l){ const n = !q.o ? edgeSpot(c) : q.o.length > 1 && rnd() < .35 ? q.o[1] : q.o[0], a0 = Math.atan2(n.y-c.y,n.x-c.x), dreh = rnd() < .5 ? -1 : 1, V = [];
    for (const s of zwei ? [dreh,-dreh] : [dreh]){ const w2 = a0+s*(zwei ? .7+rnd()*.9 : .35+rnd()*.75), P = {x:c.x+Math.cos(w2)*(FN.fund+60), y:c.y+Math.sin(w2)*(FN.fund+60)}; V.push(P.x > 60 && P.y > 60 && P.x < G.W-60 && P.y < G.H-60 && !blockedR(P.x,P.y,20) ? P : null); }
    const schein = S.schein && FAT[q.k].r === 'masse' ? Math.floor(q.n*.18) : 0, N = q.n+schein;
    for (let i=0;i<N;i++){ const b = faAus(n,q.k,q.T,0), via = V[i%V.length]; b.raus = G.t+(m++)*FN.raus+(S.spaet && i >= N/2 ? 16 : 0); b.via = via && {x:via.x+(rnd()-.5)*60, y:via.y+(rnd()-.5)*60}; if (i >= q.n) b.schein = 1; } }
  R.tn = m; R.feig = 0; R.sold0 = c.ants.filter(a => a.task === 'kampf' || a.task === 'wache').length; R.marsch = true; return true;
}
function fnSuch(b,dt,spd){   // unterwegs: erst zum Suchpunkt, dann zum Hügel. true = Schritt vergeben
  const c = G.colonies[0], R = c.rev, d = Math.hypot(c.x-b.x,c.y-b.y);
  if (R && R.marsch && d < FN.fund) fnFund(c,b);
  if (!b.via || !R || !R.marsch){ b.via = null; return false; }
  if (Math.hypot(b.via.x-b.x,b.via.y-b.y) < 40){ b.via = null; return false; }
  steerTo(b,b.via.x,b.via.y,.18); wander(b,.45); b.ph += spd*dt*.3; bugMove(b,spd*dt); return true;
}
function fnFund(c,b){ const R = c.rev, l = G.bugs.filter(o => o.wave && o.hp > 0); R.marsch = false; R.waveOn = true; reveal(b.x,b.y,3); fxRing(b.x,b.y,'#ff7a5c');
  const Z = {}; for (const o of l) Z[o.k] = (Z[o.k] || 0)+1; const w = Object.keys(Z).sort((x,y) => Z[y]-Z[x]).map(k => anzF(Z[k],k)); R.fundT = G.t;
  toast((w.length > 1 ? w.slice(0,-1).join(', ')+' und ' : '')+w[w.length-1]+(l.length > 1 ? ' haben' : ' hat')+' deinen Hügel gefunden!','danger'); if (!l.some(o => o.k === 'zikade')) alarm('now'); }
const anzF = (n,k) => n+' '+(n > 1 ? INSECTS[k].pl : INSECTS[k].n);
const fnDa = () => G.bugs.filter(b => b.wave && b.hp > 0).length;   // unterwegs, nur gezeigt, wenn der Hügel gefunden ist
// ---- Im Nest: erst Futter, dann Brut, dann Chitin, dann die Königin. Manche halten sich nicht daran, und steht die Königin direkt daneben, geht es gleich auf sie
const FZIEL = ['f','b','c','q'], FNG = {f:7, c:2, nah:2};
function fnZiel(c,k){ const R = c.rev; if (!fnAn() || k === 'spider' || INSECTS[k].beh === 'thief' || k === 'raupe' || k === 'raub') return ''; if (!R.fnL || G.t-(R.fnT ?? -99) > 25) R.fnL = rnd()*.4; R.fnT = G.t; const x = rnd(); return x < .72-R.fnL ? 'f' : x < .86-R.fnL*.5 ? 'b' : x < .92 ? 'c' : 'q'; }
function fnWeiter(u){ u.fz = FZIEL[Math.min(3,FZIEL.indexOf(u.fz)+1)]; u.brut = u.fz === 'b'; }
function fnPlan(c,u){   // hält das Ziel gültig, ohne Lager oder Brut geht es zum nächsten
  if (!u.fz || u.fz === 'q') return; if (qMap(c)[u.inn.i] >= 0 && qMap(c)[u.inn.i] <= FNG.nah){ u.fz = 'q'; u.brut = false; return; }
  for (let k=0;k<3 && u.fz !== 'q';k++){ if (u.fz === 'f' ? zTiles(c,LAGER).length && c.food >= 5 && (u.fr || 0) < FNG.f : u.fz === 'b' ? brutOrte(c).length && !u.bz : zTiles(c,LAGER).length && c.mat.chit >= 1 && (u.cr || 0) < FNG.c) break; fnWeiter(u); }
}
const fnWegZu = (c,u) => { if (u.fz !== 'f' && u.fz !== 'c') return null; const l = zTiles(c,LAGER), m = l.length ? flow(c,'fnl',l) : null; return m && m[u.inn.i] >= 0 ? m : null; };
function fnTun(c,u){   // am Lager: frisst sich satt oder schleppt Chitin weg. true = Schritt vergeben
  if ((u.fz !== 'f' && u.fz !== 'c') || u.inn.t < 1 || !zTiles(c,LAGER).includes(u.inn.i)) return false;
  if (u.cd <= 0){ u.cd = 1.2; u.hitA = G.t; c.lastHit = G.t; const R = c.rev;
    if (u.fz === 'f'){ const k = Math.min(c.food,2+(u.T || 0)*.4); nimm(c,k); u.loot += k; u.fr = (u.fr || 0)+k; } else { const k = Math.min(1,c.mat.chit); c.mat.chit -= k; u.chB = (u.chB || 0)+k; u.cr = (u.cr || 0)+k; }
    if (G.t-(R.lagW ?? -99) > 12){ R.lagW = G.t; toast(u.fz === 'f' ? 'Feinde fressen dein Lager leer!' : 'Feinde plündern dein Chitin!','danger'); alarm('nest'); } }
  return true;
}
