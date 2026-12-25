// ---------- Lobby: das Nest ist das Menü. Die Räume sind ein fertiges Bild (assets/gfx/lobby.webp), Himmel, Hügel und Königin richten sich nach der Wahl ----------
let lobK = '';
// v: Viertel des Bildes, das zum Raum gehört. b: Mitte und Größe der Erde. p: ihr Umriss
const LRAUM = (() => { const A = 'M84 234C70 188 106 158 168 151C232 143 302 141 350 158C394 174 408 206 398 244C386 282 340 294 270 296C200 300 102 292 84 234Z', B = 'M110 422C94 376 130 346 190 339C256 331 332 333 374 352C410 370 418 410 400 442C380 472 322 484 250 484C180 484 126 474 110 422Z';
  return {ka:{n:'Karten', v:[0,118,600,200], b:[240,222,150,68], p:A, f:'#a8e07a'}, sc:{n:'Schatzkammer', v:[600,118,600,200], b:[960,222,150,68], p:A, m:1, f:'#d08aff'}, du:{n:'Duell', v:[0,318,600,282], b:[254,412,148,70], p:B, f:'#ff9a4a'}, au:{n:'Aufgaben', v:[600,318,600,282], b:[946,412,148,70], p:B, m:1, f:'#ffe07a'}}; })();
// Aufbruch: Ist ein Level geschafft, bricht der Raum einmal sichtbar auf. Danach steht er in cards.auf
const LAUF = {}, LDAU = 2600, sanft = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches, lobDa = () => !$('menu').hidden && page() === 'home' && $('menu').offsetWidth > 0;
const lobNeu = r => LAUF[r] ? ` neu" style="animation-delay:${Math.round(LAUF[r]+LDAU*.5-performance.now())}ms` : '';
let lobReif = false;   // erst wenn die Bilder da sind
function lobPruef(){ if (!lobReif || !lobDa()) return false; const L = Object.keys(LRAUM).filter(r => !cards.auf.includes(r) && aufAb(r,cards.won)); if (!L.length) return false;
  const alt = lobZu(); cards.auf.push(...L); saveCards(); if (sanft() || !IMG.lobby || !IMG.lobby_zu) return true;
  const A = mkCv(1200,600)[0], B = mkCv(1200,600)[0], nah = Math.min(...alt.map(r => AUFAB[r])), q = cards.queen; for (const [c,z] of [[A,alt],[B,lobZu()]]){ const [t] = mkCv(1600,800); lobMal(t,q,z,nah); c.getContext('2d').drawImage(t,0,0,1200,600); }
  const [cv,x] = mkCv(1200,600); cv.className = 'lobA'; cv.width = 1200; $('lobC').after(cv); const t0 = performance.now(); L.forEach((r,i) => { LAUF[r] = t0+300+i*520; }); let laut = 0;
  const S = L.map(r => { const e = document.createElement('div'); e.innerHTML = erdSchild(r,LRAUM[r].n,true,'r-'+r+' faellt'); const s = e.firstChild; s.style.animationDelay = (LAUF[r]-t0)+'ms'; $('lobR').before(s); return s; });
  const bild = now => { const da = lobDa(); let fertig = true; x.clearRect(0,0,1200,600); if (da) for (const r of L){ const t = Math.max(0,Math.min(1,(now-LAUF[r])/LDAU)), i = L.indexOf(r); if (t < 1) fertig = false; if (t < 1) erdBruch(x,A,B,LRAUM[r],t); if (t > .02 && laut < i*2+1){ laut = i*2+1; sfx('thud',.35); } if (t > .36 && laut < i*2+2){ laut = i*2+2; sfx('thud',.8); } }
    if (fertig){ cv.remove(); S.forEach(s => s.remove()); L.forEach(r => { delete LAUF[r]; }); if (da){ sfx('good',.4); } return; } requestAnimationFrame(bild); };
  bild(t0); requestAnimationFrame(bild); return true; }
const lobZu = () => Object.keys(LRAUM).filter(r => !cards.auf.includes(r));
function lobBild(q){
  const zu = lobZu(), nah = zu.length ? Math.min(...zu.map(r => AUFAB[r])) : 0, key = q+(IMG.lobby ? 1 : 0)+(IMG.lobby_zu ? 1 : 0)+zu; if (key === lobK) return; lobK = key; lobMal($('lobC'),q,zu,nah);
  const S = document.querySelector('.lob').style; S.setProperty('--h0',(H7() ? H7().HIMMEL[hugArt(q)] : ['#7fc4ee'])[0]);
}
function lobMal(c,q,zu,nah){   // 1200 x 600 Einheiten auf 1600 x 800 Bildpunkten
  const x = c.getContext('2d'), H = H7(), b = hugArt(q), hi = H ? H.HIMMEL[b] : ['#7fc4ee','#e2f3e2'], k = 4/3;
  x.setTransform(k,0,0,k,0,0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const g = x.createLinearGradient(0,0,0,120); g.addColorStop(0,hi[0]); g.addColorStop(1,hi[1]); x.fillStyle = g; x.fillRect(0,0,1200,600);
  // Sonne, Hügelketten mit Pflanzen aus dem Gebiet der Königin
  const W = WELT[b] || WELT.meadow, nacht = b === 'stern' || b === 'cave' || b === 'volcano', R = mulberry32(8); { const s = x.createRadialGradient(868,62,0,868,62,62); s.addColorStop(0,nacht ? 'rgba(220,210,255,.5)' : 'rgba(255,244,190,.95)'); s.addColorStop(1,'rgba(255,240,180,0)'); x.fillStyle = s; x.fillRect(670,0,400,140); x.fillStyle = nacht ? '#e8e0ff' : '#fff3b8'; x.beginPath(); x.arc(868,62,22,0,7); x.fill(); }
  for (const [y0,h,f,t] of [[96,30,.008,.62],[108,20,.012,.42],[120,13,.018,.2]]){ const top = a => y0-Math.sin(a*f+h)*h*.6-Math.sin(a*f*2.3)*h*.3, c = mixC(W.g[0],hi[1],t); x.fillStyle = c; x.beginPath(); x.moveTo(0,150); for (let a=0;a<=1200;a+=8) x.lineTo(a,top(a)); x.lineTo(1200,150); x.fill(); if (t < .6){ for (let a=10;a<1200;a+=22+R()*46){ const e = W.gr[R()*W.gr.length|0], w = e[3]*(t > .3 ? .24 : .34); lobPfl(x,b,a,top(a)+3,w,R()*9|0); } x.globalAlpha = .42; x.fill(); x.globalAlpha = 1; } }
  x.fillStyle = W.g[0]; x.fillRect(0,124,1200,16);
  for (const [a,w,i] of [[88,206,0],[166,60,1],[232,80,2],[392,96,3],[440,50,4],[812,56,1],[872,38,5],[1052,146,0],[1134,88,2],[984,58,3]]) lobPfl(x,b,a,130,w,i);
  if (IMG.lobby){ const I = zu.length && IMG.lobby_zu ? IMG.lobby_zu : IMG.lobby; x.drawImage(I,0,0,1200,600); if (I !== IMG.lobby) for (const r in LRAUM) if (!zu.includes(r)){ x.save(); x.beginPath(); x.rect(...LRAUM[r].v); x.clip(); x.drawImage(IMG.lobby,0,0,1200,600); x.restore(); } } else { x.fillStyle = '#4e2820'; x.fillRect(0,130,1200,470); }
  if (H){ const s = .92, [t,y] = mkCv(Math.ceil(NW*NB*s*k),Math.ceil(NB*3*s*k)), w = NW*NB*s, h = NB*3*s; y.scale(s*k,s*k); y.translate(0,NB*2.4); y.lineCap = y.lineJoin = 'round'; try { H.seite[b](y,{i:0},14); } catch(e){ DBG.errors.push({t:0, msg:'Lobbyhügel: '+e.message}); } x.drawImage(t,600-((NW>>1)+.5)*NB*s,130-NB*2.4*s,w,h); }
  for (const r of zu) erdFleck(x,LRAUM[r],AUFAB[r] === nah);
}
const LBAUM = {meadow:'#5f9f34',forest:'#4a8a34',jungle:'#2c8a3a',swamp:'#6a7f34',garten:'#5a9a3a',seide:'#6ab83a',erde:'#8a9a3e',gift:'#6a7a1e',sonne:'#c8a82e',silber:'#a8c0b0',frost:'#a8ccd8'};
function lobPfl(x,b,a,y,w,i){ const W = WELT[b] || WELT.meadow, e = i ? W.gr[i%W.gr.length] : null, n = e ? e[1] : LBAUM[b] ? 'fbaum' : W.gr[0][1], q = e ? kw(n,...e[2]) : LBAUM[b] ? kw('fbaum',LBAUM[b],b === 'frost' || b === 'silber' ? '' : '#d23a2c') : kw(n,...W.gr[0][2]), h = w*q.height/q.width, f = n === 'fbaum' ? 1 : FUSS[n] || .85; x.drawImage(q,a-w/2,y-h*f,w,h); }
function lobSitz(){   // füllt jeden Bildschirm: breite schneiden Himmel und Boden an, hohe bekommen mehr davon
  const e = document.querySelector('.lob'); if (!e || e.hidden) return; const W = e.clientWidth, H = e.clientHeight; if (!W || !H) return;
  const s = Math.min(Math.max(W/1200,H/600), W/1090, H/500), hoch = 600*s, B = $('lobB'), top = hoch < H ? (H-hoch)*.42 : (H-hoch)*.4;
  B.style.transform = `translate(${(W-1200*s)/2}px,${top}px) scale(${s})`; B.style.setProperty('--k', Math.max(1,.72/s).toFixed(3)); e.style.setProperty('--lt', Math.max(0,top)+'px'); e.style.setProperty('--lb', Math.max(0,H-hoch-top)+'px');
}
const lobKarte = (k,i,n) => { const w = wandBild(k); return `<i class="lk" style="--rc:${RAR[NATUR[k].r].c};--n:${i-(n-1)/2};${w ? `background-image:url(${w})` : ''}">${tierL(k)}</i>`; };
function renderLobby(){
  lobPruef(); const zuR = lobZu(), off = r => !zuR.includes(r); const Q = cards.queen, n = Math.min(cards.won,STORY.length-1), da = cards.won > 0, D = cards.deck.slice(0,3), neu = cards.lar.length;
  $('homeSub').textContent = da ? `Volkslevel ${cards.vl}, Rang ${cards.rang}` : 'Führe dein Volk vom ersten Krümel zur Herrschaft.';
  $('lobQ').disabled = !da; $('lobQ').classList.toggle('erst',!da); $('lobQ').querySelector('b').textContent = da ? (settings.duelName || '').trim().slice(0,14) || QUEENS[Q].n : 'Ameisenreich'; setze($('lobQ').querySelector('i'),da ? koenL(Q) : '');
  $('lobQ').style.setProperty('--exp',Math.round(expTeil()*100)+'%');
  $('lobN').innerHTML = da ? NKI+tsd(NEK.n) : ''; zahlPop($('lobN'),NEK.n); $('lobN').hidden = !da; if (!$('lobM').innerHTML) $('lobM').innerHTML = sym('menu');
  $('playInfo').textContent = cards.won >= STORY.length ? 'Alle Level geschafft' : `Level ${n+1}: ${STORY[n].n}`;
  const T = (t,z) => `<b class="ls">${t}${z ? `<u>${z}</u>` : ''}</b>`, raum = (r,go,t,z,h) => `<button class="lr ${r}${lobNeu(r)}" data-id="r-${r}" data-go="${go}" aria-label="${t}">${h}${T(t,z)}</button>`;
  setze($('homeNav'),(off('ka') ? raum('ka','cards','Karten',neu || '','<span class="lks">'+D.map((k,i) => lobKarte(k,i,D.length)).join('')+'</span>') : '')+(off('sc') ? raum('sc','shop','Schatzkammer','','') : '')
    +(off('du') ? raum('du','duel','Duell','','') : '')+zuR.map(r => erdSchild(r,LRAUM[r].n,AUFAB[r] === Math.min(...zuR.map(q => AUFAB[q])),'r-'+r)).join('')
    +`<i class="lq" data-id="lq">${koenL(Q)}</i>`);
  lobBild(Q); lobSitz();
}
function lobAufgaben(){ const f = misAll() && !NEK.got, h = $('homeQ'); h.hidden = !cards.auf.includes('au'); h.style.animationDelay = LAUF.au ? Math.round(LAUF.au+LDAU*.5-performance.now())+'ms' : ''; h.className = 'lr au'+(LAUF.au ? ' neu' : '')+(f ? ' rdy' : ''); h.innerHTML = `<b class="ls">Aufgaben${NEK.got ? '' : `<u>${f ? '!' : misN()+'/'+NEK.mis.length}</u>`}</b>`; h.setAttribute('aria-label', f ? 'Aufgaben, Belohnung abholen' : 'Aufgaben'); }
addEventListener('resize', () => setTimeout(lobSitz,60)); if (typeof ResizeObserver === 'function') new ResizeObserver(() => { lobSitz(); if (lobPruef()) renderLobby(), lobAufgaben(); }).observe($('menu'));
ASSETS_READY.then(() => { lobReif = true; if (!$('menu').hidden){ if (page() === 'home') renderLobby(), lobAufgaben(); else lobBild(cards.queen); } });
