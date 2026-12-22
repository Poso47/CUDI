// ---------- Erfolge (bleiben auf dem Gerät gespeichert) ----------
const ACH = [
  ['sammler',  'Vorratsmeister', '1000 Futter in einem Spiel gesammelt'],
  ['volk',     'Großes Volk',    '60 Ameisen gleichzeitig'],
  ['kammern',  'Baumeisterin',   '6 Kammern im Bau'],
  ['stufe10',  'Aufstrebendes Reich', 'Volk-Stufe 10 erreicht'],
  ['meister',  'Meisterbaumeisterin', 'Eine Kammer auf Stufe 5 ausgebaut'],
  ['spinne',   'Spinnenjägerin', 'Eine Wolfsspinne erlegt'],
  ['veteran',  'Veteranin ★★',   'Eine Soldatin mit 8 Siegen'],
  ['ausweich', 'Flink wie der Wind', 'Einem Schuh ohne Verluste ausgewichen'],
  ['winter',   'Winterfest',     'Den ersten Winter überstanden'],
  ['eroberer', 'Eroberin',       'Eine rivale Königin gestürzt'],
  ['sieg',     'Erster Sieg',    'Ein Spiel oder Level gewonnen'],
  ['herrscher','Herrin des Waldbodens', 'Das letzte Kampagnen-Level geschafft'],
];
const achDone = store.get('ameisenreich.ach') || {};
function achGive(id){
  if (achDone[id]) return;
  achDone[id] = Date.now(); store.set('ameisenreich.ach', achDone);
  const a = ACH.find(x => x[0] === id); if (!a) return;
  toast('Erfolg: '+a[1]+' – '+a[2],'good');
  const c = G && G.colonies[0]; if (c) fxText(c.x, c.y-50, '★ '+a[1], '#ffd37a');
}
function achCheck(){
  const g = G; if (!g || g.demo || g.over) return;
  const c = g.colonies[0]; if (!c || !c.isPlayer) return;
  if (c.st.gathered >= 1000) achGive('sammler');
  if (c.ants.length >= 60) achGive('volk');
  if (c.chambers.filter(ch => ch && ch.done).length >= 6) achGive('kammern');
  if (c.lv >= 10) achGive('stufe10');
  if (c.chambers.some(ch => ch && ch.done && (ch.lvl||1) >= 5)) achGive('meister');
  if (g.spiderKills > 0) achGive('spinne');
  if (c.ants.some(a => a.rk >= 2)) achGive('veteran');
  if (g.stat.events > 0) achGive('ausweich');
  if (g.seasons && g.t >= SEASON_LEN*4) achGive('winter');
  if (g.colonies.some(o => !o.isPlayer && !o.alive)) achGive('eroberer');
}
function renderAch(){
  const el = document.getElementById('achList'); if (!el) return;
  el.innerHTML = ACH.map(([id,n,d]) => `<div class="ach${achDone[id] ? ' on' : ''}" title="${d}"><b>${achDone[id] ? '★' : '☆'} ${n}</b><small>${d}</small></div>`).join('');
  document.getElementById('achCount').textContent = Object.keys(achDone).filter(k => ACH.some(a => a[0] === k)).length+' / '+ACH.length;
}
