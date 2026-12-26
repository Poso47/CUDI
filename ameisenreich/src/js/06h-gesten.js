// ---------- Gesten: jeder Handgriff ist zu sehen ----------
// a.tu = {k,t,ld}: 'auf' hebt etwas auf, 'ab' legt es ab, 'raus' wirft Erde aus dem Eingang. Nur Anzeige und ein kurzer Halt, Regeln bleiben gleich.
const TUZ = .36;   // Dauer in Spielsekunden
const tuSag = (a,k,ld) => { a.tu = {k, t:G.t, ld}; }, tuHalt = a => !!a.tu && G.t-a.tu.t < TUZ && !(a.wut > G.t), tuT = a => a.tu && G.t >= a.tu.t && G.t-a.tu.t < TUZ+.3 ? (G.t-a.tu.t)/TUZ : -1;
function tuZeig(a,hx,hy,yb,an,ts,R,ld){   // das Ding zwischen Kiefer und Boden. true = die Last wird hier schon gezeichnet
  const q = tuT(a); if (q < 0) return false; const u = a.tu, bild = (x,y,r,al) => { ctx.save(); ctx.globalAlpha *= al; if (u.ld === 'food') klumpen([[a.ck || mixArt(R,a.no),x,y,a.no]],ts*.14*r); else if (SORTE[u.ld]) sorte(u.ld,x,y,ts*(u.ld === 'egg' ? .11 : u.ld === 'chit' ? .17 : .13)*r); ctx.restore(); };
  if (u.k === 'auf'){ if (q >= 1 || !ld) return false; const e = q*q*(3-2*q); bild(hx,yb+(hy-yb)*e,.75+.25*e,1); return true; }
  if (u.k === 'ab'){ const e = Math.min(1,q*1.15), f = e*e; bild(hx,hy+(yb-hy)*f,1,q > 1 ? Math.max(0,1-(q-1)/.8) : 1); return false; }
  for (let i=0;i<7;i++){ const v = hash2(a.no,i,3)-.5, h = hash2(a.no,i,9), t = q*1.3-h*.25; if (t <= 0) continue; const s = ts*(.035+.04*h); oval(ctx,hx+v*ts*1.1*t,hy-ts*(1.1+h)*t+ts*1.5*t*t,s,s*.85,0,`rgba(${150+h*40|0},${98+h*30|0},58,${Math.max(0,1-Math.max(0,t-.8)*3)})`,'rgba(50,26,12,.6)'); }
  return false;
}
// Schlüpfen: die Hülle platzt auf, die junge Ameise streckt sich
const SCHL = 1.5, schlT = a => a.geb !== undefined && G.t-a.geb < SCHL && G.t >= a.geb ? (G.t-a.geb)/SCHL : -1;
const schlGr = q => q < 0 ? 1 : .42+.58*(1-Math.pow(1-Math.min(1,q*1.15),3))*(1+.08*Math.sin(Math.min(1,q)*9)*(1-q));
function schlHuelle(q,x,y,ts){
  if (q < 0) return; const al = Math.max(0,Math.min(1,(1-q)*2.4)), w = 1-Math.pow(1-Math.min(1,q*2),2); ctx.save(); ctx.globalAlpha = al; ctx.lineWidth = Math.max(1,ts*.018);
  for (const e of [-1,1]){ ctx.save(); ctx.translate(x+e*w*ts*.17,y+ts*.1); ctx.rotate(e*w*.9); ctx.beginPath(); ctx.arc(0,0,ts*.13,Math.PI*(e < 0 ? .5 : -.5),Math.PI*(e < 0 ? 1.5 : .5)); for (let k=0;k<5;k++) ctx.lineTo(e*ts*(k&1 ? .035 : -.02),(e < 0 ? -1 : 1)*ts*(.13-k*.052)); ctx.closePath(); ctx.fillStyle = '#e2c08a'; ctx.fill(); ctx.strokeStyle = '#5a3414'; ctx.stroke(); ctx.restore(); }
  for (let i=0;i<5;i++){ const h = hash2(i,7,3), r = ts*(.12+w*(.12+h*.14)), v = -2.6+i*.52; oval(ctx,x+Math.cos(v)*r,y+Math.sin(v)*r+w*w*ts*.12,ts*.02,ts*.012,v,'#f0d9a8'); } ctx.restore();
}
// Die Königin: frisst, wenn man ihr etwas bringt, und presst beim Legen
const koenTut = c => { const R = c.rev, f = G.t-(R.fed ?? -99), l = G.t-(R.laid ?? -99); return {f:f >= 0 && f < 1.8 ? f/1.8 : -1, l:l >= 0 && l < 1 ? l : -1}; };
function koenMehr(m,T){ if (T.f >= 0){ const g = Math.min(1,T.f*5,(1-T.f)*4); m.k += g*4.4; m.j = Math.max(m.j,g*(1+Math.sin(T.f*42))); m.f1 += g*1.6; m.f2 += g*1.4; } if (T.l >= 0){ const g = Math.sin(T.l*Math.PI); m.a += Math.sin(T.l*19)*1.7*g; m.b -= g*3; m.k -= g*1.6; } return m; }
const EIT = 1.3;   // ein frisches Ei rollt vom Hinterleib an seinen Platz
function eiOrt(b,x,y,qx,qb,ts){ const u = G.t-(b.gel ?? -99); if (u < 0 || u >= EIT) return [x,y,1]; const q = u/EIT, s = q < .3 ? 0 : (q-.3)/.7, e = s*s*(3-2*s), sx = qx-ts*.86, sy = qb-ts*.34, f = q < .3 ? q/.3 : 1; return [sx+(x-sx)*e, sy+(y-sy)*Math.min(1,e*2.6)-(q < .3 ? 0 : Math.abs(Math.sin(s*9.4))*ts*.05*(1-s)), .35+.65*f]; }
// Ammen füttern Larven: Köpfchen hin, ein Tropfen wandert hinüber
function amme(c,a){ const l = zTiles(c,BRUT).length, k = G.steps/90|0; if (!l || c.rev.zug) return false; if (!c.am || c.am.k !== k || c.am.l !== l) c.am = {k, l, s:new Set(c.ants.filter(o => o.task === 'pflegen' && !o.dead && !isR(o.sp) && !o.job).slice(0,Math.max(2,Math.ceil(l*.75))).map(o => o.no))}; return c.am.s.has(a.no); }   // nur so viele, wie dort Platz haben
function pflegt(a,x,y,larve,ts){   // larve = Ort der nächsten hungrigen Larve im selben Block
  const an = Math.atan2(larve.y-y,larve.x-x), t = (performance.now()/2600+(a.no || 0)*.37)%1; if (t < .45){ const q = t/.45, hx = x+Math.cos(an)*ts*.2, hy = y+Math.sin(an)*ts*.2; oval(ctx,hx+(larve.x-hx)*q,hy+(larve.y-ts*.05-hy)*q-Math.sin(q*Math.PI)*ts*.05,ts*.028,ts*.034,0,'#ffd76a','rgba(110,60,10,.7)'); }
  return an;
}
