// ---------- Duell gegen Freunde ----------
// Jeder rechnet nur sein eigenes Nest auf derselben Karte. Übertragen wird jede Sekunde der ganze eigene Stand (absolut, verlorene Pakete schaden nicht).
// Losgeschickte Kriegerinnen verlassen das eigene Volk und laufen beim Gegner als Eindringlinge durch seine Gänge.
// Leitung: 1) Raum des Artefakts (claude.use('room'), kurzer Code), 2) WebRTC mit Einladungstext (Web und App, ohne eigenen Server).
const TUNE_D = {gap:.3, dmg:1.3, hp:1.2};   // gleich starker Angriff: abgewehrt, kostet aber rund ein Drittel der Verteidigung
const DUEL_V = 1, DUEL_MARSCH = 20, DUEL_ENG = 900;
const DUEL_L = {n:'Duell', ants:{lasius:8}, aphids:1, biome:'meadow', goals:[{k:'duel',v:1}], waves:[{t:230,k:'earwig',n:5,T:0},{t:420,k:'locust',n:9,T:0}], story:''};
for (const sp in NATUR) INV_X['a_'+sp] = {n:SPECIES[sp].n, pl:SPECIES[sp].n, sp, spd:NATUR[sp].spd, dmg:Math.max(1,NATUR[sp].dmg), arm:0, beh:'ant', food:4, chit:.5};
const DU = {net:null, phase:'start', me:null, peer:null, seen:0, t0:0, play:false, room:undefined, code:'', err:'', inc:[], att:{}, last:0, spy:null, pick:{}, lost:false};
const duelOn = () => !!(G && G.opts && G.opts.mode === 'duel' && !G.over);
const duelDeck = () => cards.deck.slice(0,4);
const duelName = () => (settings.duelName || '').trim().slice(0,14) || 'Königin';
const freshMe = host => ({v:DUEL_V, name:duelName(), host:host?1:0, seed:host ? (Math.random()*1e9)|0 : 0, r:1, ready:0, deck:duelDeck(), hp:100, pop:0, t:0, out:[], res:[], over:null});

// ---------- Leitung ----------
const num = (v,a,b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : a));
function cleanPeer(s){   // Fremde Daten: nur erwartete Felder und Grenzen durchlassen
  if (!s || typeof s !== 'object') return null; const arr = x => Array.isArray(x) ? x.slice(-6) : [];
  return {v:num(s.v,0,99), name:String(s.name || 'Freund').replace(/[^\p{L}\p{N} _.\-]/gu,'').slice(0,14) || 'Freund', host:s.host ? 1 : 0, seed:num(s.seed,0,1e9)|0, r:num(s.r,1,999)|0, ready:s.ready ? 1 : 0,
    deck:arr(s.deck).filter(k => NATUR[k]).slice(0,4), hp:num(s.hp,0,100), pop:num(s.pop,0,999)|0, t:num(s.t,0,1e5),
    out:arr(s.out).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, l:arr(o && o.l).map(e => Array.isArray(e) ? [String(e[0]), num(e[1],0,80)|0, num(e[2],.1,1)] : ['',0,1]).filter(e => NATUR[e[0]] && e[1] > 0 && duelCan(e[0]))})),
    res:arr(s.res).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, k:num(o && o.k,0,999)|0, d:num(o && o.d,0,100)|0, n:String(o && o.n || '').slice(0,200), q:arr(o && o.q).map(v => num(v,0,40)|0)})),
    over:s.over && typeof s.over === 'object' ? {r:num(s.over.r,0,999)|0} : null};
}
function duelGot(raw){ const s = cleanPeer(raw); if (!s) return; const neu = !DU.peer; DU.peer = s; DU.seen = Date.now(); DU.lost = false; if (neu){ DU.phase = 'lobby'; sfx('thud',.5); } duelSync(); if (neu || !DU.play) renderDuel(); }
function duelPush(){ if (DU.net && DU.me){ DU.me.name = duelName(); if (!DU.play) DU.me.deck = duelDeck(); try { DU.net.send(DU.me); } catch(e){} } }
function duelClose(msg){ if (DU.net) try { DU.net.close(); } catch(e){} Object.assign(DU, {net:null, me:null, peer:null, phase:'start', code:'', err:msg || '', play:false}); renderDuel(); }
if (window.claude && claude.use) claude.use('room').then(r => { DU.room = r || null; renderDuel(); }, () => { DU.room = null; renderDuel(); }); else DU.room = null;
async function roomNet(code, host){
  const R = await DU.room.join('duell-'+code); let mate = null;
  R.onPeers(ch => { for (const p of ch.peers){ if (p.sameTab || p.kind === 'agent' || !p.presence.s) continue; const s = p.presence.s; if ((s.host ? 1 : 0) === (host ? 1 : 0) || (mate && mate !== p.peer) || (s.mit && s.mit !== DU.meId)) continue;
      mate = p.peer; if (DU.me) DU.me.mit = mate; duelGot(s); }
    const self = ch.peers.find(p => p.sameTab); if (self) DU.meId = self.peer; }, () => duelClose('Die Verbindung wurde beendet.'));
  return {send:s => { R.presence({s}).catch(() => {}); }, close:() => R.leave()};
}
const RTC = () => typeof RTCPeerConnection !== 'undefined';
const packSdp = d => { const g = r => (d.sdp.match(r) || [])[1] || ''; const c = [...d.sdp.matchAll(/a=candidate:(\S+ \d+ udp [^\r\n]+)/gi)].map(m => m[1].split(' generation')[0]).slice(0,8);
  return 'AR1.'+btoa(JSON.stringify([d.type === 'offer' ? 0 : 1, g(/a=ice-ufrag:(\S+)/), g(/a=ice-pwd:(\S+)/), g(/a=fingerprint:sha-256 (\S+)/), c])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''); };
function readSdp(t, want){
  const m = String(t).match(/AR1\.([\w-]+)/); if (!m) throw 0; const [ty,u,p,f,c] = JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')));
  if (ty !== want || !/^[\w+\/]{4,256}$/.test(u) || !/^[\w+\/]{20,256}$/.test(p) || !/^[0-9A-F:]{95}$/i.test(f) || !Array.isArray(c)) throw 0;
  return {type:ty ? 'answer' : 'offer', sdp:['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0','a=ice-ufrag:'+u,'a=ice-pwd:'+p,'a=fingerprint:sha-256 '+f,'a=setup:'+(ty ? 'active' : 'actpass'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',
    ...c.slice(0,8).filter(x => /^[\w .:+\/-]{10,200}$/.test(x)).map(x => 'a=candidate:'+x),''].join('\r\n')};
}
function rtcNet(){
  const pc = new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}); let ch = null;
  const use = c => { ch = c; c.onopen = () => duelPush(); c.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 8000) try { duelGot(JSON.parse(e.data)); } catch(x){} }; };
  const ready = () => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r()); setTimeout(r,3500); });
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && !DU.play && DU.net && DU.net.pc === pc) duelClose('Keine direkte Verbindung möglich. Versucht es im selben WLAN.'); };
  return {pc, use, ready, send:s => { if (ch && ch.readyState === 'open') ch.send(JSON.stringify(s)); }, close:() => pc.close()};
}
async function duelHost(){
  DU.err = ''; DU.me = freshMe(true);
  try {
    if (DU.room){ DU.code = String(10000+Math.random()*90000|0); DU.phase = 'wait'; renderDuel(); DU.net = await roomNet(DU.code,true); duelPush(); }
    else { const n = rtcNet(); DU.net = n; DU.phase = 'invite'; DU.code = ''; renderDuel(); n.use(n.pc.createDataChannel('d')); await n.pc.setLocalDescription(await n.pc.createOffer()); await n.ready(); DU.code = packSdp(n.pc.localDescription); renderDuel(); }
  } catch(e){ duelClose('Das Duell ließ sich nicht eröffnen.'); }
}
async function duelJoin(txt){
  DU.err = ''; DU.me = freshMe(false);
  try {
    if (DU.room){ const c = String(txt).replace(/\D/g,''); if (c.length !== 5){ DU.err = 'Der Code hat 5 Ziffern.'; return renderDuel(); } DU.code = c; DU.phase = 'search'; renderDuel(); DU.net = await roomNet(c,false); duelPush(); }
    else { const o = readSdp(txt,0), n = rtcNet(); DU.net = n; n.pc.ondatachannel = e => n.use(e.channel); await n.pc.setRemoteDescription(o); await n.pc.setLocalDescription(await n.pc.createAnswer()); DU.phase = 'answer'; DU.code = ''; renderDuel(); await n.ready(); DU.code = packSdp(n.pc.localDescription); renderDuel(); }
  } catch(e){ duelClose(DU.room ? 'Kein Zugang zu diesem Duell.' : 'Diese Einladung ist unvollständig. Kopiere den ganzen Text.'); }
}
async function duelAnswer(txt){ try { await DU.net.pc.setRemoteDescription(readSdp(txt,1)); DU.err = 'Verbinde …'; } catch(e){ DU.err = 'Diese Antwort passt nicht. Kopiere den ganzen Text.'; } renderDuel(); }

// ---------- Ablauf ----------
function duelSync(){
  const m = DU.me, p = DU.peer; if (!m || !p) return;
  if (!DU.play){
    if (p.v === DUEL_V && m.ready && p.ready && m.r === p.r) duelStart(); return;
  }
  if (p.over && p.over.r === m.r) return duelEnd('win');
  if (p.r !== m.r) return;
  for (const o of p.out) if (o.r === m.r && o.id > DU.last && o.l.length){ DU.last = o.id; const n = o.l.reduce((s,e) => s+e[1],0); DU.inc.push({...o, at:G.t+DUEL_MARSCH}); toast(p.name+' greift an: '+n+(n > 1 ? ' Kriegerinnen' : ' Kriegerin')+' in '+DUEL_MARSCH+' Sekunden.','danger'); alarm('now'); }
  for (const o of p.res) if (o.r === m.r && !DU.att['r'+o.id]){ DU.att['r'+o.id] = 1; if (o.n) DU.spy = {n:o.n, q:o.q, t:G.t}; toast(`Angriff vorbei: ${o.k} ${o.k === 1 ? 'Gegnerin' : 'Gegnerinnen'} besiegt, Königin −${o.d} %.`, o.d ? 'good' : 'rain'); }
}
function duelStart(){
  const m = DU.me, seed = ((m.host ? m.seed : DU.peer.seed)+m.r*7919)%1e9; Object.assign(DU, {play:true, inc:[], att:{}, last:0, spy:null, pick:{}, t0:Date.now(), hunger:false}); Object.assign(m, {out:[], res:[], over:null, hp:100, t:0});
  rtool = {k:'dig'}; begin({mode:'duel', level:12, species:'lasius', queen:cards.queen, deck:m.deck.slice(), seed}); G.tut = null; ncam.ts = Math.max(nestFit(), VW < 760 ? 30 : 34); ncam.x = NW/2; ncam.y = VH < 420 ? 3.4 : 6; revHud();
  toast('Das Duell gegen '+DU.peer.name+' beginnt!','good'); alarm('now'); duelPush();
}
const duelCan = sp => NATUR[sp].auf.includes('kampf') || NATUR[sp].auf.includes('wache');
function duelSend(){   // Kriegerinnen losschicken: gesündeste zuerst
  const c = G.colonies[0], m = DU.me, l = [];
  for (const sp of c.rev.deck){ const n = DU.pick[sp] || 0; if (!n || !duelCan(sp)) continue; const a = c.ants.filter(x => x.sp === sp && !x.dead).sort((x,y) => y.hp/y.maxHp-x.hp/x.maxHp).slice(0,n); if (!a.length) continue;
    l.push([sp, a.length, Math.round(a.reduce((s,x) => s+x.hp/x.maxHp,0)/a.length*100)/100]); for (const x of a){ dropBrood(c,x); x.dead = true; } c.ants = c.ants.filter(x => !x.dead); }
  if (!l.length) return; m.nr = (m.nr || 0)+1; m.out = [...m.out, {id:m.nr, r:m.r, l}].slice(-6); DU.pick = {}; duelPush(); closeModal(); const n = l.reduce((s,e) => s+e[1],0); toast(n+(n > 1 ? ' Kriegerinnen sind' : ' Kriegerin ist')+' unterwegs. Ankunft in '+DUEL_MARSCH+' Sekunden.','good'); sfx('thud',.5);
}
const nestBits = c => { const o = new Uint8Array(NW*NH/8+1|0); c.nest.t.forEach((v,i) => { if (v === 0) o[i>>3] |= 1<<(i&7); }); return btoa(String.fromCharCode(...o)); };
function duelStep(c,dt){   // läuft im Simulationsschritt
  const g = G, R = c.rev, m = DU.me; if (!m || !DU.play) return;
  for (const w of DU.inc) if (!w.in && g.t >= w.at){ w.in = true; w.k = w.d = 0; let i = 0; for (const [sp,n,h] of w.l) for (let k=0;k<n;k++){ const hp = NATUR[sp].hp*TUNE_D.hp; R.inv.push({k:'a_'+sp, T:0, hp:hp*h, maxHp:hp, at:w, inn:{i:ENT0(), j:ENT0(), t:1}, cd:0, ph:rnd()*6, loot:0, stun:i++*.35*TUNE_D.gap, ven:0}); } toast(DU.peer.name+'s Kriegerinnen sind im Nest!','danger'); alarm('nest'); }
  if (g.steps%15 === 0) for (const w of DU.inc) if (w.in && !w.done && !R.inv.some(u => u.at === w)){ w.done = true; m.res = [...m.res, {id:w.id, r:m.r, k:w.k, d:Math.round(w.d/c.maxHp*100), n:nestBits(c), q:[c.chambers[0].gx,c.chambers[0].gy]}].slice(-6); toast('Angriff abgewehrt!','good'); duelPush(); }
  if (g.t > DUEL_ENG){ if (!DU.hunger){ DU.hunger = true; toast('Dürre! Ab jetzt verlieren beide Königinnen langsam Leben.','danger'); alarm('soon'); } c.hp -= c.maxHp*.0013*dt; }
}
function duelTick(){   // Uhr statt Bildrate: beide Spiele laufen gleich schnell, auch nach kurzem Wegwischen der App
  if (!duelOn()) return; const soll = (Date.now()-DU.t0)/1000; for (let n=0; G.t < soll && n < 90 && duelOn(); n++) step(STEP);
}
setInterval(() => { try {
  if (document.hidden && duelOn()) duelTick(); if (!DU.me) return;
  if (duelOn()){ const c = G.colonies[0]; Object.assign(DU.me, {hp:Math.max(0,Math.round(c.hp/c.maxHp*100)), pop:c.ants.length, t:Math.round(G.t)}); }
  else if (!DU.play && ($('menu').hidden || page() !== 'duel')) DU.me.ready = 0;
  duelPush(); duelSync();
  if (DU.peer){ const s = (Date.now()-DU.seen)/1000; if (s > 8 !== DU.lost){ DU.lost = s > 8; renderDuel(); } if (s > 60){ if (DU.play) duelEnd('weg'); else duelClose('Dein Freund ist nicht mehr da.'); } }
} catch(e){ dbgError(e,'duell'); } }, 1000);
function duelEnd(how){   // how: win, lose, weg
  const g = G, c = g.colonies[0], m = DU.me; if (!DU.play) return; DU.play = false; g.over = true; closeModal();
  if (how === 'lose' && DU.peer && DU.peer.over && DU.peer.over.r === m.r) how = 'draw';
  if (how !== 'win' && how !== 'weg') m.over = {r:m.r}; m.r++; m.ready = 0; if (DU.net) duelPush();
  let nk = 0; dayRoll(); if (how !== 'weg' && g.t > 120){ misAdd('duel',1); if (NEK.duels < 3){ nk = how === 'win' ? 30 : 15; NEK.duels++; nektar(nk, how === 'win' ? 'Duell gewonnen' : 'Duell gespielt'); } saveNek(); }
  const who = DU.peer ? DU.peer.name : 'Freund';
  $('endTitle').textContent = {win:'Sieg gegen '+who+'!', lose:who+' gewinnt', draw:'Unentschieden', weg:'Verbindung verloren'}[how];
  $('endSub').textContent = {win:'Die gegnerische Königin ist gefallen.', lose:'Deine Königin ist gefallen. Ein längerer Weg und Wachen halten Angreifer auf.', draw:'Beide Königinnen sind gefallen.', weg:who+' war über eine Minute nicht erreichbar. Das Duell zählt nicht.'}[how]+(nk ? ' +'+nk+' Nektar.' : '');
  $('endStars').innerHTML = ''; $('endStats').innerHTML = [['Spielzeit',fmtT(g.t)],['Futter gesammelt',Math.floor(c.st.gathered)],['Ameisen geschlüpft',c.st.born],['Gegner besiegt',c.st.kills],['Eigene Verluste',c.st.lost],['Blöcke gegraben',c.nest.dug]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  if (how === 'weg') duelClose('Die Verbindung ging verloren.');
  $('btnAgain').textContent = how === 'weg' ? 'Neues Duell' : 'Revanche'; endAction = () => { $('end').hidden = true; showMenu('duel'); }; setTimeout(() => { $('end').hidden = false; }, 700);
}

// ---------- Anzeige ----------
const duelInfo = () => { const p = DU.peer, w = DU.inc.find(w => !w.in); return `<span>${esc(p ? p.name : '')}: Königin <b>${p ? p.hp : 0} %</b> · ${p ? p.pop : 0} Ameisen</span>${DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : ''}${w ? `<span class="a">Angriff in ${Math.max(0,Math.ceil(w.at-G.t))} s</span>` : ''}`; };
function renderSend(){
  const c = G.colonies[0], sum = Object.values(DU.pick).reduce((s,v) => s+v,0), f = c.rev.deck.filter(duelCan);
  $('dsBody').innerHTML = `<div class="spyb"><canvas id="spy" width="${NW*8}" height="${NH*8}"></canvas><p>${DU.spy ? 'Nest von '+esc(DU.peer.name)+' beim letzten Angriff' : 'Nach deinem ersten Angriff siehst du hier das gegnerische Nest.'}</p></div>
    <div class="sendl">${f.length ? f.map(sp => { const n = rvPop(c,sp), k = DU.pick[sp] = Math.min(DU.pick[sp] || 0, n); return `<div class="srow"><img src="${antPic(sp)}" alt=""><p><b>${SPECIES[sp].n}</b><small>${n} im Volk</small></p><button data-ds="-5" data-sp="${sp}" ${k ? '' : 'disabled'}>−5</button><b class="cnt">${k}</b><button data-ds="5" data-sp="${sp}" ${k < n ? '' : 'disabled'}>+5</button></div>`; }).join('') : '<p>In deinem Deck ist keine Art, die kämpft.</p>'}
    <p class="hinw">Wer losläuft, kommt nicht zurück und fehlt in deiner Verteidigung.</p><button class="go" data-ds="go" ${sum ? '' : 'disabled'}>${sum ? sum+' losschicken' : 'Losschicken'}</button><button class="go ghost" data-ds="quit">${DU.quit ? 'Wirklich aufgeben?' : 'Duell aufgeben'}</button></div>`;
  const x = $('spy').getContext('2d'); x.fillStyle = '#4a3322'; x.fillRect(0,0,NW*8,NH*8);
  if (DU.spy) try { const b = atob(DU.spy.n); x.fillStyle = '#d8b98a'; for (let i=0;i<NW*NH;i++) if (b.charCodeAt(i>>3)>>(i&7)&1) x.fillRect(i%NW*8,((i/NW)|0)*8,8,8); x.fillStyle = '#ffcf4a'; x.beginPath(); x.arc((DU.spy.q[0]+1)*8,(DU.spy.q[1]+1)*8,9,0,6.283); x.fill(); } catch(e){}
}
function openSend(){ DU.quit = false; openModal('dsheet'); renderSend(); }
$('btnDuel').addEventListener('click', () => duelOn() && openSend());
$('dsBody').addEventListener('click', e => { const b = e.target.closest('[data-ds]'); if (!b || b.disabled || !duelOn()) return; const d = b.dataset.ds;
  if (d === 'go') return duelSend(); if (d === 'quit'){ if (DU.quit) return duelEnd('lose'); DU.quit = true; } else DU.pick[b.dataset.sp] = Math.max(0, Math.min(rvPop(G.colonies[0],b.dataset.sp), (DU.pick[b.dataset.sp] || 0)+(+d))); renderSend(); });

let duelH = '';
function renderDuel(){
  const el = $('duelBody'); if (!el || $('menu').hidden || page() !== 'duel') return; const er = DU.err ? `<p class="warn">${esc(DU.err)}</p>` : '', p = DU.peer, m = DU.me;
  const share = `<div class="two2"><button class="go" data-du="copy" ${DU.code ? '' : 'disabled'}>${DU.code ? navigator.share ? 'Teilen' : 'Kopieren' : 'Wird erstellt …'}</button><button class="go ghost" data-du="end">Abbrechen</button></div>`; let h;
  if (DU.phase === 'start') h = `<div class="duo"><div class="side"><h3>So geht ein Duell</h3><p>Ihr startet gleichzeitig auf derselben Karte, jeder im eigenen Nest. Schicke Kriegerinnen los: Sie laufen bei deinem Freund durch die Gänge zur Königin. Wessen Königin zuerst fällt, verliert.</p><p>Alle Karten zählen als Stufe 1. Es gewinnt der bessere Plan, nicht die größere Sammlung.</p></div>
    <div class="side"><label class="lbl" for="duN">Dein Name</label><input id="duN" maxlength="14" autocomplete="off" value="${esc(settings.duelName || '')}" placeholder="Königin">${er}${DU.room === undefined ? '<p>Verbindung wird vorbereitet …</p>' : !DU.room && !RTC() ? '<p class="warn">Dieser Browser kann sich nicht mit Freunden verbinden.</p>' : `<button class="go" data-du="host">Freund einladen</button><p class="lbl" style="margin-top:14px">Du wurdest eingeladen?</p><div class="inl"><input id="duC" ${DU.room ? 'inputmode="numeric" maxlength="5" placeholder="Code"' : 'placeholder="Einladung einfügen"'} autocomplete="off"><button class="go" data-du="join">Beitreten</button></div>`}</div></div>`;
  else if (DU.phase === 'wait') h = `<div class="mid"><p>Dein Freund öffnet dasselbe Spiel, tippt auf „Duell“ und gibt diesen Code ein:</p><div class="dcode">${DU.code}</div><p>Warte auf deinen Freund …</p>${er}<button class="go ghost" data-du="end">Abbrechen</button></div>`;
  else if (DU.phase === 'search') h = `<div class="mid"><p>Suche Duell ${esc(DU.code)} …</p><p>Wenn sich nichts tut, prüfe den Code. Dein Freund muss die Seite offen lassen.</p><button class="go ghost" data-du="end">Abbrechen</button></div>`;
  else if (DU.phase === 'invite') h = `<div class="mid"><p><b>1.</b> Schicke diese Einladung an deinen Freund, zum Beispiel per Messenger.</p><textarea readonly rows="2">${DU.code}</textarea>${share}<p><b>2.</b> Füge seine Antwort hier ein. Lass die Seite so lange offen.</p><div class="inl"><input id="duC" placeholder="Antwort einfügen" autocomplete="off"><button class="go" data-du="ans">Verbinden</button></div>${er}</div>`;
  else if (DU.phase === 'answer') h = `<div class="mid"><p>Fast fertig: Schicke diese Antwort an deinen Freund zurück und lass die Seite offen.</p><textarea readonly rows="3">${DU.code}</textarea>${share}<p>Sobald er sie einfügt, seid ihr verbunden.</p></div>`;
  else { const d = duelDeck(), ok = deckOk(d), kf = d.some(duelCan), alt = p.v !== DUEL_V, row = (l,q) => `<div class="slots">${l.map(k => kcard(k,'tabindex="-1"')).join('')}</div>`;
    h = `<div class="duo"><div class="side"><h3>${esc(duelName())} (du)</h3>${row(d)}<p class="${ok && kf ? '' : 'warn'}">${!ok ? 'Dein Deck braucht eine Art, die sammelt, und eine, die gräbt.' : !kf ? 'Ohne kämpfende Art kannst du nicht angreifen.' : cards.deck.length > 4 ? 'Im Duell zählen die ersten 4 Karten.' : ''}</p><button class="go ghost" data-go="cards">Deck ändern</button></div>
      <div class="side"><h3>${esc(p.name)}</h3>${row(p.deck)}<p>${alt ? 'Ihr habt verschiedene Spielversionen. Ladet beide die Seite neu.' : DU.lost ? 'Verbindung unterbrochen …' : p.ready ? 'Ist bereit.' : 'Bereitet sich vor …'}</p><button class="go" data-du="ready" ${ok && !alt ? '' : 'disabled'}>${m.ready ? 'Warte auf '+esc(p.name)+' …' : 'Bereit'}</button><button class="go ghost" data-du="end">Verbindung trennen</button></div></div>`; }
  if (h === duelH && el.firstChild) return; duelH = h;
  const f = document.activeElement, id = f && f.id, val = id === 'duN' || id === 'duC' ? f.value : null; el.innerHTML = h; if (val !== null && $(id)){ $(id).value = val; $(id).focus(); }
}
$('duelBody').addEventListener('input', e => { if (e.target.id === 'duN'){ settings.duelName = e.target.value.slice(0,14); saveSettings(); } });
$('duelBody').addEventListener('click', async e => { const b = e.target.closest('[data-du]'); if (!b || b.disabled) return; const a = b.dataset.du, v = $('duC') ? $('duC').value : '';
  if (a === 'host') duelHost(); else if (a === 'join') duelJoin(v); else if (a === 'ans') duelAnswer(v); else if (a === 'end') duelClose();
  else if (a === 'ready'){ DU.me.ready = DU.me.ready ? 0 : 1; duelPush(); renderDuel(); duelSync(); }
  else if (a === 'copy'){ try { if (navigator.share) await navigator.share({text:DU.code}); else { await navigator.clipboard.writeText(DU.code); b.textContent = 'Kopiert'; } } catch(x){ const t = $('duelBody').querySelector('textarea'); t.focus(); t.select(); b.textContent = 'Markiert: jetzt kopieren'; } } });
