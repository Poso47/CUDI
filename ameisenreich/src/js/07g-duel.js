// ---------- Duell gegen Freunde und gegen Spieler aus aller Welt ----------
// Jeder rechnet nur sein eigenes Nest auf derselben Karte. Übertragen wird jede Sekunde der ganze eigene Stand (absolut, verlorene Pakete schaden nicht).
// Losgeschickte Kriegerinnen verlassen das eigene Volk und laufen beim Gegner als Eindringlinge durch seine Gänge.
// Leitung, erste passende gewinnt: 1) Raum des Artefakts  2) Nachrichtendienst MQTT (Web und App)  3) WebRTC mit Einladungstext.
// Vor dem Start für viele Spieler: eigenen Dienst eintragen. Die Adressen hier sind öffentliche Testdienste ohne Garantie.
const NETZ = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], NETZ_T = 'k7q2vx/4/';
const TUNE_D = {gap:.3, dmg:1.3, hp:1.2};   // gleich starker Angriff: abgewehrt, kostet aber rund ein Drittel der Verteidigung
const DUEL_V = 15, DUEL_MARSCH = 20, DUEL_ENG = 390, DUEL_DUERRE = .0043;   // Spielzeit: nach 10 Minuten Dürre, dann hält eine volle Königin noch 6 Minuten
const DUEL_MEHR = {bauen:1.7, brut:1.7, ernte:1.8};   // normales Duell und Splitterraub: Aufbau schneller als in der Geschichte, für beide gleich (gemessen mit tools/duell-bot.mjs)
const DUEL_L = {n:'Duell', ants:{lasius:2,flavus:2}, aphids:1, biome:'meadow', goals:[{k:'duel',v:1}], waves:[{t:260,k:'earwig',n:3,T:0},{t:480,k:'locust',n:8,T:0}], story:''};
for (const sp in NATUR) INV_X['a_'+sp] = {n:SPECIES[sp].n, pl:SPECIES[sp].n, sp, spd:NATUR[sp].spd, dmg:Math.max(1,NATUR[sp].dmg), arm:0, beh:'ant', food:4, chit:.5};
const DU = {n:5, mo:0, ka:0, net:null, phase:'start', me:null, peer:null, seen:0, t0:0, play:false, room:undefined, code:'', err:'', inc:[], att:{}, last:0, spy:null, pick:{}, lost:false, welt:false, auto:0};
const duelOn = () => !!(G && G.opts && G.opts.mode === 'duel' && !G.over);
// Größe des Duells: 5 oder 10 Karten. 10 erst mit 10 Plätzen, getrennte Suche, beim Freund gilt die Größe seines Raums
const duel10 = () => rvn() >= 10, duelWahl = () => settings.duelN === 10 && duel10() ? 10 : 5, duelMo = () => { const i = settings.duelMo|0; return i > 0 && i < MODI.length && modusFrei(i) ? i : 0; };
// Karten im Duell: eigene oder Zufallskarten. Zufallskarten richten sich nach dem Fortschritt der weniger weiten Seite:
// beide bekommen gleich seltene Arten in derselben Stufe und dieselbe Königin, nur welche Arten es sind, ist Zufall.
const duelKa = () => settings.duelKa ? 1 : 0, rangBei = w => STORY.slice(0,w).reduce((m,L) => Math.max(m,L.rang || 1),1);
const duelMitte = () => DU.mo > 1 && DU.mo < 5;   // Urei, Kronenjagd, Hochwasser: Verteidigerinnen verlassen ihr Nest nicht und können nicht aufs Feld
function zufallDeck(n,w,gem,eigen){   // gem = gemeinsame Zahl (Seltenheit, Königin), eigen = Zahl dieser Seite (Arten)
  const A = mulberry32(gem*31+7), B = mulberry32(eigen*17+3), rm = w < 14 ? 1 : w < 30 ? 2 : 3, st = Math.max(1,LVR.filter(q => q <= rangBei(w)).length), F = Object.keys(NATUR).filter(k => !isG(k) && !isZ(k) && (w >= 14 && !duelMitte() || !isW(k))), D = [], zieh = (f,r) => { for (let q=r;q>=0;q--){ const L = F.filter(k => !D.includes(k) && NATUR[k].r === q && f(k)); if (L.length) return D.push(L[B()*L.length|0]); } const L = F.filter(k => !D.includes(k) && f(k)); if (L.length) D.push(L[B()*L.length|0]); };
  const auf = t => k => NATUR[k].auf.includes(t), kamp = k => duelCan(k) && mitteCan(k), P = [auf('sammeln'),auf('graben'),kamp]; if (n > 5) P.push(kamp,auf('sammeln')); while (P.length < n) P.push(() => true);
  for (const f of P){ const q = A(); zieh(f,q < .5 ? 0 : q < .82 ? Math.min(1,rm) : q < .95 ? Math.min(2,rm) : rm); }
  const Q = Q_KEYS.filter(k => RQ[k].ab <= Math.max(3,w)); return {deck:D, lv:D.map(() => st), kq:Q[A()*Q.length|0] || 'fertile', qe:'', zu:[]}; }
const duelFo = () => Math.min(cards.won,STORY.length);
function duelKarten(){   // was diese Seite mitbringt. Zufallskarten gibt es erst, wenn beide da sind
  const m = DU.me, p = DU.peer; if (DU.ka) return m && p && p.zs ? zufallDeck(DU.n,Math.min(m.fo,p.fo),(m.host ? m.zs : p.zs)+(m.r || 1),m.zs+(m.r || 1)*101) : {deck:[],lv:[],kq:'fertile',qe:'',zu:[]};
  const d = duelDeck(); return {deck:d, lv:d.map(cardLv), kq:cards.queen, qe:qeVon(cards.queen), zu:zuMit(d)}; }
const duelKraft = () => { if (DU.ka) return 0; const d = duelDeck(); return d.length ? Math.round(d.reduce((s,k) => s+cardLv(k)+.4*NATUR[k].r,0)/d.length*100)/100 : 1; };   // Stufe und Seltenheit im Schnitt
// Wer zusammen spielt: ähnlich weit und ähnlich starke Karten. Die Grenze wird beim Warten weiter, aber nie so weit, dass Neue auf Starke treffen.
const paarOk = (a,b,sek) => { const neu = Math.min(a.fo,b.fo) < 14, w = Math.min(1,sek/45); return Math.abs(a.fo-b.fo) <= (neu ? 4+3*w : 6+8*w) && (a.ka ? true : Math.abs(a.ks-b.ks) <= .5+(neu ? .3 : .7)*w); };
function duelDeck(){   // eigenes Deck je Größe. Solange keins gewählt ist: Vorschlag aus dem Level-Deck, immer mit Sammlerin und Gräberin
  const E = cards.duel[DU.n]; if (E) return E.filter(k => cards.c[k]).slice(0,DU.n);
  const d = cards.deck.slice(0,rvn()), kann = t => d.find(k => NATUR[k].auf.includes(t)), P = new Set([kann('sammeln'),kann('graben')].filter(Boolean)); for (const k of d) if (P.size < DU.n) P.add(k); return d.filter(k => P.has(k)); }
const duelName = () => (settings.duelName || '').trim().slice(0,14) || 'Königin';
const rid = () => Math.random().toString(36).slice(2,10).padEnd(8,'0');
const zuMit = d => d.filter(isG).map(k => SPECIES[k].zu), zuBes = k => isK(k) || zuMut(k) >= 0, zuVollD = (d,n) => d.filter(zuBes).length >= ZU.deck[n > 5 ? 10 : 5];   // Baupläne reisen mit, höchstens 2 von 5 oder 4 von 10 gekreuzt oder mutiert
let zuFremd = 0;
const freshMe = host => ({v:DUEL_V, n:DU.n, mo:DU.mo, spl:[], heim:[], fin:null, k:rid(), name:duelName(), host:host?1:0, ka:DU.ka, fo:duelFo(), ks:duelKraft(), zs:1+((Math.random()*1e6)|0), kq:cards.queen, kc:cards.ka, qe:qeVon(cards.queen), qs:1, seed:host ? (Math.random()*1e9)|0 : 0, r:1, ready:0, rang:cards.rang, ...duelKarten(), ...frMit(), hp:100, pop:0, t:0, out:[], res:[], over:null});
const warF = sp => stF(sp);   // Stärke der eigenen Kriegerinnen, reist mit dem Angriff mit

// ---------- Leitung ----------
const num = (v,a,b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : a));
const cleanName = v => String(v || '').replace(/[^\p{L}\p{N} _.\-]/gu,'').slice(0,14).trim() || 'Königin';
function cleanPeer(s){   // Fremde Daten: nur erwartete Felder und Grenzen durchlassen
  if (!s || typeof s !== 'object') return null; const arr = x => Array.isArray(x) ? x.slice(-6) : [];
  if (Array.isArray(s.zu)) for (const g0 of s.zu.slice(0,10)){ const g = zuPruef(g0); if (g && !Object.hasOwn(NATUR,zuId(g)) && zuFremd < 300){ zuFremd++; zuMeld(g); } }
  const n = s.n === 10 ? 10 : 5, L = Array.isArray(s.lv) ? s.lv : [], D = (Array.isArray(s.deck) ? s.deck.slice(0,n) : []).map((k,i) => [k, num(L[i],1,5)|0]).filter(([k],i,l) => typeof k === 'string' && Object.hasOwn(NATUR,k) && l.findIndex(q => q[0] === k) === i).filter(([k],i,l) => !zuBes(k) || l.slice(0,i).filter(q => zuBes(q[0])).length < ZU.deck[n]);
  return {v:num(s.v,0,99), n, mo:num(s.mo,0,MODI.length-1)|0, rs:s.mo === 4 ? rsSauber(s.rs) : [], rest:num(s.rest,0,200)|0, ka:s.ka ? 1 : 0, fo:num(s.fo,0,50)|0, ks:num(s.ks,0,9), zs:num(s.zs,0,1e6)|0, mb:miBefehl(s.mb), mt:s.mo > 1 && s.mo < 5 && s.host ? miSauber(s.mt) : null, bl:s.mo === 5 ? belSauber(s.bl) : null, spl:[...new Set((Array.isArray(s.spl) ? s.spl.slice(0,6) : []).map(i => num(i,0,5)|0))], fin:s.fin && typeof s.fin === 'object' ? {r:num(s.fin.r,0,999)|0, n:num(s.fin.n,0,6)|0} : null, name:cleanName(s.name), fv:frCode(s.fv), fi:/^[a-z0-9]{8}$/.test(s.fi) ? s.fi : '', kq:Object.hasOwn(RQ,String(s.kq)) ? s.kq : 'fertile', kc:KCR.includes(s.kc) ? s.kc : 'kopfab', qe:qeSauber(s.qe), qs:num(s.qs,1,5)|0, host:s.host ? 1 : 0, seed:num(s.seed,0,1e9)|0, r:num(s.r,1,999)|0, ready:s.ready ? 1 : 0, rang:num(s.rang,1,12)|0,
    deck:D.map(q => q[0]), lv:D.map(q => q[1]), hp:num(s.hp,0,100), pop:num(s.pop,0,999)|0, t:num(s.t,0,1e5),
    out:arr(s.out).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, feld:o && o.feld ? 1 : 0, w:num(o && o.w || DUEL_MARSCH,Math.min(FL.marsch,RAUB.flug),DUEL_MARSCH), l:(o && Array.isArray(o.l) ? o.l.slice(0,n) : []).map(e => Array.isArray(e) ? [String(e[0]), num(e[1],0,80)|0, num(e[2],.1,1), num(e[3],1,3)] : ['',0,1,1]).filter((e,i,l) => Object.hasOwn(NATUR,e[0]) && e[1] > 0 && (duelCan(e[0]) || s.mo > 1 && mitteCan(e[0])) && l.findIndex(q => q[0] === e[0]) === i)})),
    heim:(Array.isArray(s.heim) ? s.heim.slice(-30) : []).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, sp:String(o && o.sp || '').slice(0,40), h:num(o && o.h,.1,1), s:num(o && o.s,-1,5)|0})),
    res:arr(s.res).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, k:num(o && o.k,0,999)|0, d:num(o && o.d,0,100)|0, n:String(o && o.n || '').slice(0,200), q:arr(o && o.q).map(v => num(v,0,40)|0)})),
    over:s.over && typeof s.over === 'object' ? {r:num(s.over.r,0,999)|0} : null};
}
function duelGot(raw){ const s = cleanPeer(raw); if (!s) return; if (!DU.play && s.host && DU.me && !DU.me.host && !DU.welt && s.v === DUEL_V && (s.n !== DU.n || s.mo !== DU.mo || s.ka !== DU.ka)){ DU.n = s.n; DU.mo = s.mo; DU.ka = s.ka; DU.me.ready = 0; } const neu = !DU.peer; DU.peer = s; DU.seen = Date.now(); DU.lost = false; if (neu){ frKommt(s); DU.phase = 'lobby'; if (DU.welt) DU.auto = Date.now()+6000; sfx('thud',.5); } duelSync(); if (neu || !DU.play) renderDuel(); }
function duelPush(){ if (DU.net && DU.me){ DU.me.name = duelName(); if (!DU.play) Object.assign(DU.me, {kc:cards.ka, n:DU.n, mo:DU.mo, ka:DU.ka, fo:duelFo(), ks:duelKraft(), rang:cards.rang, ...duelKarten()}); try { DU.net.send(DU.me); } catch(e){} } }
function duelClose(msg){ weltStop(); if (DU.net) try { DU.net.close(); } catch(e){} Object.assign(DU, {net:null, me:null, peer:null, phase:'start', code:'', err:msg || '', play:false, welt:false, auto:0, n:duelWahl(), mo:duelMo(), ka:duelKa()}); renderDuel(); }
if (window.claude && claude.use) claude.use('room').then(r => { DU.room = r || null; renderDuel(); }, () => { DU.room = null; renderDuel(); }); else DU.room = null;

// Kleiner MQTT-Client: verbinden, abonnieren, senden, nach Abbruch neu verbinden
function mqttOpen(urls){
  const enc = new TextEncoder(), dec = new TextDecoder(), str = s => { const b = enc.encode(s); return [b.length>>8, b.length&255, ...b]; };
  const pkt = (h,body) => { const l = []; let n = body.length; do { let d = n%128; n = n/128|0; if (n) d |= 128; l.push(d); } while (n); return new Uint8Array([h,...l,...body]); };
  const M = {ws:null, subs:new Map(), zu:false, ok:false, pid:1};
  const one = url => new Promise((res,rej) => {
    let ws; try { ws = new WebSocket(url,'mqtt'); } catch(e){ return rej(e); } ws.binaryType = 'arraybuffer'; let buf = new Uint8Array(0), ping = 0; const to = setTimeout(() => { ws.close(); rej(0); }, 7000);
    ws.onopen = () => ws.send(pkt(0x10, [...str('MQTT'),4,2,0,30,...str('a'+rid()+rid())]));
    ws.onclose = ws.onerror = () => { clearTimeout(to); clearInterval(ping); rej(0); if (M.ws === ws){ M.ws = null; if (!M.zu) setTimeout(() => !M.zu && go(url).catch(() => {}), 1500); } };
    ws.onmessage = e => { const d = new Uint8Array(e.data), j = new Uint8Array(buf.length+d.length); j.set(buf); j.set(d,buf.length); buf = j; if (buf.length > 65536) return ws.close();
      for (;;){ let n = 0, m = 1, i = 1; for (;;){ if (i >= buf.length) return; const x = buf[i++]; n += (x&127)*m; m *= 128; if (!(x&128)) break; if (i > 4) return ws.close(); } if (buf.length < i+n) return; const h = buf[0]>>4, b = buf.slice(i,i+n); buf = buf.slice(i+n);
        if (h === 2){ if (b[1]) return ws.close(); clearTimeout(to); M.ws = ws; ping = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xC0,0])), 20000); for (const t of M.subs.keys()) M.sendSub(t); res(M); }
        if (h === 3){ const tl = b[0]<<8|b[1], cb = M.subs.get(dec.decode(b.slice(2,2+tl))); if (cb && n < 8000) try { cb(JSON.parse(dec.decode(b.slice(2+tl)))); } catch(x){} } } };
  });
  const go = async first => { for (const u of first ? [first,...urls.filter(x => x !== first)] : urls) try { return await one(u); } catch(e){ if (M.zu) break; } throw Error('kein Dienst erreichbar'); };
  M.sendSub = t => M.ws && M.ws.readyState === 1 && M.ws.send(pkt(0x82, [M.pid>>8, M.pid++&255, ...str(t), 0]));
  M.sub = (t,cb) => { M.subs.set(t,cb); M.sendSub(t); }; M.pub = (t,o) => { if (M.ws && M.ws.readyState === 1) M.ws.send(pkt(0x30, [...str(t), ...enc.encode(JSON.stringify(o))])); };
  M.unsub = t => M.subs.delete(t); M.close = () => { M.zu = true; if (M.ws) M.ws.close(); };
  return go();
}
// Ein gemeinsamer Kanal: jeder sendet seinen Stand und hört die anderen. Gleich für Raum und Nachrichtendienst.
async function kanal(name, onMsg){
  if (DU.room){ const R = await DU.room.join(name); R.onPeers(ch => { for (const p of ch.peers) if (!p.sameTab && p.kind !== 'agent' && p.presence && p.presence.s) onMsg(p.presence.s); });
    return {send:s => { R.presence({s}).catch(() => {}); }, close:() => R.leave(), da:() => navigator.onLine !== false}; }
  const M = await mqttOpen(NETZ); M.sub(NETZ_T+name, onMsg); return {send:s => M.pub(NETZ_T+name,s), close:() => M.close(), da:() => !!(M.ws && M.ws.readyState === 1)};
}
async function codeNet(code){   // zwei Spieler im selben Kanal; wer zuerst da ist, bleibt der Partner
  let mate = null; return kanal('duell-'+code, s => { const me = DU.me; if (!me || !s || typeof s.k !== 'string' || s.k === me.k || (s.host ? 1 : 0) === me.host || (mate && mate !== s.k) || (s.mit && s.mit !== me.k)) return; mate = me.mit = s.k; duelGot(s); });
}

// ---------- Weltweite Suche ----------
// Alle Suchenden melden sich im Kanal ihrer Größe, „welt-5“ oder „welt-10“. Ein Paar steht, sobald zwei sich gegenseitig ausgesucht haben. Der nächste Rang geht vor, sonst zählt, wer da ist.
const W = {net:null, id:'', seen:new Map(), w:null, wAt:0, m:0, tick:0, seit:0};
function weltStop(){ clearInterval(W.tick); if (W.net) try { W.net.close(); } catch(e){} Object.assign(W, {net:null, w:null, m:0, tick:0}); W.seen.clear(); }
function weltMsg(s){ if (!s || typeof s.id !== 'string' || !/^[a-z0-9]{8}$/.test(s.id) || s.id === W.id || s.v !== DUEL_V || s.n !== DU.n || (s.mo || 0) !== (DU.mo || 0) || (s.ka || 0) !== (DU.ka || 0) || W.seen.size > 400) return; W.seen.set(s.id, {id:s.id, fo:num(s.fo,0,50)|0, ks:num(s.ks,0,9), ka:DU.ka || 0, w:typeof s.w === 'string' ? s.w : null, m:s.m ? 1 : 0, at:Date.now()}); if (!W.m) weltPick(); }
function weltPick(){
  const now = Date.now(), ich = {fo:W.fo || 0, ks:W.ks || 0, ka:DU.ka || 0}, warte = (now-W.seit)/1000; for (const [k,p] of W.seen) if (now-p.at > 6000) W.seen.delete(k);
  for (const p of W.seen.values()) if (p.m && p.w === W.id) return weltPair(p.id);   // die andere Seite hat schon zugesagt
  const fest = W.w && W.seen.get(W.w), key = p => String(p.w === W.id ? 0 : 1)+String(Math.abs(p.fo-ich.fo)).padStart(2,'0')+[p.id,W.id].sort().join(''); let best = null;
  if (fest && !fest.m && now-W.wAt < 2600) best = fest;   // eine Wahl gilt kurz, sonst laufen sich viele Suchende gegenseitig davon
  else for (const p of W.seen.values()) if (!p.m && paarOk(ich,p,warte)) if (!best || key(p) < key(best)) best = p;
  if (W.w !== (best ? best.id : null)){ W.w = best ? best.id : null; W.wAt = now; }
  if (best && best.w === W.id && now-best.at < 500) weltPair(best.id); else weltSend();
}
let weltLast = ''; function weltSend(force){ if (!W.net) return; const s = {v:DUEL_V, n:DU.n, mo:DU.mo, ka:DU.ka || 0, id:W.id, fo:W.fo || 0, ks:W.ks || 0, w:W.w, m:W.m}, j = JSON.stringify(s); if (force || j !== weltLast){ weltLast = j; W.net.send(s); } }
async function weltPair(other){
  W.m = 1; weltSend(true); setTimeout(() => { if (W.m) weltStop(); }, 5000); DU.me = freshMe(W.id < other); DU.phase = 'found'; renderDuel();
  try { DU.net = await codeNet([W.id,other].sort().join('')); duelPush(); } catch(e){ return duelClose('Die Verbindung zum Gegner kam nicht zustande.'); }
  const me = DU.me; setTimeout(() => { if (DU.me === me && !DU.peer){ duelClose(); weltSuche(); } }, 8000);
}
async function weltSuche(){
  DU.err = ''; DU.welt = true; DU.phase = 'welt'; W.id = rid(); W.seit = Date.now(); W.fo = duelFo(); W.ks = duelKraft(); renderDuel();
  try { const n = await kanal('duell-welt-'+DU.n+MODI[DU.mo].k+(DU.ka ? '-z' : ''), weltMsg); if (DU.phase !== 'welt') return n.close(); W.net = n; weltSend(true); W.tick = setInterval(() => { if (!W.m) weltPick(); weltSend(true); }, 1500); renderDuel(); }
  catch(e){ duelClose('Gerade ist kein Online-Dienst erreichbar. Prüfe deine Internetverbindung.'); }
}

// ---------- Üben gegen den Computer ----------
function computerNet(){   // Deck so groß wie das Duell, ohne Verteidigerinnen (der Computer hat keine Wiese). Rechnet ein einfaches Gegnervolk, etwa so stark wie der eigene Rang
  const alle = Object.keys(NATUR).filter(k => !isW(k) && !isZ(k) && !isG(k) && NATUR[k].r <= (cards.rang > 4 ? 2 : 1)), mix = (f,n) => alle.filter(f).sort(() => Math.random()-.5).slice(0,n), F = mix(duelCan,DU.n > 5 ? 4 : 2), deck = [...new Set(['lasius','flavus',...F,...mix(k => !duelCan(k),DU.n)])].slice(0,DU.n);
  const lv = LVR.filter(q => q <= cards.rang).length, f = 1+.18*(lv-1), me = {v:DUEL_V, n:DU.n, k:'computer', name:'Computer', host:0, kc:KCR[Math.random()*KCR.length|0], kq:Q_KEYS[Math.random()*Math.min(Q_KEYS.length,4+cards.rang)|0], qs:3, r:1, ready:1, rang:cards.rang, deck, lv:deck.map(() => lv), hp:100, pop:4, out:[], res:[], over:null}; const z = {}, zNeu = () => Object.assign(z,{spl:[3,4,5], an:[], seh:new Set(), nr:0, zurueck:0}); zNeu(); if (DU.ka) Object.assign(me,{ka:1, fo:DU.me.fo, zs:1+((Math.random()*1e6)|0)}, zufallDeck(DU.n,DU.me.fo,DU.me.zs+1,Math.random()*1e6|0)); Object.assign(me,{mo:DU.mo, spl:[], heim:[], fin:null}); let army = 0, next = 330, nr = 0, last = 0, lt = 0, hp = 100; const eta = [];
  const kraft = (sp,n,g) => n*Math.sqrt(NATUR[sp].hp*Math.max(1,NATUR[sp].dmg))*g, own = () => army*kraft(F[0] || 'rufa',1,f), nest = {t:Array.from({length:NW*NH}, (_,i) => { const x = i%NW, y = (i/NW)|0; return x === NW>>1 && y < 11 || y === 6 && x > 7 && x < 20 || y > 9 && y < 12 && x > 11 && x < 15 ? 0 : 1; })};
  return {send(s){ if (s.r !== me.r && !DU.play){ Object.assign(me, {r:s.r, over:null, out:[], res:[], heim:[], fin:null, hp:100}); zNeu(); army = 0; next = 330; lt = last = nr = 0; hp = 100; eta.length = 0; }
    if (DU.play && G){ const t = G.t, d = Math.max(0,t-lt); lt = t; if (t > 200) army = Math.min(12+cards.rang*5, army+d*(.045+.008*cards.rang)); me.pop = Math.round(Math.min(70,4+t*.055)+army);
      if (DU.mo === 4){ if (t > 40 && t < FL.angriff) army = Math.min(9+cards.rang*3,army+d*(.05+.013*cards.rang)); if (t < FL.bau+4) next = Math.max(next > 300 ? 0 : next,FL.bau+4+Math.random()*12); if (t > FL.angriff-FL.marsch) next = 1e9; const A = {army,hp}; pcFlut(me,s,z,t,A); army = A.army; }
      else if (DU.mo === 5) army = 0; else if (DU.mo > 1){ pcMitte(me,s,z,t); army = 0; } else if (DU.mo){ pcRaub(me,s,z,t); army += z.zurueck; z.zurueck = 0; }
      if (DU.mo < 2 || DU.mo === 4) for (const o of s.out) if (o.r === s.r && o.id > last){ last = o.id; eta.push({o, at:t+(o.w || DUEL_MARSCH)}); }
      for (const e of eta) if (!e.done && t >= e.at){ e.done = 1; const A = e.o.l.reduce((q,l) => q+kraft(l[0],l[1],l[2]*l[3]),0), D = own()*1.25, win = A > D, k = Math.round(Math.min(army, win ? army : army*.45*A/(D || 1))); army -= k; if (DU.mo === 1) pcBeute(me,z,e.o,A,D); const dq = win && DU.mo !== 1 ? Math.min(hp,Math.round((A-D)/9)) : 0; hp -= dq; me.res = [...me.res,{id:e.o.id, r:me.r, k, d:dq, n:nestBits({nest}), q:[12,10]}].slice(-6); }
      if (!DU.mo && t > DUEL_ENG) hp -= d*DUEL_DUERRE*100; me.hp = Math.max(0,Math.round(hp)); if (hp <= 0) me.over = {r:me.r};
      if (t > next && army >= 5){ const n = Math.round(army*(.4+Math.random()*.25)); army -= n; next = t+(DU.mo === 4 ? 34+Math.random()*16 : 90+Math.random()*50); me.out = [...me.out,{id:++nr, r:me.r, w:DU.mo === 4 ? FL.marsch : DUEL_MARSCH, l:[[F[0] || 'rufa',n,1,f]]}].slice(-6); } }
    if (DU.me && DU.me.pc) setTimeout(() => DU.me && DU.me.pc && duelGot(me), 0); }, close(){}};
}
function duelUeben(){ DU.err = ''; DU.me = {...freshMe(true), pc:1}; DU.net = computerNet(); duelPush(); }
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
  DU.err = ''; DU.me = freshMe(true); DU.code = ''; DU.phase = 'wait'; renderDuel();
  try { const c = String(10000+Math.random()*90000|0), n = await codeNet(c); if (DU.phase !== 'wait') return n.close(); DU.net = n; DU.code = c; duelPush(); renderDuel(); }
  catch(e){ if (DU.room || !RTC()) return duelClose('Gerade ist kein Online-Dienst erreichbar.'); if (DU.phase === 'wait') textHost(); }
}
async function textHost(){   // Ausweg ohne Dienst: direkte Verbindung über Einladungstext
  try { const n = rtcNet(); DU.net = n; DU.phase = 'invite'; DU.code = ''; renderDuel(); n.use(n.pc.createDataChannel('d')); await n.pc.setLocalDescription(await n.pc.createOffer()); await n.ready(); DU.code = packSdp(n.pc.localDescription); renderDuel(); }
  catch(e){ duelClose('Das Duell ließ sich nicht eröffnen.'); }
}
async function duelJoin(txt){
  DU.err = ''; const lang = /AR1\./.test(txt), c = String(txt).replace(/\D/g,''); if (!lang && c.length !== 5){ DU.err = 'Der Code hat 5 Ziffern.'; return renderDuel(); } DU.me = freshMe(false);
  try {
    if (!lang){ DU.code = c; DU.phase = 'search'; renderDuel(); const n = await codeNet(c); if (DU.phase !== 'search') return n.close(); DU.net = n; duelPush(); }
    else { const o = readSdp(txt,0), n = rtcNet(); DU.net = n; n.pc.ondatachannel = e => n.use(e.channel); await n.pc.setRemoteDescription(o); await n.pc.setLocalDescription(await n.pc.createAnswer()); DU.phase = 'answer'; DU.code = ''; renderDuel(); await n.ready(); DU.code = packSdp(n.pc.localDescription); renderDuel(); }
  } catch(e){ duelClose(lang ? 'Diese Einladung ist unvollständig. Kopiere den ganzen Text.' : 'Kein Zugang zu diesem Duell.'); }
}
async function duelAnswer(txt){ try { await DU.net.pc.setRemoteDescription(readSdp(txt,1)); DU.err = 'Verbinde …'; } catch(e){ DU.err = 'Diese Antwort passt nicht. Kopiere den ganzen Text.'; } renderDuel(); }

// ---------- Ablauf ----------
function duelSync(){
  const m = DU.me, p = DU.peer; if (!m || !p) return;
  if (!DU.play){
    if (p.v === DUEL_V && p.n === m.n && p.mo === m.mo && p.ka === m.ka && p.deck.length && m.deck.length && modusFrei(m.mo) && (m.n < 10 || duel10()) && m.ready && p.ready && m.r === p.r) duelStart(); return;
  }
  if (DU.mo > 1 && !m.host && p.mt && p.mt.r === m.r && p.mt.e) return;   // das Feld ist entschieden, miEnde zeigt den Schluss
  if (DU.mo && p.fin && p.fin.r === m.r && (m.fin || p.fin.n === 6)){ const n = m.fin ? m.fin.n : 0; return duelEnd(n > p.fin.n ? 'win' : n < p.fin.n ? 'lose' : 'draw'); }
  if (p.over && p.over.r === m.r) return belAn() && belVoll() ? belSchluss() : duelEnd('win');
  if (p.r !== m.r) return;
  if (DU.mo < 2 || DU.mo === 4) for (const o of p.out) if (!o.feld) if (o.r === m.r && o.id > DU.last && o.l.length){ DU.last = o.id; const n = o.l.reduce((s,e) => s+e[1],0); DU.inc.push({...o, at:G.t+(DU.mo ? o.w : DUEL_MARSCH)}); toast(p.name+(DU.mo === 1 ? ' schickt Räuber: ' : ' greift an: ')+n+(n > 1 ? ' Kriegerinnen' : ' Kriegerin')+' in '+sek(DU.mo ? o.w : DUEL_MARSCH)+' Sekunden.','danger'); alarm('now'); }
  for (const o of p.res) if (o.r === m.r && !DU.att['r'+o.id]){ DU.att['r'+o.id] = 1; if (o.n) DU.spy = {n:o.n, q:o.q, t:G.t}; toast(DU.mo === 1 ? `Raubzug vorbei: ${o.k} ${o.k === 1 ? 'Gegnerin' : 'Gegnerinnen'} besiegt.` : `Angriff vorbei: ${o.k} ${o.k === 1 ? 'Gegnerin' : 'Gegnerinnen'} besiegt, Königin −${o.d} %.`, o.d ? 'good' : 'rain'); }
}
function duelStart(){
  const m = DU.me, seed = ((m.host ? m.seed : DU.peer.seed)+m.r*7919)%1e9; Object.assign(DU, {play:true, flucht:false, quit:false, inc:[], att:{}, last:0, spy:null, pick:{}, t0:Date.now(), hunger:false}); Object.assign(m, {out:[], res:[], heim:[], fin:null, spl:[], over:null, hp:100, t:0});
  rtool = {k:'none'}; begin({mode:'duel', level:12, species:m.deck.includes('lasius') ? 'lasius' : m.deck[0], queen:m.kq, deck:m.deck.slice(), seed, zl:DU.ka ? Object.fromEntries(m.deck.map((k,i) => [k,m.lv[i]])) : null}); if (DU.mo === 1) raubStart(G.colonies[0]); else if (DU.mo === 5) belStart(); else if (DU.mo){ mitteStart(); if (DU.mo === 4) flutStart(G.colonies[0]); else G.colonies[0].food += 40; } G.tut = null; camStart(); revHud();
  if (feldAn()) setView('mitte'); toast(DU.mo > 1 ? MODI[DU.mo].n+' gegen '+DU.peer.name+': '+MODI[DU.mo].t : 'Das Duell gegen '+DU.peer.name+' beginnt!','good'); alarm('now'); duelPush();
}
const duelCan = sp => NATUR[sp].auf.includes('kampf') || NATUR[sp].auf.includes('wache');
function duelSend(){   // Kriegerinnen losschicken: gesündeste zuerst
  const c = G.colonies[0], m = DU.me, l = [], feld = feldAn(); if (flutAn() && !feld && (G.t < FL.bau || G.t+FL.marsch > FL.angriff)) return void toast(G.t < FL.bau ? 'Angreifen geht erst nach dem Aufbauen.' : 'Zu spät für einen Angriff. Gleich kommt das Hochwasser.','rain');
  for (const sp of c.rev.deck){ const n = DU.pick[sp] || 0; if (!n || !(feldAn() ? mitteCan : duelCan)(sp)) continue; const a = c.ants.filter(x => x.sp === sp && !x.dead).sort((x,y) => y.hp/y.maxHp-x.hp/x.maxHp).slice(0,n); if (!a.length) continue;
    l.push([sp, a.length, Math.round(a.reduce((s,x) => s+x.hp/x.maxHp,0)/a.length*100)/100, Math.round(warF(sp)*(splKraft(0) ? RAUB.dmg : 1)*100)/100]); for (const x of a){ dropBrood(c,x); x.dead = true; } c.ants = c.ants.filter(x => !x.dead); }
  if (!l.length) return; m.nr = (m.nr || 0)+1; const wz = flutAn() ? FL.marsch : marsch(splKraft(1) || raubHinten()); m.out = [...m.out, {id:m.nr, r:m.r, w:wz, l, ...(flutAn() && feld ? {feld:1} : {})}].slice(-6); DU.pick = {}; duelPush(); closeModal(); const n = l.reduce((s,e) => s+e[1],0); if (feld){ setView('mitte'); toast(n+(n > 1 ? ' Ameisen laufen' : ' Ameise läuft')+' aufs Schlachtfeld.','good'); } else toast(n+(n > 1 ? ' Kriegerinnen sind' : ' Kriegerin ist')+' unterwegs. Ankunft in '+sek(wz)+' Sekunden.','good'); sfx('thud',.5);
}
const nestBits = c => { const o = new Uint8Array(NW*NH/8+1|0); c.nest.t.forEach((v,i) => { if (v === 0) o[i>>3] |= 1<<(i&7); }); return btoa(String.fromCharCode(...o)); };
function duelStep(c,dt){   // läuft im Simulationsschritt
  const g = G, R = c.rev, m = DU.me; if (!m || !DU.play) return;
  for (const w of DU.inc) if (!w.in && g.t >= w.at){ w.in = true; w.k = w.d = 0; let i = 0; const da = wDa(c) || DU.mo === 1; w.drin = !da; for (const [sp,n,h,f=1] of w.l) for (let k=0;k<n;k++){ const hp = NATUR[sp].hp*TUNE_D.hp*f; const u = {k:'a_'+sp, T:0, hp:hp*h, maxHp:hp, f, at:w, inn:{i:ENT0(), j:ENT0(), t:1}, cd:0, ph:rnd()*6, loot:0, stun:i++*.35*TUNE_D.gap, ven:0}; if (da) trRein(c,u,i); else R.inv.push(u); } toast(DU.peer.name+(da ? 's Kriegerinnen stehen vor deinem Nest!' : 's Kriegerinnen sind im Nest!'),'danger'); alarm(da ? 'now' : 'nest'); }
  trStep(c,dt);
  if (g.steps%15 === 0) for (const w of DU.inc) if (w.in && !w.done && !R.inv.some(u => u.at === w) && !(R.tr || []).some(u => u.at === w)){ w.done = true; m.res = [...m.res, {id:w.id, r:m.r, k:w.k, d:Math.round(w.d/c.maxHp*100), n:nestBits(c), q:[c.chambers[0].gx,c.chambers[0].gy]}].slice(-6); toast(DU.mo === 1 ? 'Der Raubzug ist vorbei.' : 'Angriff abgewehrt!','good'); duelPush(); }
  if (DU.mo === 1) raubStep(c,dt); else if (DU.mo === 5) belStep(dt); else if (DU.mo){ if (DU.mo === 4) flutStep(c,dt); if (DU.play) mitteStep(c,dt); } if (!DU.play) return;
  if (!DU.mo && g.t > DUEL_ENG){ if (!DU.hunger){ DU.hunger = true; toast('Dürre! Beide Königinnen verlieren jetzt Leben. Wer mehr übrig hat, gewinnt.','danger'); alarm('soon'); } c.hp -= c.maxHp*DUEL_DUERRE*dt; }
}
function duelTick(){   // Uhr statt Bildrate: beide Spiele laufen gleich schnell, auch nach kurzem Wegwischen der App
  if (!duelOn()) return; const soll = (Date.now()-DU.t0)/1000*TEMPO; for (let n=0; G.t < soll && n < 90 && duelOn(); n++) step(STEP);
}
setInterval(() => { try {
  if (document.hidden && duelOn()) duelTick(); if (!DU.me) return;
  if (duelOn()){ const c = G.colonies[0]; Object.assign(DU.me, {hp:Math.max(0,Math.round(c.hp/c.maxHp*100)), pop:c.ants.length, qs:qSt(c), t:Math.round(G.t)}); }
  else if (!DU.play && ($('menu').hidden || page() !== 'duel')){ DU.me.ready = 0; if ($('menu').hidden) DU.auto = 0; }
  duelPush(); duelSync();
  if (DU.auto && DU.phase === 'lobby' && !DU.play){ if (Date.now() > DU.auto){ DU.auto = 0; if (deckOk(DU.ka ? DU.me.deck : duelDeck()) && (DU.n < 10 || duel10())){ DU.me.ready = 1; duelPush(); } } renderDuel(); }
  if (DU.peer){ const s = (Date.now()-DU.seen)/1000; if (s > 8 !== DU.lost){ DU.lost = s > 8; renderDuel(); } if (s > 60){ if (DU.play){ DU.flucht = G.t >= 120 && !!DU.net && (!DU.net.da || DU.net.da()) && !document.hidden; duelEnd(DU.flucht ? 'win' : 'weg'); } else duelClose('Die andere Seite ist nicht mehr da.'); } }
} catch(e){ dbgError(e,'duell'); } }, 1000);
const stk = () => { const p = DU.peer, m = DU.me, av = l => l && l.length ? l.reduce((a,b) => a+b,0)/l.length : 1; return p && m ? av(p.lv)-av(m.lv) : 0; };
function duelEnd(how){   // how: win, lose, weg
  const g = G, c = g.colonies[0], m = DU.me; if (!DU.play) return; DU.play = false; g.over = true; BAU.futter = 3; closeModal();
  if (how === 'lose' && DU.peer && DU.peer.over && DU.peer.over.r === m.r) how = 'draw';
  if (how !== 'win' && how !== 'weg') m.over = {r:m.r}; m.r++; m.ready = 0; if (DU.net) duelPush();
  dayRoll(); if (how !== 'weg' && g.t > 120){ frDuell(DU.peer); misAdd('duel',1); saveNek(); if (how === 'win'){ tat('duell'); achHeil(); } }
  if (DU.mo === 1 && how === 'win' && m.fin && m.fin.n === 6) tat('raub');
  const who = DU.peer ? DU.peer.name : 'Gegner';
  $('endTitle').textContent = {win:'Sieg gegen '+who+'!', lose:who+' gewinnt', draw:'Unentschieden', weg:'Verbindung verloren'}[how];
  $('endSub').textContent = {win:'Die gegnerische Königin ist gefallen.', lose:'Deine Königin ist gefallen. '+(stk() > 0 ? 'Die andere Seite hatte stärkere Karten. In der Geschichte steigst du im Rang auf und verbesserst deine Karten.' : 'Ein längerer Weg und mehr Wachen halten Angreifer auf.'), draw:'Beide Königinnen sind gefallen.', weg:who+' war über eine Minute nicht erreichbar. Das Duell zählt nicht.'}[how];
  { const weg0 = how === 'win' && DU.peer && DU.peer.hp > 0; if (!DU.mo && (weg0 || how === 'lose' && c.hp > 0)) $('endSub').textContent = weg0 ? who+' hat aufgegeben.' : 'Du hast aufgegeben.'; }
  if (DU.mo > 1 && how !== 'weg'){ const ok = G.mi && (G.mi.bel ? !DU.quit && belVoll() : G.mi.T && G.mi.T.e); $('endSub').textContent = ok ? miText(how) : how === 'lose' && !DU.quit && G.fl && G.fl.ertr && c.hp <= 0 ? 'Deine Königin ist im Nest ertrunken.' : DU.quit && how === 'lose' ? 'Du hast aufgegeben.' : how === 'win' ? who+(DU.peer.hp > 0 ? ' hat aufgegeben.' : 's Königin ist gefallen.') : 'Deine Königin ist gefallen.'; }
  if (DU.mo === 1 && how !== 'weg'){ const a = m.fin ? m.fin.n : splHab().length, b = m.fin && DU.peer.fin ? DU.peer.fin.n : DU.peer.spl.length, tot = c.hp <= 0 || how === 'win' && DU.peer.over && DU.peer.over.r === m.r-1 && a < 6 && !m.fin; $('endSub').textContent = tot || DU.quit && how === 'lose' ? (how === 'win' ? who+(DU.peer.hp > 0 ? ' hat aufgegeben.' : 's Königin ist gefallen.') : c.hp <= 0 ? 'Deine Königin ist gefallen.' : 'Du hast aufgegeben.') : `Splitter am Ende: du ${a}, ${who} ${b}.`; }
  if (DU.flucht) $('endSub').textContent = who+' hat die Verbindung verlassen. Der Sieg zählt für dich.';
  { const r = how === 'weg' || g.t < 120 ? null : expPlus(how === 'win' ? EXPT.duell : EXPT.niederlage,0,true); $('endExp').innerHTML = r ? `<div class="expb"><b>Volkslevel ${r.bis}</b><i><u style="--a:0%;--b:${Math.round(expTeil()*100)}%"></u></i><span>${cards.vl < VL_MAX ? '+'+r.exp+' EXP' : ''}</span></div>${r.bis > r.von ? `<p class="auf">Aufgestiegen!${r.neu.length ? ' Neu: '+r.neu.join(', ') : ''}</p>` : ''}` : ''; }
  $('endStars').innerHTML = ''; endZahlen(c.st.gathered,c.st.born,c.st.kills,c.nest.dug); if (G.mi && G.mi.bel && how !== 'weg') belZahlen();
  if (how === 'weg' || DU.flucht) duelClose(DU.flucht ? '' : 'Die Verbindung ging verloren.');
  $('btnMenu').hidden = false; $('btnAgain').textContent = how === 'weg' || DU.flucht ? 'Neues Duell' : 'Revanche'; endAction = () => { $('end').hidden = true; showMenu('duel'); }; const hw = (how === 'win' || how === 'lose') && hofSagt(how === 'win' ? 'sieg' : 'niederlage',2500); const g0 = G; const p0 = DU.peer, kc = p0 && !(G.fl && G.fl.ertr) && (how === 'win' && p0.hp <= 0 ? {k:cards.ka, v:{q:p0.kq,st:p0.qs,e:p0.qe}, w:{q:c.qKey,st:qSt(c),e:c.qe || ''}} : how === 'lose' && c.hp <= 0 ? {k:p0.kc, v:{q:c.qKey,st:qSt(c),e:c.qe || ''}, w:{q:p0.kq,st:p0.qs,e:p0.qe}} : null);   // immer die Killcam der Siegerin, auch wenn die andere Seite sie nicht besitzt
  if (kc) kcBau(kc.k,kc.v,kc.w);   // 3D-Killcam schon in der Pause davor aufbauen
  setTimeout(() => { if (G !== g0) return; const fertig = () => { if (G !== g0) return; hofStill(); $('end').hidden = false; }; if (kc){ hofStill(); kcSpiel(kc.k,kc.v,kc.w,fertig); } else fertig(); }, kc ? 900 : hw ? 2400 : 700);
}

// ---------- Anzeige ----------
const duelInfo = () => { if (DU.mo > 1) return G.mi ? mitteInfo() : ''; if (DU.mo && G.spl) return raubInfo(); const p = DU.peer, w = DU.inc.find(w => !w.in); return `<span>${esc(p ? p.name : '')}: Königin <b>${p ? p.hp : 0} %</b> · ${p ? p.pop : 0} Ameisen</span>${DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : ''}${w ? `<span class="a">Angriff in ${Math.max(0,Math.ceil((w.at-G.t)/TEMPO))} s</span>` : ''}`; };
const kcs = (l,lv) => `<div class="slots ${l.length > 5 ? 'zehn' : ''}">${l.map((k,i) => `<span class="kc pa ${kBild(k)} r${NATUR[k].r}" style="--rc:${RAR[NATUR[k].r].c}">${tierL(k,lv[i],{alt:l.length > 5 ? SPECIES[k].n : ''})}<b>${kartenName(k,spName(k))}</b>${pkt(lv[i])}${grZ(k)}</span>`).join('')}</div>`;
function hugBild(cv,q,st,e){   // Hügel und Königin des Gegners
  const x = cv.getContext('2d'), H = H7(), W = cv.width, h = cv.height, k = h/(NB*2.7), b = hugArt(q); if (!H) return; const g = x.createLinearGradient(0,0,0,h); H.HIMMEL[b].forEach((c,i) => g.addColorStop(i,c)); x.fillStyle = g; x.fillRect(0,0,W,h); x.fillStyle = '#5e3a22'; x.fillRect(0,h*.88,W,h);
  x.save(); x.translate(W*.36-((NW>>1)+.5)*NB*k,h*.9); x.scale(k,k); x.lineCap = x.lineJoin = 'round'; try { H.seite[b](x,{i:0},40); } catch(e){} x.restore(); const B = koenBild(q,st,360,e), w = 170; x.drawImage(B,W-w-2,h-w*B.height/B.width+4,w,w*B.height/B.width);
}
function renderSend(){
  const feld = feldAn(), zu = flutAn() && !feld && G.t < FL.bau; $('dsT').textContent = feld ? 'Aufs Feld schicken' : DU.mo === 1 ? 'Raubzug' : 'Angriff';
  const c = G.colonies[0], sum = Object.values(DU.pick).reduce((s,v) => s+v,0), f = c.rev.deck.filter(feld ? mitteCan : duelCan);
  $('dsBody').innerHTML = `<div class="spyb"><canvas id="spyH" width="416" height="150"></canvas><p class="spyq"><b>${QUEENS[DU.peer.kq].n}</b> ${QST[DU.peer.qs-1]}</p><canvas id="spy" ${DU.spy ? '' : 'hidden'} width="${NW*8}" height="${NH*8}"></canvas><p>${feld ? 'Im Feld haben je Seite '+(DU.mo === 4 ? FL.platz : MI.max)+' Ameisen Platz. Weitere warten und rücken nach.' : DU.spy ? 'Nest von '+esc(DU.peer.name)+' beim letzten Angriff' : 'Nach deinem ersten Angriff siehst du hier das gegnerische Nest.'}</p></div>
    <div class="sendl">${f.length ? f.map(sp => { const n = rvPop(c,sp), k = DU.pick[sp] = Math.min(DU.pick[sp] || 0, n); return `<div class="srow">${tierL(sp)}<p><b>${SPECIES[sp].n}</b><small>${n} im Volk</small></p><button data-ds="-5" data-sp="${sp}" ${k ? '' : 'disabled'}>−5</button><b class="cnt">${k}</b><button data-ds="5" data-sp="${sp}" ${k < n ? '' : 'disabled'}>+5</button></div>`; }).join('') : '<p>In deinem Deck ist keine Art, die kämpft.</p>'}
    <p class="hinw">${zu ? 'Erst aufbauen. Angreifen geht in '+sek(FL.bau-G.t)+' Sekunden.' : DU.mo === 4 && feld ? 'Kriegerinnen schützen die Königin und die Larven oder fangen die Trägerinnen des Gegners ab.' : DU.mo > 1 && DU.mo < 4 ? DU.mo === 2 ? 'Arbeiterinnen ziehen am stärksten, Kriegerinnen halten den Gegner vom Ei fern.' : 'Kriegerinnen jagen die Trägerin. Wer die Krone trägt, kann nicht beißen und läuft langsamer.' : DU.mo === 1 ? 'Räuberinnen holen Splitter und laufen damit heim. Solange fehlen sie in deiner Verteidigung.' : 'Wer losläuft, kommt nicht zurück und fehlt in deiner Verteidigung.'}</p><button class="go" data-ds="go" ${sum && !zu ? '' : 'disabled'}>${sum ? sum+' losschicken' : 'Losschicken'}</button><button class="go ghost" data-ds="quit">${DU.quit ? 'Wirklich aufgeben?' : 'Duell aufgeben'}</button></div>`;
  hugBild($('spyH'),DU.peer.kq,DU.peer.qs,DU.peer.qe); const x = $('spy').getContext('2d'); x.fillStyle = '#4a3322'; x.fillRect(0,0,NW*8,NH*8);
  if (DU.spy) try { const b = atob(DU.spy.n); x.fillStyle = '#d8b98a'; x.fill(fieldPath((X,Y) => Y < 0 ? X === NW>>1 : inNest(X,Y) && !!(b.charCodeAt(nIdx(X,Y)>>3)>>(nIdx(X,Y)&7)&1), 8)); x.fillStyle = '#ffcf4a'; x.beginPath(); x.arc((DU.spy.q[0]+1)*8,(DU.spy.q[1]+1)*8,9,0,6.283); x.fill(); } catch(e){}
}
function openSend(){ DU.quit = false; openModal('dsheet'); renderSend(); }
$('btnDuel').addEventListener('click', () => duelOn() && openSend());
$('dsBody').addEventListener('click', e => { const b = e.target.closest('[data-ds]'); if (!b || b.disabled || !duelOn()) return; const d = b.dataset.ds;
  if (d === 'go') return duelSend(); if (d === 'quit'){ if (DU.quit) return duelEnd('lose'); DU.quit = true; } else DU.pick[b.dataset.sp] = Math.max(0, Math.min(rvPop(G.colonies[0],b.dataset.sp), (DU.pick[b.dataset.sp] || 0)+(+d))); renderSend(); });

const ddWarn = d => !deckOk(d) ? 'Dein Duell-Deck braucht eine Art, die sammelt, und eine, die gräbt.' : !d.some(k => duelCan(k) && (!duelMitte() || mitteCan(k))) ? 'Ohne kämpfende Art kannst du nicht angreifen.' : duelMitte() && d.some(isW) ? 'Verteidigerinnen bleiben im Nest. Sie können hier nicht aufs Feld.' : '';
function renderDDeck(){   // Seite „Duell-Deck“: gleiche Bedienung wie das Deck vor einem Level
  if (page() !== 'ddeck') return; const n = DU.n, d = duelDeck(), full = d.length >= n, Q = cards.queen, rest = Object.keys(NATUR).filter(k => cards.c[k] && !d.includes(k));
  $('ddN').textContent = d.length+' von '+n+' Karten'; $('ddWarn').textContent = ddWarn(d); $('ddNow').className = 'slots'+(n > 5 ? ' eng' : ''); $('ddNow').style.setProperty('--n', Math.ceil(n/2));
  setze($('ddNow'),`<button class="kc qslot" data-go="queen" data-id="queen" style="--rc:${QUEENS[Q].c}">${koenL(Q)}<b>${QUEENS[Q].n}</b><small>Ändern</small></button>`+Array.from({length:n},(_,j) => d[j] ? kcard(d[j],`data-dd="${d[j]}"`) : '<div class="kc empty"><b>Frei</b></div>').join(''));
  $('ddL').textContent = !full && zuVollD(d,n) && rest.some(zuBes) ? 'Höchstens '+ZU.deck[n > 5 ? 10 : 5]+' gekreuzte oder mutierte Arten im Duell' : !rest.length ? 'Alle deine Karten sind im Duell-Deck' : full ? 'Zum Tauschen zuerst oben eine Karte antippen' : 'Antippen, um eine Art ins Duell-Deck zu nehmen';
  setze($('ddStrip'),rest.map(k => kcard(k,`data-dd="${k}" ${full || zuBes(k) && zuVollD(d,n) ? 'disabled' : ''}`)).join(''));
}
for (const id of ['ddNow','ddStrip']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-dd]'); if (!b || b.disabled) return; const k = b.dataset.dd; kartenZug($('ddNow').parentNode,k,() => { const d = duelDeck().slice(), i = d.indexOf(k); if (i >= 0) d.splice(i,1); else if (d.length < DU.n && !(zuBes(k) && zuVollD(d,DU.n))) d.push(k); cards.duel[DU.n] = d; saveCards(); duelPush(); renderDDeck(); }); });
let duelH = '';
function renderDuel(){
  const el = $('duelBody'); if (!el || $('menu').hidden || page() !== 'duel') return; const er = DU.err ? `<p class="warn">${esc(DU.err)}</p>` : '', p = DU.peer, m = DU.me;
  const share = `<div class="two2"><button class="go" data-du="copy" ${DU.code ? '' : 'disabled'}>${DU.code ? navigator.share ? 'Teilen' : 'Kopieren' : 'Wird erstellt …'}</button><button class="go ghost" data-du="end">Abbrechen</button></div>`; let h;
  if (DU.phase === 'start' && !DU.me) DU.n = duelWahl(); const d0 = duelDeck(), zf = duelKa() === 1, ok0 = zf || deckOk(d0), kf0 = zf || d0.some(duelCan), zu0 = ok0 ? '' : 'disabled'; if (DU.phase === 'start'){ DU.mo = duelMo(); DU.ka = duelKa(); }
  if (DU.phase === 'start') h = DU.room === undefined ? '<div class="mid"><p>Verbindung wird vorbereitet …</p></div>' : `<div class="bu dst">
    <div class="mos" role="group" aria-label="Art des Duells">${MODI.map(({n,ab},i) => `<button class="mo" data-mo="${i}" aria-pressed="${DU.mo === i}" ${!modusFrei(i) ? 'disabled' : ''}><i class="tu t-tab_${DU.mo === i ? 'an' : 'aus'}"></i><b>${n}</b>${!modusFrei(i) ? `<small>ab Level ${ab}</small>` : ''}</button>`).join('')}</div>
    ${tuB('stufe_flach',28,206,336,42)}${tuB('stufe_grau',484,206,324,42)}<span class="w dq" style="${tuP(56,20,284,197)}">${koenL(cards.queen)}</span><span class="w dq geg" style="${tuP(514,20,284,197)}">${koenL('warrior',5)}</span>${tuW('?',668,136,70,'go2')}
    ${tuW('Du',54,28,24)}${tuW('Gegner',762,28,24)}<input id="duN" maxlength="14" autocomplete="off" value="${esc(settings.duelName || '')}" placeholder="Dein Name" aria-label="Dein Name, für andere sichtbar">
    ${tuW('gegen',424,104,40,'go2 schr')}${DU.mo ? `<span class="w spr" style="${tuP(388,128,76,40)}">${DU.mo === 4 ? sym('welle').replace('class="sy"','class="sy spl"') : DU.mo === 5 ? `<img class="spl" src="${belPng('tor')}" alt="">` : DU.mo > 1 ? `<img class="spl" src="${ASSETS[DU.mo === 2 ? 'm_urei' : 'm_krone']}" alt="">` : splB(1,'k')+splB(0)+splB(2,'k')}</span>` : ''}${ok0 && kf0 ? tuB('ant_wut',372,168,58,43)+tuB('ant_blau',426,168,58,43,'transform:scaleX(-1)') : ''}
    ${tuW(ok0 && kf0 ? MODI[DU.mo].t : ddWarn(d0),424,ok0 && kf0 ? 236 : 210,12.5,'kl'+(ok0 && kf0 ? '' : ' rot2'),118)}${DU.err ? `<p class="warn w" style="${tuP(300,-2,250,40)}">${esc(DU.err)}</p>` : ''}
    ${['Eigene Karten','Zufallskarten'].map((t,i) => `<button class="w dn" data-ka="${i}" aria-pressed="${DU.ka === i}" style="${tuP([38,200][i],206,156,41)}">${preis(t,0,1,154,38,15.5,DU.ka === i ? 'gelb' : 'grau',[-1,1.2][i])}</button>`).join('')}
    ${zf ? `<span class="w ddk" style="${tuP(14,244,DU.n > 5 ? 250 : 246,82)}">${tuB('schnur',0,4,250,14)}${Array.from({length:DU.n},(_,i) => `<span class="sk" style="--x:${DU.n > 5 ? 2+i*24 : 4+i*48};--y:${12+i%2*3};--d:${[-3,2,-1.5,3,-2][i%5]}deg"><span class="pk tu ${kBild('lasius')} zfk" style="--kw:${DU.n > 5 ? 40 : 44}"><b>?</b></span></span>`).join('')}</span>` : ''}<button class="w ddk" ${zf ? 'hidden' : ''} data-go="ddeck" aria-label="Duell-Deck ändern" style="${tuP(14,244,DU.n > 5 ? 250 : 246,82)}">${tuB('schnur',0,4,250,14)}${d0.slice(0,DU.n).map((k,i) => `<span class="sk" style="--x:${DU.n > 5 ? 2+i*24 : 4+i*48};--y:${12+i%2*3};--d:${[-3,2,-1.5,3,-2][i%5]}deg">${pappe(k,DU.n > 5 ? 40 : 44)}</span>`).join('')}${d0.length < DU.n ? `<span class="plus" style="--x:${DU.n > 5 ? 20+d0.length*24 : 6+d0.length*48}">+</span>` : ''}</button>
    ${[5,10].map((n,i) => { const zu = n > 5 && !duel10(); return `<button class="w dn" data-dn="${n}" aria-pressed="${DU.n === n}" ${zu ? 'disabled' : ''} style="${tuP(270,[246,287][i],122,41)}">${preis(zu ? '10 ab Level '+PLATZ[5] : n+' Karten',0,1,120,38,zu ? 12.5 : 16,DU.n === n ? 'gelb' : 'grau',[-1.5,1][i])}</button>`; }).join('')}
    <button class="w brt gross" data-du="welt" ${zu0} style="${tuP(396,254,222,64)}">${tuB('brett_gelb',0,0,222,64)}${tuW('Gegner suchen',108,29,24,'du')}</button>
    ${DU.code2 ? `<span class="w codeF" style="${tuP(622,256,208,60)}">${tuB('brett_blau',0,0,208,60)}<input id="duC" placeholder="Code" aria-label="Code vom Freund" autocomplete="off"><button data-du="join" ${zu0}>Los</button></span>` : [['ueben','Üben','orange',622,68],['host','Einladen','gruen',689,80],['code','Code','blau',768,66]].map(([a,t,f,x,w],i) => `<button class="w brt" data-du="${a}" ${a === 'code' ? '' : zu0} style="${tuP(x,262+i%2*2,w,50)}">${tuB('brett_'+f,0,0,w,50,'background-size:100% 100%')}${tuW(t,w/2-1,23,15,'du')}</button>`).join('')}</div>`;
  else if (DU.phase === 'welt'){ const n = [...W.seen.values()].filter(x => !x.m).length, sek = Math.floor((Date.now()-W.seit)/1000); h = `<div class="mid"><div class="such">${juwel(PACK[4])}</div><h3>${W.net ? 'Suche Gegner …' : 'Verbinde …'}</h3><p>${sek < 25 ? 'Du triffst nur auf jemanden, der etwa so weit ist wie du.' : n ? 'Es suchen andere, aber niemand ist etwa so weit wie du. Warte noch etwas oder übe gegen den Computer.' : 'Gerade sucht sonst niemand. Du kannst warten oder gegen den Computer üben.'}</p><div class="two2"><button class="go ghost" data-du="end">Abbrechen</button>${sek < 25 ? '' : '<button class="go" data-du="ueben">Üben</button>'}</div></div>`; }
  else if (DU.phase === 'found') h = `<div class="mid"><div class="such">${juwel(PACK[4])}</div><h3>Gegner gefunden</h3><p>Verbinde …</p><button class="go ghost" data-du="end">Abbrechen</button></div>`;
  else if (DU.phase === 'wait') h = `<div class="mid"><p>Dein Freund öffnet dasselbe Spiel, tippt auf „Duell“ und gibt diesen Code ein:</p><div class="dcode">${DU.code || '…'}</div><p>Warte auf deinen Freund …</p>${er}<button class="go ghost" data-du="end">Abbrechen</button></div>`;
  else if (DU.phase === 'search') h = `<div class="mid"><p>Suche Duell ${esc(DU.code)} …</p><p>Wenn sich nichts tut, prüfe den Code. Dein Freund muss die Seite offen lassen.</p><button class="go ghost" data-du="end">Abbrechen</button></div>`;
  else if (DU.phase === 'invite') h = `<div class="mid"><p><b>1.</b> Schicke diese Einladung an deinen Freund, zum Beispiel per Messenger.</p><textarea readonly rows="2">${DU.code}</textarea>${share}<p><b>2.</b> Füge seine Antwort hier ein. Lass die Seite so lange offen.</p><div class="inl"><input id="duC" placeholder="Antwort einfügen" autocomplete="off"><button class="go" data-du="ans">Verbinden</button></div>${er}</div>`;
  else if (DU.phase === 'answer') h = `<div class="mid"><p>Fast fertig: Schicke diese Antwort an deinen Freund zurück und lass die Seite offen.</p><textarea readonly rows="3">${DU.code}</textarea>${share}<p>Sobald er sie einfügt, seid ihr verbunden.</p></div>`;
  else { const zk = DU.ka === 1, d = zk ? m.deck : duelDeck(), ok = deckOk(d), kf = d.some(duelCan), alt = p.v !== DUEL_V, rz = !modusFrei(m.mo), gr = m.n > 5 && !duel10() || rz, rest = DU.auto ? Math.max(0,Math.ceil((DU.auto-Date.now())/1000)) : 0;
    h = `<div class="duo"><div class="side"><h3>${esc(duelName())} <small>Rang ${cards.rang}</small></h3>${kcs(d,zk ? m.lv : d.map(cardLv))}<p class="${ok && kf && !gr ? '' : 'warn'}">${rz ? 'Diese Spielart heißt '+MODI[m.mo].n+'. Du öffnest sie mit Level '+MODI[m.mo].ab+'.' : gr ? 'Dieses Duell läuft mit 10 Karten. Dafür brauchst du 10 Plätze, die hast du nach Level '+PLATZ[5]+'.' : zk ? 'Zufallskarten: Ihr habt beide gleich seltene Arten in derselben Stufe und dieselbe Königin: '+QUEENS[m.kq].n+'.' : ddWarn(d)}</p>${zk ? '' : '<button class="go ghost" data-go="ddeck">Duell-Deck ändern</button>'}</div>
      <div class="side"><h3>${esc(p.name)} <small>Rang ${p.rang}</small></h3>${kcs(p.deck,p.lv)}<p>${alt ? 'Ihr habt verschiedene Spielversionen. Ladet beide die Seite neu.' : DU.lost ? 'Verbindung unterbrochen …' : m.pc ? 'Übung: Dein Gegner ist der Computer.' : p.ready ? 'Ist bereit.' : 'Bereitet sich vor …'}</p><button class="go" data-du="ready" ${ok && !alt && !gr ? '' : 'disabled'}>${m.ready ? 'Warte auf '+esc(p.name)+' …' : rest && ok ? 'Start in '+rest : 'Bereit'}</button><button class="go ghost" data-du="end">Verlassen</button></div></div>`; }
  if (h === duelH && el.firstChild) return; duelH = h; el.classList.toggle('frei',DU.phase === 'start');
  const f = document.activeElement, id = f && f.id, val = id === 'duN' || id === 'duC' ? f.value : null; el.innerHTML = h; if (val !== null && $(id)){ $(id).value = val; $(id).focus(); }
}
$('duelBody').addEventListener('input', e => { if (e.target.id === 'duN'){ settings.duelName = e.target.value.slice(0,14); saveSettings(); } });
$('duelBody').addEventListener('click', async e => { const g = e.target.closest('[data-dn]'); if (g && !g.disabled && DU.phase === 'start'){ settings.duelN = +g.dataset.dn; saveSettings(); DU.n = duelWahl(); return renderDuel(); } const z = e.target.closest('[data-ka]'); if (z && DU.phase === 'start'){ settings.duelKa = +z.dataset.ka; saveSettings(); DU.ka = duelKa(); return renderDuel(); } const o = e.target.closest('[data-mo]'); if (o && !o.disabled && DU.phase === 'start'){ settings.duelMo = +o.dataset.mo; saveSettings(); DU.mo = duelMo(); return renderDuel(); } const b = e.target.closest('[data-du]'); if (!b || b.disabled) return; const a = b.dataset.du, v = $('duC') ? $('duC').value : '';
  if (a === 'code'){ DU.code2 = 1; renderDuel(); return $('duC') && $('duC').focus(); } if (a === 'welt') weltSuche(); else if (a === 'ueben'){ duelClose(); duelUeben(); } else if (a === 'host') duelHost(); else if (a === 'join') duelJoin(v); else if (a === 'ans') duelAnswer(v); else if (a === 'end') duelClose();
  else if (a === 'ready'){ DU.auto = 0; DU.me.ready = DU.me.ready ? 0 : 1; duelPush(); renderDuel(); duelSync(); }
  else if (a === 'copy'){ try { if (navigator.share) await navigator.share({text:DU.code}); else { await navigator.clipboard.writeText(DU.code); b.textContent = 'Kopiert'; } } catch(x){ const t = $('duelBody').querySelector('textarea'); t.focus(); t.select(); b.textContent = 'Markiert: jetzt kopieren'; } } });
setInterval(() => { if (DU.phase === 'welt') renderDuel(); }, 1000);
