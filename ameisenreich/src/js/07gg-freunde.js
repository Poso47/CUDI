// ---------- Freunde einladen: jeder Freund bekommt eine Höhle in deinem Nest, seine Königin zieht ein (Vorlage: vorlagen/freunde/einladen.jpg) ----------
// Ohne Server: Der Freund gibt deinen Code ein und schickt ihn im Duell mit. Gezählt wird nach dem ersten gemeinsamen Duell, jeder Freund einmal
const FR_N = 5, FR_LOHN = 40, FR_START = 60, FR_SJ = {3:5, 5:10};
let frEin = 0, frTxt = '';
function frMein(){ if (!NEK.fc){ nekT.pull(); if (!NEK.fc){ const w = Math.random()*FRW.length|0, z = 100+(Math.random()*900|0); NEK.fc = FRW[w]+' '+z+frPruef(w,z); NEK.fi = rid(); saveNek(); } } return NEK.fc; }
const frFertig = () => NEK.fr.filter(f => f.d).length;
const frMit = () => NEK.fv && !DU.welt ? (frMein(), {fv:NEK.fv, fi:NEK.fi}) : {};   // geht nur an Freunde, nie in die weltweite Suche
function frKommt(p){   // Verbindung steht: Freund zieht schon ein, zählt aber noch nicht
  if (DU.welt || !p.fv || !p.fi || p.fv !== NEK.fc || p.fi === NEK.fi) return; nekT.pull(); if (NEK.fr.some(f => f.i === p.fi)) return;
  if (NEK.fr.length >= FR_N){ const w = NEK.fr.findIndex(f => !f.d); if (w < 0) return; NEK.fr.splice(w,1); } NEK.fr.push({i:p.fi, n:p.name, d:0}); saveNek(); }
function frDuell(p){   // ein ganzes Duell zusammen gespielt
  if (DU.welt || !p || !p.fi) return; frKommt(p); const f = NEK.fr.find(q => q.i === p.fi); if (!f || f.d) return; f.d = 1; f.n = p.name; saveNek(); const n = frFertig(), s = FR_SJ[n] || 0;
  nektar(FR_LOHN,f.n+' eingeladen'); if (s) sonnen(s,n+' Freunde eingeladen'); toast(`${f.n} wohnt jetzt in deinem Nest: ${FR_LOHN} Nektar${s ? ' und '+s+' Sonnenjuwelen' : ''}.`,'good'); }
function frEinloesen(t){ const c = frCode(t); if (NEK.fv) return ''; if (!c) return 'Diesen Code gibt es nicht. Prüfe jede Ziffer.'; if (c === frMein()) return 'Das ist dein eigener Code.'; nekT.pull(); if (NEK.fv) return ''; NEK.fv = c; saveNek(); nektar(FR_START,'Von einem Freund eingeladen'); sfx('good',.6); return ''; }
// ---------- Seite ----------
const FRH = [[78,76,64,47],[222,60,62,44],[386,88,92,62],[196,226,64,47],[392,238,100,64]];   // Höhlen: Mitte und halbe Größe
function frForm([x,y,a,b],s,d = 0,z = 0){   // Höhle mit flachem Boden; z verschiebt die Form, dadurch wird die Tuschelinie mal dick, mal dünn
  const n = 11, P = [...Array(n).keys()].map(i => { const t = i/n*6.283+.2, r = 1+.055*Math.sin(i*2.7+s*1.9)+.04*Math.cos(i*4.3+s*2.3); return [x+z+Math.cos(t)*(a+d)*r, y+z*.7+Math.min(Math.sin(t)*(b+d)*r,b*.86+d+(i%3-1)*1.6)]; });
  const M = (p,q) => ((p[0]+q[0])/2).toFixed(1)+' '+((p[1]+q[1])/2).toFixed(1); return 'M'+M(P[n-1],P[0])+P.map((q,i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${M(q,P[(i+1)%n])}`).join('')+'Z'; }
const FRB = (() => { const K = '#241019', g = 'M78 82C112 70 128 64 150 74C176 84 190 60 222 64C262 58 290 82 320 86C350 88 366 90 386 92C422 122 356 158 316 166C282 172 268 186 238 184C206 188 198 204 196 226C226 254 262 244 296 250C330 254 350 240 392 240';
  return `<svg class="frs" viewBox="0 0 520 326" aria-hidden="true"><path d="${g}" transform="translate(1.6 2.2)" fill="none" stroke="${K}" stroke-width="35" stroke-linecap="round"/>${FRH.map((h,i) => `<path d="${frForm(h,i,3.1,1.5)}" fill="${K}"/>`).join('')}
  <path d="${g}" fill="none" stroke="#5b2f1e" stroke-width="28" stroke-linecap="round"/>${FRH.map((h,i) => `<path d="${frForm(h,i)}" fill="#5b2f1e"/>`).join('')}
  ${FRH.map((h,i) => { const [x,y,a,b] = h; return `<path d="${frForm([x+3,y+5,a-8,b-7],i)}" fill="#7a4327"/><clipPath id="frk${i}"><path d="${frForm(h,i,-1)}"/></clipPath><path clip-path="url(#frk${i})" d="M${x-a*.8} ${y+b*.56}q${a*.3} ${-5-i%2*3} ${a*.62} 1t${a*.5} -2t${a*.42} 2l${-a*.12} ${b*.2}q${-a*.7} ${b*.13} ${-a*1.24} 0Z" fill="#94562f"/><path d="M${x-a*.3} ${y-b*.84}q-5 9 1 ${13+i%3*3}q2 5 -2 9M${x-a*.12} ${y-b*.9}q5 7 1 13" fill="none" stroke="${K}" stroke-width="${2.1+i%2*.8}" stroke-linecap="round"/><path d="M${x+a*.55} ${y+b*.66}q4 -6 9 -3q5 3 2 6q-7 3 -11 -3Z" fill="#b98a5c" stroke="${K}" stroke-width="2"/>`; }).join('')}</svg>`; })();
const frAnt = (n,x,y,b,um) => tuB(n,x,y,b,b*.74,um ? 'transform:scaleX(-1)' : '');
function renderFreunde(){
  frMein(); const L = [...NEK.fr].sort((a,b) => b.d-a.d), voll = frFertig() >= FR_N, frei = L.length;
  const H = FRH.map((h,i) => { const [x,y,a,b] = h, f = L[i], gr = a > 80, s = FR_SJ[i+1];
    if (f){ const w = gr ? 92 : 78, u = i%2; return frAnt(['ant_rot','ant_braun','ant_schwarz','ant_rot','ant_blau'][i],x-w/2,y-w*.46,w,u)+tuB('krone',u ? x-w*.36 : x+w*.09,y-w*.53,w*.28,w*.2,`transform:rotate(${u ? -14 : 14}deg)`)+tuB(f.d ? 'brett_holz' : 'brett_holz2',x-70,y+b*.62,140,32)+tuW(f.d ? esc(f.n) : 'Noch kein Duell',x-(f.d ? 11 : 0),y+b*.62+15,f.d && f.n.length > 9 ? 11.5 : 14,f.d ? 'du' : '')+(f.d ? tuB('haken',x+44,y+b*.62-9,31,27) : ''); }
    return (gr ? tuB('sonne',x-68,y-46,48,48)+tuW(s+' dazu',x+22,y-21,19)+tuB('tropfen',x-32,y+7,23,31)+tuW(FR_LOHN,x+10,y+24,18) : tuB('tropfen',x-27,y-18,25,34)+tuW(FR_LOHN,x+17,y+1,19)); }).join('');
  const ein = NEK.fv ? tuB('brett_holz2',-4,282,276,42)+tuW('Eingeladen mit '+NEK.fv,134,302,14.5) : frEin ? `<span class="w frE" style="${tuP(-4,280,276,46)}">${tuB('brett_blau',0,0,276,46)}<input id="frC" placeholder="AMEISE 1234" aria-label="Code von deinem Freund" autocomplete="off" maxlength="16"><button data-fr="los">Los</button></span>` : `<button class="w" data-fr="ein" style="${tuP(-4,280,276,46)}">${tuB('brett_blau',0,0,276,46)}${tuW('Code von einem Freund?',138,21,17)}</button>`;
  $('freundB').innerHTML = `<div class="bu"><div class="w frl" style="${tuP(6,0,284,326)}">${tuB('tafel',12,2,262,150)}${tuW('Dein Code',143,30,17,'du')}${tuW(NEK.fc,143,68,29,'du')}${tuW(voll ? 'Alle fünf Höhlen sind bewohnt' : 'Gilt für fünf Freunde',143,110,14.5,'du')}
   <button class="w" data-fr="teil" style="${tuP(14,160,258,66)}">${tuB('brett_gruen',0,0,258,66)}${tuW(frTxt || 'Freund einladen',129,30,frTxt ? 17 : 24,'du')}</button>
   ${tuB('stufe_hoch',14,238,258,84)}${tuB('geschenk',26,250,60,54)}${tuW('Für deinen Freund',180,263,15)}${tuB('tropfen',114,275,25,34)}${tuW(FR_START+' zum Start',198,294,16.5)}</div>
   <div class="w bla" style="${tuP(306,0,520,326)}">${FRB}${H}${frei < FR_N ? `<span class="w frt" style="${tuP(298,148,38,34)}">${frAnt('ant_rot',0,8,34)}${tuB('tropfen',7,1,11,15,'transform:rotate(-22deg)')}</span>` : ''}
   ${tuB('erf_duell',2,164,104,53)}${tuW('Zählt nach eurem',58,232,14.5)}${tuW('ersten Duell',58,251,14.5)}${ein}</div></div>`;
}
async function frTeilen(){
  const oben = (() => { try { return window.top === window; } catch(e){ return false; } })(), t = `Spiel mit mir Ameisenreich! Tippe im Spiel auf „Mehr“, dann auf „Freunde einladen“ und gib meinen Code ein: ${frMein()}. Du bekommst ${FR_START} Nektar zum Start.${oben && /^http/.test(location.protocol) ? ' '+location.href.split('#')[0] : ''}`;
  let ok = ''; try { if (navigator.share){ await navigator.share({text:t}); return; } await navigator.clipboard.writeText(t); ok = 'Einladung kopiert'; } catch(e){ if (e && e.name === 'AbortError') return; try { await navigator.clipboard.writeText(t); ok = 'Einladung kopiert'; } catch(x){ ok = 'Schick ihm deinen Code'; } }
  frTxt = ok; if (page() === 'freunde') renderFreunde(); setTimeout(() => { frTxt = ''; if (page() === 'freunde' && !frEin) renderFreunde(); },2600); }
$('freundB').addEventListener('click', e => { const b = e.target.closest('[data-fr]'); if (!b) return; const a = b.dataset.fr; sfx('click',.3);
  if (a === 'teil') return void frTeilen(); if (a === 'ein'){ frEin = 1; renderFreunde(); return $('frC').focus(); }
  const f = frEinloesen($('frC').value); if (f) return frFehler(f); frEin = 0; renderFreunde(); });
$('freundB').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'frC') $('freundB').querySelector('[data-fr="los"]').click(); });
function frFehler(t){ let x = $('freundB').querySelector('.hinT'); if (!x){ x = document.createElement('p'); x.className = 'hinT'; $('freundB').appendChild(x); } x.textContent = t; clearTimeout(frFehler.t); frFehler.t = setTimeout(() => x.remove(),2600); }
// Einmalig für jeden Spieler nach Level 3: genug für die erste Packung
const START_N = 60; function startGeschenk(){ if (cards.won < 3 || NEK.sg) return 0; nekT.pull(); if (NEK.sg) return 0; NEK.sg = 1; nektar(START_N,'Geschenk nach Level 3'); return START_N; }
