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
  {t:'Bernsteinwabe', n:3, s:2, m:3, p:60, z:1, f:'bern'}, {t:'Goldwabe', n:10, s:3, m:4, p:180, r:1, z:3, f:'gold'}, {t:'Rubinwabe', n:30, s:5, p:480, r:5, z:4, f:'rubin'},
  {t:'Kronenwabe', n:80, s:7, p:1120, r:14, e:1, z:5, f:'krone'}, {t:'Ewige Wabe', n:200, s:9, p:2400, r:36, e:2, z:7, f:'ewig'},
];
const POTS = [[100,'0,99','Tropfen'],[550,'4,99','Kelch'],[1200,'9,99','Krug'],[2600,'19,99','Quelle'],[7000,'49,99','Nektarmeer']], WUNSCH = [0,55,1500,6000];   // geplante Aufladung, noch ohne Bezahlung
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
function giveStacks(l, title, P){ const lv0 = {}; for (const [k] of l) lv0[k] = cards.c[k] ? cardLv(k) : 0; for (const [k,n] of l) cards.c[k] = (cards.c[k] || 0)+n; saveCards(); openWabe(l, lv0, title, P); }
function buyPack(i){ const P = PACK[i]; if (!P || !nektar(-P.p, P.t)) return; giveStacks(rollPack(P), P.t, P); }
// Öffnen in drei Schritten: Wabe antippen, die beste Karte groß, danach alle Karten in der Übersicht
let wb = null;
function openWabe(l, lv0, t, wabe){ wb = {l, lv0, t, z:0, P:wabe || PACK[l.length > 2 ? 1 : 0]}; $('wabe').hidden = false; wbZeig(); }
const wbNeu = (k,lv0) => !lv0[k] ? 'neu in deiner Sammlung' : cardLv(k) > lv0[k] ? 'jetzt Stufe '+cardLv(k) : lvInfo(k).max ? 'höchste Stufe für deinen Rang' : 'noch '+lvInfo(k).noch+' bis Stufe '+(cardLv(k)+1);
function wbZeig(){
  const {l,lv0,t,z,P} = wb, best = l[l.length-1], r = NATUR[best[0]].r, R = RAR[r]; $('wabe').className = 'overlay wz'+z+' r'+(z ? r : 0); $('wabe').style.setProperty('--rc',z ? R.c : EDEL[P.f][0]);
  const w = {bern:-24,krone:20,rubin:16,ewig:-18,gold:34}; $('wbT').textContent = z === 1 ? R.s+' '+R.n+'!' : z ? 'Deine Karten' : t; $('wbOk').textContent = z ? z === 1 ? 'Weiter' : 'Fertig' : 'Öffnen';
  if (!z) $('wbGrid').innerHTML = `<button class="wbZu" data-auf aria-label="Wabe öffnen">${edelWabe(P,1)}</button><p>${l.reduce((n,x) => n+x[1],0)} Karten</p>`;
  else if (z === 1){ const o = l.slice(0,-1).reverse(), H = o.filter((_,i) => i%2 === 0).slice(0,3), V = o.filter((_,i) => i%2).slice(0,3), fae = (A,q) => `<div class="fae ${q}">${A.map(([k,n],i) => edelKarte(k,{x:'×'+n, css:`--i:${i-(A.length-1)/2}`})).join('')}</div>`;
    $('wbGrid').innerHTML = Object.keys(w).map((f,i) => `<i class="splitt s${i}" style="transform:rotate(${w[f]}deg)">${edelWabe({z:1,f})}</i>`).join('')+fae(H,'li')+`<div class="gr">${edelKarte(best[0],{x:best[1] > 1 ? '×'+best[1] : ''})}</div>`+fae(V,'re')+`<p><b>${SPECIES[best[0]].n}</b>${wbNeu(best[0],lv0)}</p>`; }
  else $('wbGrid').innerHTML = `<div class="alle">${l.slice().reverse().map(([k,n]) => `<div>${edelKarte(k,{x:'×'+n})}<small>${wbNeu(k,lv0)}</small></div>`).join('')}</div>`;
}
function wbWeiter(){ if (!wb) return; if (wb.z === 2){ $('wabe').hidden = true; wb = null; return renderStory(); } wb.z++; if (wb.z === 1) sfx('thud',.4+.15*NATUR[wb.l[wb.l.length-1][0]].r); else sfx('click',.5); wbZeig(); }
$('wbGrid').addEventListener('click', e => { if (e.target.closest('[data-auf]')) wbWeiter(); });
$('wbOk').addEventListener('click', wbWeiter);

// ---------- Shop: eigenes Fenster ----------
let shopTab = 'fenster', packSel = -1, wunsch = null;
const EDEL = {bern:['#ffd98a','#f59a1e','#a8500a','#7a3e10'], gold:['#fff3a0','#ffc21e','#c27a04','#8a5a04'], rubin:['#ff9aa8','#e0183c','#7a0420','#6a0a24'], krone:['#e8a8ff','#a030e8','#4a0a90','#3e0f78'], ewig:['#c8fff4','#18c8d8','#0a4aa8','#063c74']};
const HEXP = [[0,0],[1,0],[.5,.87],[-.5,.87],[-1,0],[-.5,-.87],[.5,-.87]]; let ewNr = 0;
function edelWabe(P,kr){   // Edelstein-Waben mit Schliff
  const z = P.z, [a,b,d] = EDEL[P.f], id = 'ew'+(++ewNr), s = z === 1 ? 36 : z < 5 ? 22 : 17.5, K = kr && z > 4, X6 = (X,Y,f) => [0,1,2,3,4,5].map(k => [(X+Math.sin(k*1.0472)*s*f).toFixed(1),(Y+Math.cos(k*1.0472)*s*f).toFixed(1)]);
  return `<svg class="ew" viewBox="-54 -${K ? 66 : 54} 108 ${K ? 118 : 108}" aria-hidden="true"><defs><linearGradient id="${id}r" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#ffb52a"/><stop offset="1" stop-color="#a85a08"/></linearGradient><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+HEXP.slice(0,z).map(([x,y]) => { const X = (x-(z === 3 ? .5 : z === 4 ? .25 : 0))*s*1.78, Y = (y-(z === 3 ? .3 : z > 3 && z < 7 ? .43 : 0))*s*1.78, p = X6(X,Y,1), q = X6(X,Y,.8), r = X6(X,Y,.42);
    return `<polygon points="${p.join(' ')}" fill="url(#${id}r)" stroke="#2a1006" stroke-width="2.4" stroke-linejoin="round"/>`+[0,1,2,3,4,5].map(k => { const n = (k+1)%6; return `<polygon points="${q[k]} ${q[n]} ${r[n]} ${r[k]}" fill="${k > 1 && k < 5 ? a : k ? b : d}"/>`; }).join('')+`<polygon points="${r.join(' ')}" fill="url(#${id}m)"/><path d="M${r[2]}L${r[3]}L${q[3]}L${q[2]}Z" fill="#fff" opacity=".45"/>`; }).join('')+(K ? `<g transform="translate(0 ${z === 5 ? -31 : -44})"><path d="M-17 0L-21-15-9-8 0-21 9-8 21-15 17 0Q0 5-17 0Z" fill="url(#${id}r)" stroke="#2a1006" stroke-width="2.6" stroke-linejoin="round"/></g>` : '')+'</svg>'; }
const WANDB = {};
function wandBild(k){   // Kartenhintergrund: die Wand des eigenen Reviers
  if (WANDB[k] !== undefined) return WANDB[k]; let u = ''; try { const L = biom(), B = L && (L.BIO['s5_'+k+'_3'] || L.BIO['s5_'+k+'_2'] || L.BIO['r_'+k]); if (B && B.w){ const [c,x] = mkCv(240,208); B.w(x,0,0,240,208,mulberry32(7),44); u = c.toDataURL('image/jpeg',.86); } } catch(e){ DBG.errors.push({t:0, msg:'Karte '+k+': '+e.message}); } return WANDB[k] = u; }
function edelKarte(k,o = {}){ const r = NATUR[k].r, R = RAR[r], st = o.st || cardLv(k), w = wandBild(k); return `<span class="kt r${r}" style="--rc:${R.c};${o.css || ''}"><span class="kb" ${w ? `style="background-image:url(${w})"` : ''}><img src="${antPic(k,st)}" alt=""></span><i class="ks">${R.s}</i><b>${SPECIES[k].n.replace(/([a-zäöüß]{5,})(ameise)/,'$1\u00ad$2')}</b><small>${'★'.repeat(st)}<u>${'★'.repeat(5-st)}</u></small>${o.x ? `<em>${o.x}</em>` : ''}</span>`; }
const tsd = n => String(n).replace(/\B(?=(\d{3})+$)/g,'.'), nekPreis = n => `<span class="gp">${NKI}${tsd(n)}</span>`, euro = e => `<span class="gp eu">${e} €</span><small class="nn">Noch nicht kaufbar</small>`;
const tagNr = () => Math.floor(Date.now()/864e5), sicher = P => P.r ? `${P.r} seltene${P.e ? ', '+P.e+' epische' : ''} sicher` : '';
const wunschL = () => Object.keys(cards.c).filter(k => NATUR[k] && !isZ(k) && NATUR[k].r > 0).sort((a,b) => NATUR[a].r-NATUR[b].r || (a < b ? -1 : 1));
function seiteFenster(){
  const P = PACK[3], ep = Object.keys(NATUR).filter(k => !isZ(k) && NATUR[k].r === 2), k = ep[tagNr()%ep.length], i = NEK.sold.findIndex(o => !o.out), o = NEK.sold[Math.max(0,i)];
  return `<div class="sf"><button class="ed kron" data-pk="3"><i class="str"></i><em class="bd">Im Rampenlicht</em><i class="inf">i</i><span class="dz">${edelWabe(P,1)}${edelKarte(k,{st:3})}</span><b>${P.t}</b><small>${P.n} Karten · eine epische ist immer dabei</small>${nekPreis(P.p)}</button>
   <button class="ed pass" data-eu="pass"><i class="str"></i><img src="${antPic('atta',5)}" alt="" class="gold"><b>Reichspass</b><small>30 Tage je 40 Nektar und dein Volk in Gold. Endet von selbst.</small>${euro('9,99')}</button>
   <div class="sp2">${o ? `<button class="ed heute" data-off="${Math.max(0,i)}" ${o.out ? 'disabled' : ''}>${edelKarte(o.k)}<span class="tx"><b>Heute für dich</b><strong>×${o.n}</strong><small>${lvInfo(o.k).max ? 'Höchste Stufe für deinen Rang' : 'Noch '+lvInfo(o.k).noch+' bis Stufe '+(cardLv(o.k)+1)}</small>${o.out ? '<span class="gp">Gekauft</span>' : nekPreis(o.p)}</span></button>` : `<div class="ed heute"><span class="tx"><b>Heute für dich</b><small>Dein Tagesangebot kommt, sobald du mehr Karten hast.</small></span></div>`}
   <button class="ed gruen" data-eu="gruender">${edelWabe(PACK[1])}<span class="tx"><b>Gründerschatz</b><small>550 Nektar + Goldwabe, einmalig</small>${euro('4,99')}</span></button></div></div>`; }
const seiteWaben = () => `<div class="fuenf">${PACK.map((P,i) => `<button class="ed wab" data-pk="${i}" style="--a:${EDEL[P.f][0]};--b:${EDEL[P.f][1]};--c:${EDEL[P.f][3]};--h:${i}"><i class="str"></i>${i === 2 ? '<em class="bd">Empfohlen</em>' : i === 4 ? '<em class="bd bl">Bester Preis</em>' : ''}<i class="inf">i</i>${edelWabe(P,1)}<b>${P.t}</b><strong>${P.n} Karten</strong><small>${sicher(P)}</small>${nekPreis(P.p)}</button>`).join('')}</div>`;
function seiteWunsch(){
  const L = wunschL(); if (!L.length) return '<div class="leer"><b>Such dir aus, wer stärker wird</b><p>Hier kaufst du gezielt einzelne Karten. Entdecke zuerst eine seltene, epische oder legendäre Art, dann erscheint sie hier.</p></div>';
  if (!L.includes(wunsch)) wunsch = L[0]; const k = wunsch, q = lvInfo(k), p = WUNSCH[NATUR[k].r], st = cardLv(k), nx = Math.min(5,st+1);
  return `<div class="wu"><div class="wl"><p><b>Such dir aus, wer stärker wird</b><small>Kein Glück nötig. Nur Karten, die du schon entdeckt hast.</small></p><div class="wg">${L.map(x => `<button data-wu="${x}" class="${x === k ? 'an' : ''}" aria-label="${SPECIES[x].n}">${edelKarte(x)}${nekPreis(WUNSCH[NATUR[x].r])}</button>`).join('')}</div></div>
   <div class="ed ziel"><i class="str"></i><span class="vn"><img src="${antPic(k,st)}" alt=""><svg viewBox="0 0 48 48"><path d="M4 17h22V6l18 18-18 18V31H4z" fill="#ffd24a" stroke="#1c0830" stroke-width="4" stroke-linejoin="round"/></svg><img src="${antPic(k,nx)}" alt="" class="n"></span><b>${SPECIES[k].n}</b><small>Stufe ${st} von 5${q.max ? '' : ' · noch '+q.noch+' bis Stufe '+nx}</small><span class="bal"><i style="width:${Math.round(q.p*100)}%"></i></span><small>${q.max ? st >= 5 ? 'Diese Art ist voll ausgebaut.' : 'Für die nächste Stufe brauchst du einen höheren Rang.' : 'Die nächste Stufe macht sie stärker und verändert Gestalt und Revier.'}</small><button class="gp" data-wk="${k}" ${q.max || NEK.n < p ? 'disabled' : ''}>${q.max ? 'Zurzeit nicht nötig' : NEK.n < p ? 'Es fehlen '+tsd(p-NEK.n) : NKI+tsd(p)}</button></div></div>`; }
const tropfen = i => { let h = ''; const n = [1,2,3,4,6][i]; for (let r=0;r<n;r++) h += `<span>${NKI.repeat(r+1)}</span>`; return `<div class="tr t${i}">${h}</div>`; };
const seiteNektar = () => `<div class="fuenf">${POTS.map(([n,e,t],i) => { const b = Math.round(n/parseFloat(e.replace(',','.'))/(100/.99)*100-100); return `<button class="ed nk5 n${i}" data-eu="nektar" style="--h:${i*.6}">${tropfen(i)}<strong>${tsd(n)}</strong><b>${t}</b><small class="mehr">${b ? '+'+b+' % je Euro' : ''}</small>${euro(e)}</button>`; }).join('')}</div>
  <p class="sn">Nektar bekommst du zurzeit nur durch Spielen: ${DAY_N} für alle drei Tagesaufgaben, ${WEEK_N} extra an jedem siebten vollen Tag, ${RANG_N} für jeden neuen Rang und ${FAM_N} für jede volle Familie im Insektenbuch.</p>
  <details><summary>Nektarbuch</summary>${NEK.log.length ? NEK.log.slice(0,15).map(l => `<p class="bk"><span>${esc(l[2])}</span><b>${l[1] > 0 ? '+' : ''}${l[1]}</b></p>`).join('') : '<p>Noch keine Buchung.</p>'}</details>`;
const EUROT = {pass:['Reichspass','30 Tage lang jeden Tag 40 Nektar, dazu trägt dein Volk Gold. Er endet von selbst und verlängert sich nicht. Geplanter Preis: 9,99 €.'], gruender:['Gründerschatz','550 Nektar und eine Goldwabe, einmal je Spieler. Geplanter Preis: 4,99 €.'], nektar:['Nektar aufladen','Geplante Pakete: '+POTS.map(p => tsd(p[0])+' für '+p[1]+' €').join(', ')+'.']};
let euroSel = null;
function renderShop(){
  dayRoll(); $('shopN').innerHTML = NKI+tsd(NEK.n); document.querySelectorAll('#shopTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === shopTab));
  document.querySelector('.shopw').dataset.tab = shopTab;
  $('shopL').innerHTML = {fenster:seiteFenster, waben:seiteWaben, wunsch:seiteWunsch, nektar:seiteNektar}[shopTab]();
  const P = PACK[packSel], E = EUROT[euroSel]; $('packD').hidden = !P && !E;
  if (E) $('packB').innerHTML = `<div class="pkA">${euroSel === 'gruender' ? edelWabe(PACK[1]) : NKI}</div><div><h2>${E[0]}</h2><p>${E[1]}</p><p class="sn">Kaufen mit echtem Geld ist noch nicht eingebaut. Es wird nichts abgebucht.</p><button class="go" data-pk="-1">Verstanden</button></div>`;
  else if (P) $('packB').innerHTML = `<div class="pkA">${edelWabe(P,1)}</div><div><h2>${P.t}</h2><p><b>${P.n} Karten</b> von höchstens ${P.m || P.s} Arten. Gleiche Karten stapeln sich und heben die Stufe.</p>${P.r ? `<p>Garantiert: mindestens ${P.r} seltene${P.e ? ' und '+P.e+' epische' : ''} ${P.r+(P.e || 0) === 1 ? 'Karte' : 'Karten'}.</p>` : ''}
    <p class="sn">Chance je Karte: gewöhnlich 81,95 %, selten 17 %, episch 0,9 %, legendär 0,15 %. Spätestens nach ${225-cards.pe} weiteren Karten kommt eine epische, nach ${750-cards.pl} eine legendäre. Hauptkarten bekommst du zuerst nur in Prüfungen.</p>
    <button class="go" data-buy="${packSel}" ${NEK.n < P.p ? 'disabled' : ''}>${NEK.n < P.p ? 'Es fehlen '+tsd(P.p-NEK.n)+' Nektar' : 'Kaufen für '+tsd(P.p)+' Nektar'}</button><button class="go ghost" data-pk="-1">Zurück</button></div>`;
  // Tagesaufgaben: eigene Seite, Nektar erst wenn alle drei fertig sind
  $('homeQ').hidden = !cards.won; $('homeQ').innerHTML = `<b>Tagesaufgaben</b><span>${misAll() && !NEK.got ? 'Belohnung abholen' : NEK.got ? 'Für heute geschafft' : misN()+' von '+NEK.mis.length}</span>`; $('homeQ').classList.toggle('rdy', misAll() && !NEK.got);
  $('questB').innerHTML = `<div class="side">${NEK.mis.map(m => { const n = Math.min(m.v, Math.floor(NEK.cnt[m.k] || 0)); return `<div class="mis ${misDone(m) ? 'ok' : ''}"><p>${MIS[m.k].t(m.v)}</p><em>${misDone(m) ? 'Fertig' : n+' / '+m.v}</em><span class="xp"><i style="width:${Math.round(n/m.v*100)}%"></i></span></div>`; }).join('')}</div>
    <div class="side"><h3>${NKI}${DAY_N} Nektar</h3><p>Die Belohnung gibt es erst, wenn alle drei Aufgaben fertig sind. Morgen kommen neue.</p><button class="go" id="misGet" ${misAll() && !NEK.got ? '' : 'disabled'}>${NEK.got ? 'Abgeholt' : misAll() ? 'Abholen' : misN()+' von '+NEK.mis.length+' fertig'}</button><p class="lbl" style="margin-top:14px">Jeder siebte volle Tag: ${WEEK_N} extra</p><div class="week">${[...Array(7).keys()].map(i => `<i class="${i < NEK.done%7 ? 'on' : ''}"></i>`).join('')}</div><p class="sn">Ein verpasster Tag kostet dich nichts.</p></div>`;
}
$('shopTabs').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b){ shopTab = b.dataset.st; $('shopL').scrollTop = 0; renderShop(); } });
$('shopL').addEventListener('click', e => { const b = e.target.closest('[data-pk],[data-off],[data-eu],[data-wu],[data-wk]'); if (!b || b.disabled) return; const D = b.dataset;
  if (D.pk){ packSel = +D.pk; return renderShop(); } if (D.eu){ euroSel = D.eu; return renderShop(); } if (D.wu){ const y = document.querySelector('.wg').scrollTop; wunsch = D.wu; sfx('click',.3); renderShop(); document.querySelector('.wg').scrollTop = y; return; }
  if (D.wk){ const k = D.wk, p = WUNSCH[NATUR[k].r]; cardT.pull(); if (!cards.c[k] || lvInfo(k).max || !nektar(-p,'Wunschkarte '+SPECIES[k].n)) return renderShop(); giveStacks([[k,1]],'Wunschkarte'); return renderShop(); }
  nekT.pull(); const i = +D.off, o = NEK.sold[i]; if (!o || o.out) return renderShop(); if (NEK.n < o.p) return toastShop('Es fehlen '+tsd(o.p-NEK.n)+' Nektar.'); if (!nektar(-o.p, o.n+' × '+SPECIES[o.k].n)) return; NEK.sold[i].out = true; saveNek(); giveStacks([[o.k,o.n]], 'Angebot des Tages'); renderShop(); });
function toastShop(t){ let x = $('shopL').querySelector('.hinT'); if (!x){ x = document.createElement('p'); x.className = 'hinT'; $('shopL').appendChild(x); } x.textContent = t; clearTimeout(toastShop.t); toastShop.t = setTimeout(() => x.remove(),2200); }
$('packB').addEventListener('click', e => { const b = e.target.closest('[data-buy],[data-pk]'); if (!b || b.disabled) return; packSel = -1; euroSel = null; if (b.dataset.buy) buyPack(+b.dataset.buy); renderShop(); });
$('questB').addEventListener('click', e => { if (!e.target.closest('#misGet')) return; nekT.pull(); if (!misAll() || NEK.got) return renderShop(); NEK.got = true; NEK.done++; nektar(DAY_N, 'Alle Tagesaufgaben'); if (NEK.done%7 === 0) nektar(WEEK_N, 'Siebter voller Tag'); sfx('thud',.5); renderShop(); });
dayRoll();
