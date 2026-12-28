// Bot für das Revier-Spiel: node tools/revier-bot.mjs [Level, z. B. 1-5 oder 6,13|alle] [Läufe] [gut|kurz|ohne] [log|-] [wache]
// gut = Weg 9+ und Kriegerinnen, kurz = Königin bleibt oben, ohne = keine Kriegerinnen. wache = freie Plätze mit Verteidigerinnen füllen
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import url from 'url'; import fs from 'fs';   // LAUF=datei: jedes Ergebnis sofort als Zeile sichern
const [lv='alle', runs='3', styles='gut,kurz,ohne'] = process.argv.slice(2), page0 = url.fileURLToPath(new URL(process.env.INDEX || '../index.html', import.meta.url));
const jobs = []; for (const st of styles.split(',')) for (const l of lv === 'alle' ? [...Array(50).keys()].map(i => i+1) : lv.split(',').flatMap(x => { const [a,z=a] = x.split('-').map(Number); return [...Array(z-a+1).keys()].map(i => i+a); })) for (let r=0;r<+runs;r++) jobs.push({st,l:l-1,seed:(+process.env.SAAT||1000)+r*77,wache:process.argv[6] === 'wache'});
const b = await chromium.launch(), out = []; let bad = 0;
const work = async () => { for (let j; (j = jobs.shift());){ const p = await b.newPage({viewport:{width:900,height:700}}); p.on('pageerror', e => { bad++; console.log('FEHLER', e.message); });
  await p.goto('file://'+page0); await p.waitForTimeout(500);
  try { out.push({...j, ...await p.evaluate(({st,l,seed,wache,tier,queen,endlos}) => {
    const mem = {}, LOG = []; store.set = (k,v) => { mem[k] = v; }; store.get = k => mem[k] ?? null; speed = 0;
    for (const k of ['lasius','flavus','rufa','campo']) cards.c[k] = 1; cards.won = l; cards.rang = 1+KAP.filter(k => k.bis < l).length; if (cards.rang > 2){ cards.c.pogono = cards.c.cata = 1; } for (const k in cards.c) cards.c[k] = 1+Math.floor(Math.max(0,l-3)*.28);   // Karten, die ein Spieler bis hier im Mittel doppelt hat
    const deck = STORY[l].deck || (l > 12 ? ['lasius','flavus','rufa','campo','cata'] : l > 5 ? ['lasius','flavus','rufa','campo'] : ['lasius','flavus','rufa','campo']);
    if (l > 30){ cards.vl = l; for (const k of ['solen','odonto','dorylus']){ cards.c[k] = cards.c.pogono; deck.push(k); } if (l > 36){ cards.c.eciton = 3; deck.push('eciton'); } }   // Level 32 bis 50: 8 bis 9 Karten
    if (tier) for (const k of tier.split(',')){ cards.c[k] = 1; deck.splice(deck.indexOf('cata') >= 0 ? deck.indexOf('cata') : deck.length,1,k); }   // TIER=w0,z0: gezähmte Arten mitnehmen
    if (wache && !STORY[l].deck) for (const k of ['tetra','crema','mega','explo','dino']) if (deck.length < rvn()){ cards.c[k] = 1; deck.push(k); }
    if (endlos){ cards.vl = Math.max(cards.vl,l); cards.deck = deck; cards.queen = queen; elStart(seed); speed = 0; } else newGame({mode:'story', level:l, species:'lasius', queen, deck, seed}); setView('under');
    const c = G.colonies[0], N = c.nest, R = c.rev, path = [];
    const F = deck.filter(isR), use = deck.filter(s => st !== 'ohne' || !F.includes(s)), cx = NW>>1;
    if (st !== 'kurz'){   // Gang nach unten zu neuer Kammer
      const ok = i => N.t[i] !== 3, prev = new Map([[ENT0(),-1]]), q = [ENT0()]; let goal = -1;
      for (let h=0;h<q.length;h++){ const i = q[h], x = i%NW, y = (i/NW)|0; if (y >= 10 && [i,i+1,i+NW,i+NW+1].every(ok) && x < NW-1){ goal = i; break; } for (const n of nb4(i)) if (ok(n) && !prev.has(n)){ prev.set(n,i); q.push(n); } }
      for (let i=goal;i>=0;i=prev.get(i)) path.push(i); path.goal = goal; path.dug = 0;
      if (STORY[l].flut && goal >= 0){ const gx = goal%NW, gy = (goal/NW)|0, P = []; for (let y=gy+2;y<Math.min(NH-1,gy+8);y++) for (let x=gx-1;x<gx+3;x++){ const i = y*NW+x; if (x > 0 && x < NW-1 && N.t[i] !== 3) P.push(i); } path.pit = P; }
    }
    const tabu = i => path.includes(i) || i === ENT0() || queenTiles(c).includes(i) || i < NW || (i%NW === cx && i < NW*4) || (path.goal && [path.goal,path.goal+1,path.goal+NW,path.goal+NW+1].includes(i));
    const PL = {};   // Zone → Blöcke: erst graben, dann auf freier Fläche bauen
    const grow = (z,n) => { const P = PL[z] = PL[z] || []; for (let g=0;g<80 && P.length<n;g++){ let best = -1, bs = 1e9; const all = new Set(Object.values(PL).flat()); for (let i=0;i<N.t.length;i++){ if (all.has(i) || N.rv[i] || N.t[i] === 3 || tabu(i)) continue; if (isR(z) && Object.keys(PL).some(o => o !== z && isR(o) && PL[o].some(j => Math.abs(j%NW-i%NW) < 2 && Math.abs(((j/NW)|0)-((i/NW)|0)) < 2))) continue;   // ein Block Erde zwischen zwei Kämpferrevieren
        const nb = nb4(i), own = nb.some(j => P.includes(j)), near = own || (!P.length && nb.some(j => N.t[j] === 0 && flow(c,'ent',[ENT0()])[j] >= 0)); if (!near) continue; const s = (own ? 0 : 5)+TILE_WORK[N.t[i]]+Math.abs(((i/NW)|0)-(F.includes(z) ? 5 : 4))*.7+Math.random(); if (s < bs){ bs = s; best = i; } }
      if (best < 0) break; P.push(best); } };
    const bauen = () => { for (const z in PL) for (const i of PL[z]) if (N.t[i] === 0){ if (!N.rv[i]) revBau(c,i,z,true); } else if (!N.mk[i]) revMark(c,i,1); };
    if (F.length && deck.includes('campo')) setTask(c,'campo',[8,9,11,15,17,18,19,21,23,25,26,28,30].includes(l) ? 'kampf' : 'wache');
    if (STORY[l].goals.some(g => ['conquer','lion','bugs','spider'].includes(g.k))) for (const k of F) if (k !== 'campo' && NATUR[k].auf[0] !== 'kampf' && NATUR[k].auf.includes('kampf')) setTask(c,k,'kampf');
    let nextT = 0;
    while (!G.over && G.t < (endlos || 1700)){
      AR.step(30);
      { const kt = [240,600][path.kr = path.kr || 0]; if (kt && G.t >= kt){ (path.kw = path.kw || []).push(Math.round(R.kraft || 0)); path.kr++; } }
      if (R.solo){ R.sawQ = true; if (c.ants.length) for (const i of schacht(c)) revMark(c,i,1); continue; }   // Level 1 beginnt eingegraben
      if (G.t < nextT) continue; nextT = G.t+4;
      if (typeof faTipp === 'function' && st === 'gut'){ if (R.kugel) R.kugel.ruf = 1; for (const e of R.beben || []) if (e.t-G.t < 6) e.ruf = 1; for (const u of R.inv) if (u.tarn && ((u.satt || u.stN || 0) > 0)) faEnttarnt(u,true); else if (u.liegt > G.t) u.mark = 1; if (!c.rally){ const q = (G.graeb || [])[0]; if (q) faTipp(q); } }   // tippt wie ein Spieler, sobald ein Zeichen zu sehen ist
      const lagerN = 4+(l > 2 ? 4 : 0)+(l > 12 ? 4 : 0)+(STORY[l].goals.some(g => g.k === 'stock') ? 8 : 0), pop = wVoll(c), sam = rvPop(c,'flavus');
      grow('brut', 4); if (c.st.born >= 2) grow('lager', Math.min(lagerN, revStore(c)*.75 < c.food ? 99 : 4)); if (pop > wCap(c)-3 && c.food > 30) grow('brut', Math.min(l > 5 ? 14 : 10, (PL.brut||[]).length+1));
      if (c.st.born >= (l > 1 ? 2 : 0)) use.filter(isR).forEach((sp,k) => { const n0 = NATUR[sp].min; if (k && !rvReady(c,use.filter(isR)[k-1])) return; if (rvReady(c,sp) && rvPop(c,sp) >= rvCap(c,sp)-1 && zPlan(c,sp) < (l > 5 ? 12 : 9)) grow(sp,(PL[sp]||[]).length+1); else grow(sp,n0); if (rvReady(c,sp) && typeof aufEng === 'function' && l >= 3 && aufGeht(c,sp) && aufEng(c,sp) && c.food > 40 && c.mat.chit >= aufCost(c,sp)*.6) grow(sp,aufBl(c,sp)); });
      if (path.goal && !path.dug && (l < 3 || sam >= 6)){ path.dug = 1; for (const i of [...path,path.goal+1,path.goal+NW,path.goal+NW+1]) if (N.t[i]) revMark(c,i,1); }
      if (path.pit && path.dug && qDeep(c) >= 9 && !N.mk.some(m => m === 1)){ const B = gbZ(c), n = STORY[l].flut.v+(STORY[l].flut.plus||0)*B.fl+3; if (path.pit.filter(i => N.t[i] === 0).length < n){ const i = path.pit.find(i => N.t[i] && nb4(i).some(j => N.t[j] === 0)); if (i !== undefined) revMark(c,i,1); } }
      bauen();
      use.forEach((sp,i) => { let an; if (isW(sp)) an = sam >= 12 && F.reduce((s,k) => s+rvPop(c,k),0) >= 4; else if (isR(sp)) an = rvReady(c,sp) && sam >= (l > 5 ? 8 : 5); else if (sp === 'lasius') an = rvPop(c,sp) < (l > 5 ? 7 : 5) && sam >= 4; else if (sp === 'cata') an = !STORY[l].heat ? sam >= 14 && rvPop(c,sp) < 5 : sam >= 6; else an = sam < (F.some(k => rvReady(c,k) && rvPop(c,k) < rvCap(c,k)) ? 14+l*.4 : 99);
        R.auto[sp] = !!an; if (!an) R.q = R.q.filter(x => x !== sp); });
      if (STORY[l].goals.some(g => g.k === 'stock') && R.waveOk >= 3) for (const k of R.deck){ R.auto[k] = rvPop(c,k) < 6; if (!R.auto[k]) R.q = R.q.filter(x => x !== k); }
      if (l >= 3) for (const sp of [...F,...use]) if (Object.keys(R.ups).length < 1) aufwerten(c,sp);
      if (path.goal && qDeep(c) < 9 && !R.inv.length) moveQueen(c,path.goal%NW,(path.goal/NW)|0);
      if (((G.t/4)|0)%4 === 0){ tool = 'trail'; [...G.foods].filter(f => f.amount > 5).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,2).forEach(f => paint({x:c.x,y:c.y},{x:f.x,y:f.y})); tool = 'pan'; }
      // w = Kampfkraft in Waldameisen: wenige kräftige zählen mehr
      if (G.t >= (path.lt || 0)){ path.lt = G.t+30; LOG.push(Math.round(G.t)+':'+use.map(s => rvPop(c,s)+'/'+rvCap(c,s)).join(' ')+' F'+Math.round(c.food)+' B'+R.brood.length+' q'+R.q.length+' W'+pathLen(c)+' H'+Math.round(c.hp)+' E'+R.inv.length+'+'+G.bugs.filter(b=>b.wave).length+' k'+c.st.kills+' t'+c.st.lost+' n'+G.nests.map(n=>n.k[0]+Math.round(n.hp)+'b'+nestBugs(n)).join(',')+G.spiders.map(s=>' P'+Math.round(s.hp)+'@'+Math.round(Math.hypot(s.x-c.x,s.y-c.y))).join('')+(c.rally?' ZIEL '+c.ants.filter(a=>a.task==='kampf'&&!a.inn&&Math.hypot(a.x-c.rally.x,a.y-c.rally.y)<90).length:'')); } const kst = k => Math.sqrt(NATUR[k].hp*Math.max(1,NATUR[k].dmg)), w = Math.round(c.ants.reduce((s,a) => s+(a.task === 'kampf' ? Math.max(1,kst(a.sp)/kst('rufa')) : 0),0)); const lion = G.spiders.find(s => s.big), pit = G.spiders.filter(s => s.kind === 'pit').sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0], lb = G.bugs.find(b => b.herd && b.hp > 0), tg = G.nests[0] || (lb && w >= 4 ? lb : null) || (pit && w >= (lion ? 9 : 8) ? pit : w >= 10 && G.spiders.find(s => s.kind === 'beetle') || null); c.rally = tg && (w >= 10 || tg !== G.nests[0]) && !R.inv.length && !(l > 12 && (R.waveOn || (waveAt(STORY[l],R.wave) || {t:1e9}).t-G.t < 20)) ? {x:tg.x, y:tg.y, col:null} : null;
    }
    return {log:LOG, win:G.over && c.alive && c.hp > 0, t:Math.round(G.t), hp:Math.round(G.minHp*100), weg:pathLen(c), volk:c.ants.length, futter:Math.round(c.st.gathered), geb:c.st.born, tot:c.st.lost, kills:c.st.kills, wellen:R.waveOk, kraft:(path.kw || []).join('/'), nest:G.nestKills, ziele:goalInfo().map(g => Math.floor(g.cur)+'/'+g.tgt).join(' '), err:DBG.errors.length ? DBG.errors[0].msg.slice(0,200) : ''};
  }, {...j,tier:process.env.TIER || '',queen:process.env.KOENIGIN || 'fertile', endlos:+process.env.ENDLOS || 0})}); const o = out[out.length-1]; if (process.env.LAUF) fs.appendFileSync(process.env.LAUF,JSON.stringify({...o,log:0})+'\n'); } catch(e){ bad++; console.log('FEHLER L'+(j.l+1)+' '+j.seed+' '+String(e.message).slice(0,160)); } await p.close(); } };
await Promise.all([1,2,3,4].map(work)); await b.close();
for (const st of styles.split(',')) for (let l=0;l<50;l++){ const r = out.filter(o => o.st === st && o.l === l); if (!r.length) continue; const m = k => r.map(x => x[k]).join(','); console.log(`${st.padEnd(5)} L${l+1} Sieg ${r.filter(x => x.win).length}/${r.length} Zeit ${m('t')} minKönigin% ${m('hp')} Weg ${m('weg')} Volk ${m('volk')} Futter ${m('futter')} geb ${m('geb')} tot ${m('tot')} besiegt ${m('kills')} Kraft ${m('kraft')} Nester ${m('nest')} Ziele ${r.map(x => x.ziele).join(' | ')} ${r.map(x => x.err).filter(Boolean)[0] || ''}`); }
if (process.argv[5] && process.argv[5] !== '-') for (const o of out) console.log(o.st,o.l+1,o.seed,'\n  '+o.log.join('\n  '));
process.exit(bad ? 1 : 0);
