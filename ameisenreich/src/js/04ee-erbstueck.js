// ---------- Erbstücke der Königin: Regeln. Ab Volkslevel 40, 44, 48 verbindet sie sich mit einem gezähmten Tier, jede Generation bekommt ein Körperteil ----------
// Gespeichert je Königin als 'kopf-rücken-beine' (Buchstabe der Familie, siehe ZFAM). Zeichnung: 05h-erbstueck.js
const ERB_AB = [40,44,48], ERB_TEIL = {k:'Kopf',r:'Rücken',b:'Beine'}, ERB_PREIS = [[0,6,0,0],[0,0,5,0],[0,0,0,3]], ERB_TAUSCH = [0,4,0,0];
// kleine Hilfe je Teil: Wirkung bei Königinnenstufe 1 und 5, Einheit. Immer unter der Fähigkeit einer Königin
const ERB_W = {
  k:{w:[.03,.07,'% mehr Schaden'], t:[.03,.07,'% langsamer'], s:[.04,.08,'% schneller'], o:[.04,.08,'% weniger Schaden'], h:[.5,.5,'% weitere Sicht'], z:[.05,.12,'% des Schadens als Heilung'], b:[.005,.015,'% Leben je Sekunde'], m:[.4,1,'Sekunden'], k:[.04,.09,'% weniger Schaden'], g:[.06,.14,'% mehr Schaden']},
  r:{w:[.08,.18,'% schneller, 20 Sekunden lang'], t:[.06,.14,'% weiter'], s:[.05,.12,'% kürzere Sicht'], o:[.08,.18,'% weniger Schaden'], h:[.06,.14,'% schneller'], z:[.05,.11,'% der Bisse gehen daneben'], b:[.03,.07,'% schneller'], m:[.03,.07,'% mehr'], k:[.04,.09,'% mehr'], g:[.05,.12,'% mehr']},
  b:{w:[.04,.08,'% schneller'], t:[.05,.1,'% schneller'], s:[.02,.05,'% schneller'], o:[.04,.1,'% schneller'], h:[.02,.05,'% schneller'], z:[.04,.1,'% schneller'], b:[.03,.07,'% schneller'], m:[.8,1.6,'Sekunden'], k:[.04,.1,'% langsamer in engen Gängen'], g:[1,3,'Plätze']}};
const qeTeile = s => { const l = String(s || '').split('-'); return {k:l[0] || '', r:l[1] || '', b:l[2] || ''}; };
const qeText = o => o.k || o.r || o.b ? [o.k,o.r,o.b].join('-') : '';
const qeZahl = s => { const o = qeTeile(s); return !!o.k+!!o.r+!!o.b; };
const qeSauber = (s,max = 3) => { const o = qeTeile(typeof s === 'string' ? s.slice(0,8) : ''); let n = 0; for (const t of ['k','r','b']) if (!Object.hasOwn(ERB_W[t],o[t]) || ++n > max) o[t] = ''; return qeText(o); };
const qePlatz = () => ERB_AB.filter(l => cards.vl >= l).length, qeVon = k => (cards.qe && cards.qe[k]) || '';
const qeWert = (t,f,st) => { const w = ERB_W[t][f]; return w[0]+(w[1]-w[0])*(st-1)/4; };
const qeZeig = (t,f,st) => { const w = ERB_W[t][f], v = qeWert(t,f,st); return String(Math.round((w[2][0] === '%' ? v*100 : f === 'g' ? Math.floor(v) : v)*10)/10).replace('.',',')+' '+w[2]; };
// Wirkung im Spiel: qE(c,'k','w') ist 0, wenn die Königin dieses Teil nicht trägt
const qE = (c,t,f) => { if (!c || !c.qe || !c.rev) return 0; if (!c.qeo || c.qeo.s !== c.qe) c.qeo = {s:c.qe, o:qeTeile(c.qe)}; return c.qeo.o[t] === f ? qeWert(t,f,qSt(c)) : 0; };
// Familien, von denen der Spieler mindestens ein gezähmtes Tier als Karte hat
const qeFam = () => Object.keys(ZFAM).filter(f => Object.keys(cards.c).some(k => isZ(k) && k[0] === f && NATUR[k] && !isG(k)));
function qePreis(q,t){ const o = qeTeile(qeVon(q)); return o[t] ? ERB_TAUSCH : ERB_PREIS[Math.min(2,qeZahl(qeVon(q)))]; }
const qeFrei = (q,t) => !!qeTeile(qeVon(q))[t] || qeZahl(qeVon(q)) < qePlatz();
function qeBinde(q,t,f){   // Bund schließen: true, wenn es geklappt hat
  const o = qeTeile(qeVon(q)); if (!RQ[q] || !qFree(q) || !ERB_TEIL[t] || o[t] === f || !qeFam().includes(f) || !qeFrei(q,t)) return false; const p = qePreis(q,t); if (!zuKann(p)) return false;
  p.forEach((n,i) => { cards.erb[i] -= n; }); o[t] = f; cards.qe[q] = qeText(o); saveCards(); return true;
}
// Tempo eigener Ameisen
function qeTempo(a){ const c = a.c; if (!c.qe) return 0; let m = 0;
  if (a.task === 'kampf') m += qE(c,'b','w'); if (a.task === 'sammeln') m += qE(c,'b','s'); if (a.load || a.carry) m += qE(c,'b','o'); if (a.inn) m += qE(c,'b','h'); if (isZ(a.sp)) m += qE(c,'b','z');
  if (c.rev.inv.length) m += qE(c,'b','b'); if (a.age < 20) m += qE(c,'r','w'); if (!a.inn && a.hp < a.maxHp*.6) m += qE(c,'r','h'); return m; }
const qeBiss = a => { const c = a.c; if (!c.qe) return 1; return 1+(a.task === 'kampf' ? qE(c,'k','w') : 0)+(a.task === 'wache' && a.inn && tdist(a.inn.i,ENT0()) < 5 ? qE(c,'k','g') : 0); };
function qeSchutz(a,d){ const c = a.c; if (!c.qe) return d; if (a.task === 'patrouille') d *= 1-qE(c,'k','o'); if (a.task === 'wache'){ const v = qE(c,'r','z'); if (v && rnd() < v) return 0; } return d; }
// Feind im Nest: Tempofaktor. Kurze Pausen vor der Königin laufen über stun
function qeFeind(c,u,dt){ if (!c.qe) return 1; const m = qMap(c)[u.inn.i], nah = m >= 0 && m <= 3; let f = 1-qE(c,'k','t'), v;
  if ((v = qE(c,'b','k')) && nb4(u.inn.i).filter(j => c.nest.t[j] === 0).length <= 2) f -= v;
  if (nah){ if ((v = qE(c,'k','b')) && u.hp > 1){ u.hp = Math.max(1,u.hp-Math.min(2.5,u.maxHp*v)*dt); if (G.steps%24 === 0) u.hitT = G.t; } if ((v = qE(c,'k','m')) && !u.zog){ u.zog = 1; kStarr(u,v); }
    if ((v = qE(c,'b','m')) && G.t-(c.fangT ?? -99) > 30){ c.fangT = G.t; kStarr(u,v); kFx(c,u,'text',1,'Gefangen'); } }
  return f; }
