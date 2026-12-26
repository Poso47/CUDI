// Vier Zahlen am Levelende
const endZahlen = (futter,neu,besiegt,vier,vierS = 'dig',vierT = 'gegraben') => { $('endStats').innerHTML = [['food',futter,'gesammelt'],['volk',neu,'geschlüpft'],['duell',besiegt,'besiegt'],[vierS,vier,vierT]].map(([k,v,t]) => `<span>${sym(k)}<b>${Math.floor(v)}</b><small>${t}</small></span>`).join(''); };
function updateHud(force){
  const g = G; if (!g) return;
  const c = g.colonies[0], S = season();
  const n = {worker:0,soldier:0,scout:0,nurse:0,digger:0,honey:0}; for (const a of c.ants) n[a.type]++;
  const cap = storeCap(c);
  const rev = revOn(); if (!rev) txt('sFood',Math.floor(c.food)+' / '+cap);   // im Revier schreibt revHud diese Zahlen
  renderBuildBar();
  if (c.mat) txt('sMat',c.rev ? Math.floor(c.mat.chit) : Math.floor(c.mat.soil)+' · '+Math.floor(c.mat.chit));
  tutCheck();
  if (!rev){ $('sFood').classList.toggle('full', c.food >= cap-1); txt('sPop',c.ants.length+' / '+capOf(c)); }
  const ex = c.n.nurse+c.n.digger+c.n.honey; txt('sCaste',n.worker+' · '+n.soldier+' · '+n.scout+(ex ? ' +'+ex : ''));
  $('sCaste').title = 'Ammen '+c.n.nurse+' · Gräberinnen '+c.n.digger+' · Honigtöpfe '+c.n.honey;
  const q = $('sQueen'); q.firstElementChild.style.width = Math.max(0,c.hp/c.maxHp*100)+'%'; q.classList.toggle('low', c.hp/c.maxHp < .35);
  txt('sTime',fmtT(g.t));
  txt('sYear',g.seasons ? 'Jahr '+(Math.floor(g.t/(SEASON_LEN*4))+1) : 'Wetter');
  txt('sSeason',g.seasons ? S.n+(g.rain.on ? ' · Regen' : '') : (g.rain.on ? 'Regen' : 'Trocken'));
  $('sSeason').style.color = S.winter ? '#cfe0f2' : g.rain.on ? 'var(--rain)' : '';
  $('sSeasonBar').hidden = !g.seasons;
  $('sSeasonBar').firstElementChild.style.width = ((g.t % SEASON_LEN)/SEASON_LEN*100)+'%';
  document.querySelectorAll('.brood[data-b]').forEach(b => {
    const t = b.dataset.b, cost = costOf(c,t);
    const lock = TYPES[t].lv && c.lv < TYPES[t].lv;
    b.disabled = g.demo || c.food < cost || !c.alive || lock;
    b.classList.toggle('locked', !!lock);
    txt(b.querySelector('small'),lock ? 'ab Stufe '+TYPES[t].lv : cost+' Futter');
    b.title = TYPES[t].d || '';
    const k = c.queue.filter(x => x === t).length;
    txt(b.querySelector('.q'),k ? k : '');
  });
  const affordable = UPS.filter(u => c.up[u.k] < 3 && upCost(u,c.up[u.k]) <= c.food).length;
  txt('resHint',affordable ? affordable+' bezahlbar' : 'Anpassungen');
  if (!g.demo){
    txt('goalsTitle',g.cfg.title || 'Ziele');
    const html = goalInfo().map((s,i) => `<li class="${s.done?'done':''}" title="${s.label}"><span class="gz">${sym(s.done ? 'ok' : ZSYM[g.goals[i].k] || 'ziel')}</span><span class="gl">${s.label}</span><span class="gn">${s.time ? fmtT(s.cur)+' / '+fmtT(s.tgt) : Math.floor(s.cur)+' / '+s.tgt}</span></li>`).join('');
    if ($('goalsList').innerHTML !== html) $('goalsList').innerHTML = html;
  }
  rpgHud();
  if (modal === 'sheet' || force) renderUps();
  if (modal === 'csheet') renderChamberSheet();
  revHud();
}
function renderUps(){
  const c = G.colonies[0];
  $('rFood').textContent = Math.floor(c.food);
  const html = UPS.map(u => {
    const l = c.up[u.k], cost = upCost(u,l), max = l >= 3, chit = c.mat ? upChit(l) : 0;
    return `<div class="up"><h3>${u.n}</h3><p>${u.d}</p>
      <div class="pips">${[0,1,2].map(i => `<i class="${i<l?'on':''}"></i>`).join('')}</div>
      <button data-u="${u.k}" ${max||c.food<cost||(c.mat&&c.mat.chit<chit)?'disabled':''}>${max ? 'Voll entwickelt' : 'Erforschen · '+cost+' Futter'+(chit ? ' · '+chit+' Chitin' : '')}</button></div>`;
  }).join('');
  if ($('ups').innerHTML !== html) $('ups').innerHTML = html;
}
$('ups').addEventListener('click', e => {
  const b = e.target.closest('button[data-u]'); if (!b) return;
  const u = UPS.find(u => u.k === b.dataset.u);
  if (buyUp(G.colonies[0], b.dataset.u)){ toast(u.n+' erforscht.','good'); updateHud(true); }
});
let cSel = -1, uTile = null;
function openChamber(i){ cSel = i; openModal('csheet'); renderChamberSheet(); }
function renderChamberSheet(){
  const c = G.colonies[0], ch = c.chambers[cSel];
  let title, sub, html;
  if (!ch && c.nest){
    title = 'Kammer bauen';
    sub = c.digSlot >= 0 ? 'Deine Arbeiterinnen bauen gerade an einer anderen Kammer. Warte, bis sie fertig ist.' : 'Eine Kammer braucht einen frei gegrabenen Bereich, der das angetippte Feld enthält. Vorrat: '+Math.floor(c.food)+' Futter · '+Math.floor(c.mat.soil)+' Erde.';
    html = BUILDABLE.map(t => {
      const d = CHAMBERS[t], cost = chamberCost(c,t), soil = roomSoil(c,t), r = ROOM[t], sp = uTile && roomSpot(c,t,uTile.x,uTile.y);
      const why = !sp ? 'Zu wenig Platz – grabe '+r.w+' × '+r.h+' Felder frei' : c.digSlot >= 0 ? 'Es wird schon gebaut' : c.food < cost ? 'Zu wenig Futter' : c.mat.soil < soil ? 'Zu wenig Erde – grabe weiter' : '';
      return `<div class="up"><h3>${d.n}</h3><p>${d.d}</p><p style="flex:0">Größe ${r.w} × ${r.h} · vorhanden: ${chCount(c,t)}</p>
        <button data-build="${t}" ${why?'disabled':''}>${why || 'Bauen · '+cost+' Futter · '+soil+' Erde'}</button></div>`;
    }).join('');
  } else if (!ch){
    title = 'Neue Kammer';
    sub = c.digSlot >= 0 ? 'Deine Arbeiterinnen graben gerade an einer anderen Kammer. Warte, bis sie fertig ist.' : 'Je mehr Arbeiterinnen du hast, desto schneller wird gegraben. Vorrat: '+Math.floor(c.food)+' Futter.';
    html = BUILDABLE.map(t => {
      const d = CHAMBERS[t], cost = chamberCost(c,t), have = chCount(c,t);
      return `<div class="up"><h3>${d.n}</h3><p>${d.d}</p><p style="flex:0">Vorhanden: ${have}</p>
        <button data-dig="${t}" ${c.digSlot>=0||c.food<cost?'disabled':''}>Graben · ${cost} Futter</button></div>`;
    }).join('');
  } else {
    const d = CHAMBERS[ch.type];
    title = d.n;
    const L = chLvl(ch);
    title = d.n+' · Stufe '+L;
    if (!ch.done){
      sub = 'Wird gegraben: '+Math.floor(ch.prog/d.work*100)+' %. Abbrechen erstattet die Hälfte der Kosten.';
      html = `<div class="up"><p>${d.d}</p><button class="danger-btn" data-fill>Graben abbrechen</button></div>`;
    } else {
      sub = d.d+(L > 1 ? ' Jede Ausbaustufe zählt wie eine weitere Kammer dieser Art.' : '');
      const perks = PERKS[ch.type] || [];
      const pk = perks.map((p,k) => `<p class="perk ${L >= (k ? 5 : 3) ? '' : 'off'}">${L >= (k ? 5 : 3) ? '✓' : 'Ab Stufe '+(k ? 5 : 3)+':'} ${p}</p>`).join('');
      let up;
      if (ch.upg) up = `<p class="lvl">Wird auf Stufe ${L+1} ausgebaut: ${Math.floor(ch.prog/upgWork(ch)*100)} %</p><button class="danger-btn" data-cancelup>Ausbau abbrechen</button>`;
      else if (L >= CH_MAX) up = `<p class="lvl">Höchste Stufe erreicht.</p>`;
      else { const cost = upgCost(c,ch), chit = c.mat ? chUpChit(ch) : 0, lack = c.mat && c.mat.chit < chit;
        up = `<p class="lvl">Stufe ${L} → ${L+1}</p><button data-upg ${c.digSlot>=0||c.food<cost||lack?'disabled':''}>${c.digSlot>=0 ? 'Arbeiterinnen graben gerade' : lack ? 'Zu wenig Chitin ('+Math.floor(c.mat.chit)+' / '+chit+')' : 'Ausbauen · '+cost+' Futter'+(chit ? ' · '+chit+' Chitin' : '')}</button>`; }
      html = `<div class="up"><h3>Ausbau</h3>${pk || '<p>Mehr Wirkung je Stufe.</p>'}${up}</div>`;
      if (c.nest && !ch.upg) html += `<div class="up"><h3>Versetzen</h3><p>An eine andere frei gegrabene Stelle setzen. Kostet nichts.</p><button data-move>Versetzen</button></div>`;
      if (ch.type !== 'queen' && !ch.upg){
        const locked = !c.nest && SLOTS.some((s,j) => s.p === cSel && c.chambers[j]);
        html += `<div class="up"><h3>Zuschütten</h3><p>${locked ? 'Diese Kammer verbindet tiefere Kammern und kann nicht zugeschüttet werden.' : (c.nest ? 'Reißt das Bauteil ab, die Fläche bleibt frei. Es gibt nichts zurück.' : 'Macht den Platz wieder frei. Es gibt kein Futter zurück.')}</p>
        <button class="danger-btn" data-fill ${locked?'disabled':''}>${c.nest ? 'Abreißen' : 'Zuschütten'}</button></div>`;
      }
    }
  }
  $('cTitle').textContent = title; $('cSub').textContent = sub;
  if ($('cBody').innerHTML !== html) $('cBody').innerHTML = html;
}
$('cBody').addEventListener('click', e => {
  const c = G.colonies[0];
  const dig = e.target.closest('button[data-dig]');
  const bld = e.target.closest('button[data-build]');
  if (bld && uTile){ if (buildRoom(c, bld.dataset.build, uTile.x, uTile.y)){ toast(CHAMBERS[bld.dataset.build].n+' wird gebaut.'); closeModal(); tutCheck(); } return; }
  if (dig){ if (startDig(c, cSel, dig.dataset.dig)){ toast(CHAMBERS[dig.dataset.dig].n+' wird gegraben.'); closeModal(); } return; }
  if (e.target.closest('button[data-move]')){ moveSel = cSel; buildSel = null; closeModal(); renderBuildBar(); toast('Tippe auf die neue Stelle.'); return; }
  if (e.target.closest('button[data-fill]')){ if (fillChamber(c, cSel)) closeModal(); return; }
  if (e.target.closest('button[data-upg]')){ if (upgradeChamber(c, cSel)){ toast(CHAMBERS[c.chambers[cSel].type].n+' wird ausgebaut.'); closeModal(); } return; }
  if (e.target.closest('button[data-cancelup]')){ const ch = c.chambers[cSel]; ch.upg = false; ch.prog = 0; c.digSlot = -1; c.food = Math.min(storeCap(c), c.food+Math.round(upgCost(c,ch)*.5)); if (c.mat) c.mat.chit += Math.round(chUpChit(ch)*.5); renderChamberSheet(); }
});
function toast(msg,kind,ms=4200){
  if (!G || (G.demo && ms === 4200)) return;
  const rev = revOn(), box = $('toasts'); if (rev) ms = Math.min(ms,kind ? 3400 : 2200);
  for (const o of [...box.children]) if (o.textContent === msg || (!kind && o.className === 'toast ')) toastWeg(o);   // nie doppelt, Hinweise zum Tippen immer nur einer
  const el = document.createElement('div');
  el.className = 'toast '+(kind||''); el.textContent = msg; box.appendChild(el);
  if (rev && box.children.length > 1){ const L = [...box.children].slice(0,-1); if (kind !== 'danger' && L.some(o => o.classList.contains('danger') && performance.now()-o.seit < 1800)){ toastWeg(el); return; } L.forEach(toastWeg); }   // in der Leiste steht immer nur eine Meldung, Gefahr geht vor
  while (box.children.length > 4) toastWeg(box.firstChild); el.seit = performance.now();
  el.uhr = setTimeout(() => toastWeg(el), ms);
}
function meldOrt(rev){ const o = $(rev ? 'meldO' : 'toastO'), b = $('toasts'); if (b.parentNode !== o) o.appendChild(b); if (rev && !meldOrt.ro){ const f = () => { if (o.offsetWidth) $('app').classList.toggle('knapp',o.offsetWidth < 190); }; if (window.ResizeObserver) (meldOrt.ro = new ResizeObserver(f)).observe(o); else f(); } }   // im Spiel stehen Meldungen in der Holzleiste oben, nie im Bild
function toastWeg(el){ clearTimeout(el.uhr); el.remove(); }
const toastsWeg = () => { for (const o of [...$('toasts').children]) toastWeg(o); };
const HINTS = {
  pan:'Ziehen bewegt die Karte, zwei Finger oder Mausrad zoomen. Tippe auf die Übersichtskarte, um zu springen.',
  trail:'Zeichne eine Duftspur vom Bau zum Futter. Suchende Arbeiterinnen folgen ihr.',
  erase:'Wische über Spuren, um sie zu löschen. So lenkst du Ameisen von Gefahren weg.',
  flag:'Tippe, um die Kampffahne zu setzen. Tippe auf deinen Bau, um die Soldatinnen zurückzurufen.',
  under:'Erde antippen oder darüberziehen: abbauen · Bauteil wählen, dann freie Fläche antippen',
};
function setTool(t){
  tool = t;
  document.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  $('hint').textContent = view === 'under' ? HINTS.under : HINTS[t];
}
function setView(v){ if (v === 'mitte' && !(G && G.mi)) v = 'surface';
  if (view !== v) toastsWeg(); view = v; if (G) tutCheck();
  $('btnView').setAttribute('aria-pressed', String(v === 'under'));
  $('btnView').querySelector('b').textContent = v === 'under' ? 'Oberfläche' : 'Bau';
  $('mini').hidden = v !== 'surface';
  $('bar').classList.toggle('under', v === 'under');
  document.querySelectorAll('.tool').forEach(b => b.disabled = v === 'under');
  $('hint').textContent = v === 'under' ? (revOn() ? '' : HINTS.under) : HINTS[tool];
  if (G) revHud();
}
function setSpeed(s){
  if (duelOn()) s = 1;   // im Duell läuft die Zeit für beide gleich
  speed = s;
  document.querySelectorAll('#speed button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === s)));
}
function openModal(id){ if (modal) $(modal).hidden = true; modal = id; $(id).hidden = false; }
function closeModal(){ if (modal) $(modal).hidden = true; modal = null; }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModal));

// ---------- input ----------
const pts = new Map();
let gesture = 'none', pinch = null, lastW = null, moved = 0, markOn = true, lastU = null;
const toWorld = (sx,sy) => ({x:cam.x+sx/cam.z, y:cam.y+sy/cam.z});
function local(e, el=cv){ const r = el.getBoundingClientRect(); return ROT ? {x:e.clientY-r.top, y:r.right-e.clientX} : {x:e.clientX-r.left, y:e.clientY-r.top}; }

cv.addEventListener('pointerdown', e => {
  if (!G) return;
  cv.setPointerCapture(e.pointerId);
  const p = local(e); pts.set(e.pointerId,p); if (view === 'mitte'){ gesture = 'mitte'; if (mitteAn() && pts.size === 1) miRunter(p); return; }
  if (view === 'under'){
    if (revOn()){ gesture = 'rev'; if (pts.size === 1) revDown(p); else if (pts.size === 2) revPinch(); return; }
    moved = 0; gesture = 'utap'; lastU = p; markOn = true;
    const t = !G.demo && nestPick(p.x,p.y), N = G.colonies[0].nest;
    if (t) hoverT = t;
    if (buildSel || moveSel >= 0){ gesture = 'utap'; markOn = false; return; }
    if (t && N && diggable(N.t[nIdx(t.x,t.y)])){ gesture = 'umark'; markOn = !N.mk[nIdx(t.x,t.y)]; markTile(G.colonies[0],t.x,t.y,markOn); lastU = p; }
    return;
  }
  if (pts.size === 2){
    const [a,b] = [...pts.values()];
    pinch = {d:Math.hypot(a.x-b.x,a.y-b.y), z:cam.z, w:toWorld((a.x+b.x)/2,(a.y+b.y)/2)};
    gesture = 'pinch'; return;
  }
  if (pts.size > 2) return;
  moved = 0; lastW = toWorld(p.x,p.y);
  const playing = !G.demo && G.colonies[0].alive;
  if (!playing || tool === 'pan') gesture = 'pan';
  else if (tool === 'trail' || tool === 'erase'){ gesture = 'paint'; paint(lastW,lastW); }
  else gesture = 'tap';
});
cv.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return;
  const prev = pts.get(e.pointerId), p = local(e); pts.set(e.pointerId,p);
  moved += Math.hypot(p.x-prev.x,p.y-prev.y);
  if (gesture === 'utap' && moved > 10 && !G.demo && G.colonies[0].nest && markOn) gesture = 'umark';
  if (gesture === 'mitte') return miZieh(p);
  if (gesture === 'rev') return revMove(p);
  if (gesture === 'utap') return;
  if (gesture === 'umark'){ const L = nestLayout(), n = Math.ceil(Math.hypot(p.x-lastU.x,p.y-lastU.y)/(L.ts*.4))+1;
    for (let k=1;k<=n;k++){ const t = nestPick(lastU.x+(p.x-lastU.x)*k/n, lastU.y+(p.y-lastU.y)*k/n); if (t) markTile(G.colonies[0],t.x,t.y,markOn); }
    lastU = p; return; }
  if (gesture === 'pinch' && pts.size >= 2){
    const [a,b] = [...pts.values()];
    const d = Math.hypot(a.x-b.x,a.y-b.y), mx = (a.x+b.x)/2, my = (a.y+b.y)/2;
    cam.z = pinch.z*d/Math.max(1,pinch.d); clampCam();
    cam.x = pinch.w.x - mx/cam.z; cam.y = pinch.w.y - my/cam.z; clampCam();
    return;
  }
  if (gesture === 'tap' && moved > 12) gesture = 'pan';
  if (gesture === 'pan'){ cam.x -= (p.x-prev.x)/cam.z; cam.y -= (p.y-prev.y)/cam.z; clampCam(); }
  else if (gesture === 'paint'){ const w = toWorld(p.x,p.y); paint(lastW,w); lastW = w; }
});
function endPointer(e){
  if (!pts.has(e.pointerId)) return;
  const p = pts.get(e.pointerId);
  pts.delete(e.pointerId);
  if (gesture === 'mitte') miHoch(p,e.type === 'pointerup');
  if (gesture === 'rev' && e.type === 'pointerup') revUp();
  if (gesture === 'utap' && moved < 14 && !G.demo && !(nestPick(p.x,p.y) && faTippU(nestPick(p.x,p.y)))) underTap(p.x,p.y);
  if ((gesture === 'tap' || gesture === 'pan') && moved < 12 && pts.size === 0 && e.type === 'pointerup' && !G.demo && (faTipp(toWorld(p.x,p.y)) || zTipp(toWorld(p.x,p.y)))) gesture = 'none';
  if (gesture === 'tap' && pts.size === 0) tapAt(toWorld(p.x,p.y));
  if (pts.size === 0 || gesture === 'pinch') gesture = 'none';
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointermove', e => { if (G && view === 'under' && !pts.size){ const p = local(e); hoverT = nestPick(p.x,p.y); } });
$('buildG').addEventListener('click', e => { const b = e.target.closest('[data-bt]'); if (!b) return; if (b.dataset.bt === 'cancel'){ moveSel = -1; renderBuildBar(); } else setBuild(b.dataset.bt); });
cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('wheel', e => {
  if (!G) return; if (view === 'mitte') return; if (view === 'under'){ if (revOn()){ e.preventDefault(); nestZoom(local(e), Math.exp(-e.deltaY*.0015)); } return; } e.preventDefault();
  const p = local(e), w = toWorld(p.x,p.y);
  cam.z *= Math.exp(-e.deltaY*.0015); clampCam();
  cam.x = w.x - p.x/cam.z; cam.y = w.y - p.y/cam.z; clampCam();
}, {passive:false});

function paint(a,b){
  const g = G, c = g.colonies[0];
  const d = Math.hypot(b.x-a.x,b.y-a.y), n = Math.max(1, Math.ceil(d/4));
  for (let i=0;i<=n;i++){
    const x = a.x+(b.x-a.x)*i/n, y = a.y+(b.y-a.y)*i/n;
    const cx = (x/CELL)|0, cy = (y/CELL)|0, r = tool === 'erase' ? 3 : 1;
    for (let gy=cy-r; gy<=cy+r; gy++) for (let gx=cx-r; gx<=cx+r; gx++){
      if (gx<0||gy<0||gx>=g.GW||gy>=g.GH) continue;
      const k = gy*g.GW+gx;
      if (tool === 'erase'){ for (const o of g.colonies){ o.foodP[k] = 0; o.homeP[k] = 0; } }
      else if (!g.obst[k]) c.foodP[k] = Math.max(c.foodP[k], .9);
    }
  }
}
function tapAt(w){
  const c = G.colonies[0];
  if (tool !== 'flag') return;
  if (Math.hypot(w.x-c.x,w.y-c.y) < 45){ c.rally = null; toast('Soldatinnen kehren zum Bau zurück.'); }
  else if (!blocked(w.x,w.y)){ c.rally = {x:w.x,y:w.y,col:null}; toast('Kampffahne gesetzt. Soldatinnen marschieren los.'); }
}
mini.addEventListener('pointerdown', e => {
  if (!G) return;
  const jump = ev => { const q = local(ev,mini), r = boxOf(mini);
    cam.x = q.x/r.width*G.W - VW/cam.z/2; cam.y = q.y/r.height*G.H - VH/cam.z/2; clampCam(); };
  jump(e); mini.setPointerCapture(e.pointerId);
  const mv = ev => jump(ev), up = () => { mini.removeEventListener('pointermove',mv); mini.removeEventListener('pointerup',up); };
  mini.addEventListener('pointermove',mv); mini.addEventListener('pointerup',up);
});

// ---------- UI wiring ----------
document.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => setTool(tool === b.dataset.t ? 'pan' : b.dataset.t)));   // nochmal drücken: wieder Karte schieben
document.querySelectorAll('#speed button').forEach(b => b.addEventListener('click', () => setSpeed(+b.dataset.s)));
document.querySelectorAll('.brood[data-b]').forEach(b => b.addEventListener('click', () => { if (enqueue(G.colonies[0], b.dataset.b)) updateHud(); }));
$('btnAuto').addEventListener('click', () => { const c = G.colonies[0]; c.auto = !c.auto; $('btnAuto').setAttribute('aria-pressed', String(c.auto)); });
$('btnPher').addEventListener('click', () => { showPher = !showPher; $('btnPher').setAttribute('aria-pressed', String(showPher)); });
$('btnResearch').addEventListener('click', () => { if (G && !G.demo){ openModal('sheet'); renderUps(); } });
$('btnView').addEventListener('click', () => { if (G && !G.demo) setView(view === 'under' ? 'surface' : 'under'); });
$('btnMenuTop').addEventListener('click', toMenu);

function saveSettings(){ store.set('ameisenreich.settings', settings); }
function bindSeg(id,key){
  document.querySelectorAll('#'+id+' button').forEach(b => b.addEventListener('click', () => {
    settings[key] = b.dataset.v; saveSettings(); syncMenu();
  }));
}
bindSeg('optDiff','diff'); bindSeg('optSize','size'); bindSeg('optSeasons','seasons');
function applyGfx(){ TOON = {}; for (const k in SPR) delete SPR[k]; SPIDER = null; BEETLE = null; underKey = null; resize(); if (G){ for (const c of G.colonies) c.spr = null; G.bgKey = -1; } }
const GOAL_TXT = {level:g => 'Volk-Stufe '+g.v+' erreichen', gather:g => g.v+' Futter sammeln', chambers:g => g.v+' Kammern im Bau haben', pop:g => g.v+' Ameisen im Volk', spider:() => 'Eine Wolfsspinne erlegen', conquer:g => (g.v ? g.v+' Insektennester' : 'Alle Insektennester')+' zerstören', survive:() => 'Ein ganzes Jahr überstehen', bugs:g => g.v+' Käfer oder Ameisenlöwen erlegen', kills:g => g.v+' Insekten besiegen', stock:g => g.v+' Futter auf Vorrat haben', research:g => g.v+' Forschungsstufen erreichen'};
// Bilder einer Seite erst malen, wenn sie offen ist, und dann eines je Bildschirmbild: So hält weder der Start noch das Blättern an
function bilderNach(){ const e = document.querySelector('#menu .pg:not([hidden]) [data-male]'); if (!e || $('menu').hidden) return void (bilderNach.an = 0); const [a,k] = e.dataset.male.split('.'); e.removeAttribute('data-male'); try { if (a === 'bio') e.style.backgroundImage = `url(${biomBild(k)})`; else e.src = antPic(k,1); } catch(x){ dbgError(x,'fenster'); } requestAnimationFrame(bilderNach); }
const bilderAn = () => { if (!bilderNach.an){ bilderNach.an = 1; requestAnimationFrame(bilderNach); } };
function syncMenu(){
  renderAch();
  for (const [id,key] of [['optDiff','diff'],['optSize','size'],['optSeasons','seasons']])
    document.querySelectorAll('#'+id+' button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === settings[key])));
  renderStory(); if (page() === 'help') renderInsectHelp();
  if (!SPECIES[settings.species]) settings.species = 'rufa';
  if (!QUEENS[settings.queen]) settings.queen = 'fertile';
  if (!BIOMES[settings.biome]) settings.biome = 'forest';
  const SHAPE = {std:'', big:'Großkopf', slim:'Langbein'};
  $('speciesList').innerHTML = SP_KEYS.map(k => { const s = SPECIES[k];
    return `<button class="sp" data-sp="${k}" aria-pressed="${settings.species === k}"><b><img class="spb" ${ANTPIC[k+1] ? `src="${ANTPIC[k+1]}"` : `data-male="art.${k}"`} alt="">${s.n}</b><i>${s.latin}</i><span class="tag2">Heimat: ${BIOMES[s.home].n}${SHAPE[s.shape] ? ' · '+SHAPE[s.shape] : ''}</span></button>`; }).join('');
  { const s = SPECIES[settings.species]; $('spDesc').textContent = s.n+': '+s.d+' Heimat '+BIOMES[s.home].n+' (+10 % Tempo dort).'; }
  $('queenList').innerHTML = Q_KEYS.map(k => { const q = QUEENS[k];
    return `<button class="sp" data-q="${k}" aria-pressed="${settings.queen === k}"><b><span class="sw" style="background:${q.c};color:${q.c}"></span>${q.n}</b></button>`; }).join('');
  $('qDesc').textContent = QUEENS[settings.queen].n+': '+QUEENS[settings.queen].d;
  $('biomeList').innerHTML = BIOME_KEYS.map(k => { const b = BIOMES[k];
    return `<button class="bio" data-bio="${k}" aria-pressed="${settings.biome === k}" title="${b.d}" ${BIO_P[k] ? `style="background-image:url(${BIO_P[k]})"` : `data-male="bio.${k}"`}><span>${b.n}</span></button>`; }).join('');
  bilderAn();
  const best = store.get('ameisenreich.best2.'+settings.diff+'.'+settings.size);
  $('best').textContent = best ? 'Schnellster Sieg mit diesen Regeln: '+fmtT(best) : '';
  const sv = store.get(SAVE_KEY);
  $('btnContinue').hidden = !sv;
  $('btnPlay').classList.toggle('ghost', !!sv);
  document.querySelectorAll('[data-pick]').forEach(b => { b.innerHTML = '<small>Dein Volk</small><b>'+SPECIES[settings.species].n+' · '+QUEENS[settings.queen].n+'</b>'; });
  if (sv) $('contInfo').textContent = sv.label+' · '+fmtT(sv.t);
}
$('speciesList').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b){ settings.species = b.dataset.sp; saveSettings(); syncMenu(); } });
$('queenList').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b){ settings.queen = b.dataset.q; saveSettings(); syncMenu(); } });
$('biomeList').addEventListener('click', e => { const b = e.target.closest('[data-bio]'); if (b){ settings.biome = b.dataset.bio; saveSettings(); syncMenu(); if (G && G.demo) newGame({mode:'demo', biome:settings.biome}); } });

function begin(opts){ BAU.futter = 3;
  $('menu').hidden = true; $('end').hidden = true; closeModal();
  toastsWeg(); newGame(opts);
  setSpeed(1); setTool('pan');
  G.tut = 0; setView('under');   // Start wie bei einer neuen Kolonie: im Bau bei der Königin
  $('btnAuto').setAttribute('aria-pressed','false');
  saveGame();
}
$('btnStart').addEventListener('click', () => begin({mode:'free', diff:settings.diff, size:settings.size, seasons:settings.seasons, species:settings.species, queen:settings.queen, biome:settings.biome}));
$('btnContinue').addEventListener('click', () => {
  if (loadGame()){ $('menu').hidden = true; setSpeed(1); setTool('pan'); G.tut = null; if (revOn()) camStart(); toast('Spielstand geladen.','good'); }
  else { syncMenu(); toast('Der Spielstand lässt sich nicht laden. Er bleibt gespeichert, damit er repariert werden kann.','danger'); }
});
let endAction = null;
$('btnAgain').addEventListener('click', () => endAction && endAction());
$('btnMenu').addEventListener('click', () => { $('end').hidden = true; showMenu(); });
function showMenu(pg='home'){ $('menu').hidden = false; pgStack = pg === 'prep' ? ['home','map'] : []; goPage(pg,true); closeModal(); setView('surface'); newGame({mode:'demo', biome:settings.biome}); setSpeed(1); syncMenu(); }
function toMenu(){ if (duelOn()) return openSend(); saveGame(); showMenu(); }

function endGame(won){
  if (G.opts.mode === 'duel') return duelEnd(won ? 'win' : 'lose'); const g = G; g.over = true;
  if (won && !g.demo) achHeil();
  store.del(SAVE_KEY); store.del(SAVE_BAK);
  if (g.colonies[0].rev) return revEnd(won);
  const c = g.colonies[0], o = g.opts, old = o.mode === 'campaign';   // old: Spielstand der früheren Kampagne
  let record = false;
  if (won && !old){
    const k = 'ameisenreich.best2.'+o.diff+'.'+o.size, v = store.get(k);
    if (!v || g.t < v){ store.set(k, Math.floor(g.t)); record = true; }
  }
  $('endTitle').textContent = won ? 'Das Revier gehört dir' : 'Deine Königin ist gefallen';
  $('endSub').textContent = won ? (old ? 'Alle Ziele erreicht. Weiter geht es in der Geschichte.' : 'Alle geforderten Nester sind zerstört'+(record ? '. Neuer Bestwert!' : '.')) : 'Dein Volk ist untergegangen.';
  $('endStars').innerHTML = '';
  endZahlen(c.st.gathered,c.st.born,c.st.kills,c.chambers.filter(Boolean).length,'bau','Kammern'); $('endExp').innerHTML = ''; $('endWende').hidden = true;
  $('btnMenu').hidden = false; if (old){ $('btnAgain').textContent = 'Zur Geschichte'; endAction = () => { $('end').hidden = true; showMenu('map'); }; }
  else { $('btnAgain').textContent = 'Neue Kolonie, gleiche Regeln'; endAction = () => begin({...o, seed:undefined}); }
  setTimeout(() => { if (G === g) $('end').hidden = false; }, 900);
}

document.addEventListener('keydown', e => {
  if (!G || G.demo || geistEl) return;
  const k = e.key.toLowerCase();
  if (revOn() && 'asdf'.includes(k)) return;
  if (k === 'escape' && (buildSel || moveSel >= 0)){ buildSel = null; moveSel = -1; renderBuildBar(); return; }
  if (k === ' '){ e.preventDefault(); setSpeed(speed ? 0 : 1); }
  else if (k === '1' || k === '2' || k === '3') setSpeed(+k);
  else if (k === 'a') enqueue(G.colonies[0],'worker');
  else if (k === 's') enqueue(G.colonies[0],'soldier');
  else if (k === 'd') enqueue(G.colonies[0],'scout');
  else if (k === 'f'){ if (modal === 'sheet') closeModal(); else { openModal('sheet'); renderUps(); } }
  else if (k === 'b') setView(view === 'under' ? 'surface' : 'under');
  else if (k === 'escape') closeModal();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
window.addEventListener('pagehide', saveGame);
setInterval(saveGame, 20000);

// ---------- loop ----------
