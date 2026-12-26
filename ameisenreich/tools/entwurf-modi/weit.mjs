// Ganzes Feld von Eroberung und Lange Nacht mit echtem Abstand der Nester. node weit.mjs <Ordner>
// Maß: Ameise 46, Nest 300, zwischen den Nestern über sechs Nestbreiten. Zeichenteile kommen aus modi2.js
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),D=path.dirname(fileURLToPath(import.meta.url)),A=process.argv[2];
let q=fs.readFileSync(path.join(D,'modi2.js'),'utf8').replace('window.modi2=','window.weit=').replace('W0=844,H0=390,AUS=1688/844','W0=2400,H0=1109,AUS=.72');
const a=q.indexOf("if(nur!=='nacht'){"),m=q.indexOf("if(nur!=='baum'){"),n=q.indexOf('// Bild 1: Dämmerung'); q=q.slice(0,a)+'{'+q.slice(m+"if(nur!=='baum'){".length,n)+`
const oben=(x,f)=>{x.save();x.scale(W0/844,W0/844);f(x);x.restore();},N1=[210,640],N2=[2190,520];
const pfad=(...P)=>{const O=[];for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,d]=P[i+1],n=max(2,hypot(c-a,d-b)/85|0);for(let j=0;j<n;j++){const t=j/n;O.push({x:a+(c-a)*t+sin(j*2.1+i)*26,y:b+(d-b)*t+cos(j*1.7+i*2)*30});}}return O;};
{// Der letzte Baum: Stamm in der Mitte, fünf Wurzeln ungleich lang, jede endet in Reichweite eines Volks
 const M=[1190,430],bs=.9,fl=[...pfad(N1,[560,700],[700,900]),...pfad(N1,[420,330],[640,250]),...pfad(N2,[1850,760],[1700,860]),...pfad(N2,[1980,260],[1760,230]),{x:1190,y:520},{x:1290,y:900},{x:1330,y:980},{x:1180,y:1010}].map(o=>o),bg=wiese('meadow',fl,55,bs);
 O.e1=bild(bg,bs,1200,554,1,x=>{hug(x,Q1,N1[0],N1[1],300);hug(x,Q2,N2[0],N2[1],300);
  const w=(P,o)=>wurzel(x,P.map(([a,b,r])=>[M[0]+a,M[1]+b,r]),o);
  w([[60,-40,44],[190,-70,38],[330,-160,31],[450,-215,22],[590,-190,13],[700,-235,6]],{s:5});
  w([[-60,-40,46],[-190,-50,39],[-320,-130,32],[-430,-190,25],[-560,-165,15],[-660,-215,6]],{s:1,saft:1,bis:.62,wer:MEIN,zahl:7,gr:1.5});
  w([[10,10,46],[30,130,40],[110,250,34],[70,340,26],[120,410,16],[100,480,7]],{s:3});
  w([[-60,10,48],[-170,110,42],[-250,230,35],[-400,280,28],[-480,400,18],[-620,430,8]],{s:2});
  w([[60,10,46],[190,90,42],[290,210,35],[430,310,28],[590,330,18],[700,430,8]],{s:4,saft:1,bis:.4,wer:FREMD,zahl:6,gr:1.5});
  stamm(x,M[0],M[1],1.62);laub(x,[[-300,-400,80,'#5f9f34'],[-190,-430,96,'#6fae3a'],[190,-430,92,'#5f9f34'],[310,-400,86,'#5a9a30'],[400,-440,70,'#6aa838']].map(([a,b,r,c])=>[M[0]+a,M[1]+b,r,c]),7);
  const L=[];for(const [s,a,b,an,k,p] of[[ICH,560,210,.3,'biss',.4],[ICH,600,300,-.9,'biss',.5],[ICH,500,250,-.2,'lauf',.1],[ICH,400,330,-.5,'lauf',.7],[ICH,335,420,-.9,'lauf',.3],[ICH,640,890,-.4,'biss',.45],[ICH,590,820,.6,'biss',.3],[ICH,520,770,.6,'lauf',.2],[ICH,430,720,.4,'lauf',.8],[ICH,360,690,.2,'lauf',.5],[ICH,1232,890,.2,'biss',.4],[ICH,1150,850,.3,'lauf',.6],[ER,1390,880,3.0,'biss',.4],[ER,1480,900,2.9,'lauf',.3],[ER,1840,830,3.0,'biss',.4],[ER,1790,900,-2.4,'biss',.5],[ER,1900,760,2.5,'lauf',.3],[ER,1970,690,2.4,'lauf',.8],[ER,2040,630,2.4,'lauf',.4],[ER,1880,170,2.9,'lauf',.5],[ER,1810,240,-2.6,'biss',.4],[ER,1960,240,-2.7,'lauf',.1],[ER,2060,340,-2.3,'lauf',.6]])L.push([b,()=>tier(x,s,a,b,an,k,p,50)]);ord(L);
 },x=>oben(x,x=>{stand(x,[MEIN,'#4c3a30','#4c3a30','#4c3a30',FREMD],'0:50');text(x,'Das ganze Feld. Jeder Weg zum Baum kostet Zeit.');}));}
{// Lange Nacht: Glut am eigenen Hügel, zwei fremde Glutsteine auf dem Weg, der größte in der Mitte
 const n1=[230,470],n2=[2170,560],bs=.9,G5=[[430,620,2.1],[1980,740,2.1],[850,300,1.4],[1610,880,1.4],[1210,560,2.7]],bg=wiese('meadow',[...pfad(n1,[430,620],[850,820],[1210,560]),...pfad(n2,[1980,740],[1560,420],[1210,560]),...pfad([850,300],[1210,560],[1610,880])],71,bs);
 O.n1=bild(bg,bs,1200,554,1,x=>{hug(x,Q1,n1[0],n1[1],300);hug(x,Q2,n2[0],n2[1],300);const L=G5.map(([a,b,g])=>[b+26*g,()=>glut(x,a,b,g)]),tr={620:1,1750:1};
  for(const [s,a,b,an,k,p] of[[ICH,350,570,.8,'biss',.4],[ICH,510,560,2.6,'biss',.3],[ICH,360,680,-.5,'biss',.5],[ICH,500,690,-2.4,'grab',.3],[ICH,310,580,.9,'lauf',.3],[ICH,740,360,PI-.5,'lauf',.4],[ICH,790,250,.6,'biss',.4],[ICH,620,470,PI-.7,'lauf',.7],[ICH,940,650,-.4,'lauf',.4],[ICH,1010,620,-.4,'lauf',.9],[ICH,1090,590,-.3,'lauf',.2],[ER,1330,570,PI,'biss',.4],[ER,1410,520,2.8,'lauf',.3],[ER,1480,480,2.7,'lauf',.8],[ER,1900,690,.5,'biss',.4],[ER,2070,700,2.6,'biss',.3],[ER,1910,810,-.6,'biss',.5],[ER,1750,810,-.4,'lauf',.3],[ER,1680,840,PI-.2,'biss',.4],[ER,2090,660,2.2,'lauf',.6]])L.push([b,()=>{tier(x,s,a,b,an,k,p,50);if(tr[a])kohle(x,a+cos(an)*32,b+sin(an)*32,1.25);if(a===310||a===2090)klump(x,a+cos(an)*30,b+sin(an)*30,9,s===ICH?'#e2b04a':'#c2384c',R,{lw:2.4,un:.1});}]);ord(L);
  nacht(x,[[370,590,390],[2040,670,390],[850,310,215],[1610,880,215],[1210,560,330],[600,490,95,.8],[1780,800,95,.8]],.7);
  eisrand(x,[[-30,-30],[760,-30],[640,40],[420,24],[250,90],[110,70],[-30,190]],3,[[120,86,110,-.2],[270,66,72,.3],[600,40,70,.1]]);eisrand(x,[[1300,-30],[1330,20],[1600,60],[1850,26],[2130,70],[2260,190],[2430,290],[2430,-30]],6,[[2200,160,120,.25],[1620,66,70,-.2],[1880,40,86,.1]]);eisrand(x,[[1840,1140],[1900,1050],[2100,1060],[2260,960],[2430,900],[2430,1140]],8,[[2210,1000,100,.12],[2000,1070,64,-.1]]);eisrand(x,[[-30,960],[130,1010],[300,1080],[420,1140],[-30,1140]],9,[[150,1040,84,-.15]]);
  flocken(x,150,4);
 },x=>oben(x,x=>{waerme(x,'22','19','0:40');text(x,'Das ganze Feld. Zwischen den Glutsteinen ist es kalt.');}));}}
const U={};for(const k in O)U[k]=O[k].toDataURL('image/jpeg',.92);return U;};`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:560}}); p.on('pageerror',e=>console.log('FEHLER',(e.stack||'').slice(0,500))); await p.goto('file://'+path.join(D,'../../index.html')+'#ohnefilm'); await p.waitForTimeout(1500); await p.addScriptTag({path:path.join(D,'../entwurf-feindnest/nester.js')}); await p.addScriptTag({content:q});
const u=await p.evaluate(()=>weit()); for(const [n,d] of Object.entries(u)) fs.writeFileSync(path.join(A,n+'_weit.jpg'),Buffer.from(d.split(',')[1],'base64')); await b.close();
