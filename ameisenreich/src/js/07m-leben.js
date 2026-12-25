// ---------- Leben in Menüs und Fenstern ----------
// Karten, Königinnen und Endgegner sind kleine Bühnen statt stehender Bilder. lebTick malt nur, was gerade zu sehen ist und sich geändert hat.
// tierL = Tier, koenL = Königin, bossL = Endgegner eines Levels. o: cl Klasse, alt Name, still 1 = bewegt sich nicht (noch nicht entdeckt)
const lebF = (a,o = {}) => `<canvas class="tl${o.cl ? ' '+o.cl : ''}" ${a}${o.still ? ' data-tz="1"' : ''} ${o.alt ? `role="img" aria-label="${o.alt}"` : 'aria-hidden="true"'}></canvas>`;
function tierL(sp,st = cardLv(sp) || 1,o = {}){ return lebF(`data-tl="${sp}" data-ts="${st}"`,o); }
function koenL(q,st = 5,e = qeVon(q),o = {}){ return lebF(`data-ql="${q}" data-ts="${st}" data-qe="${e}"`,{...o, cl:'kl'+(o.cl ? ' '+o.cl : '')}); }
function bossL(i){
  const L = STORY[i], K = L.king; if (K && K.bild && ASSETS[K.bild]) return lebF(`data-tb="${K.bild}"`); if (K && K.sp) return tierL(K.sp,5);
  const kb = K ? K.k : L.nestX > 2 ? L.nests[0] : null; if (kb && FEINDTIER[kb]) return tierL(FEINDTIER[kb],4); if (!kb && L.lion) return '<i class="pitpic"></i>';
  const s = STREIF[kb || 'spider']; return s ? lebF(`data-tb="${s}_lauf" data-tg="1.42"`) : `<img src="${insSprite(kb,3,1).toDataURL()}" alt="">`; }

const LEB = {L:[], i:0, A:new Set(), S:{}, neu:true, offen:false, vT:0, aT:0, t:0, takt:42, ms:0, kms:0, nq:0, kj:{}, kf:{}, arm:false, fi:16, ft:0};
const lebKey = e => { const d = e.dataset; return (d.tl || d.ql || d.tb)+'.'+(d.ts || '')+'.'+(d.qe || '')+(d.tz ? '!' : '')+(d.ta || ''); };
function lebStand(sp,st){   // stehendes Bild, bis die Bewegung fertig gemalt ist
  const k = sp+'.'+st; let c = LEB.S[k]; if (c) return c.width ? c : null; if (!IMG.teile) return null; c = tierKarte(sp,st,190); if (c) c.oben = 1;
  if (!c){ const u = antPic(sp,st); if (!u) return null; c = new Image(); c.oben = 1; c.onload = () => { LEB.neu = true; }; c.src = u; }
  const n = Object.keys(LEB.S); if (n.length > 120) delete LEB.S[n[0]]; LEB.S[k] = c; return c.width ? c : null; }
function lebSuch(t){   // was ist gerade zu sehen? Nur nach Änderungen und beim Blättern
  LEB.neu = false; LEB.vT = t; const zu = $('menu').hidden, C = LEB.C || (LEB.C = $('app').getElementsByClassName('tl')), B = LEB.B || (LEB.B = $('menu').getElementsByClassName('tl')), L = LEB.L; L.length = 0; LEB.offen = false; LEB.nq = 0; LEB.kj = {};
  if (!(zu && C.length === B.length)){ const W = innerWidth, H = innerHeight, dp = Math.min(3,window.devicePixelRatio || 1);
    for (const e of C){ if (!e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) continue;
      const a = e.offsetWidth, b = e.offsetHeight, f = Math.max(1,Math.max(r.width,r.height)/Math.max(a,b,1)), q = !!e.dataset.ql, k = lebKey(e); e.lw = Math.round(Math.max(24,Math.min(q ? 760 : 420,(q ? Math.min(a,b*1.442) : Math.min(a,b))*f*dp))); e.lt = t; if (k !== e.lk){ e.ln = k; LEB.offen = true; } if (q) LEB.nq++; L.push(e); } }
  if (t-LEB.aT > 2000){ LEB.aT = t; for (const e of LEB.A) if (!e.isConnected || !e.offsetParent && t-(e.lt || 0) > 4000){ LEB.A.delete(e); e.width = e.height = 1; e.lk = ''; e.lp = 0; } } }   // Speicher der verlassenen Seiten sofort freigeben
function lebTick(t){
  const dt = t-LEB.ft; LEB.ft = t; if (!LEB.arm && dt > 0 && dt < 250 && !TW.jobs.length && !document.hidden){ LEB.fi += (dt-LEB.fi)*.012; if (LEB.fi > 27) LEB.arm = true; }   // dauerhaft unter 37 Bildern je Sekunde: ab jetzt sparsam
  if (LEB.neu || t-LEB.vT > 240) lebSuch(t); lebVor(); const L = LEB.L, lob = lobDa(); if (!L.length && !lob || !LEB.offen && t-LEB.t < LEB.takt) return;
  LEB.t = t; const t0 = performance.now(), tt = t/1000, still = sanft(), N = L.length; let offen = false, mb = 0; const da = {}; LEB.i = LEB.i < N ? LEB.i : 0;
  for (let j=0;j<N;j++){ const e = L[(LEB.i+j)%N], neu = e.lk !== e.ln && !!e.ln; if (j && performance.now()-t0 > 13){ LEB.i = (LEB.i+j)%N; offen = offen || L.some(o => o.ln && o.lk !== o.ln); break; }
    const d = e.dataset, q = d.ql, w = e.lw, h = q ? Math.round(w*430/620) : w; if (!e.lp || Math.abs(e.lp-w) > w*.12){ e.width = w; e.height = h; e.lp = w; e.li = null; } if (neu){ e.li = null; e.l0 = tt; if (e.lz === undefined) e.lz = Math.random(); }
    const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; let ok, lebt = !still && !d.tz;
    if (d.tl){ const gr = e.lp > 330 ? 4 : 1, k = d.tl+'.'+d.ts+gr; if (lebt && !da[k]){ mb += gr*(TW.F < 200 ? 1.1 : 2.1); da[k] = 1; } if (mb > TW.max*.92) lebt = false; ok = lebTier(e,x,e.lp,tt,lebt,gr > 1 ? 2 : 1); }
    else if (q) ok = lebKoen(e,x,e.width,e.height,tt,lebt); else ok = lebBoss(e,x,e.lp,tt,lebt);
    if (!ok){ offen = true; continue; } if (neu){ e.lk = e.ln; LEB.A.add(e); } }
  LEB.offen = offen; if (lob) lobLeben(t,still);
  LEB.ms = LEB.ms*.94+(performance.now()-t0)*.06; LEB.takt = LEB.ms > 12 ? 125 : LEB.ms > 7 ? 83 : LEB.ms > 4.5 || LEB.arm ? 60 : 42; }   // schwache Geräte bekommen weniger Bilder je Sekunde
const lebLeer = (x,e) => { x.setTransform(1,0,0,1,0,0); x.globalAlpha = 1; x.clearRect(0,0,e.width,e.height); };
function lebWeich(x,ph,n,mal){   // zwischen zwei gemerkten Bildern überblenden: aus 16 oder 20 Bildern wird eine fließende Bewegung
  const u = ((ph%1)+1)%1*n, i = u|0, f = u-i; x.globalAlpha = 1-f; mal(i); if (f > .02){ x.globalCompositeOperation = 'lighter'; x.globalAlpha = f; mal((i+1)%n); x.globalCompositeOperation = 'source-over'; } x.globalAlpha = 1; }
function lebTier(e,x,px,tt,lebt,gr){   // Kopf nach oben, wie auf den Karten. Beim Antippen schnappt es einmal zu
  const sp = e.dataset.tl, st = +e.dataset.ts; let akt = e.dataset.ta || 'ruhe', s = null, ph = 0;
  if (lebt && twAn(sp)){
    if (e.lbw){ const b = twSatz(sp,st,'biss',gr); if (b.aus) e.lbw = 0; else if (b.fertig === b.n){ e.lbw = 0; e.lb = tt; } } const u = (tt-(e.lb || -9))/.62;
    if (u >= 0 && u < 1){ akt = 'biss'; ph = u; } else ph = akt === 'ruhe' ? tt/(2.6+e.lz)+e.lz : tt*2.6; s = twSatz(sp,st,akt,gr); if (s.aus || s.fertig < s.n) s = null; }
  if (s){ const [PW,PX,PY] = tierPass(sp,st,px), mal = i => twZeig(sp,st,akt,(i+.5)/s.n,PX,PY,-Math.PI/2,PW,x,gr); lebLeer(x,e); e.li = akt; if (akt === 'biss') mal(Math.min(s.n-1,ph*s.n|0)); else lebWeich(x,ph,s.n,mal); return true; }
  if (e.li === 'still') return true; const b = lebStand(sp,st); if (!b) return false; e.li = 'still'; lebLeer(x,e); x.translate(px/2,px/2); if (b.oben) x.drawImage(b,-px/2,-px/2,px,px); else { x.rotate(-Math.PI/2); x.drawImage(b,-px*.535,-px*.535,px*1.07,px*1.07); } return true; }
function lebKoen(e,x,w,h,tt,lebt){   // große Bilder ohne feste Schleife, kleine aus 16 gemerkten Bildern. Bis die fertig sind, steht sie still
  const d = e.dataset, st = +d.ts, eb = d.qe || ''; if (lebt && LEB.nq < 4 && !LEB.arm && LEB.kms < 8){ const t0 = performance.now(); lebLeer(x,e); koenBild.frei(x,w,d.ql,st,eb,tt-e.l0); LEB.kms = LEB.kms*.95+(performance.now()-t0)*.05; e.li = 'frei'; return true; }
  const platz = Math.sqrt(koenBild.max*.85/(Math.max(1,LEB.nq)*11.1)), b = Math.max(120,Math.floor(Math.min(480,Math.max(TW.F < 200 ? 160 : 240,w),platz)/40)*40), id = d.ql+st+'_'+b+eb;   // so scharf wie nötig, aber alle sichtbaren passen in den Speicher
  if (lebt && !LEB.kf[id]){ if (!LEB.kj[id]) LEB.kj[id] = {a:[d.ql,st,b,eb],i:0}; lebt = false; }
  if (!lebt){ if (e.li === 'still') return true; e.li = 'still'; lebLeer(x,e); x.drawImage(koenBild(d.ql,st,b,eb),0,0,w,h); return true; }
  e.li = 'ph'; lebLeer(x,e); lebWeich(x,tt/4.4+e.lz,16,i => x.drawImage(koenBild(d.ql,st,b,eb,i),0,0,w,h)); return true; }
function lebVor(){ const t0 = performance.now(); for (const id in LEB.kj){ const j = LEB.kj[id]; while (j.i < 16){ if (performance.now()-t0 > 5) return; koenBild(...j.a,j.i++); } LEB.kf[id] = 1; delete LEB.kj[id]; } }   // malt die Bilder der Königinnen vor, eine nach der anderen
function lebBoss(e,x,px,tt,lebt){   // Endgegner auf der Karte: atmet, läuft los, wenn sein Level gewählt ist
  const n = e.dataset.tb, im = IMG[n]; if (!im) return false; const z = Math.max(1,im.width/im.height|0), an = lebt && e.closest('[aria-pressed="true"]'), f = an ? (tt*7|0)%z : 0, a = lebt ? Math.sin(tt*2.4) : 0, w = px*(+e.dataset.tg || 1), id = f+'.'+Math.round(a*8); if (e.li === id) return true; e.li = id;
  lebLeer(x,e); x.translate(px/2,px/2); x.rotate(-Math.PI/2); x.scale(1+.012*a,1+.03*a); x.drawImage(streifBild(n,f),-w/2,-w/2,w,w); return true; }

// ---------- Die Lobby lebt: Töchter der Königin tragen Futter, Fackeln flackern, Licht rieselt, Kristalle blitzen ----------
const LOBA = {L:[], t:0, k:'', F:null, sq:'', M:null}, LGR = .82, LSCHRITT = 18.4*LGR;   // Größe und Weg je Schrittfolge
const LOB_O = [[128,277],[250,274],[380,273],[425,277],[458,290]], LOB_U = [[132,463],[300,463],[390,458],[450,450],[520,446],[600,445]];   // Laufwege vor dem Boden, rechts gespiegelt
const lobY = (P,x) => { if (x > 600) x = 1200-x; for (let i=1;i<P.length;i++) if (x <= P[i][0]){ const [a,b] = P[i-1], [c,d] = P[i], t = Math.max(0,(x-a)/(c-a)); return b+(d-b)*t*t*(3-2*t); } return P[P.length-1][1]; };
function lobVolk(){   // wer läuft wo? Nur durch Räume, die schon offen sind
  const offen = Object.keys(LRAUM).filter(r => cards.auf.includes(r) && !LAUF[r]), k = offen.join(); if (LOBA.k === k && LOBA.L.length) return; LOBA.k = k; const du = offen.includes('du'), au = offen.includes('au'), L = [];
  if (offen.includes('ka')) L.push({o:1,a:150,b:448,x:210,d:1,v:23}); if (offen.includes('sc')) L.push({o:1,a:752,b:1050,x:930,d:-1,v:21});
  L.push({a:du ? 150 : 498,b:568,x:du ? 330 : 520,d:1,v:25,q:1}); if (au) L.push({a:632,b:1060,x:930,d:-1,v:24,q:-1,z:5}); if (du && au) L.push({a:170,b:1030,x:690,d:-1,v:20,z:-5});
  L.forEach((a,i) => { a.p = a.p0 = i*.37; a.w = 0; a.f = ['crumb','leaf','berry','sugar','fruit'][i%5]; a.c = i%2 ? a.f : ''; }); LOBA.L = L; }
function lobFarben(q){   // die Töchter tragen die Farben ihrer Königin: Kopf und Hinterleib aus ihrem Bild gemessen
  if (LOBA.sq === q) return LOBA.F; const b = koenBild(q,5,120,''), x = b.getContext('2d'), D = x.getImageData(0,0,120,83).data, P = (u,v,w,h) => { const s = [0,0,0]; let n = 0; for (let k=0;k<120*83;k++){ const a = k%120/120-u, c = (k/120|0)/83-v; if (a < 0 || c < 0 || a > w || c > h) continue; const i = k*4, d = D, l = d[i]*.3+d[i+1]*.59+d[i+2]*.11; if (d[i+3] > 200 && l > 46 && l < 238){ s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } } if (n < 6) return '#8a4a30'; const m = (s[0]+s[1]+s[2])/3/n, hz = Math.min(1.9,Math.max(1,92/m)); return '#'+s.map(v => Math.round(Math.max(12,Math.min(245,(m+(v/n-m)*1.75)*hz))).toString(16).padStart(2,'0')).join(''); };
  LOBA.sq = q; return LOBA.F = [P(.63,.42,.14,.18),P(.12,.5,.2,.22)]; }
const LBEIN = [[-3,-14,0],[2,1,.5],[8,19,0]];   // Hüfte, Fuß, Takt. Die Beine der anderen Seite treten im Gegentakt auf
function lobAmeise(x,p,C,tt,o){   // Seitenansicht im Strich der Königin. p zählt die Schritte, der Fuß am Boden bleibt dabei stehen
  const [f,g] = C, OL = '#1c0c08', a = o.steht ? 0 : 4.6, hub = o.steht ? 0 : Math.sin(p*12.566)*.7, wo = Math.sin(tt*3+o.z)*2;
  x.lineCap = x.lineJoin = 'round'; x.fillStyle = 'rgba(30,8,4,.34)'; x.beginPath(); x.ellipse(1,17.5,25,2.6,0,0,6.283); x.fill();
  const bein = (h,fu,t,fern) => { const u = ((p+t)%1+1)%1, st = u < .5, d = st ? a-u*4*a : -a+(u-.5)*4*a, l = st ? 0 : Math.sin((u-.5)*6.283)*5*(a ? 1 : 0), X = fu+d+(fern ? 2.5 : 0), Y = 16.5-l-(fern ? 1.5 : 0), k = new Path2D(`M${h} ${-1+hub}Q${h+(X-h)*.62} ${-10-l*.5} ${X} ${Y}`); x.strokeStyle = OL; x.lineWidth = 5.2; x.stroke(k); x.strokeStyle = hexM(f,fern ? '#140408' : '#ffffff',fern ? .4 : .1); x.lineWidth = 2.4; x.stroke(k); };
  const el = (u,v,rx,ry,dr,c) => { const q = x.createRadialGradient(u-rx*.25,v-ry*.55,ry*.12,u,v,rx*1.08); q.addColorStop(0,hexM(c,'#ffffff',.5)); q.addColorStop(.42,c); q.addColorStop(1,hexM(c,'#140408',.5)); x.beginPath(); x.ellipse(u,v,rx,ry,dr,0,6.283); x.fillStyle = q; x.fill(); x.strokeStyle = OL; x.lineWidth = 2.6; x.stroke(); };
  for (const [h,fu,t] of LBEIN) bein(h,fu,t+.5,1); x.save(); x.translate(0,hub);
  el(-19,-4+Math.sin(p*6.283)*.5,15,10,-.12,g); x.strokeStyle = 'rgba(28,12,8,.5)'; x.lineWidth = 1.6; for (const u of [-25,-18,-11]){ x.beginPath(); x.ellipse(u,-4,3,8.6-Math.abs(u+17)*.2,-.12,-1.5,1.5); x.stroke(); } el(-3.5,-1.5,3.4,3.2,0,f); el(4,-3.5,8.5,6.4,-.1,f);
  for (const [e,q] of [[-2,1],[3,0]]){ const k = new Path2D(`M${20+q} -14Q${23+q} ${-25+wo*.4} ${33+q-e} ${-23+e+wo*(q ? 1 : -1)}`); x.strokeStyle = OL; x.lineWidth = 3.8; x.stroke(k); x.strokeStyle = f; x.lineWidth = 1.5; x.stroke(k); }
  x.beginPath(); x.moveTo(25,-5); x.quadraticCurveTo(33,-4,32,1.5); x.quadraticCurveTo(27,1,24,-.5); x.closePath(); x.fillStyle = hexM(f,'#140408',.35); x.fill(); x.strokeStyle = OL; x.lineWidth = 2.2; x.stroke();
  el(18.5,-7.5,9.4,8.2,.1,f); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(21.5,-9.5,3,3.5,0,0,6.283); x.fill(); x.fillStyle = '#120608'; x.beginPath(); x.arc(22.4,-9.2,1.9,0,6.283); x.fill();
  if (o.c) kwLeg(x,'klump',o.c === 'leaf' ? GOLD[0] : KLUMP[o.c] || KLUMP.crumb,1,33,-7,8); x.restore();
  for (const [h,fu,t] of LBEIN) bein(h,fu,t,0); }
const lobStern = (x,a,b,r,al) => { x.globalAlpha = al; x.fillStyle = '#fffbe8'; x.beginPath(); for (let i=0;i<8;i++){ const w = i*Math.PI/4, q = i&1 ? r*.2 : r; x[i ? 'lineTo' : 'moveTo'](a+Math.cos(w)*q,b+Math.sin(w)*q); } x.closePath(); x.fill(); x.globalAlpha = 1; };
const LGL = {}, lobGl = (x,a,b,r,c,al) => { let g = LGL[c]; if (!g){ const [cv,z] = mkCv(96,96), q = z.createRadialGradient(48,48,0,48,48,48); q.addColorStop(0,c); q.addColorStop(1,c+'00'); z.fillStyle = q; z.fillRect(0,0,96,96); g = LGL[c] = cv; } x.globalAlpha = Math.max(0,al); x.drawImage(g,a-r,b-r,2*r,2*r); x.globalAlpha = 1; };
// Wetter über der Wiese: im Frost fällt Schnee, im Vulkan steigt Asche, Wüste und Tiefe bleiben trocken, sonst zieht alle zwei Minuten ein Schauer durch
function lobWetter(x,tt,b){ if (b === 'desert' || b === 'cave' || b === 'stern' || b === 'sonne') return; const u = tt%120, st = b === 'frost' || b === 'volcano' ? 1 : Math.max(0,Math.min(1,(u-70)/4,(98-u)/4)); if (!st) return;
  x.save(); x.beginPath(); x.rect(0,-20,1200,150); x.clip(); if (b === 'frost' || b === 'volcano'){ const auf = b === 'volcano' ? -1 : 1; x.fillStyle = auf < 0 ? 'rgba(255,150,70,.8)' : 'rgba(255,255,255,.92)'; x.beginPath(); for (let i=0;i<70;i++){ const a = (hash2(i,1,9)*1240+Math.sin(tt*.7+i)*14+tt*6)%1240-20, y = ((hash2(i,2,9)*160+auf*tt*(9+hash2(i,3,9)*12))%160+160)%160-20, r = 1.1+hash2(i,4,9)*1.7; x.moveTo(a+r,y); x.arc(a,y,r,0,6.283); } x.fill(); }
  else { x.fillStyle = `rgba(52,74,104,${.26*st})`; x.fillRect(0,-20,1200,150); x.strokeStyle = `rgba(214,232,250,${.62*st})`; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath(); for (let i=0;i<90;i++){ const y = (hash2(i,2,9)*170+tt*(330+hash2(i,3,9)*90))%170-24, a = hash2(i,1,9)*1240-y*.22; x.moveTo(a,y); x.lineTo(a-3.2,y+14); } x.stroke(); } x.restore(); }
function lobDraussen(x,tt,q){   // Wolken ziehen, zwei Ameisen laufen durchs Gras, Blütenstaub treibt. Bei Königinnen der Nacht leuchten stattdessen Sterne
  const b = hugArt(q), nacht = b === 'stern' || b === 'cave' || b === 'volcano', W = kw('wolke'); x.save(); x.beginPath(); x.rect(0,-20,1200,128); x.clip();
  if (!nacht) for (const [a,y,w,v,al] of [[120,44,170,5,.96],[470,24,120,3.4,.85],[760,50,146,4.4,.92],[1080,28,104,3,.8]]){ const u = ((a+tt*v+200)%1600)-200; x.globalAlpha = al; x.drawImage(W,u-w/2,y-w*.25,w,w*.5); }
  else for (let i=0;i<34;i++) lobStern(x,hash2(i,1,3)*1200,4+hash2(i,2,3)*76,1.5+hash2(i,3,3)*3,.35+.5*Math.sin(tt*(1+hash2(i,4,3))+i)**2); x.restore(); x.globalAlpha = 1;
  const C = lobFarben(q); for (const [a0,a1,v,z] of [[60,470,15,0],[1150,735,13,5]]){ const l = Math.abs(a1-a0), u = (tt*v+z*30)%(2*l), hin = u < l, a = a0+(hin ? u : 2*l-u)*Math.sign(a1-a0); x.save(); x.translate(a,113); const s = .56; x.scale((hin ? 1 : -1)*Math.sign(a1-a0)*s,s); lobAmeise(x,u/(18.4*s),C,tt,{z,c:hin ? '' : ['berry','crumb'][z/5|0],steht:false}); x.restore(); }
  lobGras(x,b); lobWetter(x,tt,b); }
const LGR0 = {}; function lobGras(x,b){ if (!LGR0[b]){ const [c,y] = mkCv(1600,66), W = WELT[b] || WELT.meadow; y.scale(4/3,4/3); if (W.b[3] > .15){ const R = mulberry32(4); for (let i=0;i<230*Math.min(1,W.b[3]+.2);i++){ const a = R()*1200; if (a > 500 && a < 700) continue; buschMal(y,W,R()*6|0,a,24+R()*14,1.5+R()*.8); } } LGR0[b] = c; } x.drawImage(LGR0[b],0,102,1200,49.5); }
function lobLeben(t,still){
  const cv = $('lobT'); if (!cv) return;
  const q = cards.queen, off = r => cards.auf.includes(r) && !LAUF[r]; if (still){ const k = q+cards.auf.join(); if (LOBA.st === k) return; LOBA.st = k; }
  const x = cv.getContext('2d'), dt = Math.min(.12,Math.max(0,(t-LOBA.t)/1000)), tt = still ? 3 : t/1000; LOBA.t = t; x.setTransform(4/3,0,0,4/3,0,0); x.clearRect(0,0,1200,600); x.imageSmoothingQuality = 'high'; lobVolk(); lobDraussen(x,tt,q);
  x.globalCompositeOperation = 'lighter';
  if (!LOBA.M) LOBA.M = Array.from({length:18},(_,i) => { const r = mulberry32(i+3); return {a:510+r()*180,b:r(),v:.02+r()*.025,r:1.1+r()*1.9,s:r()*6.28}; });
  for (const m of LOBA.M){ const u = (m.b+tt*m.v)%1, y = 392-u*265, w = Math.min(1,u*5,(1-u)*4), a = m.a+Math.sin(tt*.5+m.s)*13; lobGl(x,a,y,m.r*6,'#ffe08a',.5*w); x.globalAlpha = .85*w; x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(a,y,m.r*.8,0,6.283); x.fill(); } x.globalAlpha = 1;
  if (off('sc')) [[866,206],[895,206],[923,231],[980,206],[1008,231],[1037,206],[1066,206],[952,255]].forEach(([a,b],i) => { const u = (tt/(3.1+i*.37)+i*.61)%1/.2; if (u < 1) lobStern(x,a,b,8.5*Math.sin(u*Math.PI),Math.sin(u*Math.PI)); });
  x.globalCompositeOperation = 'source-over'; const C = lobFarben(q);
  for (const a of LOBA.L.slice().sort((p,q) => (p.z || 0)-(q.z || 0))){
    if (!still){ if (a.w > 0) a.w -= dt; else { a.x += a.d*a.v*dt; a.p += a.v*dt/LSCHRITT; if (a.x <= a.a && a.d < 0 || a.x >= a.b && a.d > 0){ const heim = a.q ? a.d === a.q : a.o ? (a.x > 600 ? a.d < 0 : a.d > 0) : 0; a.x = a.d < 0 ? a.a : a.b; a.w = heim ? 1.5 : .7; a.dreh = 1; a.c = heim ? '' : a.f; } } if (a.dreh && a.w <= .35){ a.dreh = 0; a.d = -a.d; } }   // am Ziel legt sie ab, am anderen Ende nimmt sie neues Futter auf
    const P = a.o ? LOB_O : LOB_U, y = lobY(P,a.x)+(a.z || 0), n = Math.atan2(lobY(P,a.x+9)-lobY(P,a.x-9),18); x.save(); x.translate(a.x,y-17*LGR); x.rotate(n); x.scale(a.d < 0 ? -LGR : LGR,LGR); lobAmeise(x,a.p,C,tt,{z:a.p0,c:a.c,steht:a.w > 0}); x.restore(); } }

// ---------- Seiten, Fenster und Knöpfe antworten mit Bewegung ----------
const BEW = typeof Element.prototype.animate === 'function', bewegt = () => BEW && !sanft();
const kommt = (e,d,y,s = '.94') => e.animate([{opacity:0,translate:`0 ${y}px`,scale:s},{opacity:1,translate:'0 0',scale:'1'}],{duration:320,delay:d,easing:'cubic-bezier(.2,1.35,.4,1)',fill:'backwards'});
const SEITE = '.ph,.kc,.ed,.mo,.node,.opt,.tiles button,.side,.lbl,.drow,.qk,.ach,.erds,.lr:not(.neu),.gold2,.zel,.sp,#lobQ,.lobt,#larven p,.lq';
function seiteAuf(p){   // neue Seite: der Kopf kommt von oben, alles andere nacheinander von unten
  if (bewegt()) requestAnimationFrame(() => { const s = document.querySelector(`#menu .pg[data-p="${p}"]`); if (!s || s.hidden || !s.offsetWidth) return; let i = 0;
    for (const e of s.querySelectorAll(SEITE)){ if (i > 26) break; if (!e.offsetParent || e.parentElement.closest(SEITE)) continue; const r = e.getBoundingClientRect(); if (r.top > innerHeight || r.left > innerWidth || !r.width) continue; if (e.classList.contains('ph') || e.id === 'lobQ' || e.classList.contains('lobt')) kommt(e,0,-22,'1'); else kommt(e,Math.min(420,30+i++*22),e.classList.contains('gold2') ? 40 : 20); }
    for (const e of s.querySelectorAll('.xp i,.bal i,.zbalken i')) if (e.offsetParent){ e.style.transformOrigin = '0 50%'; e.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:700,delay:260,easing:'cubic-bezier(.3,.9,.4,1)',fill:'backwards'}); } }); }
function fensterAuf(o){ if (!bewegt()) return; const c = o.querySelector('.card'); o.animate([{opacity:0},{opacity:1}],{duration:160}); if (c) c.animate([{translate:'0 26px',scale:'.9'},{translate:'0 0',scale:'1'}],{duration:340,easing:'cubic-bezier(.2,1.5,.4,1)'}); }
function zahlPop(e,n){ if (e.zn !== undefined && e.zn !== n && bewegt()) e.animate([{scale:'1'},{scale:n > e.zn ? '1.28' : '.86',offset:.35},{scale:'1'}],{duration:420,easing:'ease-out'}); e.zn = n; }
$('app').addEventListener('click', e => {   // jeder Knopf federt, auch wenn die Seite dabei neu gezeichnet wird
  const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled || !b.closest('.overlay') || !bewegt()) return; const f = b.closest('.pg') || b.closest('.overlay'), D = [...b.attributes].filter(a => a.name.startsWith('data-') && a.name !== 'data-id').map(a => `[${a.name}="${a.value.replace(/["\\]/g,'\\$&')}"]`).join('');
  requestAnimationFrame(() => { let n = b; if (!b.isConnected) try { n = b.id ? $(b.id) : D ? f.querySelector('button'+D) : null; } catch(x){ n = null; } if (n && n.offsetParent) n.animate([{scale:'.93'},{scale:'1.035',offset:.55},{scale:'1'}],{duration:240,easing:'ease-out'}); }); },true);
function kartenZug(S,sp,tun){   // Karte wechselt zwischen Deck und Vorrat: das Tier läuft hinüber, die anderen rücken nach
  if (!bewegt() || !S) return tun(); const alt = {}, bild = (k,e) => e.querySelector('canvas.tl') || e; S.querySelectorAll('[data-id]').forEach(e => { if (e.offsetParent) alt[e.dataset.id] = [lage(e),lage(bild(e.dataset.id,e))]; }); tun();
  S.querySelectorAll('[data-id]').forEach(e => { const k = e.dataset.id, o = alt[k]; if (!o || !e.offsetParent) return; const n = lage(e), dx = o[0].x-n.x, dy = o[0].y-n.y; if (k !== sp){ if (Math.abs(dx)+Math.abs(dy) > 2) e.animate([{translate:`${dx}px ${dy}px`},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.3,.9,.4,1)'}); return; }
    const c = e.parentElement, C = lage(c), z = lage(bild(k,e)), v = o[1], zx = Math.max(C.x,Math.min(C.x+C.w-z.w,z.x)), zy = Math.max(C.y,Math.min(C.y+C.h-z.h,z.y)), g = Math.max(v.w,z.w)*1.4, X = zx+z.w/2-v.x-v.w/2, Y = zy+z.h/2-v.y-v.h/2, w = Math.atan2(X,-Y), T = document.createElement('div'); T.className = 'tlflug'; T.innerHTML = lebF(`data-tl="${sp}" data-ts="${cardLv(sp) || 1}" data-ta="lauf"`); T.style.cssText = `left:${v.x+v.w/2-g/2}px;top:${v.y+v.h/2-g/2}px;width:${g}px;height:${g}px`; $('app').appendChild(T);
    const dau = Math.min(620,240+Math.hypot(X,Y)*.9); T.animate([{transform:`rotate(${w}rad)`},{transform:`translate(${X}px,${Y}px) rotate(${w}rad)`}],{duration:dau,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish = () => T.remove(); setTimeout(() => T.remove(),dau+300); e.animate([{opacity:.25,scale:'.92'},{opacity:.25,scale:'.92',offset:.75},{opacity:1,scale:'1.07',offset:.9},{opacity:1,scale:'1'}],{duration:dau*1.25}); }); }
if (typeof MutationObserver === 'function') new MutationObserver(M => { LEB.neu = true; for (const m of M){ const e = m.target; if (m.attributeName === 'hidden'){ if (!e.hidden && e.classList.contains('overlay') && e.id !== 'menu' && e.id !== 'wabe') fensterAuf(e); } else if (m.attributeName === 'aria-pressed' && e.getAttribute('aria-pressed') === 'true'){ const c = e.querySelector('canvas.tl[data-tl]'); if (c) c.lbw = 1; } } }).observe($('app'),{subtree:true, childList:true, attributes:true, attributeFilter:['hidden','data-tl','data-ts','data-ql','data-qe','data-tb','data-tz','data-pg','aria-pressed']});
else setInterval(() => { LEB.neu = true; },200);
addEventListener('scroll', () => { LEB.neu = true; },{capture:true,passive:true}); addEventListener('resize', () => { LEB.neu = true; });
