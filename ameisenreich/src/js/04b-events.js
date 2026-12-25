// ---------- Ereignisse: Schuh (Gefahr) und Picknick (Geschenk) ----------
function eventsStep(dt){
  const g = G, S = g.S;
  if (g.shake > 0) g.shake = Math.max(0, g.shake-dt*2.5);
  if (g.demo || TUNE.eventRate <= 0) return;
  if (!g.ev && g.t >= g.nextEv && !S.winter){
    g.nextEv = g.t + (170+rnd()*160)/TUNE.eventRate;
    if (rnd() < .6) startShoe(); else startPicnic();
  }
  const ev = g.ev; if (!ev) return;
  ev.t += dt;
  if (ev.k === 'shoe'){
    if (ev.phase === 'warn'){
      // Ameisen im Schatten fliehen nach außen
      for (const c of g.colonies) for (const a of c.ants){ if (a.inn) continue;
        const dx = a.x-ev.x, dy = a.y-ev.y;
        if (dx*dx+dy*dy < (ev.r*1.4)**2) steerTo(a, a.x+dx, a.y+dy, .25);
      }
      if (ev.t >= ev.warn){
        ev.phase = 'stomp'; ev.t = 0; g.shake = 1; sfx('thud', 1); fxDust(ev.x,ev.y,40,ev.r);
        let dead = 0, mine = 0;
        for (const c of g.colonies) for (const a of c.ants){
          const dx = (a.x-ev.x)/1.35, dy = a.y-ev.y;
          if (!a.dead && dx*dx+dy*dy < ev.r*ev.r){ a.dead = true; c.st.lost++; dead++; if (c.isPlayer) mine++; fxDeath(a.x,a.y,c.color,a.sp || c.spKey,a.type,a.a); if (a.carry) dropCrumb(a.x,a.y,a.carry); }
        }
        for (const s of [...g.spiders, ...g.bugs]) if (Math.hypot(s.x-ev.x,s.y-ev.y) < ev.r) s.hp -= 200;
        if (mine) toast('Zertreten! '+mine+' deiner Ameisen hat es erwischt.','danger');
        else { toast('Daneben! Dein Volk ist rechtzeitig ausgewichen.','good'); g.stat.events++; }
      }
    } else if (ev.t > 1.4) g.ev = null;
  } else if (ev.k === 'picnic' && ev.t > 2) g.ev = null;
}
function startShoe(){
  const g = G, pc = g.colonies[0];
  // Ziel: dort, wo viele Ameisen laufen – nie direkt aufs Nest
  let tx = null, ty = null;
  for (let k=0;k<12;k++){
    const c = g.colonies[(rnd()*g.colonies.length)|0];
    if (!c.ants.length) continue;
    const a = c.ants[(rnd()*c.ants.length)|0];
    if (g.colonies.some(o => Math.hypot(o.x-a.x,o.y-a.y) < 110)) continue;
    tx = a.x; ty = a.y; break;
  }
  if (tx === null) return;
  g.ev = {k:'shoe', x:tx, y:ty, r:46, a:rnd()*3, t:0, warn:4.5, phase:'warn'};
  const visible = !pc.isPlayer || seen(tx,ty);
  toast(visible ? 'Ein Schatten! Ein Schuh kommt herunter – Ameisen weichen aus.' : 'Irgendwo im Revier stampft ein Schuh …','danger');
}
function startPicnic(){
  const g = G;
  const p = findFree(rnd, 40, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 200));
  if (!p) return;
  for (let i=0;i<3;i++){ const a = rnd()*6.283; makeFood(p.x+Math.cos(a)*30*i, p.y+Math.sin(a)*30*i, i ? 'crumb' : 'cake'); }
  g.ev = {k:'picnic', x:p.x, y:p.y, t:0};
  fxText(p.x,p.y-20,'Picknick!','#ffd37a'); fxRing(p.x,p.y,'#ffd37a');
  toast('Picknick-Reste! Jemand hat einen Apfel und Nüsse verloren.','good');
}
