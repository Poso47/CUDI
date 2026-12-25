// ---------- Die Königin spricht: kurze Sprechblase unten in der Mitte, nie über Knöpfen, Hinweise bleiben normaler Text (CHARAKTER.md) ----------
const HOF = {t:-99, tipp:[], uhr:0, g:null, pause:75};
const HOFR = {tipp:5, oft:5, sieg:9, niederlage:9, verletzt:4, hunger:3, angriff:3, karte:2, larve:2, start:1};   // Rang: Wichtigeres darf Unwichtiges ablösen
const hofWer = () => settings.volk && SPRUCH[settings.volk] ? settings.volk : 'ameise';
function hofPlatz(el){   // zwischen den Knopfgruppen und über jedem offenen Feld
  const A = $('app').getBoundingClientRect(), H = $('app').clientHeight, W = $('app').clientWidth, off = id => { const e = $(id); return e && !e.hidden && e.offsetHeight ? e : null; };
  let unten = 14, l = 10, r = W-10; const p = off('rpan') || off('bauwahl'), rel = e => { let x = 0, y = 0, n = e; while (n && n !== $('app')){ x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return {x,y,w:e.offsetWidth,h:e.offsetHeight}; };
  let ob = H; el.classList.toggle('eng', W < 700 && H < 500);
  if (p && !G.over){ const x = p.id === 'rpan' ? off('rname') : null; unten = H-Math.min(rel(p).y,x ? rel(x).y : H)+6; }
  else for (const b of document.querySelectorAll('#bar button')){ if (!b.offsetWidth) continue; const q = rel(b); if (q.y+q.h < H-130) continue; ob = Math.min(ob,q.y); if (q.x+q.w/2 < W/2) l = Math.max(l,q.x+q.w+10); else r = Math.min(r,q.x-10); }
  if (r-l < 210){ l = 10; r = W-10; unten = H-ob+8; }   // schmal: über den Knöpfen
  const w = Math.min(360,r-l); el.style.maxWidth = w+'px'; el.style.left = (l+r)/2+'px'; el.style.bottom = unten+'px';
  const t = off('rtut'); if (t && H-unten-el.offsetHeight < rel(t).y+t.offsetHeight) return false;   // die Anleitung bleibt immer lesbar
  const kopf = off('rPause'); return H-unten-el.offsetHeight > (kopf ? rel(kopf).y+kopf.offsetHeight+2 : 48);
}
function hofSagt(anlass,zeit,text){
  const el = $('hofS'), t = performance.now()/1000, rg = HOFR[anlass] || 1; if (!G || G.demo) return false;
  if (!el.hidden && rg <= (HOF.r || 0)) return false; if (rg < 4 && t-HOF.t < HOF.pause) return false;
  if (rg < 5 && !text){ HOF.merk = {a:anlass, t}; return true; }   // im laufenden Spiel ploppt nichts auf: Sie sagt es, wenn man sie antippt
  const s = text || spruch(hofWer(),anlass); if (!s) return false;
  $('hofT').textContent = s; $('hofB').className = 'k_'+hofWer(); if (!$('hofB').getAttribute('src')) $('hofB').src = ASSETS['f_h_'+hofWer()] || antPic('lasius'); el.hidden = false;
  if (!hofPlatz(el)){ el.hidden = true; if (anlass === 'tipp' || anlass === 'oft') HOF.spaet = s; return false; }   // kein Platz neben dem Feld: Antwort kommt, sobald es zu ist
  el.classList.remove('an'); void el.offsetWidth; el.classList.add('an'); HOF.t = t; HOF.r = rg; clearTimeout(HOF.uhr); HOF.uhr = setTimeout(hofStill, zeit || 2600+s.length*45); return true;
}
function hofStill(){ clearTimeout(HOF.uhr); $('hofS').hidden = true; HOF.r = 0; }
function hofTipp(){ const t = performance.now()/1000; HOF.tipp = HOF.tipp.filter(x => t-x < 14); HOF.tipp.push(t); hofStill(); const m = HOF.merk; HOF.merk = null; if (HOF.tipp.length >= 4){ HOF.tipp = []; hofSagt('oft'); } else hofSagt('tipp',0,m && t-m.t < 40 ? spruch(hofWer(),m.a) : ''); }
function hofUhr(){   // jede Sekunde: Was ist gerade passiert?
  const el = $('hofS'); if (!G || G.demo || !revOn()){ if (!el.hidden && !(G && G.over)) hofStill(); HOF.g = null; return; }
  const c = G.colonies[0], R = c.rev; if (HOF.g !== G){ hofStill(); HOF.g = G; HOF.spaet = ''; HOF.merk = null; HOF.t = performance.now()/1000-HOF.pause+5; HOF.neu = G.t < 20; HOF.a = R.waveOn || R.inv.length > 0; HOF.f = c.food <= 0; HOF.h = c.hp; HOF.k = null; HOF.l = (cards.lar || []).length; }
  if (G.over) return; if (modal || $('app').classList.contains('mo')){ hofStill(); return; }
  if (!el.hidden && !hofPlatz(el)) hofStill();
  if (HOF.spaet && !rpan){ const s = HOF.spaet; HOF.spaet = ''; hofSagt('tipp',0,s); }
  const a = !!(R.waveOn || R.inv.length), f = c.food <= 0 && G.t > 30, k = revArten(R.deck).filter(s => rvReady(c,s)).length, l = (cards.lar || []).length;
  if (c.hp < HOF.h-c.maxHp*.02) { if (!(performance.now()/1000-HOF.wt < 40) && hofSagt('verletzt')) HOF.wt = performance.now()/1000; HOF.h = c.hp; } else HOF.h = Math.max(c.hp,Math.min(HOF.h,c.hp+c.maxHp*.02));
  if (a && !HOF.a) hofSagt('angriff'); else if (f && !HOF.f) hofSagt('hunger'); else if (HOF.k !== null && k > HOF.k) hofSagt('karte'); else if (l > HOF.l) hofSagt('larve'); else if (HOF.neu && hofSagt('start')) HOF.neu = false;
  HOF.a = a; HOF.f = f; HOF.k = HOF.k === null ? k : Math.max(HOF.k,k); HOF.l = l;
}
setInterval(() => { try { hofUhr(); } catch(e){ dbgError(e,'hof'); } }, 1000);
