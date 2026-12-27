let last = performance.now(), acc = 0, fpsAcc = 0, fpsN = 0;
const menuZu = () => G && G.demo && !$('menu').hidden;   // das Menü deckt alles ab: dann nichts dahinter rechnen und malen
function frame(t){
  if (W3.stand()){ last = t; requestAnimationFrame(frame); return; }
  const dt = Math.min(.1, (t-last)/1000); last = t;
  try {
    const t0 = performance.now(); if (chipNeu) chipMess();
    if (duelOn()) duelTick();
    else if (G && !G.over && !modal && !geistEl && speed > 0 && !menuZu()){
      acc += dt*speed*TEMPO; let n = 0;
      while (acc >= STEP && n < 10){ step(STEP); acc -= STEP; n++; }
      if (n === 10) acc = 0;
      if (n) DBG.simMs = DBG.simMs*.9 + (performance.now()-t0)/n*.1;
    }
    const t1 = performance.now();
    frameN++; const zu = menuZu(); twTick(zu ? 9 : 4); feldBilder(t); lebTick(t);
    if (zu){} else if (G && view === 'under') renderUnder(); else if (view === 'mitte' && G && G.mi) mitteMal(); else render();
    DBG.renMs = DBG.renMs*.9 + (performance.now()-t1)*.1;
    if (G && !zu && view === 'surface' && frameN % 8 === 0) renderMini();
    if (frameN % 10 === 0) updateHud();
    fpsAcc += dt; fpsN++; if (fpsAcc > .5){ DBG.fps = fpsN/fpsAcc; fpsAcc = 0; fpsN = 0; }
    dbgRender();
  } catch(e){ dbgError(e,'frame'); }
  requestAnimationFrame(frame);
}
resize();
newGame({mode:'demo', biome:settings.biome});
setTool('pan'); syncMenu();
requestAnimationFrame(frame);
$('btnFilm').onclick = () => FILM.start({fertig:() => showMenu()});
$('btnFehler').onclick = () => dbgCopy(dbgReport(),'Fehlerbericht');
// Allererster Start: Film, Teamwahl, Flucht, dann das erste Level. Wer schon gespielt hat, sieht ihn nur auf Wunsch. Automatische Prüfungen starten ohne Film
if (W3.selbst()) W3.auf(true);
else if (!settings.film && !cards.won && !store.get(SAVE_KEY) && !/[?&#](debug|ohnefilm)/.test(location.href) && (!navigator.webdriver || /[?&#]film/.test(location.href))) FILM.start({erst:1, fertig:() => { beginStory(0); $('menu').hidden = true; }});
