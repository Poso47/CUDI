// ---------- Killcam zeigen: Vollbild über allem, mit Ton. Antippen überspringt ----------
// Immer 3D (K3). Geht 3D nicht oder kommt ein Fehler, endet die Killcam sauber: fertig() wird immer gerufen.
// stufe: 0–3 Breite der Zeichenfläche, 4 dazu ohne Schatten, 5–6 nur jedes zweite/dritte Bild. grenze: ab diesem Bildabstand (ms) eine Stufe tiefer
const KCS = {an:0, da:new Set(), mess:[], bilder:0, stufe:0, bau:null, bauMs:0, grenze:40, breite:[1280,960,720,540]};
const kcName = k => K3.SZ[k] ? k : 'kopfab';
const kcMass = c => { const w = KCS.breite[Math.min(KCS.stufe,3)]; if (c.width !== w){ c.width = w; c.height = Math.round(w*590/1280/2)*2; } };
// Nach mehr als fünf verschiedenen Königinnen wird der Grafikspeicher einmal geleert
// Aufbau (Kontext, Königinnen, Standplan, erstes Bild) in Stücken, schon während der Pause vor der Killcam. Liefert true, wenn 3D bereit ist
function kcBau(k,v,w){
  k = kcName(k); const id = [k,v.q,v.st,w.q,w.st].join(); if (KCS.bau && KCS.bau.id === id) return KCS.bau.p;
  if (!KCS.bau && KCS.da.size > 5){ KCS.da.clear(); D3.neustart(); }   // nie, solange noch ein Aufbau läuft
  const p = (async () => { const luft = () => new Promise(r => setTimeout(r,0)), m = performance.now();
    try { if (D3.weg()) D3.neustart(); const c = document.createElement('canvas'); kcMass(c); await luft(); if (!D3.start(c.width,c.height)) return false; await luft(); Q3.bauen(v.q,v.st); await luft(); Q3.bauen(w.q,w.st); await luft(); K3.uhr(K3.SZ[k]); const g = K3.planer(k,v,w); while (!g.next().done) await luft(); await luft(); K3.zeig(k,0,c,v,w,0); D3.gl().finish(); KCS.bauMs = performance.now()-m; return true; }
    catch(x){ dbgError(x,'killcam-3d'); return false; } })();
  for (const q of [v,w]) KCS.da.add(q.q+q.st); KCS.bau = {id,p}; p.then(() => { if (KCS.bau && KCS.bau.p === p) KCS.bau = null; }); return p;
}
function kcSpiel(k,opfer,siegerin,fertig){
  k = kcName(k); if (KCS.an) KCS.an(); const e = document.createElement('div'), c = document.createElement('canvas'), b = document.createElement('button'), s = K3.SZ[k], ruhig = sanft() ? 1 : 0, neu = performance.now(); let t0 = 0, aus = 0, still = null, D = 0, vor = 0, fenster = [], zahl = 0, nochmal = 0, uhr = 0;
  e.id = 'kcam'; e.setAttribute('role','img'); e.setAttribute('aria-label','Killcam: '+s.n); c.width = 1280; c.height = 590; b.textContent = 'Weiter'; e.append(c,b); document.body.append(e);
  const ende = () => { if (aus) return; aus = 1; KCS.an = 0; clearTimeout(uhr); if (still) try { still(); } catch(x){} e.classList.add('weg'); setTimeout(() => e.remove(),260); if (fertig) fertig(); }; KCS.an = ende;
  const auf = p => { p.preventDefault(); p.stopPropagation(); if (performance.now()-neu > 500) ende(); }; e.addEventListener('pointerup',auf); b.addEventListener('click',auf);
  // Bildabstand mitteln (ohne den größten Ausreißer): zu langsam -> eine Stufe tiefer. Die Uhr bleibt echt
  const tempo = j => { if (vor) fenster.push(j-vor); vor = j; const sum = fenster.reduce((a,v) => a+v,0); if (fenster.length < 8 || sum < 1000) return; const mittel = (sum-Math.max(...fenster))/(fenster.length-1); fenster = []; if (mittel > KCS.grenze && KCS.stufe < 6){ KCS.stufe++; vor = 0; } };
  const bild = j => { if (aus) return; if (!t0){ t0 = j; try { if (AUD.ctx && AUD.on) still = K3.ton(k,AUD.ctx,AUD.master,0); } catch(x){ dbgError(x,'killcam-ton'); } } const t = (j-t0)/1000; if (t >= D) return ende(); const m = performance.now();
    try { if (D3.weg()){ if (nochmal++) return ende(); D3.neustart(); }   // Kontext verloren: einmal neu aufbauen
      tempo(j); if (zahl++ % Math.max(1,KCS.stufe-3) === 0){ kcMass(c); if (!K3.zeig(k,t,c,opfer,siegerin,1,{ruhig,flach:KCS.stufe > 3}) && !D3.weg()) return ende(); KCS.bilder++; KCS.mess.push(performance.now()-m); if (KCS.mess.length > 600) KCS.mess.shift(); } }
    catch(x){ if (!D3.weg()){ dbgError(x,'killcam-3d'); return ende(); } }
    requestAnimationFrame(bild); };
  uhr = setTimeout(ende,20000);   // Aufbau hängt oder Fenster im Hintergrund
  const warte = ms => new Promise(r => setTimeout(r,ms));
  Promise.all([Promise.race([document.fonts ? document.fonts.load('900 54px Grandstander') : 0,warte(250)]).catch(() => {}), kcBau(k,opfer,siegerin)]).then(([,ok]) => { if (aus) return; if (!ok) return ende();
    D = K3.uhr(s).dauer; clearTimeout(uhr); uhr = setTimeout(ende,D*1000+4000); requestAnimationFrame(bild); });
}
document.addEventListener('visibilitychange',() => { if (document.hidden && KCS.an) KCS.an(); });
