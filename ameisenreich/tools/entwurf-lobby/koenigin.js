// Neue Königin: vier Teile wachsen mit vier Dingen im Nest. Blick nach rechts, Mitte = Brust.
// o: q Art, v Volk (Hinterleib), r Reviere (Krone), l Vorräte (Gold), w Wehr (Panzer), je 1 bis 5
(()=>{
const OL='#1c0c08',hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>{a=hx(a);b=hx(b);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');},lt=(c,t)=>mix(c,'#fff6e4',t),dk=(c,t)=>mix(c,'#1a0820',t);
const E=(a,b,r,s,t=0)=>{const p=new Path2D();p.ellipse(a,b,r,s,t,0,7);return p;},PP=s=>new Path2D(s),M2=f=>x=>{for(const s of[1,-1]){x.save();x.scale(1,s);f(x,s);x.restore();}};
const F=(x,P,c,[a,b,w,h],tex,lw=5)=>{x.save();let g=x.createRadialGradient(a+w*.55,b+h*.22,2,a+w*.5,b+h*.5,Math.max(w,h)*.66);g.addColorStop(0,lt(c,.45));g.addColorStop(.4,c);g.addColorStop(1,dk(c,.5));x.fillStyle=g;x.fill(P);x.clip(P);if(tex)tex(x);g=x.createLinearGradient(0,b,0,b+h);g.addColorStop(.55,'rgba(26,4,30,0)');g.addColorStop(1,'rgba(26,4,30,.42)');x.fillStyle=g;x.fillRect(a,b,w,h);x.restore();x.strokeStyle=OL;x.lineWidth=lw;x.lineJoin='round';x.stroke(P);};
const li=(x,p,w,c)=>{const P=PP(p);x.lineCap=x.lineJoin='round';for(const [s,l] of[[OL,w+6],[c,w]]){x.strokeStyle=s;x.lineWidth=l;x.stroke(P);}x.save();x.translate(0,-w*.2);x.strokeStyle='rgba(255,240,215,.35)';x.lineWidth=w*.26;x.stroke(P);x.restore();};
const gl=(x,a,b,r,c,al)=>{x.save();x.globalCompositeOperation='lighter';x.globalAlpha=al;const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.restore();};
const gem=(x,a,b,r,c)=>{x.save();x.translate(a,b);const P=PP(`M0 ${-r}L${r*.85} 0L0 ${r}L${-r*.85} 0Z`);x.fillStyle=c;x.fill(P);x.fillStyle='rgba(255,255,255,.7)';x.fill(PP(`M0 ${-r}L${-r*.85} 0L0 0Z`));x.strokeStyle=OL;x.lineWidth=Math.max(2,r*.28);x.lineJoin='round';x.stroke(P);x.restore();};
const G='#ffc83a';
// Körper, Farbe und Besonderheit je Königin
const Q={
 fertile:{c:'#ff7fb0',b:'#4a2230',g:'#ff5f9c'},warrior:{c:'#e23a2c',b:'#3a1414',g:'#ff5a3a'},gather:{c:'#f2ab22',b:'#4c2c12',g:'#ff9a2a'},armor:{c:'#8f9fb4',b:'#2c3442',g:'#6fb8ff'},
 scent:{c:'#a45cf0',b:'#2f1c48',g:'#ff7ae0'},frost:{c:'#5cc8f4',b:'#1e3a58',g:'#c8f4ff'},shadow:{c:'#1fae84',b:'#12262a',g:'#7affc8'}};
function krone(x,s,r,g){ // aufrecht, unten Mitte = 0,0
 x.save();x.scale(s,s);const n=[3,3,5,5,7][r-1],h=[22,30,34,42,48][r-1],w=[24,30,36,42,48][r-1];let d=`M${-w*.86} 0`;for(let i=0;i<n;i++){const u=-w+2*w*i/(n-1),m=1-Math.abs(i/(n-1)-.5)*.75,v=u+w/(n-1);d+=`L${u} ${-h*(.55+.6*m)}`;if(i<n-1)d+=`L${v} ${-h*.46}`;}d+=`L${w*.86} 0Q0 ${h*.24} ${-w*.86} 0Z`;const P=PP(d);
 if(r>3)gl(x,0,-h*.6,w*1.7,'#ffd86a',.3);if(r>4){x.fillStyle='#8a1838';x.beginPath();x.ellipse(0,-h*.5,w*.75,h*.42,0,0,7);x.fill();x.strokeStyle=OL;x.lineWidth=3;x.stroke();}
 const q=x.createLinearGradient(-w,0,w,0);q.addColorStop(0,'#e08a12');q.addColorStop(.35,'#ffe88a');q.addColorStop(.6,G);q.addColorStop(1,'#b8640c');x.fillStyle=q;x.fill(P);x.strokeStyle=OL;x.lineWidth=4;x.lineJoin='round';x.stroke(P);
 for(let i=0;i<n;i++){const u=-w+2*w*i/(n-1),m=1-Math.abs(i/(n-1)-.5)*.75;x.fillStyle=r>2?(i%2?'#fff3cf':g):'#fff3cf';x.beginPath();x.arc(u,-h*(.55+.6*m)-2,r>2?5:4,0,7);x.fill();x.lineWidth=2.4;x.stroke();}
 if(r>1){gem(x,0,-h*.2,r>3?8:6,g);if(r>2)for(const e of[1,-1])gem(x,e*w*.46,-h*.2,5,'#fff3cf');}x.restore();}
function koen(o){const q=Q[o.q||'fertile'],{v=1,r=1,l=1,w=1}=o,k=o.q||'fertile',c=document.createElement('canvas');c.width=760;c.height=560;const x=c.getContext('2d');x.translate(430,290);
 const L=[96,122,150,182,214][v-1],H=[40,54,68,84,98][v-1],leg=mix(q.b,'#8a5a3a',.25);
 if(v>4||r>4)gl(x,-L*.6,0,300,q.g,.28);
 // Flügelmantel ab Stufe 4 der Wehr und des Volks
 M2(y=>{for(const [d,sp] of[['M40 22C64 62 92 78 118 118L136 132',10],['M12 24C16 74 8 108 -6 150L-20 164',10],['M-14 22C-52 62 -84 84 -108 136L-128 148',10]]){li(y,d,sp+w*.6,leg);if(w>2){const e=d.match(/ (-?\d+) (-?\d+)L/);F(y,E(+d.match(/(-?\d+) (-?\d+)L/)[1],+e[2],9,7),G,[+d.match(/(-?\d+) (-?\d+)L/)[1]-9,+e[2]-7,18,14],null,3);}}})(x);
 const wing=(len,wid,t,al)=>M2(y=>{y.save();y.translate(4,14);y.rotate(t);const P=PP(`M0 0C${-len*.3} ${-wid*.5} ${-len*.8} ${-wid*.7} ${-len} ${wid*.1}C${-len*.92} ${wid*.8} ${-len*.4} ${wid*.9} 0 8Z`),g=y.createLinearGradient(0,0,-len,0);g.addColorStop(0,q.c+'dd');g.addColorStop(.55,lt(q.c,.6)+al);g.addColorStop(1,(k==='scent'?'#ff9af0':'#ffe9a8')+al);y.fillStyle=g;y.fill(P);y.save();y.clip(P);y.strokeStyle=v>4?'#ffd76aee':dk(q.c,.35)+'99';y.lineWidth=2.6;for(let i=0;i<6;i++){y.beginPath();y.moveTo(0,2);y.quadraticCurveTo(-len*.5,-wid*.7+i*wid*.3,-len,-wid*.6+i*wid*.3);y.stroke();}y.restore();y.strokeStyle=OL;y.lineWidth=4;y.stroke(P);y.restore();});
 // Hinterleib: Platten rücken mit der Größe auseinander, dazwischen spannt sich helle Haut
 const A=PP(`M4 0C2 ${-H*.7} ${-L*.18} ${-H} ${-L*.52} ${-H}C${-L*.88} ${-H} ${-L*1.14} ${-H*.5} ${-L*1.2} 0C${-L*1.14} ${H*.5} ${-L*.88} ${H} ${-L*.52} ${H}C${-L*.18} ${H} 2 ${H*.7} 4 0Z`);
 const n=[3,4,4,5,5][v-1],haut=lt(q.c,.62);
 F(x,A,v>1?haut:q.c,[-L*1.2,-H,L*1.2+4,H*2],y=>{for(let i=0;i<n;i++){const u=-L*.04-i*L*1.1/n,b=L*1.1/n*(v>1?.66:.8);y.beginPath();y.moveTo(u,-H*1.1);y.quadraticCurveTo(u-L*.12,0,u,H*1.1);y.lineTo(u-b,H*1.1);y.quadraticCurveTo(u-b-L*.12,0,u-b,-H*1.1);y.closePath();y.fillStyle=mix(q.c,q.b,.12+.05*i);y.fill();y.strokeStyle=l>1?G:dk(q.c,.45);y.lineWidth=l>1?2+l*.9:3;y.stroke();
   if(l>2)for(let j=-2;j<=2;j++){const vv=j*H*.36,uu=u-b*.5-L*.06*(1-(j*j)/5);y.fillStyle=l>3&&j===0?q.g:G;y.beginPath();y.ellipse(uu,vv,l>3&&j===0?b*.26:3+l*.4,l>3&&j===0?b*.26:3+l*.4,0,0,7);y.fill();y.strokeStyle='rgba(60,20,8,.6)';y.lineWidth=1.6;y.stroke();}}
 if(k==='gather'){const g=y.createRadialGradient(-L*.5,-H*.2,4,-L*.55,0,L*.75);g.addColorStop(0,'#fff0a0');g.addColorStop(.5,'#ffb62ecc');g.addColorStop(1,'#d8740cdd');y.globalAlpha=.3+v*.12;y.fillStyle=g;y.fillRect(-L*1.3,-H,L*1.4,H*2);y.globalAlpha=1;}
  y.fillStyle='rgba(255,255,255,.34)';y.beginPath();y.ellipse(-L*.5,-H*.62,L*.36,H*.13,-.05,0,7);y.fill();},5.5);
 if(w>1&&(k==='armor'||k==='warrior'||w>3))M2(y=>{for(let i=0;i<n;i++){const u=-L*(.2+.8*i/n),z=H*Math.sqrt(Math.max(.05,1-((u+L*.55)/(L*.72))**2)),s=k==='warrior'?16+w*6:k==='armor'?14+w*2:12;const P=PP(`M${u+9} ${z-7}L${u-8} ${z+s}L${u-12} ${z-6}Z`);y.fillStyle=k==='armor'?'#dfe8f2':G;y.fill(P);y.strokeStyle=OL;y.lineWidth=3.4;y.lineJoin='round';y.stroke(P);}})(x);
 // Mantel: jede Königin trägt etwas anderes
 const m=v>4?2:v>3?1:0;
 if(k==='fertile'&&m){wing(L*(.8+.3*m),H*.46,.98,'99')(x);if(m>1)wing(L*.85,H*.4,1.5,'99')(x);}
 if(k==='scent'&&v>2)for(let i=0;i<v-1;i++)wing(L*(1.12-i*.1),H*.34,.75+i*.33,'cc')(x);
 if(k==='shadow'&&v>2)M2(y=>{y.save();y.translate(0,12);y.rotate(1.02);const l=L*(.7+.12*v),P=PP(`M0 0C${-l*.2} ${-H*.6} ${-l*.8} ${-H*.9} ${-l} ${-H*.2}C${-l*1.05} ${H*.5} ${-l*.5} ${H*.7} 0 8Z`);F(y,P,'#1a5a50',[-l,-H*.9,l,H*1.6],null,4.5);for(const [s,cc] of[[1,OL],[.86,'#d8ffe8'],[.6,'#1fae84'],[.4,'#0c1a1c'],[.14,'#7affc8']]){y.fillStyle=cc;y.beginPath();y.ellipse(-l*.66,-H*.1,H*.34*s,H*.34*s,0,0,7);y.fill();}y.restore();})(x);
 if(k==='armor'&&v>2)for(let i=v-1;i>=1;i--){const u=-L*(.02+.2*i),z=H*Math.sqrt(Math.max(.08,1-((u-L*.12+L*.55)/(L*.72))**2))*1.05,P=PP(`M${u} ${-z}Q${u-L*.4} 0 ${u} ${z}L${u+L*.2} ${z*.95}Q${u-L*.16} 0 ${u+L*.2} ${-z*.95}Z`);F(x,P,i%2?'#c2cedc':'#a4b2c6',[u-L*.3,-z,L*.5,z*2],null,4.5);gem(x,u-L*.13,0,6+v*.6,q.g);}
 if(k==='warrior'&&v>2)for(let i=0;i<v-1;i++){const u=-L*(.22+.22*i),s=15+v*2-i*2,P=PP(`M${u+s} ${-s*.7}L${u-s*1.1} 0L${u+s} ${s*.7}Q${u+s*.4} 0 ${u+s} ${-s*.7}Z`);x.fillStyle='#ffd9b0';x.fill(P);x.strokeStyle=OL;x.lineWidth=4;x.lineJoin='round';x.stroke(P);}
 // Besonderheit der Art
 if(k==='frost'&&v>1)M2(y=>{for(let i=0;i<v;i++){y.save();{const u=-L*(.2+.2*i);y.translate(u,H*Math.sqrt(Math.max(.1,1-((u+L*.55)/(L*.72))**2))-7);}y.rotate(2.5+i*.12);const s=26+v*8-i*5,P=PP(`M-10 0L-9 ${-s*.7}L0 ${-s}L9 ${-s*.7}L10 0Z`);y.fillStyle='#dff8ff';y.fill(P);y.strokeStyle=OL;y.lineWidth=3;y.stroke(P);y.restore();}})(x);
 if(k==='gather'&&v>1)M2(y=>{for(let i=0;i<v-1;i++){const u=-L*(.3+.2*i),z=H*Math.sqrt(Math.max(.1,1-((u+L*.55)/(L*.72))**2))-4,s=12+v*1.6;F(y,PP(`M${u} ${z}C${u-s} ${z+s} ${u-s*.8} ${z+s*2.1} ${u} ${z+s*2.1}C${u+s*.8} ${z+s*2.1} ${u+s} ${z+s} ${u} ${z}Z`),'#ffb62e',[u-s,z,s*2,s*2.1],null,4);}})(x);
 if(k==='scent'&&v>1)for(let i=0;i<v+1;i++){const a=-L*1.25-14-i*13,b=Math.sin(i*1.7)*22;x.globalAlpha=.75-i*.09;x.fillStyle='#ffb0f0';x.beginPath();x.arc(a,b,11-i*1.1,0,7);x.fill();x.globalAlpha=1;}
 // Taille, Brust, Kragen
 F(x,E(14,0,15,14),q.b,[-1,-14,30,28]);
 F(x,E(48,0,36,32+w*2),mix(q.b,q.c,.18),[12,-42,72,84],y=>{if(w>1){y.strokeStyle=k==='armor'?'#dfe8f2':G;y.lineWidth=2+w;for(const u of w>3?[34,56]:[46]){y.beginPath();y.moveTo(u,-50);y.quadraticCurveTo(u-14,0,u,50);y.stroke();}}},5.5);
 if(w>2)M2(y=>{const P=PP(`M26 24L${22-w*3} ${42+w*4}L48 36L${56} ${46+w*5}L68 28Z`);y.fillStyle=k==='armor'?'#dfe8f2':G;y.fill(P);y.strokeStyle=OL;y.lineWidth=4;y.lineJoin='round';y.stroke(P);})(x);
 if(l>1)gem(x,48,0,7+l*1.6,q.g);
 // Kopf: Kiefer, Fühler, Augen
 const kf=k==='warrior'?2.1:1+w*.05;
 M2(y=>{li(y,'M128 16C150 34 158 52 188 58',5,leg);const P=PP(`M136 8C${152*1} ${14*kf} ${158+kf*12} ${10*kf} ${150+kf*13} 1C${148+kf*4} 5 142 2 136 0Z`);F(y,P,k==='warrior'?'#ffd9b0':mix(q.b,G,.45),[134,0,50,24],null,4);})(x);
 F(x,PP('M84 0C84 -30 102 -38 120 -34C138 -30 146 -14 146 0C146 14 138 30 120 34C102 38 84 30 84 0Z'),mix(q.b,q.c,.1),[84,-38,62,76],null,5.5);
 M2(y=>{for(const [a,b,cc] of[[13,16,OL],[10,13,q.g],[6,8,'#1a0a10']]){y.fillStyle=cc;y.beginPath();y.ellipse(124,20,a*.86,b*.8,-.35,0,7);y.fill();}y.fillStyle='#fff';y.beginPath();y.arc(127,17,3.4,0,7);y.fill();})(x);
 if(o.krone!==0)(x.save(),x.translate(104,o.kt||-30),x.rotate(o.kr||0),krone(x,1-r*.03,r,q.g),x.restore());
 return c;}
window.KOEN=koen;window.KRONE=krone;window.QF=Q;
})();
