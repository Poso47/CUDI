// ---------- Futter draußen: Pilze, Ähren, Nüsse, Kräuter und Äpfel, eigene Zeichnung im Stil des Nests ----------
const FU = {}, FUS = 120;
function futterBild(k,st,v){   // st 0 voll, 1 angefressen, 2 Rest; einmal gezeichnet, danach nur kopiert
  const id = k+st+v; if (FU[id]) return FU[id];
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = FUS; const x = cv2.getContext('2d'), n = [5,3,1][st], L = '#2e1c10';
  x.translate(FUS/2,FUS/2); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 3; x.strokeStyle = L;
  const el = (a,b,rx,ry,r,c) => { x.beginPath(); x.ellipse(a,b,rx,ry,r,0,6.283); x.fillStyle = c; x.fill(); x.stroke(); };
  const licht = (a,b,rx,ry,r) => { x.beginPath(); x.ellipse(a,b,rx,ry,r,0,6.283); x.fillStyle = 'rgba(255,255,255,.38)'; x.fill(); };
  const P = [[0,8,1],[-25,14,.72],[25,16,.76],[-13,-20,.66],[17,-18,.62]];
  x.save(); x.fillStyle = 'rgba(0,0,0,.26)'; x.beginPath(); x.ellipse(3,24,st === 2 ? 22 : 42,13,0,0,6.283); x.fill(); x.restore();
  const l = P.slice(0,n).sort((a,b) => a[1]-b[1]);
  if (k === 'sugar') for (const [a,b,s] of l){   // Pilze
    x.save(); x.translate(a,b); x.scale(s,s); x.lineWidth = 3/s;
    x.beginPath(); x.moveTo(-7,-4); x.quadraticCurveTo(-6,10,-10,18); x.quadraticCurveTo(0,24,10,18); x.quadraticCurveTo(6,10,7,-4); x.closePath(); x.fillStyle = '#f3e3c3'; x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-23,-3); x.bezierCurveTo(-21,-31,21,-31,23,-3); x.quadraticCurveTo(0,6,-23,-3); x.fillStyle = ['#b5652f','#c98a3c','#9c4f33'][v%3]; x.fill(); x.stroke(); licht(-8,-17,7,3.5,-.5); x.restore();
  } else if (k === 'crumb'){   // Haselnüsse
    for (const [a,b,s] of l){ x.save(); x.translate(a,b); x.scale(s,s); x.lineWidth = 3/s; x.rotate((a+v)*.03); el(0,0,17,20,0,'#b9743a');
      x.beginPath(); x.moveTo(-16,-5); x.quadraticCurveTo(-13,-21,0,-20); x.quadraticCurveTo(13,-21,16,-5); x.quadraticCurveTo(0,-11,-16,-5); x.fillStyle = '#e2c08a'; x.fill(); x.stroke(); licht(-6,4,3.5,7,.2); x.restore(); }
  } else if (k === 'leaf'){   // Ähren mit Körnern
    for (let i=0;i<n;i++){ x.save(); x.rotate((i-(n-1)/2)*.42+(v%3-1)*.1); x.beginPath(); x.moveTo(0,38); x.lineTo(0,-24); x.strokeStyle = '#7b8b34'; x.lineWidth = 4; x.stroke(); x.strokeStyle = L; x.lineWidth = 2.4;
      for (let j=0;j<4;j++) for (const q of [-1,1]) el(q*6,4-j*11,5,8,q*.45,'#e8bd4c'); el(0,-38,5,8,0,'#f0cb62'); x.restore(); }
  } else if (k === 'cake'){   // Apfel
    const s = [1,.86,.66][st]; x.scale(s,s); x.beginPath(); x.moveTo(0,-20); x.bezierCurveTo(16,-36,44,-24,38,6); x.bezierCurveTo(34,34,14,40,0,33); x.bezierCurveTo(-14,40,-34,34,-38,6); x.bezierCurveTo(-44,-24,-16,-36,0,-20); x.fillStyle = v%2 ? '#d5402f' : '#a9c23f'; x.fill(); x.stroke(); licht(-19,-6,6,12,.4);
    x.beginPath(); x.moveTo(0,-20); x.quadraticCurveTo(1,-32,7,-39); x.lineWidth = 5; x.stroke(); x.lineWidth = 3; el(17,-36,11,5.5,-.35,'#6fa03a');
    if (st) for (const [a,b] of [[30,-6],[33,10],[22,20]]) { x.beginPath(); x.arc(a,b,11,0,6.283); x.fillStyle = '#f6e6b4'; x.fill(); }
  }
  return FU[id] = cv2;
}
function futter(f){ const k = Math.max(0,f.amount)/f.max, b = futterBild(f.kind, k > .6 ? 0 : k > .25 ? 1 : 2, f.seed%3), s = f.r*3.1; ctx.drawImage(b, f.x-s/2, f.y-s/2, s, s); }
