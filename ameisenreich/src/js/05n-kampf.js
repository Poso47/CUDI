// ---------- Kämpfen: Ausholen, Treffen, Nachwirken. Nur Anzeige, die Rechnung des Spiels merkt davon nichts ----------
// Jedes Tier im Kampf bekommt einen beweglichen Körper mit festen Füßen (KTier). Er folgt dem Platz, den das Spiel ihm gibt, und führt darüber seine eigenen Bewegungen aus.
// Maß: 170 Einheiten = eine gewöhnliche Ameise. Welche Bewegung ein Tier kann, steht in KSTIL, was dabei sprüht, in KFARBE und KMUT.
const KSTIL = {   // Reihenfolge = Freischaltung nach Stufe: Stufe 1 eine, ab 2 zwei, ab 4 drei
  ant:['biss','zerren','sprung'], rufa:['saeure','biss','sprung'], crema:['saeure','biss','zerren'], explo:['biss','saeure','sprung'], solen:['stich','zerren','sprung'], myrmecia:['sprung','stich','zerren'], parapo:['stich','zerren','sprung'], dino:['sprung','stich','zerren'], odonto:['schnapp','biss','sprung'], cephal:['ramm','biss','zerren'], polyrh:['biss','ramm','sprung'], campo:['zerren','biss','ramm'], mega:['zerren','sprung','biss'], pogono:['stich','biss','zerren'], eciton:['zerren','stich','sprung'],
  w:['stoss','stich','stoss'], t:['biss','ramm','zerren'], t1:['spritz','biss','spritz'], s:['ramm','biss','zerren'], o:['zange','biss','zange'], h:['tritt','biss','sprung'], z:['ruessel','ramm','ruessel'], b:['strahl','biss','strahl'], m:['fang','zerren','fang'], k:['ramm','biss','ramm'], g:['hebel','ramm','zerren'],
  spider:['sprung','biss','zerren'], ladybug:['ramm','biss','ramm'], _toten:['biss','zerren','ramm'], _mist:['ramm','hebel','ramm'], _grille:['tritt','biss','sprung'], _zikade:['ramm','ruessel','ramm'], _raupe:['baeumen','biss','baeumen'], _libelle:['stoss','zerren','stoss'], _raub:['ruessel','fang','ruessel'], k1:['biss','zerren','sprung']};
// Farben der Wucht: [hell, satt, dunkel, Form der Funken]. Epische und legendäre Arten haben ihre eigene, alle anderen die gewöhnliche
const KFARBE = {eciton:['#ffd9a0','#e8641e','#5a1a08','funke'], cata:['#ffffff','#cfd8e6','#4a5a72','funke'], myrmecia:['#ffc0a0','#e0301c','#4a0808','funke'], explo:['#fff6a0','#e8c81e','#5a4a08','tropfen'], parapo:['#f0c8ff','#a040f0','#2a0a4a','blitz'], dino:['#ffe0b0','#c87a34','#3a1a08','funke'],
  w3:['#fff0a0','#ff9a1e','#5a2a04','funke'], w4:['#a8e4ff','#2a6ae8','#081a4a','funke'], t3:['#ffe6b0','#d88a2a','#4a2408','splitter'], t4:['#d0fbff','#1ea8e8','#083a5a','kristall'], s3:['#eaffb0','#6ac83a','#1a4208','blatt'], s4:['#ffd8a8','#a8602a','#331606','splitter'], o3:['#fff0c0','#dcb04a','#4a3408','funke'], o4:['#ffd0b8','#c83a24','#3a0a06','funke'],
  h3:['#fff4b0','#e8b01e','#4a3204','funke'], h4:['#ffe4a0','#d8861e','#422004','splitter'], z3:['#ffb8a8','#e02a1e','#4a0606','tropfen'], z4:['#a8fff0','#1ec8b0','#083a3a','farbe'], b3:['#fff0a0','#ff7a1e','#5a1c04','glut'], b4:['#fff8c0','#ff5a14','#5a1204','glut'], m3:['#ffeaf6','#f07ab8','#5a1a3a','blatt'], m4:['#ffc8dc','#c02a6a','#34061e','blatt'],
  k3:['#c8ffd8','#1ec870','#06402a','kristall'], k4:['#ffffff','#9ab0c8','#1e2a38','blitz'], g3:['#ffffff','#e068b0','#2a1a5a','farbe'], g4:['#fff2b0','#e8a81e','#4a2c04','funke']};
const KNORM = ['#ffffff','#ffe9a8','#5a2408','splitter'];
const KMUT = {0:'streif',1:'splitter',2:'schild',3:'kruemel',4:'dorn',5:'geist',6:'stampf',7:'doppel',8:'licht',9:'luft',10:'kristall',11:'tropfen',12:'glut',13:'stern',14:'farbe',15:'gold'};
const KMFARBE = {4:['#fff0d0','#b8864a','#3a2008'],5:['#ffffff','#d8d4f0','#4a4a72'],8:['#ffffff','#ffe27a','#5a4a08'],10:['#ffffff','#7adcff','#0a4a6a'],11:['#eaffb0','#7ae01e','#1a4a08'],12:['#fff2a0','#ff6a1e','#5a1404'],13:['#ffffff','#b8a0ff','#24185a'],14:['#ffffff','#ff7ac0','#2a1a5a'],15:['#fffbe0','#ffc93a','#5a3a04']};
const KBUNT = ['#ff5a5a','#ffa83a','#ffe24a','#6ae05a','#4ac8ff','#a07aff','#ff7ad0'], KZUF = Math.random;

const kDreh = a => Math.atan2(Math.sin(a),Math.cos(a)), kGrenz = (v,a,b) => Math.max(a,Math.min(b,v)), kWeich = u => { u = kGrenz(u,0,1); return u*u*(3-2*u); };
const KD = new WeakMap(), kd = a => { let d = KD.get(a); if (!d) KD.set(a,d = {n:0,bt:-99,tr:-99}); return d; };
const kSorte = u => u.sp || (u.z && u.z.sp) || (u.k && (INV_X[u.k] && INV_X[u.k].sp || FEINDTIER[u.k] || u.k)) || '';
function kStile(sp,king){   // welche Bewegungen kann diese Art? Kreuzungen erben sie von beiden Eltern
  if (KSTIL[sp]) return KSTIL[sp]; if (isK(sp)){ const g = SPECIES[sp].zu, a = kStile(g.a), b = kStile(g.b); return [a[0],b[0],a[1] === b[0] ? b[1] : a[1]]; }
  const u = ur(sp); return KSTIL[u] || KSTIL[(SPECIES[u] && SPECIES[u].zahm) || (/^[a-z]\d$/.test(u) ? u[0] : 'ant')] || KSTIL.ant; }
const kSelten = sp => NATUR[sp] ? NATUR[sp].r : 0;
function kFarben(sp){ const m = zuMut(sp), g = isG(sp) ? SPECIES[sp].zu : null; if (m >= 0 && KMFARBE[m]) return [...KMFARBE[m],KMUT[m]]; let f = KFARBE[ur(sp)] || (g && (KFARBE[g.a] || g.b && KFARBE[g.b])); if (kSelten(sp) < 2) f = null; f = f || (kSelten(sp) >= 2 ? KFARBE.dino : KNORM); return g && g.f >= 0 ? [f[0],ZTON[g.f],f[2],f[3]] : f; }   // eigene Zucht: die Wucht leuchtet in ihrer Farbe

// ---- Wirkungen: Staub, Splitter, Blut, Funken, Hiebe
class KFx {
  constructor(){ this.l = []; this.beb = 0; this.bebA = 0; }
  neu(p){ if (this.l.length > KP.fx) this.l.shift(); p.t = 0; this.l.push(p); return p; }
  staub(x,y,n,g = 1){ n = Math.ceil(n*KP.viel); for (let i=0;i<n;i++){ const a = KZUF()*6.28, v = 20+60*KZUF()*g; this.neu({a:'staub',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-8,r:(4+7*KZUF())*g,d:.45+.4*KZUF()}); } }
  teile(art,x,y,an,n,f,g = 1,weit = 1.7){ n = Math.ceil(n*KP.viel); for (let i=0;i<n;i++){ const a = an+(KZUF()-.5)*weit, v = (110+300*KZUF())*g; this.neu({a:'teil',art,x,y,h:8,vh:110+170*KZUF(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:KZUF()*6,vw:(KZUF()-.5)*30,r:(3+4.5*KZUF())*(.8+.3*g),f:art === 'farbe' ? KBUNT[KZUF()*7|0] : f,d:.7+.5*KZUF()}); } }
  blut(x,y,an,n){ n = Math.ceil(n*KP.viel); for (let i=0;i<n;i++){ const a = an+(KZUF()-.5)*1.1, v = 60+260*KZUF(); this.neu({a:'blut',x,y,h:6,vh:60+120*KZUF(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:1.6+2.8*KZUF(),d:3.5}); } }
  schlag(x,y,an,g,f){ this.neu({a:'schlag',x,y,w:an,r:g,f,d:.16}); }
  hieb(x,y,an,g,f,s = 1){ this.neu({a:'hieb',x,y,w:an,r:g,f,s,d:.26}); }
  ring(x,y,g,f,d = .42){ this.neu({a:'ring',x,y,r:g,f,d}); }
  licht(x,y,r,f,d = .3){ this.neu({a:'licht',x,y,r,f,d}); }
  streif(x,y,an,l,f){ this.neu({a:'streif',x,y,w:an,r:l,f,d:.22}); }
  riss(x,y,g,f){ this.neu({a:'riss',x,y,w:KZUF()*6,r:g,f,d:2.6}); }
  spritz(x,y,vx,vy,vh,f){ this.neu({a:'spritz',x,y,vx,vy,h:14,vh,r:2.6+3.2*KZUF(),f,d:2}); }
  dampf(x,y,f = '238,250,190'){ this.neu({a:'dampf',x,y,vx:(KZUF()-.5)*16,vy:-26-20*KZUF(),r:5+6*KZUF(),f,d:.9}); }
  wackel(k,an){ if (k > this.beb){ this.beb = Math.min(12,k); this.bebA = an; } }
  schritt(dt){ this.beb *= Math.exp(-9*dt); this.l = this.l.filter(p => { p.t += dt; if (p.t > p.d) return false; if (p.a === 'staub'){ p.vx *= 1-4*dt; p.vy *= 1-4*dt; }
    if (p.h !== undefined && !p.liegt){ p.vh -= 700*dt; p.h += p.vh*dt; if (p.h <= 0){ p.h = 0; if (p.a === 'teil' && p.vh < -60){ p.vh *= -.35; p.vx *= .5; p.vy *= .5; p.vw *= .5; } else { p.liegt = 1; p.vx = p.vy = p.vw = 0; if (p.a === 'spritz') p.d = p.t+.5; } } }
    p.x += (p.vx || 0)*dt; p.y += (p.vy || 0)*dt; if (p.vw) p.w += p.vw*dt; return true; }); }
  mal(x,unten){ for (const p of this.l){ const u = p.t/p.d, tief = p.liegt && p.a !== 'spritz' || p.a === 'riss' || p.a === 'ring' || p.unten; if (!!tief !== !!unten) continue; const y = p.y-(p.h || 0)*.6; x.save(); if (p.a === 'eigen'){ p.mal(x,u,p); x.restore(); continue; }
    if (p.a === 'staub' || p.a === 'dampf'){ const r = p.r*(1+u*2), f = p.f || '214,184,132', g = x.createRadialGradient(p.x,y,r*.1,p.x,y,r); g.addColorStop(0,'rgba('+f+','+.5*(1-u)+')'); g.addColorStop(1,'rgba('+f+',0)'); x.fillStyle = g; x.beginPath(); x.arc(p.x,y,r,0,6.283); x.fill(); }
    else if (p.a === 'blut'){ x.globalAlpha = p.liegt ? .8*Math.min(1,(1-u)*3) : 1; x.fillStyle = '#7a1216'; x.beginPath(); x.ellipse(p.x,y,p.r*(p.liegt ? 1.5 : 1),p.r,0,0,6.283); x.fill(); }
    else if (p.a === 'teil'){ x.globalAlpha = Math.min(1,(1-u)*4); x.translate(p.x,y); x.rotate(p.w); kForm(x,p.art,p.r,p.f); }
    else if (p.a === 'spritz'){ x.globalAlpha = p.liegt ? .7 : 1; x.fillStyle = p.f[0]; x.strokeStyle = p.f[2]; x.lineWidth = 1.3; x.beginPath(); x.ellipse(p.x,y,p.r*(p.liegt ? 1.6 : 1),p.r*(p.liegt ? .7 : 1),0,0,6.283); x.fill(); x.stroke(); }
    else if (p.a === 'schlag'){ x.translate(p.x,p.y); x.rotate(p.w); x.globalAlpha = 1-u*u; const g = p.r*(.55+.45*kWeich(u*2.4)); [[p.f[2],1.12],[p.f[1],.92],[p.f[0],.55]].forEach(([f,k]) => { x.fillStyle = f; x.beginPath(); for (let i=0;i<14;i++){ const a = i/14*6.283, r = (i&1 ? 11 : 30+((i*7)%5)*4)*g*k; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.fill(); }); }
    else if (p.a === 'hieb'){ x.translate(p.x,p.y); x.rotate(p.w); x.scale(1,p.s); const R = p.r*(.75+.35*kWeich(u*2)), e = -.5+1.65*kWeich(u*3), a0 = Math.max(-1.15,e-2.2*(1-u*.7)); x.globalAlpha = 1-u*u; for (const [f,k] of [[p.f[2],1.5],[p.f[1],1],[p.f[0],.45]]){ x.fillStyle = f; x.beginPath(); const n = 12; for (let i=0;i<=n;i++){ const a = a0+(e-a0)*i/n; x.lineTo(Math.cos(a)*R,Math.sin(a)*R); } for (let i=n;i>=0;i--){ const q = i/n, a = a0+(e-a0)*q, r = R-R*.3*k*Math.sin(Math.pow(q,1.5)*3.14); x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.fill(); } }
    else if (p.a === 'ring'){ const r = p.r*(.25+.75*kWeich(u*1.3)); x.globalAlpha = (1-u)*.9; x.strokeStyle = p.f[2]; x.lineWidth = 11*(1-u)+2; x.beginPath(); x.ellipse(p.x,p.y,r,r*.8,0,0,6.283); x.stroke(); x.strokeStyle = p.f[1]; x.lineWidth = 7*(1-u)+1; x.stroke(); }
    else if (p.a === 'licht'){ x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r); x.globalAlpha = .7*(1-u); g.addColorStop(0,p.f); g.addColorStop(1,hexA(p.f)); x.fillStyle = g; x.beginPath(); x.arc(p.x,p.y,p.r,0,6.283); x.fill(); }
    else if (p.a === 'streif'){ x.translate(p.x,p.y); x.rotate(p.w); x.globalAlpha = .55*(1-u); x.fillStyle = p.f; x.beginPath(); x.moveTo(0,-9*(1-u)); x.quadraticCurveTo(-p.r*.4,-6,-p.r,0); x.quadraticCurveTo(-p.r*.4,6,0,9*(1-u)); x.closePath(); x.fill(); }
    else if (p.a === 'riss'){ x.translate(p.x,p.y); x.scale(1,.8); x.globalAlpha = .8*Math.min(1,(1-u)*2); const q = Math.min(1,p.t*12); for (const [f,b,o] of [['rgba(255,224,170,.55)',1,1.6],['#1c0e06',1,0]]){ x.fillStyle = f; x.beginPath(); for (let i=0;i<11;i++){ const z = Math.sin(i*7.3+p.w*9), l = p.r*(.62+.38*z)*q, a = p.w+i*.571+z*.2, B = [[p.r*.12,0]]; for (let k=1;k<5;k++) B.push([p.r*.12+l*k/4*.88,Math.sin(i*5.1+k*4.3)*l*.075]); const c = Math.cos(a), s = Math.sin(a), P = (r,v) => [r*c-v*s,r*s+v*c+o], br = p.r*.028*b; B.forEach(([r,v],k) => { const w = P(r,v-br*(1-k/4)); k ? x.lineTo(...w) : x.moveTo(...w); }); for (let k=4;k>=0;k--) x.lineTo(...P(B[k][0],B[k][1]+br*(1-k/4))); } x.fill(); } }
    x.restore(); } }
}
const hexA = h => h.length === 7 ? h+'00' : 'rgba(255,255,255,0)';
function kForm(x,art,r,f){ x.fillStyle = f; x.strokeStyle = '#170a08'; x.lineWidth = 1.4; x.beginPath();
  if (art === 'kristall'){ x.moveTo(-r*1.5,0); x.lineTo(0,-r*.6); x.lineTo(r*1.7,0); x.lineTo(0,r*.6); }
  else if (art === 'blatt'){ x.moveTo(-r*1.5,0); x.quadraticCurveTo(-r*.2,-r*1.2,r*1.5,0); x.quadraticCurveTo(-r*.2,r*1.2,-r*1.5,0); }
  else if (art === 'stern' || art === 'gold' || art === 'farbe'){ for (let i=0;i<8;i++){ const a = i*.785, q = i&1 ? r*.5 : r*1.35; x.lineTo(Math.cos(a)*q,Math.sin(a)*q); } }
  else if (art === 'dorn'){ x.moveTo(-r*1.1,-r*.5); x.lineTo(r*2,0); x.lineTo(-r*1.1,r*.5); }
  else if (art === 'blitz'){ x.moveTo(-r*1.7,0); x.lineTo(-r*.1,-r*.7); x.lineTo(0,-r*.1); x.lineTo(r*1.8,-r*.2); x.lineTo(r*.1,r*.7); x.lineTo(0,r*.1); }
  else if (art === 'glut' || art === 'tropfen' || art === 'kruemel' || art === 'licht') x.arc(0,0,r*.9,0,6.283);
  else if (art === 'funke' || art === 'streif' || art === 'geist' || art === 'luft'){ x.moveTo(-r*2.2,0); x.lineTo(0,-r*.42); x.lineTo(r*1.4,0); x.lineTo(0,r*.42); }
  else { x.moveTo(-r,-r*.5); x.lineTo(r*.9,-r*.7); x.lineTo(r*.5,r*.7); x.lineTo(-r*.6,r*.5); }
  x.closePath(); x.fill(); if (art !== 'glut' && art !== 'licht' && art !== 'geist') x.stroke(); }

// ---- Beweglicher Körper
const KR0 = RIG.ruhe[0], KVOR = [0,3,4]; RIG.kampf = [KR0.slice()];
class KTier {
  constructor(sp,st,len,x,y,an,m = 1){ const t = sp && twAn(sp) ? twT(sp,st) : null; this.echt = !!(t && !t.mal); this.t = this.echt ? t : {U:440,ox:220,sk:1,cut:[0,40,0],lb:1,legs:'ohne'}; this.s = len/this.t.U*(this.t.gr || 1); this.L = [];
    Object.assign(this,{sp,st,x,y,an,m,len,vx:0,vy:0,va:0,h:0,vh:0,hov:0,roll:1,rollZ:1,kopf:0,heck:0,heckH:0,kie:.2,fuehl:0,duck:0,wund:0,hit:-9,zappel:0,kph:-1,ph:KZUF()*9,gross:1});
    if (this.echt) for (let j=0;j<6;j++){ const q = 15+j*7, lb = this.t.lb, h = [KR0[q]+8,KR0[q+1]*lb], k = [KR0[q+2]+8,KR0[q+3]*lb], f = [KR0[q+4]+8,KR0[q+5]*lb]; if (this.t.legs === 'ameise' && j < 2) f[0] += 14;
      const a1 = Math.atan2(k[1]-h[1],k[0]-h[0]), a2 = Math.atan2(f[1]-h[1],f[0]-h[0]); this.L.push({h,k,f,l1:Math.hypot(k[0]-h[0],k[1]-h[1])*1.06,l2:Math.hypot(f[0]-k[0],f[1]-k[1])*1.06,bg:Math.sign(kDreh(a1-a2)) || 1,r:KR0[q+6]/100-Math.atan2(f[1]-k[1],f[0]-k[0]),w:null,u:1}); }
    for (const l of this.L) l.w = this.welt(...l.f); this.lw = this.echt ? (this.t.legs === 'ameise' ? 44 : 74)*this.s : len*.2; this.ll = this.echt ? 150*this.s : len*.36; }
  welt(px,py){ const X = (this.t.ox-this.t.U/2+px*this.t.sk)*this.s, Y = py*this.t.sk*this.s*this.m, c = Math.cos(this.an), s = Math.sin(this.an); return [this.x+X*c-Y*s,this.y+X*s+Y*c]; }
  lokal(wx,wy){ const dx = wx-this.x, dy = wy-this.y, c = Math.cos(this.an), s = Math.sin(this.an); return [((dx*c+dy*s)/this.s-this.t.ox+this.t.U/2)/this.t.sk,(-dx*s+dy*c)/this.s/this.t.sk*this.m]; }
  maul(){ const m = this.t.legs === 'ameise' ? 176 : this.echt ? 214 : 170, n = this.t.cut[1], c = Math.cos(this.kopf), s = Math.sin(this.kopf); return this.welt(n+(m-n)*c,(m-n)*s); }
  heckP(){ return this.welt(this.t.schw ? -205 : -155,0); }
  rand(w){ const a = kDreh(w-this.an), c = Math.cos(a)/this.ll, s = Math.sin(a)/this.lw, r = 1/Math.hypot(c,s)*.84; return [this.x+Math.cos(w)*r,this.y+Math.sin(w)*r]; }   // Punkt auf der Haut in Richtung w
  zieh(x,y,k,dt){ this.vx += (x-this.x)*k*dt; this.vy += (y-this.y)*k*dt; }
  hin(p,k,dt,m = this.maul()){ this.zieh(this.x+p[0]-m[0],this.y+p[1]-m[1],k,dt); }
  dreh(a,k,dt){ this.va += kDreh(a-this.an)*k*dt; }
  ez(n,v,r,dt){ this[n] += (v-this[n])*Math.min(1,r*dt); }
  schritt(dt,T,fx){ const luft = this.h > 4 && !this.hov || this.roll < .35, d = luft ? 1.2 : 9; this.vx -= this.vx*d*dt; this.vy -= this.vy*d*dt; this.va -= this.va*(luft ? 1.4 : 11)*dt; this.x += this.vx*dt; this.y += this.vy*dt; this.an += this.va*dt;
    if (this.hov){ this.vh += ((this.hov-this.h)*90-this.vh*12)*dt; this.h = Math.max(0,this.h+this.vh*dt); } else if (this.h > 0 || this.vh > 0){ this.vh -= 900*dt; this.h += this.vh*dt; if (this.h <= 0){ this.h = 0; if (this.vh < -120){ fx.staub(this.x,this.y+6,-this.vh/45,.6+this.s*.6); this.land = T; this.vh *= -.28; } else this.vh = 0; } }
    this.duck += (0-this.duck)*8*dt; this.roll += (this.rollZ-this.roll)*Math.min(1,(this.rollZ > 0 ? 9 : 13)*dt); const v = Math.hypot(this.vx,this.vy), lang = 200*this.s, fl = this.hov && this.h > 6;
    const frei = g => !this.L.some((l,j) => (KVOR.includes(j) ? 0 : 1) !== g && l.u < .75);
    this.L.forEach((l,j) => { const g = KVOR.includes(j) ? 0 : 1; if (luft || this.zappel || fl){ const q = fl ? .25 : this.zappel ? 1 : .6, z = this.welt(l.f[0]*(1-.14*q)-(fl ? 26 : 0)+Math.sin(T*19+j*2.1)*20*q,l.f[1]*(fl ? .66 : 1-.22*q)+Math.cos(T*23+j*1.7)*16*q), k = Math.min(1,26*dt+(fl ? .5 : 0)); l.w[0] += (z[0]-l.w[0])*k; l.w[1] += (z[1]-l.w[1])*k; l.u = 1; return; }
      const z = this.welt(...l.f); z[0] += this.vx*.055; z[1] += this.vy*.055; const ab = Math.hypot(z[0]-l.w[0],z[1]-l.w[1]);
      if (l.u < 1){ l.u = Math.min(1,l.u+dt/(v > 260 ? .06 : .1)); const e = kWeich(l.u); l.w = [l.a[0]+(z[0]-l.a[0])*e,l.a[1]+(z[1]-l.a[1])*e]; if (l.u >= 1 && v > 200 && KZUF() < .3*KP.viel) fx.staub(l.w[0],l.w[1],1,.55); } else if (ab > lang*.17 && frei(g) || ab > lang*.42){ l.u = 0; l.a = l.w.slice(); } }); }
  schatten(x){ const h = this.h, k = 1+h/260; x.save(); x.translate(this.x+5+h*.2,this.y+7+h*.32); x.rotate(this.an); x.globalAlpha = .3/(1+h/70); x.fillStyle = '#1c1206'; x.beginPath(); x.ellipse(0,0,this.ll*1.05*k,this.lw*1.3*k,0,0,6.283); x.fill(); x.restore(); }
  mal(x,T,scharf,ers){ const bl = T-this.hit, st = bl >= 0 && bl < .16 ? Math.sin(bl/.16*Math.PI)*.1 : 0, gr = (1+this.h/420-this.duck*.04)*this.gross, y = this.y-this.h*.55; x.save(); x.translate(this.x,y); x.rotate(this.an);
    if (!this.echt || ers){ x.scale(gr*(1-st),gr*(1+st)*(this.roll < 0 ? Math.max(.4,-this.roll) : Math.max(.4,this.roll))); const p = this.kph; if (ers) ers(this.roll < 0 ? 'tot' : p >= 0 ? 'biss' : Math.hypot(this.vx,this.vy) > 30 || this.hov ? 'lauf' : 'ruhe',this.roll < 0 ? 1 : p >= 0 ? .3+p*.7 : T*2.2%1,x); x.restore(); return; }
    const z = RIG.kampf[0], lb = this.t.lb, W = this.L; z[0] = z[1] = z[2] = 0; z[3] = Math.round(this.roll*100) || -1; z[4] = 100; z[5] = this.kopf*100*this.m; z[6] = 0; z[7] = this.heck*100*this.m; z[8] = this.heckH*100; z[9] = 100+3*Math.sin(T*3+this.ph); z[10] = (this.kie+.12)*100;
    const a1 = Math.sin(T*(5+this.fuehl*14)+this.ph)*(6+this.fuehl*16), a2 = Math.cos(T*(6.3+this.fuehl*12)+this.ph)*(8+this.fuehl*14), n = this.fuehl; z[11] = KR0[11]+a1-n*46; z[12] = KR0[12]-a2; z[13] = KR0[13]+a2+n*46; z[14] = KR0[14]+a1;
    const gb = this.gross; W.forEach((l,j) => { let f = gb < .9 ? l.f : this.lokal(...l.w), dx = f[0]-l.h[0], dy = f[1]-l.h[1], d = Math.hypot(dx,dy); const e = kGrenz(d,Math.abs(l.l1-l.l2)*1.05+4,(l.l1+l.l2)*.995); if (d > 0){ dx *= e/d; dy *= e/d; } f = [l.h[0]+dx,l.h[1]+dy]; const a = Math.atan2(dy,dx)+l.bg*Math.acos(kGrenz((l.l1*l.l1+e*e-l.l2*l.l2)/(2*l.l1*e),-1,1)), k = [l.h[0]+Math.cos(a)*l.l1,l.h[1]+Math.sin(a)*l.l1], q = 15+j*7;
      z[q] = l.h[0]-8; z[q+1] = l.h[1]/lb; z[q+2] = k[0]-8; z[q+3] = k[1]/lb; z[q+4] = f[0]-8; z[q+5] = f[1]/lb; z[q+6] = (l.r+Math.atan2(f[1]-k[1],f[0]-k[0]))*100; });
    const S = Math.min(this.s*scharf*gr,KP.kante/this.t.U/1.5), F = Math.ceil(this.t.U*1.5*S), [c,X] = hilfCv('kampf',F,F); X.setTransform(S,0,0,S,F/2,F/2); X.imageSmoothingQuality = 'high'; RIG.kph = this.kph; RIG.kfl = this.hov || this.h > 60 ? 1 : 0;
    const w = this.wund; twMal(X,this.t,'kampf'+(w ? '#'+w : ''),T*24|0); const [e,Z] = hilfCv('kampfR',F,F); Z.setTransform(1,0,0,1,0,0); Z.globalCompositeOperation = 'source-over'; Z.drawImage(c,0,0); Z.globalCompositeOperation = 'source-in'; Z.fillStyle = '#170a08'; Z.fillRect(0,0,F,F);
    const k = this.s*gr/S, R = Math.max(.7,F*.0088); x.scale(k*(1-st),k*(1+st)*this.m); x.imageSmoothingQuality = 'high'; for (let i=0;i<8;i++) x.drawImage(e,Math.cos(i*.785)*R-F/2,Math.sin(i*.785)*R-F/2); x.drawImage(c,-F/2,-F/2);
    if (this.glueh){ Z.globalCompositeOperation = 'source-in'; Z.fillStyle = this.glueh[0]; Z.fillRect(0,0,F,F); x.globalAlpha = this.glueh[1]; x.drawImage(e,-F/2,-F/2); } x.restore(); }
}

// ---- Leistung: wie viele Tiere bewegen sich mit echten Beinen? Misst selbst nach und passt sich an
const KP = {max:navigator.deviceMemory && navigator.deviceMemory <= 3 ? 5 : 12, jetzt:0, ms:0, viel:1, fx:260, kante:460, an:true, bild:0}, KO = {};
if (navigator.deviceMemory && navigator.deviceMemory <= 3){ KP.viel = .5; KP.fx = 110; KP.kante = 300; }
function kOrt(id,t,k,X,scharf,frei,lim = 170,ox = 0,oy = 0){ const O = KO[id] || (KO[id] = {id,fx:new KFx(),t:-1,S:[]}); if (O.g !== G || t < O.t || t-O.t > 1.5){ O.g = G; O.fx.l = []; O.S = []; O.t = t; } O.dt = Math.min(.1,t-O.t); O.t = t; O.k = k; O.X = X; O.scharf = Math.min(4,scharf*k); O.frei = frei; O.lim = lim; O.ox = ox; O.oy = oy;   // k = Maß des Ortes je Kampfeinheit
  if (KP.jetzt){ const m = KP.ms; KP.max = m > 6.5 ? Math.max(3,KP.max-1) : m < 3 && KP.bild%20 === 0 ? Math.min(16,KP.max+1) : KP.max; } KP.ms = 0; KP.jetzt = 0; KP.bild++; if (O.dt > 0) for (let i=0,n=Math.ceil(O.dt/.025);i<n;i++) O.fx.schritt(O.dt*(O.S.length ? O.zt || 1 : 1)/n); return O; }

// ---- Ereignisse aus dem Spiel. Schreiben nur in die Anzeige
let KLETZT = null; function kHieb(a,z,t = G.t,schwer = 0){ if (!a || !KP.an) return; const d = kd(a); if (t-d.bt < .05 && d.bt <= t) return; d.v = d.bt; d.bt = t; d.n++; d.z = z || null; if (z){ KLETZT = z; const e = kd(z); e.tr = t; e.von = a; e.schwer = schwer; } }
const kLage = u => { const d = KD.get(u); return d && d.T && d.O ? {x:d.T.x*d.O.k, y:d.T.y*d.O.k, k:d.O.k, id:d.O.id, an:d.T.an} : null; };   // wo man das Tier gerade wirklich sieht
const kKampf = (u,t) => { const d = KD.get(u); return !!d && (d.T || d.sig || t-d.bt < 1.5 && t >= d.bt || t-d.tr < 1 && t >= d.tr); };

// Zeichnet ein Tier im Kampf. false = es kämpft gerade nicht, der Aufrufer zeichnet wie immer
// o: sp, st, x, y, an, w (Bildbreite), hov (Flughöhe), masse, ers(akt,phase,X,w) = Ersatzbild
function kMal(O,u,o){ const d = KD.get(u), t = O.t; if (!d || !KP.an) return false; if (d.sig) { o.an0 = o.an; d.o = o; d.ax = (o.x-O.ox)/O.k; d.ay = (o.y-O.oy)/O.k; d.lt = t; o.x = d.T.x*O.k+O.ox; o.y = (d.T.y-d.T.h*.55)*O.k+O.oy; o.an = d.T.an; return true; }
  const kampf = t-d.bt < 1.5 && t >= d.bt || t-d.tr < 1 && t >= d.tr; if (!kampf && !d.T) return false; const k = O.k, ax = (o.x-O.ox)/k, ay = (o.y-O.oy)/k;
  if (d.T && (d.O !== O || t-d.lt > .5 || t < d.lt || Math.hypot(d.T.x-ax,d.T.y-ay) > 900 || d.T.st !== o.st)) d.T = null;
  if (!d.T){ if (!kampf) return false; d.T = new KTier(o.sp,o.st,o.w/k,ax,ay,o.an,u.wS ? -1 : 1); d.O = O; d.lt = t-O.dt; d.trs = d.tr < t-.2 ? d.tr : 0; d.los = -1; if (o.hov) d.T.h = d.T.hov = o.hov/k; }
  const T = d.T; d.o = o; T.wund = wundStufe(u); const dt = Math.min(.1,t-d.lt), n = Math.ceil(dt/.02); d.lt = t; d.ax = ax; d.ay = ay; for (let i=0;i<n;i++) kSchritt(O,u,d,T,ax,ay,o,dt/n,t-dt+dt*(i+1)/n);
  if (!kampf && Math.hypot(T.x-ax,T.y-ay) < 9 && Math.abs(kDreh(T.an-o.an)) < .16 && T.h < 3+(o.hov || 0)/k && T.roll > .97 && Math.abs(T.kopf) < .06 && Math.abs(T.heckH) < .08){ d.T = null; return false; }
  const x = O.X, live = T.echt && (d.live || KP.jetzt < KP.max+(!o.fe && o.sp && NATUR[o.sp] && kSelten(o.sp) === 3 ? 3 : 0)); d.live = live; const t0 = live ? performance.now() : 0; if (o.vor) o.vor(T.x*k+O.ox,T.y*k+O.oy); x.save(); x.translate(O.ox,O.oy); x.scale(k,k); T.schatten(x); T.mal(x,t,O.scharf,live ? null : (a,p,X) => o.ers(a,p,X,T.len)); x.restore(); if (live){ KP.jetzt++; KP.ms += performance.now()-t0; if (KP.jetzt > KP.max+2) d.live = false; }
  o.x = T.x*k+O.ox; o.y = (T.y-T.h*.55)*k+O.oy; o.an = T.an; return true; }

function kWucht(u,o){ if (o.fe) return (1+.13*((o.st || 1)-1))*(u.king ? 1.5 : 1); const sp = o.sp || '', m = isG(sp) ? zuMut(sp) : -1; return (1+.11*((o.st || 1)-1))*[1,1.06,1.25,1.4][kSelten(sp)]*(m === 1 || m === 6 ? 1.25 : m === 7 ? .8 : 1)*(u.king ? 1.5 : 1); }
function kSchritt(O,u,d,T,ax,ay,o,dt,t){
  const fx = O.fx, zd = d.z && KD.get(d.z), Z = zd && zd.T && t-zd.lt < .35 ? zd.T : null, c = t-d.bt, kampf = c < 1.5 && c >= 0, L = T.len, sp = o.sp || kSorte(u), mu = isG(sp) ? zuMut(sp) : -1, hov = (o.hov || 0)/O.k;
  const S = kStile(sp), stil = S[(d.n*7+(d.n>>1))%Math.min(S.length,1+(o.st >= 2)+(o.st >= 4))], W = kWucht(u,o), eil = mu === 0 || mu === 7 ? 1.3 : mu === 6 ? .85 : 1, F = d.F || (d.F = o.fe ? KNORM : kFarben(sp));
  let zx, zy, w; if (Z){ zx = Z.x; zy = Z.y; w = Math.atan2(zy-T.y,zx-T.x); } else { w = o.an; zx = ax+Math.cos(w)*L*.6; zy = ay+Math.sin(w)*L*.6; }
  // Standplatz: die Kleinere weicht so weit zurück, dass man beide gut sieht. Nie durch eine Wand
  let sx = ax, sy = ay; if (Z && kampf && (T.ll < Z.ll*1.05 || d.nr > zd.nr)){ const bx = zd.ax ?? zx, by = zd.ay ?? zy; let r = Math.atan2(ay-by,ax-bx); if (Math.hypot(ax-bx,ay-by) < Z.lw*.8) r = d.sa ?? (d.sa = o.an+Math.PI+(KZUF()-.5)*1.6); const D = T.ll*.95+Math.hypot(Math.cos(r-Z.an)*Z.ll,Math.sin(r-Z.an)*Z.lw)*.8+(stil === 'saeure' || stil === 'spritz' ? L*.5 : 20), q = r+Math.sin(t*1.7+T.ph)*.16; let qx = zx+Math.cos(q)*D, qy = zy+Math.sin(q)*D; const e = Math.hypot(qx-ax,qy-ay); if (e > O.lim){ qx = ax+(qx-ax)*O.lim/e; qy = ay+(qy-ay)*O.lim/e; } if (!O.frei || O.frei(qx*O.k+O.ox,qy*O.k+O.oy)){ sx = qx; sy = qy; } }
  if (d.nr === undefined) d.nr = KZUF();
  const cd = u.cd, aus = kampf && c > .3 && d.z && cd !== undefined && cd < .2 && cd > -.06 ? kGrenz(1-cd/.2,0,1) : -1, p = Z ? Z.rand(w+Math.PI) : [zx,zy], hr = Math.cos(w), hy = Math.sin(w);
  let gx = sx, gy = sy, gk = kampf ? 60 : 90, gw = kampf ? w : o.an, kie = kampf ? .42+.2*Math.sin(t*7+T.ph) : .2, kopf = 0, heck = 0, heckH = 0, hx = hov, kph = -1; T.ez('fuehl',kampf ? .75 : 0,8,dt);
  const gehalten = t-(d.wurf ?? -9) < 1.05;
  if (gehalten){ const q = t-d.wurf; T.zappel = q < .8 ? 1 : 0; T.rollZ = q < .72 ? -1 : 1; if (q > .72 && !d.auf){ d.auf = 1; T.vh = 110; T.h = Math.max(T.h,1); } gk = q < .72 ? 0 : 50; gw = T.an; }
  else { T.zappel = 0; T.rollZ = 1;
    if (aus >= 0){   // ausholen
      if (stil === 'zange' || stil === 'tritt' || stil === 'strahl') gw = w+Math.PI; if (stil !== 'saeure' && stil !== 'fang'){ gx = sx-hr*L*.17*aus; gy = sy-hy*L*.17*aus; } gk = 260; T.duck = Math.max(T.duck,aus*(stil === 'sprung' ? 1 : .6)); kie = stil === 'schnapp' ? 1.5*aus : .5+.45*aus; if (stil === 'saeure') heckH = 1.05*aus; if (stil === 'stoss') hx = hov+70*aus+20; if (stil === 'fang') T.kopf = 0;
      if (stil === 'sprung' && aus > .4 && d.sp !== d.bt){ d.sp = d.bt; T.vh = 135; T.h = 1; fx.staub(T.x-hr*L*.3,T.y+6,5*W,1); } if (mu === 9 && aus > .3 && d.sp !== d.bt){ d.sp = d.bt; T.vh = 170; T.h = 1; }
    } else if (kampf && c < .46){   // treffen und nachsetzen
      const neu = d.los !== d.bt; if (neu) d.los = d.bt; const K = 900*eil;
      switch (stil){
        case 'zerren': if (c < .1){ T.hin(p,K,dt); gk = 0; } else { gx = sx-hr*L*.2; gy = sy-hy*L*.2; gk = 230; if (Z && Z.ll < T.ll*1.6 && c < .32){ Z.vx -= hr*420*W*dt; Z.vy -= hy*420*W*dt; } } kie = -.04; kopf = Math.sin(c*46)*.34; heckH = .3; break;
        case 'stich': if (c < .34){ T.hin(p,K*.8,dt); gk = 0; gw = w+.45*T.m; heck = -1.05; heckH = .35; } kie = 0; if (neu) d.st = 0; if (c > .15 && !d.st && Z){ d.st = 1; fx.teile(F === KNORM ? 'tropfen' : F[3],p[0],p[1],w,3+2*W,F === KNORM ? '#b8f04a' : F[1],.6); fx.licht(p[0],p[1],60*W,F === KNORM ? '#d8ff7a' : F[0],.2); } break;
        case 'saeure': gk = 60; heckH = 1.05*(1-kWeich((c-.3)*8)); kie = .6; if (c < .26 && KZUF() < 150*dt*KP.viel){ const m = T.maul(), a = Math.hypot(zx-m[0],zy-m[1]), v = Math.max(80,a-10)/.3*(.8+KZUF()*.35), q = w+(KZUF()-.5)*.42; fx.spritz(m[0],m[1],Math.cos(q)*v,Math.sin(q)*v,90+KZUF()*30,F === KNORM ? ['#dcff6a','#b8e03a','#4f6f10'] : F); } if (c > .24 && KZUF() < 9*dt) fx.dampf(zx+(KZUF()-.5)*50,zy+(KZUF()-.5)*30); break;
        case 'spritz': gk = 60; kie = .1; kopf = Math.sin(c*50)*.08; if (c < .22 && KZUF() < 80*dt*KP.viel){ const m = T.maul(), a = Math.hypot(zx-m[0],zy-m[1]), v = Math.max(80,a)/.28; fx.spritz(m[0],m[1],hr*v,hy*v,84+KZUF()*20,['#fff6d8','#e8d8a0','#6a5420']); } break;
        case 'strahl': gw = w+Math.PI; gk = 70; heck = Math.sin(c*30)*.2; { const m = T.heckP(), f = F === KNORM ? ['#fff0a0','#ff9a2a','#5a2004'] : F; if (neu) fx.licht(m[0],m[1],90*W,f[1],.24); if (c < .3 && KZUF() < 120*dt*KP.viel){ const a = Math.hypot(zx-m[0],zy-m[1]), q = w+(KZUF()-.5)*.34, v = Math.max(120,a+30)/.2; fx.spritz(m[0],m[1],Math.cos(q)*v,Math.sin(q)*v,60+KZUF()*40,f); fx.dampf(m[0]+hr*KZUF()*a,m[1]+hy*KZUF()*a,'255,226,170'); } if (neu){ T.vx -= hr*150; T.vy -= hy*150; } } break;
        case 'schnapp': kie = -.08; if (neu){ const m = T.maul(); T.kie = -.08; T.vx += p[0]-m[0] ? hr*Math.min(500,Math.hypot(p[0]-m[0],p[1]-m[1])*9) : 0; T.vy += hy*Math.min(500,Math.hypot(p[0]-m[0],p[1]-m[1])*9); fx.hieb(p[0],p[1],w,46*W,F); } if (c > .06 && d.sp !== d.bt){ d.sp = d.bt; T.vx = -hr*430; T.vy = -hy*430; T.vh = 120; T.h = 1; } gk = c > .2 ? 90 : 0; break;
        case 'ramm': if (c < .12){ T.hin(p,K*1.5,dt); gk = 0; } T.duck = .5; kie = .1; break;
        case 'hebel': if (c < .14){ T.hin(p,K,dt); gk = 0; kie = c > .05 ? .05 : .8; } else { kie = .05; T.duck = -1.2*(1-kWeich((c-.14)*4)); kopf = .3*Math.sin((c-.14)*11); } break;
        case 'zange': gw = w+Math.PI; kph = Math.min(1,c/.36); if (c < .2){ T.hin(p,K,dt,T.heckP()); gk = 0; } heck = Math.sin(c*34)*.2; break;
        case 'tritt': gw = w+Math.PI; if (c < .1){ T.hin(p,K,dt,T.heckP()); gk = 0; } else if (d.sp !== d.bt){ d.sp = d.bt; T.vx = -hr*380; T.vy = -hy*380; T.vh = 150; T.h = 1; fx.staub(p[0],p[1],6,1.1); } break;
        case 'fang': kph = Math.min(1,c/.4); if (neu) fx.hieb(p[0],p[1],w,60*W,F,T.m); T.hin([p[0]-hr*26,p[1]-hy*26],K*.5,dt); gk = 0; kie = .6; if (Z && c > .12 && c < .32 && Z.ll < T.ll){ Z.vx -= hr*520*dt; Z.vy -= hy*520*dt; } break;
        case 'ruessel': { const q = Math.sin(c*27); if (q > 0) T.hin(p,K,dt); else { T.vx -= hr*900*dt; T.vy -= hy*900*dt; } gk = 0; kopf = -q*.1; heckH = .2; if (c > .27 && d.sp !== d.bt){ d.sp = d.bt; if (Z) Z.hit = t; fx.schlag(p[0],p[1],w,.5*W,F); } } break;
        case 'stoss': hx = c < .2 ? 4 : hov+30; if (c < .2){ T.hin(p,K,dt); gk = 0; heckH = .9; T.vh = Math.min(T.vh,-200); } heck = c < .2 ? Math.sin(c*40)*.3 : 0; break;
        case 'baeumen': kph = Math.min(1,c/.4); T.gross = 1+.16*Math.sin(kph*3.14); if (c < .24){ T.hin(p,K,dt); gk = 0; } break;
        case 'sprung': if (c < .26){ T.hin(p,K*1.1,dt); gk = 0; } kie = 0; kopf = c > .1 ? Math.sin(c*40)*.26 : 0; break;
        default: if (c < .27){ T.hin(p,K,dt); gk = 0; } kie = c < .3 ? -.05 : .3; kopf = c > .05 && c < .3 ? Math.sin(c*44)*.3 : 0; heckH = .2; }
      if (kph < 0) kph = Math.min(1,c/.42);
      if (mu === 7 && c > .2 && d.zw !== d.bt){ d.zw = d.bt; T.vx += hr*260; T.vy += hy*260; if (Z){ Z.hit = t; fx.schlag(p[0],p[1],w,.45,F); } }   // Zwergwuchs beißt gleich zweimal
      if (mu === 0 && c < .1 && KZUF() < 40*dt) fx.streif(T.x,T.y,T.an,L*.7,F[1]); if (mu === 5 && c < .2 && KZUF() < 30*dt) fx.licht(T.x,T.y,L*.5,'#e8e4ff',.3);
      if (neu && Z) kTreff(O,u,d,zd,Z,p,w,stil,W,F,mu,t,o);
    } }
  if (stil !== 'baeumen' || c > .42) T.gross += (1-T.gross)*Math.min(1,12*dt);
  T.hov = T.t.wings && hov || !T.echt && hov ? Math.max(1,hx) : hx > 30 ? hx : 0; T.kph = kph;
  T.zieh(sx,sy,14,dt); if (gk){ T.zieh(gx,gy,gk,dt); T.dreh(gw,gk > 200 ? 230 : 110,dt); } else T.dreh(gw,170,dt); T.ez('kie',kie,kie < .1 ? 40 : 16,dt); T.ez('kopf',kopf,24,dt); T.ez('heck',heck,18,dt); T.ez('heckH',heckH,18,dt);
  // selbst getroffen
  if (d.tr !== d.trs && t >= d.tr){ d.trs = d.tr; }
  T.schritt(dt,t,fx); if (O.frei && !O.frei(T.x*O.k+O.ox,T.y*O.k+O.oy)){ const q = Math.min(1,22*dt); T.x += (ax-T.x)*q; T.y += (ay-T.y)*q; T.vx *= .7; T.vy *= .7; }   // nie durch die Erde
  const e = Math.hypot(T.x-ax,T.y-ay), m = O.lim*1.6; if (e > m){ T.x = ax+(T.x-ax)*m/e; T.y = ay+(T.y-ay)*m/e; }
}
// Der Treffer selbst: Stern, Splitter, Rückstoß. Die Größe entscheidet, wer fliegt
function kTreff(O,u,d,zd,Z,p,w,stil,W,F,mu,t,o){
  const fx = O.fx, T = d.T, q = kGrenz(T.len*T.len/(Z.len*Z.len),.12,3.2), r = o.fe ? 0 : kSelten(o.sp || ''), zo = zd.o || {}, zm = isG(zo.sp || '') ? zuMut(zo.sp) : -1, fern = stil === 'saeure' || stil === 'spritz' || stil === 'strahl', hart = stil === 'ramm' || stil === 'hebel' || stil === 'tritt' || stil === 'sprung' ? 1.45 : 1, g = W*(zm === 2 ? .6 : 1);
  Z.hit = t+(fern ? .2 : 0); const j = 150*g*hart*Math.pow(q,.55)*(fern ? .3 : 1); Z.vx += Math.cos(w)*j; Z.vy += Math.sin(w)*j; Z.va += (KZUF()-.5)*4*Math.min(1.5,q); Z.kopf += (KZUF()-.5)*.6;
  if (!fern){ const k = kGrenz(.42+.3*g*Math.sqrt(q),.4,1.5); fx.schlag(p[0],p[1],w,k,F); fx.teile(F[3] === 'splitter' || F === KNORM ? 'splitter' : F[3],p[0],p[1],w,2+2.4*g*Math.min(1.6,q),F === KNORM ? '#6b2a14' : F[1],.55+.3*g); if (Z.wund || g > 1.2) fx.blut(p[0],p[1],w,2+Z.wund*2); fx.staub(Z.x,Z.y+8,2*g*hart,.8); }
  // Wer wird umgeworfen? Schwere Hiebe gegen Kleinere, im Wechsel, nie Riesen
  const kipp = !fern && q > 1.5 && Z.h < 3 && !(zd.wurf > t-2.4) && !(zd.o && zd.o.king) && (stil === 'hebel' || hart > 1 && KZUF() < .55 || KZUF() < .16*q); if (kipp){ zd.wurf = t; zd.auf = 0; const v = 230*Math.min(1.5,g*Math.sqrt(q)); Z.vx += Math.cos(w)*v; Z.vy += Math.sin(w)*v; Z.vh = 190+60*Math.min(2,g); Z.h = 2; Z.va = (KZUF() < .5 ? -1 : 1)*(7+5*KZUF()); }
  if (q > 1.5 && hart > 1) fx.wackel(2.2*g,w);
  // Mutation des Angreifers
  const M = KMUT[mu]; if (M){ if (M === 'stampf'){ fx.staub(T.x,T.y+8,9,1.7); fx.ring(T.x,T.y,T.len*.6,['#fff','#d8b888','#5a3a18']); fx.wackel(3.4,w); } else if (M === 'licht') fx.licht(p[0],p[1],110,F[1],.3); else if (M === 'schild' || M === 'luft' || M === 'streif' || M === 'doppel' || M === 'geist' || M === 'kruemel'){} else fx.teile(M,p[0],p[1],w,5,M === 'splitter' ? '#6b2a14' : F[1],1); }
  if (zm === 2 || zm === 4 || zm === 10 || zm === 11){ const G2 = KMFARBE[zm] || ['#ffffff','#cfd8e6','#3a4658'], b = w+Math.PI; if (zm === 2){ fx.licht(p[0],p[1],40,'#ffffff',.14); fx.teile('funke',p[0],p[1],b,5,G2[1],.9); } else fx.teile(KMUT[zm],p[0],p[1],b,6,G2[1],.9); T.vx -= Math.cos(w)*90; T.vy -= Math.sin(w)*90; }   // Panzer, Dornen, Kristall und Giftblut schlagen sichtbar zurück
  if (zm === 3) fx.teile('kruemel',Z.x,Z.y,w,4,'#e8b04a',.6);
  // Episch und legendär: Hiebe in der Farbe der Art, Druckwelle, Leuchten
  if (r >= 2){ const s = 78*Math.min(1.5,W)*(r > 2 ? 1.15 : 1); fx.hieb(p[0],p[1],w-.35,s,F,T.m); if (o.st >= 3 || r > 2) fx.hieb(p[0],p[1],w+.45,s*.82,F,-T.m); fx.licht(p[0],p[1],s*1.25,F[1],.28); fx.ring(p[0],p[1],s*1.1,F); fx.teile(F[3],p[0],p[1],w,4+o.st*1.4,F[1],1.05,2.6); if (o.st >= 5) fx.streif(T.x,T.y,T.an,T.len*.8,F[0]); fx.wackel(1.6*W,w); }
}
// Wirkungen des Ortes zeichnen, einmal unter und einmal über den Tieren
function kWirk(O,unten){ const x = O.X; if (!unten && O.S.length) return kGnadeMal(O); if (!O.fx.l.length) return; x.save(); x.translate(O.ox,O.oy); x.scale(O.k,O.k); O.fx.mal(x,unten); x.restore(); }
const kBeben = O => !O || O.fx.beb < .2 || sanft() ? [0,0] : [Math.sin(O.t*83)*O.fx.beb,Math.cos(O.t*71)*O.fx.beb*.7];
// Kurzform für die Zeichenstellen: gibt die gezeigte Lage zurück oder null, wenn das Tier nicht kämpft. x2: fe = Feind, hov = Flughöhe, ers = eigenes Ersatzbild
function kZeig(O,u,sp,st,x,y,an,w,x2){ if (!O || !kKampf(u,O.t) || !(sp && twAn(sp)) && !(x2 && x2.ers)) return null; const o = Object.assign({sp,st,x,y,an,w},x2); if (!o.ers) o.ers = (a,p,X,l) => { if (sp && twAn(sp)) twZeig(sp,st,a,p,0,0,0,l,X); }; return kMal(O,u,o) ? o : null; }
const kTierSp = u => FEINDTIER[u.k] || '';
let KAUS = null, KNEST = null;   // Ort draußen und Ort im Nest
const KNK = .0053;   // Nest: Kampfmaß je Block
// Feinde im Nest und draußen: welches Bild, wie breit
// Wo der Besiegte liegen bleibt: dort, wo man ihn zuletzt gesehen hat
function kKadaver(p,z){ const l = z && kLage(z), d = z && KD.get(z); if (l && l.id === 'aus'){ p.x = l.x; p.y = l.y; p.a = l.an; } if (d && d.sig){ p.ab = G.t+d.sig.ganz+.5; p.sig = d.sig; p.l += d.sig.ganz; } return p; }
function kLiegt(L,z){ const l = z && kLage(z), d = z && KD.get(z); if (l && l.id === 'nest'){ const f = KNK/l.k; L.nx = kGrenz(l.x*f-(L.i%NW+.5),-1.4,1.4); L.ny = kGrenz(l.y*f-((L.i/NW|0)+.5),-1,1); L.an = l.an; } if (d && d.sig){ L.sig = d.sig; L.t = G.t+d.sig.ganz+.5; } return L; }
function kNachSig(p,innen){ const s = p.sig, Z = s.Z, k = s.O.k; p.sig = null; if (!innen) p.ab = 0; if (s.weg || s.ab || Z.halb || Z.platt) p.weg = 1; if (innen){ p.nx = Z.x*KNK-(p.i%NW+.5); p.ny = Z.y*KNK-((p.i/NW|0)+.5); p.an = Z.an; } else { p.x = Z.x*k; p.y = Z.y*k; p.a = Z.an; p.t = .85; } }
function kFeindO(u,len,X){ const st = feindSt(u.T || 0); if (STREIF[u.k]){ const n = STREIF[u.k], w = len*(u.k === 'spider' ? 1.5 : 2); return ['',st,w,{fe:1,ers:(a,p,X,l) => twStreif(n,a,p,0,0,0,l,X)}]; } return [kTierSp(u),st,len*1.5,{fe:1}]; }
function kKingO(K,w){ if (K && !(K.bild && IMG[K.bild]) && K.sp && twAn(K.sp)) return [K.sp,5,w,{fe:1,king:1}]; if (K && K.bild && IMG[K.bild]) return ['',5,w,{fe:1,king:1,ers:(a,p,X,l) => kingBild(K,0,0,0,l,0,a,p)}]; return null; }
// Spielmodi mit eigener Rechnung oder Meldungen übers Netz: Dort gibt es nur „beißt gerade“. Daraus werden hier Hiebe im selben Takt. V = gemerkte Tiere, feind(u,o) = sind sie Gegner?
function kRunde(V,U,dt,uhr,feind){ for (const u of U){ const v = V[u.i]; if (!v) continue; v.hp = Math.max(.01,u.h ?? 1); v.maxHp = 1; if (!v.sp && NATUR[u.k]) v.sp = u.k; if (u.ak !== 1 && u.ak !== true){ v.cd = undefined; continue; } v.cd = (v.cd ?? 0)-dt; if (v.cd > 0) continue; v.cd = .85; let b = null, bd = 1e9; for (const o of U){ if (o === u || !feind(u,o)) continue; const d = Math.hypot(o.x-u.x,o.y-u.y); if (d < bd){ bd = d; b = o; } } kHieb(v,b ? V[b.i] : null,uhr); } }
