// ---------- Zuchtkammer: Zucht, Mutation, Kreuzung im Bereich Karten. Ablauf: Eltern wählen → Versuch → dreimal eine von drei Larven großziehen → Name → Karte ----------
const ZKA = {zucht:{n:'Zucht', c:'#9adf6a', t:'Wähle eine Karte. Drei Generationen später hast du deine eigene Linie davon.'}, mut:{n:'Mutation', c:'#c88aff', t:'Wähle eine Karte und reize ihr Erbgut. Welche der 16 Mutationen kommt, weiß niemand.'}, kreuz:{n:'Kreuzung', c:'#ff9ad0', t:'Wähle zwei verwandte Karten. Die erste gibt das Wie der neuen Kraft, die zweite das Was.'}, erbe:{n:'Erbstücke', c:'#ffc53d', t:''}};
let zuS = {art:'zucht', a:null, b:null, msg:'', wackel:0};
const zuAuf = k => k === 'erbe' ? cards.auf.includes('kreuz') && qePlatz() > 0 : cards.auf.includes(k), erbBild = (r,g = 22) => { const c = [['#d9f7a8','#7cc23a','#3f7a1c'],['#c8ecff','#4aa0ea','#1f5596'],['#ecd2ff','#a45ae6','#5a2496'],['#fff2b0','#ffc02a','#a8660c']][r]; return `<svg class="erb" width="${g}" height="${g}" viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(28 24 24)"><rect x="13" y="3" width="22" height="42" rx="11" fill="${c[1]}" stroke="#1c0c08" stroke-width="3.4"/><path d="M13 24h22v10a11 11 0 0 1-22 0z" fill="${c[2]}" opacity=".55"/><path d="M19 11c9 4 1 8 10 13M29 11c-9 4-1 8-10 13M19 26c9 4 1 7 10 12M29 26c-9 4-1 7-10 12" fill="none" stroke="${c[0]}" stroke-width="2.8" stroke-linecap="round"/><path d="M17.500 12v9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g></svg>`; };
const zuPreisT = p => p.map((n,i) => n ? `<span class="zp${(cards.erb[i] || 0) < n ? ' fehlt' : ''}">${erbBild(i,20)}${n}</span>` : '').join('');
const zuPic = {}, zuBildUrl = (g,st) => { const k = zuId(g)+st; return zuPic[k] || (zuPic[k] = (() => { const c = document.createElement('canvas'); c.width = c.height = 260; const x = c.getContext('2d'); x.translate(130,130); x.rotate(-Math.PI/2); try { x.drawImage(zuBild(g,st),-130,-130,260,260); } catch(e){ DBG.errors.push({t:0, msg:'Zuchtbild: '+e.message}); } return c.toDataURL(); })()); };
const zuStufe = g => [2,2,4,5][g.v.length] || 5;
// offene Kammer im Kartenbereich statt Erde
function zuKammer(x,k,f){ const g = x.createRadialGradient(180,54,8,180,60,170); g.addColorStop(0,mixC(f,'#fff6d8',.55)); g.addColorStop(.35,mixC(f,'#6a3a20',.45)); g.addColorStop(1,'#2c140c'); const R = mulberry32(k.length*7+3); x.beginPath(); for (let i=0;i<40;i++){ const a = i*Math.PI/20, d = .95+R()*.06; x.lineTo(180+Math.cos(a)*156*d,60+Math.sin(a)*53*d); } x.closePath(); x.fillStyle = g; x.fill(); x.lineWidth = 5; x.strokeStyle = '#2a1006'; x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(236,190,130,.7)'; x.stroke();
  x.save(); x.clip(); const b = x.createLinearGradient(0,82,0,116); b.addColorStop(0,'#9a6238'); b.addColorStop(1,'#4a2614'); x.fillStyle = b; x.beginPath(); x.moveTo(0,120); x.lineTo(0,96); x.quadraticCurveTo(180,82,360,96); x.lineTo(360,120); x.fill(); for (let i=0;i<26;i++) oval(x,30+R()*300,96+R()*16,2+R()*3,1.5+R()*1.5,0,i&1 ? 'rgba(40,18,8,.4)' : 'rgba(240,196,140,.35)');
  const T = k === 'zucht' ? [{a:'rufa',b:null,w:0,v:[0],f:3,m:-1,r:0,n:'x'}] : k === 'mut' ? [{a:'campo',b:null,w:0,v:[0],f:-1,m:10,r:0,n:'x'}] : [{a:'w0',b:'b0',w:0,v:[0],f:-1,m:-1,r:3,n:'x'}];
  if (LIB && LIB.CH) for (const t of T) try { x.save(); x.fillStyle = 'rgba(20,6,2,.4)'; x.beginPath(); x.ellipse(74,98,34,7,0,0,7); x.fill(); x.translate(74,58); x.rotate(-.5); x.drawImage(zuBild(t,3),-44,-44,88,88); x.restore(); } catch(e){} x.restore(); }
function zuTuer(k,n){ return `<button class="zoff" data-zk="${k}" aria-label="${n} öffnen"><b>${n}</b>${cards.zl && cards.zl.art === k ? `<small>${cards.zl.wahl ? 'Larven warten' : 'Generation '+cards.zl.g.v.length+' von 3'}</small>` : ''}</button>`; }
function zuBereit(){ let neu = false; if (page() === 'cards' && !cardSel) for (const [k,n] of ZUCHT) if (!cards.auf.includes(k) && aufAb(k,cards.won)){ cards.auf.push(k); neu = true; ZNEU[k] = performance.now(); sfx('thud',.8); toast(n+' ist freigeschaltet!','good'); } if (neu) saveCards(); }
const ZNEU = {};
const zuWaehlbar = () => Object.keys(cards.c).filter(k => NATUR[k] && (zuS.art === 'kreuz' ? !isK(k) && (!zuS.a || k === zuS.a || zuVerwandt(ur(zuS.a),ur(k))) : zuS.art === 'mut' ? true : !isG(k) || !SPECIES[k].ur || SPECIES[k].zu.m >= 0));
function renderZucht(){
  if (page() !== 'zucht') return; const S = zuS, L = cards.zl, W = $('zuInhalt'); if (L && S.art !== 'erbe') S.art = L.art; if (!zuAuf(S.art)) S.art = 'zucht';
  document.querySelectorAll('#zuTabs button').forEach(b => { const k = b.dataset.zt, zu = !zuAuf(k); b.setAttribute('aria-pressed',String(k === S.art)); b.disabled = zu || !!L && L.art !== k && k !== 'erbe'; b.title = zu ? erdText(k) : ''; b.lastElementChild.className = 'tu t-tab_'+(k === S.art ? 'an' : 'aus'); });
  $('zuErb').innerHTML = cards.erb.map((n,i) => `<button data-ze="${i}" ${i > 2 || n < ZU.tausch ? 'disabled' : ''} aria-label="${n} Erbgut ${RAR[i].n}${i < 3 ? ', '+ZU.tausch+' davon gegen 1 '+RAR[i+1].n+' tauschen' : ''}" style="--rc:${RAR[i].c}">${erbBild(i)}<b>${n}</b></button>`).join('');
  if (S.art === 'erbe') return zuErbe(W);
  W.className = 'scroll '+S.art; W.style.setProperty('--zc',ZKA[S.art].c);
  if (L) return zuZeigLarven(W,L);
  const K = zuWaehlbar(); for (const q of ['a','b']) if (S[q] && !cards.c[S[q]]) S[q] = null; if (S.b && !(S.a && zuVerwandt(ur(S.a),ur(S.b)))) S.b = null;
  const zwei = S.art === 'kreuz', fertig = S.a && (!zwei || S.b), p = fertig ? zuPreis(S.art,S.a,S.b) : null, voll = cards.zu.length >= ZU.max, r = fertig ? Math.max(NATUR[S.a].r,S.b ? NATUR[S.b].r : 0) : 0, z = fertig ? cards.zf[S.art+'.'+S.a+(S.b ? '.'+S.b : '')] || 0 : 0, q = !fertig ? 0 : !cards.ze[S.art] ? 1 : S.art === 'mut' ? Math.min(1,ZU.anQuote+ZU.anPlus*z) : zuQuote(S.b,r,z);
  zuHoehlen(W,{K, zwei, fertig, p, voll, z, q}); S.wackel = 0; }
const zuBuch = () => `<div class="zbuch">${MUT.map((m,i) => `<span class="r${mutR(i)}" style="--rc:${RAR[mutR(i)].c}" title="${m[1]}">${cards.mb.includes(i) ? m[0] : '?'}</span>`).join('')}</div>`;
function zuWerte(g){ const {N} = zuBau({...g, n:'x'}), B = zuBau({...g, v:[], m:-1, n:'x'}).N; return [['Leben','hp'],['Biss','dmg'],['Tempo','spd'],['Futter','cost']].map(([n,k]) => { const d = Math.round((N[k]/B[k]-1)*100), gut = k === 'cost' ? d < 0 : d > 0; return `<span><small>${n}</small><b>${Math.round(N[k])}</b>${d ? `<i class="${gut ? 'gut' : 'schl'}">${d > 0 ? '+' : ''}${d} %</i>` : ''}</span>`; }).join(''); }
const rarText = r => `<span class="rar" style="color:${RAR[r].c}">${RAR[r].s} ${RAR[r].n}</span>`;
function zuNeu(){ renderZucht(); syncMenu(); }
$('zuTabs').addEventListener('click', e => { const b = e.target.closest('[data-zt]'); if (!b || b.disabled) return; zuS = {art:b.dataset.zt, a:null, b:null, msg:'', wackel:0}; renderZucht(); });
$('zuErb').addEventListener('click', e => { const b = e.target.closest('[data-ze]'); if (!b || b.disabled) return; const r = +b.dataset.ze; if (!b.dataset.ok){ b.dataset.ok = 1; setTimeout(() => { delete b.dataset.ok; },4000); return toast(`Noch einmal tippen: ${ZU.tausch} ${RAR[r].n} gegen 1 ${RAR[r+1].n} tauschen`); } if (zuTausch(r)){ toast(ZU.tausch+' '+RAR[r].n+' gegen 1 '+RAR[r+1].n+' getauscht','good'); renderZucht(); } });
$('zuInhalt').addEventListener('click', e => {
  const t = s => e.target.closest(s), S = zuS; let b; if ((b = t('button')) && b.disabled) return; if (S.art === 'erbe') return qeTipp(t);
  if (b = t('[data-zw]')){ const k = b.dataset.zw; S.msg = ''; if (S.a === k) { S.a = S.b; S.b = null; } else if (S.b === k) S.b = null; else if (S.art !== 'kreuz' || !S.a) S.a = k; else S.b = k; const y = $('zuInhalt').querySelector('.zliste').scrollTop; renderZucht(); const l = $('zuInhalt').querySelector('.zliste'); if (l) l.scrollTop = S.art === 'kreuz' && !S.b ? 0 : y; }
  else if (b = t('[data-zx]')){ if (b.dataset.zx === 'a'){ S.a = S.b; S.b = null; } else S.b = null; S.msg = ''; renderZucht(); }
  else if (t('[data-zbu]')){ S.buch = !S.buch; renderZucht(); }
  else if (t('[data-zs]')){ cardT.pull(); const r = zuStart(S.art,S.a,S.b); if (r === 'nein'){ S.msg = 'Diesmal ist nichts geschlüpft. Der nächste Versuch gelingt leichter.'; S.wackel = 1; sfx('rain',.4); } else if (r === 'ja'){ S.msg = ''; sfx('thud',.7); } zuNeu(); }
  else if (b = t('[data-zl]')){ zuWahl(+b.dataset.zl); sfx('thud',.5); renderZucht(); }
  else if (t('[data-zg]')){ if (zuWeiter()) sfx('thud',.6); renderZucht(); }
  else if (t('[data-zf]')){ const id = zuFertig(zuName($('zuN').value)); if (id){ zuS = {art:zuS.art, a:null, b:null, msg:'', wackel:0}; sfx('thud',.9); toast(SPECIES[id].n+' ist jetzt deine eigene Karte!','good'); cardArt = 'eigen'; pgStack = pgStack.filter(p => p !== 'cards'); goPage('cards',true); cardSel = id; syncMenu(); } } });
$('cardInfo').addEventListener('click', e => { const b = e.target.closest('[data-zk]'); if (b){ zuS = {art:b.dataset.zk, a:null, b:null, msg:'', wackel:0}; goPage('zucht'); renderZucht(); return; } const f = e.target.closest('[data-zfrei]'); if (f){ if (!f.dataset.ok){ f.dataset.ok = 1; f.textContent = 'Wirklich freilassen?'; return; } const n = SPECIES[f.dataset.zfrei].n; zuFrei(f.dataset.zfrei); cardSel = null; toast(n+' ist frei. Du bekommst 1 Erbgut zurück.'); syncMenu(); } });
// ---------- Erbstücke der Königin ----------
const qeS = {q:null, t:'k', f:null, st:5};
const qeName = (t,f) => ERBTEIL[f][t][0], qeListe = (k,st,e = qeVon(k)) => { const o = qeTeile(e); return !e ? '' : '<ul class="qel">'+['k','r','b'].filter(t => o[t]).map(t => `<li><b>${qeName(t,o[t])}:</b> ${ERBTEIL[o[t]][t][1]}, ${qeZeig(t,o[t],st)}</li>`).join('')+'</ul>'; };
const qePic = {}, qeTeilBild = (q,t,f) => { const k = q+t+f; return qePic[k] || (qePic[k] = queenPic(q,5,t === 'k' ? f+'--' : t === 'r' ? '-'+f+'-' : '--'+f)); };
function zuErbe(W){
  const S = qeS, frei = Q_KEYS.filter(k => qFree(k)); if (!frei.includes(S.q)) S.q = cards.queen; const alt = qeTeile(qeVon(S.q)), n = qeZahl(qeVon(S.q)), pl = qePlatz(), F = qeFam(); if (S.f && !F.includes(S.f)) S.f = null;
  const o = {...alt}, neu = S.f && S.f !== alt[S.t], offen = qeFrei(S.q,S.t); if (neu) o[S.t] = S.f; const p = qePreis(S.q,S.t), z = S.f || alt[S.t], next = ERB_AB[pl];
  W.className = 'scroll erbe'; W.style.setProperty('--zc',ZKA.erbe.c);
  zuErbB(W,{o, alt, F, z, p, neu, offen, next, frei, n});
}
function qeTipp(t){ const S = qeS; let b; const L = $('zuInhalt').querySelector('.ztext'), y = L ? L.scrollTop : 0;
  if (b = t('[data-qeq]')){ const l = Q_KEYS.filter(k => qFree(k)); S.q = l[(l.indexOf(S.q)+(+b.dataset.qeq)+l.length)%l.length]; S.f = null; }
  else if (b = t('[data-qes]')) S.st = +b.dataset.qes; else if (b = t('[data-qet]')){ S.t = b.dataset.qet; S.f = null; } else if (b = t('[data-qef]')) S.f = b.dataset.qef;
  else if (t('[data-qeb]')){ const f = S.f; if (!qeBinde(S.q,S.t,f)) return; S.f = null; sfx('thud',.9); toast(QUEENS[S.q].n+' trägt jetzt: '+qeName(S.t,f),'good'); syncMenu(); } else return;
  renderZucht(); const N = $('zuInhalt').querySelector('.ztext'); if (N && !t('[data-qet]')) N.scrollTop = y; }
