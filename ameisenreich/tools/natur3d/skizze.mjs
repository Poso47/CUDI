import {createRequire} from 'module'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'); import fs from 'fs';
const O=process.argv[2],Z=process.argv[3],b=await chromium.launch(),p=await b.newPage(); p.on('pageerror',e=>console.log('JS',e.message)); await p.goto('file:///home/user/CUDI/ameisenreich/index.html#ohnefilm'); await p.evaluate(()=>FILM.laden());
import {execFileSync} from 'child_process';execFileSync('python3',['-c',`from PIL import Image,ImageChops
for i in (1,3):
  b=Image.open('${O}/n%d.png'%i);w,h=b.size;r=Image.new('L',(w,h),255);e=int(w*.2)
  for k in range(e):r.paste(int(255*k/e),(w-k-1,int(h*.72),w-k,h))
  for k in range(e//2):r.paste(int(255*k/(e//2)),(k,int(h*.86),k+1,h))
  b.putalpha(ImageChops.multiply(b.getchannel('A'),r));b.save('${O}/n%d.png'%i)`]);
const I=[1,2,3].map(i=>'data:image/png;base64,'+fs.readFileSync(`${O}/n${i}.png`).toString('base64'));
const R=await p.evaluate(async I=>{const B=await Promise.all(I.map(s=>new Promise(k=>{const i=new Image();i.onload=()=>k(i);i.src=s;}))); await document.fonts.load('700 40px Fredoka');
 const N=[['Karmina','Königin der Ameisen','#ff9a4a','Lava und Bernstein'],['Lavinia','Königin der Bienen','#ffd23e','Wabengold und Fensterflügel'],['Nyxara','Königin der Spinnen','#a8b4ff','Sternennacht und Seide']],out=[];
 const mk=()=>{const c=document.createElement('canvas');c.width=1920;c.height=885;const x=c.getContext('2d');x.scale(1.5,1.5);return [c,x];};
 const tx=(x,s,a,b,f,c,l)=>{x.font=f+' Fredoka';x.lineJoin='round';x.strokeStyle='#160608';x.lineWidth=l;x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);};
 const gl=(x,a,b,r,c,al)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.save();x.globalAlpha=al;x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.restore();};
 {const [c,x]=mk();FILM.wahl(x,2,{auf:0});const P=[[205,262,585],[640,262,590],[1062,262,600]];for(const i of[0,2,1]){const [a,b,s]=P[i];gl(x,a,b,300,N[i][2],.4);x.drawImage(B[i],a-s/2,b-s/2,s,s);}x.textAlign='center';N.forEach((n,i)=>{const a=[212,640,1068][i];tx(x,n[0],a,546,'700 46px',n[2],11);tx(x,n[1],a,574,'600 20px','#fff4de',7);});out.push(c.toDataURL('image/jpeg',.92));}
 N.forEach((n,i)=>{const [c,x]=mk();x.save();x.beginPath();x.rect(0,0,1280,590);x.clip();x.scale(3.2,3.2);x.translate([-10,-440,-880][i],[-150,-190,-120][i]);x.translate(0,0);FILM.wahl(x,2,{auf:0});x.restore();const g=x.createLinearGradient(0,300,0,590);g.addColorStop(0,'rgba(8,2,8,0)');g.addColorStop(1,'rgba(8,2,8,.7)');x.fillStyle=g;x.fillRect(0,0,1280,590);gl(x,430,290,460,n[2],.45);const s=[780,640,800][i];x.drawImage(B[i],430-s/2,[300,292,290][i]-s/2,s,s);x.textAlign='left';tx(x,n[0],850,260,'700 84px',n[2],16);tx(x,n[1],852,304,'600 28px','#fff4de',9);tx(x,n[3],852,350,'500 24px','#ffe6b8',8);out.push(c.toDataURL('image/jpeg',.92));}); return out;},I);
R.forEach((u,i)=>fs.writeFileSync(`${Z}/${['1_alle_drei','2_karmina','3_lavinia','4_nyxara'][i]}.jpg`,Buffer.from(u.split(',')[1],'base64'))); await b.close();
