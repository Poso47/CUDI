// ---------- Fortschritt: Oberfläche (Stufe im HUD, Talentbaum, Fähigkeitsleiste, Aufstiegs-Banner) ----------
function levelUp(c){
  const el = $('lvup'); $('lvupT').textContent = 'Stufe '+c.lv+'!';
  $('lvupS').textContent = (c.lv % 5 === 0 ? '+2 Talentpunkte · Meilenstein' : '+1 Talentpunkt')+(c.lv === LV_MAX ? ' · Höchststufe' : '');
  el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(levelUp.t); levelUp.t = setTimeout(() => el.hidden = true, 2700);
  fxRing(c.x, c.y, '#f2d36b'); fxText(c.x, c.y-50, 'Stufe '+c.lv, '#f2d36b'); sfx('thud', .4);
  updateHud(true);
}
function rpgHud(){
  const g = G, c = g.colonies[0];
  $('sLv').textContent = 'Stufe '+c.lv;
  $('sXp').firstElementChild.style.width = (c.lv >= LV_MAX ? 100 : Math.min(100, c.xp/xpNeed(c.lv)*100))+'%';
  $('sLvBtn').title = c.lv >= LV_MAX ? 'Höchststufe erreicht' : Math.floor(c.xp)+' / '+xpNeed(c.lv)+' Erfahrung bis Stufe '+(c.lv+1);
  $('sTp').hidden = !c.tp || g.demo; $('sTp').textContent = c.tp;
  $('talHint').textContent = c.tp ? c.tp+' Punkt'+(c.tp > 1 ? 'e' : '')+' frei' : 'Stufe '+c.lv;
  $('btnTal').classList.toggle('has', c.tp > 0 && !g.demo);
  $('btnTal').disabled = g.demo;
  renderAbil();
  if (modal === 'tsheet') renderTalents();
}
function renderAbil(){
  const c = G.colonies[0], box = $('abil');
  const list = Object.keys(ACTS).filter(a => hasAct(c,a));
  box.hidden = G.demo || !list.length;
  if (box.dataset.k !== list.join()){
    box.dataset.k = list.join();
    box.innerHTML = list.map(a => `<button class="ab" data-a="${a}" style="--ac:${ACTS[a].c}" title="${ACTS[a].n} (Taste ${ACTS[a].k})"><span>${ACTS[a].s}</span><kbd>${ACTS[a].k}</kbd></button>`).join('');
  }
  for (const b of box.children){
    const a = b.dataset.a, cd = Math.max(0, c.cd[a] || 0);
    b.style.setProperty('--cd', (cd/ACTS[a].cd*100)+'%');
    b.classList.toggle('on', (c.buff[a] || 0) > 0);
    b.disabled = cd > 0;
    b.querySelector('span').textContent = cd > 0 ? Math.ceil(cd)+' s' : ACTS[a].s;
  }
}
$('abil').addEventListener('click', e => { const b = e.target.closest('.ab'); if (b && useAct(G.colonies[0], b.dataset.a)) renderAbil(); });
function renderTalents(){
  const c = G.colonies[0];
  $('tSub').innerHTML = `Volk-Stufe <b>${c.lv}</b> · <b>${c.tp}</b> Talentpunkt${c.tp === 1 ? '' : 'e'} frei. Erfahrung gibt es für Futter, Brut, Kämpfe, erlegte Tiere und neue Kammern. Jede 5. Stufe bringt 2 Punkte. Das Spiel pausiert hier.`;
  const html = Object.keys(TREES).map(tr => {
    const T = TREES[tr], pts = treePts(c,tr);
    let rows = '';
    for (let tier=1; tier<=4; tier++){
      const ts = TALENTS.filter(t => t.tree === tr && t.tier === tier);
      rows += `<div class="tier">${TIER_REQ[tier] ? `<span class="req">ab ${TIER_REQ[tier]} Punkten</span>` : ''}${ts.map(t => {
        const r = talRank(c,t.id), can = canLearn(c,t), locked = pts < TIER_REQ[t.tier];
        return `<button class="tal ${t.act?'tact':''} ${can?'can':''} ${locked?'locked':''} ${r>=t.max?'max':''}" data-tal="${t.id}" style="--tc:${T.c}">
          <b>${t.n}</b><small>${t.d(Math.max(1,r))}</small><span class="pips">${Array.from({length:t.max},(_,i) => `<i class="${i<r?'on':''}"></i>`).join('')}</span></button>`;
      }).join('')}</div>`;
    }
    return `<div class="tree"><h3 style="color:${T.c}">${T.n}<span>${pts} Punkte</span></h3><p class="td">${T.d}</p>${rows}</div>`;
  }).join('');
  if ($('trees').innerHTML !== html) $('trees').innerHTML = html;
}
$('trees').addEventListener('click', e => {
  const b = e.target.closest('.tal'); if (!b) return;
  const c = G.colonies[0], t = TALENTS.find(t => t.id === b.dataset.tal);
  if (learn(c, t.id)){ toast(t.n+(t.max > 1 ? ' Rang '+talRank(c,t.id) : '')+' gelernt.','good'); if (t.act) toast('Neue Fähigkeit rechts am Rand, Taste '+ACTS[t.act].k+'.'); updateHud(true); renderTalents(); }
});
function openTalents(){ if (!G || G.demo) return; openModal('tsheet'); renderTalents(); }
$('btnTal').addEventListener('click', openTalents);
$('sLvBtn').addEventListener('click', openTalents);
document.addEventListener('keydown', e => {
  if (!G || G.demo || e.target.closest && e.target.closest('input')) return;
  const k = e.key.toLowerCase();
  if (k === 't'){ if (modal === 'tsheet') closeModal(); else openTalents(); return; }
  for (const a in ACTS) if (ACTS[a].k === k && !modal){ useAct(G.colonies[0], a); renderAbil(); }
});
