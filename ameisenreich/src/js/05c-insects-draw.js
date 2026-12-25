// ---------- Insekten zeichnen: eigene Cartoon-Sprites, Panzerdicke sichtbar (arm + Stufe) ----------
const INS_SPR = {};
function insSprite(k,T,f){
  const id = k+T+'_'+f; if (INS_SPR[id]) return INS_SPR[id]; { const n = feindBild(k,T); if (n) return INS_SPR[id] = n; }
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 168; const x = cv2.getContext('2d');
  x.translate(84,84); x.lineJoin = x.lineCap = 'round';      // Kopf zeigt nach rechts, Körperlänge = 100
  const OUT = '#1c120c', ph = f/6*6.283, arm = bugArm(k,T);
  const shade = (c,m) => { const n = parseInt(c.slice(1),16); return 'rgb('+[n>>16,n>>8&255,n&255].map(v => Math.max(0,Math.min(255,v*m|0))).join(',')+')'; };
  const ell = (cx,cy,rx,ry,c,rot=0,lw=3.4) => { const g = x.createLinearGradient(cx,cy-ry,cx,cy+ry); g.addColorStop(0,shade(c,1.35)); g.addColorStop(.5,c); g.addColorStop(1,shade(c,.62));
    x.fillStyle = g; x.beginPath(); x.ellipse(cx,cy,rx,ry,rot,0,6.283); x.fill(); x.strokeStyle = OUT; x.lineWidth = lw; x.stroke(); };
  const line = (pts,w,c) => { x.beginPath(); pts.forEach((p,i) => i ? x.lineTo(p[0],p[1]) : x.moveTo(p[0],p[1])); x.strokeStyle = OUT; x.lineWidth = w+2.6; x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const legs = (ax,len,w,c,by=10) => ax.forEach((lx,i) => { for (const s of [-1,1]){ const sw = Math.sin(ph+i*2.1+(s>0?3.14:0))*7, dir = [16,0,-18][i];
    line([[lx,s*by],[lx+dir*.6+sw*.5,s*(by+len*.55)],[lx+dir+sw,s*(by+len)]], w, c); } });
  const eyes = (ex,ey,r,c='#120c10') => { for (const s of [-1,1]){ x.fillStyle = c; x.beginPath(); x.arc(ex,s*ey,r,0,6.283); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(ex+r*.25,s*ey-r*.35,r*.34,0,6.283); x.fill(); } };
  const ant = (ax,len,c,sp=.5,w=2) => { for (const s of [-1,1]){ const q = Math.sin(ph+s)*3; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(ax,s*4); x.quadraticCurveTo(ax+len*.5,s*(6+len*sp*.4),ax+len,s*(8+len*sp)+q); x.stroke(); } };
  // Panzer: überstehende Platten, je dicker die Chitinschicht, desto mehr Wulst und Lagen
  const plates = (cx,rx,ry,c) => {
    const th = arm > .3 ? 4+arm*9+T*2.6 : 2.5+arm*12;
    if (arm > .3 && T >= 3){ x.fillStyle = shade(c,.7); x.strokeStyle = OUT; x.lineWidth = 2.6; for (const s of [-1,1]) for (let i=0;i<T+1;i++){ const a = s*(.75+i*.42), px = cx+Math.cos(a)*(rx+th*.7), py = Math.sin(a)*(ry+th*.9); x.beginPath(); x.moveTo(px-5,py); x.lineTo(px+Math.cos(a)*9-3,py+Math.sin(a)*10); x.lineTo(px+5,py); x.closePath(); x.fill(); x.stroke(); } }
    x.fillStyle = shade(c,.42); x.beginPath(); x.ellipse(cx,1.5,rx+th*.75,ry+th,0,0,6.283); x.fill(); x.strokeStyle = OUT; x.lineWidth = 3.4; x.stroke();
    if (arm > .3){ x.strokeStyle = shade(c,1.7); x.lineWidth = 1.8; x.beginPath(); x.ellipse(cx,1,rx+th*.5,ry+th*.72,0,3.5,5.9); x.stroke();
      const n = 7+T; x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1.6; for (const s of [-1,1]) for (let i=1;i<n;i++){ const a = s*(i/n)*3.14; x.beginPath(); x.moveTo(cx+Math.cos(a)*(rx+1), Math.sin(a)*(ry+1)); x.lineTo(cx+Math.cos(a)*(rx+th*.75), Math.sin(a)*(ry+th)); x.stroke(); } }
    if (arm > .3 && T >= 2){ x.fillStyle = shade(c,.72); x.strokeStyle = OUT; x.lineWidth = 2.6; x.beginPath(); x.ellipse(cx,.5,rx+th*.36,ry+th*.48,0,0,6.283); x.fill(); x.stroke(); x.strokeStyle = shade(c,1.9); x.lineWidth = 1.8; x.beginPath(); x.ellipse(cx,0,rx+th*.25,ry+th*.34,0,3.6,5.8); x.stroke(); }
    ell(cx,0,rx,ry,c,0,2.8);
    x.strokeStyle = OUT; x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx-rx,0); x.lineTo(cx+rx*.92,0); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(cx+rx*.05,-ry*.5,rx*.55,ry*.15,-.05,0,6.283); x.fill();
    if (T >= 2) for (let i=0;i<T;i++){ x.strokeStyle = shade(c,1.6); x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx,0,rx*(.9-i*.13),ry*(.9-i*.13),0,2.2,4.08); x.stroke(); }
  };
  if (k === 'termite'){
    legs([12,4,-4],20,3,'#c99a5e',7);
    for (let i=0;i<4;i++) ell(-34+i*9,0,15,14-i*.6,'#ead3a4',0,2.4);
    ell(6,0,11,9,'#dcb983'); for (const s of [-1,1]) line([[36,s*6],[50,s*8],[54,s*1.5]],3.4,'#3a2010'); ell(28,0,14,12,'#d08a36'); ant(36,16,'#a9773c',.5);
  } else if (k === 'firebug'){
    legs([20,2,-14],20,3,'#241a1c',14); ell(-6,0,38,23,'#d8362a'); ell(24,0,14,17,'#e0452f');
    x.fillStyle = '#1b1416'; for (const s of [-1,1]){ x.beginPath(); x.arc(-8,s*12,6.5,0,6.283); x.fill(); x.beginPath(); x.arc(9,s*9,2.6,0,6.283); x.fill(); }
    x.beginPath(); x.ellipse(-36,0,8,13,0,0,6.283); x.fill(); x.beginPath(); x.moveTo(16,-5); x.lineTo(4,0); x.lineTo(16,5); x.fill(); x.fillRect(20,-9,7,18);
    ell(41,0,8,8,'#2a1f22'); ant(46,22,'#1b1416',.45,2.6); eyes(42,6,2.4,'#c23');
  } else if (k === 'roach'){
    legs([20,4,-14],27,3,'#8a4a20',14); for (const s of [-1,1]) line([[-46,s*6],[-60,s*13]],2,'#6e3a18');
    plates(-10,38,19,'#9a5322'); x.strokeStyle = 'rgba(60,26,8,.6)'; x.lineWidth = 1.6; for (const s of [-1,1]) for (let i=0;i<3;i++){ x.beginPath(); x.moveTo(22-i*6,s*3); x.quadraticCurveTo(-10,s*(8+i*4),-44+i*6,s*(4+i*4)); x.stroke(); }
    ell(27,0,14,19,'#c5813e'); x.fillStyle = 'rgba(70,30,10,.55)'; for (const s of [-1,1]){ x.beginPath(); x.ellipse(28,s*7,7,4,0,0,6.283); x.fill(); } ell(43,0,7,8,'#6b3515'); ant(47,34,'#5a2c10',.8,2); eyes(44,6,2.2);
  } else if (k === 'earwig'){
    legs([20,8,-4],20,3,'#c58a3c',8); const o = 4+Math.sin(ph)*2; for (const s of [-1,1]) line([[-46,s*5],[-58,s*(11+o)],[-74,s*3]],4+arm*4,'#8c4a1c');
    for (let i=0;i<7;i++) ell(-44+i*9,0,8.5,11+Math.sin(i/6*3.14)*3,i%2 ? '#6d3a1a' : '#7d451f',0,2.4);
    ell(20,0,10,11,'#a8642c'); ell(35,0,10,10,'#5c2c14'); ant(43,28,'#a8642c',.5,2.2); eyes(38,7,2.4);
  } else if (k === 'locust'){
    const h = Math.sin(ph)*4; for (const s of [-1,1]){ line([[0,s*9],[-26,s*(25+h)]],7,'#8fae3e'); line([[-26,s*(25+h)],[-56,s*(19-h)]],3,'#b5522c'); }
    legs([26,14],17,2.6,'#9db84c',8); ell(-14,0,40,11,'#b9a35a'); x.strokeStyle = 'rgba(80,60,20,.5)'; x.lineWidth = 1.5; for (let i=0;i<6;i++){ x.beginPath(); x.moveTo(-44+i*10,-7); x.lineTo(-40+i*10,7); x.stroke(); }
    ell(25,0,14,13,'#84a636'); ell(42,0,9,11,'#9cc048'); eyes(43,9,3.6,'#5a2410'); ant(48,18,'#6a7a2a',.4,2.4);
  } else if (k === 'wasp'){
    legs([18,10,2],20,2.6,'#e0a21c',8); const fl = f%2 ? 1 : .55;
    ell(-28,0,25,14,'#f2bf1f'); x.save(); x.beginPath(); x.ellipse(-28,0,24,13,0,0,6.283); x.clip(); x.fillStyle = '#1d1512'; for (let i=0;i<4;i++) x.fillRect(-48+i*11,-16,5,32); x.restore();
    line([[-53,0],[-63,0]],1.6,'#1d1512'); ell(11,0,14,12,'#2a1e18'); x.fillStyle = '#f2bf1f'; for (const s of [-1,1]) x.fillRect(8,s*8-1.5,9,3); ell(33,0,10,12,'#f2bf1f'); eyes(35,8,4.2,'#2a1410'); ant(41,18,'#1d1512',.5,2.6);
    for (const s of [-1,1]) for (const [q,l] of [[.5,46],[.95,34]]){ x.save(); x.translate(12,s*5); x.rotate(s*(3.14-q*fl*1.5)); x.fillStyle = 'rgba(214,232,244,.6)'; x.strokeStyle = 'rgba(70,60,60,.7)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(l*.55,0,l*.55,8.5,0,0,6.283); x.fill(); x.stroke(); x.restore(); }
  } else if (k === 'bombard'){
    legs([24,6,-14],25,3.6,'#d9702a',14); plates(-16,33,20,'#2c5a78'); ell(24,0,13+T*.6,14+T*1.4,'#d9702a'); ell(41,0,10,10,'#e07f35'); ant(48,24,'#d9702a',.5,2.8); eyes(44,8,2.8);
    x.fillStyle = '#ffce6a'; x.beginPath(); x.arc(-52-arm*8,0,4,0,6.283); x.fill();
  } else if (k === 'ironclad'){
    legs([22,4,-16],17,4.6,'#33302e',17); plates(-12,34,21,'#6f6a64'); x.fillStyle = 'rgba(20,18,16,.55)'; for (let i=0;i<26;i++){ x.beginPath(); x.arc(-40+(i*17)%58,-16+(i*11)%33,1.6+(i%3)*.9,0,6.283); x.fill(); }
    x.fillStyle = 'rgba(226,214,190,.5)'; for (let i=0;i<14;i++){ x.beginPath(); x.arc(-38+(i*23)%54,-14+(i*13)%29,1.7,0,6.283); x.fill(); }
    ell(28,0,16+T*1.2,20+T*2,'#5c5751',0,3.4+arm*3); ell(46,0,8,10,'#3b3733'); ant(51,12,'#2b2826',.6,3.4); eyes(47,7,2);
  } else if (k === 'stag'){
    legs([24,4,-18],25,4.6,'#2b1812',17); for (const s of [-1,1]){ const o = Math.sin(ph)*2; line([[46,s*9],[62,s*(20+o)],[78,s*(12+o)],[80,s*(4+o)]],5+arm*3,'#8a2f1a'); line([[66,s*(18+o)],[67,s*(9+o)]],3,'#8a2f1a'); }
    plates(-16,33,21,'#5a2416'); ell(20,0,13+T*.8,21+T*2,'#33160f',0,3.4+arm*2.4); ell(38,0,12,17,'#3f1a11'); ant(46,16,'#2b1812',1.1,2.8); eyes(40,14,2.8);
  } else if (k === 'ladybug'){
    legs([20,2,-16],14,3.4,'#241a1c',22); ell(30,0,13,20,'#1f181b'); x.fillStyle = '#fff4e0'; for (const s of [-1,1]){ x.beginPath(); x.ellipse(33,s*13,5,4.4,s*.5,0,6.283); x.fill(); }
    ell(43,0,8,10,'#2a2124'); ant(48,13,'#1b1416',.6,2.6); eyes(45,7,2.4,'#000'); plates(-8,35,30,'#dc3a28');
    x.fillStyle = '#1b1416'; x.beginPath(); x.ellipse(22,0,6,7,0,0,6.283); x.fill(); for (const s of [-1,1]) for (const [px,py,r] of [[8,17,6.2],[-12,12,6.6],[-26,18,5]]){ x.beginPath(); x.arc(px,s*py,r,0,6.283); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(-2,-20,14,3.6,-.1,0,6.283); x.fill();
  } else if (k === 'mantis'){
    legs([6,-4],28,2.8,'#6fa03a',6); ell(-26,0,36,13,'#7fb544'); x.strokeStyle = 'rgba(40,80,20,.55)'; x.lineWidth = 1.7; for (const q of [-6,0,6]){ x.beginPath(); x.moveTo(6,q*.6); x.lineTo(-58,q); x.stroke(); }
    ell(20,0,22,6,'#8fc652'); const q = Math.sin(ph)*3; for (const s of [-1,1]){ line([[34,s*5],[46,s*(21+q)]],5,'#8fc652'); line([[46,s*(21+q)],[66,s*(12+q)]],4.4,'#a6d868'); line([[66,s*(12+q)],[56,s*(6+q)]],2.4,'#5c3a18'); }
    x.fillStyle = '#9bd35c'; x.strokeStyle = OUT; x.lineWidth = 3; x.beginPath(); x.moveTo(42,-13); x.lineTo(42,13); x.lineTo(57,0); x.closePath(); x.fill(); x.stroke(); eyes(44,11,4.4,'#33240e'); ant(50,20,'#5a7a2a',.6,1.8);
  }
  return INS_SPR[id] = cv2;
}
function drawBug(b,tt){
  blutSpur(b,b.x,b.y,false,bugSz(b.k,b.T)); const I = INSECTS[b.k], sz = bugSz(b.k,b.T)*(b.king ? 1.9 : 1), w = sz*1.68, up = I.fly ? 9+Math.sin(tt*5+b.ph)*2 : I.beh === 'plague' && !b.idle ? Math.max(0,Math.sin(((b.ph*.35)%1)/.45*3.14))*7 : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(b.x+2+up*.4,b.y+3+up*.6,sz*.46,sz*.22,b.a,0,6.283); ctx.fill();
  if (I.beh === 'ambush' && b.idle && G.t-(b.hit ?? -9) > 2) ctx.globalAlpha = .45;
  if (b.king && kingBild(kingOf(gbL(),G.colonies[0].rev),b.x,b.y,b.a,w*1.05,b.ph,...twAkt(b,twGeht(b,b.x,b.y,w,'tier')))){ ctx.restore(); if (b.hp < b.maxHp) bar(b.x,b.y-sz*.6,Math.max(12,sz*.9),b.hp/b.maxHp,'#e0573f'); return; }
  const [ak,ap] = b.play > 0 ? ['tot',1] : twAkt(b,twGeht(b,b.x,b.y,sz*(b.k === 'ladybug' ? 2 : 1.5),b.k === 'ladybug' ? 'marien' : 'tier')), fl = I.fly && ak !== 'biss';
  if (!twFeind(b.k,b.T,fl ? 'flug' : ak,fl ? tt*4 : ap,b.x,b.y-up,b.a,sz)){ const fr = insSprite(b.k,b.T,0); ctx.translate(b.x,b.y-up); ctx.rotate(b.a); ctx.drawImage(fr,-w/2,-w/2,w,w); } ctx.restore();
  if (b.carry){ ctx.fillStyle = '#f0d9a0'; ctx.strokeStyle = '#4a3418'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(b.x+Math.cos(b.a)*sz*.55,b.y+Math.sin(b.a)*sz*.55,2.4,0,6.283); ctx.fill(); ctx.stroke(); }
  if (b.hp < b.maxHp) bar(b.x,b.y-up-sz*.45-5,Math.max(12,sz*.8),b.hp/b.maxHp,'#e0573f');
}
function bar(x,y,w,p,c){ ctx.fillStyle = 'rgba(0,0,0,.65)'; roundRect(x-w/2,y,w,4,2); ctx.fill(); ctx.fillStyle = c; roundRect(x-w/2+.7,y+.7,Math.max(2,(w-1.4)*p),2.6,1.3); ctx.fill(); }
const NEST_SPR = {};
function insNestSprite(kind){
  if (NEST_SPR[kind]) return NEST_SPR[kind];
  const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), R = mulberry32(kind.length*97+kind.charCodeAt(0)); x.translate(110,118); x.lineJoin = x.lineCap = 'round';
  const OUT = '#1c120c', blob = (cx,cy,rx,ry,c1,c2,n=14,w=.12) => { const g = x.createRadialGradient(cx-rx*.35,cy-ry*.45,2,cx,cy,Math.max(rx,ry)*1.15); g.addColorStop(0,c1); g.addColorStop(1,c2); x.fillStyle = g; x.beginPath();
    for (let i=0;i<=n;i++){ const a = i/n*6.283, k = i === n ? 1 : 1-w*R(); const px = cx+Math.cos(a)*rx*k, py = cy+Math.sin(a)*ry*k; i ? x.lineTo(px,py) : x.moveTo(px,py); } x.closePath(); x.fill(); x.strokeStyle = OUT; x.lineWidth = 4; x.stroke(); };
  const hole = (cx,cy,rx,ry) => { x.fillStyle = '#140c07'; x.beginPath(); x.ellipse(cx,cy,rx,ry,0,0,6.283); x.fill(); x.strokeStyle = 'rgba(255,230,190,.35)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx,cy+1,rx+1,ry+1,0,.3,2.8); x.stroke(); };
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(8,36,84,40,0,0,6.283); x.fill();
  if (kind === 'mound'){ blob(0,26,82,40,'#c98d5a','#7a4526'); for (const [px,py,w,h] of [[-40,8,20,42],[38,2,22,52],[0,-10,30,78]]) blob(px,py,w,h,'#dca06a','#8a4f2c',12,.16); hole(0,30,13,10); hole(-40,20,6,7); hole(38,14,7,8); hole(6,-22,6,8); }
  else if (kind === 'paper'){ blob(0,4,72,62,'#d9d2c2','#8d8373',20,.05); x.strokeStyle = 'rgba(90,78,62,.6)'; x.lineWidth = 3; for (let i=0;i<6;i++){ x.beginPath(); x.ellipse(0,8+i*3,66-i*9,54-i*9,0,3.3,6.1); x.stroke(); }
    for (let r=-2;r<=2;r++) for (let q=-2;q<=2;q++){ if (Math.abs(r+q) > 2) continue; const cx = q*17+r*8.5, cy = 16+r*14.5; x.beginPath(); for (let i=0;i<6;i++){ const a = i/6*6.283+.52; x.lineTo(cx+Math.cos(a)*9.4,cy+Math.sin(a)*9.4); } x.closePath(); x.fillStyle = R() < .3 ? '#f1e6c8' : '#3b2f22'; x.fill(); x.strokeStyle = '#b8a988'; x.lineWidth = 2.4; x.stroke(); } }
  else if (kind === 'wood'){ x.save(); x.rotate(-.18); const g = x.createLinearGradient(0,-36,0,40); g.addColorStop(0,'#9a6a42'); g.addColorStop(1,'#4a2c18'); x.fillStyle = g; x.beginPath(); x.roundRect(-88,-32,170,66,24); x.fill(); x.strokeStyle = OUT; x.lineWidth = 4; x.stroke();
    x.strokeStyle = 'rgba(30,16,8,.5)'; x.lineWidth = 2.6; for (let i=0;i<9;i++){ const y = -24+i*6.6, a = -78+R()*30; x.beginPath(); x.moveTo(a,y); x.lineTo(a+40+R()*70,y+(R()-.5)*4); x.stroke(); }
    x.fillStyle = '#d9ac74'; x.beginPath(); x.ellipse(72,1,14,31,0,0,6.283); x.fill(); x.strokeStyle = OUT; x.lineWidth = 3.4; x.stroke(); x.strokeStyle = 'rgba(110,64,30,.7)'; x.lineWidth = 2; for (const k of [.7,.42]){ x.beginPath(); x.ellipse(72,1,14*k,31*k,0,0,6.283); x.stroke(); }
    x.fillStyle = '#7f9a3e'; for (let i=0;i<9;i++){ x.beginPath(); x.ellipse(-70+R()*110,-30+R()*7,8+R()*8,5,0,0,6.283); x.fill(); } hole(-16,8,18,14); hole(-54,14,8,7); x.restore(); }
  else if (kind === 'foam'){ x.strokeStyle = OUT; x.lineWidth = 13; x.beginPath(); x.moveTo(-70,60); x.quadraticCurveTo(-10,20,62,-70); x.stroke(); x.strokeStyle = '#7d8f42'; x.lineWidth = 7; x.stroke(); blob(2,0,34,46,'#f1dfae','#a87f45',16,.08); x.strokeStyle = 'rgba(110,74,30,.6)'; x.lineWidth = 3; for (let i=0;i<7;i++){ x.beginPath(); x.moveTo(-26,-32+i*11); x.quadraticCurveTo(2,-24+i*11,30,-32+i*11); x.stroke(); } }
  else if (kind === 'leaf'){ const cs = ['#8a5a2a','#b5762f','#6f7a34','#9c4526','#c79a45']; for (let i=0;i<26;i++){ const a = R()*6.283, d = 66*(1-i/30); x.save(); x.translate(Math.cos(a)*d,Math.sin(a)*d*.6+8-i*.5); x.rotate(R()*6.283); x.fillStyle = cs[(R()*5)|0]; x.beginPath(); x.moveTo(-24,0); x.quadraticCurveTo(0,-17,24,0); x.quadraticCurveTo(0,17,-24,0); x.fill(); x.strokeStyle = OUT; x.lineWidth = 2.6; x.stroke(); x.beginPath(); x.moveTo(-20,0); x.lineTo(20,0); x.lineWidth = 1.4; x.stroke(); x.restore(); } hole(0,20,15,10); }
  else { blob(0,12,74,46,'#b08254','#5d3d22',18,.1); for (let i=0;i<12;i++){ const a = i/12*6.283; const g = 100+R()*60|0; x.fillStyle = `rgb(${g+14},${g+6},${g-8})`; x.beginPath(); x.ellipse(Math.cos(a)*56,12+Math.sin(a)*33,9+R()*5,7+R()*4,a,0,6.283); x.fill(); x.strokeStyle = OUT; x.lineWidth = 2.6; x.stroke(); } hole(0,14,28,18); }
  return NEST_SPR[kind] = c;
}
function drawInsNest(n,tt){
  const I = INSECTS[n.k], s = 118+n.T*7, sh = G.t-n.lastHit < .5 ? Math.sin(tt*60)*1.5 : 0;
  ctx.drawImage(insNestSprite(I.nest), n.x-s/2+sh, n.y-s*.54, s, s);
}
function drawInsLabel(n){
  const I = INSECTS[n.k], s = 118+n.T*7;
  ctx.font = '700 11px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const tx = I.pl+' · Stufe '+(n.T+1), y = n.y-s*.5-4; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,6,.85)'; ctx.strokeText(tx,n.x,y); ctx.fillStyle = '#ffe2b0'; ctx.fillText(tx,n.x,y);
  if (n.hp < n.maxHp) bar(n.x,y+4,52,n.hp/n.maxHp,'#e0a13f');
}
// Insektenkunde in der Anleitung
function renderInsectHelp(){
  const el = $('insHelp'); if (!el || el.children.length) return;
  for (const k of INS_KEYS){ const I = INSECTS[k], d = document.createElement('div'), c = document.createElement('canvas'); d.className = 'ins'; c.width = c.height = 168;
    c.getContext('2d').drawImage(insSprite(k,1,1),0,0); d.append(c);
    const p = document.createElement('p'); p.innerHTML = `<b>${I.n}</b> <small>${I.cap >= 18 ? 'Schwarm' : I.arm >= .4 ? 'Panzer' : I.fly ? 'Flieger' : I.beh === 'ambush' ? 'Jäger' : 'Wächter'} · ${I.cap ? 'bis zu '+I.cap+' je Nest am Anfang' : 'ohne Nest'}</small><br>${I.d}${NATUR_G[k] ? '<br><em>In der Natur: '+NATUR_G[k]+'</em>' : ''}`.replace('bis zu '+I.cap, 'etwa '+Math.round(I.cap*.75)); d.append(p); el.append(d); }
}
