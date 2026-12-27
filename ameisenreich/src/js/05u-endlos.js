// ---------- Unendlichkeit: eine eigene, zufällig erzeugte Welt ohne Zeitlimit ----------
// Die Welt entsteht ganz aus ihrer Nummer. Gespeichert werden nur Nummer, frühere Völker und der laufende Stand
const EL = {ab:10, W:3200, H:2100, S:1.25, jz:240, key:'ameisenreich.endlos.v1', wkey:'ameisenreich.endlos.welt', w:null, nr:0, neu:false, frag:false};   // jz: nach so vielen Spielsekunden werden die Feinde eine Stufe stärker
const elAn = () => !!(G && G.opts.mode === 'endlos'), elFrei = () => cards.won >= EL.ab, elJahr = t => Math.floor(t/(SEASON_LEN*4))+1, elZeit = t => 'Jahr '+elJahr(t)+', '+SEASONS[Math.floor(t/SEASON_LEN)%4].n;
const elBasis = won => Math.max(3,Math.min(30,Math.round(won*.5))), elStufe = (o,t) => Math.min(49,o.won+3,o.basis+Math.floor(t/EL.jz)), elAlt = () => { const w = store.get(EL.wkey); return w && w.nr && Array.isArray(w.alt) ? w : null; };
const elErk = g => { let n = 0; for (const v of g.fog) n += v; return Math.floor(n/g.fog.length*100); };
SIZES.welt = {w:EL.W, h:EL.H};
function elWelt(nr){ if (EL.w && EL.w.nr === nr) return EL.w; EL.w = null; const w = UWELT.neu(nr,EL.W,EL.H,{s:EL.S,gr:1.2,weit:1.35,wilde:15,abst:330,ohne:1}); return EL.w = w; }
const ELN = {forest:[['Tiefer','Wald'],['Grüne','Lichtung']], herbst:[['Goldener','Hain'],['Rotes','Tal']], baum:[['Alte','Wurzel'],['Stiller','Riese']], meadow:[['Bunte','Au'],['Heller','Anger']], swamp:[['Trübes','Moor'],['Nasse','Senke']], jungle:[['Dichtes','Dickicht'],['Wilder','Garten']], frost:[['Weiße','Weite'],['Kalter','Kamm']], desert:[['Heiße','Dünen'],['Stiller','Sand']], volcano:[['Schwarzer','Hang'],['Dunkle','Asche']], cave:[['Blaue','Kluft'],['Heimlicher','Schlund']], fluss:[['Breites','Ufer'],['Junger','Fluss']]};
const elName = (nr,b) => (ELN[b] || ELN.forest)[nr%2].join(' ');
// ---- Regeln der Runde: dieselben Angriffe wie in der Geschichte, nur ohne Ende und mit der Zeit schwerer
function elKonfig(o){
  const R = mulberry32(o.seed+5), W = []; let t = 430; for (let i=0;i<260;i++){ const l = elStufe(o,t), Q = STORY.slice(Math.max(1,l-3),l+1).flatMap(s => s.waves || []).filter(w => FAT[w.k] && FAT[w.k].ab <= l+1), w = Q[(R()*Q.length)|0] || {k:'earwig',n:4,T:0}; W.push({t, k:w.k, n:w.n*(1+.04*(elJahr(t)-1)), T:w.T || 0}); t += 150+R()*90; }
  return {story:{n:'Unendlichkeit', ants:{}, allein:1, aphids:1, waves:W, again:180, goals:[], seasons:true}, size:'welt', nests:[], seasons:true, spiders:false, firstSpider:9999, rainEvery:170, goals:[], title:'Unendlichkeit', biome:'forest'};
}
function elVorbau(g){   // Welt holen, Hindernisse und Wasser eintragen
  const w = g.uw = elWelt(g.opts.nr), F = {volcano:.88,cave:1,baum:.42,desert:.5,frost:.72,krone:0}; g.nassF = new Uint8Array(g.GW*g.GH); g.heimat = w.at(g.opts.hx,g.opts.hy); g.biome = BIOMES[g.heimat] ? g.heimat : 'forest';
  for (let j=0;j<g.GH;j++) for (let i=0;i<g.GW;i++){ const x = i*CELL+5, y = j*CELL+5, k = j*g.GW+i; if (w.MW.some(m => Math.hypot(m[0]-x,(m[1]-y)*1.25) < m[2]*F[m[3]])) g.obst[k] = 1; else if (w.nass(x,y,2)) g.nassF[k] = 1; }
}
function elNester(g,R){   // jedes wilde Nest gehört einer Art, die dort lebt. Je weiter weg, desto stärker
  const c = g.colonies[0], l = elStufe(g.opts,0), A = Object.keys(FAT).filter(k => INSECTS[k] && INSECTS[k].nest && k !== 'ladybug' && FAT[k].ab <= l+3), T = fnStufe(l).T;
  for (const o of g.uw.O){ const d = Math.hypot(o.x-c.x,o.y-c.y); if (o.art !== 'wild' || d < 430) continue; const da = A.filter(k => (INSECTS[k].bio || []).includes(o.b)), zahl = k => g.nests.filter(n => n.k === k).length, P0 = da.length && R() < .75 ? da : A, m = Math.min(...P0.map(zahl)), P = P0.filter(k => zahl(k) === m), n = addNest(P[(R()*P.length)|0],o.x,o.y,Math.max(0,Math.min(T,Math.floor(d/650)-1)),true); if (o.b === 'cave' || o.b === 'baum') n.T = Math.min(5,n.T+1); }
  g.fnP = [...new Set(g.nests.map(n => n.k))];
}
function elWelle(c,w){   // der Trupp kommt aus einem der nächsten Nester, gleich stark, auch wenn dort eine andere Art wohnt
  if (w.fest) return w; const N = G.nests.filter(n => !n.gone && FAT[n.k] && FAT[n.k].r !== 'fern').sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,3); if (!N.length || N.some(n => n.k === w.k)) return w;
  const k = N[(rnd()*N.length)|0].k, n = Math.max(1,Math.min(faGrenze(k,G.opts.level),Math.round(w.n*faWert(w.k,w.T)/faWert(k,w.T)))); return {...w,k,n};
}
function elTakt(){ const g = G; if (g.steps%60) return; const l = elStufe(g.opts,g.t); g.opts.level = l; const j = elJahr(g.t); if (g.elJ && j > g.elJ){ toast('Jahr '+j+' beginnt. Die Welt da draußen wird rauer.','rain'); const w = elAlt(); if (w && j > (w.best || 0)){ w.best = j; store.set(EL.wkey,w); } } g.elJ = j; }
// ---- Boden: die fertige Welt, dazu die verlassenen Hügel früherer Völker
function elBoden(g){
  const w = g.uw, x = w.x, A = (elAlt() || {alt:[]}).alt; w.gem = w.gem || 0;
  for (;w.gem < A.length;w.gem++){ const a = A[w.gem], W = WELT[w.at(a.x,a.y)] || WELT.forest, R = mulberry32(w.gem+3), hb = hugOben(a.q); x.save(); x.globalAlpha = .92; x.drawImage(hb,a.x-88,a.y-84,176,176); x.restore(); for (let i=0;i<9;i++) wachsMal(x,i%2 ? 'farns' : 'buschs',i%2 ? ['#4f8f34','#66a83e'] : ['#4a8430',''],W,a.x-70+i*17+R()*6,a.y+12+(i%3)*17-(i%2)*24,54+R()*26,i%2); }
  g.bg = w.c; g.bg.scl = EL.S; g.glows = [];
}
// ---- Unerkundet ist dunkle Erde mit getuschtem Rand. Der Umriss wird nur neu gerechnet, wenn etwas Neues entdeckt ist
let elMus = null;
function elNebel(){
  const g = G, d = 20, a = Math.ceil(g.W/d)+3, b = Math.ceil(g.H/d)+3, j = performance.now();
  if (g.fogDirty){ updateFog(); g.elN = 1; }
  if (!g.elP || g.elN && j-g.elPT > 450){ g.elN = 0; g.elPT = j; if (!g.elR){ g.elR = new Float32Array(a*b); for (let y=0;y<b;y++) for (let x=0;x<a;x++) g.elR[y*a+x] = (vnoise(x*d/62,y*d/62,g.opts.nr%997+31)-.5)*.5; }
    const f0 = (x,y) => g.fog[Math.max(0,Math.min(g.FH-1,y))*g.FW+Math.max(0,Math.min(g.FW-1,x))], M = new Float32Array((g.FW+2)*(g.FH+2)); for (let y=-1;y<=g.FH;y++) for (let x=-1;x<=g.FW;x++) M[(y+1)*(g.FW+2)+x+1] = (f0(x,y)*4+(f0(x-1,y)+f0(x+1,y)+f0(x,y-1)+f0(x,y+1))*2+f0(x-1,y-1)+f0(x+1,y-1)+f0(x-1,y+1)+f0(x+1,y+1))/16; const f = (x,y) => M[(Math.max(-1,Math.min(g.FH,y))+1)*(g.FW+2)+Math.max(-1,Math.min(g.FW,x))+1], F = new Float32Array(a*b); for (let y=0;y<b;y++) for (let x=0;x<a;x++){ const u = x*d/FC-.5, v = y*d/FC-.5, i = Math.floor(u), k = Math.floor(v), p = u-i, q = v-k; F[y*a+x] = 1.5-((f(i,k)*(1-p)+f(i+1,k)*p)*(1-q)+(f(i,k+1)*(1-p)+f(i+1,k+1)*p)*q)+g.elR[y*a+x]; }
    g.elP = linie(F,a,b,d,1); g.elQ = new Path2D(); g.elQ.rect(-900,-900,g.W+1800,g.H+1800); g.elQ.addPath(g.elP); }
  if (!elMus){ const [c,x] = mkCv(640,640), R = mulberry32(9); x.fillStyle = '#4b2d1f'; x.fillRect(0,0,640,640); for (let i=0;i<46;i++){ const u = 24+R()*592, v = 24+R()*592; x.fillStyle = R() < .5 ? '#573624' : '#40251a'; x.fill(KW.zeug.rund(u,v,6+R()*16,R,{n:8,q:.6,un:.22})); } elMus = ctx.createPattern(c,'repeat'); }
  ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = elMus; ctx.fill(g.elQ,'evenodd'); ctx.strokeStyle = '#241019'; ctx.lineWidth = 7; ctx.stroke(g.elP); ctx.translate(-2,-2.5); ctx.strokeStyle = '#7a4c34'; ctx.lineWidth = 2; ctx.stroke(g.elP); ctx.restore();
}
function elWasser(tt,inView){ const g = G; ctx.strokeStyle = 'rgba(236,250,252,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const l of [g.colonies[0].ants,g.bugs]) for (const a of l) if (!a.inn && g.nassF[gi(a.x,a.y)] && inView(a.x,a.y) && !(a.k && INSECTS[a.k] && INSECTS[a.k].fly)){ const r = 9+((tt*1.6+a.ph)%1)*7; ctx.moveTo(a.x+r,a.y+2); ctx.ellipse(a.x,a.y+2,r,r*.55,0,0,5.2); } ctx.stroke(); }
// ---- Gründen, weiterspielen, von vorn in derselben Welt
function elStart(nr){
  const alt = elAlt(), n = alt && alt.nr === nr ? alt.alt : []; if (!alt || alt.nr !== nr) store.set(EL.wkey,{nr, alt:[], best:0}); const w = elWelt(nr); let p = w.O[0];
  if (n.length){ const fern = o => Math.min(...n.map(a => Math.hypot(a.x-o.x,a.y-o.y))), mitte = o => o.x > 520 && o.y > 460 && o.x < EL.W-520 && o.y < EL.H-460, L = w.O.filter(o => fern(o) > 300), M = L.filter(mitte), Q = (M.length ? M : L.length ? L : w.O).slice().sort((a,b) => fern(b)-fern(a)); p = Q[0]; }   // ein neuer Ort, möglichst weit weg vom alten
  const d = cards.deck.filter(k => cards.c[k] && NATUR[k]).slice(0,rvn()), won = cards.won, basis = elBasis(won); store.del(EL.key); store.del(EL.key+'.sicherung'); EL.neu = EL.frag = false; rtool = {k:'none'}; rpan = null;
  begin({mode:'endlos', nr, seed:(nr*7+n.length*101)|0, hx:p.x, hy:p.y, volk:n.length+1, won, basis, level:basis, species:'lasius', queen:cards.queen, deck:decktSatt(d).slice(0,rvn())}); const c = G.colonies[0]; G.tut = null; c.rev.sawQ = true; elTakt(); camStart(); revHud(); saveGame();
  toast(n.length ? 'Dieselbe Welt, neues Volk. Grabt euch nach oben.' : elName(nr,G.heimat)+'. Grabt euch einen Weg nach oben.','good');
}
function elWeiter(){ if (!loadGame(EL.key)) return false; $('menu').hidden = true; $('end').hidden = true; setSpeed(1); setTool('pan'); G.tut = null; camStart(); toast('Willkommen zurück. '+elZeit(G.t)+'.','good'); return true; }
function elEnde(){
  const g = G, c = g.colonies[0], j = elJahr(g.t), w = elAlt() || {nr:g.opts.nr, alt:[], best:0}; g.over = true; w.alt.push({x:Math.round(c.x), y:Math.round(c.y), j, q:c.qKey, e:elErk(g)}); w.best = Math.max(w.best || 0,j); store.set(EL.wkey,w); store.del(EL.key); store.del(EL.key+'.sicherung');
  $('endTitle').textContent = 'Deine Königin ist gefallen'; $('endSub').textContent = `Euer ${g.opts.volk}. Volk hielt bis ${elZeit(g.t)} und kannte ${elErk(g)} % der Welt. Die Welt bleibt, ihr fangt ganz von vorn an.`; $('endStars').innerHTML = ''; endZahlen(c.st.gathered,c.st.born,c.st.kills,G.nestKills,'feind','Nester zerstört'); $('endExp').innerHTML = ''; $('endWende').hidden = true;
  $('btnMenu').hidden = false; $('btnAgain').textContent = 'Neues Volk, dieselbe Welt'; endAction = () => { $('end').hidden = true; elStart(w.nr); }; setTimeout(() => { if (G === g) $('end').hidden = false; },900);
}
// ---- Seite „Deine Welt“
const elNeuNr = () => 10000+Math.floor(Math.random()*89999), elBrett = (f,wo,t,g,art,an = true) => `<button class="w elb" ${art}${an ? '' : ' disabled'} style="${wo}"><i class="tu t-brett_${f} voll"></i><span class="sbt${f === 'holz2' ? '' : ' du'}" style="--g:${g}">${t}</span></button>`;
function elSeite(){
  if (!elFrei()){ $('elB').innerHTML = tuW('Öffnet ab Level '+EL.ab,422,140,24,'go2'); return; } const sv = store.get(EL.key), W = elAlt(), da = sv && sv.opts && !EL.neu, alt = !sv && W && W.alt.length && !EL.neu; if (da) EL.nr = sv.opts.nr; else if (alt) EL.nr = W.nr; else if (!EL.nr || W && EL.nr === W.nr) EL.nr = elNeuNr();
  const f = EL.w && EL.w.nr === EL.nr, bx = 440, by = 289, h = f && (da ? {x:sv.opts.hx,y:sv.opts.hy,b:EL.w.at(sv.opts.hx,sv.opts.hy)} : EL.w.O[0]), n = da && (sv.opts.volk || 1) > 1 ? sv.opts.volk+'. Volk · ' : '';
  $('elB').innerHTML = `<div class="w v86" style="${tuH(6,10,460,309,20,44,460,309)};transform:rotate(-1.1deg)"><span class="w elkarte" style="${tuP(0,0,460,309)}"><canvas id="elC" width="880" height="578" aria-label="Karte deiner Welt"></canvas>${f ? '' : '<b>Eure Welt entsteht</b>'}</span>${f ? tuB('krone',10+h.x/EL.W*bx-15,10+h.y/EL.H*by-36,30,21) : ''}${tuB('klammer',222,-13,16,26)}</div>
    <div class="w" style="${tuH(500,-2,322,330,54,352,322,330)}">${tuB('tafel',6,0,310,88)}${tuW(f ? elName(EL.nr,(da ? h : EL.w.O[0]).b) : '…',161,30,25,'du')}${tuW(da ? n+elZeit(sv.t) : 'Weltnummer '+EL.nr,161,60,14.5,'du')}
    ${da ? elBrett('gruen',tuP(16,112,290,64),'Weiterspielen',24,'data-el="weiter"')+tuW('Erkundet: '+Math.floor([...sv.fog].filter(v => v === '1').length/sv.fog.length*100)+' %'+(W && W.best > 1 ? ' · Rekord: Jahr '+W.best : ''),161,200,15,'go2')+elBrett('blau',tuP(40,232,242,46),'Andere Welt',18,'data-el="andere"')
      : alt ? elBrett('gruen',tuP(16,112,290,64),'Neues Volk',24,'data-el="gruenden"',f)+tuW(`Dieselbe Welt, ganz von vorn. ${W.alt.length > 1 ? W.alt.length+' Völker lebten' : 'Ein Volk lebte'} hier schon.`,161,202,13,'',280)+elBrett('blau',tuP(40,232,242,46),'Andere Welt',18,'data-el="andere"')
      : elBrett('blau',tuP(30,98,262,46),'Neue Welt würfeln',18,'data-el="wurf"',f)+tuW('Größe',161,160,16,'go2')+elBrett('gelb',tuP(18,174,140,44),'Mittel',18,'aria-pressed="true"')+elBrett('holz2',tuP(166,176,140,42),'Groß',18,'aria-pressed="false"',false)+tuB('schloss',274,178,20,24)+tuW('Groß ist für drei Völker und kommt mit Biene und Spinne',161,234,12.5,'',260)+elBrett('gruen',tuP(16,260,290,62),EL.frag ? 'Alte Welt aufgeben?' : 'Welt gründen',EL.frag ? 20 : 24,'data-el="gruenden"',f)}</div>`;
  if (f) $('elC').getContext('2d').drawImage(EL.w.c,0,0,880,578); else { const nr = EL.nr; setTimeout(() => { if (page() !== 'endlos' || EL.nr !== nr) return; elWelt(nr); elSeite(); },60); }
}
$('elB').addEventListener('click', e => { const b = e.target.closest('[data-el]'); if (!b || b.disabled) return; const k = b.dataset.el;
  if (k === 'weiter'){ if (!elWeiter()){ toast('Der Stand lässt sich nicht laden. Er bleibt gespeichert.','danger'); goPage('endlos',true); } } else if (k === 'wurf'){ EL.nr = elNeuNr(); EL.frag = false; elSeite(); } else if (k === 'andere'){ EL.neu = true; EL.nr = elNeuNr(); elSeite(); }
  else if (EL.neu && store.get(EL.key) && !EL.frag){ EL.frag = true; elSeite(); } else elStart(EL.nr); });
