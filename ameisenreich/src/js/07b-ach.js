// ---------- Erfolge: zwölf Trophäen, bleiben auf dem Gerät gespeichert ----------
// n = Stand, z = Ziel, nek = Nektar einmalig (nur die vier schwersten)
const ACH_NEK = 100;
const cleanTat = s => { const o = {dig:0, volk:0, haus:0, heil:0, duell:0, raub:0, zahm:0, larve:0, linie:0}; for (const k in o) if (s && Number.isFinite(s[k])) o[k] = Math.max(0,Math.min(1e7,Math.floor(s[k]))); return o; };
const TAT = store.safe('ameisenreich.taten.v1', cleanTat);
const tatT = store.teil('ameisenreich.taten.v1', TAT, cleanTat, (n,b,a,m) => { for (const k of ['volk','haus']) n[k] = Math.max(a[k],m[k]); return n; });   // Bestwerte nie zusammenzählen
const BOSSL = () => STORY.map((L,i) => /^(Prüfung|Finale)/.test(L.n) ? i : -1).filter(i => i >= 0);
const ACH = [
  {id:'ei',    n:'Aus einem Ei',     z:50,   s:() => TAT.volk,  t:'50 Ameisen in einer Runde', k:'Ameisen in einer Runde'},
  {id:'maul',  n:'Maulwurf',         z:1000, s:() => TAT.dig,   t:'1000 Blöcke gegraben', k:'Blöcke gegraben'},
  {id:'haus',  n:'Volles Haus',      z:6,    s:() => TAT.haus,  t:'6 Reviere in einem Nest', k:'Reviere in einem Nest'},
  {id:'heil',  n:'Kein Kratzer',     z:10,   s:() => TAT.heil,  t:'10 Siege, Königin heil', k:'Siege, Königin heil'},
  {id:'boss',  n:'Bossjägerin',      z:7,    s:() => BOSSL().filter(i => i < cards.won).length, t:'7 Bosse besiegt', k:'Bosse besiegt', nek:1},
  {id:'duell', n:'Duellheldin',      z:25,   s:() => TAT.duell, t:'25 Duelle gewonnen', k:'Duelle gewonnen'},
  {id:'raub',  n:'Splitterdiebin',   z:1,    s:() => TAT.raub,  t:'alle 6 in einem Raub', k:'alle 6 in einem Raub'},
  {id:'zahm',  n:'Bändigerin',       z:10,   s:() => TAT.zahm,  t:'10 Insekten gezähmt', k:'Insekten gezähmt'},
  {id:'larve', n:'Überraschungsei',  z:1,    s:() => TAT.larve, t:'eine legendäre Larve', k:'eine legendäre Larve', nek:1},
  {id:'linie', n:'Eigene Linie',     z:1,    s:() => Math.max(TAT.linie, cards.zu.some(g => g.v.length >= ZU.gen) ? 1 : 0), t:'Art in 3. Generation', k:'Art in 3. Generation'},
  {id:'hof',   n:'Hofstaat',         z:15,   s:() => Object.keys(RQ).filter(k => qFree(k)).length, t:'alle 15 Königinnen', k:'Königinnen', nek:1},
  {id:'herz',  n:'Das Bernsteinherz', z:50,  s:() => cards.won, t:'Geschichte geschafft', k:'Geschichte', nek:1},
];
const achDone = store.get('ameisenreich.ach') || {};
const achStand = a => { try { return Math.min(a.z,a.s() || 0); } catch(e){ return 0; } };
function achGive(a){
  const da = store.get('ameisenreich.ach'); if (da) for (const k in da) achDone[k] = achDone[k] || da[k];   // anderes Fenster war schneller
  if (achDone[a.id]) return;
  achDone[a.id] = Date.now(); store.set('ameisenreich.ach', achDone); if (a.nek) nektar(ACH_NEK,'Erfolg '+a.n);
  toast('Trophäe: '+a.n+(a.nek ? ' · +'+ACH_NEK+' Nektar' : ''),'good'); sfx('good',.4);
}
const achPruef = () => { for (const a of ACH) if (!achDone[a.id] && achStand(a) >= a.z) achGive(a); };
function tat(k,n = 1,best = false){   // zählt eine Tat, best = nur der höchste Wert zählt
  if (best ? n <= TAT[k] : n <= 0) return; tatT.pull(); TAT[k] = best ? Math.max(TAT[k],n) : TAT[k]+n; tatT.save(); achPruef();
}
function achCheck(){   // einmal je Sekunde im laufenden Spiel
  const g = G; if (!g || g.demo || g.over) return; const c = g.colonies[0]; if (!c || !c.isPlayer) return;
  tat('volk',c.ants.filter(a => !a.gast && !a.dead).length,true); if (c.rev) tat('haus',revArten(c.rev.deck).filter(sp => rvReady(c,sp)).length,true);
}
const achHeil = () => { if (G.minHp >= .999) tat('heil'); };
function renderAch(){
  achPruef(); const da = ACH.filter(a => achDone[a.id]).length; $('achCount').textContent = $('achN').textContent = da+' von '+ACH.length+' geschafft';
  // drei Reihen aus je zwei Erdstufen, leicht versetzt
  const P = [[20,60,386],[418,66,398],[30,162,392],[432,157,376],[14,264,398],[420,268,398]];
  $('achList').innerHTML = `<div class="bu erfb">${P.map(([x,y,w],r) => `<div class="w" style="${tuP(x,y-56,w,106)}">${tuB('erfst'+(r%3+1),-4,46,w+8,60)}${[0,1].map(i => { const a = ACH[r*2+i], f = !!achDone[a.id], n = achStand(a), m = w*(i ? .745 : .265)+[0,4,-5][r%3];
    return `<span class="erf${f ? ' ok' : ''}" role="img" aria-label="${a.n}: ${f ? a.t+', geschafft' : a.k+', '+n+' von '+a.z}">${tuB('erf_'+a.id,m-62,-7,124,63.4)}${a.nek && !f ? tuB('tropfen',m+56,14,17,23)+tuW(ACH_NEK,m+86,26,14) : ''}</span>${tuW(a.n,m,67,17,f ? 'erg' : '')}${tuW(f ? a.t : a.z > 1 ? a.k+' '+tsd(n)+'/'+tsd(a.z) : a.k,m,86,12)}`; }).join('')}</div>`).join('')}</div>`;
}
