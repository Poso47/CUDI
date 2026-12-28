// ---------- Testmenü: gezielt an jede Stelle des Spiels springen ----------
// Vor der öffentlichen Veröffentlichung TESTMENUE auf false setzen, dann ist nichts davon zu sehen.
// Der echte Spielstand wird beim ersten Test gesichert (Schlüssel TKEY, auch im Speicher) und kommt mit einem Tipp zurück.
const TESTMENUE = true, TKEY = 'ar-testsicherung.v1';
const TM = {alt:store.get(TKEY), tab:'level', stand:0, karten:1};
const tmAn = () => TESTMENUE && (!navigator.webdriver || /[?&#]testmenue/.test(location.href));
const tmKopie = o => JSON.parse(JSON.stringify(o)), tmFuell = (o,n) => { for (const k in o) delete o[k]; Object.assign(o,tmKopie(n)); };
function tmSichern(){   // nur beim ersten Test, danach bleibt die Sicherung unangetastet
  if (TM.alt) return; if (G && !G.demo && !duelOn()) saveGame();
  TM.alt = {cards:tmKopie(cards), settings:tmKopie(settings), nek:tmKopie(NEK), tat:tmKopie(TAT), ach:tmKopie(achDone), el:store.get(EL.key), elw:store.get(EL.wkey), elb:store.get(EL.bkey), spiel:store.get(SAVE_KEY), bak:store.get(SAVE_BAK)};
  if (!store.set(TKEY,TM.alt)) toast('Achtung: Die Sicherung hält nur, solange das Spiel offen ist.','danger');
}
function tmZurueck(){
  const A = TM.alt; if (!A) return; tmFilmZu(); if (duelOn()) duelClose(); closeModal();
  tmFuell(cards,A.cards); tmFuell(settings,A.settings); tmFuell(NEK,A.nek); tmFuell(TAT,A.tat); tmFuell(achDone,A.ach);
  saveCards(); saveSettings(); saveNek(); tatT.save(); store.set('ameisenreich.ach',achDone);
  TM.alt = null; $('end').hidden = true; showMenu();   // erst das Menü zeigen: es speichert nichts mehr aus dem Test
  if (A.el) store.set(EL.key,A.el); else store.del(EL.key); if (A.elw) store.set(EL.wkey,A.elw); else store.del(EL.wkey); if (A.elb) store.set(EL.bkey,A.elb); else store.del(EL.bkey);
  if (A.spiel) store.set(SAVE_KEY,A.spiel); else store.del(SAVE_KEY); if (A.bak) store.set(SAVE_BAK,A.bak); else store.del(SAVE_BAK);
  store.del(TKEY); syncMenu(); tmKnopf(); toast('Dein eigener Spielstand ist wieder da.','good');
}
// ---- Spielstand wie bei einem Spieler, der n Level geschafft hat
const tmRein = k => !isZ(k) && !isG(k) && !isK(k);
function tmDeck(){ const c = Object.keys(cards.c).filter(k => cards.c[k] && NATUR[k]), H = HAUPT.filter(k => cards.c[k]).reverse(), z = c.filter(isZ)[0], w = c.filter(k => isW(k) && !H.includes(k))[0];
  const sp = rvn() >= 8 ? c.find(k => tmRein(k) && gruppe(k) === 'spa') : null; return [...new Set(['lasius','flavus',H[0],'rufa',z,sp,'campo',H[1],w,...H.slice(2),...c.filter(tmRein)].filter(k => k && cards.c[k]))].slice(0,rvn()); }
function tmStand(n){
  tmSichern(); const v2 = cards.v2; tmFuell(cards,CARDS0()); cards.v2 = v2 || 1; n = Math.max(0,Math.min(STORY.length,n)); cards.won = n; cards.vl = Math.min(VL_MAX,n+1);
  for (let i=0;i<n;i++){ const L = STORY[i]; for (const k of [].concat(L.gibt || [])) cards.c[k] = 1; if (L.rang) cards.rang = Math.max(cards.rang,L.rang); cards.st[i] = 3; }
  const alle = Object.keys(NATUR).filter(k => tmRein(k) && !HAUPT.includes(k)).sort((a,b) => NATUR[a].r-NATUR[b].r); if (n > 1) for (const k of alle.slice(0,Math.ceil(alle.length*Math.min(1,.2+n/45)))) cards.c[k] = cards.c[k] || 1;
  if (n >= ZAB) for (const k of ZAHM_KEYS.filter((k,i) => i%Math.max(1,Math.round(30/(n-ZAB+2))) === 0)) cards.c[k] = 1;
  for (const k in cards.c) cards.c[k] = 1+Math.floor(Math.max(0,n-3)*.28);
  cards.kq = Object.keys(RQ).filter(k => RQ[k].ab <= cards.vl); cards.auf = Object.keys(AUFAB).filter(k => aufAb(k,n)); if (n >= 25) cards.erb = [30,18,8,3];
  cards.deck = tmDeck(); settings.gs = undefined; settings.fuehr = 0; settings.story = Math.min(n,STORY.length-1); if (n) nStand(); saveCards(); saveSettings();
}
// ---- Fertiges Nest: 0 = wie im Spiel, 1 = halb gebaut, 2 = groß. Gänge auf festen Höhen, darunter je vier Räume zu 4 × 2 Blöcken
function tmNest(c,gross){
  if (!gross) return; c.rev.zug = null; for (const a of c.ants) a.zug = null; const N = c.nest, R = c.rev, cx = NW>>1, F = R.deck.filter(isR).slice(0,gross > 1 ? 9 : 2);
  const Z = gross > 1 ? ['lager','brut','brut','lager',...F] : ['lager','brut',...F], reihen = Math.ceil(Z.length/4), SX = [cx+3,cx-6,cx+8,cx-11], auf = (x,y) => { const i = nIdx(x,y); N.t[i] = 0; N.mk[i] = 0; if (N.it) N.it[i] = 0; return i; };
  R.solo = 0; R.sawQ = true; for (let y=0;y<=reihen*4+2;y++) auf(cx,y); const B = [];
  Z.forEach((z,k) => { const r = ((k/4)|0)+1, y = r*4, x0 = SX[k%4], w = gross > 1 || k < 2 ? 4 : Math.max(2,Math.ceil(NATUR[z].min/2)); for (let x=Math.min(cx,x0);x<=Math.max(cx,x0+w-1);x++) auf(x,y); for (let b=1;b<3;b++) for (let a=0;a<w;a++) B.push([auf(x0+a,y+b),z]); });
  const qy = reihen*4+2; for (let y=qy;y<qy+2;y++) for (let x=cx;x<cx+2;x++) auf(x,y); N.ver++; R.mv++;
  const m = moveQueen(c,cx,qy); if (m) throw Error('Testnest: '+m); R.zug = null; for (const a of c.ants) a.zug = null;
  for (const [i,z] of B) if (revBau(c,i,z,true)){ N.fit[i] = 1; R.mv++; } N.ver++; R.mv++;
  const setz = (sp,n) => { const T = zTiles(c,isR(sp) ? rvId(c,sp) : BRUT), l = T.length ? T : queenTiles(c); for (let k=rvPop(c,sp);k<n;k++) revAnt(c,sp,l[k%l.length]); };
  const V = R.deck.filter(k => !isR(k) && !isW(k)), platz = Math.floor((wCap(c)-wVoll(c))*(gross > 1 ? .9 : .6)); V.forEach(sp => setz(sp,rvPop(c,sp)+Math.max(2,Math.floor(platz/V.length/platzW(sp)))));
  for (const sp of R.deck) if (isR(sp) || isW(sp)) setz(sp,Math.ceil(rvCap(c,sp)*(gross > 1 ? .9 : .6)));
  for (const sp of R.deck) R.auto[sp] = true; c.maxHp = Math.max(c.maxHp,REV.queenHp); c.hp = c.maxHp; c.food = Math.round(revStore(c)*.8); R.qf = Math.min(c.food,60); c.mat.chit = gross > 1 ? 60 : 25;
}
function tmLevel(i,gross = TM.stand){
  tmSichern(); if (TM.karten) tmStand(i); else { const D = cards.deck.filter(k => cards.c[k] && NATUR[k]).slice(0,rvn()); cards.deck = deckOk(D) ? D : tmDeck(); }
  tmZu(); $('end').hidden = true; beginStory(i); if (gross){ tmNest(G.colonies[0],gross); settings.tippZu = true; camStart(); revHud(); } saveGame(); tmKnopf();
}
// ---- Ereignisse. Passt das laufende Level nicht, startet ein passendes mit großem Nest
const tmL = f => STORY.findIndex(f), tmSpielt = () => !!(G && !G.demo && !G.over && (G.opts.mode === 'story' || elAn()) && G.colonies[0].rev);
function tmIn(f,ok = () => true,gross = 2){ tmSichern(); const da = tmSpielt() && ok(G.cfg.story,G.opts.level) && !G.colonies[0].rev.solo; if (!da){ const i = tmL(ok); const k = TM.karten; TM.karten = 1; try { tmLevel(i,gross); } finally { TM.karten = k; } } tmZu(); f(G.colonies[0],G.cfg.story,G.colonies[0].rev); revHud(); }
function tmZeig(x,y){ setView('surface'); reveal(x,y,5); cam.x = x-VW/cam.z/2; cam.y = y-VH/cam.z/2; clampCam(); }
const tmNah = (c,a,b) => findFree(rnd,300,(x,y) => { const d = Math.hypot(x-c.x,y-c.y); return d > a && d < b; }) || edgeSpot(c);
const tmTier = (r,ph) => tmIn(c => { for (const b of G.bugs) if (b.z) b.hp = -1; G.bugs = G.bugs.filter(b => !b.z); const l = ZAHM_KEYS.filter(k => NATUR[k].r === r), b = zNeu(l[Math.random()*l.length|0]); if (!b) return toast('Kein Platz für das Tier, bitte noch einmal.');
  const p = tmNah(c,170,320); b.x = p.x; b.y = p.y; b.z.seen = true; if (ph > 1){ b.hp = b.maxHp*.12; b.z.ph = 2; b.z.rt = ZT.ruhe; } if (ph > 2){ b.z.ph = 3; b.z.wart = 0; b.z.jt = G.t+8; b.z.jag = ZT.jaeger[b.z.r]; b.hp = b.maxHp*.7; zz().duft = 20; } G.zweg = {}; tmZeig(b.x,b.y); toast(SPECIES[b.z.sp].n+', '+RAR[r].n.toLowerCase()+'.','good'); },(L,i) => i+1 >= ZAB);
const tmHp = v => tmIn(c => { c.ants.forEach((a,i) => { a.hp = Math.max(1,a.maxHp*(v || [.6,.38,.16][i%3])); }); toast('Dein ganzes Volk ist verletzt.','danger'); });
const tmWetter = (k,z,z2) => tmIn((c,L) => { const B = gbZ(c); B[z] = G.t+(z2 || 0); if (k === 'flut') B.fa = B.fw = 0; if (k === 'laub') gStep(c,STEP); },L => !!L[k]);
function tmBaue(){ tmIn(c => { const N = c.nest; let n = 0; for (let i=0;i<N.t.length;i++){ if (N.mk[i] === 1 && diggable(N.t[i])){ N.t[i] = 0; N.mk[i] = 0; n++; } } N.ver++; for (let i=0;i<N.t.length;i++) if (N.rv[i] && !N.fit[i]){ N.fit[i] = 1; delete N.pr[i]; n++; } N.ver++; c.rev.mv++; toast(n ? n+' Blöcke sind sofort fertig.' : 'Gerade ist nichts geplant. Erst graben oder bauen antippen.','good'); }); }
function tmBaustelle(){ tmIn(c => { const T = zTiles(c,BRUT).concat(zTiles(c,LAGER)).slice(0,6); T.forEach(i => { c.nest.fit[i] = 0; c.nest.pr[i] = 0; }); c.nest.ver++; c.rev.mv++; c.food = revStore(c); setView('under'); toast('Sechs Baustellen. Deine Arbeiterinnen kneten Futter in den Boden.','good'); }); }
function tmUmzug(){ tmIn(c => { const N = c.nest, cx = NW>>1; for (let y=1;y<3;y++) for (let x=cx-5;x<=cx-4;x++) N.t[nIdx(x,y)] = 0; for (let x=cx-3;x<cx;x++) N.t[nIdx(x,2)] = 0; N.ver++; c.rev.mv++; while (c.rev.brood.filter(b => b.home).length < 7) c.rev.brood.push({sp:'lasius', t:c.rev.brood.length*.1%.9, home:true, i:queenTiles(c)[2], car:null});
  c.rev.qf = Math.max(c.rev.qf,40); c.food = Math.max(c.food,60); const o = c.chambers[0].gy < 5, m = moveQueen(c,o ? cx : cx-5,o ? qTief(c) : 1); setView('under'); if (m) toast(m,'rain'); }); }
const qTief = c => { for (let y=NH-3;y>4;y--){ const f = [0,1,2,3].every(k => c.nest.t[nIdx((NW>>1)+(k&1),y+(k>>1))] === 0 && !c.nest.rv[nIdx((NW>>1)+(k&1),y+(k>>1))]); if (f) return y; } return 6; };
const tmVor = s => tmIn(() => { dbgSkip(s); toast('Vorgespult: '+Math.round(s/60)+' Minuten Spielzeit.','good'); });
const tmSeite = (n,f) => () => { tmSichern(); if (cards.won < n) tmStand(n); tmZu(); $('end').hidden = true; if (!G || !G.demo) showMenu(); f(); };
const tmGeh = (p,f) => () => { goPage('home',true); goPage(p); if (f) f(); };
const tmZucht = t => () => { goPage('zucht'); $('zuTabs').querySelectorAll('button')[t].click(); };
const tmShop = (t,e = null) => () => { shopTab = t; euroSel = e; goPage('shop'); renderShop(); };
function tmFilmZu(){ if (FILM.an()) FILM.ende(); }
function tmFilm(ab,sek,i,art){ tmSichern(); tmZu(); tmFilmZu(); if (G && !G.demo) showMenu(); FILM.start({ab, art, fertig:() => showMenu()}); FILM.laden().then(() => setTimeout(() => { if (FILM.an()) FILM.zeit(sek || 0,i); },60)); }
const tmSzene = (teil,i) => FILM.TEILE[teil].slice(0,i).reduce((s,z) => s+z[0],0)+.02;
const TFILM = {teil1:['Der Weltenbaum','Der Bund','Das Herz bricht','Kälte und Hunger','Die Anklagen','Der Aufmarsch','Die Schlacht','Königin gegen Königin','Der Baum fällt'], teil2:['Keinen Schritt zurück','Durch die Reihen','Verletzt','Ihr Volk fällt','Der letzte Bissen','Eingraben','Allein unter der Erde','Das letzte Kind','Karmina stirbt','Die Larve frisst','Der Kokon','Flug in den Kokon'], teil3:['Im Kokon','Sie schlüpft','Zur Mutter','Sie frisst','Sie wächst','Der Anfang']};
const tmRaum = k => tmSeite(AUFAB[k],() => { cards.won = Math.max(cards.won,AUFAB[k]); cards.auf = Object.keys(AUFAB).filter(r => r !== k && aufAb(r,cards.won)); saveCards(); showMenu(); });
function tmEnde(won){ tmIn(c => { if (won){ c.hp = c.maxHp; } endGame(won); },() => true,1); }
// Jede Feindart einzeln: ihr Nest zeigen oder genau ihre Angriffsart auslösen
function tmFeind(k,wie){ tmIn(c => { const g = G, R = c.rev, p = tmNah(c,190,260), l = c.ants.filter(a => SAM(a)); g.bugs = g.bugs.filter(b => !b.wave); R.inv = []; R.beben = []; R.kugel = null; g.graeb = []; R.waveOn = R.marsch = false; let n = null;
  if (k === 'loewe'){ g.spiders.push({kind:'pit', x:p.x, y:p.y, a:0, hp:TUNE.pitHp, maxHp:TUNE.pitHp, cd:0, ph:0, lastBy:null}); }
  else if (wie === 'nest' || FAT[k].r === 'fern'){ n = addNest(k,p.x,p.y,2,true); n.known = true; }
  if (wie === 'nest') return tmZeig(p.x,p.y);
  l.slice(0,8).forEach((a,i) => { if (a.inn) leave(a); a.inn = null; a.x = c.x+(p.x-c.x)*(.45+i*.06)+i%3*8-8; a.y = c.y+(p.y-c.y)*(.45+i*.06)+i%2*9; a.carry = 3; a.ck = 'crumb'; a.state = 1; });
  if (k === 'toten'){ g.tote = [0,1,2].map(i => ({x:p.x+30+i*14, y:p.y+34-i*9, t:g.t-8, a:i*2})); }
  else if (k === 'mantis'){ const b = g.bugs.find(b => b.n === n); b.wo = {x:(p.x+c.x)/2+14, y:(p.y+c.y)/2+12}; b.woT = g.t+60; b.x = b.wo.x; b.y = b.wo.y; }
  else if (k === 'ladybug'){ makeFood(p.x+70,p.y+30,'aphid',90); for (let i=0;i<4;i++){ const b = addBug(n); b.n = null; b.od = 9999; b.herd = true; } }
  else if (k !== 'loewe'){ const N = {masse:14, dieb:4, stoer:2, brech:2}[FAT[k].r]; for (let i=0;i<N;i++){ const b = faAus({k, T:2, x:p.x, y:p.y},k,2,0); b.raus = g.t+i*.12; } R.waveOn = true; R.fundT = g.t; R.tn = N; if (k === 'zikade') for (let i=0;i<8;i++) faAus({k:'earwig', T:1, x:p.x, y:p.y},'earwig',1,i); }
  tmZeig((p.x+c.x)/2,(p.y+c.y)/2); },(L,i) => !!(L.waves && L.waves.length),2); }
function tmSchluepf(){ tmSichern(); if (cards.won < 26) tmStand(26); cards.lar = [0,1,2,3].slice(0,LT.max).map(r => ({sp:rollSp(r,[],true) || rollSp(0,[],true), r, f:LT.futter[r], lv:LT.level[r]-1})); saveCards(); const k = TM.karten; TM.karten = 0; try { tmLevel(26,1); } finally { TM.karten = k; } endGame(true); }
function tmDuell(mo){ return tmSeite(MODI[mo].ab || 20,() => { goPage('duel'); DU.mo = mo; duelUeben(); }); }
const tmFlut = t => () => { tmDuell(4)(); let n = 0; const u = setInterval(() => { if (++n > 60) return clearInterval(u); if (DU.me && DU.peer && !DU.play && !DU.me.ready){ DU.me.ready = 1; duelPush(); duelSync(); } if (!duelOn() || !G.fl) return; clearInterval(u); if (!t) return; const c = G.colonies[0], ab = FL.angriff-6; tmNest(c,1); c.hp = c.maxHp; G.t = Math.min(t,ab); if (t > ab){ setView('mitte'); for (let k=0;k<2500 && duelOn() && G.t < t;k++){ step(STEP); if (k%30 === 0) duelPush(); if (k === 600) for (const sp of c.rev.deck.filter(mitteCan)){ DU.pick[sp] = 6; } if (k === 601) duelSend(); } } DU.t0 = Date.now()-G.t/TEMPO*1000; },120); };
// Belagerung an eine Stelle springen: 0 Bauen, 1 selbst stürmen, 2 selbst verteidigen, 3 Umbauen, 4 Schluss
const tmBel = z => () => { tmDuell(5)(); let n = 0; const u = setInterval(() => { if (++n > 60) return clearInterval(u); if (DU.me && DU.peer && !DU.play && !DU.me.ready){ DU.me.ready = 1; duelPush(); duelSync(); } if (!duelOn() || !G.mi) return; clearInterval(u); if (!z) return; const B = G.mi; if (!belAkte().L){ tmNest(B.c[0],1); B.f = pcBau(belKarte(B.c[0])); } B.zeit = BL.bau; const ziel = [0,6,2,8,15][z]; for (let k=0;k<16000 && duelOn() && B.i < ziel;k++){ if (belPh()[0] === 'sturm'){ if (!belIchV()) DU.me.bl.o = {k:belPh()[1],q:[0,0,0],h:[0,0,0]}; } else if (B.r > .2) B.r = .2; step(STEP); } DU.t0 = Date.now()-G.t/TEMPO*1000; },120); };
// Kampfschau: jedes Tier groß im Kampf, mit Stufe, Gegner, Mutation und Gnadenstoß. Dieselben Bewegungen wie im Spiel
const KSCHAU = {a:0,st:3,z:0,m:-1,an:false,gn:0};
function tmArena(sp,gn){ tmSichern(); tmZu(); const S = KSCHAU, A = Object.keys(NATUR).filter(zuRein), Z = ['stag','lauf','earwig','locust','spider','mantis','raupe','libelle'], M = [-1,...MUT.map((m,i) => i)]; S.a = Math.max(0,A.indexOf(sp || A[S.a])); S.gn = gn ? 1 : 0; const w = document.createElement('div'); w.id = 'arena'; w.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#5f9f34;touch-action:manipulation'; w.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas><div class="arB"></div><b class="arT"></b>'; document.body.appendChild(w); S.an = true;
  const cv = w.firstChild, x = cv.getContext('2d'), kn = w.children[1], ti = w.children[2]; let U, t = 10, t0 = performance.now(), neu = 0, tot = 0, tz = 0;
  const art = () => { const k = A[S.a]; if (S.m < 0) return k; const g = zuPruef({a:k,b:null,w:0,v:[1],f:-1,m:S.m,n:'Probe'}); return g ? zuMeld(g) : k; };
  const start = () => { const k = art(), z = Z[S.z], W = 40*(istBild(k) ? zuGr(k) : SPECIES[k].sz)*3.9; const zf = {k:z,T:2,hp:100,maxHp:100}, Q = kFeindO(zf,z === 'spider' ? 260 : 230), ab = (W+Q[2])*.27; U = [{sp:k,hp:100,maxHp:100,cd:.5,x:-ab,y:0,an:0,w:W},{...zf,cd:.95,x:ab,y:0,an:Math.PI,Q}]; tot = 0; neu = 0; const d = kGnadeArt(k); ti.textContent = SPECIES[k].n.replace(/\u00ad/g,'')+' · Stufe '+S.st+(S.m >= 0 ? ' · '+MUT[S.m][0] : '')+(d ? ' · Gnadenstoß: '+KGNS[d][0] : ''); };
  const B = [['◀',() => S.a = (S.a+A.length-1)%A.length],['Tier ▶',() => S.a = (S.a+1)%A.length],['Stufe',() => S.st = S.st%5+1],['Gegner',() => S.z = (S.z+1)%Z.length],['Mutation',() => S.m = M[(M.indexOf(S.m)+1)%M.length]],['Legendäre ▶',() => { let i = S.a; do i = (i+1)%A.length; while (NATUR[A[i]].r < 3); S.a = i; S.gn = 1; }],['Gnadenstoß',() => { S.gn = 1; }],['Zu',() => { S.an = false; w.remove(); }]]; B.forEach(([n,f]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { f(); if (S.an) start(); }; kn.appendChild(b); }); start();
  const bild = () => { if (!S.an || !w.isConnected) return; requestAnimationFrame(bild); const j = performance.now(), dt = Math.min(.05,(j-t0)/1000); t0 = j; t += dt; const D = Math.min(2,devicePixelRatio || 1), W = Math.round(w.clientWidth*D), H = Math.round(w.clientHeight*D); if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; } const z = Math.min(W/1000,H/560); x.setTransform(1,0,0,1,0,0); x.imageSmoothingQuality = 'high'; if (IMG.m_mitte){ const q = Math.max(W/900,H/500); x.drawImage(IMG.m_mitte,900,300,W/q,H/q,0,0,W,H); } else { x.fillStyle = '#b98a54'; x.fillRect(0,0,W,H); }
    const O = kOrt('schau',t,1,x,z,null,190), q = kBeben(O); x.setTransform(z,0,0,z,W/2+q[0]*z,H*.52+q[1]*z); if (!tot) for (const i of [0,1]){ const u = U[i]; u.cd -= dt; if (u.cd <= 0){ u.cd = i ? 1.15 : .8; kHieb(u,U[1-i],t); if (!i && ++neu === 4 && S.gn && kGnade(U[0],U[1],true)){ tot = 1; tz = t+4.6; } else if (!i && neu === 3) U[1].hp = 45; } } if (tot && t > tz) start(); if (!tot && neu > 9) { neu = 0; U[1].hp = 100; }
    kWirk(O,1); const [a,b] = U; kZeig(O,a,a.sp,S.st,a.x,a.y,a.an,a.w) || twZeig(a.sp,S.st,'ruhe',t*.3,a.x,a.y,a.an,a.w,x); if (!tot) kZeig(O,b,b.Q[0],b.Q[1],b.x,b.y,b.an,b.Q[2],b.Q[3]) || b.Q[3].ers && (x.save(),x.translate(b.x,b.y),x.rotate(b.an),b.Q[3].ers('ruhe',0,x,b.Q[2]),x.restore()) || twZeig(b.Q[0],b.Q[1],'ruhe',t*.3,b.x,b.y,b.an,b.Q[2],x); kWirk(O,0); }; requestAnimationFrame(bild); }
function tmFreunde(n){ frMein(); NEK.fv = ''; NEK.fr = ['Mira','Jonas','Leyla','Wüstenkönigin','Max'].slice(0,n).map((q,i) => ({i:'testtes'+i, n:q, d:n === 2 && i ? 0 : 1})); saveNek(); showMenu('more'); goPage('freunde'); }
const tmEndlos = gross => () => { tmSichern(); if (TM.karten || !elFrei()) tmStand(20); tmZu(); $('end').hidden = true; elStart(10000+Math.floor(Math.random()*9e6)); if (gross){ tmNest(G.colonies[0],gross); camStart(); revHud(); saveGame(); } tmKnopf(); }, tmEl = f => { if (!elAn() || G.over) tmEndlos(2)(); tmZu(); f(); };
const TMENUE = {
  welt3d:['3D', () => [['Probe für den Umbau',[['Wiese und Nest frei erkunden',() => W3.auf()],['Gerät neu messen',() => W3.auf(true)]]]]],
  ereignis:['Im Level', () => [
    ['Zeit und Vorrat',[['1 Minute vor',() => tmVor(60)],['5 Minuten vor',() => tmVor(300)],['Lager voll',() => tmIn(c => { c.food = revStore(c); c.rev.qf = Math.max(c.rev.qf,60); })],['Lager leer',() => tmIn(c => { c.food = c.rev.qf = 0; })],['+50 Chitin',() => tmIn(c => { c.mat.chit += 50; })],['Karte aufdecken',() => tmIn(() => { G.fog.fill(1); G.fogDirty = true; setView('surface'); })]]],
    ['Königin und Brut',[['Königin zieht um',tmUmzug],['Königin frisst und legt',() => tmIn(c => { const R = c.rev; R.fed = G.t+.6; R.laid = G.t+2.6; R.brood.push({sp:'lasius', t:0, home:true, i:queenTiles(c)[2], car:null, gel:G.t+2.6}); setView('under'); ncam.ts = 70; ncam.x = c.chambers[0].gx+1; ncam.y = c.chambers[0].gy+1; camAuto = false; })],['Brut schlüpft',() => tmIn(c => { const l = zTiles(c,BRUT); l.slice(0,6).forEach((i,k) => c.rev.brood.push({sp:'lasius', t:.985-k*.006, home:false, i, car:null})); setView('under'); ncam.ts = 60; ncam.x = l[0]%NW+2; ncam.y = (l[0]/NW|0)+1; camAuto = false; })]]],
    ['Bauen',[['Baustellen kneten',tmBaustelle],['Alles sofort fertig',tmBaue],['Revier zuschütten',() => tmIn(c => { tmNest(c,1); const sp = c.rev.deck.find(isR), T = rvTiles(c,sp); for (const i of T.slice(NATUR[sp].st[1])) revMark(c,i,0); c.rev.lv[sp] = Math.max(2,stBei(sp,rvBl(c,sp))); c.mat.chit = 60; rpan = null; rtool = {k:'fill'}; setView('under'); camStart(); revHud(); toast('Tippe Blöcke im Revier an. Ab dem Block, der eine Stufe kostet, fragt das Spiel nach.'); })],['Nest halb gebaut',() => tmIn(c => { tmNest(c,1); setView('under'); camStart(); })],['Nest groß',() => tmIn(c => { tmNest(c,2); setView('under'); camStart(); })]]],
    ['Feindnester',[['Zum nächsten Nest',() => tmIn(c => { const n = G.nests.slice().sort((x,y) => Math.hypot(x.x-c.x,x.y-c.y)-Math.hypot(y.x-c.x,y.y-c.y))[0]; if (!n) return toast('Gerade steht kein Nest.','rain'); n.known = true; tmZeig(n.x,n.y); },L => !!(L.waves && L.waves.length))],['Trupp marschiert los',() => tmIn((c,L,R) => { const w = {...(waveAt(L,R.wave,R.wz) || L.waves[0])}, n = fnNest(c,w.k)[0]; spawnWave(c,w); if (n) tmZeig(n.x,n.y); },L => !!(L.waves && L.waves.length))],['Nest zerstören',() => tmIn(c => { const n = fnNest(c,(G.nests[0] || {}).k)[0]; if (n){ tmZeig(n.x,n.y); n.hp = 1; hitNest({c,a:0},n,99); } },L => !!(L.waves && L.waves.length))],['Nest kommt zurück',() => tmIn(c => { if (!(G.nestNeu || []).length) toast('Zerstöre zuerst ein Nest.','rain'); for (const w of G.nestNeu || []) w.t = G.t; })]]],
    ['Kampfschau',[['Jedes Tier im Kampf',() => tmArena()],['Gnadenstöße der Legendären',() => tmArena('parapo',true)],['Gnadenstoß bei jedem Sieg',() => { KGN.anteil = KGN.boss = 1; KGN.pause = 0; toast('Ab jetzt zeigt jede Legendäre nach jedem Sieg ihren Gnadenstoß, bis du neu lädst.','good'); }]]],
    ['Angriffe',[['Angriff jetzt',() => tmIn((c,L,R) => { const w = waveAt(L,R.wave,R.wz) || {k:'earwig',n:8,T:1}; spawnWave(c,{...w,fest:1}); setView('surface'); },L => !!(L.waves && L.waves.length))],['Großer Angriff',() => tmIn(c => { spawnWave(c,{k:'earwig',n:22,T:2,fest:1}); setView('surface'); })],['Anführer jetzt',() => tmIn((c,L,R) => { R.bT = G.t+.1; R.boss = false; R.bossWarn = true; setView('surface'); },L => !!L.boss)],['Feinde im Nest',() => tmIn(c => { spawnWave(c,{k:'earwig',n:8,T:1,fest:1}); for (const b of G.bugs) if (b.wave){ b.x = c.x+NEST_R+6; b.y = c.y; } setView('under'); })],['Alle Feinde weg',() => tmIn((c,L,R) => { G.bugs = G.bugs.filter(b => !b.wave); G.spiders = G.spiders.filter(s => !s.boss); R.inv = []; R.waveOn = false; if (R.boss) R.bossK = true; c.hp = c.maxHp; })],['Königin fast tot',() => tmIn(c => { c.hp = c.maxHp*.12; c.lastHit = G.t; setView('under'); })]]],
    ['Nest jeder Feindart',Object.keys(FAT).map(k => [k === 'loewe' ? 'Ameisenlöwe' : INSECTS[k].n,() => tmFeind(k,'nest')])],
    ['Angriffsart jeder Feindart',Object.keys(FAT).map(k => [k === 'loewe' ? 'Ameisenlöwe' : INSECTS[k].n,() => tmFeind(k,'an')])],
    ['Killcams',KCR.map(k => [K3.SZ[k].n,() => { const l = Q_KEYS, z = () => ({q:l[Math.random()*l.length|0],st:5,e:''}); tmZu(); kcSpiel(k,z(),{q:cards.queen,st:5,e:qeVon(cards.queen)}); }])],
    ['Verletzungen',[['Alle Stufen gemischt',() => tmHp()],['Alle leicht',() => tmHp(.6)],['Alle schwer',() => tmHp(.16)]]],
    ['Wetter und Gebiete',[['Regen',() => tmIn(() => { G.rain.on = true; G.rain.end = G.t+30; setView('surface'); })],['Hitze',() => tmLevel(tmL(L => !!L.heat),2)],['Laubfall',() => tmWetter('laub','lt')],['Hochwasser',() => tmWetter('flut','ft')],['Schneesturm',() => tmWetter('frost','rt')],['Spinnennetze',() => tmIn(c => { const q = qMap(c); let n = 0; for (let i=0;i<q.length && n<8;i+=3) if (q[i] > 1 && c.nest.t[i] === 0){ gNetz(c,i); n++; } setView('under'); },L => !!L.netze)]]],
    ['Level beenden',[['Gewinnen',() => tmEnde(true)],['Verlieren',() => tmEnde(false)]]],
  ]],
  endlos:['Unendlich', () => [
    ['Welt',[['Neue Welt',tmEndlos(0)],['Neue Welt, großes Nest',tmEndlos(2)],['Seite „Deine Welt“',tmSeite(20,() => goPage('endlos'))]]],
    ['Im Spiel',[['Welt aufdecken',() => tmEl(() => { G.fog.fill(1); G.fogDirty = true; setView('surface'); })],['Ein Jahr weiter',() => tmEl(() => tmVor(SEASON_LEN*4))],['Königin fällt',() => tmEl(() => { G.colonies[0].hp = 0; endGame(false); })]]],
  ]],
  zahm:['Tiere', () => [
    ['Wildes Tier in der Nähe',RAR.map((r,i) => [r.n,() => tmTier(i,1)])], ['Schon erschöpft: füttern',RAR.map((r,i) => [r.n,() => tmTier(i,2)])], ['Vertraut dir: Duftspur legen',RAR.map((r,i) => [r.n,() => tmTier(i,3)])],
    ['Unbekannte Larven',[['Larve auf der Wiese',() => tmIn(c => { cards.lar = []; const p = tmNah(c,150,260); zz().lar = [{...zLarveNeu(), x:p.x, y:p.y}]; tmZeig(p.x,p.y); },(L,i) => i+1 >= LAB)],['Drei Larven im Nest',tmSeite(26,() => { cards.lar = [0,1,3].map(r => ({sp:rollSp(r,[],true) || rollSp(0,[],true), r, f:0, lv:0})); saveCards(); goPage('cards'); })],['Larven schlüpfen',tmSchluepf]]],
  ]],
  lobby:['Lobby', () => [
    ['Räume',[['Lobby',tmSeite(1,() => goPage('home',true))],['Levelkarte',tmSeite(1,() => goPage('map'))],['Karten',tmSeite(5,() => goPage('cards'))],['Königinnen',tmSeite(5,() => goPage('queen'))],['Killcams',tmSeite(12,() => goPage('killcam'))],['Insektenbuch',tmSeite(26,() => { goPage('cards'); cardArt = 'tier'; renderStory(); })],['Aufgaben',tmSeite(5,() => goPage('quests'))]]],
    ['Zucht und Erbgut',[['Zucht',tmSeite(45,tmZucht(0))],['Mutation',tmSeite(45,tmZucht(1))],['Kreuzung',tmSeite(45,tmZucht(2))],['Erbstücke',tmSeite(45,tmZucht(3))],['+50 Erbgut je Sorte',() => { tmSichern(); cards.erb = cards.erb.map(n => n+50); saveCards(); syncMenu(); toast('Je 50 Erbgut dazu.','good'); }]]],
    ['Schatzkammer',[['Schätze',tmSeite(5,tmShop('fenster'))],['Juwelen',tmSeite(5,tmShop('waben'))],['Traumkarten',tmSeite(5,tmShop('wunsch'))],['Nektar',tmSeite(5,tmShop('nektar'))],['Sonnenjuwelen kaufen',tmSeite(5,tmShop('sonne'))],['+500 Nektar',() => { tmSichern(); nektar(500,'Test'); syncMenu(); toast('500 Nektar dazu.','good'); }],['+100 Sonnenjuwelen',() => { tmSichern(); sonnen(100,'Test'); syncMenu(); toast('100 Sonnenjuwelen dazu.','good'); }],['Blick ins Paket',() => { tmSeite(5,tmShop('waben'))(); packSel = 3; renderShop(); }]]],
    ['Duell gegen den Computer',[['Normales Duell',tmDuell(0)],['Splitterraub',tmDuell(1)],['Urei',tmDuell(2)],['Kronenjagd',tmDuell(3)]]],
    ['Hochwasser gegen den Computer',[['Von vorn',tmFlut(0)],['Ab Angreifen',tmFlut(FL.bau)],['Ab Hochwasser',tmFlut(FL.angriff-6)],['Schluss auf dem Hügel',tmFlut(FL.ende-22)]]],
    ['Belagerung gegen den Computer',[['Von vorn',tmBel(0)],['Ich stürme',tmBel(1)],['Ich verteidige',tmBel(2)],['Eine Sache ändern',tmBel(3)],['Schluss',tmBel(4)]]],
    ['Freunde einladen',[['Leer',() => tmFreunde(0)],['Zwei Freunde',() => tmFreunde(2)],['Alle fünf',() => tmFreunde(5)]]],
    ['Raum bricht auf',[['Karten','ka'],['Schatzkammer','sc'],['Aufgaben','au'],['Duell','du']].map(([n,k]) => [n,tmRaum(k)])],
  ]],
  film:['Film', () => [
    ['Ganz von vorn, wie ein neuer Spieler',[['Film, Teamwahl, Anleitung',() => { tmStand(0); settings.film = 0; settings.duelName = ''; settings.gs = undefined; settings.tippZu = false; settings.story = 0; saveSettings(); tmZu(); tmFilmZu(); showMenu(); FILM.start({erst:1, fertig:() => { beginStory(0); $('menu').hidden = true; tmKnopf(); }}); }],['Name und Anleitung',() => { tmStand(0); settings.duelName = ''; settings.tippZu = false; saveSettings(); tmZu(); beginStory(0); $('menu').hidden = true; geistStart(); tmKnopf(); }],['Führung in der Lobby',() => { tmStand(1); tmZu(); $('end').hidden = true; showMenu(); fuehrSetz(1); }]]],
    ['Teil 1',TFILM.teil1.map((n,i) => [n,() => tmFilm('teil1',tmSzene('teil1',i),i)])], ['Teamwahl',[['Teamwahl',() => tmFilm('wahl')]]], ['Flucht',TFILM.teil2.map((n,i) => [n,() => tmFilm('teil2',tmSzene('teil2',i),i)])], ['Wahl der Königin',[['Wahl im Kokon',() => tmFilm('kokon')]]],
    ...KWAHL.V.map(v => ['Danach als '+v.n,TFILM.teil3.map((n,i) => [n,() => tmFilm('teil3',0,i,v.k)])]),
  ]],
  stand:['Spielstand', () => [
    ['So weit bin ich im Spiel',[['Ganz neu',0],['Level 7',6],['Level 13',12],['Level 21',20],['Level 26',25],['Level 37',36],['Level 50',49],['Alles geschafft',50]].map(([n,k]) => [n,() => { tmStand(k); tmZu(); $('end').hidden = true; showMenu(); }])],
    ['Dazu',[['Alle Karten',() => { tmSichern(); for (const k in NATUR) if (!isG(k)) cards.c[k] = Math.max(1,cards.c[k] || 0); saveCards(); syncMenu(); toast('Alle Karten sind da.','good'); }],['Alle Karten Stufe 5',() => { tmSichern(); cards.rang = 12; for (const k in NATUR) if (!isG(k)) cards.c[k] = Math.max(LVN[NATUR[k].r][4],cards.c[k] || 0); saveCards(); syncMenu(); toast('Alle Karten sind auf Stufe 5.','good'); }],['Alle Königinnen',() => { tmSichern(); cards.kq = Object.keys(RQ); saveCards(); syncMenu(); toast('Alle 15 Königinnen sind frei.','good'); }],['Alle Killcams',() => { tmSichern(); cards.kc = KCR.slice(); saveCards(); syncMenu(); toast('Alle zwölf Killcams sind frei.','good'); }]]],
    ['Für Fehler',[['Fehlerbericht kopieren',() => dbgCopy(dbgReport(),'Fehlerbericht')],['Werte und Regler',() => { tmZu(); dbgToggle(true); }]]],
  ]],
};
// ---- Oberfläche
function tmHtml(){
  const T = [['level','Level'],...Object.keys(TMENUE).map(k => [k,TMENUE[k][0]])]; let h = '';
  if (TM.tab === 'level') h = `<div class="tmw"><span>Start</span>${['Von Anfang an','Nest halb gebaut','Nest groß'].map((n,i) => `<button data-tst="${i}" aria-pressed="${TM.stand === i}">${n}</button>`).join('')}</div><div class="tmw"><span>Karten</span><button data-tka="1" aria-pressed="${!!TM.karten}">Passend zum Level</button><button data-tka="0" aria-pressed="${!TM.karten}">So wie gerade</button></div>`+
    KAP.map(K => `<h3>${K.n}</h3><div class="tmg">${STORY.slice(K.von,K.bis+1).map((L,j) => `<button data-tlv="${K.von+j}"><b>${K.von+j+1}</b> ${L.n}</button>`).join('')}</div>`).join('');
  else h = TMENUE[TM.tab][1]().map(([n,l],a) => `<h3>${n}</h3><div class="tmg">${l.map(([t],b) => `<button data-te="${a}.${b}">${t}</button>`).join('')}</div>`).join('');
  return `<div class="tmk"><h2>Testmenü</h2>${TM.alt ? '<button data-tzu>Zurück zu meinem Spielstand</button>' : '<p>Dein Spielstand bleibt sicher.</p>'}<button data-tx aria-label="Schließen">×</button></div><nav>${T.map(([k,n]) => `<button data-tt="${k}" aria-pressed="${TM.tab === k}">${n}</button>`).join('')}</nav><div class="tmi">${h}</div>`;
}
function tmAuf(){
  if (duelOn()) return toast('Beende zuerst das Duell.'); let e = $('testm');
  if (!e){ e = document.createElement('div'); e.id = 'testm'; e.className = 'overlay'; e.hidden = true; e.setAttribute('role','dialog'); e.setAttribute('aria-label','Testmenü'); $('app').append(e); e.addEventListener('click',tmTipp); for (const t of ['pointerdown','wheel']) e.addEventListener(t,v => v.stopPropagation()); }
  openModal('testm'); tmMal();
}
function tmMal(){ const e = $('testm'); e.innerHTML = tmHtml(); e.querySelector('.tmi').scrollTop = 0; }
function tmZu(){ if (modal === 'testm') closeModal(); tmKnopf(); }
function tmTipp(e){
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  try {
    if (D.tx !== undefined) tmZu(); else if (D.tzu !== undefined) tmZurueck(); else if (D.tt){ TM.tab = D.tt; tmMal(); } else if (D.tst){ TM.stand = +D.tst; const s = $('testm').querySelector('.tmi').scrollTop; tmMal(); $('testm').querySelector('.tmi').scrollTop = s; } else if (D.tka){ TM.karten = +D.tka; tmMal(); }
    else if (D.tlv) tmLevel(+D.tlv); else if (D.te){ const [a,c] = D.te.split('.'); TMENUE[TM.tab][1]()[a][1][c][1](); tmKnopf(); if (modal === 'testm'){ const s = $('testm').querySelector('.tmi').scrollTop; tmMal(); $('testm').querySelector('.tmi').scrollTop = s; } }
  } catch(x){ dbgError(x,'testmenü'); toast('Dieser Test ging schief. Der Fehler steht im Fehlerbericht.','danger'); }
}
function tmKnopf(){ let b = $('testK'); if (!tmAn()){ if (b) b.remove(); return; } if (!b){ b = document.createElement('button'); b.id = 'testK'; b.textContent = 'Test'; b.onclick = tmAuf; $('app').append(b); } b.classList.toggle('an',!!TM.alt); b.setAttribute('aria-label',TM.alt ? 'Testmenü, ein Test läuft' : 'Testmenü'); }
tmKnopf();
