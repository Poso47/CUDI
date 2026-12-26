// ---------- Killcam zeigen: Vollbild über allem, mit Ton. Antippen überspringt ----------
const KCS = {an:0, mess:[]};
function kcSpiel(k,opfer,siegerin,fertig){
  if (!KC.SZ[k]) k = 'kopfab'; if (KCS.an) KCS.an(); const e = document.createElement('div'), c = document.createElement('canvas'), b = document.createElement('button'), s = KC.SZ[k], D = KC.dauer(s), ruhig = sanft() ? 1 : 0; let t0 = 0, aus = 0, still = null;
  e.id = 'kcam'; e.setAttribute('role','img'); e.setAttribute('aria-label','Killcam: '+s.n); c.width = 1280; c.height = 590; b.textContent = 'Weiter'; e.append(c,b); document.body.append(e);
  const ende = () => { if (aus) return; aus = 1; KCS.an = 0; if (still) try { still(); } catch(x){} e.classList.add('weg'); setTimeout(() => e.remove(),260); if (fertig) fertig(); }; KCS.an = ende;
  const auf = p => { p.preventDefault(); p.stopPropagation(); if (t0 && performance.now()-t0 > 500) ende(); }; e.addEventListener('pointerup',auf); b.addEventListener('click',auf);
  try { KC.zeig(k,0,c,opfer,siegerin,true,ruhig); } catch(x){ dbgError(x,'killcam'); return ende(); }   // lädt die Bilder, bevor die Uhr läuft
  const bild = j => { if (aus) return; if (!t0){ t0 = j; try { if (AUD.ctx && AUD.on) still = KC.ton(k,AUD.ctx,AUD.master,0); } catch(x){ dbgError(x,'killcam-ton'); } } const t = (j-t0)/1000; if (t >= D) return ende(); const m = performance.now(); try { KC.zeig(k,t,c,opfer,siegerin,true,ruhig); } catch(x){ dbgError(x,'killcam'); return ende(); } KCS.mess.push(performance.now()-m); if (KCS.mess.length > 600) KCS.mess.shift(); requestAnimationFrame(bild); };
  Promise.race([document.fonts ? document.fonts.load('900 54px Grandstander') : 0, new Promise(r => setTimeout(r,250))]).catch(() => {}).then(() => { requestAnimationFrame(bild); });
  setTimeout(() => { if (!t0) ende(); },4000);   // Fenster im Hintergrund: nie hängen bleiben
}
document.addEventListener('visibilitychange',() => { if (document.hidden && KCS.an) KCS.an(); });
