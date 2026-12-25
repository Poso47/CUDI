// ---------- Futter draußen: liegt im Gras, wird sichtbar weniger ----------
const FU = {}, FUS = 200, FLAGE = [[0,14,1],[-50,2,.8],[50,6,.84],[-26,-26,.72],[30,-28,.68]], FFRUCHT = [['#d23a2c','255,196,70'],['#9ab83a','240,240,130'],['#e8913a','255,220,110'],['#7a3f8a','230,140,190']];
const FART = {sugar:v => ['pilz',90,[['#b5652f','#f6dcae'],['#c98a3c','#fff0cc'],['#9c4f33','#f0cfa8']][v%3]], crumb:() => ['nuss',74,[]], berry:() => ['beere',76,[]], leaf:() => ['samen',88,[]]};
function futterBild(k,st,v,W){   // W Gebiet, ohne Gebiet kein Gras davor (Anzeigen). st 0 voll, 1 angefressen, 2 Rest; einmal gezeichnet, danach nur kopiert
  const id = k+st+v+(W ? W.g[0] : ''); if (FU[id]) return FU[id]; const [c,x] = mkCv(FUS*2,FUS*2), R = mulberry32(v*7+k.length), L = []; x.scale(2,2); x.translate(FUS/2,FUS/2);
  const leg = (i,a,b,w,um) => { x.fillStyle = 'rgba(14,14,6,.3)'; x.beginPath(); x.ellipse(a+w*.1,b+w*.2,w*.46,w*.18,0,0,6.283); x.fill(); x.save(); x.translate(a,b); if (um) x.scale(-1,1); x.drawImage(i,-w/2,-w/2,w,w*i.height/i.width); x.restore(); };
  if (FART[k]){ const [n,w,a] = FART[k](v), i = kw(n,...a); for (const [p,q,s] of FLAGE.slice(0,[5,3,1][st])) L.push([q,p,w*s]); L.sort((a,b) => a[0]-b[0]).forEach(([q,p,s],j) => leg(i,p,q,s,(j+v)&1)); }
  else if (k === 'cake' || k === 'fruit') leg(kw('apfel',...FFRUCHT[k === 'cake' ? v%2 : 2+v%2],st),0,0,128-st*14,v&1);
  else if (k === 'aphid') leg(kw('laus',[10,6,2][st]),0,0,168,v&1);
  else leg(kw('rest',['#5a4a8a','#3f7a5a','#8a4a2e'][v%3]),0,0,[150,126,100][st],v&1);
  if (W && W.b[3] > .15) for (let i=0;i<9;i++){ const u = i/4-1; buschMal(x,W,i%6,u*56+(R()-.5)*8,46-u*u*20+R()*5,1.5+R()*.7); }
  return FU[id] = c; }
function futter(f){ const k = Math.max(0,f.amount)/f.max, W = weltVon(BIOMES[G.biome] ? G.biome : 'forest',G.bgKey < 0 ? 1 : G.bgKey), b = futterBild(f.kind,k > .6 ? 0 : k > .25 ? 1 : 2,f.seed%3,W), s = f.r*4; ctx.drawImage(b,f.x-s/2,f.y-s/2,s,s); }
