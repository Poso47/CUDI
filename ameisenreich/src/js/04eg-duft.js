// ---------- Königinnenduft: Schwerpunkt des Volks ----------
// Die Königin verteilt drei Dufttropfen auf vier Arbeiten. Ein Tropfen ist der Normalfall, jeder weitere beschleunigt, keiner bremst. Jede Art folgt nur Düften, die zu ihren Aufgaben passen.
const DUFT = {f:{n:'Futter', s:'food', d:'Sammlerinnen'}, g:{n:'Graben', s:'dig', d:'Gräberinnen'}, b:{n:'Brut', s:'brut', d:'Pflegerinnen'}, s:{n:'Schutz', s:'wache', d:'Kämpferinnen und Wachen'}};
const DUFT0 = {f:1, g:1, b:1, s:0}, DUFT_W = .08, DUFT_T = {sammeln:'f', spaehen:'f', speichern:'f', graben:'g', pflegen:'b', kampf:'s', wache:'s', patrouille:'s'};
function duSauber(d){ if (!d || typeof d !== 'object') return {...DUFT0}; let n = 0; const o = {}; for (const k in DUFT0){ const v = d[k]; if (!Number.isInteger(v) || v < 0 || v > 3) return {...DUFT0}; n += o[k] = v; } return n === 3 ? o : {...DUFT0}; }
const duVon = c => c.rev.duft || DUFT0, duMehr = (c,k) => DUFT_W*(duVon(c)[k]-DUFT0[k]);   // Anteil über oder unter normal
function duWahl(a,auf){   // Art mit zwei Aufgaben: der stärkere Duft zieht mehr Tiere an
  const D = duVon(a.c), w = auf.map(t => { const k = DUFT_T[t]; return D[k]-DUFT0[k]+2; }); return w[0] === w[1] ? auf[a.no%2] : auf[(a.no*.6180339)%1 < w[0]/(w[0]+w[1]) ? 0 : 1]; }
function duTipp(c,k){   // Tropfen hierher, er kommt vom stärksten anderen Duft; ist alles hier, zurück auf gleichmäßig
  const D = {...duVon(c)}; if (D[k] >= 3) c.rev.duft = {...DUFT0}; else { const v = Object.keys(D).filter(q => q !== k).sort((a,b) => D[b]-D[a])[0]; D[v]--; D[k]++; c.rev.duft = D; }
  for (const a of c.ants) if (a.sp && c.rev.task[a.sp] === 'beide') revTask(a); }
