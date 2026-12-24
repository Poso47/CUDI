// ---------- Nektar (Spielwährung), Tagesaufgaben und Shop ----------
// Jede Buchung läuft über nektar(betrag, grund). Eine spätere Aufladung dockt nur dort an.
// Rechnung dazu: PLAN.md, Abschnitt „Nektar und Waben“.
const NEK0 = () => ({n:0, log:[], day:'', mis:[], cnt:{}, sold:[], done:0, got:false});
function cleanNek(s){
  if (!s || typeof s !== 'object' || Array.isArray(s) || ('n' in s && !Number.isFinite(s.n))) return null; const o = Object.assign(NEK0(), s);
  o.n = Math.max(0,Math.floor(o.n)); o.done = Number.isFinite(o.done) ? Math.max(0,o.done) : 0; for (const k of ['log','mis','sold']) if (!Array.isArray(o[k])) o[k] = []; if (!o.cnt || typeof o.cnt !== 'object') o.cnt = {}; o.mis = o.mis.filter(m => m && MIS[m.k]); if (!o.mis.length) o.day = ''; return o;
}
const NEK = NEK0();
const saveNek = () => nekT.save();
const esc = s => String(s).replace(/[&<>"']/g, m => '&#'+m.charCodeAt(0)+';');
const NKI = '<svg class="nk" viewBox="0 0 20 24" aria-label="Nektar"><path d="M10 1C13 7 18 11 18 16a8 7 0 0 1-16 0C2 11 7 7 10 1Z" fill="#ffb62e" stroke="#4a2a08" stroke-width="2"/><path d="M6 16a4 4 0 0 0 3 4" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/></svg>';
function nektar(d, why){ nekT.pull(); if (NEK.n+d < 0) return false; NEK.n += d; NEK.log.unshift([Date.now(), d, why]); NEK.log.length = Math.min(NEK.log.length,40); saveNek(); return true; }
const DAY_N = 20, WEEK_N = 60, RANG_N = 100;   // alle drei Tagesaufgaben, jeder siebte volle Tag, jeder neue Rang

const MIS = {
  food:{v:1200, t:n => n+' Futter sammeln'}, born:{v:100, t:n => n+' Ameisen aufziehen'}, kill:{v:60, t:n => n+' Gegner besiegen'},
  dig:{v:80, t:n => n+' Blöcke graben'}, win:{v:2, t:n => n === 1 ? 'Ein Level gewinnen' : n+' Level gewinnen'}, duel:{v:1, t:() => 'Ein Duell zu Ende spielen'},
};
Object.assign(NEK, store.safe('ameisenreich.nektar.v1', cleanNek));
// Hat nur eines der Fenster schon den neuen Tag, gilt dessen Tagesblock ganz
const nekT = store.teil('ameisenreich.nektar.v1', NEK, cleanNek, (n,b,a,m) => { if (a.day !== m.day){ const s = m.day !== b.day ? m : a; for (const k of ['day','mis','cnt','got','sold']) n[k] = s[k]; } return n; });
// Zweites Fenster oder zweiter Tab: Änderungen sofort übernehmen, sonst überschreibt das ältere Fenster Karten und Nektar
addEventListener('storage', e => { const T = {'ameisenreich.karten.v1':cardT, 'ameisenreich.nektar.v1':nekT}[e.key]; if (T && T.pull() && !$('menu').hidden) try { syncMenu(); } catch(x){ dbgError(x,'fenster'); } });
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
const duelFree = () => cards.won >= 6;
function dayRoll(){   // neuer Tag: drei Aufgaben und drei Angebote, für den ganzen Tag gleich
  const t = today(); if (NEK.day === t && NEK.mis.every(m => m.v)) return; let h = 7; for (const ch of t) h = (h*31+ch.charCodeAt(0))|0; const r = mulberry32(h);
  const pick = (l,n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice((r()*l.length)|0,1)[0]); return o; };
  const f = cards.won < 3 ? .15 : cards.won < 7 ? .4 : 1; NEK.day = t; NEK.cnt = {}; NEK.got = false;
  NEK.mis = pick(Object.keys(MIS).filter(k => (k !== 'duel' || duelFree()) && (k !== 'kill' || cards.won >= 3)), 3).map(k => ({k, v:Math.max(1,Math.round(MIS[k].v*f))}));
  const own = q => Object.keys(cards.c).filter(k => NATUR[k] && !isZ(k) && NATUR[k].r === q), offer = [...pick(own(1),1), ...pick(own(0),3)].slice(0,3);
  NEK.sold = offer.map(k => NATUR[k].r ? {k, n:2, p:110, out:false} : {k, n:5, p:90, out:false}); saveNek();
}
const misAdd = (k,n) => { if (n > 0) NEK.cnt[k] = (NEK.cnt[k] || 0)+n; };
let misB = null;
function misTick(){   // Zuwachs im laufenden Spiel zählen
  if (!G || G.demo) return; dayRoll(); const c = G.colonies[0], now = {food:c.st.gathered, born:c.st.born, kill:c.st.kills, dig:c.nest ? c.nest.dug : 0};
  if (misB && misB.g === G){ let ch = false; for (const k in now) if (now[k] > misB.s[k]){ misAdd(k, now[k]-misB.s[k]); ch = true; } if (ch) saveNek(); }
  misB = {g:G, s:now};
}
setInterval(() => { try { misTick(); } catch(e){ dbgError(e,'aufgaben'); } }, 1000);
const misDone = m => (NEK.cnt[m.k] || 0) >= m.v, misN = () => NEK.mis.filter(misDone).length, misAll = () => NEK.mis.length > 0 && misN() === NEK.mis.length;

// ---------- Waben ----------
// n Karten in höchstens s Stapeln gleicher Karten, r/e = garantierte seltene/epische
const PACK = [
  {t:'Kleine Wabe', n:3, s:2, m:3, p:60, z:1}, {t:'Honigwabe', n:10, s:3, m:4, p:180, r:1, z:3}, {t:'Volle Wabe', n:30, s:5, p:480, r:5, z:4},
  {t:'Königinnenwabe', n:80, s:7, p:1120, r:14, e:1, z:5}, {t:'Schatzwabe', n:200, s:9, p:2400, r:36, e:2, z:7},
];
const POTS = [[100,'0,99'],[550,'4,99'],[1200,'9,99'],[2600,'19,99'],[7000,'49,99']];   // geplante Aufladung, noch ohne Bezahlung
function rollPack(P){
  const q = [0,0,0,0]; for (let i=0;i<P.n;i++) q[rollR()]++;
  while (q[2] < (P.e || 0) && q[0]){ q[0]--; q[2]++; cards.pe = 0; } while (q[1] < (P.r || 0) && q[0]){ q[0]--; q[1]++; }
  const out = new Map(), left = () => P.s-out.size;
  for (const r of [3,2,1,0]){ let m = q[r]; if (!m) continue; const later = [2,1,0].filter(x => x < r && q[x]).length, max = r > 1 ? 1 : r === 1 ? Math.max(1,Math.round(P.s*.35)) : P.s;
    const k = Math.max(1, Math.min(max, m, left()-later)), sp = []; for (let i=0;i<k;i++){ const x = rollSp(r,sp); if (x) sp.push(x); }
    sp.forEach(x => { out.set(x,(out.get(x) || 0)+1); m--; }); const w = sp.map(() => .3+Math.random()), W = w.reduce((a,b) => a+b,0);
    while (m-- > 0){ let y = Math.random()*W, i = 0; while (i < w.length-1 && (y -= w[i]) > 0) i++; out.set(sp[i],out.get(sp[i])+1); } }
  return [...out].sort((a,b) => NATUR[a[0]].r-NATUR[b[0]].r);
}
function giveStacks(l, title){ const lv0 = {}; for (const [k] of l) lv0[k] = cards.c[k] ? cardLv(k) : 0; for (const [k,n] of l) cards.c[k] = (cards.c[k] || 0)+n; saveCards(); openWabe(l, lv0, title); }
function buyPack(i){ const P = PACK[i]; if (!P || !nektar(-P.p, P.t)) return; giveStacks(rollPack(P), P.t); }
function openWabe(l, lv0, t){   // Zellen einzeln antippen oder alle auf einmal
  $('wbT').textContent = t; $('wbGrid').innerHTML = l.map(([k,n],i) => { const r = RAR[NATUR[k].r], lv = cardLv(k);
    return `<button class="cell r${NATUR[k].r}" data-w="${i}" style="--rc:${r.c}" aria-label="Zelle öffnen"><span class="lid"></span><span class="in"><img src="${antPic(k)}" alt=""><i class="mul">×${n}</i><b>${spName(k)}</b><small>${r.s} ${!lv0[k] ? 'Neu!' : lv > lv0[k] ? 'Stufe '+lv+'!' : r.n}</small></span></button>`; }).join('');
  $('wbOk').textContent = 'Alle öffnen'; $('wabe').hidden = false;
}
const openCell = b => { if (b.classList.contains('auf')) return; b.classList.add('auf'); sfx(b.classList.contains('r0') ? 'click' : 'thud', .6); if (!$('wbGrid').querySelector('.cell:not(.auf)')) $('wbOk').textContent = 'Fertig'; };
$('wbGrid').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) openCell(b); });
$('wbOk').addEventListener('click', () => { const l = [...$('wbGrid').querySelectorAll('.cell:not(.auf)')]; if (l.length) l.forEach((b,i) => setTimeout(() => openCell(b), i*110)); else { $('wabe').hidden = true; renderStory(); } });

// ---------- Shop: eigenes Fenster ----------
let shopTab = 'waben', packSel = -1;
const HEXP = [[0,0],[1,0],[.5,.87],[-.5,.87],[-1,0],[-.5,-.87],[.5,-.87]];
const combArt = z => { const s = z === 1 ? 34 : z < 5 ? 20 : 16, c = ['#ffb62e','#ffb62e','#ff9f2e','#ffcf4a','#ffe27a'][[1,3,4,5,7].indexOf(z)];
  return `<svg viewBox="-50 -48 100 96" aria-hidden="true">${HEXP.slice(0,z).map(([x,y],i) => { const X = (x-(z === 3 ? .5 : z === 4 ? .25 : 0))*s*1.78, Y = (y-(z === 3 ? .3 : z > 3 && z < 7 ? .43 : 0))*s*1.78, P = f => [0,1,2,3,4,5].map(k => (X+Math.sin(k*1.0472)*s*f).toFixed(1)+','+(Y+Math.cos(k*1.0472)*s*f).toFixed(1)).join(' '); return `<polygon points="${P(1)}" fill="#8a4a10" stroke="#3a1c04" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${P(.74)}" fill="${i && z > 5 && i%3 === 0 ? '#e59bff' : c}"/><ellipse cx="${(X-s*.2).toFixed(1)}" cy="${(Y-s*.3).toFixed(1)}" rx="${s*.24}" ry="${s*.12}" fill="#fff6d8" opacity=".75"/>`; }).join('')}</svg>`; };
function renderShop(){
  dayRoll(); $('shopN').innerHTML = NKI+NEK.n; document.querySelectorAll('#shopTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === shopTab));
  $('shopL').innerHTML = shopTab === 'waben' ? `<div class="shelf">${PACK.map((P,i) => `<button class="pk p${i}" data-pk="${i}">${combArt(P.z)}<b>${P.t}</b><small>${P.n} Karten</small><span class="price">${NKI}${P.p}</span></button>`).join('')}</div>`
    : shopTab === 'angebot' ? (NEK.sold.length ? `<div class="shelf three">${NEK.sold.map((o,i) => `<button class="pk" data-off="${i}" style="--rc:${RAR[NATUR[o.k].r].c}" ${o.out || NEK.n < o.p ? 'disabled' : ''}><img src="${antPic(o.k)}" alt=""><b>${spName(o.k)} ×${o.n}</b><small>Stufe ${cardLv(o.k)}${lvInfo(o.k).max ? '' : ', noch '+lvInfo(o.k).noch+' bis zur nächsten'}</small><span class="price">${o.out ? 'Gekauft' : NKI+o.p}</span></button>`).join('')}</div><p class="sn">Jeden Tag drei neue Angebote, nur für Arten, die du schon hast.</p>` : '<p class="sn">Angebote gibt es, sobald du Karten hast.</p>')
    : `<div class="shelf">${POTS.map(([n,e]) => `<div class="pk pot">${NKI}<b>${n} Nektar</b><small>geplant: ${e} €</small></div>`).join('')}</div><p class="sn">Aufladen geht noch nicht. Nektar bekommst du zurzeit nur durch Spielen: ${DAY_N} für alle drei Tagesaufgaben, ${WEEK_N} extra an jedem siebten vollen Tag und ${RANG_N} für jeden neuen Rang.</p>
      <details><summary>Nektarbuch</summary>${NEK.log.length ? NEK.log.slice(0,15).map(l => `<p class="bk"><span>${esc(l[2])}</span><b>${l[1] > 0 ? '+' : ''}${l[1]}</b></p>`).join('') : '<p>Noch keine Buchung.</p>'}</details>`;
  const P = PACK[packSel]; $('packD').hidden = !P; if (P) $('packB').innerHTML = `<div class="pkA">${combArt(P.z)}</div><div><h2>${P.t}</h2><p><b>${P.n} Karten</b> von höchstens ${P.m || P.s} Arten. Gleiche Karten stapeln sich und heben die Stufe.</p>${P.r ? `<p>Garantiert: mindestens ${P.r} ${P.r === 1 ? 'seltene' : 'seltene'}${P.e ? ' und '+P.e+(P.e === 1 ? ' epische' : ' epische') : ''} ${P.r+(P.e || 0) === 1 ? 'Karte' : 'Karten'}.</p>` : ''}
    <p class="sn">Chance je Karte: gewöhnlich 81,95 %, selten 17 %, episch 0,9 %, legendär 0,15 %. Spätestens nach ${225-cards.pe} weiteren Karten kommt eine epische, nach ${750-cards.pl} eine legendäre. Hauptkarten bekommst du zuerst nur in Prüfungen.</p>
    <button class="go" data-buy="${packSel}" ${NEK.n < P.p ? 'disabled' : ''}>${NEK.n < P.p ? 'Es fehlen '+(P.p-NEK.n)+' Nektar' : 'Kaufen für '+P.p+' Nektar'}</button><button class="go ghost" data-pk="-1">Zurück</button></div>`;
  // Tagesaufgaben: eigene Seite, Nektar erst wenn alle drei fertig sind
  $('homeQ').hidden = !cards.won; $('homeQ').innerHTML = `<b>Tagesaufgaben</b><span>${misAll() && !NEK.got ? 'Belohnung abholen' : NEK.got ? 'Für heute geschafft' : misN()+' von '+NEK.mis.length}</span>`; $('homeQ').classList.toggle('rdy', misAll() && !NEK.got);
  $('questB').innerHTML = `<div class="side">${NEK.mis.map(m => { const n = Math.min(m.v, Math.floor(NEK.cnt[m.k] || 0)); return `<div class="mis ${misDone(m) ? 'ok' : ''}"><p>${MIS[m.k].t(m.v)}</p><em>${misDone(m) ? 'Fertig' : n+' / '+m.v}</em><span class="xp"><i style="width:${Math.round(n/m.v*100)}%"></i></span></div>`; }).join('')}</div>
    <div class="side"><h3>${NKI}${DAY_N} Nektar</h3><p>Die Belohnung gibt es erst, wenn alle drei Aufgaben fertig sind. Morgen kommen neue.</p><button class="go" id="misGet" ${misAll() && !NEK.got ? '' : 'disabled'}>${NEK.got ? 'Abgeholt' : misAll() ? 'Abholen' : misN()+' von '+NEK.mis.length+' fertig'}</button><p class="lbl" style="margin-top:14px">Jeder siebte volle Tag: ${WEEK_N} extra</p><div class="week">${[...Array(7).keys()].map(i => `<i class="${i < NEK.done%7 ? 'on' : ''}"></i>`).join('')}</div><p class="sn">Ein verpasster Tag kostet dich nichts.</p></div>`;
}
$('shopTabs').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b){ shopTab = b.dataset.st; renderShop(); } });
$('shopL').addEventListener('click', e => { const b = e.target.closest('[data-pk],[data-off]'); if (!b || b.disabled) return;
  if (b.dataset.pk){ packSel = +b.dataset.pk; return renderShop(); }
  nekT.pull(); const i = +b.dataset.off, o = NEK.sold[i]; if (!o || o.out || !nektar(-o.p, o.n+' × '+SPECIES[o.k].n)) return; NEK.sold[i].out = true; saveNek(); giveStacks([[o.k,o.n]], 'Angebot des Tages'); renderShop(); });
$('packB').addEventListener('click', e => { const b = e.target.closest('[data-buy],[data-pk]'); if (!b || b.disabled) return; packSel = -1; if (b.dataset.buy) buyPack(+b.dataset.buy); renderShop(); });
$('questB').addEventListener('click', e => { if (!e.target.closest('#misGet')) return; nekT.pull(); if (!misAll() || NEK.got) return renderShop(); NEK.got = true; NEK.done++; nektar(DAY_N, 'Alle Tagesaufgaben'); if (NEK.done%7 === 0) nektar(WEEK_N, 'Siebter voller Tag'); sfx('thud',.5); renderShop(); });
dayRoll();
