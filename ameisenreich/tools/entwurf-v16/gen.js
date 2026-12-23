window.GEN=(()=>{// Prototyp: Erbgut -> Aussehen. Jedes Gen hat 2 Anlagen (Mutter/Vater), Werte 0..1
const GN={size:'m',long:'m',waist:'m',armor:'m',jaw:'m',leg:'m',wing:'r',horn:'r',sting:'d',spike:'r',pat:'d',hue:'c',hue2:'c',lum:'m'};
const G0=(o)=>Object.fromEntries(Object.keys(GN).map(k=>[k,[o[k]??0,o[k]??0]]));
const ph=g=>{const o={};for(const k in GN){const [a,b]=g[k];o[k]=GN[k]==='m'?(a+b)/2:GN[k]==='d'?Math.max(a,b)*.75+Math.min(a,b)*.25:GN[k]==='r'?Math.min(a,b)*.8+Math.max(a,b)*.2:a;}return o;};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const cross=(m,f,r,mut=.12)=>{const g={};for(const k in GN){let a=m[k][r()<.5?0:1],b=f[k][r()<.5?0:1];if(r()<.5)[a,b]=[b,a];const mu=v=>r()<mut?(GN[k]==='c'?(v+(r()-.5)*.35+1)%1:Math.min(1,Math.max(0,v+(r()-.5)*.8))):v;g[k]=[mu(a),mu(b)];}return g;};
function draw(g,W=240){const p=ph(g),c=document.createElement('canvas');c.width=c.height=W*2;const x=c.getContext('2d');x.scale(W/60,W/60);x.translate(60,62);const L=(a,b,t)=>a+(b-a)*t,S=L(.72,1.02,p.size);x.scale(S,S);x.lineJoin=x.lineCap='round';
 const h=p.hue*360,h2=p.hue2*360,l=L(24,56,p.lum),A=`hsl(${h} 72% ${l}%)`,A2=`hsl(${h} 74% ${l+17}%)`,B=`hsl(${h2} 78% ${l+16}%)`,O='#1c110b',lw=2;
 const E=(X,Y,a,b,f)=>{x.beginPath();x.ellipse(X,Y,a,b,0,0,7);x.fillStyle=f;x.fill();x.lineWidth=lw;x.strokeStyle=O;x.stroke();};
 const P=(pts,w,col)=>{x.beginPath();x.moveTo(...pts[0]);for(const q of pts.slice(1))x.lineTo(...q);x.lineWidth=w;x.strokeStyle=col;x.stroke();};
 const bw=L(10,17,1-p.long)*L(1,1.12,p.armor),bh=L(15,27,p.long),ty=-10,tw=L(7,13,p.armor),gap=p.waist*7,by=ty+9+gap+bh*.86,hy=ty-15-p.waist*3,hr=L(6,9.5,p.jaw),ll=L(17,33,p.leg);
 for(const s of[-1,1])[[-6,-.75],[0,.05],[6,.8]].forEach(([oy,an],i)=>{const kx=s*(tw+ll*.5),ky=ty+oy+an*ll*.55-3,fx=s*(tw+ll),fy=ty+oy+an*ll*1.15+4;P([[s*tw*.6,ty+oy],[kx,ky],[fx,fy]],L(2.7,3.8,p.armor),O);P([[s*tw*.6,ty+oy],[kx,ky],[fx,fy]],L(1.1,1.9,p.armor),A);});
 if(p.sting>.3){x.beginPath();x.moveTo(-3,by+bh-3);x.lineTo(0,by+bh+4+p.sting*9);x.lineTo(3,by+bh-3);x.fillStyle=O;x.fill();}
 if(p.waist>.25)E(0,ty+10+gap*.4,3.4,4,A);
 E(0,by,bw,bh,A);x.save();x.beginPath();x.ellipse(0,by,bw-1,bh-1,0,0,7);x.clip();x.fillStyle=B;
 if(p.pat>.72)for(let i=-3;i<4;i+=1.6){x.fillRect(-bw,by+i*bh*.32,bw*2,bh*.2);}else if(p.pat>.45)for(const[X,Y]of[[-.5,-.5],[.5,-.5],[-.55,.15],[.55,.15],[-.3,.68],[.3,.68]]){x.beginPath();x.arc(X*bw,by+Y*bh,bw*.24,0,7);x.fill();}else if(p.pat>.2){x.beginPath();x.ellipse(0,by+bh*.45,bw,bh*.62,0,0,7);x.fill();}
 x.fillStyle='#ffffff38';x.beginPath();x.ellipse(-bw*.42,by-bh*.35,bw*.26,bh*.36,.3,0,7);x.fill();x.restore();
 if(p.armor>.5){P([[0,by-bh+1],[0,by+bh-2]],1.8,O);x.beginPath();x.ellipse(0,by,bw,bh,0,0,7);x.lineWidth=L(1.5,4.6,p.armor);x.strokeStyle=O;x.stroke();}
 E(0,ty,tw,L(9,11,p.armor),A2);
 if(p.spike>.25)for(const s of[-1,1])for(let i=0;i<3;i++){const X=s*(i?bw*.93:tw),Y=i?by-bh*.35+(i-1)*bh*.6:ty,q=p.spike*11;x.beginPath();x.moveTo(X-s,Y-3);x.lineTo(X+s*q,Y-2);x.lineTo(X-s,Y+3);x.closePath();x.fillStyle=B;x.fill();x.lineWidth=1.4;x.strokeStyle=O;x.stroke();}
 if(p.wing>.25)for(const s of[-1,1]){x.save();x.translate(s*4,ty);x.rotate(s*-.55);x.beginPath();x.ellipse(s*13*L(.7,1.2,p.wing),15*L(.8,1.25,p.wing),8*L(.6,1.15,p.wing),24*L(.6,1.15,p.wing),s*-.35,0,7);x.fillStyle='#dff3ffaa';x.fill();x.lineWidth=1.4;x.strokeStyle='#2a3a44';x.stroke();x.restore();}
 for(const s of[-1,1]){x.beginPath();x.moveTo(s*3,hy-hr*.6);x.quadraticCurveTo(s*9,hy-hr-9,s*L(9,15,p.leg),hy-hr-L(6,13,p.leg));x.lineWidth=1.6;x.strokeStyle=O;x.stroke();
  if(p.jaw>.2){const j=p.jaw;x.beginPath();x.moveTo(s*3,hy-hr*.7);x.quadraticCurveTo(s*(6+j*14),hy-hr-j*8,s*(2+j*3),hy-hr-3-j*20);x.lineWidth=2+j*4.2;x.strokeStyle=O;x.stroke();x.lineWidth=.8+j*2.4;x.strokeStyle=A2;x.stroke();}}
 E(0,hy,hr,hr*.95,A);for(const s of[-1,1]){x.beginPath();x.arc(s*hr*.62,hy-hr*.2,1.7,0,7);x.fillStyle='#120a06';x.fill();x.beginPath();x.arc(s*hr*.62-.5,hy-hr*.2-.6,.55,0,7);x.fillStyle='#fff';x.fill();}
 if(p.horn>.25){const q=p.horn*24;x.beginPath();x.moveTo(-3.5,hy);x.lineTo(0,hy-hr-q);x.lineTo(3.5,hy);x.closePath();x.fillStyle=B;x.fill();x.lineWidth=1.8;x.strokeStyle=O;x.stroke();}
 return c;}
const BASE={feuer:G0({size:.3,long:.35,waist:1,armor:.15,jaw:.35,leg:.5,sting:.55,hue:.02,hue2:.07,lum:.55,pat:.1}),
 hirsch:G0({size:1,long:.55,waist:0,armor:1,jaw:1,leg:.35,hue:.03,hue2:.09,lum:.12,pat:.1}),
 wespe:G0({size:.5,long:.65,waist:.8,armor:.25,jaw:.25,leg:.45,wing:1,sting:1,hue:.13,hue2:.0,lum:.6,pat:.9}),
 gruen:G0({size:.4,long:.45,waist:.9,armor:.45,jaw:.3,leg:.6,spike:.9,hue:.42,hue2:.55,lum:.35,pat:.35}),
 nashorn:G0({size:.95,long:.3,waist:0,armor:.95,jaw:.05,leg:.3,horn:1,hue:.08,hue2:.12,lum:.25,pat:.1}),
 marien:G0({size:.35,long:.05,waist:0,armor:.75,jaw:.1,leg:.15,wing:.2,hue:.99,hue2:.62,lum:.6,pat:.6}),
 orchidee:G0({size:.7,long:.8,waist:.3,armor:.1,jaw:.6,leg:1,wing:.5,spike:.4,hue:.9,hue2:.12,lum:.95,pat:.3})};

return {BASE,G0,draw,cross,ph};})();