// Spielersuche als reine Rechnung: N Spieler, gemeinsamer Kanal mit Verzögerung. node tools/suche-test.mjs [2,7,50]
// 5 und 10 Karten haben im Spiel eigene Kanäle. Hier hören alle alles mit, der Test ist also strenger: Auch dann darf 5 nie 10 und Normales Duell nie Splitterraub treffen.
import fs from 'fs'; import vm from 'vm';
const all=fs.readFileSync(new URL('../src/js/07g-duel.js',import.meta.url),'utf8'), src=all.split('\n'), DV=+all.match(/const DUEL_V = (\d+)/)[1]; const a=src.findIndex(l=>l.startsWith('const W = {')), e=src.findIndex(l=>l.startsWith('async function weltPair'));
let schlecht=0; if(!all.includes("kanal('duell-welt-'+DU.n")){ schlecht++; console.log('FEHLER: keine getrennten Kanäle'); }
const PO=src.find(l=>l.startsWith('const paarOk'));
const lauf=(N,groesse,titel,art,fo=i=>20+i%5,ks=i=>2+i%2*.4,ende=20000)=>{ let now=0; const Q=[],P=[]; let msgs=0; const mk=i=>{ const id=(1e9+i*7919+((Math.random()*1e9)|0)).toString(36).padStart(8,'a').slice(-8);
  const c=vm.createContext({clearInterval(){},Date:{now:()=>now},DUEL_V:DV,DU:{n:groesse(i),mo:titel&&art?art(i):i%2},num:(v,a,b)=>Math.max(a,Math.min(b,+v||0)),cards:{},Map,String,Math,JSON}); vm.runInContext(src.slice(a,e).join('\n').replace('const W','var W')+PO.replace('const ','var ')+`;var paar=null;function weltPair(o){W.m=1;weltSend(true);paar=o;}`,c); c.W.id=id; c.W.fo=fo(i); c.W.ks=ks(i); c.W.net={send:s=>{ const j=JSON.parse(JSON.stringify(s)); Q.push([now+40+Math.random()*120,i,j]); },close(){}}; c.start=Math.random()*3000; c.W.seit=c.start; return c; };
 for(let i=0;i<N;i++)P.push(mk(i)); const soll=[[5,0],[5,1],[10,0],[10,1]].reduce((s,[g,o])=>{ const k=P.filter(c=>c.DU.n===g&&c.DU.mo===o).length; return s+k-k%2; },0)-(ende>20000?2:0); let t90=0;
 for(now=0;now<ende;now+=50){ for(const c of P)if(now>=c.start&&!c.paar&&((now-c.start)%1500)<50){ vm.runInContext('weltPick();weltSend(true)',c); } const due=Q.filter(q=>q[0]<=now); if(due.length){ for(let i=Q.length-1;i>=0;i--)if(Q[i][0]<=now)Q.splice(i,1); for(const [,i,m] of due)for(let k=0;k<N;k++)if(k!==i&&now>=P[k].start&&!P[k].paar){ msgs++; P[k].weltMsg(m); } } const ok=P.filter(c=>c.paar).length; if(!t90&&soll&&ok>=soll*.9)t90=now; if(soll&&ok>=soll)break; }
 const by=new Map(P.map(c=>[c.W.id,c])); const ok=P.filter(c=>c.paar),bad=ok.filter(c=>by.get(c.paar)?.paar!==c.W.id).length,fremd=ok.filter(c=>by.get(c.paar)?.DU.n!==c.DU.n||by.get(c.paar)?.DU.mo!==c.DU.mo).length; if(fremd||ok.length<soll)schlecht++;   // „ohne passenden Partner“ kommt selten vor: Das Spiel sucht dann nach 8 s neu
 console.log(`${titel||N+' Spieler'}: gepaart ${ok.length} von ${soll} möglichen, ohne passenden Partner ${bad}, falsche Größe oder Art ${fremd}, 90 % nach ${(t90/1000).toFixed(1)} s, Nachrichten je Spieler ${Math.round(msgs/N)}`); };
for(const N of (process.argv[2]||"2,3,10,50").split(",").map(Number)) lauf(N,i=>i%4<2?5:10);
lauf(2,i=>i?10:5,'Einer sucht 5, einer 10');
lauf(2,i=>5,'Einer sucht Duell, einer Splitterraub',i=>i);
// Neue treffen nie auf Starke, egal wie lange beide warten
const nie=(t,fo,ks)=>{ const v=schlecht; const c=vm.createContext({Math}); vm.runInContext(PO.replace('const ','var '),c); const ok=!c.paarOk({fo:fo[0],ks:ks[0]},{fo:fo[1],ks:ks[1]},9999)&&!c.paarOk({fo:fo[1],ks:ks[1]},{fo:fo[0],ks:ks[0]},9999); if(!ok)schlecht=v+1; console.log((ok?'OK   ':'FEHL ')+t); };
nie('Level 7 trifft nie auf Level 40',[7,40],[1,1]); nie('Level 7 trifft nie auf Level 16',[7,16],[1,1]); nie('Gleiches Level, aber viel stärkere Karten: nein',[10,10],[1,2.5]); nie('Level 20 trifft nie auf Level 45',[20,45],[3,3]);
lauf(6,()=>5,'Gemischt weit, 60 s',()=>0,i=>[7,8,10,30,33,48][i],()=>2,60000);
process.exit(schlecht?1:0);
