// ---------- Nektar (Spielwährung), Tagesaufgaben und Shop ----------
// Jede Buchung läuft über nektar(betrag, grund). Eine spätere Aufladung dockt nur dort an.
const NEK = Object.assign({n:0, log:[], day:'', mis:[], cnt:{}, sold:[], duels:0}, store.get('ameisenreich.nektar.v1') || {});
const saveNek = () => store.set('ameisenreich.nektar.v1', NEK);
const esc = s => String(s).replace(/[&<>"']/g, m => '&#'+m.charCodeAt(0)+';');
const NKI = '<svg class="nk" viewBox="0 0 20 24" aria-label="Nektar"><path d="M10 1C13 7 18 11 18 16a8 7 0 0 1-16 0C2 11 7 7 10 1Z" fill="#ffb62e" stroke="#4a2a08" stroke-width="2"/><path d="M6 16a4 4 0 0 0 3 4" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/></svg>';
function nektar(d, why){ if (NEK.n+d < 0) return false; NEK.n += d; NEK.log.unshift([Date.now(), d, why]); NEK.log.length = Math.min(NEK.log.length,40); saveNek(); return true; }
const lvNektar = i => 40+10*kapOf(i)+(STORY[i].rang ? 100 : 0);
if (!store.get('ameisenreich.nektar.v1')){ let s = 0; for (let i=0;i<Math.min(cards.won,STORY.length);i++) s += lvNektar(i); if (s) nektar(s, 'Für schon geschaffte Level'); else saveNek(); }

const MIS = {
  food:{v:400, t:'400 Futter sammeln'}, born:{v:40, t:'40 Ameisen aufziehen'}, kill:{v:25, t:'25 Gegner besiegen'},
  dig:{v:40, t:'40 Blöcke graben'}, win:{v:1, t:'Ein Level gewinnen'}, duel:{v:1, t:'Ein Duell zu Ende spielen'},
};
const MIS_N = 30, today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
const duelFree = () => cards.won >= 6;
function dayRoll(){   // neuer Tag: drei Aufgaben und drei Angebote, für den ganzen Tag gleich
  const t = today(); if (NEK.day === t) return; let h = 7; for (const ch of t) h = (h*31+ch.charCodeAt(0))|0; const r = mulberry32(h);
  const pick = (l,n) => { l = l.slice(); const o = []; while (o.length < n && l.length) o.push(l.splice((r()*l.length)|0,1)[0]); return o; };
  NEK.day = t; NEK.cnt = {}; NEK.duels = 0; NEK.mis = pick(Object.keys(MIS).filter(k => k !== 'duel' || duelFree()), 3).map(k => ({k, got:false}));
  const own = q => Object.keys(cards.c).filter(k => NATUR[k] && NATUR[k].r === q);
  const offer = [...pick(own(1),1), ...pick(own(0),3)].slice(0,3);
  NEK.sold = offer.map(k => ({k, p:NATUR[k].r ? 120 : 40, out:false})); saveNek();
}
const misAdd = (k,n) => { if (n > 0) NEK.cnt[k] = (NEK.cnt[k] || 0)+n; };
let misB = null;
function misTick(){   // Zuwachs im laufenden Spiel zählen
  if (!G || G.demo) return; dayRoll(); const c = G.colonies[0], now = {food:c.st.gathered, born:c.st.born, kill:c.st.kills, dig:c.nest ? c.nest.dug : 0};
  if (misB && misB.g === G){ let ch = false; for (const k in now) if (now[k] > misB.s[k]){ misAdd(k, now[k]-misB.s[k]); ch = true; } if (ch) saveNek(); }
  misB = {g:G, s:now};
}
setInterval(() => { try { misTick(); } catch(e){ dbgError(e,'aufgaben'); } }, 1000);
const misDone = m => (NEK.cnt[m.k] || 0) >= MIS[m.k].v;
const misOpen = () => NEK.mis.filter(m => !m.got && misDone(m)).length;

const PACK = {klein:{p:100, n:3, t:'Wabe', s:'3 Zufallskarten'}, gross:{p:300, n:9, t:'Große Wabe', s:'9 Zufallskarten, mindestens 1 seltene'}};
function buyPack(id){
  const P = PACK[id]; if (!nektar(-P.p, P.t)) return;
  const lv0 = {}; for (const k in cards.c) lv0[k] = cardLv(k);
  const l = Array.from({length:P.n}, () => rollCard());
  if (id === 'gross' && !l.some(k => NATUR[k].r > 0)){ const o = Object.keys(NATUR).filter(k => NATUR[k].r === 1 && (!HAUPT.includes(k) || cards.c[k])); l[l.length-1] = o[(Math.random()*o.length)|0]; }
  const got = l.map(giveCard); saveCards(); openWabe(got, lv0, P.t);
}
function openWabe(got, lv0, t){   // Zellen einzeln antippen oder alle auf einmal
  $('wbT').textContent = t; $('wbGrid').innerHTML = got.map((g,i) => { const r = RAR[NATUR[g.k].r], up = cardLv(g.k) > (lv0[g.k] || 1);
    return `<button class="cell r${NATUR[g.k].r}" data-w="${i}" style="--rc:${r.c}" aria-label="Zelle öffnen"><span class="lid"></span><span class="in"><img src="${antPic(g.k)}" alt=""><b>${spName(g.k)}</b><small>${r.s} ${g.neu ? 'Neu!' : up ? 'Stufe '+cardLv(g.k)+'!' : r.n}</small></span></button>`; }).join('');
  $('wbOk').textContent = 'Alle öffnen'; $('wabe').hidden = false;
}
const openCell = b => { if (b.classList.contains('auf')) return; b.classList.add('auf'); sfx(b.classList.contains('r0') ? 'click' : 'thud', .6); if (!$('wbGrid').querySelector('.cell:not(.auf)')) $('wbOk').textContent = 'Fertig'; };
$('wbGrid').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) openCell(b); });
$('wbOk').addEventListener('click', () => { const l = [...$('wbGrid').querySelectorAll('.cell:not(.auf)')]; if (l.length) l.forEach((b,i) => setTimeout(() => openCell(b), i*110)); else { $('wabe').hidden = true; renderStory(); } });

function renderShop(){
  dayRoll(); $('shopN').innerHTML = NKI+NEK.n; const can = p => NEK.n >= p ? '' : 'disabled';
  $('shopL').innerHTML = `<div class="packs">${Object.keys(PACK).map(k => { const P = PACK[k]; return `<button class="pack ${k}" data-buy="${k}" ${can(P.p)}><i class="comb"></i><b>${P.t}</b><small>${P.s}</small><span class="price">${NKI}${P.p}</span></button>`; }).join('')}</div>
    ${NEK.sold.length ? '<p class="lbl">Heute im Angebot</p><div class="strip">' : ''}${NEK.sold.map((o,i) => `<button class="kc r${NATUR[o.k].r}" data-off="${i}" style="--rc:${RAR[NATUR[o.k].r].c}" ${o.out ? 'disabled' : can(o.p)}><img src="${antPic(o.k)}" alt=""><b>${spName(o.k)}</b><small>Stufe ${cardLv(o.k)}</small><span class="price">${o.out ? 'Gekauft' : NKI+o.p}</span></button>`).join('')}${NEK.sold.length ? '</div>' : ''}
    <details><summary>Chancen und Regeln</summary><p>Je Karte: gewöhnlich 81,95 %, selten 17 %, episch 0,9 %, legendär 0,15 %. Spätestens die 225. Karte ohne epische ist episch, spätestens die 750. ohne legendäre ist legendär. Hauptkarten bekommst du zuerst nur in Prüfungen.</p><p>Im Angebot sind nur Arten, die du schon hast. Neue Arten stecken in Waben und Level-Belohnungen.</p></details>`;
  $('shopR').innerHTML = `<h3>Nektar verdienen</h3>${NEK.mis.map((m,i) => { const M = MIS[m.k], n = Math.min(M.v, Math.floor(NEK.cnt[m.k] || 0)), d = misDone(m);
    return `<div class="mis"><p>${M.t}</p>${m.got ? '<em>Abgeholt</em>' : d ? `<button data-mis="${i}">${NKI}${MIS_N} abholen</button>` : `<em>${n} / ${M.v}</em>`}<span class="xp"><i style="width:${Math.round(n/M.v*100)}%"></i></span></div>`; }).join('')}
    <p class="lbl2">Neue Aufgaben gibt es jeden Tag. Neue Level bringen 40 bis 200 Nektar${duelFree() ? ', Duelle 15 bis 30' : ''}.</p>
    <details><summary>Nektarbuch</summary>${NEK.log.length ? NEK.log.slice(0,15).map(l => `<p class="bk"><span>${esc(l[2])}</span><b>${l[1] > 0 ? '+' : ''}${l[1]}</b></p>`).join('') : '<p>Noch keine Buchung.</p>'}</details>`;
}
$('shopL').addEventListener('click', e => { const b = e.target.closest('[data-buy],[data-off]'); if (!b || b.disabled) return;
  if (b.dataset.buy) buyPack(b.dataset.buy); else { const o = NEK.sold[+b.dataset.off]; if (!o || o.out || !nektar(-o.p, 'Karte '+SPECIES[o.k].n)) return; o.out = true; saveNek(); const lv0 = {[o.k]:cardLv(o.k)}; const g = giveCard(o.k); saveCards(); openWabe([g], lv0, 'Neue Karte'); }
  renderShop(); });
$('shopR').addEventListener('click', e => { const b = e.target.closest('[data-mis]'); if (!b) return; const m = NEK.mis[+b.dataset.mis]; if (m && !m.got && misDone(m)){ m.got = true; nektar(MIS_N, 'Aufgabe: '+MIS[m.k].t); sfx('thud',.5); renderShop(); } });
dayRoll();
