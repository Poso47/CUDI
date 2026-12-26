// Zeichnet alle getuschten Dinge für Schatzkammer, Aufgaben, Duell und Karten nach assets/tu/*.webp. Zeichenbibliothek: tools/entwurf-welt/hand.js
// NODE_PATH=/opt/node22/lib/node_modules node tools/tusche-bauen.mjs [nur=regex], danach ./build.sh. In der Seite heißt jedes Bild t-NAME (build.sh schreibt die Klassen)
import {createRequire} from 'module'; import {readFileSync,writeFileSync,mkdirSync} from 'fs'; import {fileURLToPath} from 'url';
const {chromium} = createRequire(import.meta.url)('playwright'), D = fileURLToPath(new URL('..',import.meta.url)), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror',e => console.log('FEHLER',e.message));
const nur = (process.argv.find(a => a.startsWith('nur=')) || 'nur=.').slice(4); mkdirSync(D+'assets/tu',{recursive:true});
await p.goto('file://'+D+'index.html#ohnefilm'); await p.waitForTimeout(1500);
const H0 = readFileSync(D+'tools/entwurf-welt/hand.js','utf8'), ende = H0.lastIndexOf('}'), gib = 'return {linie,kurve,strich,weg,fl,tr,schild,blattR,stein,haufen,spitze,krone,ameise,kart,klammer,schnur,balken,FB,stufe,erde,nagel,brett,zettel,schloss,T};';
// Fassung ohne Schrift und ohne Untergrund: damit werden die Dinge der gebilligten Skizzen freigestellt
let leer = H0; for (const n of ['wort','schild','blattR','kart','klammer','schnur','balken','hoehle','stufe','ameise']) leer = leer.replace(new RegExp('const '+n+'='),'const '+n+'=()=>0,_'+n+'=');
let voll = H0.slice(0,ende)+gib+'}'; voll = voll.replace('for(let i=0;i<5;i++){const u=-w*.2','for(let i=0;i<0;i++){const u=-w*.2');
await p.addScriptTag({content:leer.replace('function TUSCHE','function TUSCHE_LEER')}); await p.addScriptTag({content:voll});
const src = readFileSync(D+'tools/entwurf-welt/bereiche.js','utf8'); await p.addScriptTag({content:src.replace("if(typeof TUSCHE==='function')TUSCHE({","window.TB={").replace('}});\nreturn async','}};\nreturn async')});
await p.evaluate(async () => { window.IMG_DIG = await new Promise((r,e) => { const m = new Image(); m.onload = () => r(m); m.onerror = () => e(new Error('Schaufel fehlt')); m.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sym('dig').replace(/<g class="kn"[\s\S]*?<\/g><g class="ic">/,'<g class="ic">').replace('viewBox="0 0 106 106"','viewBox="-8 -8 122 122"').replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"')); }); });
await p.evaluate(async () => { window.IMG_SPL = await Promise.all([0,1,2,3,4,5].map(i => new Promise((r,e) => { const m = new Image(); m.onload = () => r(m); m.onerror = () => e(new Error('Splitter '+i+' fehlt')); m.src = ASSETS['splitter'+i%3]; }))); });
const o = await p.evaluate(nur => { const re = new RegExp(nur), out = {}, W = 844, H = 390, S = Math.sin, C = Math.cos;
  const B = {...TB, tier:() => 0, queen:() => 0, seiten:{}}, L = TUSCHE(B), Z = B.Z, l = {...TB, tier:() => 0, queen:() => 0, scheibe:() => 0, seiten:{}}; TUSCHE_LEER(l);
  const {linie,kurve,strich,weg,fl,tr,schild,stein,spitze,krone,ameise,kart,klammer,schnur,FB,stufe,erde,brett,zettel,schloss,T} = L;
  const raus = (n,c,q) => { out[n] = c.toDataURL('image/webp',q); };
  // w × h in Bühnenmaßen, k = Auflösung
  const bild = (n,w,h,f,k = 2.2,q = .86) => { if (!re.test(n)) return; const [c,x] = mkCv(Math.round(w*k),Math.round(h*k)); x.scale(k,k); f(x); raus(n,c,q); };
  // aus einer Skizze ausschneiden und auf den Inhalt beschneiden
  const aus = (n,s,[a,b,w,h],k = 2.4) => { if (!re.test(n)) return; const [c,x] = mkCv(W*k,H*k); x.scale(k,k); l.seiten[s](x); const d = x.getImageData(a*k|0,b*k|0,w*k|0,h*k|0), D = d.data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let j=0;j<d.height;j++) for (let i=0;i<d.width;i++) if (D[(j*d.width+i)*4+3] > 12){ x0 = Math.min(x0,i); x1 = Math.max(x1,i); y0 = Math.min(y0,j); y1 = Math.max(y1,j); }
    const [e,y] = mkCv(x1-x0+3,y1-y0+3); y.putImageData(d,1-x0,1-y0); raus(n,e,.88); };
  // ---- Wände ----
  for (const [far,n] of [['pink',7],['lila',13],['blau',14],['gold',15]]) bild('wand_'+far,W,H,x => { const F = FB[far]; x.fillStyle = Z.dk(F[2],.35); x.fillRect(0,0,W,H); const R = mulberry32((far.length*3+['pink','lila','blau','gold'].indexOf(far))*131+17), P = []; for (let i=0;i<26;i++){ const t = i/25, w = -1.25+t*2.5; P.push([422+S(w)*150+(R()-.5)*40,400,230+R()*150+Math.abs(w)*120,54+R()*52,w*.95+(R()-.5)*.12,F[i*3%4],i]); } P.sort((a,b) => Math.abs(b[4])-Math.abs(a[4])); for (const q of P) spitze(x,...q,2.2); x.fillStyle = F[2]; x.globalAlpha = .36; x.fillRect(0,0,W,H); },1.5,.72);
  bild('wand_aufg',W,H,x => erde(x,['#c98a4a','#b87640','#a56236','#8e4e2e'],3,0),1.5,.74); bild('wand_karten',W,H,x => erde(x,['#b8904a','#a87c40','#946636','#7c502e'],7,0),1.5,.74);
  bild('wand_duell',W,H,u => { erde(u,['#d8703a','#c25a34','#a8452e','#8a3428'],5,0); u.save(); const R = mulberry32(9*131+17), P = [[452,-6]]; for (let b=30;b<400;b+=34) P.push([432+((b/34|0)%2 ? 22 : -20)+(R()-.5)*14-(b-60)*.06,b]); u.beginPath(); P.forEach((p,i) => u[i ? 'lineTo' : 'moveTo'](...p)); u.lineTo(W+20,H+20); u.lineTo(W+20,-20); u.closePath(); u.clip(); erde(u,['#4a6a9a','#3c5688','#324674','#283660'],6,0); u.restore(); for (let i=1;i<P.length;i++) strich(u,...P[i-1],...P[i],9,T,3); },1.5,.74);
  // ---- Rahmen: Erde mit Schollen, innen durchsichtig. Kopf 54, Rand 12 bis 14 ----
  const rahmen = (n,w,h,RA,q = .8) => { if (!re.test(n)) return; const [c,x] = mkCv(W*2,H*2); x.scale(2,2); const [m,y] = mkCv(W*2,H*2); y.scale(2,2); TB.kammer(y,RA,[],u => { u.globalCompositeOperation = 'copy'; u.fillStyle = '#00ff00'; u.fillRect(0,0,W,H); u.globalCompositeOperation = 'source-over'; });
    // grüner Hohlraum wird durchsichtig, der Schatten am Rand bleibt als dunkler Verlauf
    const d = y.getImageData(0,0,W*2,H*2), D = d.data; for (let i=0;i<D.length;i+=4){ const r = D[i], g = D[i+1], v = D[i+2]; if (g > 24 && g > r*1.45 && g > v*1.45){ const a = 1-Math.min(1,g/250); D[i] = 22; D[i+1] = 7; D[i+2] = 4; D[i+3] = Math.round(a*255*.9); } } x.setTransform(1,0,0,1,0,0); x.putImageData(d,0,0); const [e,z] = mkCv(w*2,h*2); z.drawImage(c,0,0); raus(n,e,q); };
  rahmen('rahmen',W,H,[[12,54,820,326,50]]); rahmen('kammer',W,H,[[20,20,804,350,44]],.76);
  bild('erde',300,300,x => { x.fillStyle = kwMus(x,'erdwand',.42); x.fillRect(0,0,300,300); x.fillStyle = 'rgba(40,16,10,.22)'; x.fillRect(0,0,300,300); },1.6,.7);
  // ---- Dinge aus den Skizzen ----
  const G2 = [8,138,276,430,604,840]; for (let i=0;i<5;i++){ aus('j'+(i+1),'s2_juwelen',[G2[i],56,G2[i+1]-G2[i],284]); aus('n'+(i+1),'s4_nektar',[G2[i],56,G2[i+1]-G2[i],284]); }
  aus('geschenk','s1_schaetze',[30,110,125,115]); aus('topf','s1_schaetze',[700,232,120,96]); aus('fahne','s1_schaetze',[570,60,266,160]);
  // ---- Einzelteile ----
  for (const [n,c] of [['rot','#a8432a'],['braun','#8a3a22'],['blau','#4a6aa8'],['schwarz','#3a3038'],['wut','#a8432a']]) bild('ant_'+n,92,68,x => ameise(x,43,60,1,{c,k:n === 'wut' ? -.1 : -.12,p:n === 'braun' ? 2 : .5,wut:n === 'wut' || n === 'blau' ? 1 : 0}));
  bild('krone',100,72,x => krone(x,50,40,1,0)); bild('klammer',18,28,x => klammer(x,8,13),3); bild('schloss',44,44,x => schloss(x,21,22),3);
  bild('tropfen',40,54,x => tr(x,19,28,44,3),3); bild('tropfenleer',40,54,x => fl(x,kurve([[19,6],[28,26],[26,42],[13,42],[9,25]],true,1,3),'#6a3a26',{wurf:0,sch:4,lw:2.8}),3);
  bild('erbgut',60,78,x => { const h = 62; x.translate(29,37); const P = kurve([[0,-h*.5],[h*.3,-h*.2],[h*.36,h*.15],[h*.2,h*.45],[-h*.2,h*.45],[-h*.36,h*.12],[-h*.26,-h*.22]],true,1.4,50); fl(x,P,'#9ae0d0',{sch:h*.12,lw:3.2,wurf:4,in:y => { for (let k=0;k<7;k++){ const t = k/6*2-1, s = S(t*3.6)*h*.17; strich(y,-s,t*h*.36,s,t*h*.36,2.2,'#1a6a80',0); } const G = g => kurve([...Array(9)].map((_,k) => { const t = k/4-1; return [S(t*3.6)*h*.17*g,t*h*.38]; }),false,0,1); linie(y,G(1),4,'#1a6a80'); linie(y,G(-1),4,'#1a6a80'); }}); },2.6);
  for (const [n,c] of [['pink','#e85aa8'],['blau','#5a9ae8'],['lila','#8a4ad0'],['gold','#f7bc1c']]) bild('spitze_'+n,50,110,x => spitze(x,25,104,96,36,0,c,1));
  for (const [n,c,c2] of [['bern','#f08a24',''],['gruen','#4fae2e','#8fd43f']]) bild('stein_'+n,60,62,x => stein(x,29,30,25,c,4));
  // Sonnenjuwel: 21 Zacken aus Gold, jede etwas anders geschlagen, der Stein in der Mitte glüht von innen (kein Stern, vorlagen/waehrung/sonnenjuwel2.jpg)
  bild('sonne',62,62,x => { x.translate(31,31); const N = 21, R = mulberry32(77), H = Math.PI/N, Q = []; for (let i=0;i<N;i++){ const a = -Math.PI/2+i*2*H; Q.push([a+(R()-.5)*.05,27.4+R()*1.7,a+H+(R()-.5)*.03]); }
    const pk = (a,r) => [C(a)*r,S(a)*r], um = () => { x.beginPath(); Q.forEach(([a,r,t],i) => { x[i ? 'lineTo' : 'moveTo'](...pk(a,r)); x.lineTo(...pk(t,18.4)); }); x.closePath(); };
    x.lineJoin = 'round'; um(); x.strokeStyle = x.fillStyle = T; x.lineWidth = 2.9; x.stroke(); x.fill();
    Q.forEach(([a,r],i) => { const v = Q[(i+N-1)%N][2], n = Q[i][2]; for (const [u,q] of [[i ? v : v-Math.PI*2,-1],[n,1]]){ const l = C(a+q*1.25+2.3); x.beginPath(); x.moveTo(...pk(a,r)); x.lineTo(...pk(u,18.4)); x.lineTo(0,0); x.closePath(); x.fillStyle = l > .35 ? '#ffe45c' : l > -.35 ? '#ffbe1f' : '#e07a08'; x.fill(); } });
    x.beginPath(); x.ellipse(0,0,15.7,15.4,.3,0,7); x.fillStyle = T; x.fill(); x.beginPath(); x.ellipse(.1,0,14.1,13.8,.3,0,7); const g = x.createRadialGradient(0,2.4,1,0,1.5,15); g.addColorStop(0,'#ff7a24'); g.addColorStop(.55,'#c4241c'); g.addColorStop(1,'#5e0a20'); x.fillStyle = g; x.fill(); x.save(); x.clip();
    for (const [f,k,b] of [['#ef4a20',1,.9],['#ff8a26',.68,.7],['#ffc14e',.4,.6]]){ x.filter = `blur(${b*2.2}px)`; x.save(); x.translate(0,1+9*(1-k)*.55); x.scale(k*1.16,k*1.16); const f_ = weg(kurve([[-9.5,4],[-7,-5],[-4.6,-3],[-1,-10],[3,-3.4],[6,-6.4],[9.4,3],[5,9.6],[-4.6,9.8]],true,.4,4)); x.fillStyle = f; x.fill(f_); x.restore(); } x.restore(); x.filter = 'none';
    strich(x,-9.4,-4.2,-3.8,-9.8,2.6,'#fff0dc',-1.1); },4,.9);
  bild('preis_sonne',84,46,x => fl(x,kurve([[4,5],[28,3],[58,5],[79,3],[81,21],[79,38],[52,40],[24,38],[3,40],[5,22]],true,1.1,3),'#c8281f',{sch:5,sx:0,lw:3,wurf:3,wx:1.6}),3);
  // Flächen, die gestreckt werden
  const tab = (x,c) => fl(x,kurve([[5,5],[60,3],[115,4],[118,20],[115,36],[62,37],[5,36],[2,20]],true,1.2,3),c,{sch:4,sx:0,lw:3,wurf:3.4,wx:1.6}); bild('tab_an',122,43,x => tab(x,'#ffcf3a')); bild('tab_aus',122,43,x => tab(x,'#8a5a38'));
  for (const [n,c] of [['gelb','#ffcf3a'],['gruen','#8fd43f'],['grau','#b09a86']]) bild('preis_'+n,134,46,x => schild(x,'',65,20,122,{h:33,n:2,c,d:-.012}));
  for (const [n,c] of [['gelb','#ffcf3a'],['orange','#e08a4a'],['gruen','#7fb04a'],['blau','#6a9ad0'],['holz','#a87444'],['holz2','#94623a']]) bild('brett_'+n,220,60,x => brett(x,108,27,196,44,c,{gelb:4,orange:5,gruen:6,blau:7,holz:8,holz2:9}[n],0));
  for (const [n,w,h,c,s] of [['breit',306,112,'#7a4428',3],['hoch',150,104,'#84492a',5],['hoch2',206,126,'#74402a',8],['flach',330,30,'#7a4428',2],['grau',330,30,'#4a4058',3]]) bild('stufe_'+n,w+14,h+20,x => stufe(x,4,8,w,h,c,s),1.9);
  bild('sims',560,34,x => stufe(x,4,8,546,18,'#6c3a26',3),1.7);
  // ---- Erfolge: zwei Trophäen je Erdstufe. Boden der Trophäe bei y = 76, Mitte bei x = 86 ----
  for (const i of [1,2,3]) bild('erfst'+i,398,60,x => stufe(x,5,9,386,42,'#7a4428',i*4+1),2);
  { const E = TUSCHE({...TB, seiten:{}}), zahn = (x,a,b,h,d,c = '#e9d2a4') => { x.save(); x.translate(a,b); x.rotate(d); fl(x,kurve([[-9,0],[-11,-h*.4],[-3,-h*.8],[9,-h],[4,-h*.6],[9,-h*.2],[9,0]],true,.8,h|0),c,{sch:5,sx:3,wurf:3,lw:3}); x.restore(); };
    const krume = (x,l) => { for (const [a,b,r] of l) fl(x,kurve([[a-r,b],[a-r*.3,b-r],[a+r,b-r*.4],[a+r*.7,b+r*.5],[a-r*.5,b+r*.6]],true,1.4,a|0),'#7a4428',{wurf:2,sch:4,lw:2.6}); };
    const erf = (n,f) => bild('erf_'+n,172,88,f,2.5,.88);
    erf('ei',x => { fl(x,kurve([[46,74],[42,56],[50,50],[56,57],[64,49],[72,57],[80,51],[84,60],[80,75],[63,79]],true,.7,3),'#fff1cf',{sch:6,sx:3,wurf:3,lw:3}); fl(x,kurve([[86,79],[92,70],[104,71],[112,78],[100,81]],true,.8,5),'#fff1cf',{sch:3,wurf:2,lw:2.6}); ameise(x,96,64,.66,{c:'#8a3420',k:-.24}); });
    erf('maul',x => { x.save(); x.translate(92,36); x.rotate(-.62); x.translate(-92,-36); x.drawImage(IMG_DIG,54,-2,72,72); x.restore(); krume(x,[[52,74,9],[72,71,13],[96,72,14],[118,75,8]]); });
    erf('haus',x => { ameise(x,54,75,.62,{c:'#a8432a'}); ameise(x,116,75,.62,{c:'#c08a2a',um:1,p:2}); ameise(x,84,49,.6,{c:'#5a3a46',p:4,k:-.06}); });
    erf('heil',x => { fl(x,kurve([[36,66],[86,60],[136,66],[140,76],[86,82],[32,76]],true,.8,4),'#a8324a',{sch:7,sx:3,wurf:3,lw:3.2}); krone(x,86,40,.84,-.07); });
    erf('boss',x => { zahn(x,58,75,44,-.36); zahn(x,116,75,60,.17); zahn(x,86,77,32,-.05); krume(x,[[74,77,5],[100,78,5]]); });
    erf('duell',x => { zahn(x,54,72,62,.66); x.save(); x.translate(172,0); x.scale(-1,1); zahn(x,54,72,62,.66); x.restore(); fl(x,kurve([[62,24],[86,17],[111,25],[108,54],[86,78],[65,55]],true,1,8),'#c8402f',{sch:8,sx:6,wurf:4,lw:3.4}); x.fillStyle = '#f0a62a'; x.fill(weg(kurve([[86,24],[103,30],[101,51],[86,69]],true,.8,9))); });
    erf('raub',x => { const I = [0,1,2,3,4,5].map(i => IMG_SPL[i]), O = [[48,75,-.5,34],[122,76,.5,34],[70,76,-.16,40],[102,77,.2,40],[86,56,.04,42],[86,80,.7,26]]; O.forEach(([a,b,d,h],i) => { const m = I[i], w = h*m.width/m.height; x.save(); x.translate(a,b); x.rotate(d); x.drawImage(m,-w/2,-h,w,h); x.restore(); }); });
    erf('zahm',x => { fl(x,kurve([[54,75],[50,46],[60,25],[86,20],[112,25],[122,46],[118,75],[86,79]],true,1.2,6),'#b98046',{sch:8,sx:5,wurf:4,lw:3.4}); x.fillStyle = '#e2b472'; x.fill(weg(kurve([[60,70],[57,47],[66,30],[86,26],[106,30],[115,47],[112,70],[86,74]],true,1,7))); const z = Object.keys(NATUR).filter(k => isZ(k) && !isG(k))[4]; TB.tier(x,z,3,86,50,50,-1.57); });
    erf('larve',x => { x.translate(86,77); x.scale(1.14,1.14); for (let i=0;i<5;i++){ const t = i/4, u = -26+t*50, v = -12-S(t*3.1)*17, r = 11+S(t*3.14)*4; fl(x,kurve([[u-r,v],[u,v-r],[u+r,v],[u,v+r]],true,.5,i+2),i === 4 ? '#ffe9a8' : '#ffd766',{wurf:i ? 0 : 2,sch:4,sx:2,lw:2.8}); } x.fillStyle = T; x.beginPath(); x.arc(29,-13,2.6,0,7); x.fill(); });
    erf('linie',x => { for (const [sp,a,b,d,n,st] of [['atta',62,43,-.16,3,2],['oeco',108,42,.12,5,4]]) E.kart(x,sp,a,b,46,{n,name:0,d,st}); });
    erf('hof',x => TB.queen(x,'warrior',84,78,122,0));
    erf('herz',x => { fl(x,kurve([[86,20],[104,5],[124,14],[122,38],[104,60],[86,78],[66,58],[50,38],[50,14],[69,5]],true,1.4,5),'#f2a02a',{sch:9,sx:7,wurf:4,lw:3.8}); strich(x,62,22,70,34,4,'#ffe08a',0); strich(x,88,20,80,42,3); strich(x,80,42,92,56,3); krume(x,[[70,78,6],[104,78,7]]); }); }
  bild('schnur',560,26,x => schnur(x,[[4,4],[270,18],[556,5]],3.4),1.8); bild('ast',560,30,x => { const P = kurve([[2,18],[180,9],[360,17],[556,8]],false,0,4); linie(x,P,17,T,false,2); linie(x,P,11,'#8a5a38',false,2); },1.8);
  bild('wurzel',210,48,x => { const P = kurve([[3,5],[50,32],[100,36],[150,26],[205,6]],false,0,6); linie(x,P,13,T,false,3); linie(x,P,7.6,'#8a5a38',false,3); });
  for (const [n,c,s] of [['a','#a5cc48',3],['b','#e8b84a',4],['c','#ea964a',5]]) bild('blatt_'+n,510,88,x => zettel(x,258,40,456,70,c,s),1.8);
  bild('rabatt',66,46,x => { const r = 21; x.translate(34,21); const P = kurve([[-r*1.28,r*.1],[-r*.7,-r*.62],[r*.1,-r*.82],[r*.8,-r*.5],[r*1.32,-r*.05],[r*.75,r*.55],[0,r*.8],[-r*.75,r*.6]],true,1.6,2); fl(x,P,'#4fae2e',{sch:4,lw:2.8,wurf:3,wx:2,in:y => { y.globalAlpha = .4; for (const k of [-.7,-.2,.3,.75]) for (const m of [-1,1]) strich(y,r*k,0,r*(k+.28),m*r*.7,1.6,'#1f5a18',0); }}); },3);
  bild('haken',60,50,x => { const P = kurve([[10,26],[23,41],[52,6]],false,0,3); linie(x,P,13,T); linie(x,P,7.5,'#fff1d2'); },3);
  const bal = (x,c) => { const P = kurve([[5,5],[80,3],[195,5],[198,12],[195,19],[100,20],[5,19],[2,12]],true,1.2,4); fl(x,P,c,{wurf:0,sch:c === '#3a1a2a' ? 0 : 5,sx:0,lw:3}); }; for (const [n,c] of [['leer','#3a1a2a'],['lila','#a04ae8'],['gelb','#ffb52a'],['pink','#ff5a8a'],['hell','#fff1d2']]) bild('balken_'+n,200,24,x => bal(x,c));
  // Pappkarten je Seltenheit, zwei Bilduntergründe, dazu leerer Platz und große Tafel
  const RS = [0,1,2,3].map(r => Object.keys(NATUR).find(k => NATUR[k].r === r)); RS.forEach((s,r) => ['#e7cf9c','#cfe09a'].forEach((g,i) => bild('karte'+r+(i ? 'b' : ''),110,146,x => kart(x,s,52,70,96,{n:r*2+i+3,name:0,fuss:.13,g:r === 3 && i ? '#d8c8e0' : r === 2 && !i ? '#e6b98a' : g}),2.4)));
  bild('platz',110,146,x => { x.fillStyle = 'rgba(60,28,20,.5)'; x.fill(weg(kurve([[5,7],[54,3],[104,6],[106,72],[104,140],[54,143],[5,140],[3,72]],true,3,5))); },1.6);
  const papp = (x,w,h,c,n) => { const R = mulberry32(n), q = () => (R()-.5)*5, E = [[9,4],[w*.4,5],[w-12,4],[w-5,12],[w-6,h*.5],[w-5,h-14],[w-13,h-7],[w*.5,h-6],[10,h-7],[4,h-14],[5,h*.5],[4,11]].map(p => [p[0]+q()*.5,p[1]+q()*.5]); fl(x,E.flatMap((p,i) => { const z = E[(i+1)%E.length]; return [0,.33,.66].map(t => [p[0]+(z[0]-p[0])*t,p[1]+(z[1]-p[1])*t]); }),c,{sch:7,sx:0,lw:4,wurf:5,wx:3}); };
  bild('tafel',300,240,x => { papp(x,292,230,'#e7cf9c',4); x.globalAlpha = .5; for (let i=0;i<5;i++) strich(x,20+i*8,30+i*42,270-i*9,32+i*41,1.3,'#c9a96c',0); },1.9,.84);
  return out; },nur);
let g = 0; for (const n in o){ const d = Buffer.from(o[n].split(',')[1],'base64'); g += d.length; writeFileSync(D+'assets/tu/'+n+'.webp',d); } console.log(Object.keys(o).length+' Bilder, '+Math.round(g/1024)+' KB'); await b.close();
