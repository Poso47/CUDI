// Dialog der 3D-Filme: hier stehen die Sätze. Legt jede Sprechblase so, dass sie dem Kopf folgt, aber weder Gesichter noch Treffer noch den Knopf „Überspringen“ verdeckt.
// node tools/blasen-legen.mjs <Ordner mit den Tabellen aus tools/natur3d/kopfspur.py>   schreibt src/js/07ia-filmblasen-tab.js
// Hat sich eine Kamera oder Bewegung geändert: kopfspur.py für diese Szene neu laufen lassen, dann dieses Skript.
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import url from 'url';
const pw = createRequire(import.meta.url)('playwright'), D = process.argv[2], WZ = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'..'), W = 1280, H = 590;
const SZ = {teil1:[['neu_1',0],['neu_2',6.5833],['neu_3',13.375],['neu_4',19.875],['neu_5',26.2917],['neu_6',37.2917],['anfang_anklage',45.2917],['neu_7',52.7917],['anfang_marsch',59.2083],['anfang_schlacht',65.2083],['kreis',77.5]],teil2:[['rettung',0],['flucht',19.21],['hoehle',30.21]],teil3:[['hoehle',-914/24]]};
// [von, bis, Figur im Bild (Name aus kopfspur oder Anfang davon), Art der Blase, Text mit | als Zeilenumbruch, 'r' = Blase muss rechts vom Mund stehen]. Art: K Karmina, L Lavinia, N Nyxara, a Ameise, b Biene, s Spinne
const DIALOG = {teil1:[
 [0.70,2.20,'ameise0','a','Komm mir|nicht zu nah.'],
 [2.30,3.70,'spinne0','s','Ich bin satt.|Noch.'],
 [8.93,10.33,'biene0','b','Iss. Sonst|frieren wir alle.'],
 [10.88,12.58,'spinne','s','Das hält.|Ein Leben lang.'],
 [13.78,15.28,'Karmina','K','Ich traue|euch nicht.'],
 [15.88,16.98,'Lavinia','L','Wir Euch auch nicht.'],
 [17.12,18.52,'Karmina','K','Keine rührt es|allein an.'],
 [18.62,19.68,'Nyxara','N','Nie.'],
 [29.29,30.79,'ameise','a','Grabt! Holt es|da raus!'],
 [31.24,32.69,'biene','b','Fächelt!|Pustet es aus!'],
 [33.89,35.29,'spinne','s','Zieht!|Fester!'],
 [43.79,45.19,'Karmina','K','Was habt ihr|getan?'],
 [45.37,47.12,'Karmina','K','Die Bienen|waren es!'],
 [47.82,49.37,'Lavinia','L','Wir? Fragt doch|die Spinnen!'],
 [49.37,50.17,'Nyxara','N','Nein.'],
 [50.32,52.57,'Nyxara','N','Ameisen graben.|Bäume fallen um.'],
 [56.29,57.49,'ameise2','a','Das ist unserer.'],
 [57.64,58.99,'spinne0','s','Nicht mehr lange.'],
 [60.19,61.99,'ameise','a','Für Karmina!|Und fürs Essen!'],
 [62.34,63.74,'spinne','s','Ameisen schreien|immer.'],
 [63.79,65.14,'biene','b','Dann summen wir|lauter!'],
 [66.79,68.39,'ameiseA','a','Gib das Essen her!'],
 [68.44,69.84,'spinneA','s','Du bist|das Essen.'],
 [70.04,71.34,'ameiseB','a','Mein Bein!'],
 [71.39,72.99,'spinneB','s','Du hast|noch fünf.'],
 [74.74,76.39,'Karmina','K','Genug. Das machen|wir selbst.','r'],
 [77.19,78.69,'Karmina','K','Wer zuckt, verliert!'],
 [78.79,80.24,'Nyxara','N','Ich zucke nie.'],
 [81.74,83.19,'Karmina','K','Spring ruhig.|Ich warte.'],
 [84.04,85.44,'Nyxara','N','Der Baum stand|im Weg.'],
 [86.49,88.04,'Karmina','K','Du auch.'],
 [90.59,93.14,'Lavinia','L','Haltung, meine Damen!|Man stirbt aufrecht.']],
 teil2:[[.75,2.5,'Karmina','K','Keinen Schritt zurück.'],[4.5,6.15,'Nyxara','N','Fühler ab.|Ich zähle mit.','r'],[7.65,9.0,'Karmina','K','Ich habe noch drei!'],[9.1,10.65,'Nyxara','N','Gleich nicht mehr.'],
 [11.4,13.3,'Lavinia','L','Eine Königin fällt|nicht im Dreck!'],[13.4,14.9,'Nyxara','N','Du störst.'],[16.3,18.8,'Karmina','K','Ich hole mir|die Beine zurück.'],
 [19.45,21.35,'Karmina','K','Ich fliehe nicht.|Ich gehe schnell.'],[23.3,24.85,'Karmina','K','Mein letzter Bissen.|Meiner.'],
 [34.4,36.4,'Karmina','K','Noch nicht.|Erst du.'],[44.7,46.7,'Karmina','K','Da bist du ja.|Klein und hungrig.'],[46.9,49.2,'Karmina','K','Ich habe nur noch mich.|Also iss.']],
 teil3:[[24.7,26.8,'Junge','j','Und wer|bin ich?']]};
const TREFFER = {teil1:[78.80,80.53,81.65,83.32,84.24,85.36,86.34,88.16,90.14],teil2:[.5,3.34,4.28,6.24,7.38,8.65,11.17,12.4,14.5],teil3:[]};
const B = await pw.chromium.launch(), p = await B.newPage(), schrift = fs.readFileSync(path.join(WZ,'assets/fonts/grandstander-latin-700-normal.woff2')).toString('base64');
const breit = await p.evaluate(async ([s,T]) => { const f = new FontFace('Gr','url(data:font/woff2;base64,'+s+')',{weight:'700'}); document.fonts.add(await f.load()); const x = document.createElement('canvas').getContext('2d'); x.font = '700 37px Gr'; return T.map(t => Math.max(...t.split('|').map(q => x.measureText(q).width))); },[schrift,Object.values(DIALOG).flat().map(d => d[4])]); await B.close();
const roh = {}, lade = n => roh[n] ||= JSON.parse(fs.readFileSync(path.join(D,n+'.json')));
const bei = (film,t) => { const S = SZ[film]; let i = S.length-1; while (i && t < S[i][1]) i--; const b = lade(S[i][0]).bilder, x = Math.max(0,Math.min(b.length-1,(t-S[i][1])*10)), a = Math.floor(x+1e-6), c = Math.min(b.length-1,a+1), u = x-a, K = {}; for (const n in b[a].k){ const A = b[a].k[n], C = b[c].k[n]; K[n] = C && Math.abs(A[0]-C[0]) < .25 ? A.map((v,j) => v+(C[j]-v)*u) : A; } return K; };
const kasten = k => [k[2]*W,k[3]*H,k[4]*W,k[5]*H], ueber = (a,b) => Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
let nr = 0, aus = {}; const klemm = (v,a,b) => Math.max(a,Math.min(b,v));
for (const film in DIALOG){ aus[film] = []; for (const [von,bis,wer,art,tx,seite] of DIALOG[film]){
  const n = tx.split('|').length, w = Math.round(breit[nr++]+(art === 'L' ? 88 : art === 'K' || art === 'j' ? 72 : 84)), h = Math.round(n*41+(art === 'L' ? 58 : art === 'K' || art === 'j' ? 44 : 52)), T = []; for (let t = von; t < bis+.05; t += .1) T.push(Math.min(t,bis));
  const Ks = T.map(t => bei(film,t)), alle = [...new Set(Ks.flatMap(k => Object.keys(k)))].filter(q => q === wer || (wer === wer.toLowerCase() && q.startsWith(wer)));
  const note = q => Ks.reduce((s,k) => { const v = k[q]; if (!v) return s-1; const drin = v[0] > .04 && v[0] < .96 && v[1] > .05 && v[1] < .92; return s+(drin ? Math.min(.12,v[4]-v[2])*8 : -1); },0)/T.length; alle.sort((a,b) => note(b)-note(a)); const N = alle[0]; if (!N){ console.log('FEHLT',film,von,wer); continue; }
  let M = Ks.map(k => k[N]); for (let i = 0; i < M.length; i++) if (!M[i]) M[i] = M.slice(0,i).reverse().find(q => q) || M.find(q => q); const sprung = Math.max(...M.map((m,i) => i ? Math.hypot(m[0]-M[i-1][0],(m[1]-M[i-1][1])*.46) : 0));
  const glatt = j => M.map((_,i) => { let s = 0,g = 0; for (let d = -3; d <= 3; d++){ const q = M[klemm(i+d,0,M.length-1)], e = Math.exp(-d*d/4); s += q[j]*e; g += e; } return s/g; }), mx = glatt(0).map(v => klemm(v*W,14,W-14)), my = glatt(1).map(v => v*H), mi = M.length>>1;
  const Ge = Ks.map((k,i) => { const L = Object.entries(k).filter(([q,v]) => v[4]-v[2] > .028 || q === N).map(([q,v]) => { const r = kasten(v), pq = /^[KLNJ]/.test(q); return [r,(pq ? 14 : 5)*(q === N ? 1.6 : 1)]; }); const hit = TREFFER[film].some(z => Math.abs(z-T[i]) < .3); if (hit && k.Karmina && k.Nyxara){ const a = (k.Karmina[0]+k.Nyxara[0])/2*W, b = (k.Karmina[1]+k.Nyxara[1])/2*H; L.push([[a-90,b-70,a+90,b+70],12]); } return L; });
  let best = [1e9]; const X0 = 78+w/2, X1 = W-78-w/2, Y0 = 20+h/2, Y1 = 500-h/2;
  for (const f of [0,.35,.8]) for (let cx = X0; cx <= X1; cx += 24) for (let cy = Y0; cy <= Y1; cy += 22){ let s = 0; const P = []; if (seite === 'r' && cx-w/2 < mx[mi]-30) continue;
    for (let i = 0; i < T.length; i++){ const x = klemm(cx+(mx[i]-mx[mi])*f,X0,X1), y = klemm(cy+(my[i]-my[mi])*f,Y0,Y1), r = [x-w/2-8,y-h/2-8,x+w/2+8,y+h/2+8]; P.push([x,y]);
      for (const [g,ge] of Ge[i]) s += ge*ueber(r,g)/Math.max(900,(g[2]-g[0])*(g[3]-g[1])); s += ueber(r,[985,0,1280,126])/2000; for (const v of aus[film]) if (T[i] < v.bis && T[i] >= v.von) s += ueber(r,v.rechteck)/500;
      const dx = Math.max(r[0]-mx[i],0,mx[i]-r[2]), dy = Math.max(r[1]-my[i],0,my[i]-r[3]), d = Math.hypot(dx,dy); for (const [q,v] of Object.entries(Ks[i])) if (q !== N && v[4]-v[2] > .028){ const g = kasten(v), nx = klemm(mx[i],r[0],r[2]), ny = klemm(my[i],r[1],r[3]), a = nx, b = ny; for (const u of [.15,.4,.65,.85]) if (a+(mx[i]-a)*u > g[0]-16 && a+(mx[i]-a)*u < g[2]+16 && b+(my[i]-b)*u > g[1]-16 && b+(my[i]-b)*u < g[3]+16) s += .9; const e = Math.hypot(Math.max(r[0]-v[0]*W,0,v[0]*W-r[2]),Math.max(r[1]-v[1]*H,0,v[1]*H-r[3])); if (e < d) s += .8*Math.min(1,(d-e)/50); }
      s += d < 34 ? 1.5*(34-d)/34 : d > 90 ? (d-90)/170 : 0; s += Math.max(0,y-my[i])/260; if (i) s += Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])/160; }
    s /= T.length; if (s < best[0]) best = [s,P]; }
  const P = best[1], S = []; for (let i = 0; i < T.length; i += (i+3 < T.length || i === T.length-1 ? 3 : T.length-1-i)) S.push([+T[i].toFixed(2),mx[i],my[i],P[i][0],P[i][1]].map((v,j) => j ? Math.round(v) : v));
  const g = Ks.map((k,i) => { const r = [P[i][0]-w/2,P[i][1]-h/2,P[i][0]+w/2,P[i][1]+h/2]; return Math.max(0,...Object.entries(k).filter(([,v]) => v[4]-v[2] > .028).map(([,v]) => ueber(r,kasten(v))/((v[4]-v[2])*W*(v[5]-v[3])*H))); });
  console.log(film,von.toFixed(1),(bis-von).toFixed(2)+'s',N.padEnd(10),'Güte',best[0].toFixed(2),'verdeckt höchstens',Math.round(100*Math.max(...g))+'%','Mund',S[0].slice(1,3).join(','),'>',S.at(-1).slice(1,3).join(','),sprung > .06 ? 'SPRUNG '+sprung.toFixed(2) : '',note(N) < .15 ? 'KAUM IM BILD '+note(N).toFixed(2) : '',tx);
  aus[film].push({von,bis,art,w,h,tx,S,rechteck:[P.at(-1)[0]-w/2,P.at(-1)[1]-h/2,P.at(-1)[0]+w/2,P.at(-1)[1]+h/2]}); } }
fs.writeFileSync(path.join(WZ,'src/js/07ia-filmblasen-tab.js'),'// Erzeugt von tools/blasen-legen.mjs, nicht von Hand ändern. Je Satz: [von, bis, Art, Breite, Höhe, Text, Stützstellen Zeit/Mund x/Mund y/Blase x/Blase y in 1280 × 590]\nconst FILMBLASEN = {\n'+Object.entries(aus).map(([f,L]) => ' '+f+':[\n'+L.map(l => '  '+JSON.stringify([l.von,l.bis,l.art,l.w,l.h,l.tx,l.S.flat()])).join(',\n')+']').join(',\n')+'};\n');
