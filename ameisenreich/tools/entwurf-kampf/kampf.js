// Bewegte Probe: so kämpfen Tiere. Füße stehen fest auf dem Boden und setzen einzeln um, der Körper schiebt, reißt, fliegt und wehrt sich darüber.
// Dieselben Tierbilder wie im Spiel (twT, twMal). Alles in 1280 × 590.
window.KAMPF = (() => {
const R0 = RIG.ruhe[0], VOR = [0,3,4], WINKEL = (a) => Math.atan2(Math.sin(a),Math.cos(a)), kl = (v,a,b) => Math.max(a,Math.min(b,v)), weich = u => { u = kl(u,0,1); return u*u*(3-2*u); };
let S = 7; const zuf = () => (S = (S*16807)%2147483647)/2147483647;
RIG.kampf = [R0.slice()];
class Tier {
  constructor(sp,st,len,x,y,an){ this.t = twT(sp,st); this.s = len/340*(this.t.gr || 1); Object.assign(this,{sp,x,y,an,vx:0,vy:0,va:0,h:0,vh:0,roll:1,kopf:0,heck:0,heckH:0,kie:.2,fuehl:0,duck:0,wund:0,hit:-9,tot:0,zappel:0,weg:[],ph:zuf()*9});
    this.L = [...Array(6).keys()].map(j => { const q = 15+j*7, h = [R0[q]+8,R0[q+1]*this.t.lb], k = [R0[q+2]+8,R0[q+3]*this.t.lb], f = [R0[q+4]+8,R0[q+5]*this.t.lb]; const e = j&1 ? 1 : -1; if (this.t.legs === 'ameise'){ f[0] += j < 2 ? 14 : 0; }
      const a1 = Math.atan2(k[1]-h[1],k[0]-h[0]), a2 = Math.atan2(f[1]-h[1],f[0]-h[0]); return {h,k,f,l1:Math.hypot(k[0]-h[0],k[1]-h[1])*1.06,l2:Math.hypot(f[0]-k[0],f[1]-k[1])*1.06,bg:Math.sign(WINKEL(a1-a2)) || e,r:R0[q+6]/100-Math.atan2(f[1]-k[1],f[0]-k[0]),w:null,u:1,frei:0}; });
    for (const l of this.L) l.w = this.welt(...l.f); }
  welt(px,py){ const X = (this.t.ox-this.t.U/2+px*this.t.sk)*this.s, Y = py*this.t.sk*this.s, c = Math.cos(this.an), s = Math.sin(this.an); return [this.x+X*c-Y*s,this.y+X*s+Y*c]; }
  lokal(wx,wy){ const dx = wx-this.x, dy = wy-this.y, c = Math.cos(this.an), s = Math.sin(this.an); return [((dx*c+dy*s)/this.s-this.t.ox+this.t.U/2)/this.t.sk,(-dx*s+dy*c)/this.s/this.t.sk]; }
  maul(){ const m = this.t.legs === 'ameise' ? 176 : 214, n = this.t.cut[1], c = Math.cos(this.kopf), s = Math.sin(this.kopf); return this.welt(n+(m-n)*c,(m-n)*s); }
  // Kraft zum Ziel: k = Zug, d = Dämpfung
  zieh(x,y,k,dt){ this.vx += (x-this.x)*k*dt; this.vy += (y-this.y)*k*dt; }
  anbeissen(p,k,dt){ const m = this.maul(); this.zieh(this.x+p[0]-m[0],this.y+p[1]-m[1],k,dt); }   // so laufen, dass die Kiefer genau am Ziel ankommen
  dreh(a,k,dt){ this.va += WINKEL(a-this.an)*k*dt; }
  schritt(dt,T){ const luft = this.h > 2 || this.roll < .35;
    const d = luft ? .8 : 7; this.vx -= this.vx*d*dt; this.vy -= this.vy*d*dt; this.va -= this.va*(luft ? .6 : 9)*dt; this.x += this.vx*dt; this.y += this.vy*dt; this.an += this.va*dt;
    if (this.h > 0 || this.vh > 0){ this.vh -= 900*dt; this.h += this.vh*dt; if (this.h <= 0){ this.h = 0; if (this.vh < -120){ this.land && this.land(-this.vh); this.vh *= -.28; } else this.vh = 0; } }
    this.duck += (0-this.duck)*8*dt;
    // Beine: die drei eines Dreiecks setzen gemeinsam um, nie alle zugleich
    const v = Math.hypot(this.vx,this.vy), lang = 200*this.s, frei = g => !this.L.some((l,j) => (VOR.includes(j) ? 0 : 1) !== g && l.u < .75);
    this.L.forEach((l,j) => { if (l.ab) return; const g = VOR.includes(j) ? 0 : 1;
      if (luft || this.zappel){ const q = this.zappel ? 1 : .6, z = this.welt(l.f[0]*(1-.12*q)+Math.sin(T*19+j*2.1)*20*q,l.f[1]*(1-.22*q)+Math.cos(T*23+j*1.7)*16*q); l.w[0] += (z[0]-l.w[0])*Math.min(1,26*dt); l.w[1] += (z[1]-l.w[1])*Math.min(1,26*dt); l.u = 1; return; }
      const z = this.welt(...l.f); z[0] += this.vx*.055; z[1] += this.vy*.055; const ab = Math.hypot(z[0]-l.w[0],z[1]-l.w[1]);
      if (l.u < 1){ l.u = Math.min(1,l.u+dt/(v > 260 ? .06 : .1)); const e = weich(l.u); l.w = [l.a[0]+(z[0]-l.a[0])*e,l.a[1]+(z[1]-l.a[1])*e]; if (l.u >= 1 && v > 160) FX.staub(l.w[0],l.w[1],1,.55); }
      else if (ab > lang*.17 && frei(g) || ab > lang*.42){ l.u = 0; l.a = l.w.slice(); } }); }
  mal(x,T){ const z = RIG.kampf[0], q0 = this; z[0] = z[1] = 0; z[2] = 0; const boden = this.h, gr = 1+boden/420-this.duck*.04; z[3] = Math.round(this.roll*100); if (!z[3]) z[3] = -1; z[4] = 100*gr;
    z[5] = this.kopf*100; z[6] = 0; z[7] = this.heck*100; z[8] = this.heckH*100; z[9] = 100+3*Math.sin(T*3+this.ph); z[10] = (this.kie+.12)*100;
    const zi = Math.sin(T*(5+this.fuehl*14)+this.ph)*(6+this.fuehl*16), zi2 = Math.cos(T*(6.3+this.fuehl*12)+this.ph)*(8+this.fuehl*14), an = this.fuehl; z[11] = R0[11]+zi-an*46; z[12] = R0[12]-zi2; z[13] = R0[13]+zi2+an*46; z[14] = R0[14]+zi;
    const lb = this.t.lb; this.L.forEach((l,j) => { let f = this.lokal(...l.w), dx = f[0]-l.h[0], dy = f[1]-l.h[1], d = Math.hypot(dx,dy), m = (l.l1+l.l2)*.995, mi = Math.abs(l.l1-l.l2)*1.05+4; const e = kl(d,mi,m); if (d > 0){ dx *= e/d; dy *= e/d; } d = e; f = [l.h[0]+dx,l.h[1]+dy]; const a = Math.atan2(dy,dx)+l.bg*Math.acos(kl((l.l1*l.l1+d*d-l.l2*l.l2)/(2*l.l1*d),-1,1)), k = [l.h[0]+Math.cos(a)*l.l1,l.h[1]+Math.sin(a)*l.l1];
      const q = 15+j*7; z[q] = l.h[0]-8; z[q+1] = l.h[1]/lb; z[q+2] = k[0]-8; z[q+3] = k[1]/lb; z[q+4] = f[0]-8; z[q+5] = f[1]/lb; z[q+6] = (l.r+Math.atan2(f[1]-k[1],f[0]-k[0]))*100; });
    const U = this.t.U, F = Math.ceil(U*1.5*this.s*2*gr), [c,X] = hilfCv('kampf',F,F); X.setTransform(1,0,0,1,0,0); X.clearRect(0,0,F,F); const s = this.s*2; X.setTransform(s,0,0,s,F/2,F/2); X.imageSmoothingQuality = 'high';
    twMal(X,this.t,'kampf'+(this.wund ? '#'+this.wund : ''),0); const b = randUm(c,3.1); const bl = T-this.hit;
    x.save(); x.translate(this.x,this.y-boden*.55); x.rotate(this.an); const st = bl >= 0 && bl < .16 ? Math.sin(bl/.16*Math.PI)*.09 : 0; x.scale(.5*(1-st),.5*(1+st));   // Treffer: der Körper wird kurz gestaucht
     x.drawImage(b,-F/2,-F/2); x.restore(); }
  schatten(x){ const h = this.h, k = this.s*(1+h/260), m = this.welt(this.t.legs === 'ameise' ? -34 : -36,0); x.save(); x.translate(m[0]+5+h*.22,m[1]+7+h*.3); x.rotate(this.an); x.globalAlpha = .34/(1+h/70); x.fillStyle = '#1c1206'; x.beginPath(); x.ellipse(0,0,(this.t.legs === 'ameise' ? 168 : 150)*k,(this.t.legs === 'ameise' ? 66 : 92)*k,0,0,6.283); x.fill(); x.restore(); }
}
const FX = {l:[],
  staub(x,y,n,g = 1){ for (let i=0;i<n;i++){ const a = zuf()*6.28, v = 20+60*zuf()*g; this.l.push({a:'staub',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-8,r:(4+7*zuf())*g,t:0,d:.45+.4*zuf()}); } },
  splitter(x,y,an,n,f = '#4a2412'){ for (let i=0;i<n;i++){ const a = an+(zuf()-.5)*1.7, v = 120+320*zuf(); this.l.push({a:'spl',x,y,h:8,vh:120+160*zuf(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:zuf()*6,vw:(zuf()-.5)*30,r:3+4.5*zuf(),f,t:0,d:.9+.5*zuf()}); } },
  blut(x,y,an,n){ for (let i=0;i<n;i++){ const a = an+(zuf()-.5)*1.1, v = 60+260*zuf(); this.l.push({a:'blut',x,y,h:6,vh:60+120*zuf(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:1.6+2.8*zuf(),t:0,d:6}); } },
  schlag(x,y,an,g = 1){ this.l.push({a:'schlag',x,y,w:an,r:g,t:0,d:.16}); },
  saeure(x,y,vx,vy,h,vh){ this.l.push({a:'saeure',x,y,vx,vy,h,vh,r:2.6+3.2*zuf(),t:0,d:3}); },
  dampf(x,y){ this.l.push({a:'dampf',x,y,vx:(zuf()-.5)*16,vy:-26-20*zuf(),r:5+6*zuf(),t:0,d:.9}); },
  schritt(dt){ this.l = this.l.filter(p => { p.t += dt; if (p.t > p.d) return false; if (p.a === 'staub'){ p.vx *= 1-4*dt; p.vy *= 1-4*dt; } if (p.h !== undefined && !p.liegt){ p.vh -= 700*dt; p.h += p.vh*dt; if (p.h <= 0){ p.h = 0; if (p.a === 'spl' && p.vh < -60){ p.vh *= -.35; p.vx *= .5; p.vy *= .5; p.vw *= .5; } else { p.liegt = 1; p.vx = p.vy = p.vw = 0; if (p.a === 'saeure') p.d = p.t+.5; } } } p.x += (p.vx || 0)*dt; p.y += (p.vy || 0)*dt; if (p.vw) p.w += p.vw*dt; return true; }); },
  mal(x,unten){ for (const p of this.l){ const u = p.t/p.d, tief = p.a === 'blut' && p.liegt || p.a === 'spl' && p.liegt; if (!!tief !== !!unten) continue; x.save(); const y = p.y-(p.h || 0)*.6;
      if (p.a === 'staub'){ const r = p.r*(1+u*1.9), g = x.createRadialGradient(p.x,y,r*.1,p.x,y,r); g.addColorStop(0,'rgba(226,200,150,'+.55*(1-u)+')'); g.addColorStop(.6,'rgba(206,172,120,'+.34*(1-u)+')'); g.addColorStop(1,'rgba(206,172,120,0)'); x.fillStyle = g; x.beginPath(); x.arc(p.x,y,r,0,6.283); x.fill(); }
      else if (p.a === 'blut'){ x.globalAlpha = p.liegt ? .8*Math.min(1,(1-u)*3) : 1; x.fillStyle = '#7a1216'; x.beginPath(); x.ellipse(p.x,y,p.r*(p.liegt ? 1.5 : 1),p.r,0,0,6.283); x.fill(); if (!p.liegt){ x.fillStyle = '#d8514a'; x.beginPath(); x.arc(p.x-p.r*.3,y-p.r*.3,p.r*.35,0,6.283); x.fill(); } }
      else if (p.a === 'spl'){ x.globalAlpha = Math.min(1,(1-u)*4); x.translate(p.x,y); x.rotate(p.w); x.fillStyle = p.f; x.strokeStyle = '#170a08'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-p.r,-p.r*.5); x.lineTo(p.r*.9,-p.r*.7); x.lineTo(p.r*.5,p.r*.7); x.lineTo(-p.r*.6,p.r*.5); x.closePath(); x.fill(); x.stroke(); }
      else if (p.a === 'saeure'){ x.globalAlpha = p.liegt ? .7 : 1; x.fillStyle = '#dcff6a'; x.strokeStyle = '#4f6f10'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(p.x,y,p.r*(p.liegt ? 1.6 : 1),p.r*(p.liegt ? .7 : 1),0,0,6.283); x.fill(); x.stroke(); }
      else if (p.a === 'dampf'){ const r = p.r*(1.3+u*2.2), g = x.createRadialGradient(p.x,y,0,p.x,y,r); g.addColorStop(0,'rgba(238,250,190,'+.4*(1-u)+')'); g.addColorStop(1,'rgba(238,250,190,0)'); x.fillStyle = g; x.beginPath(); x.arc(p.x,y,r,0,6.283); x.fill(); }
      else if (p.a === 'schlag'){ x.translate(p.x,p.y); x.rotate(p.w); x.globalAlpha = 1-u*u; const g = p.r*(.55+.45*weich(u*2.4)); for (const [f,k] of [['#5a2408',1.12],['#ffe9a8',.92],['#ffffff',.55]]){ x.fillStyle = f; x.beginPath(); for (let i=0;i<14;i++){ const a = i/14*6.283, r = (i&1 ? 11 : 30+((i*7)%5)*4)*g*k*(i&1 ? 1-u*.3 : 1); x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.fill(); } }
      x.restore(); } }};
return {Tier,FX,WINKEL,weich,kl,zuf,R0};
})();
