// Bot für das Revier-Spiel: node tools/revier-bot.mjs [Level 1-13|alle] [Läufe] [gut|kurz|ohne]
// gut = Weg 9+ und Kriegerinnen, kurz = Königin bleibt oben, ohne = keine Kriegerinnen
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import url from 'url';
const [lv='alle', runs='3', styles='gut,kurz,ohne'] = process.argv.slice(2), page0 = url.fileURLToPath(new URL('../index.html', import.meta.url));
const jobs = []; for (const st of styles.split(',')) for (const l of lv === 'alle' ? [1,2,3,4,5,6,7,8,9,10,11,12,13] : lv.split(',').map(Number)) for (let r=0;r<+runs;r++) jobs.push({st,l:l-1,seed:1000+r*77});
const b = await chromium.launch(), out = []; let bad = 0;
const work = async () => { for (let j; (j = jobs.shift());){ const p = await b.newPage({viewport:{width:900,height:700}}); p.on('pageerror', e => { bad++; console.log('FEHLER', e.message); });
  await p.goto('file://'+page0); await p.waitForTimeout(500);
  out.push({...j, ...await p.evaluate(({st,l,seed}) => {
    const mem = {}, LOG = []; store.set = (k,v) => { mem[k] = v; }; store.get = k => mem[k] ?? null; speed = 0;
    for (const k of ['lasius','flavus','rufa','campo']) cards.c[k] = 1; cards.won = l; cards.rang = l > 5 ? 2 : 1;
    const deck = STORY[l].deck || (l > 5 ? ['lasius','flavus','rufa','campo'] : ['lasius','rufa',l === 3 ? 'flavus' : 'campo']);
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
    if (F.length && deck.includes('campo')) setTask(c,'campo',[8,9,11].includes(l) ? 'kampf' : 'wache');
    let nextT = 0;
    while (!G.over && G.t < 1100){
      AR.step(30);
      if (G.t < nextT) continue; nextT = G.t+4;
      use.forEach((sp,i) => { if (i > 0 && c.ants.length < 8) return; const n0 = Math.max(NATUR[sp].min, sp === 'lasius' ? 6 : 4), cap = rvCap(c,sp), full = cap && rvPop(c,sp) >= cap-1; if (planned(c,sp) < n0) grow(sp,n0); else if (full && !(sp === 'flavus' && l > 5) && planned(c,sp) === rvTiles(c,sp).length && planned(c,sp) < (sp === 'lasius' ? 12 : 14)) grow(sp,planned(c,sp)+2); R.auto[sp] = !(sp === 'flavus' && l > 5 && rvPop(c,sp) >= 6); if (!R.auto[sp]) R.q = R.q.filter(x => x !== sp); });
      if (path.goal && qDeep(c) < 9 && !R.inv.length) moveQueen(c,path.goal%NW,(path.goal/NW)|0);
      if (l >= 2 && !c.chambers.some(ch => ch && ch.type === 'store') && c.food > 60){ /* Futterlager ist freiwillig */ }
      if (((G.t/4)|0)%4 === 0){ tool = 'trail'; [...G.foods].filter(f => f.amount > 5).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,2).forEach(f => paint({x:c.x,y:c.y},{x:f.x,y:f.y})); tool = 'pan'; }
      if (G.t >= (path.lt || 0)){ path.lt = G.t+30; LOG.push(Math.round(G.t)+':'+use.map(s => rvPop(c,s)+'/'+rvCap(c,s)).join(' ')+' F'+Math.round(c.food)+' B'+R.brood.length+' q'+R.q.length+' W'+pathLen(c)+' H'+Math.round(c.hp)+' E'+R.inv.length+'+'+G.bugs.filter(b=>b.wave).length+' k'+c.st.kills+' t'+c.st.lost+' n'+G.nests.map(n=>n.k[0]+Math.round(n.hp)+'b'+nestBugs(n)).join(',')+G.spiders.map(s=>' P'+Math.round(s.hp)+'@'+Math.round(Math.hypot(s.x-c.x,s.y-c.y))).join('')+(c.rally?' ZIEL '+c.ants.filter(a=>a.task==='kampf'&&!a.inn&&Math.hypot(a.x-c.rally.x,a.y-c.rally.y)<90).length:'')); } const w = c.ants.filter(a => a.task === 'kampf').length; const lion = G.spiders.find(s => s.big), pit = G.spiders.filter(s => s.kind === 'pit').sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0], lb = G.bugs.find(b => b.herd && b.hp > 0), tg = G.nests[0] || (lb && w >= 4 ? lb : null) || (pit && w >= (lion ? 9 : 8) ? pit : null); c.rally = tg && (w >= 10 || tg !== G.nests[0]) && !R.inv.length ? {x:tg.x, y:tg.y, col:null} : null;
    }
    return {log:LOG, win:G.over && c.alive && c.hp > 0, t:Math.round(G.t), hp:Math.round(G.minHp*100), weg:pathLen(c), volk:c.ants.length, futter:Math.round(c.st.gathered), geb:c.st.born, tot:c.st.lost, kills:c.st.kills, wellen:R.waveOk, ziele:goalInfo().map(g => Math.floor(g.cur)+'/'+g.tgt).join(' '), err:DBG.errors.length ? DBG.errors[0].msg.slice(0,200) : ''};
  }, j)}); await p.close(); } };
await Promise.all([1,2,3,4].map(work)); await b.close();
for (const st of styles.split(',')) for (let l=0;l<13;l++){ const r = out.filter(o => o.st === st && o.l === l); if (!r.length) continue; const m = k => r.map(x => x[k]).join(','); console.log(`${st.padEnd(5)} L${l+1} Sieg ${r.filter(x => x.win).length}/${r.length} Zeit ${m('t')} minKönigin% ${m('hp')} Weg ${m('weg')} Volk ${m('volk')} Futter ${m('futter')} geb ${m('geb')} tot ${m('tot')} besiegt ${m('kills')} Ziele ${r.map(x => x.ziele).join(' | ')} ${r.map(x => x.err).filter(Boolean)[0] || ''}`); }
if (process.argv[5]) for (const o of out) console.log(o.st,o.l+1,o.seed,'\n  '+o.log.join('\n  '));
process.exit(bad ? 1 : 0);
