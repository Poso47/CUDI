// ---------- Wirkung im Level: Kräfte der Kreuzungen (WIE × WAS), 16 Mutationen, Erbgut von besiegten Feinden ----------
const KX = {ruhe:{ant:5, w:9, t:8, s:8, o:6, h:7, z:2, b:6, m:4, k:18, g:5}, weit:{w:6, h:5, b:3}};
const kxB = (a,k) => G.t-((a.kx = a.kx || {})[k] ?? -99);
function kxWas(c,a,l,K){   // was die Kraft bewirkt. l = getroffene Feinde
  for (const w of K.was) switch (w){
    case 'ant': for (const o of kArt(c,a,3,o => o.task === 'kampf' || o.task === 'wache')){ o.cd = 0; o.wut = G.t+1.2*K.f; } kFx(c,a,'ring',.9,'#ff9a5a'); break;
    case 'w': for (const e of l){ e.ven = Math.max(e.ven || 0,4*K.f); e.venA = a; kFx(c,e,'gift',1.2,'#9be05a'); } break;
    case 't': for (const e of l){ e.leim = 4*K.f; if (!e.inn) e.kleb = Math.max(e.kleb || 0,1.5*K.f); kFx(c,e,'leim',3,'#e9d9a0'); } break;
    case 's': for (const e of l){ kStarr(e,1.2*K.f); kZurueck(c,e,K.f < 1 ? 1 : 2); kFx(c,e,'text',1,'!'); } break;
    case 'o': for (const e of l) kStarr(e,2.6*K.f); kFx(c,a,'ring',.7,'#ffd24a'); break;
    case 'h': for (const e of l){ kStarr(e,2*K.f); e.umg = G.t+(kBoss(e) ? 1 : 2.4)*K.f; kFx(c,e,'text',1,'Umgekippt!'); } break;
    case 'z': a.hp = Math.min(a.maxHp,a.hp+a.maxHp*.14*K.f*Math.min(3,l.length)); kFx(c,a,'plus',.9,'#ff6a7a'); for (const e of l) kSchaden(c,a,e,revDmg(a)*.5*K.f); break;
    case 'b': for (const e of l){ kSchaden(c,a,e,revDmg(a)*1.1*K.f); kFx(c,e,'puff',.8,'#ff7a2a'); } break;
    case 'm': if (l[0]){ kSchaden(c,a,l[0],revDmg(a)*2*K.f); kFx(c,l[0],'text',1,'Volltreffer!'); } break;
    case 'k': for (const o of [a,...kArt(c,a,1.5,() => true)].slice(0,4)) o.schi = Math.max(o.schi || 0,K.f < 1 ? 1 : 2); kFx(c,a,'ring',1,'#a8dcff'); break;
    case 'g': for (const e of l) kZurueck(c,e,Math.max(1,Math.round(3*K.f))); kFx(c,a,'ring',.5,'#e8dcc6'); break;
  } }
const kxUm = (c,e,r) => (e.inn ? c.rev.inv.filter(u => u.hp > 0 && !u.done && !u.gone && u.inn && tdist(u.inn.i,e.inn.i) <= r) : G.bugs.filter(b => b.hp > 0 && !b.z && Math.hypot(b.x-e.x,b.y-e.y) <= 14+r*22)).slice(0,6);
function kxLos(c,a,wie,l){ if (!l.length || e0wild(l) || kxB(a,'k') < KX.ruhe[wie]) return false; a.kx.k = G.t; kxWas(c,a,l,NATUR[a.sp].kr); return true; }
const e0wild = l => l.some(e => e.z);
let kxIn = false;   // Kräfte lösen keine weiteren Kräfte aus
function zuTreffer(c,a,e,dmg){   // sie trifft einen Feind (drinnen oder draußen)
  if (kxIn || !isG(a.sp) || e.z) return; kxIn = true; try {
    const N = NATUR[a.sp], m = zuMut(a.sp), K = N.kr;
    if (K) switch (K.wie){
      case 'ant': if (kArt(c,a,2,o => o.sp === a.sp).length >= 2) kxLos(c,a,'ant',kxUm(c,e,1)); break;
      case 'o': if (kxB(a,'k') >= KX.ruhe.o) kStarr(e,1.5); kxLos(c,a,'o',[e]); break;
      case 'm': if (G.t-(a.kxL ?? -99) > 4) kxLos(c,a,'m',kxUm(c,e,1)); break;
      case 'g': if (kxB(a,'k') >= KX.ruhe.g) kZurueck(c,e,1); kxLos(c,a,'g',[e]); break; }
    a.kxL = G.t; if (e.hp > 0){
      if (m === 1) kSchaden(c,a,e,dmg*.2); if (m === 12){ e.ven = Math.max(e.ven || 0,2.5); e.venA = a; if (kxB(a,'g') > 3){ a.kx.g = G.t; kFx(c,e,'puff',.7,'#ff6a1a'); } }
      if (m === 14 && kxB(a,'r') > 10){ a.kx.r = G.t; const w = ['w','t','s','h','b','k'][(rnd()*6)|0]; kxWas(c,a,[e],{was:[w], f:.7}); } }
    if (m === 5) a.zeig = G.t+2.5;
  } finally { kxIn = false; } }
function zuBiss(a,d){   // sie wird gebissen. Rückgabe: Schaden, der ankommt
  if (a.schi > 0){ a.schi--; d *= .35; if (a.c.isPlayer) kFx(a.c,a,'ring',.4,'#a8dcff'); } if (!isG(a.sp)) return d;
  const c = a.c, e = kVon, m = zuMut(a.sp), K = NATUR[a.sp].kr; if (m === 2) d *= .72; if (kxIn) return d; kxIn = true; try {
    if (e && e.hp > 0 && !e.z){ if (m === 4) kSchaden(c,a,e,d*.35+1); if (m === 10) kSchaden(c,a,e,d*.7+1); if (m === 11){ e.ven = Math.max(e.ven || 0,4); e.venA = a; }
      if (K && K.wie === 'z') kxLos(c,a,'z',[e]); if (K && K.wie === 't') kxLos(c,a,'t',kxUm(c,e,1)); }
    if (K && K.wie === 'k' && a.hp-d < a.maxHp*.4 && kxB(a,'k') >= KX.ruhe.k){ a.tot = G.t+1.6; kxLos(c,a,'k',kNahe(c,a,2)); return 0; }
  } finally { kxIn = false; } return d; }
function zuSieg(c,a,o,boss){   // ein Feind ist besiegt: Erbgut (ab der Zucht) und Mutationen
  if (a && isG(a.sp)){ const m = zuMut(a.sp); if (m === 13) a.uns = G.t+4; const f = m === 3 ? 3 : m === 15 ? 5 : 0; if (f && c.rev) o.inn && c.nest.t[o.inn.i] === 0 ? beute(c,o.inn.i,f,0) : rein(c,f,0,'carcass'); }
  if (!c.isPlayer || !c.rev || G.demo || G.opts.mode !== 'story' && !elAn() || cards.vl < AUFAB.zucht) return; const gold = a && isG(a.sp) && zuMut(a.sp) === 15 ? 2 : 1, T = Math.max(0,Math.min(3,(o.T || 0)));
  if (!boss && rnd() >= ZU.fund*gold) return; let x = rnd()*100, r = 0; const W = ZU.tier[boss ? 3 : T]; while (r < 3 && x >= W[r]) x -= W[r++]; if (boss) r = Math.max(1,r); const E = c.st.erb || (c.st.erb = [0,0,0,0]); E[r]++; kFx(c,o.inn || o.x !== undefined ? o : a || o,'text',1.6,'+1 Erbgut '+RAR[r].s); }
function zuVolk(c){   // alle 6 Schritte: Kräfte, die von selbst losgehen, Licht und Tarnung
  if (kxIn || !c.rev) return; const R = c.rev; if (!R.deck.some(isG)) return; kxIn = true; try { for (const a of c.ants){ if (a.dead || !isG(a.sp) || a.tot > G.t) continue; const K = NATUR[a.sp].kr, m = zuMut(a.sp);
    if (K && kxB(a,'k') >= (KX.ruhe[K.wie] || 99)) switch (K.wie){
      case 'w': case 'b': { const l = kNahe(c,a,KX.weit[K.wie]).filter(e => !e.z), e = kStark(l); if (e){ kFx(c,e,'ring',.7,K.wie === 'w' ? '#ffb347' : '#ffe58a'); kxLos(c,a,K.wie,kxUm(c,e,1)); } } break;
      case 's': { const l = kNahe(c,a,1.4).filter(e => !e.z); if (l.length){ kxLos(c,a,'s',l.slice(0,5)); a.uns = G.t+1.5; } } break;
      case 'h': if (a.inn){ const l = R.inv.filter(e => e.hp > 0 && !e.done && !e.gone && e.inn.t >= 0 && tdist(e.inn.i,a.inn.i) <= KX.weit.h && tdist(e.inn.i,a.inn.i) > 1), e = l.sort((p,q) => tdist(q.inn.i,a.inn.i)-tdist(p.inn.i,a.inn.i))[0]; if (e){ dropBrood(c,a); a.inn = {i:e.inn.i, j:e.inn.i, t:1}; kxLos(c,a,'h',kxUm(c,e,1)); } } else { const e = kNahe(c,a,4).filter(e => !e.z)[0]; if (e && !blocked(e.x,e.y)){ a.x = e.x; a.y = e.y; fxDust(a.x,a.y,6,8); kxLos(c,a,'h',kxUm(c,e,1)); } } break; }
    if (m === 8 && a.inn) for (const e of kNahe(c,a,3)) e.licht = G.t+.6; } } finally { kxIn = false; } }
const zuWeg = a => zuMut(a.sp) === 5 && !(a.zeig > G.t);   // Geisterweiß: übersehen, bis sie zubeißt
const zuFlug = e => !e.inn && e.sp !== undefined && zuMut(e.sp) === 9;   // Flügel: Steine und Wasser halten sie draußen nicht auf
const zuPlus = e => e.licht > G.t ? 1.3 : 1;
function zuErbEnde(c){ const E = c.st.erb; if (!E || c.st.erbOk || !E.some(n => n > 0)) return ''; c.st.erbOk = 1; cardT.pull(); E.forEach((n,i) => { cards.erb[i] += n; }); saveCards(); return E.map((n,i) => n ? `<b style="color:${RAR[i].c}">${n} ${RAR[i].s}</b>` : '').filter(Boolean).join(' '); }
PRUEF_FRUEH.push(['Zucht','Baupläne, Werte, Kräfte', () => { let n = 0; const A = Object.keys(NATUR).filter(zuRein); for (const a of A) for (const b of A) if (zuVerwandt(a,b)) for (const w of [0,1,2]){ const g = zuPruef({a,b,w,v:[0,2,3],f:-1,m:(n%17)-1,r:3,n:''}), {S,N} = zuBau(g); n++; if (!g || !S.n || !(N.hp > 0 && N.dmg > 0 && N.spd > 0 && N.cost > 0) || !N.auf.length || !ZWIE[N.kr.wie] || N.hp > 700 || N.dmg > 90) throw Error(a+' × '+b+' '+w+' '+N.hp+' '+N.dmg); if (zuId(zuPruef(JSON.parse(JSON.stringify(g)))) !== zuId(g)) throw Error('Bauplan ändert sich beim Speichern'); } for (const q of [null,{},{a:'x'},{a:'lasius',b:'z1'},{a:'lasius',b:'<b>'}]) if (zuPruef(q)) throw Error('falscher Bauplan angenommen'); if (n < 500) throw Error('nur '+n+' Paare'); }]);
