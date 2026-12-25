// ---------- Lobby: das Nest ist das Menü. Die Räume sind ein fertiges Bild (assets/gfx/lobby.webp), Himmel, Hügel und Königin richten sich nach der Wahl ----------
let lobK = '';
function lobBild(q){   // 1200 x 600 Einheiten auf 1600 x 800 Bildpunkten
  const key = q+(IMG.lobby ? 1 : 0); if (key === lobK) return; lobK = key; const c = $('lobC'), x = c.getContext('2d'), H = H7(), b = hugArt(q), hi = H ? H.HIMMEL[b] : ['#7fc4ee','#e2f3e2'], k = 4/3;
  x.setTransform(k,0,0,k,0,0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const g = x.createLinearGradient(0,0,0,120); g.addColorStop(0,hi[0]); g.addColorStop(1,hi[1]); x.fillStyle = g; x.fillRect(0,0,1200,600);
  for (const [y,h,f,al] of [[104,34,.007,.3],[112,24,.011,.5]]){ x.globalAlpha = al; x.fillStyle = mixC(hi[0],'#1a0820',.35); x.beginPath(); x.moveTo(0,130); for (let i=0;i<=1200;i+=12) x.lineTo(i,y-h*.5-Math.sin(i*f+h)*h*.5-Math.sin(i*f*2.7)*h*.22); x.lineTo(1200,130); x.fill(); } x.globalAlpha = 1;
  if (IMG.lobby) x.drawImage(IMG.lobby,0,0,1200,600); else { x.fillStyle = '#4e2820'; x.fillRect(0,112,1200,488); }
  if (H){ const s = .92, [t,y] = mkCv(Math.ceil(NW*NB*s*k),Math.ceil(NB*3*s*k)), w = NW*NB*s, h = NB*3*s; y.scale(s*k,s*k); y.translate(0,NB*2.4); y.lineCap = y.lineJoin = 'round'; try { H.seite[b](y,{i:0},14); } catch(e){ DBG.errors.push({t:0, msg:'Lobbyhügel: '+e.message}); } x.drawImage(t,600-((NW>>1)+.5)*NB*s,112-NB*2.4*s,w,h); }
  const S = document.querySelector('.lob').style; S.setProperty('--h0',hi[0]);
}
function lobSitz(){   // füllt jeden Bildschirm: breite schneiden Himmel und Boden an, hohe bekommen mehr davon
  const e = document.querySelector('.lob'); if (!e || e.hidden) return; const W = e.clientWidth, H = e.clientHeight; if (!W || !H) return;
  const s = Math.min(Math.max(W/1200,H/600), W/1090, H/500), hoch = 600*s, B = $('lobB'), top = hoch < H ? (H-hoch)*.42 : (H-hoch)*.4;
  B.style.transform = `translate(${(W-1200*s)/2}px,${top}px) scale(${s})`; B.style.setProperty('--k', Math.max(1,.72/s).toFixed(3)); e.style.setProperty('--lt', Math.max(0,top)+'px'); e.style.setProperty('--lb', Math.max(0,H-hoch-top)+'px');
}
const lobKarte = (k,i,n) => { const w = wandBild(k); return `<i class="lk" style="--rc:${RAR[NATUR[k].r].c};--n:${i-(n-1)/2};${w ? `background-image:url(${w})` : ''}"><img src="${antPic(k)}" alt=""></i>`; };
function renderLobby(){
  const Q = cards.queen, n = Math.min(cards.won,STORY.length-1), da = cards.won > 0, du = duelFree(), D = cards.deck.slice(0,3), F = cards.deck.filter(k => !isZ(k)), neu = cards.lar.length;
  $('homeSub').textContent = da ? `Rang ${cards.rang}, ${KAP[kapOf(n)].n}` : 'Führe dein Volk vom ersten Krümel zur Herrschaft.';
  $('lobQ').disabled = !da; $('lobQ').classList.toggle('erst',!da); $('lobQ').querySelector('b').textContent = da ? (settings.duelName || '').trim().slice(0,14) || QUEENS[Q].n : 'Ameisenreich'; $('lobQ').querySelector('i').innerHTML = da ? `<img src="${queenPic(Q)}" alt="">` : '';
  $('lobN').innerHTML = da ? NKI+tsd(NEK.n) : ''; $('lobN').hidden = !da; if (!$('lobM').innerHTML) $('lobM').innerHTML = sym('menu');
  $('playInfo').textContent = cards.won >= STORY.length ? 'Alle Level geschafft' : `Level ${n+1}: ${STORY[n].n}`;
  const T = (t,z) => `<b class="ls">${t}${z ? `<u>${z}</u>` : ''}</b>`, raum = (r,go,t,z,h) => `<button class="lr ${r}" data-go="${go}" aria-label="${t}">${h}${T(t,z)}</button>`;
  $('homeNav').innerHTML = (da ? raum('ka','cards','Karten',neu || '','<span class="lks">'+D.map((k,i) => lobKarte(k,i,D.length)).join('')+'</span>')+raum('sc','shop','Schatzkammer','','<span class="lw">'+edelWabe(PACK[2])+'</span>') : '<i class="lz ka"></i><i class="lz sc"></i><i class="lz au"></i>')
    +(du ? raum('du','duel','Duell','',[0,1].map(i => F[i % F.length] ? `<img class="lt t${i}" src="${antPic(F[i % F.length])}" alt="">` : '').join('')) : '<i class="lz du"></i>')
    +`<i class="lq"><img src="${queenPic(Q)}" alt=""></i>`;
  lobBild(Q); lobSitz();
}
function lobAufgaben(){ const f = misAll() && !NEK.got, h = $('homeQ'); h.hidden = !cards.won; h.className = 'lr au'+(f ? ' rdy' : ''); h.innerHTML = `<b class="ls">Aufgaben${NEK.got ? '' : `<u>${f ? '!' : misN()+'/'+NEK.mis.length}</u>`}</b>`; h.setAttribute('aria-label', f ? 'Aufgaben, Belohnung abholen' : 'Aufgaben'); }
addEventListener('resize', () => setTimeout(lobSitz,60)); if (typeof ResizeObserver === 'function') new ResizeObserver(lobSitz).observe($('menu'));
ASSETS_READY.then(() => { if (!$('menu').hidden) lobBild(cards.queen); });
