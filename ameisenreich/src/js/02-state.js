function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rnd = Math.random;
const M = (c,k) => (c.sp.mod[k] ?? 1)*((c.qn && !c.rev && c.qn.mod[k]) || 1)*((c.tm && c.tm[k]) ?? 1)*(k === 'spd' && G && c.sp.home === G.biome ? 1.1 : 1)
  *(c.buff ? (k === 'dmg' && c.buff.war > 0 ? actPow(c,'war') : k === 'spd' && c.buff.rush > 0 ? actPow(c,'rush') : 1) : 1);
const carryAdd = c => (c.sp.mod.carry || 0) + ((c.qn && !c.rev && c.qn.mod.carry) || 0) + ((c.ta && c.ta.carry) || 0);
const costOf = (c,t) => Math.max(1, Math.round((t === 'worker' ? (c.sp.mod.wcost ?? 10) : TYPES[t].cost)*CM(c,t,'cost')));
const chCount = (c,type) => { let n = 0; for (const ch of c.chambers) if (ch && ch.done && ch.type === type) n += ch.lvl || 1; return n; };   // Ausbaustufen zählen mit
const capOf = c => Math.round((40 + 30*chCount(c,'brood') + 20*c.up.brood)*M(c,'cap'));
const storeCap = c => Math.round((150 + 250*chCount(c,'store') + 120*chCount(c,'honey') + 40*((c.n && c.n.honey) || 0)*CM(c,'honey','store'))*M(c,'store'));
const nestMax = c => Math.round((1000 + 400*chCount(c,'guard'))*M(c,'qhp'));
const antMaxHp = (c,t) => TYPES[t].hp*(1+.3*c.up.armor)*M(c,'hp')*CM(c,t,'hp')*(t === 'soldier' ? M(c,'shp') : 1);
const chamberCost = (c,type) => Math.round(CHAMBERS[type].cost*Math.max(1, 1+.25*(c.chambers.filter(Boolean).length-3))*M(c,'chcost'));
const slotOpen = (c,i) => !c.nest && !!SLOTS[i] && !c.chambers[i] && (SLOTS[i].p < 0 || (c.chambers[SLOTS[i].p] && c.chambers[SLOTS[i].p].done));
function season(){ const g = G; if (!g || !g.seasons) return NEUTRAL; return SEASONS[Math.floor(g.t/SEASON_LEN)%4]; }
function hatchTime(c,t){
  let h = TYPES[t].time*(1-.15*c.up.brood)*M(c,'hatch')/season().hatch/(1+.15*chCount(c,'brood'))/(1+.06*(chMaxLvl(c,'queen')-1));
  if (t === 'soldier' && chCount(c,'guard')) h *= .75;
  h *= CM(c,t,'hatch')/(1+.08*Math.min((c.n && c.n.nurse) || 0, 12)*CM(c,'nurse','care'));
  return h*TUNE.hatch;
}

// ---------- persistence ----------
const SAVE_KEY = 'ameisenreich.save.v1';
const store = {
  get(k){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } },
  // Wertvolle Daten (Karten, Nektar): säubern, bei Schaden die letzte gute Fassung nehmen
  safe(k, clean){ const roh = store.get(k), a = roh && clean(roh); if (a){ store.set(k+'.sicher', a); return a; } return clean(store.get(k+'.sicher') || {}) || {}; },
  del(k){ try { localStorage.removeItem(k); } catch(e){} },
  // Zwei Fenster: vor dem Schreiben lesen und beide Änderungen zusammenführen. b = letzter gemeinsamer Stand, a = was jetzt gespeichert ist, m = dieses Fenster
  mix(b,a,m,k){
    const g = JSON.stringify; if (g(a) === g(b)) return m; if (g(m) === g(b) || m === undefined) return a;
    if (typeof a === 'number' && typeof m === 'number') return ['won','rang','v2'].includes(k) ? Math.max(a,m) : Math.max(0, a+m-(typeof b === 'number' ? b : 0));
    if (k === 'log'){ const da = new Set(a.map(g)); return [...a, ...m.filter(e => !da.has(g(e)))].sort((x,y) => y[0]-x[0]).slice(0,40); }
    if (!a || !m || typeof a !== 'object' || typeof m !== 'object' || ((Array.isArray(a) || Array.isArray(m)) && k !== 'sold')) return m;
    const o = Array.isArray(m) ? [] : {}; for (const q of new Set([...Object.keys(a), ...Object.keys(m)])) o[q] = store.mix(b ? b[q] : undefined, a[q], m[q], q); return o;
  },
  teil(k, o, clean, fix = x => x){   // gemeinsam genutzte Daten: pull übernimmt fremde Änderungen, save schreibt den zusammengeführten Stand
    const kopie = x => JSON.parse(JSON.stringify(x)); let b = kopie(o);
    const pull = () => { const r = store.get(k), a = r && clean(r); if (!a || JSON.stringify(a) === JSON.stringify(b)) return false; const n = clean(fix(store.mix(b,a,o),b,a,o)); if (n) Object.assign(o,n); b = kopie(a); return true; };
    return {pull, save(){ pull(); const ok = store.set(k,o); if (ok) b = kopie(o); return ok; }};
  },
};

// ---------- state ----------
let G = null;
const cam = {x:0,y:0,z:1};
let speed = 1, tool = 'pan', showPher = true, frameN = 0, modal = null, view = 'surface';
const settings = Object.assign({diff:'normal', size:'medium', seasons:'on', species:'rufa', queen:'fertile', biome:'forest', mode:'story', level:0}, store.get('ameisenreich.settings') || {});

// ---------- world generation ----------
function buildConfig(opts){
  if (opts.mode === 'story' || opts.mode === 'duel'){
    const L = opts.mode === 'duel' ? DUEL_L : STORY[opts.level];
    return {story:L, size:L.size || 'small', nests:L.nests || [], seasons:!!L.seasons, spiders:false, firstSpider:9999, rainEvery:L.rainEvery ?? 170, goals:L.goals, title:opts.mode === 'duel' ? 'Duell' : 'Kapitel '+(kapOf(opts.level)+1)+' · '+(opts.level+1-KAP[kapOf(opts.level)].von)+' · '+L.n, biome:KAP[kapOf(opts.level)].biome};
  }
  if (opts.mode === 'endlos') return elKonfig(opts);
  if (opts.mode === 'campaign'){
    const L = LEVELS[opts.level];
    return {size:L.size, nests:L.nests, seasons:!!L.seasons, spiders:L.spiders !== false, firstSpider:L.firstSpider ?? 100,
      rainEvery:L.rainEvery ?? 170, goals:L.goals, title:'Level '+(opts.level+1)+' · '+L.n, biome:L.biome || LEVEL_BIOMES[opts.level] || 'forest'};
  }
  if (opts.mode === 'demo') return {size:'medium', nests:null, start:4, max:5, seasons:true, spiders:true, firstSpider:60, rainEvery:150, goals:[], biome:opts.biome || 'forest'};
  const d = DIFF[opts.diff || 'normal'];
  return {size:opts.size || 'medium', nests:null, start:d.start, max:d.max, seasons:opts.seasons !== 'off', spiders:true, firstSpider:100,
    rainEvery:170, goals:[{k:'conquer',v:d.goal}], title:'Freies Spiel', biome:opts.biome || 'forest'};
}

function newGame(opts, saved){
  opts = {...opts};
  if (opts.seed == null) opts.seed = (Math.random()*1e9)|0;
  const cfg = buildConfig(opts), sz = SIZES[cfg.size], R = mulberry32(opts.seed);
  const W = sz.w, H = sz.h, demo = opts.mode === 'demo';
  const pSp = demo ? SP_KEYS[(R()*SP_KEYS.length)|0] : (opts.species || 'rufa');
  // Volk gegen Volk: opts.vs = [{sp,q,lvl}] ist der Einstieg für den späteren Multiplayer. Im normalen Spiel gibt es nur wilde Insekten.
  // Alte Spielstände mit Rivalen: gleiche Welt erzeugen (legacy), an ihre Stelle treten Nester.
  if (saved && !saved.ins && saved.colonies.length > 1) opts.legacy = saved.colonies.length-1;
  if (opts.legacy && opts.mode !== 'campaign') for (let i=0;i<opts.legacy;i++) R();
  const rivals = opts.vs || Array.from({length:opts.legacy||0}, () => ({sp:'rufa', q:'fertile', lvl:1}));
  const RQ = mulberry32((opts.seed|0)+7771); // eigener Zufall, ohne die Weltgenerierung zu verschieben
  const pQ = demo ? Q_KEYS[(RQ()*Q_KEYS.length)|0] : (QUEENS[opts.queen] ? opts.queen : 'fertile');
  const biome = BIOMES[cfg.biome] ? cfg.biome : 'forest';
  const g = G = {
    x0:0, y0:0, W, H, GW:Math.ceil(W/CELL), GH:Math.ceil(H/CELL), FW:Math.ceil(W/FC), FH:Math.ceil(H/FC),
    HW:Math.ceil(W/HC), HH:Math.ceil(H/HC), demo, opts, cfg, seasons:cfg.seasons, spidersOn:cfg.spiders,
    goals:cfg.goals, goalDone:cfg.goals.map(() => false), spiderKills:0, bugKills:0, stat:{vets:0, events:0}, fx:[], ev:null, nextEv:200+Math.random()*120, seasonIdx:0, minHp:1, S:NEUTRAL, biome, glows:[],
    colonies:[], foods:[], spiders:[], nests:[], bugs:[], nestKills:0, insMax:0, nextNest:150, rocks:[], t:0, steps:0, over:false,
    rain:{on:false, end:0, next:cfg.rainEvery*(.6+R()*.4)}, nextSpider:cfg.firstSpider, nextFood:18, lastWarn:-99, lastStarve:-99,
  };
  g.obst = new Uint8Array(g.GW*g.GH);
  g.fog = new Uint8Array(g.FW*g.FH);
  g.buckets = Array.from({length:g.HW*g.HH}, () => []);
  const el = opts.mode === 'endlos'; if (el) elVorbau(g); else EL.w = null;   // die große Welt nur im Speicher halten, solange sie gebraucht wird

  const n = 1 + rivals.length;
  const spots = n === 1 ? [cfg.nests && !cfg.nests.length ? [.3,.5] : demo ? [.5,.5] : [.2,.5]] : n === 2 ? [[.14,.5],[.86,.5]] : n === 3 ? [[.14,.5],[.86,.24],[.86,.76]] : [[.14,.5],[.86,.24],[.86,.76],[.5,.14]];
  spots.forEach(([fx,fy],i) => {
    const x = el ? opts.hx : W*fx + (R()-.5)*W*.05, y = el ? opts.hy : H*fy + (R()-.5)*H*.06;
    const r = i ? rivals[i-1] : null;
    g.colonies.push(makeColony(i, x, y, {isPlayer:i === 0 && !demo, ai:demo || i > 0, sp:r ? r.sp : pSp, q:r ? r.q : pQ, lvl:r ? r.lvl : 1, aggressive:!!(r && r.aggressive)}));
  });

  const nr = el ? 0 : Math.round(W*H/95000);
  for (let i=0;i<nr;i++){
    const x = R()*W, y = R()*H, r = 16+R()*40;
    const pts = []; const k = 7+(R()*5|0);
    for (let j=0;j<k;j++){ const a = j/k*Math.PI*2; pts.push([Math.cos(a)*r*(.75+R()*.3), Math.sin(a)*r*(.75+R()*.3)]); }
    if (g.colonies.some(c => Math.hypot(c.x-x,c.y-y) < 150+r)) continue;
    g.rocks.push({x,y,r,pts});
  }
  for (const rk of g.rocks){
    const r2 = (rk.r*.9)**2;
    for (let gy=Math.max(0,((rk.y-rk.r)/CELL)|0); gy<=Math.min(g.GH-1,((rk.y+rk.r)/CELL)|0); gy++)
      for (let gx=Math.max(0,((rk.x-rk.r)/CELL)|0); gx<=Math.min(g.GW-1,((rk.x+rk.r)/CELL)|0); gx++){
        const cx = gx*CELL+5-rk.x, cy = gy*CELL+5-rk.y;
        if (cx*cx+cy*cy < r2) g.obst[gy*g.GW+gx] = 1;
      }
  }
  if (!el) for (let x=0;x<g.GW;x++){ g.obst[x]=1; g.obst[(g.GH-1)*g.GW+x]=1; }
  if (!el) for (let y=0;y<g.GH;y++){ g.obst[y*g.GW]=1; g.obst[y*g.GW+g.GW-1]=1; }

  const st = cfg.story, d0 = st ? opts.level < 1 ? 210 : 250 : 210, far = st ? 420 : 300;   // Futter liegt nicht vor der Tür
  for (const c of g.colonies){
    for (let k=0;k<(st ? 3 : 2);k++){ const e = k > 1 ? 120 : 0;   // Geschichte: zwei nahe Stellen, eine mittlere, der Rest liegt fern
      const p = findFree(R, 120, (x,y) => { const d = Math.hypot(x-c.x,y-c.y); return d>d0+e && d<d0+110+e && (!st || clearWay(c.x,c.y,x,y)); });
      if (p){ makeFood(p.x,p.y, ['sugar','crumb','berry'][k], null, R); if (st) (g.start = g.start || []).push(p); }
    }
  }
  const nf = st ? Math.round(W*H/360000)+3 : Math.round(W*H/220000)+4;
  const kinds = ['sugar','crumb','berry','leaf','berry','crumb','fruit'];
  for (let i=0;i<nf;i++){
    const p = findFree(R, 60, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > far));
    if (p) makeFood(p.x,p.y, kinds[(R()*kinds.length)|0], null, R);
  }
  for (let i=0;i<2+(W>3000?1:0);i++){
    const p = findFree(R, 60, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 380));
    if (p) makeFood(p.x,p.y,'aphid', null, R);
  }
  // Ameisenlöwen-Trichter: feste Fallen, am meisten in Sand und Wiese
  if (cfg.spiders && !demo){ const np = {desert:3, meadow:2, volcano:2}[g.biome] ?? 1;
    for (let i=0;i<np;i++){ const p = findFree(R, 60, (x,y) => g.colonies.every(c => Math.hypot(x-c.x,y-c.y) > 300));
      if (p) g.spiders.push({kind:'pit', x:p.x, y:p.y, a:0, hp:TUNE.pitHp, maxHp:TUNE.pitHp, cd:0, ph:0, lastBy:null}); } }
  g.nextBeetle = cfg.firstSpider*1.6;
  // Insektennester
  const RN = mulberry32((opts.seed|0)+991), old = opts.legacy ? g.colonies.splice(1) : [];
  const list = cfg.nests || Array.from({length:cfg.start}, () => null);
  list.forEach((k,i) => { const p = old[i] || nestSpot(RN); if (p) addNest(k || pickInsect(RN), p.x, p.y, insT()); });
  for (const o of old.slice(list.length)) addNest(pickInsect(RN), o.x, o.y, insT());
  g.nestGoal = g.nests.length; g.insMax = cfg.nests ? (cfg.goals.some(q => q.k === 'kills') ? cfg.nests.length : 0) : cfg.max;
  if (el) elNester(g,RN); else if (cfg.story) fnStart(g,RN);
  g.sites = [...g.colonies, ...g.nests].map(o => ({x:o.x, y:o.y}));
  g.bg = null; g.bgKey = -1; if (!g.demo) renderBackground();   // hinter dem Menü sieht man sie nicht: dann erst rechnen, wenn sie gebraucht wird

  if (cfg.story){ g.nextEv = 1e9; g.insMax = 0; revStart(g.colonies[0], cfg.story, opts.deck); for (const p of g.start || []) reveal(p.x,p.y,2); }
  else for (const c of g.colonies){
    for (let i=0;i<12;i++) spawnAnt(c,'worker');
    for (let i=0;i<2;i++) spawnAnt(c,'soldier');
    spawnAnt(c,'scout');
  }
  if (demo) g.fog.fill(1); else reveal(g.colonies[0].x, g.colonies[0].y, 7);

  if (!el){ g.pherCv = document.createElement('canvas'); g.pherCv.width = g.GW; g.pherCv.height = g.GH;
  g.pherCtx = g.pherCv.getContext('2d'); g.pherImg = g.pherCtx.createImageData(g.GW, g.GH);
  g.fogCv = document.createElement('canvas'); g.fogCv.width = g.FW; g.fogCv.height = g.FH;
  g.fogCtx = g.fogCv.getContext('2d'); g.fogImg = g.fogCtx.createImageData(g.FW, g.FH); }

  const p = g.colonies[0];
  if (demo){ cam.z = Math.max(.7, Math.min(VW/W, VH/H)*1.6); cam.x = W/2 - VW/cam.z/2; cam.y = H/2 - VH/cam.z/2; }
  else { cam.z = VW < 700 ? 1 : 1.25; cam.x = p.x - VW/cam.z/2; cam.y = p.y - VH/cam.z/2; }
  if (saved) restoreState(saved);
  g.seasonIdx = g.seasons ? Math.floor(g.t/SEASON_LEN) : 0;
  g.S = season();
  g.fogDirty = true;
  clampCam();
  const mw = VW < 640 ? 120 : 180;
  mini.width = mw*2; mini.height = Math.round(mw*H/W)*2;
  mini.style.width = mw+'px'; mini.style.height = Math.round(mw*H/W)+'px';
  $('toasts').innerHTML = '';
  $('app').classList.toggle('demo', demo);
  $('goals').hidden = demo;
  setView('surface');
  updateHud(true);
}

function makeColony(i,x,y,o){
  const N = G.GW*G.GH, sp = SPECIES[o.sp] || SPECIES.rufa, qn = QUEENS[o.q] || QUEENS.fertile, lvl = o.lvl;
  const c = {id:i, name:o.isPlayer ? 'Dein Volk' : COLS[i].adj+' '+sp.n+'n', color:COLS[i].c, isPlayer:o.isPlayer, ai:o.ai,
    spKey:o.sp, sp, qKey:o.q, qn, x, y, food:45, hp:1000, maxHp:1000, lastHit:-99, ants:[], queue:[], hatchT:0, starve:0,
    up:{jaw:0,armor:0,legs:0,crop:0,scent:0,brood:0},
    homeP:new Float32Array(N), foodP:new Float32Array(N), rally:null, alive:true, auto:false, aiT:i*.25,
    lvl, attackAt:Math.round(15/lvl/TUNE.aiAggro), grace:TUNE.aiGrace*(o.aggressive ? 180 : (lvl < .95 ? 420 : lvl < 1.15 ? 330 : 260)), sold:.18+.14*(lvl-.8),
    chambers:SLOTS.map(() => null), digSlot:-1, n:{worker:0,soldier:0,scout:0,nurse:0,digger:0,honey:0},
    st:{gathered:0,born:0,lost:0,kills:0}};
  if (o.isPlayer){   // Spieler: Ameisenfarm-Kasten, Start nur mit der Königinnenkammer
    const q = initNest(c, (Math.random()*1e9)|0);
    c.chambers = [{type:'queen', done:true, prog:0, gx:q.gx, gy:q.gy}];
  } else {
    c.chambers[0] = {type:'queen', done:true, prog:0};
    if (o.ai && G.demo) c.chambers[1] = {type:'store', done:true, prog:0};   // sonst gleicher Start für alle: nur die Königin
  }
  rpgInit(c);
  c.hp = c.maxHp = nestMax(c);
  return c;
}
function clearWay(x0,y0,x1,y1){ const n = Math.ceil(Math.hypot(x1-x0,y1-y0)/8); for (let i=2;i<n;i++) if (blocked(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n)) return false; return true; }   // kein Stein zwischen Nest und erstem Futter
function findFree(R, tries, test){
  const g = G;
  for (let i=0;i<tries;i++){
    const x = g.x0+60+R()*(g.W-120), y = g.y0+60+R()*(g.H-120);
    if (blockedR(x,y,22) || g.nassF && g.nassF[gi(x,y)]) continue;
    if (test && !test(x,y)) continue;
    if (g.foods.some(f => Math.hypot(f.x-x,f.y-y) < 70)) continue;
    return {x,y};
  }
  return null;
}
function makeFood(x,y,kind,amt,R){
  R = R || rnd;
  const F = FOOD[kind];
  const a = amt ?? Math.round(F.amt*(.8+R()*.5));
  const f = {x,y,kind,amount:a,max:a,regen:F.regen||0,seed:Math.round(R()*1000),r:5+Math.sqrt(a)*.8};
  G.foods.push(f);
  return f;
}
function spawnAnt(c,type,x,y){
  const hp = antMaxHp(c,type), a = rnd()*Math.PI*2;
  c.ants.push({c,type, x:(x??c.x)+Math.cos(a)*6, y:(y??c.y)+Math.sin(a)*6, a, hp, maxHp:hp,
    carry:0, ck:null, state:0, str:1, age:0, life:TYPES[type].life*CM(c,type,'life')*(.85+rnd()*.3), cd:0, dead:false, ph:rnd()*6});
}

// ---------- save / restore ----------
const r1 = v => Math.round(v*10)/10;
function serialize(){
  const g = G;
  return {v:SAVE_VER, ins:packInsects(), opts:g.opts, t:g.t, steps:g.steps, rain:g.rain, nextSpider:g.nextSpider, nextFood:g.nextFood,
    spiderKills:g.spiderKills, bugKills:g.bugKills||0, stat:g.stat, goalDone:g.goalDone, minHp:g.minHp, cam:{...cam},
    label:(g.cfg.title || '')+' · '+(BIOMES[g.biome] || BIOMES.forest).n+' · '+SPECIES[g.colonies[0].spKey].n, savedAt:Date.now(),
    fog:Array.from(g.fog).join(''), feld:g.uw ? [g.x0,g.y0,g.W,g.H] : undefined, heimat:g.heimat,
    foods:g.foods.map(f => ({x:r1(f.x),y:r1(f.y),kind:f.kind,amount:r1(f.amount),max:f.max,regen:f.regen,seed:f.seed,r:r1(f.r),laub:f.laub > 0 ? r1(f.laub) : undefined,feind:f.feind || undefined})),
    spiders:g.spiders.map(s => ({kind:s.kind,x:r1(s.x),y:r1(s.y),a:r1(s.a),hp:s.hp,maxHp:s.maxHp,cd:0,ph:0,big:s.big && r1(s.big),boss:s.boss})), nextBeetle:g.nextBeetle,
    colonies:g.colonies.map(c => ({food:r1(c.food), hp:r1(c.hp), maxHp:c.maxHp, lastHit:c.lastHit, queue:c.queue, hatchT:c.hatchT,
      up:c.up, alive:c.alive, auto:c.auto, st:c.st, chambers:c.chambers, digSlot:c.digSlot, nest:c.nest ? packNest(c.nest) : null, mat:c.mat ? {soil:r1(c.mat.soil), chit:r1(c.mat.chit)} : null, rev:c.rev ? packRev(c) : undefined, xp:r1(c.xp), lv:c.lv, tp:c.tp, tal:c.tal, cd:c.cd, buff:c.buff,
      rally:c.rally ? {x:r1(c.rally.x), y:r1(c.rally.y), col:c.rally.col ? c.rally.col.id : -1} : null,
      ants:c.ants.map(a => [TYPE_IDX.indexOf(a.type), r1(a.x), r1(a.y), Math.round(a.a*100)/100, r1(a.hp), r1(a.maxHp), a.carry, a.ck, a.state, Math.round(a.age), Math.round(a.life), a.k||0])}))};
}
function restoreState(d){
  const g = G;
  Object.assign(g, {t:d.t, steps:d.steps, rain:d.rain, nextSpider:d.nextSpider, nextFood:d.nextFood, nextBeetle:d.nextBeetle ?? 999,
    spiderKills:d.spiderKills, bugKills:d.bugKills||0, stat:d.stat||{vets:0,events:0}, goalDone:d.goalDone, minHp:d.minHp});
  if (d.feld && g.uw) elFeld(...d.feld);
  for (let i=0;i<g.fog.length;i++) g.fog[i] = d.fog.charCodeAt(i) === 49 ? 1 : 0;
  g.foods = d.foods.map(f => ({...f}));
  g.spiders = d.spiders.map(s => ({...s, lastBy:null}));
  if (d.ins) unpackInsects(d.ins);
  d.colonies.forEach((s,i) => {
    const c = g.colonies[i]; if (!c) return;   // Rivalen aus alten Spielständen
    Object.assign(c, {food:s.food, hp:s.hp, maxHp:s.maxHp, lastHit:s.lastHit, queue:s.queue, hatchT:s.hatchT,
      up:s.up, alive:s.alive, auto:s.auto, st:s.st, chambers:s.chambers, digSlot:s.digSlot,
      xp:s.xp||0, lv:s.lv||1, tp:s.tp||0, tal:s.tal||{}, cd:s.cd||{}, buff:s.buff||{}});
    if (s.nest){ c.nest = unpackNest(s.nest); c.mat = s.mat || {soil:0, chit:0}; }
    else if (c.isPlayer) migrateNest(c);
    refreshMods(c);
    c.rally = s.rally ? {x:s.rally.x, y:s.rally.y, col:s.rally.col >= 0 ? g.colonies[s.rally.col] || null : null} : null;
    c.ants = s.ants.map(r => ({c, type:TYPE_IDX[r[0]], x:r[1], y:r[2], a:r[3], hp:r[4], maxHp:r[5], carry:r[6], ck:r[7],
      state:r[8], str:.6, age:r[9], life:r[10], cd:0, dead:false, ph:rnd()*6, k:r[11]||0, rk:(r[11]||0) >= 8 ? 2 : (r[11]||0) >= 3 ? 1 : 0}));
    if (s.rev) unpackRev(c,s.rev);
  });
  Object.assign(cam, d.cam);
  $('btnAuto').setAttribute('aria-pressed', String(g.colonies[0].auto));
}
// Spielstand: Versionsnummer mit Umbau je Version, Sicherungskopie, bei Fehlern wird nie etwas gelöscht
const SAVE_VER = 2, SAVE_BAK = SAVE_KEY+'.sicherung', SAVE_BAD = SAVE_KEY+'.defekt';
const SAVE_UP = {1:d => ({...d, v:2})};   // Version 1 → 2: Reviere kamen dazu, alte Felder unverändert
function saveGame(){
  if (!G || G.demo || G.over || G.opts.mode === 'duel') return; elFoto();
  if (!store.set(elAn() ? EL.key : SAVE_KEY, serialize()) && !store.warn){ store.warn = true; toast('Dein Fortschritt kann auf diesem Gerät gerade nicht gespeichert werden. Der Speicher ist voll oder gesperrt.','danger',9000); }
}
function tryLoad(d){
  if (!d || !(d.v <= SAVE_VER)) return false;   // neuere Stände nicht anfassen
  while (d.v < SAVE_VER) d = SAVE_UP[d.v](d);
  try { newGame(d.opts, d); return true; } catch(e){ dbgError(e,'laden'); return false; }
}
function loadGame(key = SAVE_KEY){
  const SAVE_BAK = key+'.sicherung', SAVE_BAD = key+'.defekt', d = store.get(key);
  if (tryLoad(d)){ store.set(SAVE_BAK, d); return true; }
  if (d) store.set(SAVE_BAD, d);
  const b = store.get(SAVE_BAK);
  if (tryLoad(b)){ toast('Der letzte Stand war beschädigt. Die Sicherung wurde geladen.','rain'); return true; }
  newGame({mode:'demo', biome:settings.biome});
  return false;
}

// ---------- background ----------
