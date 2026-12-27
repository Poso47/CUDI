// Skizze „Freunde einladen“: jeder Freund bekommt eine Höhle im Nest, seine Königin zieht ein. Nur Bild, noch nicht im Spiel
window.freunde = () => {
  const K = '#241019', H = [[78,76,64,47],[222,60,62,44],[386,88,92,62],[196,226,64,47],[392,238,100,64]];   // Höhlen: Mitte und halbe Größe, 3 und 5 sind groß
  const blob = ([x,y,a,b],s,d = 0) => { let p = ''; const n = 9, P = [...Array(n).keys()].map(i => { const t = i/n*6.283, r = 1+.075*Math.sin(i*2.7+s*1.9)+.05*Math.cos(i*4.1+s); return [x+Math.cos(t)*(a+d)*r, y+Math.sin(t)*(b+d)*r]; }); for (let i=0;i<n;i++){ const q = P[i], z = P[(i+1)%n], m = [(q[0]+z[0])/2,(q[1]+z[1])/2]; p += (i ? '' : `M${((P[n-1][0]+q[0])/2).toFixed(1)} ${((P[n-1][1]+q[1])/2).toFixed(1)}`)+`Q${q.map(v => v.toFixed(1))} ${m.map(v => v.toFixed(1))}`; } return p+'Z'; };
  const gang = 'M78 80C130 66 160 78 222 64C280 52 320 82 386 92C420 130 330 168 270 178C226 184 200 200 196 226C250 262 310 222 392 240';
  const svg = `<svg style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible" viewBox="0 0 520 326">
   <path d="${gang}" fill="none" stroke="${K}" stroke-width="35" stroke-linecap="round"/>${H.map((h,i) => `<path d="${blob(h,i,3.4)}" fill="${K}"/>`).join('')}
   <path d="${gang}" fill="none" stroke="#5b2f1e" stroke-width="28" stroke-linecap="round"/>${H.map((h,i) => `<path d="${blob(h,i)}" fill="#5b2f1e"/>`).join('')}
   ${H.map((h,i) => `<path d="${blob([h[0]+4,h[1]+6,h[2]-7,h[3]-7],i)}" fill="${i < 2 ? '#8a4c2b' : '#6b3a24'}"/><path d="M${h[0]-h[2]*.72} ${h[1]+h[3]*.52}q${h[2]*.4} ${7+i%2*3} ${h[2]*.75} 1t${h[2]*.7} -3" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`).join('')}
   ${[[140,71],[158,76],[300,74],[352,152],[330,160],[262,240],[284,236]].map(([x,y],i) => `<path d="M${x} ${y}l${4+i%3} 1.5" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`).join('')}</svg>`;
  const ant = (n,x,y,b,sp) => tuB(n,x,y,b,b*.74,sp ? 'transform:scaleX(-1)' : ''), lohn = (x,y) => tuB('tropfen',x,y,23,31)+tuW('40',x+38,y+16,17);
  return `<div class="bu">
   <div class="w" style="${tuP(6,2,284,322)}">${tuB('tafel',12,2,262,150)}${tuW('Dein Code',143,30,17,'du')}${tuW('AMEISE 4827',143,68,31,'du')}${tuW('Gilt für fünf Freunde',143,110,14.5,'du')}
    ${tuB('brett_gruen',14,160,258,66)}${tuW('Freund einladen',143,190,24,'du')}
    ${tuB('stufe_hoch',14,238,258,86)}${tuB('geschenk',26,250,60,54)}${tuW('Für deinen Freund',180,264,15)}${tuB('tropfen',114,276,25,34)}${tuW('60 zum Start',198,295,16.5)}</div>
   <div class="w" style="${tuP(306,0,520,326)}">${svg}
    ${ant('ant_rot',38,42,82)}${tuB('krone',82,36,23,17,'transform:rotate(14deg)')}${tuB('brett_holz',22,104,112,32)}${tuW('Mira',70,119,16,'du')}${tuB('haken',100,92,34,29)}
    ${ant('ant_braun',182,26,80,1)}${tuB('krone',195,20,23,17,'transform:rotate(-14deg)')}${tuB('brett_holz2',146,88,152,33)}${tuW('Noch kein Duell',222,103,14)}
    ${tuB('sonne',330,40,50,50)}${tuW('5 dazu',414,66,19)}${lohn(344,96)}${tuW('Dritter Freund',446,163,14.5)}
    ${lohn(166,202)}${tuW('Frei',196,250,14.5)}
    ${tuB('erf_duell',-2,186,104,53)}${tuW('Zählt nach eurem',58,256,14.5)}${tuW('ersten Duell',58,275,14.5)}
    ${tuB('sonne',318,196,56,56)}${tuW('10 dazu',418,224,19)}${lohn(346,254)}${tuW('Fünfter Freund',392,314,14.5)}
   </div></div>`; };
