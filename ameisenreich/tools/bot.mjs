// Balance-Bot: spielt Level wie ein durchschnittlicher Spieler und misst Dauer, Verluste, Chitin.
// node tools/bot.mjs [level,level|alle|frei] [max. Spielminuten] [Wiederholungen]
import path from 'path'; import url from 'url';
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs'); }
const page = 'file://' + path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../index.html');
const [which='alle', maxMin='20', reps='1'] = process.argv.slice(2);
import os from 'os';
const errs = [], N = Math.max(1, Math.min(4, os.cpus().length));   // ein Browser je Kern
const bs = await Promise.all([...Array(N)].map(() => pw.chromium.launch()));
const ps = await Promise.all(bs.map(async b => { const p = await b.newPage({viewport:{width:500,height:400}}); p.on('pageerror', e => errs.push(e.message)); await p.goto(page); await p.waitForTimeout(800); return p; }));
const p = ps[0];
const nLv = await p.evaluate(() => LEVELS.length);
const jobs = which === 'frei' ? ['easy','normal','hard'] : which === 'alle' ? [...Array(nLv).keys()] : which.split(',').map(Number);
const todo = jobs.flatMap(j => Array(+reps).fill(j)), out = [];
await Promise.all(ps.map(async p => { while (todo.length){ const job = todo.shift();
  const r = await p.evaluate(([job,maxMin]) => {
    begin(typeof job === 'number' ? {mode:'campaign', level:job, species:'rufa', queen:'fertile'} : {mode:'free', diff:job, size:'medium', seasons:true, species:'rufa', queen:'fertile', biome:'forest'});
    setSpeed(0); const g = G, c = g.colonies[0], cx = NW>>1, log = {};
    const mark = (x0,x1,y0,y1) => { for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) markTile(c,x,y,true); };
    const plan = ['store','brood','brood','fungus','guard','store','brood','fungus','honey','brood','guard','store']; let pi = 0, stage = 0;
    const goal = k => g.goals.some((q,i) => q.k === k && !g.goalDone[i]);
    while (g.t < maxMin*60 && !g.over && c.alive){
      AR.step(60); if (g.over) break;
      const n = {...c.n}; for (const q of c.queue) n[q]++;
      if (nextDigTile(c) < 0 && stage < 6){ const y = 5+stage*3; mark(cx-6,cx+5,y,y+1); mark(cx,cx,y+2,y+2); stage++; }
      if (nextDigTile(c) < 0 && c.mat.soil < 60){ let k = 0; for (let y=5;y<NH && k<8;y++) for (let x=cx-7;x<cx+7 && k<8;x++) if (diggable(c.nest.t[nIdx(x,y)]) && reachable(c,nIdx(x,y))){ markTile(c,x,y,true); k++; } }
      if (c.digSlot < 0 && pi < plan.length && canBuild(c,plan[pi])){
        out: for (let y=0;y<NH;y++) for (let x=0;x<NW;x++) if (x !== cx && x !== cx-1){ const q = placeAt(c,plan[pi],x,y); if ((cx < q.gx || cx >= q.gx+ROOM[plan[pi]].w) && spotOk(c,plan[pi],q.gx,q.gy) && buildRoom(c,plan[pi],x,y,true)){ pi++; log.room1 ??= g.t|0; break out; } }
      }
      for (const t of TALENTS) if (c.tp > 0) learn(c,t.id);
      const war = g.nests.length > 0 || goal('spider') || goal('bugs') || goal('kills');
      const type = n.scout < 2 ? 'scout' : n.worker < 16 ? 'worker' : war && n.soldier < n.worker*.8 ? 'soldier' : c.lv >= 4 && n.nurse < 4 ? 'nurse' : c.lv >= 6 && n.digger < 3 ? 'digger' : 'worker';
      const calm = g.t-c.lastHit > 8 && n.worker >= 14 && (!war || n.soldier >= Math.min(24, g.t/25));
      const saving = calm && ((pi < 8 && c.digSlot < 0) || (pi >= 3 && UPS.some(u => c.up[u.k] < 2 && c.mat.chit >= upChit(c.up[u.k]))));
      if (!saving && c.queue.length < 3 && c.ants.length+c.queue.length < capOf(c)) enqueue(c,type);
      if (pi >= 3) for (const u of UPS) if (c.up[u.k] < 3 && c.food >= upCost(u,c.up[u.k]) && buyUp(c,u.k)) log.res1 ??= g.t|0;
      if (pi >= 5) c.chambers.forEach((ch,i) => { if (ch && ch.done && c.digSlot < 0 && c.food > upgCost(c,ch)+60) upgradeChamber(c,i); });
      if (g.steps % 600 < 60){ const vis = g.foods.filter(f => f.amount > 5 && g.fog[((f.y/FC)|0)*g.FW+((f.x/FC)|0)]).sort((a,q) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y)).slice(0,2); tool = 'trail'; for (const f of vis) paint({x:c.x,y:c.y},{x:f.x,y:f.y}); tool = 'pan'; }
      for (const a in ACTS) if (hasAct(c,a) && actReady(c,a) && (a !== 'wall' || c.hp < c.maxHp*.5)) useAct(c,a);
      const beast = (goal('spider') || goal('bugs')) && g.spiders[0], pw = q => nestBugs(q)*INSECTS[q.k].hp*(1+.2*q.T)/(1-bugArm(q.k,q.T)) + Math.hypot(q.x-c.x,q.y-c.y), foe = g.nests.slice().sort((a,q) => pw(a)-pw(q))[0];
      if (g.t-c.lastHit < 5) c.rally = null;
      else if (beast && n.soldier >= 8) c.rally = {x:beast.x,y:beast.y,col:null};
      else if (foe && n.soldier >= (c.rally ? 5 : 14+7*(log.rueckzug||0))) c.rally = {x:foe.x,y:foe.y,col:null}; else if (c.rally){ c.rally = null; log.rueckzug = Math.min(4,(log.rueckzug||0)+1); };
    }
    const won = c.alive && g.goalDone.every(Boolean) && (g.goalDone.length > 0);
    return {erg:won ? 'SIEG' : c.alive ? 'Zeit um' : 'VERLOREN', min:+(g.t/60).toFixed(1), volk:c.ants.length, lv:c.lv, kammern:c.chambers.filter(Boolean).length, dug:c.nest.dug, erde:c.mat.soil|0, chitin:c.mat.chit|0, forschung:Object.values(c.up).reduce((a,q)=>a+q,0), ...log, ziele:g.goalDone.map(q=>q?1:0).join(''), verl:c.st.lost, kills:c.st.kills, nk:g.nestKills, T:insT(), nester:g.nests.map(n => n.k+n.T+':'+nestBugs(n)).join(' ')};
  }, [job,+maxMin]);
  out.push([jobs.indexOf(job), (typeof job === 'number' ? 'L'+(job+1) : job)+' '+Object.entries(r).map(([k,v]) => k+'='+v).join(' ')]);
} }));
out.sort((a,q) => a[0]-q[0]).forEach(o => console.log(o[1]));
console.log('Fehler:', errs.length ? [...new Set(errs)].slice(0,3) : 'keine'); await Promise.all(bs.map(b => b.close()));
