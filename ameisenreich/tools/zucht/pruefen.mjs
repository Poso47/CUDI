import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'; import fs from 'fs';
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.setContent('<i></i>');for(const f of['gen-prototyp.js','regeln-prototyp.js'])await p.addScriptTag({content:fs.readFileSync(new URL(f,import.meta.url),'utf8')});
console.log(JSON.stringify(await p.evaluate(()=>{const S=[A(BASE.feuer,0,'g'),A(BASE.gruen,0,'s'),A(BASE.wespe,0,'s'),A(BASE.hirsch,1,'e'),A(BASE.nashorn,1,'s'),A(BASE.marien,1,'g'),A(BASE.orchidee,3,'l')];
 const r=rng(9);let pop=S.slice(),bad=0,n=0,mx=0,mn=99,main=0,bm=0,ver=0,ges=0;
 for(let gen=0;gen<10;gen++){const next=[];while(next.length<2000){const a=pop[r()*pop.length|0],c=pop[r()*pop.length|0];ges++;const q=rate(a,c);if(!q){ver++;continue;}if(r()<q)next.push(breed(a,c,r));}
  for(const x of next){n++;const s=stats(x),t=s.reduce((u,v)=>u+v,0);if(t!==Math.round(x.bud))bad++;mx=Math.max(mx,Math.max(...s)/t);mn=Math.min(mn,Math.min(...s)/t);bm=Math.max(bm,x.bud);const h=ph(clampG(x.g));main=Math.max(main,MAIN.filter(k=>h[k]>TH[k]).length);}pop=next.concat(S);}
 const tries=(a,c)=>{let e=0,q=1;for(let f=0;f<60;f++){e+=q;q*=1-rate(a,c,f);}return +e.toFixed(1);};
 const T=(x,y,k)=>[k,+(rate(x,y)*100).toFixed(0),tries(x,y)];const L=(pos,rar)=>A(BASE.feuer,pos,rar);
 const climb=(rar)=>{let a=A(BASE.feuer,0,rar),c=A(BASE.gruen,0,rar);for(let i=0;i<60;i++){const L=Array.from({length:6},()=>breed(a,c,r)).sort((x,y)=>y.bud-x.bud);a=L[0];c=L[1];}return [rar,+a.bud.toFixed(0),a.rar];};
 return{klettern:['g','s','e'].map(climb),tiere:n,falscheSumme:bad,maxAnteil:mx,minAnteil:mn,maxPunkte:bm,maxHauptmerkmale:main,verbotenProzent:+(100*ver/ges).toFixed(0),raten:[T(L(0,'g'),L(0,'g'),'g+g gleich'),T(L(0,'g'),L(1,'g'),'g+g Nachbar'),T(L(0,'s'),L(1,'s'),'s+s N'),T(L(0,'s'),L(0,'s'),'s+s gleich'),T(L(0,'e'),L(0,'e'),'e+e gleich'),T(L(0,'e'),L(1,'e'),'e+e N'),T(L(0,'l'),L(0,'l'),'l+l gleich'),T(L(0,'l'),L(1,'l'),'l+l N'),T(L(0,'g'),L(3,'g'),'fern')]};})));
await b.close();
