// Knopf-Symbole „Das Ding selbst“, wie von Hand getuscht: flache Farbe, ein harter Schatten, Linie mal dick, mal dünn.
// Alles 100 x 100 mit Mitte 0,0. Farben stammen aus einer gemeinsamen Palette.
const SYM9 = (() => {
const K='#1d0d08', C={erde:'#d9a866',gras:'#9dbb52',him:'#a9cdc6',rot:'#d8704a',creme:'#ecd2a0',holz:'#9a6438',stein:'#b9ab98',rost:'#c0492b',gelb:'#edb13a',mint:'#86d6a4',blau:'#4c7899',weiss:'#fbefd6',laub:'#5f8c35',beere:'#bf3350',lehm:'#a5623a'};
const P=d=>new Path2D(d), mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// Form: Tusche unten rechts dicker, Schatten als harte Sichel
const f=(x,p,c,o={})=>{const w=o.w||3.6,s=o.s??5;x.lineJoin=x.lineCap='round';x.strokeStyle=K;x.save();x.translate(.9,1.3);x.lineWidth=w*1.9;x.stroke(p);x.restore();x.lineWidth=w*1.5;x.stroke(p);x.fillStyle=s?mix(c,'#5a1c2a',.36):c;x.fill(p);if(s){x.save();x.clip(p);x.translate(-s*.75,-s);x.fillStyle=c;x.fill(p);x.restore();}};
const l=(x,d,c=K,w=2.8)=>{x.lineCap=x.lineJoin='round';x.strokeStyle=c;x.lineWidth=w;x.stroke(P(d));};
const an=(x,a,b,r,q,g)=>{x.save();x.translate(a,b);x.rotate(r||0);x.scale(q||1,Math.abs(q||1));g();x.restore();};
const zweig=(x,L=1)=>{f(x,P(`M-4 ${-50*L}C-1 ${-53*L} 4 ${-52*L} 5 ${-49*L}C3 ${-30*L} 6 -14 4 8L-4 8C-6 -10 -2 -28 -4 ${-50*L}Z`),C.holz,{s:3});l(x,`M1 ${-40*L}C0 ${-32*L} 2 ${-28*L} 1 -20`,K,1.8);f(x,P(`M4 ${-34*L}C9 ${-36*L} 10 ${-41*L} 13 ${-42*L}C15 ${-39*L} 11 ${-30*L} 4 ${-28*L}`),C.holz,{s:0,w:2.8});};
const bast=(x,y,b=9)=>{f(x,P(`M${-b} ${y-6}C-3 ${y-9} 3 ${y-4} ${b} ${y-7}L${b+1} ${y+6}C3 ${y+9} -3 ${y+4} ${-b-1} ${y+7}Z`),C.gelb,{s:0,w:2.8});l(x,`M${-b+1} ${y+1}L${b-3} ${y-5}M${-b+4} ${y+5}L${b-1} ${y}`,K,2);};
const blatt=(x,a,b,r,q,c=C.laub)=>an(x,a,b,r,q,()=>{f(x,P('M0 0C-13 -8 -13 -24 1 -36C13 -23 12 -8 0 0Z'),c,{s:4});l(x,'M0 2C1 -10 0 -18 1 -27M0 -9L-5 -14M1 -15L6 -20',K,2);});
const tropf=(x,a,b,q,r=0)=>an(x,a,b,r,q,()=>{f(x,P('M1 -17C8 -7 13 0 12 7C11 15 5 18 -1 18C-8 17 -13 12 -12 5C-11 -2 -4 -8 1 -17Z'),C.mint,{s:4});});
const klump=(x,a,b,q,c,n=0)=>an(x,a,b,n*1.3,q,()=>f(x,P('M-12 -6C-9 -13 0 -14 7 -11C14 -8 15 2 12 8C8 14 -4 14 -10 10C-16 6 -15 0 -12 -6Z'),c,{s:4}));
// Ameise von der Seite
const ameise=(x,a,b,q,c,o={})=>an(x,a,b,o.r||0,1,()=>{x.scale(o.um?-q:q,q);const B=o.b||['M-7 6L-19 16L-23 32','M0 8L-2 20L-5 32','M7 6L17 17L21 32'];for(const d of B)l(x,d,K,9);for(const d of B)l(x,d,mix(c,'#5a1c2a',.3),3.6);
 f(x,P('M-14 1C-20 -13 -42 -17 -49 -3C-52 10 -40 19 -28 16C-19 14 -13 9 -14 1Z'),c,{s:6,w:3.4});l(x,'M-34 -12C-29 -5 -29 6 -33 15M-24 -9C-20 -3 -20 4 -22 11',K,2.4);f(x,P('M-13 0C-11 -9 7 -11 12 -3C14 6 6 12 -3 11C-10 10 -14 6 -13 0Z'),c,{s:4,w:3.4});
 const H=['M27 -19L31 -36L47 -42','M21 -19L20 -36L33 -48'];for(const d of H)l(x,d,K,8);for(const d of H)l(x,d,c,3);
 f(x,P('M38 4C48 2 53 8 50 17C46 12 42 11 37 12Z'),C.gelb,{s:0,w:3});f(x,P('M10 -4C11 -18 25 -24 36 -17C46 -10 45 6 36 12C25 17 11 10 10 -4Z'),c,{s:5,w:3.4});
 if(o.tot)l(x,'M23 -9L33 1M33 -9L23 1',K,3.6);else{x.fillStyle=K;x.beginPath();x.ellipse(31,-5,4,6,.15,0,7);x.fill();}});
const pfeil=(x,a,b,r,q)=>an(x,a,b,r,q,()=>f(x,P('M1 -25C8 -17 15 -11 21 -3C17 -1 12 -1 8 -1C7 8 9 14 8 22C3 24 -4 24 -8 22C-7 13 -8 7 -8 -1C-13 0 -17 0 -21 -2C-15 -9 -7 -17 1 -25Z'),C.gelb,{s:5}));
const huegel=x=>{f(x,P('M-43 27C-34 21 -29 7 -20 -3C-14 -9 -8 -10 0 -10C9 -10 15 -8 21 -1C30 9 35 21 44 27C30 37 -28 37 -43 27Z'),C.lehm,{s:7});l(x,'M-28 22L-23 19M-22 11L-18 9M27 14L31 17M18 27L23 26M-8 30L-3 31',K,2.6);f(x,P('M-15 -8C-12 -14 12 -15 15 -8C13 -1 -12 -1 -15 -8Z'),'#3a190e',{s:0,w:3});};
const spur=(x,ds)=>{for(const d of ds){l(x,d,K,21);x.save();x.translate(1,1.6);l(x,d,K,21);x.restore();}for(const d of ds){l(x,d,mix(C.mint,'#5a1c2a',.3),14.5);x.save();x.translate(-1.4,-2.2);l(x,d,C.mint,10.5);x.restore();}};
// Ameisenkopf von vorn: Dreieck mit breiter Stirn, Augen außen, Kiefer unten
const kopf=(x,a,b,q,c,o={})=>an(x,a,b,o.r||0,q,()=>{const H=['M-11 -17L-21 -36L-40 -29','M12 -17L24 -36L40 -27'];for(const d of H)l(x,d,K,10.5);for(const d of H)l(x,d,c,4.4);
 for(const s of[-1,1]){x.save();x.scale(s,1);f(x,P('M17 20C31 27 28 44 5 47C12 40 11 34 3 29Z'),C.gelb,{s:0,w:3});x.restore();}
 f(x,P('M-34 -4C-35 -18 -21 -25 -11 -23C-4 -21 4 -21 11 -23C23 -25 36 -17 34 -2C33 12 22 31 1 33C-20 32 -32 13 -34 -4Z'),c,{s:8});
 if(o.tot)l(x,'M-24 -7L-10 8M-10 -7L-24 8M10 -7L24 8M24 -7L10 8',K,5.2);else for(const s of[-1,1]){x.fillStyle=K;x.beginPath();x.ellipse(s*19,-2,6.4,9,s*.3,0,7);x.fill();if(o.boese)l(x,`M${s*28} -17L${s*9} -9`,K,4.6);else{x.fillStyle=C.weiss;x.beginPath();x.ellipse(s*19-2,-6,2.2,2.8,0,0,7);x.fill();}}
 l(x,o.tot?'M-7 20L8 20':'M-6 19C-2 22 3 22 7 19',K,3);});
const D=[
['Graben','erde',x=>an(x,-1,-1,.55,1,()=>{zweig(x,1.02);f(x,P('M-17 6C-8 1 9 0 17 5C21 20 14 37 1 49C-14 38 -21 22 -17 6Z'),C.stein,{s:7});l(x,'M-6 18L-2 28M7 14L5 20',K,2.4);bast(x,3,10);})],
['Bauen','erde',x=>an(x,2,4,-.62,1,()=>{an(x,0,30,0,1,()=>zweig(x,1.05));f(x,P('M-27 -31C-20 -40 12 -41 26 -34C31 -27 30 -15 25 -9C10 -4 -17 -5 -26 -11C-31 -17 -32 -25 -27 -31Z'),C.stein,{s:7});l(x,'M-20 -25L-14 -18M18 -30L20 -24',K,2.4);f(x,P('M-9 -40L8 -40L9 -4L-8 -4Z'),C.gelb,{s:0,w:2.8});l(x,'M-7 -30L7 -37M-7 -19L8 -27M-6 -9L8 -16',K,2);})],
['Futter holen','gras',x=>{const B=[[-15,-9],[3,-12],[19,-8],[-21,7],[-4,5],[13,7],[-13,21],[5,22],[-3,36]];for(const [a,b] of B)an(x,a,b,a*.04,.82,()=>f(x,P('M-11 -5C-8 -12 6 -13 11 -5C14 4 8 12 0 12C-9 12 -14 4 -11 -5Z'),C.beere,{s:5}));blatt(x,-3,-17,-1.05,.82);blatt(x,3,-17,1,.8);blatt(x,0,-17,-.05,.8);}],
['Duftspur','gras',x=>{spur(x,['M-47 34C-20 40 -26 8 -2 6C22 4 14 -28 44 -34']);tropf(x,-27,-12,.72,.2);tropf(x,-6,-30,.5,.2);tropf(x,29,17,.8,.2);}],
['Löschen','gras',x=>{spur(x,['M-47 34C-38 36 -31 31 -27 24','M27 -23C32 -29 37 -32 44 -34']);for(const d of['M-26 -25C-19 -31 -12 -26 0 -13C9 -2 19 9 28 20C27 28 20 31 14 29C5 18 -6 6 -15 -4C-23 -12 -29 -19 -26 -25Z','M27 -23C20 -29 12 -25 1 -13C-9 -1 -20 12 -27 22C-26 29 -19 31 -13 28C-4 16 7 5 16 -5C24 -12 30 -18 27 -23Z'])f(x,P(d),C.rost,{s:4});}],
['Nach oben','him',x=>{an(x,0,8,0,1,()=>huegel(x));pfeil(x,0,-20,0,1.12);}],
['Ins Nest','him',x=>{an(x,0,8,0,1,()=>huegel(x));pfeil(x,0,-24,3.14,1.12);}],
['Brut','creme',x=>{for(const [a,b,r] of[[-17,-8,-.4],[16,-9,.4],[0,-15,.05]])an(x,a,b,r,1,()=>{f(x,P('M0 -21C10 -20 14 -6 13 4C11 15 5 18 -1 18C-9 17 -14 11 -13 2C-12 -8 -7 -21 0 -21Z'),C.weiss,{s:5});});f(x,P('M-40 0C-26 6 26 6 41 -1C40 22 24 37 1 37C-23 37 -39 21 -40 0Z'),C.lehm,{s:8});l(x,'M-28 14L-21 17M-10 24L-3 25M18 17L25 14',K,2.6);}],
['Vorrat','creme',x=>{klump(x,-1,-21,1.25,C.gelb);klump(x,-19,-1,1.2,'#d98f35',1);klump(x,18,-2,1.25,'#c98a4a',2);klump(x,-32,21,1.15,C.gelb,3);klump(x,33,20,1.2,'#d98f35',1);klump(x,0,18,1.5,C.beere,4);for(const [a,b] of[[-2,-24],[3,-18],[19,-6],[14,1],[-22,-4],[-33,18],[34,16],[-7,13],[4,17],[0,25]])l(x,`M${a} ${b}l2.4 1.4`,K,2.6);}],
['Königin','creme',x=>{kopf(x,0,8,1.02,'#9c4230');for(const [a,b,c] of[[-23,-14,C.weiss],[24,-14,C.weiss],[-9,-18,C.gelb],[9,-19,C.beere]])an(x,a,b,a*.02,1.12,()=>{f(x,P('M0 -10C4 -14 10 -9 7 -4C13 -3 12 5 6 5C6 11 -2 12 -4 7C-10 9 -13 1 -8 -2C-12 -8 -5 -13 0 -10Z'),c,{s:0,w:2.6});x.fillStyle=c===C.gelb?C.rost:C.gelb;x.beginPath();x.arc(-1,-1,2.8,0,7);x.fill();});}],
['Volk','creme',x=>{ameise(x,14,-23,.52,mix(C.rost,C.creme,.35));ameise(x,-14,-6,.62,mix(C.rost,C.creme,.18));ameise(x,3,17,.82,C.rost);}],
['Spähen','him',x=>{f(x,P('M-41 1C-27 -21 21 -25 41 -2C25 22 -23 25 -41 1Z'),C.weiss,{s:6});f(x,P('M-15 -2C-14 -14 -4 -18 4 -16C14 -13 17 -5 15 3C12 13 3 16 -5 14C-12 11 -16 6 -15 -2Z'),C.gelb,{s:0,w:3});x.fillStyle=K;x.beginPath();x.ellipse(0,-1,7,9.5,.1,0,7);x.fill();for(const [a,b,r,q] of[[-34,42,-.35,1],[-14,45,-.05,.8],[13,45,.12,.85],[34,42,.4,1]])blatt(x,a,b,r,q);}],
['Wache','rot',x=>{f(x,P('M1 -45C11 -37 25 -35 36 -37C40 -10 31 27 2 47C-28 29 -40 -8 -36 -36C-24 -34 -10 -36 1 -45Z'),C.lehm,{s:9,w:4});l(x,'M1 -40C0 -14 2 16 1 40M-34 -12C-20 -5 -10 -4 0 -5M35 -13C22 -6 12 -4 2 -5M-27 12C-17 17 -9 18 0 17M29 11C19 17 10 18 2 17',K,3);}],
['Angriff','rot',x=>{f(x,P('M-16 -40C-4 -47 8 -33 20 -36C28 -37 34 -41 41 -41C35 -31 35 -25 40 -14C28 -11 21 -17 11 -13C2 -9 -7 -8 -17 -12Z'),C.rost,{s:7});l(x,'M-10 -26C4 -30 16 -25 28 -27',K,2.2);an(x,-19,33,-.03,1,()=>zweig(x,1.62));f(x,P('M-44 36C-36 24 -27 22 -17 23C-4 22 8 27 16 37C-2 43 -28 43 -44 36Z'),C.lehm,{s:5});l(x,'M-27 33L-22 31M-6 34L-1 35',K,2.4);}],
['Duell','rot',x=>{kopf(x,-25,-7,.74,C.rost,{r:.12,boese:1});kopf(x,25,-7,.74,C.blau,{r:-.12,boese:1});an(x,0,31,-.06,1,()=>{const V='M-23 -13L-14 13L-6 -12M20 -9C14 -15 5 -12 7 -5C9 2 20 0 19 7C17 14 8 13 4 8';l(x,V,K,17);l(x,V,C.weiss,7);});}],
['Gefallene','stein',x=>kopf(x,0,4,1.08,'#9c8d80',{tot:1})]];
// Knopf: aus einem Aststück geschnitten, nie ganz rund, das Ding steht über den Rand
const RAND=P('M-6 -46C14 -50 37 -38 44 -17C50 4 43 31 23 42C4 51 -24 48 -38 31C-50 15 -50 -10 -39 -27C-31 -38 -19 -44 -6 -46Z'), FELD=P('M-5 -38C12 -41 31 -31 36 -14C41 4 35 25 19 34C3 41 -19 39 -31 26C-41 13 -41 -8 -32 -22C-26 -31 -16 -36 -5 -38Z');
const knopf=(i,px,o={})=>{const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.translate(px/2,px/2);x.scale(px/116,px/116);const [,g,z]=D[i];x.save();x.rotate(i*2.4);f(x,RAND,o.an?C.gelb:'#7d4d2b',{s:0,w:3.4});x.fillStyle=K;x.fill(FELD);x.save();x.clip(FELD);x.fillStyle=C[g];x.fill(FELD);x.restore();x.restore();x.save();x.scale(.8,.8);z(x);x.restore();return c;};
return {D,knopf};})();
function blatt9(x,W,H){const Z=(t,a,b,s,c='#fbefd6',al='center')=>{x.font='900 '+s+'px '+getComputedStyle(document.body).fontFamily;x.textAlign=al;x.fillStyle=c;x.fillText(t,a,b);};x.fillStyle='#4a2a19';x.fillRect(0,0,W,H);SYM9.D.forEach((q,i)=>{const a=58+(i%8)*104,b=62+(i>>3)*128;x.drawImage(SYM9.knopf(i,300),a-50,b-50,100,100);Z(q[0],a,b+63,12.5);x.drawImage(SYM9.knopf(i,132),10+i*52,272,46,46);});}
