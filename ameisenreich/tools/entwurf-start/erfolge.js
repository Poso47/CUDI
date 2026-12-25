// Skizze „Erfolge“: Trophäen, die das Volk auf Erdstufen aufgestellt hat. Nicht geschafft = dunkler Umriss.
function EXTRA(seiten,H0){const {kammer,erde,kopfE,stufe,fl,kurve,linie,wort,ameise,haufen,krone,kart,tier,queen,sy,strich,stein,Z,T}=H0;
const ei=(x,a,b,r)=>fl(x,kurve([[a,b-r*1.3],[a+r*.8,b-r*.4],[a+r*.75,b+r*.6],[a,b+r],[a-r*.78,b+r*.6],[a-r*.8,b-r*.35]],true,.8,3),'#fff1cf',{sch:5,sx:3,wurf:3,lw:3});
const larve=(x,a,b,k)=>{x.save();x.translate(a,b);x.scale(k,k);for(let i=0;i<5;i++){const t=i/4,u=-26+t*50,v=-12-Math.sin(t*3.1)*17,r=11+Math.sin(t*3.14)*4;fl(x,kurve([[u-r,v],[u,v-r],[u+r,v],[u,v+r]],true,.5,i+2),i===4?'#ffe9a8':'#ffd766',{wurf:0,sch:4,sx:2,lw:2.8});}x.fillStyle=T;x.beginPath();x.arc(29,-13,2.6,0,7);x.fill();x.restore();};
const zahn=(x,a,b,h,d)=>{x.save();x.translate(a,b);x.rotate(d);fl(x,kurve([[-9,0],[-11,-h*.4],[-3,-h*.8],[9,-h],[4,-h*.6],[9,-h*.2],[9,0]],true,.8,h|0),'#e9d2a4',{sch:5,sx:3,wurf:3,lw:3});x.restore();};
const wappen=(x,a,b,s,c)=>fl(x,kurve([[a-s,b-s*1.1],[a,b-s*1.25],[a+s,b-s*1.1],[a+s*.9,b+s*.2],[a,b+s],[a-s*.9,b+s*.2]],true,1,8),c,{sch:7,sx:5,wurf:4,lw:3.4});
const L=[
 ['Aus einem Ei','50 Ameisen in einer Runde',50,50,x=>{ei(x,70,56,21);ameise(x,112,74,.62,{c:'#8a3420',k:-.2});}],
 ['Maulwurf','1000 Blöcke gegraben',1000,1000,x=>{haufen0(x);sy(x,'dig',92,38,62);}],
 ['Volles Haus','6 Reviere in einem Nest',4,6,x=>{ameise(x,56,74,.6,{c:'#a8432a'});ameise(x,116,74,.6,{c:'#c08a2a',um:1,p:2});ameise(x,86,48,.6,{c:'#3a2a30',p:4});}],
 ['Kein Kratzer','10 Siege, Königin heil',10,10,x=>krone(x,86,46,.86,-.08)],
 ['Bossjägerin','alle 7 Bosse besiegt',7,7,x=>{zahn(x,62,74,46,-.34);zahn(x,112,74,56,.2);zahn(x,88,75,34,-.02);}],
 ['Duellheldin','Duelle gewonnen',12,25,x=>{wappen(x,86,44,29,'#c8402f');sy(x,'duell',86,40,50);}],
 ['Splitterdiebin','alle 6 in einem Raub',1,1,x=>haufen(x,86,40,15,5,'#f0a62a','#ffcf4a',.08)],
 ['Bändigerin','Insekten gezähmt',4,10,x=>{const z=Object.keys(NATUR).filter(k=>isZ(k)&&!isG(k))[4];tier(x,z,3,86,40,74,-1.57);}],
 ['Überraschungsei','eine legendäre Larve',0,1,x=>larve(x,86,72,1.1)],
 ['Eigene Linie','Art in 3. Generation',1,1,x=>{kart(x,'atta',66,42,46,{n:3,name:0,d:-.14,st:2});kart(x,'oeco',104,42,46,{n:5,name:0,d:.1,st:4});}],
 ['Hofstaat','alle 15 Königinnen',6,15,x=>queen(x,'warrior',86,76,118,0)],
 ['Das Bernsteinherz','Geschichte geschafft',0,50,x=>{fl(x,kurve([[86,20],[104,4],[124,14],[122,38],[104,60],[86,76],[66,58],[50,38],[50,14],[70,4]],true,1.4,5),'#f2a02a',{sch:9,sx:7,wurf:4,lw:3.8});strich(x,88,20,80,42,3);strich(x,80,42,92,56,3);}]];
const haufen0=x=>{for(const [a,b,r] of [[56,70,10],[74,72,8],[118,70,9]])fl(x,kurve([[a-r,b],[a-r*.3,b-r],[a+r,b-r*.4],[a+r*.7,b+r*.5],[a-r*.5,b+r*.6]],true,1.4,a),'#7a4428',{wurf:2,sch:4,lw:2.6});};
seiten.erfolge=x=>{kammer(x,[[14,58,816,322,52]],[],u=>erde(u,['#c98a4a','#b87640','#a56236','#8e4e2e'],3,0));kopfE(x,'Erfolge');wort(x,'6 von 12 geschafft',206,33,15.5,{al:'left',j:.5});
 for(let r=0;r<3;r++){const b=124+r*106;stufe(x,[34,46,30][r],b,[776,752,784][r],38,'#7a4428',r+3);}
 L.forEach(([t,u,n,m,f],i)=>{const r=i/4|0,a=132+(i%4)*193+[0,8,-6][r],b=124+r*106,[c,y]=mkCv(344,176),da=n>=m;y.scale(2,2);f(y);
  if(!da){y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-atop';y.fillStyle='rgba(62,28,20,.8)';y.fillRect(0,0,344,176);}
  x.drawImage(c,a-62,b-55,124,63.4);wort(x,t,a,b+13,16.5,{f:da?'#ffd23a':'#ffe6bf',j:.4,max:176});wort(x,da?u:m>1?u.replace(/^alle \d+ /,'')+' '+n+'/'+m:u,a,b+29,11.5,{f:'#f3d9b0',w:700,j:.2,max:176});});};}
