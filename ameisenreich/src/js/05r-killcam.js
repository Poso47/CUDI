// Ton der Killcams: alles im Browser erzeugt, keine Dateien. Aufruf nur über K3.ton (05s3): o = {d Szenendauer, dauer echte Sekunden, echt(t), ton [[Zeit in der Szene, Klang, Lautheit, Dauer]]}
const KC = (() => {
const H = (i,k) => { const v = Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); };
let RAU; const ton = (k,C,ziel,ab,o) => { const D = o.dauer-ab, T0 = C.currentTime+.02;
 if (!RAU || RAU.sampleRate !== C.sampleRate){ RAU = C.createBuffer(1,C.sampleRate*3,C.sampleRate); const d = RAU.getChannelData(0); let q = 1; for (let i=0;i<d.length;i++){ q = (q*16807)%2147483647; d[i] = q/1073741823.5-1; } }
 const aus = C.createDynamicsCompressor(), vol = C.createGain(); aus.threshold.value = -14; aus.ratio.value = 7; aus.attack.value = .002; aus.release.value = .16; vol.gain.value = .6; aus.connect(vol).connect(ziel); const quellen = [];
 const huelle = (t,P) => { const g = C.createGain(); g.gain.setValueAtTime(.0001,t); for (const [d,v] of P) g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+d); g.connect(aus); return g; };
 const rau = (t,typ,f0,f1,q,P,rate = 1) => { const n = C.createBufferSource(), f = C.createBiquadFilter(), d = P[P.length-1][0]; n.buffer = RAU; n.loop = true; n.playbackRate.value = rate; f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+d); n.connect(f).connect(huelle(t,P)); n.start(t,(t*1.37)%2.5); n.stop(t+d+.02); quellen.push(n); };
 const osz = (t,typ,f0,f1,P,lp) => { const o = C.createOscillator(), d = P[P.length-1][0]; o.type = typ; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d); const g = huelle(t,P); if (lp){ const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f).connect(g); } else o.connect(g); o.start(t); o.stop(t+d+.02); quellen.push(o); };
 const A = {
  schlag:(t,l) => { osz(t,'sine',150,32,[[.004,.95*l],[.5,.001]]); rau(t,'lowpass',1700,130,.6,[[.003,.6*l],[.26,.001]]); },
  tritt:(t,l) => { osz(t,'sine',86,27,[[.008,1*l],[.8,.001]]); rau(t,'lowpass',420,70,.6,[[.006,.7*l],[.4,.001]]); },
  dumpf:(t,l) => { for (const [d,v] of [[0,1],[.17,.7]]) osz(t+d,'sine',72,36,[[.01,.8*l*v],[.2,.001]]); },
  knack:(t,l) => { for (let i=0;i<8;i++){ const a = t+.011*i+.035*H(i,t*7|0)*(i > 1), v = l*(i ? .7*H(i,3) : 1); rau(a,'bandpass',1500+2600*H(i,5),700,2.4,[[.001,1.5*v],[.03+.03*H(i,6),.001]]); } osz(t,'triangle',330,85,[[.002,.55*l],[.09,.001]]); },
  schnapp:(t,l) => { A.knack(t,.9*l); rau(t-.05,'bandpass',700,3400,1.3,[[.045,.35*l],[.07,.001]]); osz(t,'sine',190,48,[[.003,.8*l],[.24,.001]]); },
  faser:(t,l) => { rau(t,'bandpass',2300,900,1.8,[[.002,1.1*l],[.07,.001]]); osz(t,'triangle',520,130,[[.002,.4*l],[.11,.001]]); rau(t+.02,'bandpass',900,380,3,[[.01,.8*l],[.14,.001]]); },
  reiss:(t,l,d = .3) => { const n = Math.ceil(d*46); for (let i=0;i<n;i++) rau(t+d*i/n,'bandpass',(700+2300*i/n)*(.75+.5*H(i,8)),500+900*i/n,1.6,[[.002,l*(.35+.75*H(i,9))],[.032,.001]]); rau(t,'lowpass',500,1500,.8,[[d*.9,.45*l],[d+.05,.001]]); },
  spritz:(t,l,d = .5) => { const n = Math.ceil(d*26); for (let i=0;i<n;i++){ const u = i/n; rau(t+d*u*(.8+.4*H(i,11)),'bandpass',500+1500*H(i,12),240+300*H(i,13),4.5,[[.006,l*1.25*(1-u*.8)*(.4+.6*H(i,14))],[.05+.07*H(i,15),.001]],.7); } },
  tropf:(t,l) => { osz(t,'sine',420,980,[[.004,.22*l],[.07,.001]]); rau(t,'bandpass',1300,600,4,[[.003,.4*l],[.05,.001]]); },
  wusch:(t,l) => rau(t-.12,'bandpass',260,1500,1.1,[[.13,.75*l],[.3,.001]]),
  schleif:(t,l,d = 1) => { const n = Math.ceil(d*17); for (let i=0;i<n;i++) rau(t+d*i/n,'bandpass',420+700*H(i,16),300+400*H(i,17),1.1,[[.02,l*(.3+.5*H(i,18))],[.1,.001]],.8); },
  zug:(t,l,d = .5) => { const n = Math.ceil(d*24); for (let i=0;i<n;i++) osz(t+d*i/n,'sawtooth',84+70*i/n+22*H(i,19),60+60*i/n,[[.004,.3*l*(.4+.6*i/n)],[.034,.001]],900); },
  saug:(t,l,d = .5) => rau(t,'bandpass',380,1250,7,[[d*.75,1.5*l],[d,.001]],.8),
  schluck:(t,l) => { osz(t,'sine',240,88,[[.03,.7*l],[.17,.001]]); osz(t+.15,'sine',120,210,[[.02,.45*l],[.1,.001]]); rau(t+.02,'bandpass',620,260,6,[[.02,1.1*l],[.14,.001]]); },
  atem:(t,l,d = .8) => { rau(t,'bandpass',240,420,2.4,[[d*.55,1*l],[d,.001]],.6); osz(t,'sawtooth',46,38,[[d*.5,.3*l],[d,.001]],240); },
  schrei:(t,l,d = .7) => { for (let i=0;i<Math.ceil(d*22);i++){ const u = i/(d*22), f = 1150+900*Math.sin(u*Math.PI)+260*H(i,31); osz(t+d*u,'sawtooth',f,f*.82,[[.008,.2*l*(1-u*.6)],[.055,.001]],3200); rau(t+d*u,'bandpass',f*1.6,f,3,[[.006,.5*l*(1-u*.6)],[.05,.001]]); } },
  grollen:(t,l,d = .8) => rau(t,'lowpass',90,230,1.2,[[d*.85,2.2*l],[d,.001]],.7),
  kruemel:(t,l) => { for (let i=0;i<22;i++) rau(t+.75*Math.pow(H(i,20),1.6),'bandpass',800+2600*H(i,21),500,2,[[.001,l*.6*H(i,22)],[.02+.03*H(i,23),.001]]); },
  lauf:(t,l,d = .6) => { const n = Math.ceil(d*15); for (let i=0;i<n;i++) rau(t+d*i/n,'bandpass',1000+700*H(i,24),500,1.5,[[.002,.35*l*(.5+i/n)],[.03,.001]]); }};
 // tiefer Grund unter allem: zwei leicht verstimmte Töne, dazu Herzschlag bis zum Ende
 { const st = T0, L = Math.max(.5,D); for (const [f,v] of [[41,.17],[43.6,.12],[61.6,.07]]) osz(st,'sawtooth',f,f*.94,[[.6,v],[L*.85,v*1.2],[L-.05,.001]],170); }
 for (const [a,art,l,d] of o.ton){ const t = o.echt(a)-ab; if (t > .13) A[art](T0+t,l,d); else if (t > -.05) A[art](T0+Math.max(.13,t),l,d); }
 osz(T0+Math.max(.1,o.echt(o.d-1.35)-ab),'sine',98,30,[[.01,.6],[1.2,.001]]);
 return () => { const n = C.currentTime; vol.gain.setTargetAtTime(0,n,.03); for (const q of quellen) try { q.stop(n+.2); } catch(e){} }; };
return {ton};
})();
