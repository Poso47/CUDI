// ---------- Debug-Werkzeug (F2, ?debug, 5× auf „Ameisenreich“ tippen oder Mehr → Fehlerbericht) ----------
// Zweck: Werte live ändern, Fehler fangen und als Bericht kopieren, Cheats zum schnellen Testen.
// Fehler: mit Quelldatei und Zeile, Zusammenhang und letzten Aktionen, bleibt über Neuladen erhalten. Neue Prüfungen: PRUEF.push([Bereich, Name, Funktion]).
const DBG = {on:false, errors:[], simMs:0, renMs:0, fps:60, el:null, tick:0, spur:[], lang:0, alt:store.get('ameisenreich.log') || null,
  skript:document.currentScript, start:Date.now()};
const DBG_ANKER = (() => { try { return new Error('anker').stack; } catch(e){ return ''; } })();
// Zeile der gebauten Datei → Datei in src/js und Zeile darin
function dbgOrt(zeile){
  try {
    if (!DBG.karte){ const Z = DBG.skript.textContent.split('\n'), K = []; let anker = 0;
      Z.forEach((z,i) => { const m = z.length < 80 && z.match(/^\/\/ ==== (\S+) ====$/); if (m) K.push([i+1,m[1]]); if (!anker && z.startsWith('const DBG_ANKER')) anker = i+1; });
      const m = DBG_ANKER.match(/:(\d+):\d+/); DBG.karte = {K, ab:m ? +m[1]-anker : 0}; }
    const r = zeile-DBG.karte.ab; let t = null; for (const k of DBG.karte.K) if (k[0] <= r) t = k; return t ? t[1]+':'+(r-t[0]) : '';
  } catch(e){ return ''; }
}
function dbgWo(stack){ const o = []; const rx = /(?:at (?:async )?([\w.$<>]+)[^\n]*?|(?:^|\n)([\w.$<>/]*)@[^\n]*?):(\d+):\d+/g; let m; while ((m = rx.exec(String(stack)))){ const t = dbgOrt(+m[3]); if (t) o.push(((m[1] || m[2]) ? (m[1] || m[2])+' ' : '')+t); if (o.length > 5) break; } return o; }
function dbgLage(){ try { return !G ? 'Start' : G.demo ? 'Menü '+(typeof page === 'function' ? page() : '') : (G.opts.mode+(G.opts.level != null ? ' Level '+(G.opts.level+1) : '')+' '+view+' '+Math.round(G.t)+' s'); } catch(e){ return '?'; } }
function dbgSpur(t){ DBG.spur.push(Math.round((Date.now()-DBG.start)/1000)+'s '+t); if (DBG.spur.length > 40) DBG.spur.shift(); }
function dbgError(e, where){
  const msg = String((e && (e.stack || e.message)) || e).slice(0,700), kurz = String((e && e.message) || e).slice(0,160), wo = dbgWo(msg);
  const alt = DBG.errors.find(f => f.kurz === kurz && f.where === (where||''));
  if (alt){ alt.n++; if (alt.n > 3 && alt.n % 60) return; }
  else if (DBG.errors.length < 30) DBG.errors.push({n:1, t:G ? Math.round(G.t) : 0, where:where||'', kurz, quelle:wo, lage:dbgLage(), spur:DBG.spur.slice(-12), msg});
  if (!alt) try { store.set('ameisenreich.log', {build:BUILD, wann:new Date().toISOString(), fehler:DBG.errors.slice(-10)}); } catch(_){}
  if (DBG.errors.length === 1 && !alt) try { toast('Ein Fehler ist aufgetreten. Mehr → Fehlerbericht.','danger'); } catch(_){}
  if (DBG.on) dbgRender(true);
}
window.addEventListener('error', e => dbgError(e.error || e.message, (e.filename||'').split('/').pop()+' '+dbgOrt(e.lineno)));
window.addEventListener('unhandledrejection', e => dbgError(e.reason, 'promise'));
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,[data-go],a'); if (b && !b.closest('#dbg')) dbgSpur('Tipp '+(b.id || b.getAttribute('aria-label') || b.textContent || '').trim().slice(0,32)+' ['+dbgLage()+']'); }, true);
// Wächter: findet still kaputte Werte (NaN), bevor das Spiel daran hängen bleibt
setInterval(() => { try {
  if (!G || G.demo || G.over) return; const o = x => x && !(Number.isFinite(x.x) && Number.isFinite(x.y));
  for (const c of G.colonies){ for (const k of ['food','hp','xp']) if (c[k] !== undefined && !Number.isFinite(c[k])) dbgError('Wert '+k+' ist '+c[k],'wächter'); const a = c.ants.find(o); if (a) dbgError('Ameise ohne Ort: '+(a.sp || a.type || '?')+' Aufgabe '+a.task,'wächter'); }
  const b = G.bugs.find(o); if (b) dbgError('Gegner ohne Ort: '+(b.k || b.type || '?'),'wächter');
} catch(e){ dbgError(e,'wächter'); } }, 2500);

function dbgReport(){
  const g = G;
  return JSON.stringify({
    spiel:'Ameisenreich', build:BUILD, ua:navigator.userAgent, bildschirm:[VW,VH,DPR],
    modus:g && g.opts, zeit:g && Math.round(g.t), jahreszeit:g && season().n, tune:TUNE,
    voelker:g && g.colonies.map(c => ({n:c.name, ameisen:c.ants.length, futter:Math.round(c.food), bau:Math.round(c.hp), kammern:c.chambers.filter(Boolean).length})),
    leistung:{fps:Math.round(DBG.fps), simMs:+DBG.simMs.toFixed(2), renderMs:+DBG.renMs.toFixed(2)},
    fortschritt:{level:cards.won, volk:typeof volkLv === 'function' ? volkLv() : undefined, rang:cards.rang, karten:Object.keys(cards.c).length, deck:cards.deck, koenigin:cards.queen},
    lage:dbgLage(), letzte_aktionen:DBG.spur.slice(-25), fehler:DBG.errors, fehler_letzter_besuch:DBG.alt,
  }, null, 1);
}
function dbgCopy(txt, label){
  const done = () => toast(label+' kopiert – einfach in den Chat einfügen.','good');
  const fallback = () => { let ta = $('dbgOut'); if (!ta || !DBG.on){ ta = document.createElement('textarea'); ta.style.cssText = 'position:fixed;inset:20% 10%;width:80%;height:50%;z-index:500'; ta.onblur = () => ta.remove(); document.body.appendChild(ta); } ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); try { document.execCommand('copy'); done(); } catch(_){ toast('Text markiert – bitte selbst kopieren.'); } };
  try { navigator.clipboard.writeText(txt).then(done, fallback); } catch(_){ fallback(); }
}
// ---- Selbsttest: jeder Bereich einmal durch, Ergebnis als Liste
const PRUEF = [...PRUEF_FRUEH,
  ['Daten','Level haben gültige Karten', () => STORY.forEach((L,i) => { for (const k of [...(L.deck || []), ...[].concat(L.gibt || [])]) if (!NATUR[k]) throw Error('Level '+(i+1)+': Karte '+k+' fehlt'); if (!BIOMES[KAP[kapOf(i)].biome]) throw Error('Level '+(i+1)+': Gebiet fehlt'); })],
  ['Daten','Jede Karte hat Bild, Seltenheit, Namen', () => { for (const k in NATUR){ if (!RAR[NATUR[k].r]) throw Error(k+' ohne Seltenheit'); if (!spName(k)) throw Error(k+' ohne Namen'); if (!antPic(k)) throw Error(k+' ohne Bild'); } }],
  ['Daten','Königinnen vollständig', () => { for (const k in RQ) if (!QUEENS[k] || !queenPic(k)) throw Error(k); }],
  ['Daten','Bilder geladen', () => { for (const k in ASSETS) if (!/^(sfx|f|mus)_/.test(k) && !IMG[k]) throw Error(k); }],
  ['Daten','Symbole vorhanden', () => { for (const k in SYM) if (!sym(k)) throw Error(k); }],
  ['Speicher','Schreiben und Lesen', () => { store.set('ameisenreich.probe',{a:1}); if ((store.get('ameisenreich.probe') || {}).a !== 1) throw Error('Speicher gesperrt, Fortschritt bleibt nur bis zum Schließen'); store.del('ameisenreich.probe'); }],
  ['Film','Jede Szene zeichnet', async () => { await FILM.laden(); const n = DBG.errors.length; for (const t in FILM.TEILE){ let a = 0; for (const z of FILM.TEILE[t]){ FILM.bild(t,a+z[0]*.55,320); a += z[0]; } } for (const w of [2,91,92,93]) FILM.bild('wahl',w,320); if (DBG.errors.length > n) throw Error(DBG.errors[DBG.errors.length-1].kurz); }],
];
async function dbgTest(zeig, levelBis=STORY.length){
  const E = [], w = async (b,n,f) => { const t = performance.now(); let ok = true, x = ''; try { await f(); } catch(e){ ok = false; x = String(e.message || e).slice(0,140)+' '+(dbgWo(e.stack)[0] || ''); } E.push({b,n,ok,x,ms:Math.round(performance.now()-t)}); if (zeig) zeig(E); await new Promise(r => setTimeout(r,0)); };
  for (const [b,n,f] of PRUEF) await w(b,n,f);
  const won = cards.won, merk = JSON.stringify(cards), alt = store.get(SAVE_KEY);   // Fortschritt bleibt unangetastet
  try { for (let i=0;i<levelBis;i++) await w('Level',(i+1)+' '+STORY[i].n, () => { const n = DBG.errors.length; begin({mode:'story', level:i, species:'lasius', queen:'fertile', deck:(STORY[i].deck || cards.deck).slice()}); for (let j=0;j<240 && !G.over;j++) step(STEP); setView('under'); renderUnder(); setView('surface'); render(); if (DBG.errors.length > n) throw Error(DBG.errors[DBG.errors.length-1].kurz); if (!Number.isFinite(G.colonies[0].food)) throw Error('Futter ist keine Zahl'); }); }
  finally { const o = JSON.parse(merk); for (const k in cards) delete cards[k]; Object.assign(cards,o); saveCards(); if (alt) store.set(SAVE_KEY,alt); else store.del(SAVE_KEY); showMenu(); }
  return E;
}
// ---- Sprünge und Spielstand
function dbgStand(){ const o = {}; for (let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if (k.startsWith('ameisenreich')) o[k] = localStorage.getItem(k); } return JSON.stringify(o); }
function dbgEinlesen(t){ const o = JSON.parse(t); if (!Object.keys(o).every(k => k.startsWith('ameisenreich'))) throw Error('kein Spielstand'); for (const k in o) localStorage.setItem(k,o[k]); location.reload(); }
function dbgBis(n){ cards.won = Math.max(0,Math.min(STORY.length,n)); for (let i=0;i<cards.won;i++){ const L = STORY[i]; for (const k of [].concat(L.gibt || [])) if (!cards.c[k]) giveCard(k); if (L.rang) cards.rang = Math.max(cards.rang,L.rang); } for (const k in RQ) if (RQ[k].ab <= cards.won && !cards.kq.includes(k)) cards.kq.push(k); if (typeof volkBis === 'function') volkBis(cards.won+1); saveCards(); showMenu(); }
const SPRUNG = [
  ['Alle Karten', () => { for (const k in NATUR) if (!cards.c[k]) giveCard(k); saveCards(); showMenu(); }], ['+500 Nektar', () => nektar(500,'Debug')],
  ['Film von vorn', () => { dbgToggle(false); FILM.start({fertig:() => showMenu()}); }], ['Teamwahl', () => { dbgToggle(false); FILM.start({ab:'wahl', fertig:() => showMenu()}); }], ['Flucht', () => { dbgToggle(false); FILM.start({ab:'teil2', fertig:() => showMenu()}); }],
  ['Fehlerliste leeren', () => { DBG.errors.length = 0; DBG.alt = null; store.del('ameisenreich.log'); dbgRender(true); }],
];
const CHEATS = [
  ['+1 Volk-Stufe', () => { const c = G.colonies[0]; gainXp(c, xpNeed(c.lv)-c.xp+1); }],
  ['+5 Talentpunkte', () => { G.colonies[0].tp += 5; }],
  ['+50 Erde, +30 Chitin', () => { const c = G.colonies[0]; if (c.mat){ c.mat.soil += 50; c.mat.chit += 30; } }],
  ['Abklingzeiten zurücksetzen', () => { G.colonies[0].cd = {}; }],
  ['+500 Futter', () => { const c = G.colonies[0]; c.food = Math.min(storeCap(c), c.food+500); }],
  ['+10 Arbeiterinnen', () => { for (let i=0;i<10;i++) spawnAnt(G.colonies[0],'worker'); }],
  ['+5 Soldatinnen', () => { for (let i=0;i<5;i++) spawnAnt(G.colonies[0],'soldier'); }],
  ['Karte aufdecken', () => { G.fog.fill(1); G.fogDirty = true; }],
  ['Jahreszeit +1', () => { const t = (Math.floor(G.t/SEASON_LEN)+1)*SEASON_LEN; dbgSkip(t-G.t); }],
  ['+60 s vorspulen', () => dbgSkip(60)],
  ['Neues Insektennest', () => { const p = nestSpot(Math.random); if (p) addNest(pickInsect(Math.random),p.x,p.y,insT()); }],
  ['Überfall auslösen', () => { for (const n of G.nests) n.raid = G.t; }],
  ['Spinne rufen', () => { G.nextSpider = G.t; G.spidersOn = true; }],
  ['Laufkäfer rufen', () => { G.nextBeetle = G.t; G.spidersOn = true; }],
  ['Schuh', () => startShoe()],
  ['Picknick', () => startPicnic()],
  ['Nacht an/aus', () => { settings.daynight = settings.daynight === 'off' ? 'on' : 'off'; saveSettings(); }],
  ['Level gewinnen', () => endGame(true)],
  ['Level verlieren', () => endGame(false)],
];
function dbgSkip(sec){ const n = Math.round(sec/STEP); for (let i=0;i<n && G && !G.over;i++) step(STEP); }
function dbgBuild(){
  const el = document.createElement('div'); el.id = 'dbg';
  el.innerHTML = `<div class="dbg-h"><b>Debug</b> <span id="dbgBuild"></span><button data-x="close" aria-label="Schließen">✕</button></div>
    <pre id="dbgStats"></pre>
    <div class="dbg-sec">Selbsttest</div><div class="dbg-row"><button data-x="test">Alles prüfen</button><button data-x="testkurz">Ohne Level</button></div><pre id="dbgTest" hidden></pre>
    <div class="dbg-sec">Springen</div><div class="dbg-row"><label>Level <input id="dbgLv" type="number" min="1" max="${STORY.length}" value="${Math.min(STORY.length,cards.won+1)}" style="width:64px"></label><button data-x="lvstart">Starten</button><button data-x="lvfrei">Bis hier freischalten</button></div><div class="dbg-grid" id="dbgSprung"></div>
    <div class="dbg-sec">Schnelltests im Level</div><div class="dbg-grid" id="dbgCheats"></div>
    <div class="dbg-sec">Balance-Regler</div><div id="dbgTune"></div>
    <div class="dbg-row"><button data-x="tunecopy">Werte kopieren</button><button data-x="tunereset">Zurücksetzen</button></div>
    <div class="dbg-sec">Fehler</div><pre id="dbgErr">keine</pre>
    <div class="dbg-row"><button data-x="report">Bericht kopieren</button><button data-x="stand">Spielstand kopieren</button><button data-x="ein">Spielstand einlesen</button></div>
    <textarea id="dbgOut" hidden rows="4"></textarea>`;
  document.getElementById('app').appendChild(el);
  $('dbgBuild').textContent = BUILD;
  const ch = $('dbgCheats');
  CHEATS.forEach(([n,f],i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { if (!G || G.demo) return toast('Erst ein Spiel starten.'); try { f(); } catch(e){ dbgError(e,'cheat '+n); } }; ch.appendChild(b); });
  SPRUNG.forEach(([n,f]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { try { f(); } catch(e){ dbgError(e,'sprung '+n); } }; $('dbgSprung').appendChild(b); });
  const tu = $('dbgTune');
  for (const k in TUNE_INFO){
    const [mn,mx,st,label] = TUNE_INFO[k];
    const row = document.createElement('label'); row.className = 'dbg-tune';
    row.innerHTML = `<span>${label}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${TUNE[k]}"><output>${TUNE[k]}</output>`;
    const inp = row.querySelector('input'), out = row.querySelector('output');
    inp.oninput = () => { TUNE[k] = +inp.value; out.textContent = inp.value; store.set('ameisenreich.tune', TUNE); };
    tu.appendChild(row);
  }
  el.addEventListener('click', e => {
    const x = e.target.dataset && e.target.dataset.x; if (!x) return;
    if (x === 'close') dbgToggle(false);
    if (x === 'report') dbgCopy(dbgReport(),'Bericht');
    const lv = Math.max(1,Math.min(STORY.length,+$('dbgLv').value || 1));
    if (x === 'lvstart'){ dbgToggle(false); beginStory(lv-1); $('menu').hidden = true; } if (x === 'lvfrei') dbgBis(lv-1);
    if (x === 'stand') dbgCopy(dbgStand(),'Spielstand');
    if (x === 'ein'){ const o = $('dbgOut'); if (o.hidden || !o.value.trim()){ o.hidden = false; o.value = ''; o.focus(); toast('Spielstand hier einfügen und noch einmal tippen.'); } else try { dbgEinlesen(o.value); } catch(e){ toast('Das ist kein Spielstand.','danger'); } }
    if (x === 'test' || x === 'testkurz'){ const o = $('dbgTest'); o.hidden = false; const z = E => { const f = E.filter(e => !e.ok); o.textContent = E.length-f.length+' in Ordnung, '+f.length+' Fehler\n'+(f.length ? f.map(e => '✘ '+e.b+' '+e.n+': '+e.x).join('\n') : '')+'\nzuletzt: '+E[E.length-1].b+' '+E[E.length-1].n; }; dbgTest(z, x === 'test' ? STORY.length : 0).then(E => { z(E); o.textContent += '\nFertig.'; }); }
    if (x === 'tunecopy') dbgCopy(JSON.stringify(TUNE),'Werte');
    if (x === 'tunereset'){ Object.assign(TUNE, TUNE_DEF); store.del('ameisenreich.tune'); el.remove(); DBG.el = null; dbgToggle(true); }
  });
  // Eingaben im Panel nicht an die Karte durchreichen
  ['pointerdown','wheel','keydown'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
  DBG.el = el;
}
function dbgToggle(on){
  DBG.on = on ?? !DBG.on;
  if (DBG.on && !DBG.el) dbgBuild();
  if (DBG.el) DBG.el.hidden = !DBG.on;
  if (DBG.on) dbgRender(true);
}
function dbgRender(force){
  if (!DBG.on || !DBG.el || (!force && ++DBG.tick % 15)) return;
  const g = G; if (!g) return;
  const ants = g.colonies.map(c => c.ants.length).join(' / ');
  $('dbgStats').textContent =
    `FPS ${DBG.fps.toFixed(0)}  Sim ${DBG.simMs.toFixed(2)} ms  Bild ${DBG.renMs.toFixed(1)} ms\n`+
    `Zeit ${g.t.toFixed(0)} s  ${season().n}  Nacht ${(nightAmount()*100|0)} %\n`+
    `Ameisen ${ants}\nFutterstellen ${g.foods.length}  Effekte ${g.fx.length}  Spinnen ${g.spiders.length}  Nester ${g.nests.length}  Insekten ${g.bugs.length}  Bedrohung ${insT()}\n`+
    `Seed ${g.opts.seed}  Boden ${g.bgMs||0} ms  Zoom ${cam.z.toFixed(2)}`;
  $('dbgErr').textContent = DBG.errors.length ? DBG.errors.map(e => `${e.n}× ${e.kurz}\n${e.quelle.join(' ← ') || e.where}\n${e.lage}`).join('\n\n') : 'keine';
}
window.addEventListener('keydown', e => { if (e.key === 'F2' || (e.key === 'd' && e.ctrlKey && e.shiftKey)){ e.preventDefault(); dbgToggle(); } });
(() => {
  let taps = [];
  document.querySelector('#top .brand').addEventListener('click', () => {
    const now = performance.now(); taps = taps.filter(t => now-t < 2000); taps.push(now);
    if (taps.length >= 5){ taps = []; dbgToggle(); }
  });
  if (/[?&#]debug/.test(location.href)) setTimeout(() => dbgToggle(true), 0);
})();
// Test-Schnittstelle für automatische Prüfungen (tools/smoke.mjs)
window.AR = {get G(){ return G; }, step:n => { for (let i=0;i<n && G && !G.over;i++) step(STEP); }, serialize, newGame, begin, endGame,
  TUNE, DBG, FILM, report:dbgReport, test:dbgTest, bis:dbgBis, wo:dbgWo, setView, cam};
