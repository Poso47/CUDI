// Bot für das Revier-Spiel: node tools/revier-bot.mjs [Level, z. B. 1-5 oder 6,13|alle] [Läufe] [gut|kurz|ohne] [log|-] [wache]
// gut = Weg 9+ und Kriegerinnen, kurz = Königin bleibt oben, ohne = keine Kriegerinnen. wache = freie Plätze mit Verteidigerinnen füllen
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import url from 'url';
const [lv='alle', runs='3', styles='gut,kurz,ohne'] = process.argv.slice(2), page0 = url.fileURLToPath(new URL('../index.html', import.meta.url));
const jobs = []; for (const st of styles.split(',')) for (const l of lv === 'alle' ? [...Array(31).keys()].map(i => i+1) : lv.split(',').flatMap(x => { const [a,z=a] = x.split('-').map(Number); return [...Array(z-a+1).keys()].map(i => i+a); })) for (let r=0;r<+runs;r++) jobs.push({st,l:l-1,seed:1000+r*77,wache:process.argv[6] === 'wache'});
const b = await chromium.launch(), out = []; let bad = 0;
const work = async () => { for (let j; (j = jobs.shift());){ const p = await b.newPage({viewport:{width:900,height:700}}); p.on('pageerror', e => { bad++; console.log('FEHLER', e.message); });
  await p.goto('file://'+page0); await p.waitForTimeout(500);
  out.push({...j, ...await p.evaluate(({st,l,seed,wache}) => {
    const mem = {}, LOG = []; store.set = (k,v) => { mem[k] = v; }; store.get = k => mem[k] ?? null; speed = 0;
    for (const k of ['lasius','flavus','rufa','campo']) cards.c[k] = 1; cards.won = l; cards.rang = 1+KAP.filter(k => k.bis < l).length; if (cards.rang > 2){ cards.c.pogono = cards.c.cata = 1; } for (const k in cards.c) cards.c[k] = 1+Math.floor(Math.max(0,l-3)*.28);   // Karten, die ein Spieler bis hier im Mittel doppelt hat
    const deck = STORY[l].deck || (l > 12 ? ['lasius','flavus','rufa','campo','cata'] : l > 5 ? ['lasius','flavus','rufa','campo'] : ['lasius','rufa',l === 3 ? 'flavus' : 'campo']);
    if (wache && !STORY[l].deck) for (const k of ['tetra','crema','mega','explo','dino']) if (deck.length < rvn()){ cards.c[k] = 1; deck.push(k); }
    newGame({mode:'story', level:l, species:'lasius', queen:'fertile', deck, seed}); setView('under');
    const c = G.colonies[0], N = c.nest, R = c.rev, path = [];
    const F = deck.filter(s => ['kampf','wache'].includes(NATUR[s].auf[0])), use = deck.filter(s => st !== 'ohne' || !F.includes(s));
    if (st !== 'kurz' && l > 0){   // Gang nach unten zu neuer Kammer
      const ok = i => N.t[i] !== 3, prev = new Map([[ENT0(),-1]]), q = [ENT0()]; let goal = -1;
      for (let h=0;h<q.length;h++){ const i = q[h], x = i%NW, y = (i/NW)|0; if (y >= 10 && [i,i+1,i+NW,i+NW+1].every(ok) && x < NW-1){ goal = i; break; } for (const n of nb4(i)) if (ok(n) && !prev.has(n)){ prev.set(n,i); q.push(n); } }
      for (let i=goal;i>=0;i=prev.get(i)) path.push(i); for (const i of [...path,goal+1,goal+NW,goal+NW+1]) revMark(c,i,1); path.goal = goal;
    }
    const grow = (sp,n) => { let k = planned(c,sp); for (let g=0;g<80 && k<n;g++){ let best = -1, bs = 1e9; for (let i=0;i<N.t.length;i++){ if (N.rv[i] || N.t[i] === 3 || path.includes(i) || queenTiles(c).includes(i) || [path.goal,path.goal+1,path.goal+NW,path.goal+NW+1].includes(i) || i < NW || i === ENT0() || i%NW === NW>>1 && i < NW*4) continue;
        const nb = nb4(i), own = nb.some(j => N.rv[j] === rvId(c,sp)), near = own || (!k && nb.some(j => N.t[j] === 0 || path.includes(j))); if (!near) continue; const s = (own ? 0 : 5)+TILE_WORK[N.t[i]]+Math.abs(((i/NW)|0)-(F.includes(sp) ? 4 : 5))*.7+Math.random(); if (s < bs){ bs = s; best = i; } }
      if (best < 0) break; revAssign(c,best,sp,true); k++; } };
    if (F.length && deck.includes('campo')) setTask(c,'campo',[8,9,11,15,17,18,19,21,23,25,26,28,30].includes(l) ? 'kampf' : 'wache');
    if (l > 2 && deck.includes('flavus')) path.sam = 1;
    let nextT = 0;
    while (!G.over && G.t < 1700){
      AR.step(30);
      if (G.t < nextT) continue; nextT = G.t+4;
      use.forEach((sp,i) => { if (i > 0 && c.ants.length < 8) return; if (isW(sp)){ R.auto[sp] = rvPop(c,'lasius') >= 12 && F.reduce((s,k) => s+rvPop(c,k),0) >= 4; if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); return; } /* erst Futter und Kriegerinnen im Nest */ const n0 = Math.max(NATUR[sp].min, sp === 'lasius' ? 6 : 4), cap = rvCap(c,sp), full = cap && rvPop(c,sp) >= cap-1; if (planned(c,sp) < n0) grow(sp,n0); else if (full && !(sp === 'flavus' && l > 5) && planned(c,sp) === rvTiles(c,sp).length && planned(c,sp) < (sp === 'lasius' ? 12 : 14)) grow(sp,planned(c,sp)+2); R.auto[sp] = (i === 0 || l < 3 || rvPop(c,'lasius') >= 12 || rvPop(c,sp) < (sp === 'flavus' ? 2 : 0) || (sp === 'cata' && STORY[l].heat && rvPop(c,'lasius') >= 8)) && !(sp === 'flavus' && l > 5 && rvPop(c,sp) >= 6); if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); });
      if (path.sam && rvPop(c,'flavus') >= 2 && c.rev.task.lasius !== 'sammeln') setTask(c,'lasius','sammeln');
      if (STORY[l].goals.some(g => g.k === 'stock') && R.waveOk >= 2){   // Vorrat: Futterlager graben und bauen, danach Brut anhalten
        if (!path.st){ const o = i => N.t[i] !== 3 && N.t[i] !== 0 && !N.rv[i]; for (let i=NW*3;i<NW*(NH-2) && !path.st;i++) if (i%NW < NW-1 && [i,i+1,i+NW,i+NW+1].every(o) && [i-1,i+2,i-NW,i+NW*2].some(j => N.t[j] === 0 && flow(c,'ent',[ENT0()])[j] >= 0)){ path.st = i; for (const j of [i,i+1,i+NW,i+NW+1]) revMark(c,j,1); } }
        else if (!c.chambers.some(ch => ch && ch.type === 'store')) buildRoom(c,'store',path.st%NW,(path.st/NW)|0,true);
        if (R.waveOk >= 3) for (const k of R.deck) { R.auto[k] = rvPop(c,k) < 6; if (!R.auto[k]) R.q = R.q.filter(x => x !== k); } }
      if (path.goal && qDeep(c) < 9 && !R.inv.length) moveQueen(c,path.goal%NW,(path.goal/NW)|0);
      if (l >= 2 && !c.chambers.some(ch => ch && ch.type === 'store') && c.food > 60){ /* Futterlager ist freiwillig */ }
      if (((G.t/4)|0)%4 === 0){ tool = 'trail'; [...G.foods].filter(f => f.amount > 5).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,2).forEach(f => paint({x:c.x,y:c.y},{x:f.x,y:f.y})); tool = 'pan'; }
      if (G.t >= (path.lt || 0)){ path.lt = G.t+30; LOG.push(Math.round(G.t)+':'+use.map(s => rvPop(c,s)+'/'+rvCap(c,s)).join(' ')+' F'+Math.round(c.food)+' B'+R.brood.length+' q'+R.q.length+' W'+pathLen(c)+' H'+Math.round(c.hp)+' E'+R.inv.length+'+'+G.bugs.filter(b=>b.wave).length+' k'+c.st.kills+' t'+c.st.lost+' n'+G.nests.map(n=>n.k[0]+Math.round(n.hp)+'b'+nestBugs(n)).join(',')+G.spiders.map(s=>' P'+Math.round(s.hp)+'@'+Math.round(Math.hypot(s.x-c.x,s.y-c.y))).join('')+(c.rally?' ZIEL '+c.ants.filter(a=>a.task==='kampf'&&!a.inn&&Math.hypot(a.x-c.rally.x,a.y-c.rally.y)<90).length:'')); } const w = c.ants.filter(a => a.task === 'kampf').length; const lion = G.spiders.find(s => s.big), pit = G.spiders.filter(s => s.kind === 'pit').sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0], lb = G.bugs.find(b => b.herd && b.hp > 0), tg = G.nests[0] || (lb && w >= 4 ? lb : null) || (pit && w >= (lion ? 9 : 8) ? pit : w >= 10 && G.spiders.find(s => s.kind === 'beetle') || null); c.rally = tg && (w >= 10 || tg !== G.nests[0]) && !R.inv.length && !(l > 12 && (R.waveOn || (waveAt(STORY[l],R.wave) || {t:1e9}).t-G.t < 20)) ? {x:tg.x, y:tg.y, col:null} : null;
    }
    return {log:LOG, win:G.over && c.alive && c.hp > 0, t:Math.round(G.t), hp:Math.round(G.minHp*100), weg:pathLen(c), volk:c.ants.length, futter:Math.round(c.st.gathered), geb:c.st.born, tot:c.st.lost, kills:c.st.kills, wellen:R.waveOk, ziele:goalInfo().map(g => Math.floor(g.cur)+'/'+g.tgt).join(' '), err:DBG.errors.length ? DBG.errors[0].msg.slice(0,200) : ''};
  }, j)}); await p.close(); } };
await Promise.all([1,2,3,4].map(work)); await b.close();
for (const st of styles.split(',')) for (let l=0;l<31;l++){ const r = out.filter(o => o.st === st && o.l === l); if (!r.length) continue; const m = k => r.map(x => x[k]).join(','); console.log(`${st.padEnd(5)} L${l+1} Sieg ${r.filter(x => x.win).length}/${r.length} Zeit ${m('t')} minKönigin% ${m('hp')} Weg ${m('weg')} Volk ${m('volk')} Futter ${m('futter')} geb ${m('geb')} tot ${m('tot')} besiegt ${m('kills')} Ziele ${r.map(x => x.ziele).join(' | ')} ${r.map(x => x.err).filter(Boolean)[0] || ''}`); }
if (process.argv[5] && process.argv[5] !== '-') for (const o of out) console.log(o.st,o.l+1,o.seed,'\n  '+o.log.join('\n  '));
process.exit(bad ? 1 : 0);
