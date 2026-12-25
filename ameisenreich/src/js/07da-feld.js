// ---------- Bedienfeld im Nest ----------
// Ein Feld für alles: links die Königin und das Deck als lebende Bilder, rechts nur die Handlungen des Gewählten als Symbole.
// Ring = wie voll, Zahl = wie viele, als Wort steht nur der Name da. Langes Drücken (Maus: Rechtsklick) zeigt Info und Auflösen, auf einem Symbol seine Bedeutung.
const abLager = () => G.opts.mode !== 'story' || G.opts.level >= 1, abChit = () => G.opts.mode !== 'story' || G.opts.level >= 3, abZug = () => G.opts.mode !== 'story' || G.opts.level >= 1, abDuft = () => G.opts.mode !== 'story' || G.opts.level >= 4;
const TSYM = {sammeln:'food', graben:'dig', pflegen:'pflegen', kampf:'duell', wache:'wache', spaehen:'spaehen', speichern:'speichern', patrouille:'wache', beide:'task'};
function legen(c,sp){   // darf gerade ein Ei gelegt werden? Text = Grund, warum nicht
  const R = c.rev, q = R.q.filter(x => x === sp).length+rvBrood(c,sp), n = rvPop(c,sp), max = isW(sp) ? wMax(sp) : rvCap(c,sp);
  return {n, q, max, nein:!isW(sp) && !rvReady(c,sp) ? 'Baue zuerst ein Revier für diese Art.' : n+q < max ? '' : isW(sp) ? 'Mehr Tiere dieser Art gehen nicht.' : isR(sp) ? 'Das Revier ist voll. Vergrößere es.' : 'Kein Platz mehr. Vergrößere die Brutstätte.'}; }
function bauWahl(c){   // was der Hammer bauen kann
  const l = [['brut','Brutstätte']]; if (abLager()) l.push(['lager','Futterlager']); for (const sp of c.rev.deck) if (isR(sp)) l.push([sp,spName(sp).replace(/\u00ad/g,'')]); return l; }

$('app').insertAdjacentHTML('beforeend','<div id="rtipp" role="status" hidden></div>');
// ---- Anzeige angleichen statt neu bauen: was gleich bleibt, bleibt stehen. Bewegungen laufen weiter, Knöpfe bleiben unter dem Finger
const FTPL = document.createElement('template');
function gleich(a,b){ if (a.nodeType !== 1){ if (a.data !== b.data) a.data = b.data; return; } const cv = a.nodeName === 'CANVAS';
  for (const {name,value} of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name,value); for (const {name} of [...a.attributes]) if (!b.hasAttribute(name) && !(cv && (name === 'width' || name === 'height'))) a.removeAttribute(name);
  if (a.nodeName.toLowerCase() === 'svg'){ if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; return; } kinder(a,b.childNodes); }
function kinder(el,neu){ const M = {}, id = n => n.nodeType === 1 && n.getAttribute('data-id') || ''; for (const a of el.childNodes) if (id(a)) M[id(a)] = a; let p = el.firstChild;
  for (const n of [...neu]){ const k = id(n); let a = k ? M[k] : p && !id(p) ? p : null; if (a && a.nodeName !== n.nodeName) a = null; if (!a){ el.insertBefore(n,p); continue; } if (a === p) p = p.nextSibling; else el.insertBefore(a,p); gleich(a,n); }
  while (p){ const q = p.nextSibling; p.remove(); p = q; } }
function setze(el,h){ if (el._h === h) return false; el._h = h; FTPL.innerHTML = h; kinder(el,FTPL.content.childNodes); return true; }
function lage(e){ let x = 0, y = 0, n = e; const A = $('app'); while (n && n !== A){ x += n.offsetLeft-(n === e ? 0 : n.scrollLeft); y += n.offsetTop-(n === e ? 0 : n.scrollTop); n = n.offsetParent; } return {x,y,w:e.offsetWidth,h:e.offsetHeight}; }   // Lage in der App, auch wenn sie auf hochkant gehaltenen Handys gedreht ist
const plopp = el => { if (!el || !el.animate || sanft()) return; [...el.children].forEach((e,i) => e.animate([{transform:'scale(0) rotate(-25deg)'},{transform:'none'}],{duration:380,delay:i*45,easing:'cubic-bezier(.2,1.7,.4,1)',fill:'backwards'})); };
const wackel = b => { if (b.animate) b.animate([{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-5px)'},{transform:'none'}],{duration:340}); };

// ---- Bausteine
const pz = (k,n,arm) => `<span class="pz${arm ? ' arm' : ''}">${sym(k)}${n}</span>`;
const fk = (attr,bild,name,cl = '',in_ = '') => `<button class="fk ${cl}" ${attr} aria-label="${name}" title="${name}">${bild[0] === '<' ? bild : sym(bild)}${in_}</button>`;
const tierB = sp => `<canvas class="tb" data-tier="${sp}"></canvas>`;
const anzW = (n,ein,mehr) => n+' '+(n === 1 ? ein : mehr);
const reihe = l => l.filter(Boolean).map((h,i) => h.replace(/^<(\w+)/,`<$1 style="--i:${i}"`)).join('');
function mulden(n,m){ const v = n ? Math.max(1,Math.min(6,Math.round(m > 6 ? n/m*6 : n))) : 0; return `<span class="eib" role="img" data-n aria-label="${n} von ${m} Brutplätzen belegt">${Array.from({length:Math.min(6,m)},(_,i) => `<i class="${i < v ? 'v' : ''}" style="--i:${i}"></i>`).join('')}</span>`; }   // Eimulden: so voll ist die Brut
function steine(da,plan,min){ return `<span class="bpip" role="img" data-n aria-label="${da} von ${min} Blöcken gebaut" style="--sp:${Math.max(2,Math.ceil(min/2))}">${Array.from({length:min},(_,i) => `<i class="${i < da ? 'v' : i < plan ? 'p' : ''}"></i>`).join('')}</span>`; }
const med = (id,attr,name,an,o) => `<button class="md${an ? ' wahl' : ''}${o.zu ? ' zu' : ''}${o.not ? ' not' : ''}" data-id="${id}" data-ra="${attr}" aria-pressed="${an}" aria-label="${name}" title="${name}" style="--rc:${o.rc};--p:${o.p.toFixed(3)};--q:${(o.q ?? o.p).toFixed(3)}${o.rf ? ';--rf:'+o.rf : ''}"><span class="ri"></span>${o.bild}${o.ecke || ''}<em>${o.n}</em></button>`;
function medArt(c,sp){ const L = legen(c,sp), N = NATUR[sp], da = isW(sp) || rvReady(c,sp), an = rpan.k === 'rv' && rpan.sp === sp, m = Math.max(1,L.max), geb = da ? 0 : rvTiles(c,sp).length;
  return med(sp,`open" data-sp="${sp}`,`${SPECIES[sp].n}: ${da ? L.n+(isR(sp) || isW(sp) ? ' von '+L.max : '') : geb+' von '+N.min+' Blöcken gebaut'}`,an,{rc:RAR[N.r].c, p:da ? Math.min(1,L.n/m) : Math.min(1,geb/N.min), q:da ? Math.min(1,(L.n+L.q)/m) : undefined, rf:da ? '' : '#ffb42e', zu:!da, bild:tierB(sp), ecke:da && c.rev.auto[sp] ? `<span class="lo2">${sym('auto')}</span>` : '', n:da ? L.n+(L.q ? `<u>+${L.q}</u>` : '') : sym('bau')}); }
function feldKopf(c){ const R = c.rev, k = rpan.k, l = [med('koen','koen',R.qf < 5 ? 'Königin: Sie hungert und legt keine Eier' : `Königin: ${Math.floor(R.qf)} Futter liegt bei ihr`,k === 'queen' || k === 'duft',{rc:'#ffc548', rf:R.qf < 5 ? '#ff5a3c' : '#dfb553', p:Math.min(1,R.qf/BAU.qf), not:R.qf < 5, bild:tierB('queen'), n:Math.floor(R.qf)})];
  if (k === 'lager'){ const n = Math.floor(Math.max(0,c.food-R.qf)), m = revStore(c); l.push(med('lager','lager" data-z="lager',`Futterlager: ${n} von ${m} Futter`,true,{rc:'#6db8f0', rf:'#dfb553', p:Math.min(1,n/Math.max(1,m)), bild:`<span class="zb">${sym('lager')}</span>`, n})); }
  if (k === 'brut'){ const n = R.brood.filter(b => !b.home).length, m = zTiles(c,BRUT).length*BAU.brut; l.push(med('brut','brut" data-z="brut',`Brutstätte: ${n} von ${m} Plätzen belegt`,true,{rc:'#f08ab0', rf:'#ffd3e3', p:Math.min(1,n/Math.max(1,m)), bild:`<span class="zb">${sym('brut')}</span>`, n})); }
  return l.join('')+R.deck.map(sp => medArt(c,sp)).join(''); }

// ---- Handlungen: immer nur die des Gewählten
function tunArt(c,sp){ const N = NATUR[sp], R = c.rev, L = legen(c,sp), da = isW(sp) || rvReady(c,sp), st = stOf(c,sp), k = broodCost(sp), ch = zChit(sp), u = R.ups[sp], n = aufCost(c,sp), D = `data-sp="${sp}"`;
  const auf = da && abChit() && !isW(sp) && st < 5 ? fk(`data-ra="auf" ${D} aria-disabled="${!!u || !aufGeht(c,sp) || c.mat.chit < n}"`,'star',u ? `Aufwertung läuft: ${Math.floor(u.da)} von ${u.n} Chitin` : `Aufwerten auf Stufe ${st+1}: ${n} Chitin`,'s-stern'+(u ? ' on' : ''),`<span class="st5">${[1,2,3,4,5].map(i => `<i class="${i <= st ? 'v' : ''}"></i>`).join('')}</span>`+pz('chit',u ? Math.floor(u.da)+'/'+u.n : n,!u && c.mat.chit < n)) : '';
  return reihe([da ? fk(`data-ra="one" ${D} aria-disabled="${!!L.nein}"`,isZ(sp) ? 'down' : 'egg',`${isZ(sp) ? 'Einziehen lassen' : 'Ei legen'}: ${k} Futter${ch ? ' und '+ch+' Chitin' : ''}`,'gro '+(isZ(sp) ? 's-rein' : 's-ei'),pz('food',k,c.food < k)+(ch ? pz('chit',ch,c.mat.chit < ch) : '')) : fk(`data-ra="draw" ${D}`,'bau',`Revier bauen: ${BAU.futter} Futter je Block`,'gro s-bau',pz('food',BAU.futter)),
    da ? fk(`data-ra="auto" ${D} aria-pressed="${!!R.auto[sp]}"`,'auto','Immer voll halten: '+(R.auto[sp] ? 'an' : 'aus'),'s-auto'+(R.auto[sp] ? ' on' : '')) : steine(rvTiles(c,sp).length,zPlan(c,sp),N.min), auf,
    da && isR(sp) ? fk(`data-ra="draw" ${D}`,'plus',`Vergrößern: ${BAU.futter} Futter je Block`,'',pz('food',BAU.futter)) : '',
    N.auf.length > 1 ? `<span class="schalt">${[...N.auf,'beide'].map(t => `<button data-id="${t}" data-ra="task" ${D} data-k="${t}" aria-pressed="${R.task[sp] === t}" aria-label="${t === 'beide' ? 'Beides' : TASKS[t].n+': '+TASKS[t].d}" title="${t === 'beide' ? 'Beides' : TASKS[t].n}">${sym(TSYM[t])}</button>`).join('')}</span>` : '']); }
function tunKoen(c){ const R = c.rev, w = pathLen(c); return reihe([mulden(R.brood.length,brutCap(c)), fk('data-ra="zone" data-k="brut"','brut',`Brutstätte bauen: ${BAU.futter} Futter je Block`,'gro',pz('food',BAU.futter)), abDuft() ? fk('data-ra="duft"','tropfen','Schwerpunkt setzen','s-tropf') : '',
  abZug() ? fk(`data-ra="move" aria-disabled="${R.inv.length > 0}"`,'zieh',`Umziehen. Weg zu ihr: ${w < 0 ? 'zu' : anzW(w,'Block','Blöcke')+', '+pathWord(w)}`,'s-zieh',`<span class="weg2" style="--w:${Math.max(.05,Math.min(.95,w/27)).toFixed(3)}"></span>`) : '']); }
function tunDuft(c){ const V = duVon(c); return reihe(Object.keys(DUFT).map(k => { const w = Math.round(duMehr(c,k)*100), n = `${DUFT[k].n}: ${V[k]} von 3 Tropfen, ${w ? (w > 0 ? '+' : '−')+Math.abs(w)+' %' : 'normal'}`; return `<button class="dt" data-id="${k}" data-ra="tropf" data-k="${k}" aria-label="${n}" title="${n}"><span class="fk${V[k] > DUFT0[k] ? ' on' : ''}">${sym(DUFT[k].s)}</span><span class="tr3">${[1,2,3].map(i => `<svg class="sy${i <= V[k] ? '' : ' leer'}" style="--i:${i}" viewBox="0 0 34 46" aria-hidden="true"><path d="M17 3C26 16 31 23 31 30A14 13 0 0 1 3 30C3 23 8 16 17 3z" fill="#ffc93c" stroke="#160a04" stroke-width="4"/><path d="M11 27q-1 7 4 9" stroke="#fff6cf" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`).join('')}</span></button>`; })); }
function tunZone(c,k){ const v = fk(`data-ra="zone" data-k="${k}"`,'plus',`Vergrößern: ${BAU.futter} Futter je Block`,'gro',pz('food',BAU.futter)); return reihe(k === 'lager' ? [v] : [mulden(c.rev.brood.filter(b => !b.home).length,zTiles(c,BRUT).length*BAU.brut),v]); }
const feldName = () => ({queen:'Königin', duft:'Schwerpunkt', lager:'Futterlager', brut:'Brutstätte'})[rpan.k] || SPECIES[rpan.sp].n;

let fbWer = '', fbT = 0, fbAb = -9, rcam = null;   // rcam: beim Schließen zurück an die alte Stelle, außer man hat selbst geschoben
function revPan(c){ const el = $('rpan'); if (view !== 'under' || rtool.k !== 'none' || G.over) rpan = null; if (!rpan && rcam){ if (Math.abs(ncam.y-rcam.n) < .01) ncam.y = rcam.v; rcam = null; }
  const an = !!rpan && !modal; $('app').classList.toggle('feld',an); el.hidden = !an; if (!an){ fbWer = ''; $('rlang').hidden = true; return; } if (rhalt) return;
  const k = rpan.k, wer = k+(rpan.sp || ''), neu = wer !== fbWer, auf = !fbWer; fbWer = wer; if (neu){ $('rlang').hidden = true; fbAb = performance.now()/1000; } $('rname').textContent = feldName();
  feldBreite(c); setze($('rpanB'),`<div class="ml" data-id="ml">${feldKopf(c)}</div><div class="ak" data-id="${wer}${k === 'rv' && !(isW(rpan.sp) || rvReady(c,rpan.sp)) ? '-bau' : ''}">${k === 'rv' ? tunArt(c,rpan.sp) : k === 'duft' ? tunDuft(c) : k === 'queen' ? tunKoen(c) : tunZone(c,k)}</div>`);
  if (neu){ plopp($('rpanB').querySelector('.ak')); if (auf) feldHinweis(); }
  if (neu){ const M = $('rpanB').querySelector('.ml'), w = M.querySelector('.wahl'); if (w){ const a = w.offsetLeft-40, b = w.offsetLeft+w.offsetWidth+44; if (a < M.scrollLeft) M.scrollLeft = a; else if (b > M.scrollLeft+M.clientWidth) M.scrollLeft = b-M.clientWidth; } feldBilder(performance.now(),true); }
  mehr(); }
let fbB = '';
function feldBreite(c){   // so breit wie die längste Zeile dieses Decks, damit beim Wechseln nichts springt
  const R = c.rev, k = [$('app').clientWidth,G.opts.mode,G.opts.level,R.deck.map(sp => sp+(isW(sp) || rvReady(c,sp) ? 1 : 0))].join(); if (k === fbB || !$('app').clientWidth) return; fbB = k;
  const m = document.createElement('div'); m.className = 'ak mess'; $('rpan').appendChild(m); let w = 0; for (const h of [tunKoen(c), ...R.deck.map(sp => tunArt(c,sp))]){ m.innerHTML = h; w = Math.max(w,m.offsetWidth); } m.remove(); $('rpan').style.setProperty('--akw',w+'px'); }
const mehr = () => { const M = $('rpanB').querySelector('.ml'); if (M) M.classList.toggle('mehr',M.scrollWidth-M.clientWidth-M.scrollLeft > 12); };   // rechts geht es noch weiter
$('rpanB').addEventListener('scroll', mehr, {passive:true, capture:true});
const FBILD = {};
function feldBilder(t,sofort){   // lebende Bilder: 15-mal je Sekunde und nur im offenen Feld
  if (!sofort && t-fbT < 66) return; const F = !$('rpan').hidden ? $('rpanB') : !$('bauwahl').hidden ? $('bauwahl') : !$('zpan').hidden ? $('zpan') : null, c = G && !G.demo && G.colonies[0]; if (!F || !c || !c.rev) return; fbT = t;
  const tt = t/1000, px = Math.round(66*Math.min(3,window.devicePixelRatio || 1));
  F.querySelectorAll('canvas[data-tier]').forEach((e,i) => { if (e.width !== px) e.width = e.height = px; const x = e.getContext('2d'), sp = e.dataset.tier; x.clearRect(0,0,px,px); x.imageSmoothingQuality = 'high';
    if (sp === 'queen'){ const b = KPH.c && KPH.id === c.qKey+qSt(c)+(c.qe || '') ? KPH.c : koenBild(c.qKey,qSt(c),620,c.qe), w = px*1.02, h = w*b.height/b.width; x.drawImage(b,(px-w)/2,(px-h)/2,w,h); return; }
    const st = stOf(c,sp), u = (tt-fbAb)/.7, [k,p] = rpan && rpan.sp === sp && u < 1 ? ['biss',u] : ['ruhe',tt/(2.5+(i*7%5)*.2)+i*.37];
    if (!twZeig(sp,st,k,p,px*.5,px*.5,-.6,px*1.12,x)){ const q = FBILD[sp+st] || (FBILD[sp+st] = Object.assign(new Image(),{src:antPic(sp,st)})); if (q.complete && q.width) x.drawImage(q,px*.08,px*.08,px*.84,px*.84); } }); }

function revBar(c){   // unten rechts: nur die Werkzeuge, die gerade gebraucht werden
  const el = $('buildG'), k0 = rtool.k, b = (k,s,n,cl = '') => `<button class="rk ${cl}" data-rt="${k}" aria-pressed="${k0 === k}" aria-label="${n}" title="${n}">${sym(s)}</button>`;
  setze(el,k0 === 'dig' || k0 === 'fill' ? (abLager() ? b('fill','fill','Zuschütten','klein') : '')+b('none','ok','Fertig','gn klein')+b('dig','dig','Graben') : k0 === 'bau' ? b('none','ok','Fertig','gn') : k0 === 'queen' ? b('none','weg','Abbrechen','rot2') : b('bau','bau','Bauen')+b('dig','dig','Graben'));
  const w = $('bauwahl'); w.hidden = !((k0 === 'bau' || k0 === 'queen') && view === 'under' && !modal); if (w.hidden) return;
  if (k0 === 'queen'){ setze(w,`<span class="umzug" role="img" data-n aria-label="Tippe eine freie Fläche von 2 × 2 Blöcken an.">${sym('krone')}<span class="bpip" style="--sp:2"><i class="v"></i><i class="v"></i><i class="v"></i><i class="v"></i></span></span>`); return; }
  if (!rtool.z || !bauWahl(c).some(z => z[0] === rtool.z)) rtool.z = bauWahl(c)[0][0];
  const z = rtool.z, N = NATUR[z]; if (setze(w,`<div class="rl">${bauWahl(c).map(([k,n]) => fk(`data-id="${k}" data-bz="${k}" aria-pressed="${z === k}"`,N0(k),n,z === k ? 'on' : '',pz('food',BAU.futter,c.food < BAU.futter))).join('')}</div>${N ? steine(rvTiles(c,z).length,zPlan(c,z),N.min) : ''}`)) feldBilder(performance.now(),true); }
const N0 = k => NATUR[k] ? tierB(k) : k;

// ---- Antworten auf den Finger
function feldFlug(b,k){   // das Bestellte fliegt vom Knopf zur Königin
  const c = G.colonies[0], q = c.chambers[0], L = nestLayout(), W = lage($('world')), s = lage(b), P = lage($('rpan')), m = $('rpanB').querySelector('.md'), e = document.createElement('div'); if (!e.animate || sanft()) return;
  let x = W.x+L.ox+(q.gx+1)*L.ts, y = W.y+L.oy+(q.gy+1.1)*L.ts; if (x < 20 || x > $('app').clientWidth-20 || y < W.y+20 || y > P.y-10){ const l = lage(m); x = l.x+l.w/2; y = l.y+l.h/2; }   // liegt sie nicht im Bild, fliegt es zu ihrem Medaillon
  const g = 46; e.className = 'flug'; e.innerHTML = sym(k); e.style.left = s.x+s.w/2-g/2+'px'; e.style.top = s.y+s.h/2-g/2+'px'; $('app').appendChild(e); const dx = x-s.x-s.w/2, dy = y-s.y-s.h/2, ho = Math.min(dy,0)*1.15-34;
  e.animate([{transform:'none'},{transform:`translate(${dx*.45}px,${ho}px) scale(1.25) rotate(160deg)`,offset:.55,easing:'ease-in'},{transform:`translate(${dx}px,${dy}px) scale(.45) rotate(360deg)`}],{duration:680,easing:'ease-out'}).onfinish = () => { e.remove(); const n = m.isConnected && m.querySelector('em'); if (n) n.animate([{transform:'translateX(-50%) scale(1.5)'},{transform:'translateX(-50%)'}],{duration:260,easing:'ease-out'}); };
  setTimeout(() => e.remove(),1200); }
let langU = 0, langP = null, langK = false, langN = 0;   // langes Drücken
const LANG = '#rpan .md,#rpan .fk,#rpan .dt,#rpan .schalt button,#rpan [data-n],#bauwahl .fk,#bauwahl [data-n],#zpan .md,#zpan .fk,#zpan [data-n],#bar button,#app.rev #top .stat,#goals li';
function langName(b){ const t = $('rtipp'), s = lage(b), A = $('app'); t.textContent = b.getAttribute('aria-label') || b.title || ''; if (!t.textContent) return; settings.halt = 9; saveSettings(); t.hidden = false; t.style.left = Math.max(8,Math.min(A.clientWidth-t.offsetWidth-8,s.x+s.w/2-t.offsetWidth/2))+'px'; t.style.top = (s.y-t.offsetHeight-14 < 50 ? s.y+s.h+10 : s.y-t.offsetHeight-14)+'px'; clearTimeout(langN); langN = setTimeout(() => { t.hidden = true; },2400); }
function langAuf(b){ if (navigator.vibrate) try { navigator.vibrate(12); } catch(e){}
  if (!b.matches('#rpan .md')) return langName(b); settings.halt = 9; saveSettings(); const sp = b.dataset.sp, z = b.dataset.z, c = G.colonies[0]; rhalt = false; if (sp) rpan = {k:'rv',sp}; else if (!z) rpan = {k:'queen'}; revHud();
  if (!(sp ? isR(sp) && zPlan(c,sp) > 0 : z)) return feldInfo(); const k = sp || z, voll = sp ? rvPop(c,sp)+rvBrood(c,sp) > 0 : z === 'brut' && c.rev.brood.some(b => !b.home), l = $('rlang'), m = $('rpanB').querySelector('.md.wahl');
  l.innerHTML = fk('data-ra="info"','info','Info')+fk(`data-ra="auflos" data-k="${k}" aria-disabled="${voll}"`,'weg','Auflösen','rot2'); l.hidden = false; const s = lage(m), P = lage($('rpan')); l.style.left = Math.max(4,s.x-P.x+s.w/2-l.offsetWidth/2)+'px'; }
function langEnde(){ clearTimeout(langU); langP = null; }
$('app').addEventListener('pointerdown', e => { langK = false; langEnde(); $('rtipp').hidden = true; if (!$('rlang').hidden && !e.target.closest('#rlang')) $('rlang').hidden = true; const b = e.target.closest && e.target.closest(LANG); if (!b || e.button > 0 || !revOn()) return; langP = {x:e.clientX,y:e.clientY}; langU = setTimeout(() => { langP = null; langK = true; if (b.isConnected) langAuf(b); },430); }, true);
addEventListener('pointermove', e => { if (langP && Math.hypot(e.clientX-langP.x,e.clientY-langP.y) > 9) langEnde(); }, {passive:true}); for (const t of ['pointerup','pointercancel','scroll']) addEventListener(t, langEnde, true);
$('app').addEventListener('click', e => { if (langK){ langK = false; e.stopPropagation(); e.preventDefault(); } }, true);
$('app').addEventListener('contextmenu', e => { const b = e.target.closest(LANG); if (!b || !revOn()) return; e.preventDefault(); if (e.pointerType !== 'touch' && !langK) langAuf(b); });
function feldInfo(){ rsheet = rpan; revSheet(); openModal('rsheet'); revHud(); }

function panFrei(i){   // das Angetippte bleibt über dem Feld sichtbar
  const el = $('rpan'); if (el.hidden || i < 0) return; const L = nestLayout(), m = tileC(L,i).y, d = Math.min(m+L.ts*.9-(VH-el.offsetHeight-44), m-L.ts*.9); if (d > 0){ const v = ncam.y; ncam.y += d/L.ts; nestLayout(); rcam = {v, n:ncam.y}; } }
{ const el = $('rpan'); el.addEventListener('pointerdown', () => { rhalt = rdown = true; });
  el.addEventListener('click', e => { if (!rdown && e.detail) e.stopPropagation(); }, true);   // der Tipp, der das Feld öffnet, darf darin nichts auslösen
  for (const t of ['pointerup','pointercancel']) addEventListener(t, () => { if (rhalt) setTimeout(() => { rhalt = false; }, 60); }); }   // nicht neu zeichnen, solange ein Finger drückt
$('rpanX').addEventListener('click', () => { rpan = null; revHud(); });
$('rpan').addEventListener('click', e => { const b = e.target.closest('[data-ra]'); if (!b || !rpan) return; const c = G.colonies[0], R = c.rev, sp = b.dataset.sp, a = b.dataset.ra, k = b.dataset.k;
  if (b.getAttribute('aria-disabled') === 'true'){ const n = sp && aufCost(c,sp); wackel(b); toast(a === 'one' ? legen(c,sp).nein : a === 'auf' ? (R.ups[sp] ? 'Die Aufwertung läuft. Arbeiterinnen bringen das Chitin.' : !aufGeht(c,sp) ? 'Dafür braucht die Karte eine höhere Stufe.' : 'Es fehlt Chitin: '+Math.floor(c.mat.chit)+' von '+n+'.') : a === 'move' ? 'Umziehen geht erst, wenn keine Feinde im Nest sind.' : k === 'brut' ? 'Auflösen geht nur ohne Brut.' : 'Auflösen geht nur, wenn keine Tiere mehr darin leben.'); return; }
  rhalt = false;
  if (a === 'one'){ R.q.push(sp); feldFlug(b,isZ(sp) ? 'volk' : 'ei'); if (c.mat.chit < zChit(sp)) toast(`Zieht ein, sobald ${zChit(sp)} Chitin da sind. Besiege Insekten.`); } else if (a === 'auto'){ R.auto[sp] = !R.auto[sp]; if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); } else if (a === 'task') setTask(c,sp,k);
  else if (a === 'open') rpan = {k:'rv',sp}; else if (a === 'duft') rpan = {k:'duft'}; else if (a === 'koen') rpan = {k:'queen'}; else if (a === 'tropf'){ duTipp(c,k); sfx('click',.2); } else if (a === 'info') return feldInfo();
  else if (a === 'draw' || a === 'zone'){ rpan = null; rtool = {k:'bau', z:sp || k}; if (freiAt(c) < 0) toast('Grabe zuerst mit der Schaufel freie Fläche.'); } else if (a === 'move'){ rpan = null; rtool = {k:'queen'}; }
  else if (a === 'auf') aufwerten(c,sp); else if (a === 'auflos'){ const id = zoneId(c,k), N = c.nest; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id){ N.rv[i] = N.fit[i] = 0; delete N.pr[i]; } R.mv++; if (!NATUR[k]) R.qf = k === 'lager' ? c.food : R.qf; rpan = null; }
  revHud(); });
function feldHinweis(){   // die ersten Male steht über dem Feld, dass Halten erklärt
  if ((settings.halt || 0) >= 3 || !$('rtut').hidden) return; settings.halt = (settings.halt || 0)+1; saveSettings();
  const t = $('rtipp'), P = lage($('rpan')); t.textContent = 'Halte ein Symbol gedrückt: Dann steht da, was es macht.'; t.hidden = false; t.style.left = Math.max(8,P.x+(P.w-t.offsetWidth)/2)+'px'; t.style.top = Math.max(50,P.y-t.offsetHeight-40)+'px'; clearTimeout(langN); langN = setTimeout(() => { t.hidden = true; },4200); }

// ---- Weitere Symbole: Uhr und die Ziele der Geschichte
{ const K = 'stroke="#2a1408" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"', G_ = (d,f) => `<path d="${d}" fill="${f}" ${K}/>`, W_ = (d,w = 4,f = '#fff',o = .85) => `<path d="${d}" fill="none" stroke="${f}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  Object.assign(SYM,{
    uhr:G_('M40 6h16v12h-16z','url(#sy-gW)')+G_('M74 20l8 8-7 7-8-8z','url(#sy-gW)')+`<circle cx="48" cy="55" r="34" fill="url(#sy-gW)" ${K}/><circle cx="48" cy="55" r="24" fill="url(#sy-gC)" ${K}/>`+W_('M48 55V40M48 55l10 7',6,'#2a1408',1)+W_('M20 44c4-9 10-14 18-17'),
    ei:G_('M48 8C68 8 82 34 82 56a34 32 0 0 1-68 0C14 34 28 8 48 8z','url(#sy-gC)')+W_('M29 38c3-9 8-14 14-17',6),
    rueck:G_('M44 10v18c26 0 42 14 42 34 0 14-8 22-18 26 6-20-4-32-24-32v18L8 42z','url(#sy-gG)')+W_('M22 41L37 25M50 36c12 1 20 6 25 14',5),
    welle:G_('M5 88C5 50 26 18 58 18c18 0 30 11 32 25-9-8-23-7-26 3-4 13 12 17 27 13v29z','url(#sy-gB)')+W_('M18 70c4-20 16-36 34-41',5)+W_('M46 74c10 6 24 6 36 0',5),
    schnee:[9,4].map(w => `<g transform="translate(48 48)" fill="none" stroke="${w > 5 ? '#2a1408' : '#e6f6ff'}" stroke-width="${w+(w > 5 ? 3 : 1)}" stroke-linecap="round" stroke-linejoin="round">${[0,60,120].map(a => `<path transform="rotate(${a})" d="M0-40V40M-11-33L0-23 11-33M-11 33L0 23 11 33"/>`).join('')}</g>`).join(''),
    blatt:G_('M12 84C2 44 30 10 86 10 92 62 58 96 22 78','#e8932a')+W_('M12 84C30 58 50 40 72 24M40 52l-4-22M50 42l24 4M30 66l26 6',5,'#7a3208',.9)+W_('M24 46c8-14 20-22 34-26',4,'#ffe0a0',.8),
    netz:[8,3.6].map((w,i) => `<g fill="none" stroke="${i ? '#fff' : '#2a1408'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="M48 6V90M8 24L88 72M88 24L8 72"/><path d="M48 20Q60 32 74 34 68 48 74 62 58 66 48 78 38 66 22 62 28 48 22 34 38 32 48 20z"/><path d="M48 34Q54 40 61 41 58 48 61 55 53 57 48 63 43 57 35 55 38 48 35 41 43 40 48 34z"/></g>`).join(''),
    honig:G_('M48 6C64 32 80 46 80 63a32 29 0 0 1-64 0C16 46 32 32 48 6z','url(#sy-gG)')+W_('M27 60c0 11 7 18 16 21',6)+`<path d="M58 40c6 8 10 14 11 20" fill="none" stroke="#b96a08" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`,
    trichter:`<ellipse cx="48" cy="58" rx="42" ry="30" fill="url(#sy-gS)" ${K}/><ellipse cx="48" cy="60" rx="30" ry="20" fill="#c08a4a" ${K} stroke-width="3"/><ellipse cx="48" cy="62" rx="18" ry="11" fill="#5e3416" ${K} stroke-width="3"/>`+G_('M42 64C28 56 24 38 34 26c-1 14 6 20 14 26M54 64c14-8 18-26 8-38 1 14-6 20-14 26','url(#sy-gR)'),
    sieg:G_('M20 90V10','none')+G_('M22 12c18-10 32 10 58 0-6 14-6 24 0 38-26 10-40-10-58 0z','url(#sy-gR)')+W_('M30 20c10-4 18 0 26 3',4)
  }); }
// Ziele als Symbole. Der Text steht dahinter, wenn man die Ziele antippt
const ZSYM = {gather:'food', stock:'lager', lager:'lager', brut:'brut', pop:'volk', level:'star', chambers:'bau', rv:'bau', deep:'zieh', spider:'feind', conquer:'sieg', survive:'uhr', bugs:'feind', kills:'feind', boss:'feind', waves:'wache', honig:'honig', lion:'trichter', laub:'blatt', flut:'welle', frost:'schnee', netze:'netz', duel:'krone', research:'star'};
