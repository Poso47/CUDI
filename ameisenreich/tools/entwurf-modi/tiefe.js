// Hochwasser (w1 bis w3) und Belagerung (b1 bis b3). Ablauf: vorlagen/modi/PLAN.md
window.tiefe=async nr=>{
const Q=KW.zeug,{klump,scholle,blatt,kor,PP,mix}=Q,{sin,cos,PI,max,min,hypot,atan2}=Math,TO='#170a08',HE='#fff3d6',c=G.colonies[0],N=c.nest,R=c.rev; for(const f of['900 30px Grandstander','700 20px Grandstander'])await document.fonts.load(f).catch(()=>{});
setSpeed(0); requestAnimationFrame=()=>0; await new Promise(r=>setTimeout(r,80)); c.ants.length=0; carriers.length=0;
for(const sp of['lasius','rufa','flavus','cata'])for(const a of['lauf','biss','grab','ruhe','tot'])if(RIG[a])twSatz(sp,1,a);for(let i=0;i<900&&TW.jobs.length;i++)twTick(60);
VH=390; const cv=ctx.canvas; cv.width=844*2; cv.height=390*2; const auf=(x,y)=>{const i=nIdx(x,y);N.t[i]=0;N.mk[i]=0;if(N.it)N.it[i]=0;}, zu=()=>{N.ver++;R.mv++;};
let LY={ts:29,ox:45,oy:-10}; const F0=nestLayout; window.__L=()=>({...F0(),ts:LY.ts,fr:Math.max(7,Math.round(LY.ts*.55)),sky:Math.round(LY.ts*2.2),W:NW*LY.ts,H:NH*LY.ts,ox:LY.ox,oy:LY.oy}); nestLayout=window.__L; camFolgt=()=>{};
const mal=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(2,0,0,2,0,0);renderUnder();ctx.setTransform(2,0,0,2,0,0);};
const X=q=>LY.ox+q*LY.ts,Y=q=>LY.oy+q*LY.ts;
const T=(t,a,b,g,f=HE,al='left',r=0)=>{const x=ctx;x.save();x.translate(a,b);x.rotate(r);x.font='900 '+g+'px Grandstander';x.textAlign=al;x.lineJoin='round';x.strokeStyle=TO;x.lineWidth=g*.26;x.strokeText(t,0,0);x.fillStyle=f;x.fillText(t,0,0);x.restore();};
const fetzen=(a,b,l,d,s)=>{const x=ctx,A=[],B=[];for(let i=0;i<=30;i++){const u=i/30,w=d/2*(.42+.58*sin(min(1,u*1.02+.01)*PI)**.35)*(1+.08*sin(i*2.3+s)),y=b+sin(i*.8+s)*d*.04;A.push([a+l*u,y-w]);B.unshift([a+l*u,y+w]);}x.fillStyle=TO;x.beginPath();[...A,...B].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill();};
const titel=(t,b=366,g=19)=>{ctx.font='900 '+g+'px Grandstander';const l=ctx.measureText(t).width;fetzen(-14,b-g*.32,l+58,g*2,2);ctx.fillStyle=HE;ctx.textAlign='left';ctx.fillText(t,18,b);};
const tier=(sp,a,b,an,akt='lauf',ph=.3,w=30)=>{ctx.fillStyle='rgba(20,8,4,.3)';ctx.beginPath();ctx.ellipse(a+2,b+w*.14,w*.34,w*.13,an,0,7);ctx.fill();twZeig(sp,1,akt,ph,a,b,an,w,ctx);};
const larve=(a,b,r=7,t=.5,k=0)=>brutZeichnen({t,sp:'lasius'},a,b,r,1.3,k);
const traegt=(sp,a,b,an,w=30)=>{tier(sp,a,b,an,'lauf',(a*.13)%1,w);larve(a+cos(an)*w*.5,b+sin(an)*w*.5+3,w*.2,.5,a);};
// Wasser: füllt nur offene Fläche. P = Pegelpunkte [x,y] von links nach rechts, in Pixeln
const offen=()=>fieldPath((x,y)=>inNest(x,y)&&N.t[nIdx(x,y)]===0,LY.ts,.53,1);
const well=(x0,x1,y,s=0)=>{const O=[];for(let a=x0;a<=x1;a+=5)O.push([a,y+sin(a*.06+s)*1.1+sin(a*.017+s*2)*.7]);return O;};
const wasser=(p,x0,x1,y,yu,s=0)=>{const x=ctx,O=well(x0,x1,y,s);x.save();x.translate(LY.ox,LY.oy);x.clip(p);x.translate(-LY.ox,-LY.oy);
 {const w=x.createLinearGradient(x0,0,x1,0);w.addColorStop(0,'rgba(38,18,8,.34)');w.addColorStop(.86,'rgba(38,18,8,.34)');w.addColorStop(1,'rgba(38,18,8,0)');x.fillStyle=w;x.fillRect(x0,y-9,x1-x0,10);} // nasser Saum über dem Pegel
 const pf=()=>{x.beginPath();x.moveTo(x0,yu);O.forEach(q=>x.lineTo(...q));x.lineTo(x1,yu);x.closePath();};
 const g=x.createLinearGradient(0,y,0,yu);g.addColorStop(0,'rgba(74,168,186,.80)');g.addColorStop(.25,'rgba(38,118,150,.86)');g.addColorStop(1,'rgba(14,52,84,.94)');pf();x.fillStyle=g;x.fill();
 x.save();pf();x.clip();const Rn=mulberry32(7+s*13|0);for(let i=0;i<(x1-x0)/26;i++){const a=x0+Rn()*(x1-x0),b=y+14+Rn()*(yu-y-14),l=14+Rn()*34;x.fillStyle=i%3?'rgba(160,226,226,.16)':'rgba(6,28,52,.22)';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l*.5,b-4,a+l,b+1);x.quadraticCurveTo(a+l*.5,b+3,a,b);x.fill();}
 for(let i=0;i<(x1-x0)/40;i++){const a=x0+Rn()*(x1-x0),b=y+10+Rn()*(yu-y-10),r=1.4+Rn()*2.6;x.strokeStyle='rgba(214,246,240,.7)';x.lineWidth=1;x.beginPath();x.arc(a,b,r,0,7);x.stroke();}x.restore();
 x.lineCap='round';for(const [f,w,d] of[[TO,3.4,0],['#d8f6ee',2.2,2.6],['rgba(150,222,222,.7)',3,6.4]]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();O.forEach(([a,b],i)=>f===TO||(i*7+s*3|0)%19<13?(i&&(f===TO||(i*7-7+s*3|0)%19<13)?x.lineTo(a,b+d):x.moveTo(a,b+d)):0);x.stroke();}x.restore();};
const strahl=(a,b,h,w)=>{const x=ctx;for(const [f,k] of[[TO,1],['#3d93ab',.78],['#c9f1ea',.26]]){x.fillStyle=f;x.beginPath();x.moveTo(a-w*.5*k,b);x.bezierCurveTo(a-w*.42*k,b-h*.5,a-w*.7*k,b-h*.8,a-w*(1.05)*k,b-h*(k**.2));x.quadraticCurveTo(a,b-h*1.12*k**.25,a+w*1.05*k,b-h*k**.2);x.bezierCurveTo(a+w*.7*k,b-h*.8,a+w*.42*k,b-h*.5,a+w*.5*k,b);x.fill();}
 for(let i=0;i<13;i++){const t=PI+PI*(i+.5)/13,d=w*(1+hash2(i,3,2)*1.2),u=a+cos(t)*d*1.25,v=b-h*.92+sin(t)*d*.75,r=1.6+hash2(i,5,1)*2.6;x.fillStyle=TO;x.beginPath();x.arc(u,v,r+1.5,0,7);x.fill();x.fillStyle='#a9e6e4';x.beginPath();x.arc(u,v,r,0,7);x.fill();}};
const pfropf=(a,b,w,s)=>{const Rn=mulberry32(s);ctx.fillStyle='#6a3e20';ctx.strokeStyle=TO;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(a,b,w*.66,w*.42,0,0,7);ctx.stroke();ctx.fill();for(let i=0;i<11;i++)klump(ctx,a+(Rn()-.5)*w*1.15,b+(Rn()-.5)*w*.55,w*(.2+Rn()*.14),i%3?'#7d4c28':'#96602f',Rn,{lw:2.4,un:.2,q:.8,gl:.12});};
const tropf=(a,b,l)=>{const x=ctx;for(const [f,k] of[[TO,1.45],['#7fd2d8',1]]){x.fillStyle=f;x.beginPath();x.moveTo(a,b-l*k);x.quadraticCurveTo(a+l*.62*k,b,a,b+l*.42*k);x.quadraticCurveTo(a-l*.62*k,b,a,b-l*k);x.fill();}};
const pfeil=(a,b,u,v,f)=>{const x=ctx,t=atan2(v-b,u-a),l=hypot(u-a,v-b);x.save();x.translate(a,b);x.rotate(t);for(const [q,k] of[[TO,3],[f,0]]){x.fillStyle=q;x.strokeStyle=q;x.lineWidth=k*2;x.lineJoin='round';x.beginPath();x.moveTo(0,-3);x.quadraticCurveTo(l*.5,-9,l-15,-5);x.lineTo(l-18,-13);x.lineTo(l,0);x.lineTo(l-16,12);x.lineTo(l-15,5);x.quadraticCurveTo(l*.5,0,0,4);x.closePath();if(k)x.stroke();x.fill();}x.restore();};
const uhr=(t,a=752,b=40)=>{fetzen(a-24,b-9,132,38,5);ctx.fillStyle=HE;ctx.font='900 25px Grandstander';ctx.textAlign='left';ctx.fillText(t,a+10,b);};
const finger=(a,b,k=1)=>{const x=ctx;x.save();x.translate(a,b);x.scale(k,k);x.rotate(-.35);const p=PP('M-7 0C-8 -12 7 -12 7 0L8 22C16 20 30 24 31 34L29 58C26 72 0 74 -8 62L-22 42C-26 34 -16 30 -8 38Z');x.fillStyle='rgba(20,8,4,.35)';x.save();x.translate(5,6);x.fill(p);x.restore();x.fillStyle='#f3c79c';x.strokeStyle=TO;x.lineWidth=3.4;x.lineJoin='round';x.fill(p);x.stroke(p);x.strokeStyle='rgba(150,84,44,.6)';x.lineWidth=2;x.stroke(PP('M9 26L10 38M18 28L19 39M-3 -4C-2 -8 3 -8 4 -4'));x.restore();};
const stein=(a,b,w,r=0)=>{const x=ctx,u=w/100;x.save();x.translate(a,b);x.rotate(r);x.scale(u,u);const p=PP('M-46 -14L-30 -38L2 -45L34 -34L48 -6L38 26L10 40L-24 34L-44 14Z');kor(x,p,'#8b8580',[-48,-46,98,88],{lw:5,ol:TO,z:.8,tex:y=>{y.fillStyle='rgba(255,246,226,.28)';y.fill(PP('M-40 -14L-27 -33L2 -40L-4 -18L-24 -4Z'));y.fillStyle='rgba(30,20,24,.28)';y.fill(PP('M-24 34L10 40L38 26L48 -6L26 6L4 16Z'));y.strokeStyle='rgba(30,16,14,.5)';y.lineWidth=2.5;y.stroke(PP('M-4 -18L4 16M-24 -4L4 16L26 6'));}});x.restore();};
const harz=(a,b,l,h)=>{const x=ctx,p=new Path2D(),L=a-l/2,D=[[.1,.5],[.3,1.5],[.5,.45],[.72,1.15],[.92,.4]];p.moveTo(L,b);p.bezierCurveTo(L+l*.1,b-h*.75,L+l*.32,b-h*.95,L+l*.5,b-h*.72);p.bezierCurveTo(L+l*.7,b-h*1.05,L+l*.92,b-h*.7,L+l,b);let u=L+l;for(let i=D.length-1;i>=0;i--){const [q,t]=D[i],c=L+l*q,w=l*.055;p.quadraticCurveTo((u+c)/2+w,b+h*.28,c+w,b+h*.3);p.bezierCurveTo(c+w*.8,b+h*(.3+t*.6),c+w*1.15,b+h*(.35+t),c,b+h*(.42+t));p.bezierCurveTo(c-w*1.15,b+h*(.35+t),c-w*.8,b+h*(.3+t*.6),c-w,b+h*.3);u=c-w;}p.quadraticCurveTo(L-l*.01,b+h*.25,L,b);
 x.lineJoin='round';x.strokeStyle=TO;x.lineWidth=3.4;x.stroke(p);const g=x.createLinearGradient(0,b-h,0,b+h*1.8);g.addColorStop(0,'#f0a52a');g.addColorStop(.5,'#c97412');g.addColorStop(1,'#99500c');x.fillStyle=g;x.fill(p);x.save();x.clip(p);x.fillStyle='rgba(255,226,140,.85)';for(const [q,k,w] of[[.27,.62,.12],[.72,.62,.09],[.42,.5,.03]]){x.beginPath();x.ellipse(L+l*q,b-h*k,l*w,h*.13,-.12,0,7);x.fill();}x.fillStyle='rgba(90,40,4,.4)';x.beginPath();x.ellipse(L+l*.56,b-h*.1,l*.05,h*.16,.6,0,7);x.fill();x.restore();};
// Hochwasser: Regen von oben. Regel: verbundene Räume haben denselben Pegel, zugestopfte bleiben trocken.
const damm=(a,b,w,h,s)=>{const x=ctx,Rn=mulberry32(s);const p=new Path2D();p.moveTo(a-w*.62,b+h*.5);p.quadraticCurveTo(a-w*.5,b-h*.2,a-w*.28,b-h*.52);p.lineTo(a+w*.3,b-h*.5);p.quadraticCurveTo(a+w*.5,b-h*.1,a+w*.62,b+h*.5);p.closePath();x.lineJoin='round';x.strokeStyle=TO;x.lineWidth=4.5;x.stroke(p);x.fillStyle='#8a5830';x.fill(p);x.save();x.clip(p);x.fillStyle='rgba(40,16,6,.3)';x.fillRect(a+w*.1,b-h,w,h*2);for(let i=0;i<w*h/70;i++){const u=a+(Rn()-.5)*w*1.2,v=b+(Rn()-.5)*h,r=2.6+Rn()*3.6;x.fillStyle=TO;x.beginPath();x.ellipse(u,v,r+1.1,r*.8+1.1,0,0,7);x.fill();x.fillStyle=['#b27a48','#9a6236','#c48d58'][Rn()*3|0];x.beginPath();x.ellipse(u,v,r,r*.8,0,0,7);x.fill();}x.restore();};
const fall=(a,b0,b1,w)=>{const x=ctx,E=(k,s)=>{const L=[],Rr=[];for(let i=0;i<=16;i++){const u=i/16,y=b0+(b1-b0)*u,q=w*.5*k*(1+.16*sin(i*1.3+s)+.25*u);L.push([a+sin(i*.7)*1.6-q,y]);Rr.unshift([a+sin(i*.7)*1.6+q,y]);}x.beginPath();[...L,...Rr].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();};x.fillStyle=TO;E(1.4,0);x.fillStyle='#3f97ae';E(1,0);x.fillStyle='#7ccbd2';E(.6,2);x.strokeStyle='#e4fbf4';x.lineCap='round';x.lineWidth=1.9;for(let i=0;i<(b1-b0)/20;i++){const y=b0+6+i*20,d=(hash2(i,2,5)-.5)*w*.6;x.beginPath();x.moveTo(a+d,y);x.lineTo(a+d+1,y+9);x.stroke();}
 for(let i=0;i<9;i++){const u=a+(i-4)*w*.32,v=b1-2-hash2(i,4,1)*9*(1-Math.abs(i-4)/6),r=3+hash2(i,1,7)*3.4;x.fillStyle=TO;x.beginPath();x.arc(u,v,r+1.5,0,7);x.fill();}for(let i=0;i<9;i++){const u=a+(i-4)*w*.32,v=b1-2-hash2(i,4,1)*9*(1-Math.abs(i-4)/6),r=3+hash2(i,1,7)*3.4;x.fillStyle='#d3f4ee';x.beginPath();x.arc(u,v,r,0,7);x.fill();}};
const ohne=(R0,f)=>{ctx.save();const q=new Path2D();q.rect(-50,-50,1000,600);q.rect(...R0);ctx.clip(q,'evenodd');f();ctx.restore();};
const KON=()=>[X(12.6),Y(9.25),X(15.6)-X(12.6),Y(12.4)-Y(9.25)];
/*__FLUSS__ hier setzt fluss.mjs den Inhalt von fluss.js ein*/
const F2=nr[0]==='w'?(()=>{ // gemeinsames Feld von oben
 const W=2400,H=1109,k=1688/W,x=ctx,N1=[265,640],N2=[2135,560];const o={W,k,x,N1,N2};
 o.wiese=(sites,dunkel)=>{Object.assign(G,{W,H,biome:'meadow',seasons:false,rocks:[]});G.sites=sites.map(([x,y])=>({x,y}));G.opts.seed=55;const bg=wieseScharf(1);o.bg=bg;x.setTransform(1,0,0,1,0,0);x.drawImage(bg,0,0,1688,780);if(dunkel){x.fillStyle='rgba(20,44,66,'+dunkel+')';x.fillRect(0,0,1688,780);}x.setTransform(k,0,0,k,0,0);};
 o.hug=()=>{for(const [q,n] of[[c.qKey,N1],['warrior',N2]])x.drawImage(hugOben(q),n[0]-150,n[1]-150,300,300);};
 o.ant=(sp,a,b,t,akt='lauf',w=50)=>tier(sp,a,b,t,akt,(a*.137+b*.071)%1,w);
 o.namen=(a=0)=>{x.setTransform(2,0,0,2,0,0);T('Du',93,150+a,20,'#ffb067','center');T('Gegner',751,122+a,20,'#a9c8ff','center');};
 return o;})():null;
const phase=(n,t,u)=>{fetzen(-14,31,196,42,4);T(n+'',14,40,25,'#ffd23a');ctx.fillStyle=HE;ctx.font='900 18px Grandstander';ctx.fillText(t,36,38);if(u)uhr(u,752,40);};
const brocken=(u,v,r,f,s)=>{const x=ctx,g=z=>{x.beginPath();for(let i=0;i<9;i++){const t=i/9*2*PI,q=(r+z)*(.86+.28*hash2(i,s*10|0,3));i?x.lineTo(u+cos(t)*q,v+sin(t)*q):x.moveTo(u+cos(t)*q,v+sin(t)*q);}x.closePath();x.fill();};x.fillStyle=TO;g(2.2);x.fillStyle=f;g(0);x.fillStyle='rgba(255,226,170,.4)';x.beginPath();x.ellipse(u-r*.25,v-r*.3,r*.38,r*.26,-.4,0,7);x.fill();};
if(nr==='w1'){LY={ts:33,ox:-14,oy:10};mal();const x=ctx;
 // gerade entstehende Kammer: Erde wird herausgetragen
 for(const [a,b,t] of[[4.6,5.3,2.6],[5.2,6.2,2.2],[3.6,6.4,3.0]])tier('lasius',X(a),Y(b),t,'grab',.5,38);
 for(const [a,b,t] of[[7.3,4.45,0],[10.2,4.5,0],[13.4,2.9,-1.55]]){tier('lasius',X(a),Y(b),t,'lauf',(a*.3)%1,38);brocken(X(a)+cos(t)*22,Y(b)+sin(t)*22,8,'#96602f',a);}
 for(const [a,b,t] of[[14.9,4.5,.1],[16.9,4.45,0]]){tier('flavus',X(a),Y(b),t,'lauf',(a*.3)%1,38);brocken(X(a)+22,Y(b)+2,7,'#e0b04a',a);}
 for(const [a,b,t] of[[13.9,6.2,1.9],[13.5,4.9,1.5]])traegt('lasius',X(a),Y(b),t,36);
 for(const [a,b,t] of[[21.8,5.4,.4],[22.5,5.9,2.8],[21.9,6.45,-.5]])tier('rufa',X(a),Y(b),t,'lauf',(a*.31)%1,40);
 phase(1,'Aufbauen','2:10');titel('3 Minuten: Bring dein Nest schnell auf die Beine.');}
if(nr==='w2'){const o=F2,{x,N1,N2}=o;const P=[];for(let i=0;i<=14;i++){const u=i/14;P.push([N1[0]+(N2[0]-N1[0])*u,N1[1]+(N2[1]-N1[1])*u+sin(u*5)*70]);}o.wiese([...P,[520,900],[1700,250],[1300,900]]);o.hug();
 const weg=(u,q)=>[N1[0]+(N2[0]-N1[0])*u,N1[1]+(N2[1]-N1[1])*u+sin(u*5)*70+q],L=[];
 for(let i=0;i<20;i++){const u=.12+i*.026,[a,b]=weg(u,(i%3-1)*42+hash2(i,2,1)*16);L.push([b,()=>o.ant('rufa',a,b,-.04+cos(u*5)*.18)]);}
 for(let i=0;i<11;i++){const u=.665+hash2(i,1,4)*.1,[a,b]=weg(u,(hash2(i,2,4)-.5)*210);L.push([b,()=>o.ant('rufa',a,b,(hash2(i,3,4)-.5)*1.1,'biss',54)]);}
 for(let i=0;i<12;i++){const u=.72+hash2(i,5,4)*.1,[a,b]=weg(u,(hash2(i,6,4)-.5)*220);L.push([b,()=>o.ant('lasius',a,b,PI+(hash2(i,7,4)-.5)*1.1,'biss',54)]);}
 for(let i=0;i<7;i++){const u=.86+i*.018,[a,b]=weg(u,(i%2-.5)*60);L.push([b,()=>o.ant('lasius',a,b,PI)]);}
 for(const [u,q,sp] of[[.69,-140,'lasius'],[.73,130,'rufa'],[.76,-60,'lasius'],[.7,40,'rufa']]){const [a,b]=weg(u,q);L.push([b-60,()=>o.ant(sp,a,b,2.2+q,'tot',50)]);}
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());o.namen();phase(2,'Angreifen','1:25');titel('3 Minuten: Greift euch an. Fällt eine Königin, ist es vorbei.');}
if(nr==='w3'){LY={ts:33,ox:-14,oy:10};c.chambers[0].gx=16;c.chambers[0].gy=3;mal();const p=offen();
 wasser(p,X(1),X(25.5),Y(5.72),Y(9),1);
 for(const [a,b,t] of[[8.2,5.2,-.5],[9.9,4.5,.1],[11.7,4.45,0],[13.5,3.7,-1.5],[13.4,2.3,-1.57],[13.6,1.0,-1.55],[19.3,4.6,PI]])traegt('lasius',X(a),Y(b),t,37);
 for(const [a,b,t] of[[12.4,4.65,.1],[15.1,4.5,PI],[20.8,4.5,PI],[6.2,4.5,0]])tier('rufa',X(a),Y(b),t,'lauf',(a*.31)%1,39);
 for(const [a,k] of[[7.7,1],[8.9,2],[9.9,3]])larve(X(a),Y(5.78)+4,9.5,.5,k);
 for(const [a,b,t] of[[9.4,5.55,2.7]])traegt('lasius',X(a),Y(b),t,35);
 phase(3,'Hochwasser','0:48');titel('Das Wasser steigt überall gleich hoch. Larven und Königin müssen raus.');}
if(nr==='w4'){const o=F2,{x,N1,N2}=o;o.wiese([[1200,540],[1120,600],[1290,500],[1210,640],[900,600],[1500,520]],.12);
 // Land als Höhenfeld: nur was über dem Pegel liegt, ist trocken
 const K=[[1200,560,330],[960,660,150],[720,690,120],[500,680,120],[1470,500,150],[1700,520,120],[1910,560,115],[250,650,120],[2150,570,120],[620,190,80],[1880,960,90],[1560,900,60]],hoehe=(a,b)=>{let s=0;for(const [u,v,r] of K)s+=Math.exp(-((a-u)**2+((b-v)*1.35)**2)/(r*r)*1.25);return s+.03*sin(a*.021+b*.013)+.025*sin(b*.04-a*.017);};
 const q=8,gw=W0(),gh=H0();function W0(){return 301}function H0(){return 140}
 const mask=(p,f)=>{const [m,y]=mkCv(gw*2,gh*2),I=y.createImageData(gw*2,gh*2);for(let j=0;j<gh*2;j++)for(let i=0;i<gw*2;i++){const v=max(0,min(1,(hoehe(i*4,j*4)-p)/.022));I.data[(j*gw*2+i)*4+3]=255*v;}y.putImageData(I,0,0);y.globalCompositeOperation='source-in';if(f){y.fillStyle=f;y.fillRect(0,0,gw*2,gh*2);}return m;};
 const auftrag=m=>{x.imageSmoothingQuality='high';x.drawImage(m,0,0,gw*8,gh*8);};
 const [L2,l]=mkCv(1688,780);l.setTransform(1,0,0,1,0,0);l.drawImage(cv,0,0);
 x.setTransform(1,0,0,1,0,0);const g=x.createLinearGradient(0,0,0,780);g.addColorStop(0,'#2b7f9e');g.addColorStop(1,'#1d5f86');x.fillStyle=g;x.fillRect(0,0,1688,780);x.setTransform(o.k,0,0,o.k,0,0);
 const Rn=mulberry32(5);for(let i=0;i<190;i++){const a=Rn()*2460-40,b=Rn()*1130,l0=60+Rn()*130;x.fillStyle=i%2?'rgba(196,240,234,.26)':'rgba(8,38,70,.22)';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l0*.5,b-16,a+l0,b+5);x.quadraticCurveTo(a+l0*.5,b+4,a,b);x.fill();}
 auftrag(mask(.20,'rgba(110,196,200,.55)'));auftrag(mask(.26,'rgba(214,246,238,.8)'));auftrag(mask(.285,TO));
 {const m=mask(.305),y=m.getContext('2d');y.globalCompositeOperation='source-in';const [B,b2]=mkCv(1688,780);b2.imageSmoothingQuality='high';b2.drawImage(m,0,0,gw*8*o.k,gh*8*o.k);b2.globalCompositeOperation='source-in';b2.drawImage(L2,0,0);x.setTransform(1,0,0,1,0,0);x.drawImage(B,0,0);x.setTransform(o.k,0,0,o.k,0,0);}
 o.hug();
 const A=[];const add=(sp,a,b,t,akt,w)=>A.push([b,()=>o.ant(sp,a,b,t,akt,w)]),tr=(a,b,t)=>A.push([b,()=>traegt('lasius',a,b,t,50)]),trR=(a,b,t)=>A.push([b,()=>traegt('rufa',a,b,t,50)]);
 for(const [a,b,t] of[[420,672,.05],[540,690,0],[655,688,.02],[770,680,-.05],[880,665,-.1],[985,640,-.2]])trR(a,b,t);
 for(const [a,b,t] of[[1990,556,PI],[1860,548,PI],[1735,520,3.2],[1610,505,3.2],[1480,498,3.0]])tr(a,b,t);
 for(const [a,b,t] of[[480,640,.1],[720,650,0],[930,625,-.1]])add('rufa',a,b,t,'lauf');for(const [a,b,t] of[[1800,560,PI],[1550,545,PI]])add('lasius',a,b,t,'lauf');
 for(let i=0;i<14;i++)add('rufa',1090+hash2(i,1,8)*125,430+hash2(i,2,8)*300,(hash2(i,3,8)-.5)*1.2,'biss',54);
 for(let i=0;i<13;i++)add('lasius',1215+hash2(i,4,8)*125,420+hash2(i,5,8)*280,PI+(hash2(i,6,8)-.5)*1.2,'biss',54);
 A.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(let i=0;i<7;i++)larve(1010+(i%4)*32,560+(i/4|0)*26,14,i%3?.5:.8,i);for(let i=0;i<5;i++)larve(1385+(i%3)*32,560+(i/3|0)*26,14,i%3?.5:.8,i+3);
 for(const [a,b,t,sp] of[[1290,850,2.4,'lasius'],[1090,880,.6,'rufa'],[1420,790,1.2,'rufa'],[800,480,3.6,'rufa'],[1620,350,.3,'lasius']]){twZeig(sp,1,'lauf',.4,a,b,t,50,x);x.strokeStyle='rgba(222,250,244,.8)';x.lineWidth=5;x.beginPath();x.ellipse(a,b+8,36,15,0,.2,2.9);x.stroke();}
 for(let i=0;i<120;i++){const a=hash2(i,1,3)*2500,b=hash2(i,2,9)*1109,l1=34+hash2(i,3,3)*40;x.strokeStyle='rgba(214,240,246,'+(.2+hash2(i,4,4)*.3)+')';x.lineWidth=4;x.beginPath();x.moveTo(a,b);x.lineTo(a-l1*.28,b+l1);x.stroke();}
 o.namen();phase(3,'Hochwasser','0:20');titel('Oben bleibt nur ein trockener Hügel. Beide wollen drauf.');}
// Bewuchs an Decke und Boden der Gänge: Moos, Haarwurzeln, kleine Pilze. Liegt hinter den Tieren
const bewuchs=()=>{const x=ctx,Rn=mulberry32(9),fr=(a,b)=>inNest(a,b)&&N.t[nIdx(a,b)]===0,rv=(a,b)=>N.rv[nIdx(a,b)];
 for(let b=1;b<NH;b++)for(let a=0;a<NW;a++){if(!fr(a,b)||rv(a,b))continue;
  if(!fr(a,b-1)&&N.t[nIdx(a,b-1)]!==3&&hash2(a,b,3)<.36){const m=.25+Rn()*.5,n=2+(Rn()*2|0);for(let i=0;i<n;i++){const u=X(a+m)+(i-n/2)*3.4+(Rn()-.5)*2.4,v=Y(b)+3,l=[13,7,10][i%3]*(.6+Rn()*.7),e=(Rn()-.5)*11;for(const [f,w] of[['rgba(28,11,5,.8)',1.9],['#94683f',.9]]){x.strokeStyle=f;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(u,v-5);x.bezierCurveTo(u+e*.2,v+l*.3,u+e,v+l*.5,u+e*.5,v+l);x.stroke();}}}
  if(!fr(a,b+1)&&N.t[nIdx(a,b+1)]!==3&&b>4&&Math.abs(a-c.chambers[0].gx)>2){const h=hash2(a,b,7),u=X(a+.5),v=Y(b+1)-1;if(h<.42){const w=LY.ts*(.3+Rn()*.22),hh=5+Rn()*2.4,p=new Path2D();p.moveTo(u-w,v+3);for(let i=0;i<=11;i++){const t=i/11,k=sin(t*PI)**.55;p.lineTo(u-w+2*w*t,v+1-hh*k*(.78+.22*hash2(a*13+i,b,5))-(i%2?1.3:0));}p.lineTo(u+w,v+3);p.quadraticCurveTo(u,v+5.5,u-w,v+3);x.lineJoin='round';x.strokeStyle='#1a1206';x.lineWidth=2.6;x.stroke(p);x.fillStyle='#4f6a26';x.fill(p);x.save();x.clip(p);x.fillStyle='#7d9a3e';x.beginPath();x.ellipse(u-w*.25,v-hh*.75,w*.75,hh*.5,-.08,0,7);x.fill();x.strokeStyle='rgba(28,40,10,.55)';x.lineWidth=.9;for(let i=0;i<9;i++){const q=u-w*.85+w*1.7*i/8;x.beginPath();x.moveTo(q,v+2);x.lineTo(q+(i%2?1.5:-1),v-hh*.35-Rn()*2);x.stroke();}x.restore();}
   else if(h<.72)for(const [d,g] of[[-5,1],[4,.72]]){x.save();x.translate(u+d,v+1);x.scale(g*.2,g*.2);kor(x,PP('M-9 0C-6 -20 -7 -34 -5 -46L7 -46C6 -30 8 -16 11 0Z'),'#e8d2a8',[-9,-46,20,46],{lw:7,ol:'#1a0c06'});kor(x,PP('M-36 -42C-34 -74 34 -76 37 -42C18 -34 -18 -34 -36 -42Z'),'#b9683a',[-36,-74,74,38],{lw:7,ol:'#1a0c06',tex:y=>{y.fillStyle='rgba(255,226,180,.6)';for(const [p,q,z] of[[-14,-58,5],[8,-63,6],[20,-50,4]]){y.beginPath();y.ellipse(p,q,z,z*.7,0,0,7);y.fill();}}});x.restore();}}}};
if(nr[0]==='o'){const bg=schlachtfeld(2.06),x=ctx,hu=(q,a,b)=>x.drawImage(hugOben(q),a-150,b-150,300,300),N1=[300,452],N2=[2300,452];
 const W0=a=>466+sin(a*.0062)*16,zug=()=>{const L=[],add=(sp,a,b,t,k,w)=>L.push([b,()=>tier(sp,a,b,t,k,(a*.137+b*.31)%1,w)]);
  for(let i=0;i<30;i++){const a=870+i*24+hash2(i,4,2)*14;add('lasius',a,W0(a)+(i%4-1.5)*36+(hash2(i,2,1)-.5)*22,PI+(hash2(i,9,1)-.5)*.5,'lauf',47);}
  for(let i=0;i<8;i++){const b=386+i*21;add('rufa',668+hash2(i,1,4)*44,b,(hash2(i,3,4)-.5)*1.1,'biss',52);add('lasius',728+hash2(i,5,4)*46,b+8,PI+(hash2(i,7,4)-.5)*1.1,'biss',49);}
  for(const [a,b,t] of[[560,440,.1],[520,484,-.1],[590,508,.05],[486,432,.15]])add('rufa',a,b,t,'lauf',50);for(const [a,b,t] of[[640,520,2.1],[800,404,.7]])L.push([b-90,()=>tier('lasius',a,b,t,'tot',.8,46)]);
  L.sort((p,q)=>p[0]-q[0]).forEach(l=>l[1]());};
 if(nr==='o0'){cv.width=1688;cv.height=584;const k=1688/2600;x.setTransform(k,0,0,k,0,0);x.imageSmoothingQuality='high';x.drawImage(bg,0,0,2600,900);hu(c.qKey,...N1);hu('warrior',...N2);zug();x.setTransform(1,0,0,1,0,0);T('Dein Nest',N1[0]*k,N1[1]*k-50,30,'#ffd23a','center');T('Gegner',N2[0]*k,N2[1]*k-50,30,'#a9c8ff','center');return cv.toDataURL('image/png');}
 const m={o1:640,o2:1290,o3:1960}[nr],z=2*844/820;x.setTransform(z,0,0,z,-(m-410)*z,390-450*z);x.imageSmoothingQuality='high';x.drawImage(bg,0,0,2600,900);hu(c.qKey,...N1);hu('warrior',...N2);zug();return cv.toDataURL('image/png');}
if(nr[0]==='b'){R.qx=0;auf(13,4);zu();LY={ts:29,ox:45,oy:-84};mal();window.__meide=[[9,3,18.5,12.8],[-3,13.4,23,17],[17,11.4,30,14.6],[23,0,30,5.8]];erdDeko(ctx,N,LY,31,Q);bewuchs();}
const falle=(k,a,b,w)=>{if(k==='stein'){stein(a,b,w);}if(k==='harz')harz(a,b+w*.2,w*1.1,w*.3);if(k==='tor'){ctx.save();ctx.translate(a,b);tier('rufa',0,0,-1.57,'ruhe',.2,w*1.15);ctx.restore();}if(k==='grube'){for(let i=0;i<5;i++)blatt(ctx,a-w*.5+i*w*.25,b+sin(i*2)*3,w*.4,w*.14,.2+sin(i*3)*.4,i%2?'#a8743a':'#c8924c');}};
if(nr==='b1'){stein(X(13.5),Y(5.75),46,.2);harz(X(13.5),Y(6.75),50,10);harz(X(12),Y(8.98),50,8);for(const [a,d,t,f] of[[15.9,2,-.05,0],[17,-1,.1,1],[18,2,-.12,0],[18.8,-1,.06,1],[16.5,4,.14,1],[17.6,5,-.06,0],[18.5,4,.08,1]])blatt(ctx,X(a),Y(9.0)+d,37,9,t,f?'#a8743a':'#8a5426',{lw:2.4});
 for(const [a,b,t] of[[7.5,8.5,.2],[10.8,8.4,2.9],[12.6,8.4,.4],[14.6,8.4,2.8],[16,8.4,.3]])tier('rufa',X(a),Y(b),t,'grab',.4,32);
 fetzen(560,302,300,66,4);['stein','harz','tor','grube'].forEach((k,i)=>{falle(k,600+i*62,k==='grube'?300:k==='harz'?290:298,k==='harz'?30:34);T(String([3,2,4,2][i]),626+i*62,324,15,'#ffd23a','center');});
 ctx.globalAlpha=.72;stein(X(20.6),Y(5.0),42,-.2);ctx.globalAlpha=1;finger(X(21.1),Y(5.5),.95);uhr('0:41');T('Noch 6 Punkte',724,66,14,'#ffd23a');titel('Erst baust du dein Nest zur Festung.',372,19);}
if(nr==='b2'){harz(X(12),Y(8.98),52,8);const x=ctx;x.strokeStyle='rgba(255,236,200,.75)';x.lineCap='round';for(const [d,l] of[[-15,46],[-5,66],[7,58],[16,40]]){x.lineWidth=3;x.beginPath();x.moveTo(X(13.5)+d,Y(4.4)-l*.2);x.lineTo(X(13.5)+d,Y(4.4)+l*.6);x.stroke();}
 for(const [a,b,t] of[[13.2,7.9,2.4],[13.9,8.0,.6],[13.6,7.4,1.3]])twZeig('lasius',1,'tot',.8,X(a),Y(b),t,34,x);stein(X(13.5),Y(7.1),50,.5);for(let i=0;i<14;i++){const t=i/14*7,d=30+hash2(i,1,1)*16;klump(x,X(13.5)+cos(t)*d,Y(7.5)+sin(t)*d*.5,3+hash2(i,2,1)*4,'#c79a6a',mulberry32(i+3),{lw:1.8,un:.2,q:.8,gl:.1});}
 for(const [a,b,t,k] of[[11.3,8.62,3.0,'biss'],[12.3,8.66,2.9,'biss'],[10.2,8.4,3.1,'biss'],[9.3,8.55,3.2,'biss'],[13.5,2.9,1.57,'lauf'],[13.3,3.7,1.4,'lauf'],[13.75,4.35,1.7,'lauf'],[15.2,8.4,0,'lauf'],[16.3,8.35,.1,'lauf']])tier('lasius',X(a),Y(b),t,k,(a*.37)%1,34);
 for(const [a,b,t] of[[7.7,8.35,.1],[8.3,8.8,-.1],[18.2,8.3,3.1],[17.9,8.85,3.3],[12.9,9.6,-1.4],[14.1,9.5,-1.8]])tier('rufa',X(a),Y(b),t,'biss',.5,36);
 finger(X(14.7),Y(5.4),1);T('Jetzt!',X(15.6),Y(5.35),26,'#ffd23a','left',-.07);uhr('1:12');T('Du verteidigst',716,66,14,'#ffb067');titel('Dann stürmt der andere. Du löst jede Falle selbst aus.',372,19);}
if(nr==='b3'){stein(X(13.5),Y(7.1),50,.5);harz(X(12),Y(8.98),52,8);for(const [a,b,t] of[[13.0,8.0,2.4],[14.0,8.0,.6],[11.4,8.62,2.9],[12.4,8.66,3.4]])twZeig('lasius',1,'tot',.8,X(a),Y(b),t,32,ctx);
 const x=ctx;x.strokeStyle='#ff5a3a';x.lineWidth=5;x.lineCap='round';x.setLineDash([2,11]);x.beginPath();x.moveTo(X(13.5),Y(3));x.lineTo(X(13.5),Y(6.1));x.stroke();x.beginPath();x.moveTo(X(14.6),Y(8.45));x.quadraticCurveTo(X(16.5),Y(8.1),X(18.3),Y(8.5));x.stroke();x.setLineDash([]);
 const kreuz=(a,b)=>{for(const [f,w] of[[TO,10],['#ff5a3a',5.5]]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(a-8,b-8);x.lineTo(a+8,b+8);x.moveTo(a+8,b-8);x.lineTo(a-8,b+8);x.stroke();}};kreuz(X(18.8),Y(8.5));
 const kerbe=(n,a,b)=>{for(const [f,w] of[[TO,6.5],[HE,3]]){x.strokeStyle=f;x.lineWidth=w;for(let i=0;i<n;i++){const g=(i/5|0)*36;x.beginPath();if(i%5===4){x.moveTo(a+g-5,b+15);x.lineTo(a+g+27,b+3);}else{x.moveTo(a+g+(i%5)*7+sin(i*3),b);x.lineTo(a+g+(i%5)*7-1,b+18);}x.stroke();}}};
 kerbe(7,X(14.75),Y(7.12));kerbe(4,X(8.6),Y(7.12));T('Hier war Schluss',X(20.2),Y(7.72),16,'#ffb09a','center',-.03);fetzen(-10,40,300,60,3);T('Dornfels',24,46,29,'#ffd23a');T('dein Nest, 3 Stürme gehalten',24,64,13);uhr('Sieg',752,40);titel('Danach siehst du, was gehalten hat, und änderst eine Sache.',372,18);}
return cv.toDataURL('image/png');};
