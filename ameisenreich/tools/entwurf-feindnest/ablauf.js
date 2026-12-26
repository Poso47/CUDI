// Skizze: Ablauf eines Überfalls. Nest im echten Nestbild, Wiese in der echten Wiese
const FL=31; window.TIERE=[]; window.ZIEL=[0,0];
window.nestBau=()=>{ settings.tippZu=true; $('menu').hidden=true; newGame({mode:'story',level:8,species:'lasius',queen:'fertile',deck:['lasius','flavus','rufa','oeco'],seed:4242}); const c=G.colonies[0]; tmNest(c,1); c.food=90; c.mat.chit=26;
 const st=CanvasRenderingContext2D.prototype,a=st.fillText,b2=st.strokeText,weg=t=>/^\d+ \/ \d+$/.test(t); st.fillText=function(t,...k){ if(!weg(t)) a.call(this,t,...k); }; st.strokeText=function(t,...k){ if(!weg(t)) b2.call(this,t,...k); };
 const alt=window.leichen; window.leichen=L=>{ window.LL=L; alt&&alt(L); for(const f of TIERE) f(L); }; window.bar=()=>{}; setSpeed(0); setView('under'); rtool={k:'none'}; revHud(); $('app').querySelectorAll('#bar,#goals,#top,.fab').forEach(e=>e.style.visibility='hidden'); };
const mitte=(c,z)=>{const T=zTiles(c,z);return [T.reduce((s,i)=>s+i%NW,0)/T.length,T.reduce((s,i)=>s+(i/NW|0),0)/T.length];};
const auf0=(N,x,y)=>{const i=nIdx(x,y);N.t[i]=0;N.mk[i]=0;if(N.it)N.it[i]=0;return i;};
const feind=(c,x,y,an,biss,k='earwig',T=1)=>c.rev.inv.push({k,T,hp:40,maxHp:40,wave:true,king:false,inn:{i:nIdx(x|0,y|0),j:nIdx(x|0,y|0),t:1},cd:9,ph:Math.random()*8,loot:0,stun:0,ven:0,brut:false,na:an,hitA:biss?G.t-.27:-9});
const ameise=(c,sp,x,y,an,biss)=>{const a=revAnt(c,sp,nIdx(x,y));a.na=an;a.nx=0;a.ny=.05;if(biss)a.bisT=G.t-.27;return a;};
const brut1=(c,x,y,t,sp='lasius')=>c.rev.brood.push({sp,t,home:false,i:nIdx(x,y),car:null});
const brocken=(L,l)=>{for(const [k,x,y,r,t] of l){const X=L.ox+x*L.ts,Y=L.oy+y*L.ts;ctx.save();ctx.translate(X,Y);ctx.rotate(t||0);sorte(k,0,0,r*L.ts);ctx.restore();}};
const kam=(x,y,ts)=>{camAuto=false;ncam.ts=ts;ncam.x=x;ncam.y=y;window.CAMF=[x,y,ts];};
window.nestStand=n=>{const c=G.colonies[0],R=c.rev,q=c.chambers[0];R.inv.length=0;c.ants.length=0;R.brood.length=0;TIERE.length=0;NEST.key='';$('app').querySelectorAll('.tippK,#tippK,#rtipp,#ralarm').forEach(e=>e.style.visibility='hidden');
 const eier=()=>{[[7,5,.1],[8,5,.45],[9,5,.6],[10,5,.2],[7,6,.8],[8,6,.5],[10,6,.55],[9,6,.15]].forEach(([x,y,t])=>brut1(c,x,y,t));};
 if(n==='futter'){c.food=revStore(c)*.72;c.mat.chit=26;feind(c,16,5,1.2,1);feind(c,19,5,2.0,1);feind(c,15,4,.2,0);feind(c,13,3,1.2,0);kam(16.1,5.1,56);TIERE.push(L=>klumpen([['leaf',L.ox+17.2*L.ts,L.oy+6.35*L.ts,1],['berry',L.ox+18.9*L.ts,L.oy+5.75*L.ts,2],['carcass',L.ox+15.7*L.ts,L.oy+4.9*L.ts,3],['leaf',L.ox+17.9*L.ts,L.oy+5.3*L.ts,4]],L.ts*.11));}
 if(n==='brut'){c.food=2;eier();feind(c,10,5,2.8,1);feind(c,9,4,1.9,1);feind(c,12,4,3.0,0);ameise(c,'flavus',8,6,-.7,1);ameise(c,'lasius',7,5,-.4,0);kam(10.4,5.1,56);}
 if(n==='chitin'){c.food=1;c.mat.chit=40;feind(c,18,6,3.0,1);feind(c,17,4,1.9,1);feind(c,19,5,2.6,0);kam(16.1,5.1,56);TIERE.push(L=>brocken(L,[['chit1',17.9,6.93,.1,.5],['chit2',18.5,6.9,.09,-.6],['chit',19.1,6.94,.08,.9],['chit1',16.9,5.6,.09,1.4]]));}
 if(n==='koenigin'){c.food=1;c.mat.chit=0;feind(c,13,4,1.4,1);feind(c,14,3,2.0,0);feind(c,11,4,.1,0);ameise(c,'rufa',13,6,-1.3,1);ameise(c,'rufa',14,5,-2.0,1);kam(13.9,5.5,60);}
 if(n==='nah'){newGame({mode:'story',level:8,species:'lasius',queen:'fertile',deck:['lasius','flavus','rufa','oeco'],seed:4242});const d=G.colonies[0],N=d.nest,p=d.chambers[0];d.ants.length=0;d.rev.brood.length=0;d.rev.sawQ=true;for(let x=p.gx;x<p.gx+9;x++)auf0(N,x,p.gy+1);const T=[];for(let y=0;y<2;y++)for(let x=0;x<4;x++)T.push(auf0(N,p.gx+5+x,p.gy+2+y));N.ver++;for(const i of T)if(revBau(d,i,'lager',true))N.fit[i]=1;d.rev.mv++;d.food=revStore(d)*.8;d.mat.chit=20;setSpeed(0);setView('under');rtool={k:'none'};revHud();$('app').querySelectorAll('#bar,#goals,#top,.fab').forEach(e=>e.style.visibility='hidden');window.QN=[p.gx,p.gy];feind(d,p.gx,p.gy,1.2,1);feind(d,p.gx+1,p.gy,1.9,0);feind(d,NW>>1,Math.max(0,p.gy-2),1.5,0);kam(p.gx+3.2,p.gy+1,60);}
 return {q:[q.gx,q.gy]};};
window.nestClip=()=>({x:117,y:47,width:610,height:343});
// ---- Wiese
window.wieseBilder=async()=>{newGame({mode:'story',level:8,species:'lasius',queen:'fertile',deck:['lasius','flavus','rufa','oeco'],seed:4242});setSpeed(0);const S=3,W0=1300,H0=820,NX=235,NY=300,HX=1010,HY=520,pl=G.colonies[0],q=pl.qKey;Object.assign(G,{W:W0,H:H0,biome:'meadow',seasons:false,rocks:[]});G.opts.seed=31;pl.x=HX;pl.y=HY;G.colonies=[pl];G.sites=[{x:NX,y:NY+4},{x:HX,y:HY}];
 for(const [sp,st] of[['o0',2],['rufa',1],['lasius',1]])for(const a of['lauf','biss','tot','ruhe'])twSatz(sp,st,a);for(let i=0;i<600&&TW.jobs.length;i++)twTick(60);
 const bg=wieseScharf(S),W=weltVon('meadow',1),R=mulberry32(4);
 const bild=(X,Y,w,L,extra)=>{const h=w*9/16,F=1560/w,[c,x]=mkCv(1560,Math.round(1560*9/16));x.imageSmoothingQuality='high';x.drawImage(bg,X*S,Y*S,w*S,h*S,0,0,c.width,c.height);x.setTransform(F,0,0,F,-X*F,-Y*F);x.lineJoin=x.lineCap='round';
  const M=[[NY+30,()=>nestMal(x,'earwig',NX,NY+22,170,W,5)],[HY+20,()=>x.drawImage(hugOben(q),HX-114,HY-114,228,228)]];
  for(const [k,a,b,an,akt='lauf',ph=R()] of L)M.push([k==='h'?b+400:akt==='tot'?b-20:(Math.hypot(a-HX,b-HY)<90?b+60:b),()=>{const l=k==='o'||k==='h'?33:0,w0=k==='rufa'?48:42;x.save();if(k==='h'){x.beginPath();x.rect(a-60,b-60,120,an>0?60+9:60);x.clip();}x.fillStyle='rgba(20,10,0,.3)';if(k!=='h'){x.beginPath();x.ellipse(a+3,b+5,(l||w0*.6)*.5,(l||w0*.6)*.2,an,0,7);x.fill();}l?twFeind('earwig',1,akt,ph,a,b,an,l,x):twZeig(k,1,akt,ph,a,b,an,w0,x);x.restore();}]);
  M.sort((a,b)=>a[0]-b[0]).forEach(m=>m[1]());if(extra)extra(x);return c.toDataURL('image/jpeg',.92);};
 const schlag=(x,a,b,r)=>{x.save();x.translate(a,b);x.strokeStyle='#170a08';x.fillStyle='#fff3c8';x.lineWidth=2.4;x.beginPath();for(let i=0;i<14;i++){const t=i/14*6.283,d=(i%2?.42:1)*r*(.8+R()*.4);i?x.lineTo(Math.cos(t)*d,Math.sin(t)*d):x.moveTo(Math.cos(t)*d,Math.sin(t)*d);}x.closePath();x.stroke();x.fill();x.restore();};
 const O={};
 O.w1=bild(30,175,400,[['o',112,318,3.0],['o',352,322,.4],['o',176,364,2.6],['o',286,372,.9,'ruhe']]);
 O.w2=bild(130,190,520,[['o',318,316,.3],['o',192,342,2.2,'ruhe'],['o',400,352,.42],['o',462,330,.05],['o',498,392,.6],['o',566,368,.22]]);
 O.w3=bild(620,330,520,[['o',708,440,.2],['o',742,492,-.1],['o',800,452,.42],['o',838,508,.02],['o',668,488,.3],['lasius',905,470,.5],['lasius',930,585,2.6]]);
 O.w4=bild(590,330,430,[['o',706,440,.25,'biss',.45],['rufa',742,456,3.4,'biss',.45],['rufa',716,402,1.9,'biss',.4],['o',812,498,.0,'biss',.45],['rufa',852,502,3.2,'biss',.45],['rufa',822,540,-1.7,'biss',.4],['o',760,532,1.1,'tot',1],['rufa',908,446,2.9],['rufa',936,500,3.1],['o',648,486,.15]],x=>{schlag(x,726,446,11);schlag(x,832,500,11);});
 O.w5=bild(815,425,390,[['h',HX-4,HY-6,1.2],['o',HX-46,HY+8,-.35],['o',HX-88,HY+40,-.5],['o',HX+38,HY+36,-2.3],['o',HX-124,HY+76,-.6],['rufa',HX+96,HY+48,3.6],['lasius',HX+110,HY-10,3.3]]);
 return O;};
