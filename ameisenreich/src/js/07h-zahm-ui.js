// ---------- Bedienung beim Zähmen: Feld unten auf der Oberfläche, Zähler für Blütenduft, Anleitungen ----------
SYM.duft = '<g stroke="#2a1408" stroke-width="5">'+[0,1,2,3,4].map(i => `<ellipse cx="48" cy="25" rx="13" ry="18" fill="#ff86c8" transform="rotate(${i*72} 48 48)"/>`).join('')+'<circle cx="48" cy="48" r="12" fill="#ffe36a"/></g>';
SYM.herz = '<path d="M48 84C4 54 12 16 34 16c8 0 12 6 14 11 2-5 6-11 14-11 22 0 30 38-14 68z" fill="#ff5a8a" stroke="#2a1408" stroke-width="5" stroke-linejoin="round"/>';
document.querySelector('.stat-mat').insertAdjacentHTML('afterend','<div class="stat" id="sDuftW" title="Blütenduft" hidden>'+sym('duft')+'<b id="sDuft">0</b></div>');
$('stage').insertAdjacentHTML('beforeend','<div id="zpan" hidden></div>');
let zZu = null;   // weggetipptes Tier
const zpKn = (k,s,n,cl = '',zusatz = '') => `<button class="rb ${cl}" data-z="${k}"><span>${sym(s)}${zusatz}</span>${n}</button>`;
function zahmHud(){
  const an = zAn(), el = $('zpan'); $('sDuftW').hidden = !an; if (an) $('sDuft').textContent = zz().duft;
  const w = an ? zWild() : null, da = w && w.z.seen && w.z.ph < 4 && view === 'surface' && !modal && !G.over && zZu !== w; el.hidden = !da; if (!da) return;
  const z = w.z, sp = z.sp, c = G.colonies[0], m = zMag(sp); let t = '', b = '';
  if (z.ph === 1){ const h = w.hp/w.maxHp, hi = zHi(z), r = Math.max(0,Math.ceil((ZT.kampf[z.r]-z.kt)/TEMPO));
    t = !z.fahne ? h <= hi ? 'Gleich erschöpft …' : 'Schwäche es bis in den grünen Bereich' : h <= hi ? 'Jetzt zurückziehen!' : 'Zurückziehen, sobald Grün erreicht ist'; if (z.kt > 0) t += ' · flieht in '+r+' s';
    b = z.fahne ? zpKn('halt','flag','Zurück',h <= hi ? 'gn ruf' : 'rot2') : c.rev.deck.some(s => NATUR[s].auf.includes('kampf')) ? zpKn('los','duell','Schwächen','rot2') : ''; if (!b) t = 'Du brauchst Kriegerinnen, um es zu schwächen'; }
  else if (z.ph === 2){ t = `Lieblingsfutter: ${FOOD[m].n} · ${z.f} von ${zBedarf(sp)} · noch ${Math.ceil(z.rt/TEMPO)} s`; b = z.ruf ? zpKn('ruf','food','Botinnen unterwegs','on') : zpKn('ruf','herz','Füttern','ros'); }
  else { const n = zBlueten(w), D = zz().duft; t = n ? `Noch ${n} ${n > 1 ? 'Blüten' : 'Blüte'} bis zum Nest`+(D < 1 ? '. Sammlerinnen holen Blüten, die du entdeckt hast' : z.seg.length ? '' : '. Lege jetzt eine Spur') : 'Die Spur reicht bis zum Nest'; b = n ? zpKn('duft','duft','Spur legen',D < 1 ? 'aus' : 'ros',`<i class="pr">${D}</i>`) : ''; }
  const h = `<button class="zb" data-z="hin" aria-label="Tier zeigen"><img src="${antPic(sp,1)}" alt=""></button><p><b>${SPECIES[sp].n}</b> <small style="color:${RAR[z.r].c}">${RAR[z.r].s}</small><br>${t}</p>${b}<button class="zx" data-z="zu" aria-label="Schließen">×</button>`;
  if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; }
}
$('zpan').addEventListener('pointerdown', e => {   // pointerdown: der Text wechselt jede Sekunde, ein click ginge dabei verloren
  const b = e.target.closest('[data-z]'), w = b && zWild(); if (!w) return; e.preventDefault(); const k = b.dataset.z;
  if (k === 'hin'){ cam.x = w.x-VW/cam.z/2; cam.y = w.y-VH/cam.z/2; clampCam(); } else if (k === 'zu') zZu = w; else if (k === 'los') zFahne(w,true); else if (k === 'halt') zFahne(w,false); else if (k === 'ruf'){ w.z.ruf = true; zBoten(); }
  else if (k === 'duft' && !zBluete(w)) toast('Dir fehlt Blütenduft. Entdecke rosa Blüten auf der Karte.','rain'); zahmHud();
});
function zTipp(p){ const w = zAn() && zWild(); if (w && w.z.seen && Math.hypot(w.x-p.x,w.y-p.y) < w.r+22){ zZu = null; zahmHud(); return true; } return false; }
RTUT[ZAB-1] = [
  {t:'Neu: Zähmen. Irgendwo auf der Karte taucht ein wildes Tier auf. Suche es mit deinen Sammlerinnen und sammle dabei rosa Blüten.', done:() => { const w = zWild(); return !!(w && w.z.seen) || zz().n > 0; }},
  {t:'Schwäche es nur bis in den grünen Bereich und zieh deine Kriegerinnen dann zurück. Danach fütterst du es.', done:() => { const w = zWild(); return !!(w && w.z.ph === 3) || zz().n > 0; }},
  {t:'Führe es mit Blütenduft zum Nest. Eine Blüte reicht nur ein Stück und verfliegt. Lege die nächste, kurz bevor es das Ende erreicht.', done:() => zz().n > 0},
];
RTUT[LAB-1] = [
  {t:'Neu: Unbekannte Larven. Du findest sie draußen oder beim Graben. Sie brauchen eine Brutstätte und viel Futter. Was schlüpft, siehst du erst am Ende.', done:c => cards.lar.length > 0 && zTiles(c,BRUT).length > 0},
];
