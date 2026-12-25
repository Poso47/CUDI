// ---------- Bedienung beim Zähmen: Feld unten auf der Oberfläche, Zähler für Blütenduft, Anleitungen ----------
SYM.duft = '<g stroke="#2a1408" stroke-width="5">'+[0,1,2,3,4].map(i => `<ellipse cx="48" cy="25" rx="13" ry="18" fill="#ff86c8" transform="rotate(${i*72} 48 48)"/>`).join('')+'<circle cx="48" cy="48" r="12" fill="#ffe36a"/></g>';
SYM.herz = '<path d="M48 84C4 54 12 16 34 16c8 0 12 6 14 11 2-5 6-11 14-11 22 0 30 38-14 68z" fill="#ff5a8a" stroke="#2a1408" stroke-width="5" stroke-linejoin="round"/>';
document.querySelector('.stat-mat').insertAdjacentHTML('afterend','<div class="stat" id="sDuftW" title="Blütenduft" hidden>'+sym('duft')+'<b id="sDuft">0</b></div>');
$('stage').insertAdjacentHTML('beforeend','<div id="zpan" hidden></div>');
let zZu = null;   // weggetipptes Tier
const zSchritte = ph => `<span class="zs" role="img" data-n aria-label="${['Schwächen','Füttern','Zum Nest führen'][ph-1]}, Schritt ${ph} von 3">${['duell','herz','duft'].map((k,i) => `<i class="${i+1 < ph ? 'zsf' : i+1 === ph ? 'zsa' : ''}">${sym(k)}</i>`).join('<u></u>')}</span>`;
const zUhr = (t,wort) => `<span class="${t < 11 ? 'eil' : ''}" role="img" data-n aria-label="${wort} ${t} Sekunden">${sym('uhr')}${t}</span>`, ZLIEB = {}, zLieb = k => ZLIEB[k] || (ZLIEB[k] = futterBild(k,0,0).toDataURL());
function zahmHud(){   // dieselben Bausteine wie das Feld im Nest: links das Tier, in der Mitte der Stand als Symbole, rechts der eine Knopf, der jetzt dran ist
  const an = zAn(), el = $('zpan'); $('sDuftW').hidden = !an; if (an) $('sDuft').textContent = zz().duft;
  const w = an ? zWild() : null, da = w && w.z.seen && w.z.ph < 4 && view === 'surface' && !modal && !G.over && zZu !== w; el.hidden = !da; if (!da) return;
  const z = w.z, sp = z.sp, c = G.colonies[0], m = zMag(sp), h = Math.max(0,w.hp/w.maxHp), hi = zHi(z); let t = '', b = '';
  if (z.ph === 1){ const gn = h <= hi, r = Math.max(0,Math.ceil((ZT.kampf[z.r]-z.kt)/TEMPO));
    t = `<span class="zg" role="img" data-n aria-label="${gn ? (z.fahne ? 'Schwach genug: Jetzt zurückziehen' : 'Gleich erschöpft') : 'Schwäche es nur bis in den grünen Bereich'}" style="--h:${h.toFixed(3)};--g0:${hi}"></span>`+(z.kt > 0 ? zUhr(r,'Es flieht in') : '');
    b = z.fahne ? fk('data-z="halt"','rueck','Zurückziehen','gro'+(gn ? ' on ruf' : '')) : fk(`data-z="los" aria-disabled="${!c.rev.deck.some(s => NATUR[s].auf.includes('kampf'))}"`,'duell','Schwächen','gro'); }
  else if (z.ph === 2){ const n = zBedarf(sp); t = `<span role="img" data-n aria-label="Lieblingsfutter ${FOOD[m].n}: ${z.f} von ${n}"><img src="${zLieb(m)}" alt="">${z.f}/${n}</span>`+zUhr(Math.ceil(z.rt/TEMPO),'Es wartet noch'); b = fk('data-z="ruf"','herz',z.ruf ? 'Botinnen sind unterwegs' : 'Füttern','gro'+(z.ruf ? ' on' : ' ruf')); }
  else { const n = zBlueten(w), D = zz().duft; t = `<span role="img" data-n aria-label="${n ? `Noch ${anzW(n,'Blüte','Blüten')} bis zum Nest` : 'Die Spur reicht bis zum Nest'}">${sym('duft')}${n || ''}${sym(n ? 'down' : 'ok')}</span>`; b = n ? fk(`data-z="duft" aria-disabled="${D < 1}"`,'duft','Blüte legen','gro'+(D > 0 && !z.seg.length ? ' ruf' : ''),pz('duft',D,D < 1)) : ''; }
  setze(el,`<b class="ztag" data-id="tag" style="--rc:${RAR[z.r].c}">${SPECIES[sp].n}</b>`+med('tier','','Tier zeigen, '+RAR[z.r].s+', Leben '+Math.ceil(h*100)+' %',false,{rc:RAR[z.r].c, p:h, rf:h <= hi ? '#8fd05a' : '#ff7a4a', bild:tierB(sp), n:Math.ceil(h*100)}).replace('data-ra=""','data-z="hin"')+`<div class="zi" data-id="zi">${zSchritte(z.ph)}<div class="zz">${t}</div></div>${b}<button class="zx" data-id="zu" data-z="zu" aria-label="Schließen">×</button>`);
}
$('zpan').addEventListener('click', e => {
  const b = e.target.closest('[data-z]'), w = b && zWild(); if (!w) return; const k = b.dataset.z;
  if (b.getAttribute('aria-disabled') === 'true'){ wackel(b); toast(k === 'los' ? 'Du brauchst Kriegerinnen, um es zu schwächen.' : 'Dir fehlt Blütenduft. Entdecke rosa Blüten auf der Karte, Sammlerinnen holen sie.','rain'); return; }
  if (k === 'hin'){ cam.x = w.x-VW/cam.z/2; cam.y = w.y-VH/cam.z/2; clampCam(); } else if (k === 'zu') zZu = w; else if (k === 'los') zFahne(w,true); else if (k === 'halt') zFahne(w,false); else if (k === 'ruf'){ w.z.ruf = true; zBoten(); }
  else if (k === 'duft') zBluete(w); zahmHud();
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
