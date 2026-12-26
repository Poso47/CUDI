// Königinnenwahl im Kokon (Ja 26.12.): der Film hält an, die Larve liegt in der Seide, über ihr reißt das Gespinst an drei Stellen auf.
// KWAHL.bild(B, w, px): B = {film, mutter, graeber, sammler}, w = -1 offen, 0..2 angetippt. Kräfte wie in RQ (04f-revier.js)
const KWAHL = (() => {
const W=1280,H=590,TI='#1a0806',HE='#fff3d6';
const V=[
 {k:'mutter', q:'fertile',n:'Mutterkönigin', c:'#ffa28c',g:'#c8503c',f:'Fürsorge',    d:'Eier und Larven in ihrer Nähe wachsen etwas schneller.',m:[212,186],s:[452,372],r:-.03},
 {k:'graeber',q:'digger', n:'Gräberkönigin', c:'#e9bd7c',g:'#8a5a2a',f:'Lockere Erde',d:'Arbeiterinnen graben etwas schneller.',m:[640,150],s:[646,352],r:.014},
 {k:'sammler',q:'gather', n:'Sammlerkönigin',c:'#ffc940',g:'#d8860e',f:'Süße Spur',   d:'Duftspuren zum Futter halten länger, Sammlerinnen riechen Futter von weiter weg.',m:[1070,192],s:[838,372],r:.026}];
const F=(x,g,s)=>{x.font=`${s||700} ${g}px Grandstander`;};
 function wo(x,t,a,b,g,c,o={}){F(x,g,o.f);x.save();x.translate(a,b);x.rotate(o.r||0);x.textAlign=o.al||'center';x.lineJoin='round';x.strokeStyle=TI;x.lineWidth=g*.27;x.strokeText(t,1,g*.06);x.fillStyle=c;x.fillText(t,0,0);x.restore();}
 function umbruch(x,t,b){const Z=[];let z='';for(const w of t.split(' ')){if(z&&x.measureText(z+w).width>b){Z.push(z.trim());z='';}z+=w+' ';}Z.push(z.trim());return Z;}
const zuf=n=>{let s=n*9301+49297;return()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;};
// Umriss des Risses, jeder anders: rund und weich, breit und eckig aufgegraben, unten schwer wie ein Tropfen
const RISS=[t=>[1+.07*Math.sin(t*3+1)+.035*Math.sin(t*7),1+.1*Math.sin(t*2+.6)+.04*Math.sin(t*5)],t=>{const e=Math.abs(Math.cos(t*2+.3));return[1.04-.15*e+.05*Math.sin(t*5+2),1.02-.12*e+.07*Math.sin(t*7)];},t=>[1+.08*Math.sin(t*2+3)+.05*Math.sin(t*5+1),1+.16*Math.max(0,Math.sin(t+.3))+.06*Math.sin(t*4)]];
const punkt=(i,t,rx,ry,z=1)=>{const [a,b]=RISS[i](t);return[Math.cos(t)*rx*a*z,Math.sin(t)*ry*b*z];};
 // ein Seidenfaden: dunkler Grund, darauf der helle Faden, zur Mitte hin dicker
 function faden(x,P,d,c,al=1,aus=0){for(const [w,f,o] of[[d+1.6,'#2a1208',.5],[d,c,1]]){x.globalAlpha=al*o;let f2=f;if(aus){f2=x.createLinearGradient(P[0][0],P[0][1],P[3][0],P[3][1]);f2.addColorStop(0,f+'00');f2.addColorStop(aus,f);}x.strokeStyle=f2;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(P[0][0],P[0][1]);if(P.length===3)x.quadraticCurveTo(P[1][0],P[1][1],P[2][0],P[2][1]);else x.bezierCurveTo(P[1][0],P[1][1],P[2][0],P[2][1],P[3][0],P[3][1]);x.stroke();}x.globalAlpha=1;}
const SEIDE=['#f3d49a','#d8a55e','#b77f3e','#ffe9bd','#c9924c'];
 function strang(x,v,i,hell){const z=zuf(i*7+3),A=v.s,E=[v.m[0]+(i-1)*-24,v.m[1]+(hell?98:86)],n=hell?9:6;for(let k=0;k<n;k++){const a=(k-n/2)*3.4,b=(z()-.5)*34,q=(z()-.5)*60;faden(x,[[A[0]+a*2.4,A[1]+Math.abs(a)*.5],[A[0]+(E[0]-A[0])*.25+q*.4,A[1]-26+q*.3],[E[0]+(A[0]-E[0])*.2+b,E[1]+30+q*.2],[E[0]+b,E[1]]],hell?2.2+z()*1.4:1.3+z()*1.1,hell&&k%3===0?v.c:SEIDE[k%5],hell?1:.85,.16+z()*.12);}
  if(hell)for(let k=0;k<4;k++){const u=.2+k*.2,a=A[0]+(E[0]-A[0])*u+(z()-.5)*16,b=A[1]+(E[1]-A[1])*u;x.fillStyle=v.c;x.globalAlpha=.85;x.beginPath();x.ellipse(a,b,3.4,4.6,.3,0,7);x.fill();x.globalAlpha=1;}}
 function oeffnung(x,B,v,i,w){const hell=w===i,matt=w>=0&&!hell,rx=hell?186:158,ry=hell?104:88,z=zuf(i*31+5);x.save();x.translate(v.m[0],v.m[1]);
  const p=new Path2D();for(let k=0;k<=80;k++){const [a,b]=punkt(i,k/80*6.2832,rx,ry);k?p.lineTo(a,b):p.moveTo(a,b);}p.closePath();
  x.save();x.shadowColor='rgba(20,6,2,.8)';x.shadowBlur=26;x.fillStyle='#1c0b06';x.fill(p);x.restore();x.save();x.clip(p);let g=x.createRadialGradient(-rx*.1,ry*.75,6,0,ry*.1,rx*1.05);g.addColorStop(0,v.g+(matt?'44':hell?'ff':'b0'));g.addColorStop(.6,v.g+(matt?'18':hell?'70':'38'));g.addColorStop(1,'rgba(20,7,4,0)');x.fillStyle=g;x.fillRect(-rx*1.3,-ry*1.4,rx*2.6,ry*2.8);
  for(let k=0;k<16;k++){const t=z()*6.28,u=t+1.6+z()*1.4;faden(x,[punkt(i,t,rx,ry,1.05),[(z()-.5)*rx,(z()-.5)*ry],punkt(i,u,rx,ry,1.05)],.9,'#8a5a2c',.4);}x.restore();
  // Königin, steht im Riss auf ein paar Fäden
  const q=B[v.k],b=hell?366:300,h=b*q.height/q.width,s=ry*.8;for(let k=0;k<6;k++){const t=.62+z()*.12,A=punkt(i,3.1416-t,rx,ry,1.02),E=punkt(i,t,rx,ry,1.02);faden(x,[A,[(z()-.5)*70,s+16+k*1.6],E],1.2+z(),SEIDE[k%5],matt?.4:.85);}
  // Rand: lange Fäden, die am Riss vorbeilaufen, einzelne hängen lose hinein
  const n=hell?74:58;for(let k=0;k<n;k++){const t=z()*6.2832,l=.3+z()*.75,f=.97+z()*.12,A=punkt(i,t-l,rx,ry,f+z()*.16),M=punkt(i,t,rx,ry,f+.04+l*l*.42),E=punkt(i,t+l,rx,ry,f+z()*.16);faden(x,[A,M,E],.8+z()*z()*2.6,hell&&k%5===0?v.c:SEIDE[k%5],matt?.45:.92);}
  for(let k=0;k<7;k++){const t=3.5+z()*2.4,A=punkt(i,t,rx,ry,1.02);faden(x,[A,[A[0]*.94+(z()-.5)*20,A[1]+12],[A[0]*.9+(z()-.5)*14,A[1]+16+z()*18]],1.1,SEIDE[k%5],matt?.4:.9);}
  x.save();if(matt)x.filter='brightness(.5) saturate(.7)';x.drawImage(q,-b*.5,s-h*.86,b,h);x.restore();
  x.restore();wo(x,v.n,v.m[0]+(i-1)*-6,v.m[1]+ry+(hell?43:38),hell?37:30,matt?'#a8937c':v.c,{f:900,r:v.r});}
 function male(x,B,w){x.drawImage(B.film,0,0,W,H);let g=x.createRadialGradient(640,440,170,640,400,760);g.addColorStop(0,'rgba(24,8,4,0)');g.addColorStop(.42,`rgba(24,8,4,${w<0?.5:.6})`);g.addColorStop(1,'rgba(14,4,4,.86)');x.fillStyle=g;x.fillRect(0,0,W,H);
  V.forEach((v,i)=>{if(i!==w)strang(x,v,i,false);});V.forEach((v,i)=>{if(i!==w)oeffnung(x,B,v,i,w);});if(w>=0){strang(x,V[w],w,true);oeffnung(x,B,V[w],w,w);}
  if(w<0){wo(x,'Was soll aus ihr werden?',640,563,38,HE,{f:900,r:-.008});return;}
  const v=V[w];wo(x,v.f,330,515,33,v.c,{f:900,r:-.018});F(x,24);const g2=x.measureText(v.d).width,n=Math.ceil(g2/520);umbruch(x,v.d,n>1?g2/n*1.1:520).forEach((t,k)=>wo(x,t,330,545+k*27,24,'#ffe9c8'));}
const BL={};
const bild=(B,w,px)=>{const k=w+'|'+px;if(!BL[k]){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*H/W);const x=c.getContext('2d');x.scale(px/W,px/W);male(x,B,w);BL[k]=c;}return BL[k];};
return {V,bild,leer:()=>{for(const k in BL)delete BL[k];},da:b=>['film','mutter','graeber','sammler'].every(k=>b[k]),
 wer:(a,b)=>V.findIndex(v=>Math.hypot((a-v.m[0])/190,(b-v.m[1]-18)/135)<1)};
})();
