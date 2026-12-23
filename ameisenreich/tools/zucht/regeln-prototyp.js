// Regeln für die Zucht (Prototyp, baut auf gen-prototyp.js auf)
const GRP=['Hautflügler','Käfer','Wanzen','Schrecken & Schaben','Libellen'];           // Position 0..4, Nachbarn sind verwandt
const RFAC={g:1,s:.85,e:.65,l:.4}, BUD={g:100,s:108,e:116,l:125}, ORD='gsel';
const MAIN=['horn','wing','sting','spike','jaw'];
const TH={horn:.25,wing:.25,sting:.3,spike:.25,jaw:.55};
const A=(g,pos,rar)=>({g,pos,rar,bud:BUD[rar],cap:Math.min(125,BUD[rar]+8)});
const clampG=(g)=>{ // höchstens 2 Hauptmerkmale sichtbar, der Rest bleibt verborgen im Erbgut
  const p=ph(g),s=MAIN.filter(k=>p[k]>TH[k]).sort((a,b)=>p[b]-p[a]),out={...g};for(const k of s.slice(2))out[k]=[TH[k]*.5,TH[k]*.5];return out;};
const stats=a=>{const p=ph(clampG(a.g)),w=[1+p.size*2+(1-p.long),.4+p.armor*3,.6+p.jaw*2+p.sting*1.2+p.horn,Math.max(.4,.9+p.leg*1.6+p.wing*1.6+(1-p.armor)*.8-p.size*.6),.6+p.waist*1.8+p.leg*.6];
  let v=w.map(x=>x/w.reduce((s,y)=>s+y,0));for(let i=0;i<30;i++){v=v.map(x=>Math.min(.36,Math.max(.08,x)));const d=1-v.reduce((s,y)=>s+y,0);if(Math.abs(d)<1e-9)break;const f=v.map((x,j)=>d>0?x<.36:x>.08),n=f.filter(Boolean).length;v=v.map((x,j)=>f[j]?x+d/n:x);}
  const q=v.map(x=>Math.floor(x*a.bud));let r=Math.round(a.bud)-q.reduce((s,y)=>s+y,0);const o=v.map((x,j)=>[x*a.bud-q[j],j]).sort((x,y)=>y[0]-x[0]);for(let i=0;i<r;i++)q[o[i%5][1]]++;return q;};
const rate=(a,b,fails=0,lab=0)=>{const d=Math.abs(a.pos-b.pos);if(d>1.001)return 0;const st=1-.3*Math.max(0,((a.bud+b.bud)/2-100)/25);
  return Math.min(.95,Math.max(.05,(.95-.35*d)*RFAC[a.rar]*RFAC[b.rar]*st+lab*.05)+fails*.05);};
const breed=(a,b,r)=>{const g=cross(a.g,b.g,r,.05);for(const k of['hue','hue2'])g[k]=[a.g[k][r()<.5?0:1],b.g[k][r()<.5?0:1]].sort(()=>r()-.5);   // Farben nur von den Eltern
  const m=(a.bud+b.bud)/2+(r()-.5)*6,cap=Math.max(a.cap,b.cap),bud=Math.min(cap,Math.max(96,m)),rar=bud>=121?'l':bud>=113?'e':bud>=105?'s':'g';return{g,pos:(a.pos+b.pos)/2,rar,bud,cap};};   // cap: höchstens eine Seltenheitsstufe über den besten Vorfahren
