// Skizze: neue Schlacht, Blitz und Riss für den Film. Wird von film-szenen.py in eine Kopie des Spiels gesetzt.
// Einzeltier in Kampfhaltung: Mitte der Füße bei (a,b), w = Breite des Bildes
const TK={a:[.5,.86,620,480],s:[.45,.90,660,440],t:[.45,.55,520,480]};
const T2=(x,n,a,b,w,o={})=>{const i=FB['b_'+n];if(!i)return;const [fx,fy,B,Q]=TK[n],h=w*Q/B;x.save();x.translate(a,b);if(o.t)x.rotate(o.t);x.scale(o.um?-1:1,o.kopf?-1:1);if(o.dunkel)x.filter=`brightness(${o.dunkel})`;x.drawImage(i,-w*fx,-h*(o.kopf?.62:fy),w,h);x.restore();};
const boden=(x,a,b,r)=>{x.save();x.translate(a,b);x.scale(1,.22);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(10,2,6,.6)');g.addColorStop(1,'rgba(10,2,6,0)');x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore();};
const staub=(x,a,b,r,al)=>{for(let i=0;i<5;i++)rauch(x,a+(i-2)*r*.5,b-Math.abs(S(i*2.3))*r*.3,r*(.6+(i%3)*.2),al,'#8a4a34');};
// Zweikampf: Ameise links, Spinne rechts, k = Größe, stoss 0..1, art: 0 frontal, 1 Spinne springt, 2 Ameise liegt, 3 Biene greift ein
const schlag=(x,T,a,b,r)=>{const R=rnd((T*7|0)*5+(a|0)),t=T*7%1;gl(x,a,b,r*2.4*(1-t*.6),'#ffb050',1-t);gl(x,a,b,r*.9*(1-t),'#fff4d0',1);for(let i=0;i<11;i++){const w=R()*TAU,l=r*(.4+t*(1.4+R()*1.6)),X=a+C(w)*l,Y=b+S(w)*l*.8+t*t*r;if(t<.2)continue;x.globalAlpha=1-t;L(x,`M${X} ${Y}L${X-C(w)*r*.22} ${Y-S(w)*r*.2}`,i%3?'#ffd27a':'#fff',Math.max(1,r*.07));}x.globalAlpha=1;};
const kampf=(x,T,a,b,k,art,sd)=>{const q=S(T*3.1+sd)*.5+.5,st=q*k*16,dk=.62+Math.min(.38,k*.4);
 boden(x,a-k*100,b,k*130);boden(x,a+k*110,b,k*140);
 if(art===2){T2(x,'a',a-k*70,b-k*8,k*250,{kopf:1,t:.12+S(T*9+sd)*.03,dunkel:dk});T2(x,'s',a+k*95-st,b,k*290,{um:1,t:-.1,dunkel:dk});}
 else if(art===1){T2(x,'s',a+k*70-st,b-k*(58+q*22),k*290,{um:1,t:-.28,dunkel:dk});T2(x,'a',a-k*92+st*.4,b,k*270,{t:-.1,dunkel:dk});}
 else{T2(x,'s',a+k*100-st,b,k*290,{um:1,t:.04,dunkel:dk});T2(x,'a',a-k*98+st,b+k*4,k*270,{t:-.04-q*.06,dunkel:dk});}
 if(art===3)T2(x,'t',a+k*150,b-k*190-q*k*14,k*210,{um:1,t:.2,dunkel:dk});
 staub(x,a,b+k*6,k*60,.26);if(q>.45)schlag(x,T,a+k*4,b-k*96,k*30);};
const schlacht=(x,s,p,T)=>{const v=es(kl(-.3,.36,p)),z=lp(1.14,1,es(p));ruettel(x,T,1.5+kl(.3,.4,p)*3);x.translate(W/2,430);x.scale(z,z);x.translate(-W/2,-430);verlauf(x,'brand');band(x,huegel('brand',1),200+s*8,134);baum(x,'brand',W/2,470,.66);herz(x,W/2+1,254,28,1,T);band(x,erde('brand'),500,404);
 const weg=(1-v)*700;
 // Ferne: zwei Heere als dunkle Reihe am Hang, einzeln stehend
 x.save();x.globalAlpha=.85;for(let i=0;i<9;i++){const R=rnd(i+40),d=i*46+R()*16;T2(x,'a',455-d-weg*.3,424+R()*14,60,{t:S(T*3+i)*.05,dunkel:.45});T2(x,'s',830+d+weg*.3,424+R()*14,66,{um:1,t:S(T*3+i)*.05,dunkel:.45});}x.restore();
 for(let i=0;i<5;i++)rauch(x,90+i*280,440,210,.42,'#6a2a22');
 [[395,462,.5,1],[905,462,.5,0],[70,470,.5,0],[1215,468,.5,2]].forEach(([a,b,k,r],i)=>kampf(x,T,a+(a<640?-weg:weg)*.6,b,k,r,i*1.7));
 for(let i=0;i<4;i++)rauch(x,200+i*300,505,200,.22,'#6a2a22');
 [[205,540,.86,3],[1080,540,.88,1]].forEach(([a,b,k,r],i)=>kampf(x,T,a+(i?weg:-weg)*.8,b,k,r,i*2.3+5));
 T1(x,'biene',455+S(T*1.7)*16,205+S(T*5)*9,140,T*4,{t:.4});T1(x,'biene',1010+S(T*1.5)*24,232+S(T*5+2)*9,120,T*4+.4,{um:1,t:.45});T1(x,'biene',820+S(T*1.3)*20,300+S(T*5+4)*9,84,T*4+.7,{t:.6});
 {const q=S(T*3)*10;T2(x,'t',130+q,150+S(T*4)*8,230,{t:-.15});T2(x,'t',300-q,130+S(T*4+1)*8,215,{um:1,t:-.1});if(S(T*3)>.2)schlag(x,T,216,130,20);}
 T1(x,'biene',1120+S(T*1.1)*30,105+S(T*4.4)*12,230,T*4+.3,{um:1,t:.25});
 kampf(x,T,W/2+10,596,1.34,0,9);teil(x,T,130,GL,120);blitz(x,'#fff4d0',Math.max(0,1-Math.abs(p-.37)*22)*.8);};
// Blitz: Bahn entsteht durch wiederholtes Knicken, Äste werden dünner. Glühen in drei Lagen, Kern fast weiß
const bahn=(R,a,b,c,d,k,n)=>{let P=[[a,b],[c,d]];for(let i=0;i<n;i++){const Q=[P[0]];for(let j=1;j<P.length;j++){const [u,v]=P[j-1],[w,q]=P[j],l=Math.hypot(w-u,q-v),m=(R()-.5)*l*k;Q.push([(u+w)/2+(q-v)/l*m,(v+q)/2-(w-u)/l*m],P[j]);}P=Q;}return P;};
const blitzbahn=(x,a,b,c,d,al,sd=5)=>{if(al<=0)return;const R=rnd(sd),M=bahn(R,a,b,c,d,.42,6),B=[[M,1]];for(let i=0;i<9;i++){const j=6+(R()*(M.length-16)|0),[u,v]=M[j],w=(R()<.5?-1:1)*(.5+R()*.7),l=(60+R()*150)*(1-j/M.length*.5),r=bahn(R,u,v,u+S(w)*l,v+C(w)*l,.46,4);B.push([r,.4]);if(R()<.6){const [e,f]=r[8];B.push([bahn(R,e,f,e+S(w*1.7)*l*.45,f+C(w*1.7)*l*.45,.5,3),.2]);}}
 x.save();x.globalCompositeOperation='lighter';x.lineCap=x.lineJoin='round';for(const [br,fa,q] of[[46,'#4a3ad0',.10],[22,'#7a7aff',.22],[9,'#b8c4ff',.6]])for(const [P,g] of B){x.globalAlpha=al*q;x.strokeStyle=fa;x.lineWidth=br*g+1;x.beginPath();P.forEach((o,i)=>x[i?'lineTo':'moveTo'](...o));x.stroke();}
 x.globalCompositeOperation='source-over';x.globalAlpha=al;x.fillStyle='#ffffff';for(const [P,g] of B){for(let i=1;i<P.length;i++){const f=1-i/P.length*.55;x.strokeStyle='#fff';x.lineWidth=Math.max(1,5.5*g*f);x.beginPath();x.moveTo(...P[i-1]);x.lineTo(...P[i]);x.stroke();}}x.restore();gl(x,c,d,110,'#aab4ff',al*.8);gl(x,c,d,34,'#ffffff',al);};
const nachthell=(x,al)=>{if(al<=0)return;x.save();x.globalCompositeOperation='overlay';x.globalAlpha=al*.8;const g=x.createRadialGradient(655,120,20,655,260,760);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#8a90ff');g.addColorStop(1,'rgba(40,30,120,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();};
// Herz zerspringt: Das Bild selbst wird entlang der Bruchlinien geteilt, die Stücke rücken auseinander, innen glüht es
const BR=[[2,-124],[-14,-84],[14,-50],[-12,-12],[18,18],[-8,54],[10,88],[-2,124]];
const STK=[{P:[...BR.slice(0,4),[-52,-34],[-110,-52],[-110,-124]],v:[-1,-.55],r:-.05},{P:[BR[3],BR[4],BR[5],BR[6],BR[7],[-110,124],[-110,-52],[-52,-34]],v:[-.9,.5],r:.04},{P:[...BR.slice(0,5),[50,4],[110,28],[110,-124]],v:[1,-.4],r:.05},{P:[BR[4],BR[5],BR[6],BR[7],[110,124],[110,28],[50,4]],v:[.85,.7],r:-.06}];
const BI=[[...BR.slice(0,4),[-52,-34],[-110,-52]],[[-110,-52],[-52,-34],...BR.slice(3)],[...BR.slice(0,5),[50,4],[110,28]],[[110,28],[50,4],...BR.slice(4)]];   // nur die Bruchkanten
const pf=P=>{const q=new Path2D();P.forEach((o,i)=>q[i?'lineTo':'moveTo'](...o));q.closePath();return q;};
const herzbruch=(x,a,b,s,r,T)=>{const auf=rein(kl(.45,1,r))*13+kl(0,.45,r)*1.4;gl(x,a,b,s*3.4*(1+S(T*3)*.08),'#ff9a2a',.8);x.save();x.translate(a,b);x.scale(s/100,s/100);
 gl(x,0,0,120+r*60,'#fff0b0',.55+r*.45);x.save();x.beginPath();x.rect(-150,-150,300,300*Math.min(1,r*1.6+.02));x.clip();x.restore();
 STK.forEach((k,i)=>{x.save();x.translate(k.v[0]*auf,k.v[1]*auf);x.rotate(k.r*auf/13);const P=pf(k.P);
  // Bruchkante: dieselbe Form dunkel und leicht versetzt gibt dem Stück Dicke
  const c=K('hs'+i,580,580,y=>{y.translate(290,290);y.scale(2,2);y.save();y.clip(P);bild(y,'herz',-145,-145,290);y.restore();y.globalCompositeOperation='source-atop';y.lineJoin='round';const I=new Path2D();BI[i].forEach((o,n)=>I[n?'lineTo':'moveTo'](...o));for(const [f,b] of[['rgba(96,30,4,.35)',15],['rgba(150,62,8,.6)',8],['rgba(255,190,70,.9)',4],['#fff6c8',1.6]]){y.strokeStyle=f;y.lineWidth=b;y.stroke(I);}});x.globalAlpha=1;x.drawImage(c,-145,-145,290,290);x.restore();});
 if(r>.4){const R=rnd(8),e=raus(kl(.4,1,r));for(let i=0;i<16;i++){const t=R()*TAU,l=(26+R()*150)*e,g=3+R()*8,X=C(t)*l,Y=S(t)*l*1.05+e*e*18;x.save();x.translate(X,Y);x.rotate(R()*6+e*3);const f=x.createLinearGradient(-g,-g,g,g);f.addColorStop(0,'#fff0a8');f.addColorStop(.5,'#ff9a24');f.addColorStop(1,'#8a3206');x.fillStyle=f;x.beginPath();x.moveTo(-g,-g*.3);x.lineTo(-g*.1,-g);x.lineTo(g,-g*.1);x.lineTo(g*.2,g);x.closePath();x.fill();x.strokeStyle='rgba(80,24,4,.8)';x.lineWidth=1;x.stroke();x.restore();}}
 gl(x,2,0,60+r*70,'#fff6d0',r*.55);x.restore();};
