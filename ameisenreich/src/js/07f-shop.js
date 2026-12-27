// ---------- Nektar (Spielwährung), Tagesaufgaben und Shop ----------
// Jede Buchung läuft über nektar(betrag, grund). Eine spätere Aufladung dockt nur dort an.
// Rechnung dazu: PLAN.md, Abschnitt „Nektar und Waben“.
// Einladecodes stehen hier, weil schon das Laden des Spielstands sie prüft (Seite: 07gg-freunde.js)
const FRW = ['AMEISE','HONIG','BLATT','LARVE','KRONE','WIESE','KIEFER','NEKTAR','WURZEL','STOLLEN','FARN','PILZ','SONNE','KAMMER','BLUETE','KOKON'];
const frPruef = (w,z) => (w*7+(z/100|0)*3+(z/10%10|0)*7+z%10*9+4)%10;   // letzte Ziffer: fängt Tippfehler ab
function frCode(t){ const m = /^([A-Z]+)(\d{4})$/.exec(String(t || '').slice(0,40).toUpperCase().replace(/Ü/g,'UE').replace(/[^A-Z0-9]/g,'')), w = m ? FRW.indexOf(m[1]) : -1; return w >= 0 && frPruef(w,m[2]/10|0) === m[2]%10 ? m[1]+' '+m[2] : ''; }
const NEK0 = () => ({n:0, sj:0, sjg:{}, log:[], day:'', mis:[], cnt:{}, sold:[], done:0, got:false, lei:{}, ser:0, ges:'', gn:0, fc:'', fi:'', fv:'', fr:[], sg:0, zr:0});
function cleanNek(s){
  if (!s || typeof s !== 'object' || Array.isArray(s) || ('n' in s && !Number.isFinite(s.n))) return null; const o = Object.assign(NEK0(), s);
  o.n = Math.max(0,Math.floor(o.n)); o.sj = Number.isFinite(o.sj) ? Math.max(0,Math.floor(o.sj)) : 0; if (!o.sjg || typeof o.sjg !== 'object' || Array.isArray(o.sjg)) o.sjg = {}; o.done = Number.isFinite(o.done) ? Math.max(0,o.done) : 0; for (const k of ['log','mis','sold','fr']) if (!Array.isArray(o[k])) o[k] = []; for (const k of ['cnt','lei']) if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; for (const k in o.lei) if (!(MIS[k] && o.lei[k] > 0 && o.lei[k] < 1e6)) delete o.lei[k]; o.ser = Number.isFinite(o.ser) ? Math.max(0,Math.min(10,Math.floor(o.ser))) : 0; o.gn = Number.isFinite(o.gn) ? Math.max(0,Math.floor(o.gn)) : 0; if (typeof o.ges !== 'string') o.ges = ''; o.mis = o.mis.filter(m => m && MIS[m.k]); if (!o.mis.length) o.day = ''; o.fc = frCode(o.fc); o.fv = frCode(o.fv); o.fi = /^[a-z0-9]{8}$/.test(o.fi) ? o.fi : ''; if (!o.fi) o.fc = ''; o.sg = o.sg ? 1 : 0; o.fr = o.fr.filter(f => f && /^[a-z0-9]{8}$/.test(f.i)).slice(0,5).map(f => ({i:f.i, n:String(f.n || '').replace(/[^\p{L}\p{N} _.\-]/gu,'').slice(0,14) || 'Königin', d:f.d ? 1 : 0})); return o;
}
const NEK = NEK0();
const saveNek = () => nekT.save();
const esc = s => String(s).replace(/[&<>"']/g, m => '&#'+m.charCodeAt(0)+';');
const NKI = '<svg class="nk" viewBox="0 0 20 24" aria-label="Nektar"><path d="M10 1C13 7 18 11 18 16a8 7 0 0 1-16 0C2 11 7 7 10 1Z" fill="#ffb62e" stroke="#4a2a08" stroke-width="2"/><path d="M6 16a4 4 0 0 0 3 4" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/></svg>';
function nektar(d, why){ nekT.pull(); if (NEK.n+d < 0) return false; NEK.n += d; NEK.log.unshift([Date.now(), d, why]); NEK.log.length = Math.min(NEK.log.length,40); saveNek(); return true; }
// Sonnenjuwel: zweite, viel seltenere Währung. 1 Juwel = SJ_N Nektar, darum gehen alle Preise von selbst mit. Im Spiel gibt es sie nur für große Erfolge, jeden genau einmal
const SJ_N = 20, SJ_BOSS = 3, SJ_GEBIET = 10, SJ_BUCH = 100, sjP = p => Math.ceil(p/SJ_N);
function sonnen(d, why){ nekT.pull(); if (NEK.sj+d < 0) return false; NEK.sj += d; NEK.log.unshift([Date.now(), d, why, 1]); NEK.log.length = Math.min(NEK.log.length,40); saveNek(); return true; }
const sjGrund = () => { const l = BOSSL().filter(i => i < cards.won).map(i => ['b'+i, SJ_BOSS, STORY[i].n.replace(/^[^:]*: /,'')+' besiegt']); KAP.forEach((K,j) => { if (cards.won > K.bis) l.push(['g'+j, SJ_GEBIET, K.n+' geschafft']); }); if (Object.keys(ZFAM).every(famVoll)) l.push(['buch', SJ_BUCH, 'Insektenbuch vollständig']); return l; };
function sjCheck(){ nekT.pull(); let n = 0; for (const [k,m,t] of sjGrund()) if (!NEK.sjg[k]){ NEK.sjg[k] = 1; if (sonnen(m,t)) n += m; } return n; }
const DAY_N = 20, WEEK_N = 60, RANG_N = 100;   // alle drei Tagesaufgaben, jeder siebte volle Tag, jeder neue Rang

// Tagesaufgaben. v = Grundmenge, s = Symbol, schwer = zählt als schwere Aufgabe, ab = erst wenn der Spieler das schon kann
const MIS = {
  food:{v:1200, s:'food', t:n => tsd(n)+' Futter sammeln'}, born:{v:100, s:'egg', t:n => n+' Ameisen aufziehen'}, kill:{v:60, s:'feind', t:n => n+' Gegner besiegen', ab:() => cards.won >= 3}, dig:{v:80, s:'dig', t:n => n+' Blöcke graben'},
  win:{s:'flag', schwer:1, t:n => n === 1 ? 'Ein Level gewinnen' : n+' Level gewinnen'}, duel:{s:'duell', schwer:1, t:n => n === 1 ? 'Ein Duell zu Ende spielen' : n+' Duelle zu Ende spielen', ab:() => duelFree()},
  stern:{s:'star', schwer:1, t:n => n === 1 ? 'Ein Level mit drei Sternen' : n+' Level mit drei Sternen', ab:() => cards.won >= 6}, zahm:{s:'herz', schwer:1, t:n => n === 1 ? 'Ein Insekt zähmen' : n+' Insekten zähmen', ab:() => cards.won >= ZAB && cards.vl >= ZAB},
};
// Ziel einer Aufgabe: wächst mit dem Volkslevel und mit jedem geschafften Tag (NEK.ser). Gemessen wird am eigenen Schnitt je Level (NEK.lei), darum nie unmöglich
const misT = () => (cards.vl-1)/49;
function misZiel(k){
  const t = misT(), s = NEK.ser/10; if (k === 'win') return cards.vl < 10 ? 1 : cards.vl < 30 ? 2 : 3; if (k === 'duel') return cards.vl < 15 ? 1 : cards.vl < 35 ? 2 : 3; if (k === 'stern' || k === 'zahm') return cards.vl < 35 ? 1 : 2;
  const g = MIS[k].v*(.12+1.1*t), l = NEK.lei[k]; let z = g*(1+.3*s); if (l){ z = l*(1.1+1.1*t+.5*s); z = Math.min(Math.max(z,Math.min(g*.6,l*3)),g*4); } const m = z < 40 ? 1 : z < 200 ? 5 : z < 1000 ? 10 : 50; return Math.max(k === 'food' ? 60 : 3,Math.round(z/m)*m);
}
function misLevel(c){ if (G.t < 60) return; const w = {food:c.st.gathered, born:c.st.born, kill:c.st.kills, dig:c.nest ? c.nest.dug : 0}; for (const k in w) if (w[k] > 0) NEK.lei[k] = Math.round((NEK.lei[k] ? NEK.lei[k]*.6+w[k]*.4 : w[k])*10)/10; }
Object.assign(NEK, store.safe('ameisenreich.nektar.v1', cleanNek));
// Hat nur eines der Fenster schon den neuen Tag, gilt dessen Tagesblock ganz
const nekT = store.teil('ameisenreich.nektar.v1', NEK, cleanNek, (n,b,a,m) => { if (a.day !== m.day){ const s = m.day !== b.day ? m : a; for (const k of ['day','mis','cnt','got','sold','ser']) n[k] = s[k]; } return n; });
// Zweites Fenster oder zweiter Tab: Änderungen sofort übernehmen, sonst überschreibt das ältere Fenster Karten und Nektar
addEventListener('storage', e => { const T = {'ameisenreich.karten.v1':cardT, 'ameisenreich.nektar.v1':nekT}[e.key]; if (T && T.pull() && !$('menu').hidden) try { syncMenu(); } catch(x){ dbgError(x,'fenster'); } });
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
// Uhr vorgestellt? Dann ist der Tag nur geliehen: Neues gibt es erst wieder, wenn der echte Kalender dort angekommen ist. War die Uhr weit daneben, wird das einmal verziehen
const tagZahl = s => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(s); return m ? Date.UTC(m[1],m[2]-1,m[3])/864e5 : NaN; };
function tagZurueck(){ const h = tagZahl(today()); if (!NEK.zr && Math.max(tagZahl(NEK.day) || 0,tagZahl(NEK.ges) || 0) > h+60){ NEK.zr = 1; NEK.day = NEK.ges = ''; } }
const duelFree = () => aufAb('du',cards.won);
function dayRoll(){   // neuer Tag: drei Aufgaben und drei Angebote, für den ganzen Tag gleich
  const t = today(); tagZurueck(); if (tagZahl(NEK.day) >= tagZahl(t) && NEK.mis.length && NEK.mis.every(m => m.v)) return; let h = 7; for (const ch of t) h = (h*31+ch.charCodeAt(0))|0; const r = mulberry32(h);
  const pick = (l,n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice((r()*l.length)|0,1)[0]); return o; };
  if (NEK.day && NEK.mis.length) NEK.ser = misAll() ? Math.min(10,NEK.ser+1) : NEK.mis.some(m => NEK.cnt[m.k] > 0) ? Math.max(0,NEK.ser-2) : NEK.ser;   // geschafft: morgen schwerer. Gespielt, aber nicht geschafft: leichter. Nicht da: bleibt
  NEK.day = t; NEK.cnt = {}; NEK.got = false; const da = Object.keys(MIS).filter(k => !MIS[k].ab || MIS[k].ab()), S = da.filter(k => MIS[k].schwer), ns = cards.vl < 12 ? 0 : cards.vl < 30 ? 1 : 2, pf = pick(S,ns);
  NEK.mis = [...pf, ...pick(da.filter(k => !pf.includes(k) && (!ns || !MIS[k].schwer)),3-pf.length)].map(k => ({k, v:misZiel(k)}));
  const own = q => Object.keys(cards.c).filter(k => NATUR[k] && !isG(k) && !isZ(k) && NATUR[k].r === q && !lvInfo(k).max), offer = [...pick(own(1),1), ...pick(own(0),3)].slice(0,3);
  NEK.sold = offer.map(k => NATUR[k].r ? {k, n:2, p:110, out:false} : {k, n:5, p:90, out:false}); saveNek();
}
const misAdd = (k,n) => { if (n > 0) NEK.cnt[k] = (NEK.cnt[k] || 0)+n; };
let misB = null;
function misTick(){   // Zuwachs im laufenden Spiel zählen
  if (!G || G.demo) return; dayRoll(); const c = G.colonies[0], now = {food:c.st.gathered, born:c.st.born, kill:c.st.kills, dig:c.nest ? c.nest.dug : 0};
  if (misB && misB.g === G){ let ch = false; for (const k in now) if (now[k] > misB.s[k]){ misAdd(k, now[k]-misB.s[k]); if (k === 'dig') tat('dig',now[k]-misB.s[k]); ch = true; } if (ch) saveNek(); }
  misB = {g:G, s:now};
}
setInterval(() => { try { misTick(); } catch(e){ dbgError(e,'aufgaben'); } }, 1000);
const misDone = m => (NEK.cnt[m.k] || 0) >= m.v, misN = () => NEK.mis.filter(misDone).length, misAll = () => NEK.mis.length > 0 && misN() === NEK.mis.length;

// ---------- Juwelen ----------
// n Karten in höchstens s Stapeln gleicher Karten, r/e = garantierte seltene/epische, eg = Erbgut je Seltenheit (ab Zucht), mu = Chance auf eine mutierte Art (ab Mutation)
const PACK = [
  {t:'Funkenglut', n:3, s:2, m:3, p:60, f:'bern', eg:[1,0,0,0], mu:.01}, {t:'Goldrausch', n:10, s:3, m:4, p:180, r:1, f:'gold', eg:[3,1,0,0], mu:.04}, {t:'Rubinsturm', n:30, s:5, p:480, r:5, f:'rubin', eg:[6,3,0,0], mu:.12},
  {t:'Kronjuwel', n:80, s:7, p:1120, r:14, e:1, f:'krone', eg:[10,6,2,0], mu:.35}, {t:'Ewiger Thron', n:200, s:9, p:2400, r:36, e:2, f:'ewig', eg:[20,12,5,1], mu:1},
];
const POTS = [[100,'0,99','Honigkuss'],[550,'4,99','Sonnenkelch'],[1200,'9,99','Königskrug'],[2600,'19,99','Goldquelle'],[7000,'49,99','Nektarozean']], WUNSCH = [0,55,1500,6000];   // geplante Aufladung, noch ohne Bezahlung
// Was im Juwel steckt, wächst mit dem Volkslevel. Alles Frühere bleibt drin. Selbst gekreuzte Arten gibt es nie zu kaufen
const INHALT = [[1,'Ameisen'],[ZAB,'Insekten'],[AUFAB.zucht,'Erbgut'],[AUFAB.mut,'Mutationen']], inOffen = i => cards.vl >= INHALT[i][0], ZTEIL = .4;
const packSp = (r,not) => inOffen(1) && Math.random() < ZTEIL && rollSp(r,not,'nur') || rollSp(r,not) || inOffen(1) && rollSp(r,not,'nur');
function packMut(l){   // eine der gezogenen Arten kommt mutiert, als fertige eigene Linie. Sind alle Zuchtplätze belegt, wartet sie (cards.wm)
  const wart = cards.zu.length >= ZU.max; if (wart && cards.wm.length >= 20) return null; const L = l.map(x => x[0]).filter(zuRein), a = L[Math.random()*L.length|0]; if (!a) return null; const W = ZWERTE.map((k,i) => i).filter(i => ZWERTE[i] !== 'last' || NATUR[a].auf.includes('sammeln')), v = [0,1,2].map(() => W[Math.random()*W.length|0]);
  const g = zuPruef({a, b:null, w:0, v, f:-1, m:zuMutWurf(true), r:NATUR[a].r, n:''}); if (!g) return null; const id = zuMeld(g); if ([...cards.zu,...cards.wm].some(o => zuId(o) === id)) return null; if (wart){ cards.wm.push(g); return id; } cards.zu.push(g); if (!cards.mb.includes(g.m)) cards.mb.push(g.m); cards.c[id] = 1; return id;
}
// Alles, was eine Karte gerade sein kann, je Seltenheit. Gleiche Regeln wie rollSp und rollPack: Leere Seltenheiten zählen zur nächsten darunter
const packPool = () => [0,1,2,3].map(r => Object.keys(NATUR).filter(k => !isG(k) && NATUR[k].r === r && (inOffen(1) || !isZ(k)) && (!HAUPT.includes(k) || cards.c[k])));
const packQ = (L = packPool()) => { const [s,e,l] = kartQ(cards.vl), q = [1-s-e-l,s,e,l]; for (const r of [3,2,1]) if (!L[r].length){ q[r-1] += q[r]; q[r] = 0; } return q; };
function packExtra(P,l){ const x = {}, kc = kcZieh(P); if (kc){ cards.kc.push(kc); x.kc = kc; } if (inOffen(2)){ x.erb = P.eg.slice(); x.erb.forEach((n,i) => { cards.erb[i] += n; }); } if (inOffen(3) && Math.random() < P.mu){ const id = packMut(l); if (id){ x.mut = id; x.mw = !cards.c[id]; } else if (x.erb){ x.erb[1] += 5; cards.erb[1] += 5; } } return x; }
function rollPack(P){
  const q = [0,0,0,0]; for (let i=0;i<P.n;i++) q[rollR(cards.vl)]++;
  while (q[2] < (P.e || 0) && q[0]){ q[0]--; q[2]++; cards.pe = 0; } while (q[1] < (P.r || 0) && q[0]){ q[0]--; q[1]++; }
  for (const r of [3,2,1]) if (q[r] && !rollSp(r,[],inOffen(1))){ q[r-1] += q[r]; q[r] = 0; }   // Seltenheit noch leer (Hauptkarten kommen nur aus Prüfungen): eine darunter
  const out = new Map(), left = () => P.s-out.size;
  for (const r of [3,2,1,0]){ let m = q[r]; if (!m) continue; const later = [2,1,0].filter(x => x < r && q[x]).length, max = r > 1 ? 1 : r === 1 ? Math.max(1,Math.round(P.s*.35)) : P.s;
    const k = Math.max(1, Math.min(max, m, left()-later)), sp = []; for (let i=0;i<k;i++){ const x = packSp(r,sp); if (x) sp.push(x); }
    sp.forEach(x => { out.set(x,(out.get(x) || 0)+1); m--; }); const w = sp.map(() => .3+Math.random()), W = w.reduce((a,b) => a+b,0);
    while (m-- > 0){ let y = Math.random()*W, i = 0; while (i < w.length-1 && (y -= w[i]) > 0) i++; out.set(sp[i],out.get(sp[i])+1); } }
  return [...out].sort((a,b) => NATUR[a[0]].r-NATUR[b[0]].r);
}
function giveStacks(l, title, P, voll){ cardT.pull(); const lv0 = {}; for (const [k] of l) lv0[k] = cards.c[k] ? cardLv(k) : 0; for (const [k,n] of l) cards.c[k] = (cards.c[k] || 0)+n; const x = voll ? packExtra(P,l) : {}; saveCards(); openWabe(l, lv0, title, P, x); }
function buyPack(i,sonne){ const P = PACK[i]; if (!P || !(sonne ? sonnen(-sjP(P.p), P.t) : nektar(-P.p, P.t))) return; giveStacks(rollPack(P), P.t, P, true); }
// Geschenk der Königin: jeden Tag eine gewöhnliche Karte, jedes siebte Geschenk ist eine Funkenglut. Ein verpasster Tag kostet nichts
const gesDa = () => !(tagZahl(NEK.ges) >= tagZahl(today()));
function gesHol(){ nekT.pull(); if (!gesDa()) return; NEK.ges = today(); NEK.gn++; saveNek(); if (NEK.gn%7 === 0) giveStacks(rollPack(PACK[0]),'Geschenk der Königin',PACK[0],true); else { const k = rollSp(0); giveStacks([[k,1]],'Geschenk der Königin','geschenk'); } }
// Öffnen in drei Schritten: Wabe antippen, die beste Karte groß, danach alle Karten in der Übersicht
let wb = null;
function openWabe(l, lv0, t, wabe, x = {}){ wb = {l, lv0, t, x, z:0, P:wabe && wabe.f ? wabe : PACK[l.length > 2 ? 1 : 0], ges:wabe === 'geschenk'}; $('wabe').hidden = false; wbZeig(); }
const wbNeu = (k,lv0) => !lv0[k] ? 'neu in deiner Sammlung' : cardLv(k) > lv0[k] ? 'jetzt Stufe '+cardLv(k) : lvInfo(k).max ? 'höchste Stufe für deinen Rang' : 'noch '+lvInfo(k).noch+' bis Stufe\u00a0'+(cardLv(k)+1);
const juwel = (P,st = '') => `<i class="tu t-j${PACK.indexOf(P)+1} jw" style="${st}" aria-hidden="true"></i>`;
function wbZeig(){
  if (wb.k && wb.z === 1) return kcGewonnen(wb);
  const {l,lv0,t,z,P,x,ges} = wb, best = l[l.length-1], r = NATUR[best[0]].r, R = RAR[r]; $('wabe').className = 'overlay wz'+z+' r'+(z ? r : 0); $('wbW').className = 'twand t-wand_'+(z ? ['karten','blau','lila','gold'][r] : 'pink');
  $('wbT').textContent = z === 1 ? R.n+'!' : z ? 'Deine Karten' : t; $('wbOk').textContent = z ? z === 1 ? 'Weiter' : 'Fertig' : 'Öffnen'; const ant = '<i class="tu t-ant_rot wbA"></i><i class="tu t-ant_braun wbA um"></i>';
  if (!z) $('wbGrid').innerHTML = `<button class="wbZu" data-auf aria-label="Öffnen">${ges ? '<i class="tu t-geschenk jw"></i>' : juwel(P)}</button>${ant}<p>${l.reduce((n,y) => n+y[1],0)} ${l.reduce((n,y) => n+y[1],0) > 1 ? 'Karten' : 'Karte'}</p>`;
  else if (z === 1) $('wbGrid').innerHTML = ['pink','blau','lila','gold','blau','pink'].map((f,i) => `<i class="tu t-spitze_${f} splitt" style="--d:${[-106,-72,-38,38,72,106][i]}deg"></i>`).join('')+`<div class="gr">${pappe(best[0],138,{um:!sanft()})}</div><p><b>${SPECIES[best[0]].n}${best[1] > 1 ? ' ×'+best[1] : ''}</b>${wbNeu(best[0],lv0)}</p>`;
  else $('wbGrid').innerHTML = `<div class="alle">${x.mut ? `<div>${pappe(x.mut,64)}<small><b>Mutation!</b> ${x.mw ? 'Wartet auf einen freien Zuchtplatz' : MUT[zuMut(x.mut)][0]}</small></div>` : ''}${l.slice().reverse().map(([k,n]) => `<div>${pappe(k,64,{um:!sanft() && k !== best[0]})}<small><b>×${n}</b>${wbNeu(k,lv0)}</small></div>`).join('')}${x.erb ? `<div class="eg"><i class="tu t-erbgut"></i><small><b>Erbgut</b>${x.erb.map((n,i) => n ? n+' '+['gewöhnlich','selten','episch','legendär'][i] : '').filter(Boolean).join('<br>')}</small></div>` : ''}</div>`;
  const me = wb; [...$('wbGrid').querySelectorAll('.pk.um')].forEach((e,i) => setTimeout(() => { if (wb === me && e.isConnected) drehK([e],() => { e.classList.remove('um'); sfx('click',.3); }); },(z === 1 ? 520 : 260)+i*150));   // Rückseite zuerst, dann dreht sich jede Karte um
}
function wbWeiter(){ if (!wb) return; if (wb.z === 2){ $('wabe').hidden = true; wb = null; return renderStory(); } if (wb.z === 1 && wb.x.kc && !wb.k){ wb.k = 1; sfx('thud',.8); return wbZeig(); } wb.z++; if (wb.z === 1) sfx('thud',.4+.15*NATUR[wb.l[wb.l.length-1][0]].r); else sfx('click',.5); wbZeig(); }
$('wbGrid').addEventListener('click', e => { if (e.target.closest('[data-auf]')) wbWeiter(); });
$('wbOk').addEventListener('click', wbWeiter);

// ---------- Schatzkammer: eigenes Fenster. Bühne 844 × 330, jedes Ding liegt an seinem Platz (Vorlage: vorlagen/welt/schatz_1 bis 5) ----------
let shopTab = 'fenster', packSel = -1, wunsch = null;
const tuP = (x,y,w,h) => `--x:${x};--y:${y};--w:${w};--h:${h}`, tuB = (n,x,y,w,h,z = '') => `<i class="tu t-${n}" style="${tuP(x,y,w,h)};${z}"></i>`;   // Bild an seinem Platz
const tuW = (t,x,y,g,z = '',w = 0) => `<span class="tt ${z}" style="--x:${x};--y:${y};--g:${g}${w ? ';--w:'+w : ''}">${t}</span>`;   // Wort, Mitte bei x/y
const TROPF = '<i class="tu t-tropfen tro" role="img" aria-label="Nektar"></i>', tsd = n => String(n).replace(/\B(?=(\d{3})+$)/g,'.');
const preis = (t,x,y,w,h,g,f = 'gelb',d = 0) => `<span class="ps" style="${tuP(x,y,w,h)};--g:${g};transform:rotate(${d}deg)"><i class="tu t-preis_${f}"></i><b>${t}</b></span>`, nekP = n => TROPF+tsd(n), SONNE = '<i class="tu t-sonne tro so" role="img" aria-label="Sonnenjuwelen"></i>', sjPr = n => SONNE+tsd(sjP(n));
const bal = (x,y,w,h,q,f) => `<span class="bk2" style="${tuP(x,y,w,h)}"><i class="tu t-balken_leer"></i><i class="tu t-balken_${f}" style="clip-path:inset(0 ${Math.round(100-Math.max(0,Math.min(1,q))*100)}% 0 0)"></i></span>`;
const kName = k => esc(SPECIES[k].n).replace(/([a-zäöüß]{4,})(ameise|wespe|schrecke|käfer|schabe|termite|wanze|kneifer|mantis)$/i,'$1&shy;$2');
// Pappkarte. w in Bühnenmaß. Punkte = Stufe
const pkt = st => `<u class="pkt" aria-label="Stufe ${st}">${[1,2,3,4,5].map(i => `<i class="${i <= st ? 'an' : ''}"></i>`).join('')}</u>`, kBild = k => 't-karte'+NATUR[k].r+(k.charCodeAt(k.length-1)%2 ? 'b' : '');
function pappe(k,w,o = {}){ const st = o.st || cardLv(k); return `<span class="pk tu ${kBild(k)}${o.um ? ' um' : ''}" style="--kw:${w};${o.css || ''}">${tierL(k,st)}<b>${kartenName(k,kName(k))}</b>${pkt(st)}${grZ(k)}${rueck(k)}</span>`; }
const WANDB = {};
function wandBild(k){   // Kartenhintergrund: die Wand des eigenen Reviers
  if (WANDB[k] !== undefined) return WANDB[k]; let u = ''; try { const L = biom(), B = L && (L.BIO['s5_'+k+'_3'] || L.BIO['s5_'+k+'_2'] || L.BIO['r_'+k]); if (B && B.w){ const [c,x] = mkCv(240,208); B.w(x,0,0,240,208,mulberry32(7),44); u = c.toDataURL('image/jpeg',.86); } } catch(e){ DBG.errors.push({t:0, msg:'Karte '+k+': '+e.message}); } return WANDB[k] = u; }
const tagNr = () => Math.floor(Date.now()/864e5), stdRest = () => { const d = new Date(), m = new Date(d.getFullYear(),d.getMonth(),d.getDate()+1), h = Math.ceil((m-d)/36e5); return h > 1 ? h+' Std.' : Math.max(1,Math.ceil((m-d)/6e4))+' Min.'; };
const sicher = P => P.e ? P.e+' epische sicher' : P.r ? P.r+' seltene sicher' : '';
const wunschL = () => Object.keys(cards.c).filter(k => NATUR[k] && !isG(k) && (!isZ(k) || inOffen(1)) && NATUR[k].r > 0).sort((a,b) => NATUR[a].r-NATUR[b].r || isZ(a)-isZ(b) || (a < b ? -1 : 1));
const ding = (art,wo,kl,h) => `<button class="w ${kl}" ${art} style="${wo}">${h}</button>`;
function seiteFenster(){
  const P = PACK[3], ep = Object.keys(NATUR).filter(k => !isG(k) && !isZ(k) && NATUR[k].r === 2), a = ep[tagNr()%ep.length], b = ep[(tagNr()+1)%ep.length], i = Math.max(0,NEK.sold.findIndex(o => !o.out)), o = NEK.sold[i], da = gesDa(), gt = NEK.gn%7+(da ? 1 : 0) || 7, pe = 225-cards.pe;
  return '<div class="bu">'+ding('data-ges'+(da ? '' : ' disabled'),tuP(18,8,186,226),'ges'+(da ? ' da' : ''),tuW('Geschenk',84,22,21,'')+tuW('der Königin',94,42,16)+tuB('stufe_hoch',2,146,184,44)+tuB('geschenk',24,54,100,96,'--ani:1')+tuB('ant_rot',122,102,70,54,'transform:scaleX(-1)')+preis(da ? 'Gratis' : 'Morgen wieder',26,170,132,42,da ? 25 : 15,da ? 'gruen' : 'grau',1.5))
   +tuW(gt === 7 ? 'Heute steckt eine Funkenglut drin' : 'Tag '+gt+' von 7, dann eine Funkenglut',110,231,10.6,'kl mini')+tuW(`Noch ${pe} ${pe > 1 ? 'Karten' : 'Karte'}`,110,253,17,'go2')+tuW('dann sicher eine epische',110,271,12.5,'kl')+bal(34,282,154,20,1-pe/225,'lila')
   +ding('data-pk="3"',tuP(222,0,328,326),'kron',`<span class="sk" style="--x:-14;--y:50;--d:-10deg">${pappe(a,80,{st:3})}</span><span class="sk" style="--x:250;--y:46;--d:9deg">${pappe(b,82,{st:3})}</span>`+tuB('stufe_breit',8,202,318,124)+tuB('j4',54,6,220,200)+tuB('ant_rot',62,168,60,46)+tuW(P.t,164,232,40,'go2')+tuW(P.n+' Karten, eine epische sicher',164,260,15.5)+preis(nekP(P.p),88,270,152,48,25,'gelb',-1.1))
   +ding('data-eu="pass"',tuP(562,4,274,166),'pass',tuB('schnur',0,6,274,16)+tuB('fahne',8,10,256,146)+`<span class="sk" style="--x:28;--y:44">${tierL('atta',5,{cl:'gold tga'})}</span>`+tuW('Thronpass',176,46,22,'go2')+tuW('1.800 Nektar',176,68,16)+tuW('60 an jedem Tag,<br>30 Tage lang',176,94,12.5,'kl')+preis('4,99 €',134,118,118,42,19,'gelb',2))
   +(o ? ding(`data-off="${i}" ${o.out ? 'disabled' : ''}`,tuP(562,168,134,158),'heute',tuB('schnur',0,4,134,12)+`<span class="sk" style="--x:4;--y:12;--d:-4deg">${pappe(o.k,72)}</span>`+tuB('klammer',28,2,16,25)+tuW('×'+o.n,106,40,25,'go2')+tuW('noch<br><span id="tagRest">'+stdRest()+'</span>',106,76,12.5,'kl')+preis(o.out ? 'Gekauft' : nekP(o.p),8,116,112,38,o.out ? 15 : 19,o.out ? 'grau' : 'gelb',-2)) : `<div class="w" style="${tuP(562,168,134,158)}">${tuW('Dein Angebot des Tages kommt mit mehr Karten.',67,76,13,'kl',120)}</div>`)
   +ding('data-eu="gruender"',tuP(698,168,138,158),'erbe',tuW('Goldenes Erbe',68,10,15.5)+tuB('topf',22,18,94,92)+`<span class="rb" style="--x:78;--y:70">${tuB('rabatt',0,0,58,40)}${tuW('+33 %',29,19,13)}</span>`+preis('4,99 €',12,116,112,38,19,'gelb',2))+'</div>'; }
const WX = [24,144,280,436,612], WB = [112,128,148,168,206], WO = [192,180,178,170,158];
function seiteWaben(){
  const nx = INHALT.find(([l]) => cards.vl < l), rab = [0,10,20,30,40], z = PACK.find(P => P.p > NEK.n) || null, L = INHALT.filter((_,i) => inOffen(i)).map(x => x[1]);
  return '<div class="bu">'+tuW('Darin: '+(L.length > 1 ? L.slice(0,-1).join(', ')+' und '+L[L.length-1] : L[0]),30,18,16,'li go2')+tuW(nx ? 'Ab Volkslevel '+nx[0]+' auch '+nx[1]+'. Je höher, desto besser die Karten.' : 'Je höher dein Volkslevel, desto besser die Karten.',30,38,12.5,'li kl')
   +PACK.map((P,i) => { const w = WB[i], o = WO[i], g = [17,18,20,22,27][i], hb = [70,76,100,118,150][i]; return ding(`data-pk="${i}"`,tuP(WX[i]-4,0,w+8,292),'wab',tuB(i > 2 ? 'stufe_hoch2' : 'stufe_hoch',0,o-6,w+12,296-o)+tuB('j'+(i+1),i < 2 ? 14 : -4,o-hb+8,w+(i < 2 ? -20 : 16),hb)+tuW(P.t,w/2+4,o+22,g,'go2')+tuW(P.n+' Karten',w/2+4,o+[42,41,42,45,50][i],[14,14.5,15,16.5,18][i])+tuW(sicher(P),w/2+4,o+[0,57,58,63,70][i],12,'kl gr2')+preis(nekP(P.p),[2,7,12,14,20][i],[250,250,249,249,247][i],[69,68,73,78,94][i],[34,34,35,36,39][i],[14,15.5,17,17.5,20][i],'gelb',[-1,.8,-.8,.6,-1][i])+preis(sjPr(P.p),[74,79,91,99,121][i],[251,250,250,249,249][i],[42,49,54,60,72][i],[33,33,34,36,37][i],[16,17,18,19,21][i],'sonne',[2,-1.6,1.8,-1.4,1.5][i])
     +(rab[i] ? `<span class="rb" style="--x:${w-[0,48,52,46,48][i]};--y:${o-hb-[0,8,6,2,-4][i]}">${tuB('rabatt',0,0,60,42)}${tuW('−'+rab[i]+' %',30,16,13)}${tuW('je Karte',30,27,9,'mini')}</span>` : '')+(inOffen(2) ? `<span class="egg" style="--x:${i < 2 ? 0 : 2};--y:${o-30}"><i class="tu t-erbgut"></i>${tuW('+'+P.eg.reduce((a,b) => a+b,0),30,20,14)}</span>` : '')); }).join('')
   +(z ? tuW(`Noch ${tsd(z.p-NEK.n)} Nektar, dann gehört dir ${z.t === 'Kronjuwel' ? 'das' : z.t === 'Funkenglut' ? 'die' : 'der'} ${z.t.replace('Ewiger','Ewige')}`,30,311,14,'li')+bal(424,301,214,20,NEK.n/z.p,'gelb') : tuW('Du kannst dir jedes Juwel leisten.',30,311,14,'li'))+ding('data-inf',tuP(654,288,176,42),'infk',tuW('Chancen ansehen',70,23,13.5)+`<i class="sy">${sym('info')}</i>`)+'</div>'; }
function seiteWunsch(){
  const L = wunschL(); if (!L.length) return `<div class="bu">${tuB('ant_rot',330,120,120,88)}${tuB('ant_braun',430,130,100,74)}${tuW('Such dir aus, wer stärker wird',422,60,28,'go2')}${tuW('Entdecke zuerst eine seltene, epische oder legendäre Art.<br>Dann hängt sie hier an der Leine.',422,250,16)}</div>`;
  if (!L.includes(wunsch)) wunsch = L[0]; const k = wunsch, q = lvInfo(k), p = WUNSCH[NATUR[k].r], st = cardLv(k), R = []; for (let i=0;i<L.length;i+=4) R.push(L.slice(i,i+4));
  return `<div class="bu wu"><div class="wg">${R.map(z => `<div class="wz"><i class="tu t-schnur"></i>${z.map((x,i) => `<button data-wu="${x}" class="${x === k ? 'an' : ''}" aria-label="${SPECIES[x].n}, ${WUNSCH[NATUR[x].r]} Nektar" style="--d:${[-2.6,2,-1.4,3][i]}deg"><i class="tu t-klammer"></i>${pappe(x,78)}<span class="ps" style="--w:82;--h:28;--g:14"><i class="tu t-preis_gelb"></i><b>${nekP(WUNSCH[NATUR[x].r])}</b></span></button>`).join('')}</div>`).join('')}</div>
   <div class="ziel">${tuB('stufe_breit',0,252,284,68)}${tuB('ant_rot',22,186,84,62)}${tuB('ant_braun',100,188,84,62)}<span class="sk" style="--x:22;--y:26;--d:-4deg">${pappe(k,132)}</span>${tuW(kName(k),216,36,19,'go2',118)}${tuW(RAR[NATUR[k].r].n+'e Karte',216,64,13.5,'kl',118)}${tuW('Du suchst aus.<br>Kein Glück nötig.',216,100,14,'',124)}${tuW(q.max ? st >= 5 ? 'Voll ausgebaut' : 'Mehr geht erst mit höherem Rang' : `Noch ${q.noch} ${q.noch > 1 ? 'Karten' : 'Karte'}<br>bis Stufe ${st+1}`,216,152,14.5,'',116)}${bal(163,174,106,20,q.p,'pink')}
   <button class="w kauf" data-wk="${k}" ${q.max || NEK.n < p ? 'disabled' : ''} style="${tuP(128,262,150,50)}">${preis(q.max ? 'Nicht nötig' : NEK.n < p ? 'Es fehlen '+tsd(p-NEK.n) : nekP(p),0,0,150,48,q.max || NEK.n < p ? 15 : 23,q.max || NEK.n < p ? 'grau' : 'gelb',-1)}</button></div></div>`; }
const seiteNektar = () => '<div class="bu">'+POTS.map(([n,e,t],i) => { const b = Math.round(n/parseFloat(e.replace(',','.'))/(100/.99)*100-100), w = WB[i], o = [194,190,186,180,172][i], hb = [62,86,104,146,140][i]; return ding('data-eu="nektar"',tuP(WX[i]-4,0,w+8,292),'nek',tuB(i > 2 ? 'stufe_hoch2' : 'stufe_hoch',0,o-6,w+12,298-o)+tuB('n'+(i+1),2,o-hb+4,w+4,hb)+(i === 4 ? tuB('ant_rot',84,o-hb+22,66,50) : '')+tuW(t,w/2+4,o+22,[16.5,17.5,20,21,26][i],'go2')+tuW(tsd(n)+' Nektar',w/2+4,o+[42,43,44,46,50][i],[13.5,14,15,16.5,18][i])+preis(e+' €',[10,12,16,18,32][i],[250,250,249,249,247][i],w-[4,8,16,20,48][i],[36,37,38,39,41][i],[16,18,19,20,22][i],'gelb',[-1,.8,-.8,.6,-1][i])
   +(b ? `<span class="rb" style="--x:${w-48};--y:${o-hb-[0,22,20,14,34][i]}">${tuB('rabatt',0,0,60,42)}${tuW('+'+b+' %',30,16,13)}${tuW('je Euro',30,27,9,'mini')}</span>` : '')); }).join('')+ding('data-buch',tuP(24,286,600,44),'nbu',tuW('Kaufen geht noch nicht. Nektar verdienst du mit Aufgaben, Rängen und im Insektenbuch.',300,24,13.5))+ding('data-st="sonne"',tuP(632,286,198,44),'umw',tuB('tab_aus',0,3,198,40)+tuW(SONNE+'Sonnenjuwelen',99,24,15.5))+'</div>';
// Sonnenjuwelen kaufen (Vorlage: vorlagen/waehrung/juwelen_kaufen.jpg). Haufen: x, y über der Bank, Größe, Drehung, Neigung (1 = von vorn), hinten zuerst
const SONP = [[25,'4,99','Morgenrot'],[60,'9,99','Sonnenstrahl'],[125,'19,99','Mittagsglut'],[340,'49,99','Sonnenkrone']], SOX = [24,192,376,578], SOB = [156,172,190,240], SOO = [196,192,186,180], SOF = [20,20,22,27];
const SOH = [[[43,-61,76,-9,1]],[[17,-47,62,-24,.86],[88,-53,68,17,.95],[50,-90,72,4,1]],
  [[24,-70,56,-30,.8],[108,-72,60,21,.86],[2,-41,60,-16,.82],[132,-44,62,28,.9],[62,-111,64,9,.96],[60,-65,82,-5,1]],
  [[36,-92,62,-19,.84],[142,-94,64,26,.88],[86,-124,70,6,.94],[4,-46,62,-33,.8],[180,-49,66,14,.86],[56,-59,76,12,.95],[120,-62,78,-14,.93],[84,-101,88,3,1]]];
const seiteSonne = () => '<div class="bu">'+tuW('Sonnenjuwelen',30,18,20,'li go2')+tuW('Damit kaufst du alle Waben. Im Spiel gibt es sie nur für Bosse, Gebiete und das volle Insektenbuch.',30,40,12.5,'li kl')
  +SONP.map(([n,e,t],i) => { const b = SOB[i], o = SOO[i], H = SOH[i]; return ding('data-eu="sonne"',tuP(SOX[i]-4,0,b+8,292),'nek',H.map(([x,y,g,d,k],j) => tuB('sonne',x,o+y,g,g,`transform:rotate(${d}deg) scaleY(${k});filter:brightness(${j === H.length-1 ? 1 : .8+.17*j/H.length}) drop-shadow(0 calc(var(--u)*2) 0 rgba(40,10,4,.55))`)).join('')+tuB(i > 1 ? 'stufe_hoch2' : 'stufe_hoch',0,o-6,b+12,298-o)+tuW(t,b/2+4,o+24,SOF[i],'go2')+tuW(n+' Sonnenjuwelen',b/2+4,o+46,[13.5,14,15,17][i])+preis(e+' €',[20,22,24,40][i],[249,249,247,245][i],b-[32,36,40,72][i],[36,37,39,42][i],[18.5,19,20,23][i],'gelb',[-1,.8,-.8,.7][i])); }).join('')
  +tuW('Kaufen geht noch nicht. Es wird nichts abgebucht.',30,311,14,'li')+ding('data-st="nektar"',tuP(650,286,180,44),'umw',tuB('tab_aus',0,3,180,40)+tuW(TROPF+'Zum Nektar',90,24,15.5))+'</div>';
const EUROT = {sonne:['Sonnenjuwelen','Geplante Pakete: '+SONP.map(p => p[2]+' '+p[0]+' für '+p[1]+' €').join(', ')+'. Das reicht der Reihe nach für einen Rubinsturm, ein Kronjuwel, einen Ewigen Thron und für zwei Ewige Throne mit einem Kronjuwel.','sonne'], pass:['Thronpass','30 Tage lang jeden Tag 60 Nektar, zusammen 1.800, dazu trägt dein Volk Gold. Er endet von selbst und verlängert sich nicht. Geplanter Preis: 4,99 €.','fahne'], gruender:['Goldenes Erbe','550 Nektar und ein Goldrausch, einmal je Spieler. Geplanter Preis: 4,99 €.','topf'], nektar:['Nektar aufladen','Geplante Pakete: '+POTS.map(p => p[2]+' '+tsd(p[0])+' für '+p[1]+' €').join(', ')+'.','n5']};
let euroSel = null; const proz = n => (n*100).toLocaleString('de-DE',{maximumFractionDigits:2})+'\u00a0%';
function chanceT(){ const [g,s,e,l] = packQ(); return `Chance je Karte auf deinem Volkslevel ${cards.vl}: gewöhnlich ${proz(g)}, selten ${proz(s)}, episch ${proz(e)}${l ? ', legendär '+proz(l) : ''}.${cards.vl < 50 ? ' Mit jedem Volkslevel wird das besser.' : ''} Spätestens nach ${225-cards.pe} weiteren Karten kommt eine epische${l ? ', nach '+(750-cards.pl)+' eine legendäre' : ''}.${inOffen(1) ? ' Jede Art ist mit '+proz(ZTEIL)+' ein Insekt.' : ''} Hauptkarten bekommst du zuerst nur in Prüfungen. Gekreuzte Arten gibt es nie zu kaufen.`; }
// Blick in ein Paket: Beschreibung, Wahrscheinlichkeiten und jede Karte, die auf dieser Stufe wirklich gezogen werden kann (Vorlage: vorlagen/waehrung/paket_inhalt.jpg)
const PTEXT = ['Der kleine Einstieg für zwischendurch.','Zehn Karten, eine seltene ist immer dabei.','Viele Karten auf einmal, damit deine Arten schneller aufsteigen.','Der große Schatz: Eine epische Karte ist immer dabei.','Das größte Paket der Schatzkammer mit zwei epischen Karten.'], RFA = ['#ffe9bd','#8fd0ff','#dcaaff','#ffd24a'], RKL = ['gewöhnlich','selten','episch','legendär'];
function packW(P,r,q){   // Chance auf mindestens eine Karte dieser Seltenheit im ganzen Paket. „Sicher“ nur bei echter Garantie
  if (r === 1 && P.r || r === 2 && (P.e || cards.pe+P.n > 225) || r === 3 && cards.pl+P.n >= 750) return '<span class="si">sicher</span>'; const w = 1-(1-q)**P.n; return `<span>${w > .999 ? 'über 99,9\u00a0%' : proz(Math.round(w*1000)/1000)}</span>`; }
function seiteInhalt(i){
  const P = PACK[i], L = packPool(), Q = packQ(L), eg = inOffen(2) ? P.eg.reduce((a,b) => a+b,0) : 0, M = inOffen(3), da = r => L[r].filter(k => cards.c[k]).length, kopf = (f,t,a,b = '') => `<h3 style="--f:${f}">${t}<small>${a}</small><small>${b}</small></h3>`;
  const teil = r => L[r].length ? kopf(RFA[r],RAR[r].n,proz(Q[r])+' je Karte',da(r)+' von '+L[r].length+' entdeckt')+`<div class="gi">${L[r].slice().sort((a,b) => !!cards.c[a]-!!cards.c[b]).map(k => `<div>${pappe(k,67)}${cards.c[k] ? '' : '<span class="ne"><i class="tu t-rabatt"></i><b>neu</b></span>'}</div>`).join('')}</div>` : '';
  const garant = [L[2].length ? `Spätestens nach ${225-cards.pe} weiteren Karten kommt eine epische` : '', L[3].length ? `nach ${750-cards.pl} eine legendäre` : ''].filter(Boolean).join(', ');
  const info = kopf('#ffd24a','Das steckt drin','')+`<p>${PTEXT[i]} ${P.n} Karten von höchstens ${P.m || P.s} Arten. Gleiche Karten heben die Stufe.${inOffen(1) ? ' Im Schnitt sind vier von zehn Arten Insekten.' : ''}</p><div class="ta"><small>Seltenheit</small><small>je Karte</small><small>mindestens eine im Paket</small>${[3,2,1,0].filter(r => L[r].length).map(r => `<b style="--f:${RFA[r]}">${RAR[r].n}</b><span>${proz(Q[r])}</span>${packW(P,r,Q[r])}`).join('')}${M ? `<b style="--f:#9df0a0">Mutierte Art</b><span>–</span>${P.mu === 1 ? '<span class="si">sicher</span>' : `<span>${proz(P.mu)}</span>`}` : ''}${eg ? `<b style="--f:#8fe8dc">Erbgut</b><span class="zw">${P.eg.map((n,j) => n ? n+' '+RKL[j] : '').filter(Boolean).join(', ')}</span>` : ''}</div>${garant ? `<p>${garant}.</p>` : ''}`;
  const mut = M ? kopf('#9df0a0','Mutationen','',P.mu === 1 ? 'eine ist sicher dabei' : proz(P.mu)+' je Paket')+`<div class="mu">${MUT.map((m,j) => `<span style="--f:${RFA[j>>2]}">${m[0]}</span>`).join('')}</div>` : '';
  const kauf = (w,t,x,b,g,f,d,ok) => `<button class="w kf${ok ? '' : ' zu'}" data-buy="${i}" data-w="${w}" aria-label="${w === 's' ? sjP(P.p)+' Sonnenjuwelen' : P.p+' Nektar'} bezahlen" style="${tuP(x,240,b,44)}">${preis(t,0,3,b,37,g,ok ? f : w === 's' ? 'sonne' : 'grau',d)}</button>`;
  const kil = kcImPaket(P,kopf);
  return '<div class="bu pin">'+tuB('stufe_hoch2',2,136,192,190)+tuB('j'+(i+1),16,2,166,146)+tuW(P.t,98,166,24,'go2')+tuW(P.n+' Karten',98,188,16)+tuW(sicher(P) || 'bis zu '+P.m+' Arten',98,205,13,'kl gr2')+(eg ? tuB('erbgut',44,214,20,24)+tuW('+'+eg+' Erbgut',108,227,14.5) : '')
    +kauf('n',nekP(P.p),14,96,17,'gelb',-1,NEK.n >= P.p)+kauf('s',sjPr(P.p),113,70,18,'sonne',1.6,NEK.sj >= sjP(P.p))+ding('data-pk="-1"',tuP(0,286,196,38),'',tuW('Zurück',98,19,16))+`<div class="ih">${info+kil+teil(3)+teil(2)+mut+teil(1)+teil(0)}</div></div>`;
}
function renderShop(){
  dayRoll(); sjCheck(); $('shopN').innerHTML = `<span data-st="sonne">${SONNE}${tsd(NEK.sj)}</span><span>${TROPF}${tsd(NEK.n)}</span>`; zahlPop($('shopN'),NEK.n); document.querySelectorAll('#shopTabs button').forEach(b => { const an = b.dataset.st === (shopTab === 'sonne' ? 'nektar' : shopTab); b.setAttribute('aria-pressed',an); let i = b.querySelector('i'); if (!i) b.appendChild(i = document.createElement('i')); i.className = 'tu t-tab_'+(an ? 'an' : 'aus'); });
  document.querySelector('.shopw').dataset.tab = shopTab === 'sonne' ? 'nektar' : shopTab; $('shopW').className = 'twand t-wand_'+{fenster:'pink', waben:'lila', wunsch:'blau', nektar:'gold', sonne:'gold'}[shopTab]; const alt = $('shopL').querySelector('.wg'), y = alt ? alt.scrollTop : 0;
  $('shopL').innerHTML = PACK[packSel] ? seiteInhalt(packSel) : {fenster:seiteFenster, waben:seiteWaben, wunsch:seiteWunsch, nektar:seiteNektar, sonne:seiteSonne}[shopTab](); if (y && $('shopL').querySelector('.wg')) $('shopL').querySelector('.wg').scrollTop = y;
  { const h = $('shopL').querySelector('.ih'); if (h){ const u = h.offsetWidth/618, m = $('shopL').getBoundingClientRect().bottom-h.getBoundingClientRect().top; if (m > 332*u) h.style.height = Math.floor(m)+'px'; } }   // auf hohen Bildschirmen reicht die Liste bis nach unten
  const E = EUROT[euroSel]; $('packD').hidden = !E;
  if (euroSel === 'chance') { $('packD').hidden = false; $('packB').innerHTML = `<div class="pkA">${juwel(PACK[4])}</div><div><h2>Chancen</h2><p>${chanceT()}</p>${inOffen(3) ? `<p>Mutierte Art je Juwel: ${PACK.map(p => p.t+' '+proz(p.mu)).join(', ')}.</p>` : ''}<button class="go" data-pk="-1">Verstanden</button></div>`; }
  else if (euroSel === 'buch') { $('packD').hidden = false; $('packB').innerHTML = `<div class="pkA"><i class="tu t-n3 jw"></i></div><div><h2>Nektarbuch</h2><p>${DAY_N} für alle drei Tagesaufgaben, ${WEEK_N} extra an jedem siebten vollen Tag, ${RANG_N} für jeden neuen Rang, ${FAM_N} für jede volle Familie im Insektenbuch.</p><p>Sonnenjuwelen: ${SJ_BOSS} für jeden besiegten Boss, ${SJ_GEBIET} für jedes geschaffte Gebiet, ${SJ_BUCH} für das volle Insektenbuch.</p>${NEK.log.length ? NEK.log.slice(0,15).map(l => `<p class="bk"><span>${esc(l[2])}</span><b>${l[1] > 0 ? '+' : ''}${l[1]}${l[3] ? ' '+SONNE : ''}</b></p>`).join('') : '<p>Noch keine Buchung.</p>'}<button class="go" data-pk="-1">Zurück</button></div>`; }
  else if (E) $('packB').innerHTML = `<div class="pkA"><i class="tu t-${E[2]} jw"></i></div><div><h2>${E[0]}</h2><p>${E[1]}</p><p>Kaufen mit echtem Geld ist noch nicht eingebaut. Es wird nichts abgebucht.</p><button class="go" data-pk="-1">Verstanden</button></div>`;
  renderAufg();
}
// Tagesaufgaben: drei Blätter am Ast, Nektar erst wenn alle drei fertig sind (Vorlage: vorlagen/welt/bereich_aufgaben.jpg)
function renderAufg(){
  lobAufgaben(); const voll = misAll() && !NEK.got, rest = 7-NEK.done%7;
  $('questB').innerHTML = `<div class="bu"><div class="w bla" style="${tuP(10,0,550,326)}">${tuB('ast',0,8,540,30)}${NEK.mis.map((m,i) => { const n = Math.min(m.v,Math.floor(NEK.cnt[m.k] || 0)), f = misDone(m), q = n/m.v, x = [22,8,28][i], y = [30,124,222][i]; return `<div class="w blt ${f ? 'ok' : ''}" style="${tuP(x,y,506,90)};--d:${[-.7,.8,-.6][i]}deg">${tuB('schnur',i ? 120 : 110,-16,3.4,30,'background-size:4000% 100%')}${tuB('schnur',390,-16,3.4,30,'background-size:4000% 100%')}${tuB('blatt_'+(f ? 'a' : ['b','c','b'][i]),0,0,506,88)}<i class="sy">${sym(MIS[m.k].s)}</i>${tuW(MIS[m.k].t(m.v),116,22,19,'li du')}${bal(114,55,240,15,q,'hell')}${f ? tuB('haken',398,16,52,44) : tuB('ant_rot',104+q*212,32,38,28)+tuB('tropfen',358,45,20,27)+tuW(tsd(n)+' von '+tsd(m.v),428,56,15,'du',96)}</div>`; }).join('')}</div>
   <div class="w loh" style="${tuP(574,0,262,326)}">${tuB('wurzel',24,-4,212,46)}${tuB('tropfen',74,34,112,150,voll ? '--ani:1' : '')}${tuW(DAY_N,130,122,36)}${tuB('ant_rot',22,150,80,59)}${tuB('ant_braun',156,150,80,59,'transform:scaleX(-1)')}<button class="w hol" id="misGet" ${voll ? '' : 'disabled'} style="${tuP(16,200,232,54)}">${tuB(voll ? 'brett_gelb' : 'stufe_flach',0,0,232,54)}${tuW(NEK.got ? 'Morgen kommen neue' : voll ? 'Abholen' : misN()+' von '+NEK.mis.length+' fertig',114,voll ? 24 : 27,voll ? 24 : 17,voll ? 'du' : '')}</button>
   ${tuB('schnur',10,254,244,20)}${[...Array(7).keys()].map(i => { const a = 30+i*33, b = 262+Math.sin(i*.55)*8; return i === 6 ? tuB('tropfen',a-10,b-4,36,48)+tuW(WEEK_N,a+7,b+27,13) : tuB(i < NEK.done%7 ? 'tropfen' : 'tropfenleer',a-9,b,22,30); }).join('')}${tuW(`Noch ${rest} ${rest > 1 ? 'volle Tage' : 'voller Tag'}: ${WEEK_N} extra`,130,318,13.5)}</div></div>`;
}
setInterval(() => { const e = $('tagRest'); if (e) e.textContent = stdRest(); },30000);
for (const id of ['shopTabs','shopN']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b){ shopTab = b.dataset.st; packSel = -1; $('shopL').scrollTop = 0; renderShop(); } });
$('shopL').addEventListener('click', e => { const b = e.target.closest('[data-buy],[data-st],[data-pk],[data-off],[data-eu],[data-wu],[data-wk],[data-ges],[data-inf],[data-buch]'); if (!b || b.disabled) return; const D = b.dataset;
  if (D.st){ shopTab = D.st; packSel = -1; sfx('click',.3); $('shopL').scrollTop = 0; return renderShop(); }
  if ('ges' in D){ gesHol(); return renderShop(); } if ('inf' in D || 'buch' in D){ euroSel = 'inf' in D ? 'chance' : 'buch'; return renderShop(); }
  if (D.buy){ const P = PACK[+D.buy], s = D.w === 's', fehlt = s ? sjP(P.p)-NEK.sj : P.p-NEK.n; if (fehlt > 0) return toastShop(s ? fehlt > 1 ? `Es fehlen ${tsd(fehlt)} Sonnenjuwelen.` : 'Es fehlt ein Sonnenjuwel.' : `Es fehlen ${tsd(fehlt)} Nektar.`); packSel = -1; buyPack(+D.buy,s); return renderShop(); }
  if (D.pk){ packSel = +D.pk; sfx('click',.3); $('shopL').scrollTop = 0; return renderShop(); } if (D.eu){ euroSel = D.eu; return renderShop(); } if (D.wu){ wunsch = D.wu; sfx('click',.3); return renderShop(); }
  if (D.wk){ const k = D.wk, p = WUNSCH[NATUR[k].r]; cardT.pull(); if (!cards.c[k] || lvInfo(k).max || !nektar(-p,'Traumkarte '+SPECIES[k].n)) return renderShop(); giveStacks([[k,1]],'Traumkarte'); return renderShop(); }
  nekT.pull(); const i = +D.off, o = NEK.sold[i]; if (!o || o.out) return renderShop(); if (lvInfo(o.k).max) return toastShop('Diese Art hat schon ihre höchste Stufe.'); if (NEK.n < o.p) return toastShop('Es fehlen '+tsd(o.p-NEK.n)+' Nektar.'); if (!nektar(-o.p, o.n+' × '+SPECIES[o.k].n)) return; NEK.sold[i].out = true; saveNek(); giveStacks([[o.k,o.n]], 'Angebot des Tages'); renderShop(); });
function toastShop(t){ let x = $('shopL').querySelector('.hinT'); if (!x){ x = document.createElement('p'); x.className = 'hinT'; $('shopL').appendChild(x); } x.textContent = t; clearTimeout(toastShop.t); toastShop.t = setTimeout(() => x.remove(),2200); }
$('packB').addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (!b) return; packSel = -1; euroSel = null; renderShop(); });
$('questB').addEventListener('click', e => { if (!e.target.closest('#misGet')) return; nekT.pull(); if (!misAll() || NEK.got) return renderShop(); NEK.got = true; NEK.done++; nektar(DAY_N, 'Alle Tagesaufgaben'); expPlus(EXPT.aufgabe*3); if (NEK.done%7 === 0) nektar(WEEK_N, 'Siebter voller Tag'); sfx('thud',.5); renderShop(); });
dayRoll();
