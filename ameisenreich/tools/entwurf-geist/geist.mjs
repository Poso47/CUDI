// Skizze: Karminas Geist fragt nach dem Namen und führt durch die Anleitung. node tools/entwurf-geist/geist.mjs <Ordner>
import {createRequire} from 'module'; import path from 'path'; import {fileURLToPath} from 'url'; const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2], b=await chromium.launch(), seite='file://'+path.join(path.dirname(fileURLToPath(import.meta.url)),'../../index.html')+'#ohnefilm';
const eins=async([n,o])=>{ const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true}); p.on('pageerror',e=>console.log('FEHLER',e.message)); await p.goto(seite); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ $('menu').hidden=true; beginStory(0); }); await p.waitForTimeout(o.warte||1500); if(o.vor) await p.evaluate(o.vor); await p.waitForTimeout(500);
 await p.evaluate(async o=>{ const app=$('app'); $('rtut').style.display='none'; if(!o.ziele) $('goals').style.display='none'; const st=document.createElement('style'); st.textContent=`
 .gsD{position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 90% at ${o.dx||26}% 60%,rgba(20,34,52,0) 0,rgba(14,20,38,${o.dk}) 78%);z-index:30} .gsC{position:absolute;z-index:31;pointer-events:none}
 .gsB{position:absolute;z-index:33;background:#f2fbff;color:#17303c;border:4px solid #14242c;border-radius:20px 26px 18px 28px/24px 18px 28px 20px;padding:11px 17px 12px;font:600 17px/1.32 Grandstander,sans-serif;box-shadow:0 5px 0 #14242c} .gsB:before{content:"";position:absolute;left:-19px;bottom:26px;width:26px;height:22px;background:#f2fbff;border:solid #14242c;border-width:4px 0 0 4px;border-radius:20px 0 0 4px;transform:skewY(24deg)}
 .gsB b{font-weight:800;color:#a8321a}
 .gsN{position:absolute;z-index:33;display:flex;gap:10px;align-items:center;transform:rotate(-1.1deg)} .gsN i{font:800 23px/50px Grandstander;color:#2c1608;background:#f6dfae;border:4px solid #2c1608;border-radius:13px 17px 12px 18px;min-width:236px;height:50px;padding:0 15px;box-shadow:inset 0 5px 0 rgba(120,70,20,.22),0 4px 0 #2c1608} .gsN i:after{content:"";display:inline-block;width:3px;height:26px;background:#a8321a;margin-left:3px;vertical-align:-4px}
 .gsN u{text-decoration:none;font:800 21px/50px Grandstander;color:#2c1608;background:#ffcf3a;border:4px solid #2c1608;border-radius:18px 14px 17px 12px;height:50px;padding:0 19px;box-shadow:inset 0 -6px 0 #e39a1c,0 4px 0 #2c1608}`; app.append(st);
  const el=(c,h,s)=>{ const e=document.createElement('div'); e.className=c; e.innerHTML=h||''; Object.assign(e.style,s||{}); app.append(e); return e; };
  if(o.dk) el('gsD');
  const im=Object.assign(new Image(),{src:ASSETS.f_q_ameise}); await im.decode(); const F=im.width,H=Math.round(im.height*.93),W=o.w,q=2,k=document.createElement('canvas'); k.width=W*q; k.height=W*q*H/F; const x=k.getContext('2d'), T=document.createElement('canvas'); T.width=F; T.height=H; const y=T.getContext('2d'); y.drawImage(im,0,0);
  const D=y.getImageData(0,0,F,H), d=D.data; for(let n=0;n<d.length;n+=4){ const r=d[n],g=d[n+1],b=d[n+2],l=(r*.4+g*.42+b*.18)/255, glut=Math.max(0,Math.min(1,(g-b-70)/70)), v=(n/4/F|0)/H; let a=d[n+3]/255; if(l<.13&&v>.72) a*=Math.max(0,(a-.86)*7); const m=Math.pow(Math.min(1,l*1.75),.8), K=[22+m*196,62+m*186,92+m*163];
   for(let c=0;c<3;c++) d[n+c]=K[c]*(1-glut)+[255,226,130][c]*glut; const f=v<.5?1:Math.max(0,1-(v-.5)/.46), wog=.5+.5*Math.sin((n/4%F)/F*22+v*9); d[n+3]=255*a*Math.min(1,f*(1+wog*.35*(v>.5?1:0)))*(.9-.12*(1-m)); }
  y.putImageData(D,0,0); x.scale(k.width/F,k.width/F); x.filter='blur(22px) brightness(1.25)'; x.globalAlpha=.75; x.drawImage(T,0,0); x.filter='none'; x.globalAlpha=1; x.drawImage(T,0,0);
  x.globalAlpha=1; for(let i=0;i<26;i++){ const a=F*(.2+((i*37)%61)/100),c=H*(.5+((i*53)%47)/100),r=2+(i*7)%5; x.fillStyle=['#dff9ff','#8fe6ff','#ffd9a0'][i%3]; x.globalAlpha=.3+(i%4)*.18; x.beginPath(); x.arc(a,c,r,0,7); x.fill(); }
  k.className='gsC'; k.style.cssText=`left:${o.x}px;top:${o.y}px;width:${W}px`; app.append(k);
  el('gsB',o.t,{left:o.bx+'px',top:o.by+'px',width:o.bw+'px'}); if(o.name) el('gsN',`<i>${o.name}</i><u>So heiße ich</u>`,{left:o.nx+'px',top:o.ny+'px'});
 },{...o,vor:0}); await p.waitForTimeout(400); await p.screenshot({path:out+'/geist'+n+'.png'}); await p.close(); };
await Promise.all([
 ['1',{dk:.78,x:14,y:34,w:350,bx:372,by:66,bw:410,t:'Du lebst. Gut. Ich nicht mehr.<br>Heulen kannst du später. Ich habe noch<br><b>einen letzten Willen</b>, und der bist du.'}],
 ['2',{dk:.78,x:14,y:34,w:350,bx:372,by:66,bw:410,t:'Eine Königin ohne Namen ist nur eine<br>dicke Ameise. <b>Wie heißt du?</b>',name:'Zarina',nx:372,ny:158}],
 ['3',{dk:0,x:112,y:128,w:196,bx:300,by:54,bw:360,ziele:1,t:'Also gut, <b>Zarina</b>. Lektion eins: Allein stirbst du. Tippe dich an und leg dein erstes Ei.'}],
].map(eins)); await b.close();
