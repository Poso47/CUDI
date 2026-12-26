// Schlachtfeld der Belagerung: feste Orte am Rand, flache Dinge auf dem Weg, Kampfbahn frei. 2600 x 900 wie im Spiel
window.schlachtfeld=(S=1.25)=>{const {sin,cos,PI,max,min,hypot}=Math,FW=2600,FH=900,R=mulberry32(77),Q=KW.zeug;
 const L=[{x:300,y:450},{x:2300,y:450}];for(let i=0;i<=34;i++){const x=300+i*2000/34,m=Math.abs(x-1300);L.push({x,y:446+sin(x*.0062)*16+(i%2?-20:20)});if(m<260&&i%2)L.push({x,y:486});}
 const alt={W:G.W,H:G.H,biome:G.biome,seasons:G.seasons,rocks:G.rocks,sites:G.sites,seed:G.opts.seed,col:G.colonies,bg:G.bg};Object.assign(G,{W:FW,H:FH,biome:'meadow',seasons:false,rocks:[],sites:L,colonies:[]});G.opts.seed=55;G.bg=null;
 (0,eval)('('+renderBackground.toString().replace('pxScale()',S).replace('GW*GH/52000','0').replace('seed)*.72','seed)*.9').replace('seed+1)*.28','seed+1)*.1')+')')();const bg=G.bg,x=bg.getContext('2d');Object.assign(G,{W:alt.W,H:alt.H,biome:alt.biome,seasons:alt.seasons,rocks:alt.rocks,sites:alt.sites,colonies:alt.col,bg:alt.bg});G.opts.seed=alt.seed;
 // Rand der offenen Erde aus dem Bild lesen: oben und unten je Spalte
 const [k,kx]=mkCv(FW/10,FH/10);kx.drawImage(bg,0,0,FW/10,FH/10);const D=kx.getImageData(0,0,FW/10,FH/10).data,erde=(a,b)=>{const i=((max(0,min(FH/10-1,b/10|0)))*(FW/10)+max(0,min(FW/10-1,a/10|0)))*4;return D[i]>D[i+1]+14;};
 const rand=(a,r)=>{let b=450;while(b>20&&b<880&&(erde(a,b)||erde(a,b+r*24)))b+=r*8;return b;};const W=WELT.meadow,P=[];
 const obe=(a,w)=>{let m=900;for(let i=-3;i<=3;i++)m=min(m,rand(a+i*w*.17,-1));return m;},unt=(a,w)=>{let m=0;for(let i=-3;i<=3;i++)m=max(m,rand(a+i*w*.17,1));return m;};
 // stell: Fuß steht im Gras, oben knapp über dem Weg, unten so tief, dass nichts in den Weg ragt
 const HO={farns:.72,buschs:.8,stumpf:.74,stein:.6,pilz:.8,ast:.42,blume:.72,beere:.6,nuss:.6};
 const stell=(n,arg,a,seite,w,ab=0,um=0)=>{const b=seite<0?obe(a,w)-6-ab:unt(a,w)+w*(HO[n]||.7)+8+ab;P.push([b,n,arg,a,b,w,um]);};
 const ST=['#8f8c8a','#6fa83a'],AST=['#94622f','#6fb23a'],STU=['#94622f','#6fa83a'],FA=['#5f9f36','#73b440'],F2=['#4a8a34','#62a43c'],BU=['#4f8f2e','#c22a4c'],PI1=['#cf2f26'],PI2=['#b5702f'],WE=['#f6f0e6'],RO=['#ff8ac0'],BL=['#8f86ff','#ffd23a'];
 // 1 Farnhain am linken Nest · 2 Pilzkreis am alten Stumpf · 3 Steintor · 4 Blütenmulde · 5 umgestürzter Ast · 6 Beerenhecke am rechten Nest
 stell('farns',FA,120,-1,118);stell('farns',F2,205,-1,92,16,1);stell('blume',WE,268,-1,40,2);stell('pilz',PI2,60,1,50);stell('farns',F2,140,1,104,4);stell('blume',RO,214,1,42);stell('blume',WE,250,1,34,10);
 stell('stumpf',STU,560,-1,138,8);stell('pilz',PI1,472,-1,60);stell('pilz',PI1,648,-1,52,4,1);stell('pilz',PI1,440,-1,38,14);stell('farns',FA,650,-1,86,44);
 stell('ast',AST,520,1,156,2);stell('blume',BL,430,1,40);stell('blume',BL,632,1,36,6);
 stell('stein',ST,905,-1,132);stell('stein',ST,990,-1,78,2,1);stell('farns',F2,806,-1,84,4);stell('blume',WE,1050,-1,36);stell('stein',ST,860,1,118,0,1);stell('stein',ST,782,1,66,6);stell('buschs',BU,945,1,96,12);
 for(const [a,c,w,ab] of[[1180,RO,44,0],[1224,WE,40,16],[1262,BL,42,0],[1310,RO,38,14],[1352,WE,46,0],[1404,BL,36,8]])stell('blume',c,a,-1,w,ab);stell('buschs',BU,1108,-1,100,4);stell('farns',FA,1455,-1,92,2);
 stell('farns',FA,1180,1,92);stell('pilz',PI2,1262,1,48,4);stell('stein',ST,1335,1,74,0);stell('blume',WE,1400,1,38,4);stell('blume',RO,1436,1,34,12);
 stell('ast',AST,1660,-1,166,4,1);stell('pilz',PI1,1560,-1,48);stell('farns',F2,1822,-1,92,4);stell('stein',ST,1600,1,104,0);stell('stein',ST,1676,1,60,8,1);stell('farns',FA,1525,1,80,6);
 stell('stumpf',STU,1900,1,128,2,1);stell('pilz',PI1,1994,1,54);stell('pilz',PI1,1822,1,44,8);stell('stein',ST,1950,-1,96);stell('blume',BL,2024,-1,40);stell('blume',WE,2060,-1,34,10);
 stell('buschs',BU,2230,-1,120);stell('buschs',BU,2325,-1,92,10,1);stell('farns',FA,2430,-1,104);stell('blume',RO,2150,-1,40);stell('buschs',BU,2200,1,108);stell('farns',F2,2300,1,96,4);stell('pilz',PI2,2380,1,50);stell('blume',WE,2440,1,38);
 // Hintergrund weiter weg vom Weg, ruhig
 for(let i=0;i<46;i++){const a=40+R()*2520,o=R()<.5,b=o?40+R()*150:760+R()*130,e=W.gr[R()*5|0];if(P.some(p=>hypot(p[3]-a,p[4]-b)<(p[5]+e[3])*.62))continue;P.push([b,e[1],e[2],a,b,e[3]*(.8+R()*.4),R()<.5]);}
 // Auf dem Weg nur Flaches: ausgetretene Spur, Kiesel, Laub, Zweige. Dezent, Ton in Ton
 x.setTransform(S,0,0,S,0,0);x.lineJoin=x.lineCap='round';
 for(let i=0;i<150;i++){const a=360+i*12.7,b=466+sin(a*.0062)*16+(i%3-1)*15+(R()-.5)*10;if(!erde(a,b))continue;x.fillStyle=i%2?'rgba(74,36,16,.13)':'rgba(255,222,170,.10)';x.beginPath();x.ellipse(a,b,9+R()*10,2.6+R()*2,sin(a*.0135)*.2,0,7);x.fill();}
 for(let i=0;i<74;i++){const a=280+R()*2040,b=300+R()*320;if(min(hypot(a-300,b-452),hypot(a-2300,b-452))<185||!erde(a,b)||!erde(a+16,b)||!erde(a-16,b))continue;const n=1+R()*3|0;for(let j=0;j<n;j++){const u=a+(j-1)*11+R()*5,v=b+R()*8,r=2.6+R()*4.2;x.fillStyle='rgba(50,22,8,.28)';x.beginPath();x.ellipse(u+1.5,v+r*.6,r*1.1,r*.5,0,0,7);x.fill();Q.klump(x,u,v,r,['#9a7a5c','#8a6a50','#a88a6a'][j%3],R,{lw:1.5,ol:'#4a2814',un:.12,z:.6,gl:.15});}}
 for(let i=0;i<30;i++){const a=300+R()*2000,b=310+R()*300;if(min(hypot(a-300,b-452),hypot(a-2300,b-452))<185||!erde(a,b)||!erde(a+20,b))continue;if(i%3)Q.blatt(x,a,b,15+R()*8,4.6,R()*6.28,['#8f6a2c','#7f8a34','#a3642c'][i%3],{lw:1.5});else{x.strokeStyle='#3a1c0c';x.lineWidth=5;const t=R()*3,l=16+R()*14,p=()=>{x.beginPath();x.moveTo(a,b);x.lineTo(a+cos(t)*l,b+sin(t)*l*.6);x.moveTo(a+cos(t)*l*.5,b+sin(t)*l*.3);x.lineTo(a+cos(t+.7)*l*.9,b+sin(t+.7)*l*.5);x.stroke();};p();x.strokeStyle='#8a5c34';x.lineWidth=2.6;p();}}
 P.sort((p,q)=>p[0]-q[0]);const boden=n=>n!=='blume'&&n!=='pilz';
 for(const [,n,arg,a,b,w,um] of P){if(boden(n)){x.fillStyle='rgba(16,34,8,.26)';x.beginPath();x.ellipse(a+w*.05,b-w*.02,w*.5,w*.12,0,0,7);x.fill();}wachsMal(x,n,arg,W,a,b,w,um);const m=max(2,w/20|0);for(let i=0;i<m;i++){const u=(i+.5)/m*2-1+(R()-.5)*.2;buschMal(x,W,R()*6|0,a+u*w*.44,b+3+(1-u*u)*w*.05,.6+R()*.4);}}
 return bg;};
