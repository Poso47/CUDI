// ---------- Königin in der Geschichte und im Duell: Fähigkeit und Wachstum ----------
const QST = ['Jungkönigin','Nestkönigin','Volkskönigin','Reichskönigin','Urkönigin'];
// Vier Teile lassen sie wachsen, die Stufe ist ihr Durchschnitt. ab = Schwelle für Stufe 1 bis 5
const QTEIL = [
  {n:'Volk', ab:[0,15,30,50,80],    v:c => c.ants.length},
  {n:'Reviere', ab:[0,1,2,3,5],        v:c => c.rev.deck.filter(sp => isR(sp) && rvReady(c,sp)).length},
  {n:'Vorrat', ab:[0,60,150,300,500], v:c => Math.floor(Math.max(0,c.food))},
  {n:'Wehr', ab:[0,5,12,24,40],     v:c => c.ants.filter(WEHR).length},
];
const WEHR = a => a.task === 'kampf' || a.task === 'wache' || a.task === 'patrouille';
const qTeil = (c,T) => { const v = T.v(c); return {v, st:T.ab.filter(q => v >= q).length}; };
const qSt = c => (c.rev && c.rev.qst) || 1;
const qRech = c => Math.floor(QTEIL.reduce((s,T) => s+qTeil(c,T).st,0)/4);
function qWachs(c){   // sie schrumpft in einer Runde nie wieder
  const s = qRech(c), a = qSt(c); if (s <= a) return; c.rev.qst = s; if (!c.isPlayer || G.demo) return;
  const q = c.chambers[0]; c.rev.qstT = G.t; sfx('good',.5);
  toast('Deine Königin ist gewachsen: '+QST[s-1]+'.'+(G.opts.level >= 3 ? ' '+RQ[c.qKey].f+' wirkt jetzt stärker.' : ''),'good');
}
// Wirkung der Königin k, wächst gleichmäßig mit ihrer Stufe. 0, wenn eine andere regiert
const qKr = (c,k,an=true) => an && c.rev && c.qKey === k ? RQ[k].w[0]+(RQ[k].w[1]-RQ[k].w[0])*(qSt(c)-1)/4 : 0;
const qZahl = (k,st) => { const w = RQ[k].w, v = (w[0]+(w[1]-w[0])*(st-1)/4)*100; return String(Math.round(v*2)/2).replace('.',','); };
const qNah = (c,i) => queenTiles(c).some(q => tdist(q,i) < 5);
const qVoll = c => { if (c.qKey !== 'sun') return false; if (!(c.qvT > G.t)){ c.qvT = G.t+1; c.qv = c.food >= revStore(c)*.5; } return c.qv; };
const qSicht = () => { const c = G.colonies[0]; return c ? 1-qKr(c,'shadow') : 1; };
function qTempo(a){ const c = a.c; let m = 1; if (!a.inn && a.task === 'sammeln') m += qKr(c,'runner'); if (!a.inn && a.task === 'sammeln') m += duMehr(c,'f'); if (WEHR(a)) m += duMehr(c,'s'); if (c.rev.inv.length && WEHR(a)) m += qKr(c,'scent'); if (c.qKey === 'sun') m += qKr(c,'sun',qVoll(c)); return m+qeTempo(a); }
function qSchutz(a,d){   // eine eigene Ameise wird gebissen
  const c = a.c; if (!c || !c.rev || d <= 0) return d; d = qeSchutz(a,d); if (!d) return 0;
  if (a.neu !== undefined){ if (G.t-a.neu < 60) d *= 1-qKr(c,'armor'); a.neu = undefined; }
  const s = qKr(c,'stars'); if (s && !a.stern && a.hp-d < a.maxHp*.35){ a.stern = 1; d = Math.max(0,d-a.maxHp*s); if (a.inn) a.hitT = G.t; else { fxRing(a.x,a.y,'#fff2b0'); fxRing(a.x,a.y,'#a8b0ff'); } }
  const g = qKr(c,'venom'), e = kVon; if (g && e && !e.z && !WEHR(a) && e.hp > 1){ e.hp = Math.max(1,e.hp-d*g); if (!a.inn) fxHit(e.x,e.y,'#c8f02a'); }
  return d;
}
