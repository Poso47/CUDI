// ---------- Ton: freie Naturgeräusche (CC0) + erzeugter Regen; startet erst nach der ersten Berührung (iOS) ----------
const AUD = {ctx:null, buf:{}, amb:null, rain:null, master:null, on:settings.sound !== 'off'};
function audInit(){
  if (AUD.ctx || typeof AudioContext === 'undefined' && typeof webkitAudioContext === 'undefined') return;
  try {
    const A = window.AudioContext || window.webkitAudioContext; AUD.ctx = new A();
    AUD.master = AUD.ctx.createGain(); AUD.master.gain.value = AUD.on ? 1 : 0; AUD.master.connect(AUD.ctx.destination);
    for (const k in ASSETS) if (k.startsWith('sfx_')){
      const b64 = ASSETS[k].split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length);
      for (let i=0;i<bin.length;i++) u8[i] = bin.charCodeAt(i);
      AUD.ctx.decodeAudioData(u8.buffer, d => { AUD.buf[k.slice(4)] = d; if (k === 'sfx_amb_birds') audLoops(); }, () => {});
    }
  } catch(e){ dbgError(e,'audio'); }
}
function audLoops(){
  const C = AUD.ctx;
  const amb = C.createBufferSource(); amb.buffer = AUD.buf.amb_birds; amb.loop = true;
  const ag = C.createGain(); ag.gain.value = 0; amb.connect(ag).connect(AUD.master); amb.start(); AUD.amb = ag;
  // Regen: gefiltertes Rauschen
  const n = C.createBuffer(1, C.sampleRate*2, C.sampleRate), d = n.getChannelData(0);
  for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  const rs = C.createBufferSource(); rs.buffer = n; rs.loop = true;
  const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
  const rg = C.createGain(); rg.gain.value = 0; rs.connect(lp).connect(rg).connect(AUD.master); rs.start(); AUD.rain = rg;
}
function sfx(name, vol){
  if (!AUD.ctx || !AUD.on || !AUD.buf[name]) return;
  const s = AUD.ctx.createBufferSource(); s.buffer = AUD.buf[name];
  const g = AUD.ctx.createGain(); g.gain.value = vol ?? .6; s.connect(g).connect(AUD.master); s.start();
}
function audUpdate(){
  if (!AUD.amb || !G) return;
  const S = season(), night = nightAmount(), t = AUD.ctx.currentTime;
  const birds = G.demo ? .18 : (S.winter ? .04 : .28)*(1-night*.85)*(G.rain.on ? .3 : 1)*(view === 'under' ? .35 : 1);
  AUD.amb.gain.setTargetAtTime(birds, t, .8);
  AUD.rain.gain.setTargetAtTime(G.rain.on ? .09*(view === 'under' ? .4 : 1) : 0, t, .8);
}
function audToggle(){
  AUD.on = !AUD.on; settings.sound = AUD.on ? 'on' : 'off'; saveSettings();
  if (AUD.master) AUD.master.gain.setTargetAtTime(AUD.on ? 1 : 0, AUD.ctx.currentTime, .05);
  const b = document.getElementById('btnSound'); if (b){ b.setAttribute('aria-pressed', AUD.on); b.textContent = AUD.on ? 'Ton' : 'Stumm'; }
}
['pointerdown','keydown'].forEach(t => window.addEventListener(t, () => { audInit(); if (AUD.ctx && AUD.ctx.state === 'suspended') AUD.ctx.resume(); }, {passive:true}));
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) sfx('click', .35); });
setInterval(() => { try { audUpdate(); } catch(e){} }, 500);
setTimeout(() => { const b = document.getElementById('btnSound'); if (!b) return; b.onclick = audToggle; b.textContent = AUD.on ? 'Ton' : 'Stumm'; b.setAttribute('aria-pressed', AUD.on); }, 0);
window.addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') audToggle(); });
