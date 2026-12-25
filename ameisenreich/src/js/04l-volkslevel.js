// ---------- Volkslevel (1 bis 50) über EXP und Sterne je Story-Level. Zwei getrennte Zähler: cards.vl (Volk) und cards.won (Geschichte). Zahlen: tools/geschichte/exp.py ----------
const VL_MAX = 50, volkLv = () => cards.vl, expBed = n => 100+20*(n-1);
const EXPT = {sieg:.7, stern:.1, duell:.1, neu:.06, aufgabe:.05, niederlage:.04, nochmal:.04, modus:.12};   // Anteil am Bedarf des genannten Levels
// Zielzeit je Story-Level in Minuten für den dritten Stern, gemessen mit tools/revier-bot.mjs
const PAR = [10,9,11,8,26,15,14,8,7,12,18,12,14,10,10,10,16,7,13,9,18,18,10,9,17,11,13,18,12,22,9,6,11,12,21,17,15,16,13,21,16,13,10,10,16,16,21,20,30,17];
const parT = i => (PAR[i] || 14)*60+(STORY[i].allein ? 90 : 0);
const STERNE = [['Königin fast unverletzt','mindestens 70 % Leben'],['Wenig Verluste','höchstens jede vierte Ameise verloren'],['Schnell','']];
function sterneVon(){ const c = G.colonies[0], i = G.opts.level; return [(G.minHp ?? c.hp/c.maxHp) >= .7, c.st.lost <= Math.max(2,(c.st.born+6)*.25), G.t <= parT(i)]; }
const sternN = i => { const v = (cards.st || {})[i] || 0; return (v&1)+(v>>1&1)+(v>>2&1); };
// Was mit einem neuen Volkslevel aufgeht, für die Meldung
function volkNeu(von,bis){
  const o = []; for (let n=von+1;n<=bis;n++){ for (const k in RQ) if (RQ[k].ab === n && !cards.kq.includes(k)) o.push(QUEENS[k].n+' (Königin)'); if (ERB_AB.indexOf(n) > 0) o.push((ERB_AB.indexOf(n)+1)+'. Erbstück der Königin'); if (PLATZ.includes(n)) o.push('Kartenplatz '+(4+PLATZ.filter(p => p <= n).length)); for (const k in AUFAB) if (AUFV[k] && AUFAB[k] === n && AUFN[k]) o.push(AUFN[k]); }
  return o;
}
// f = Anteil, von welchem Level aus gerechnet wird (bez), sonst das eigene. Liefert {exp, von, bis, neu}
function expPlus(f, bez, still){
  const von = cards.vl, exp = Math.max(1,Math.round(f*expBed(bez || von))); if (cards.vl < VL_MAX) cards.exp += exp;
  while (cards.vl < VL_MAX && cards.exp >= expBed(cards.vl)){ cards.exp -= expBed(cards.vl); cards.vl++; } if (cards.vl >= VL_MAX) cards.exp = 0;
  const r = {exp, von, bis:cards.vl, neu:volkNeu(von,cards.vl)}; saveCards();
  if (!still && r.bis > von) toast('Volkslevel '+r.bis+' erreicht'+(r.neu.length ? ': '+r.neu.join(', ') : ''),'good');
  return r;
}
function volkBis(n){ if (n > cards.vl){ cards.vl = Math.min(VL_MAX,n); cards.exp = 0; saveCards(); } }
const expTeil = () => cards.vl >= VL_MAX ? 1 : cards.exp/expBed(cards.vl);
const sternBild = (n,z=3) => `<span class="stern" aria-label="${n} von ${z} Sternen">${Array.from({length:z},(_,i) => `<i class="${i < n ? 'an' : ''}">${sym('star')}</i>`).join('')}</span>`;
// Abschluss eines Story-Levels: EXP und Sterne buchen, HTML für die Endtafel
function expEnde(won, first){
  const i = G.opts.level, alt = (cards.st || (cards.st = {}))[i] || 0; let f = 0, S = [false,false,false], neuS = 0;
  if (won){ S = sterneVon(); const m = S.reduce((a,b,j) => a|(b ? 1<<j : 0),0); neuS = [0,1,2].filter(j => (m>>j&1) && !(alt>>j&1)).length; cards.st[i] = alt|m; f = (first ? EXPT.sieg : EXPT.nochmal)+neuS*EXPT.stern; } else f = G.t > 120 ? EXPT.niederlage : 0;
  const p0 = expTeil(), r = f ? expPlus(f, won ? i+1 : 0, true) : {exp:0,von:cards.vl,bis:cards.vl,neu:[]}, p1 = expTeil();
  return {r, html:(won ? `<div class="est">${S.map((s,j) => `<span class="${s ? 'an' : ''}" style="animation-delay:${.2+j*.25}s">${sym('star')}<b>${STERNE[j][0]}</b><small>${j === 2 ? 'unter '+fmtT(parT(i)) : STERNE[j][1]}</small></span>`).join('')}</div>` : '')
    +`<div class="expb"><b>Volkslevel ${r.bis}</b><i><u style="--a:${r.bis > r.von ? 0 : Math.round(p0*100)}%;--b:${Math.round(p1*100)}%"></u></i><span>${r.exp && cards.vl < VL_MAX ? '+'+r.exp+' EXP' : ''}</span></div>${r.bis > r.von ? `<p class="auf">Aufgestiegen!${r.neu.length ? ' Neu: '+r.neu.join(', ') : ''}</p>` : ''}`};
}
PRUEF_FRUEH.push(['Volkslevel','EXP zählt richtig hoch und endet bei 50', () => { const a = {vl:cards.vl, exp:cards.exp}; try { cards.vl = 1; cards.exp = 0; for (let k=0;k<900;k++) expPlus(.1,0,true); if (cards.vl !== 50 || cards.exp) throw Error('Level '+cards.vl); } finally { Object.assign(cards,a); saveCards(); } }]);
