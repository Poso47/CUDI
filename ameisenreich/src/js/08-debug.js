// ---------- Debug-Werkzeug (F2, ?debug oder 5× auf „Ameisenreich“ tippen) ----------
// Zweck: Werte live ändern, Fehler fangen und als Bericht kopieren, Cheats zum schnellen Testen.
const DBG = {on:false, errors:[], simMs:0, renMs:0, fps:60, el:null, tick:0};
function dbgError(e, where){
  const msg = (e && (e.stack || e.message)) || String(e);
  if (DBG.errors.length < 30) DBG.errors.push({t:G ? Math.round(G.t) : 0, where:where||'', msg:String(msg).slice(0,600)});
  if (DBG.errors.length === 1) try { toast('Ein Fehler ist aufgetreten. Debug (F2) → „Bericht kopieren“.','danger'); } catch(_){}
  if (DBG.on) dbgRender(true);
}
window.addEventListener('error', e => dbgError(e.error || e.message, (e.filename||'').split('/').pop()+':'+e.lineno));
window.addEventListener('unhandledrejection', e => dbgError(e.reason, 'promise'));

function dbgReport(){
  const g = G;
  return JSON.stringify({
    spiel:'Ameisenreich', build:BUILD, ua:navigator.userAgent, bildschirm:[VW,VH,DPR],
    modus:g && g.opts, zeit:g && Math.round(g.t), jahreszeit:g && season().n, tune:TUNE,
    voelker:g && g.colonies.map(c => ({n:c.name, ameisen:c.ants.length, futter:Math.round(c.food), bau:Math.round(c.hp), kammern:c.chambers.filter(Boolean).length})),
    leistung:{fps:Math.round(DBG.fps), simMs:+DBG.simMs.toFixed(2), renderMs:+DBG.renMs.toFixed(2)},
    fehler:DBG.errors,
  }, null, 1);
}
function dbgCopy(txt, label){
  const done = () => toast(label+' kopiert – einfach in den Chat einfügen.','good');
  const fallback = () => { const ta = $('dbgOut'); ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); try { document.execCommand('copy'); done(); } catch(_){ toast('Text markiert – bitte selbst kopieren.'); } };
  try { navigator.clipboard.writeText(txt).then(done, fallback); } catch(_){ fallback(); }
}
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
    <div class="dbg-sec">Schnelltests</div><div class="dbg-grid" id="dbgCheats"></div>
    <div class="dbg-sec">Balance-Regler</div><div id="dbgTune"></div>
    <div class="dbg-row"><button data-x="tunecopy">Werte kopieren</button><button data-x="tunereset">Zurücksetzen</button></div>
    <div class="dbg-sec">Fehler</div><pre id="dbgErr">keine</pre>
    <div class="dbg-row"><button data-x="report">Bericht kopieren</button></div>
    <textarea id="dbgOut" hidden rows="4"></textarea>`;
  document.getElementById('app').appendChild(el);
  $('dbgBuild').textContent = BUILD;
  const ch = $('dbgCheats');
  CHEATS.forEach(([n,f],i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { if (!G || G.demo) return toast('Erst ein Spiel starten.'); try { f(); } catch(e){ dbgError(e,'cheat '+n); } }; ch.appendChild(b); });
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
  $('dbgErr').textContent = DBG.errors.length ? DBG.errors.map(e => `[${e.t}s] ${e.where}\n${e.msg}`).join('\n\n') : 'keine';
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
  TUNE, DBG, report:dbgReport, setView, cam};
