// Fünf Wege, wie das Zähmen abläuft, jeweils drei Bilder auf der echten Wiese. Tiere: arten2.js
window.zaehmWege = (bg,nest) => {
  const W = 1240, FW = 330, FH = 196, X0 = 226, RH = 226; blank(W,5*RH+230);
  const T = (f,i,x,y,w,r = 0) => zeigC(NV(f,i),x,y,w,r), A = (x,y,r,l = 40,sp = 'lasius') => { nestAnt(sp,1,x,y,r,l,1); }, D = (x,y,r) => IC.duft(ctx,x,y,r);
  const herz = (x,y,s,v) => { ctx.beginPath(); ctx.moveTo(x,y+s*.9); ctx.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35); ctx.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9); ctx.fillStyle = v ? '#ff5a8a' : 'rgba(30,16,10,.75)'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = v ? '#5a1030' : '#ffd0de'; ctx.stroke(); };
  const herzen = (x,y,n) => { for (let i=0;i<3;i++) herz(x+(i-1)*27,y,10,i < n); };
  const balken = (x,y,v,c,zone) => { const w = 110; ctx.fillStyle = '#1c0f08'; ctx.beginPath(); ctx.roundRect(x-w/2-3,y-3,w+6,16,8); ctx.fill(); ctx.fillStyle = '#4a2a1a'; ctx.beginPath(); ctx.roundRect(x-w/2,y,w,10,5); ctx.fill(); if (zone){ ctx.fillStyle = 'rgba(120,220,90,.55)'; ctx.fillRect(x-w/2+w*.1,y,w*.22,10); } ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x-w/2,y,w*v,10,5); ctx.fill(); if (zone){ ctx.strokeStyle = '#a8ff7a'; ctx.lineWidth = 2.5; ctx.strokeRect(x-w/2+w*.1,y-2,w*.22,14); } };
  const finger = (x,y) => { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x,y,17,0,7); ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#3a1c06'; ctx.fillStyle = '#ffe2c0'; ctx.beginPath(); ctx.roundRect(x-7,y-4,14,44,7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x-9,y+22,36,28,11); ctx.fill(); ctx.stroke(); ctx.fillRect(x-5.6,y+16,11.2,14); };
  const spur = (P,a = 1) => { ctx.save(); ctx.globalAlpha = a; P.forEach(([x,y],i) => { ctx.fillStyle = i%2 ? '#ff9ad0' : '#ff6ab4'; ctx.beginPath(); ctx.arc(x,y,5.4,0,7); ctx.fill(); }); ctx.restore(); };
  const kurve = (x0,y0,x1,y1,h,n) => Array.from({length:n},(_,i) => { const t = i/(n-1); return [x0+(x1-x0)*t,y0+(y1-y0)*t-Math.sin(t*3.14)*h]; });
  const wolke = (x,y,r) => { const g = ctx.createRadialGradient(x,y,4,x,y,r); g.addColorStop(0,'rgba(255,130,200,.5)'); g.addColorStop(1,'rgba(255,130,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); };
  const huegel = (x,y,s) => { ctx.save(); ctx.beginPath(); ctx.arc(x,y,s/2,0,7); ctx.clip(); ctx.drawImage(nest,x-s/2,y-s/2,s,s); ctx.restore(); };
  const klump = (x,y,c,r = 9) => { ctx.lineWidth = 2.4; el(ctx,x,y,r*1.15,r*.9,0,c,'#3d1a0e'); };
  const uhr = (x,y,t) => { pill(x-34,y-14,68,28); Tx(t,x,y+1,16,'#ffd24a','center'); };
  const haken = (x,y) => { ctx.lineWidth = 2.6; el(ctx,x,y,15,15,0,'#5cb544','#1c3a10'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x-7,y); ctx.lineTo(x-2,y+6); ctx.lineTo(x+8,y-6); ctx.stroke(); };
  const gelege = (x,y,s) => { ctx.lineWidth = 3; el(ctx,x,y,s,s*.62,-.15,'#c98a4a','#3d1a0e'); ctx.strokeStyle = 'rgba(61,26,14,.45)'; ctx.lineWidth = 2.4; for (let i=-2;i<3;i++){ ctx.beginPath(); ctx.moveTo(x+i*s*.32-3,y-s*.42); ctx.quadraticCurveTo(x+i*s*.32+5,y,x+i*s*.32-1,y+s*.44); ctx.stroke(); } ctx.fillStyle = 'rgba(255,245,220,.5)'; ctx.beginPath(); ctx.ellipse(x-s*.35,y-s*.32,s*.25,s*.08,-.3,0,7); ctx.fill(); };
  const R = [
    ['1','Duftblume',['Pflanze eine Blume und','schau, wer kommt.'],'#ff9ad0',[
      ['Blume auf die Wiese setzen',(x,y) => { wolke(x+170,y+88,70); D(x+170,y+88,26); finger(x+204,y+104); }],
      ['Ort und Tageszeit locken andere',(x,y) => { wolke(x+110,y+100,70); D(x+110,y+100,26); T(4,1,x+225,y+100,104,3.14); }],
      ['Es frisst sich satt und bleibt',(x,y) => { D(x+92,y+100,24); T(4,1,x+168,y+100,104,3.14); herzen(x+168,y+44,3); haken(x+262,y+100); }]]],
    ['2','Duftspur',['Führe es mit dem','Finger nach Hause.'],'#ffd24a',[
      ['Spur vom Tier zum Nest ziehen',(x,y) => { huegel(x+30,y+110,120); spur(kurve(x+100,y+110,x+224,y+76,18,11)); T(6,0,x+278,y+66,86,2.8); finger(x+162,y+82); }],
      ['Die Spur verblasst, Gegner stören',(x,y) => { huegel(x+30,y+110,120); spur(kurve(x+100,y+110,x+150,y+98,6,5),.4); T(6,0,x+196,y+92,86,3); ctx.drawImage(insSprite('wasp',2,0),x+246,y+18,66,66); A(x+226,y+136,-.9,38,'rufa'); A(x+274,y+128,-1.3,38,'rufa'); }],
      ['Am Nest angekommen: gezähmt',(x,y) => { huegel(x+100,y+100,150); T(6,0,x+206,y+100,92,3.14); herzen(x+206,y+48,3); haken(x+286,y+100); }]]],
    ['3','Schwächen',['Kämpfen, aber','rechtzeitig aufhören.'],'#ff8a5a',[
      ['Kriegerinnen schwächen es',(x,y) => { T(9,2,x+178,y+104,128,3.14); balken(x+178,y+30,.72,'#e8503a',1); A(x+78,y+72,.25,42,'rufa'); A(x+74,y+124,-.2,42,'rufa'); A(x+168,y+168,-1.5,38,'rufa'); }],
      ['Im grünen Bereich: Duft geben',(x,y) => { T(9,2,x+140,y+108,128,3.14); balken(x+140,y+30,.24,'#ffd24a',1); wolke(x+140,y+108,78); btn('duftz',x+276,y+110,34,1); D(x+276,y+110,19); finger(x+290,y+128); }],
      ['Zu spät aufgehört? Dann ist es weg',(x,y) => { T(9,2,x+120,y+106,128,3.14); herzen(x+120,y+36,3); haken(x+212,y+106); Tx('oder',x+238,y+60,15,'#ffeed2','center',600,false); ctx.save(); ctx.globalAlpha = .42; T(9,2,x+284,y+106,62,1.57); ctx.restore(); ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x+264,y+86); ctx.lineTo(x+304,y+126); ctx.moveTo(x+304,y+86); ctx.lineTo(x+264,y+126); ctx.stroke(); }]]],
    ['4','Freundschaft',['Bring ihm mehrmals','sein Lieblingsfutter.'],'#8fd36a',[
      ['Du siehst, was es mag',(x,y) => { T(8,2,x+206,y+112,100,3.14); pill(x+160,y+26,92,38); klump(x+184,y+45,'#9a6478'); Tx('mag',x+221,y+46,15,'#fff','center',600,false); A(x+84,y+112,0,46); klump(x+116,y+112,'#9a6478'); }],
      ['Mit jedem Klumpen ein Herz',(x,y) => { T(8,2,x+206,y+112,100,3.14); herzen(x+206,y+48,2); A(x+92,y+92,.1,44); klump(x+123,y+95,'#9a6478'); A(x+62,y+136,-.1,44); klump(x+93,y+132,'#9a6478'); }],
      ['Volles Vertrauen: es folgt dir',(x,y) => { huegel(x+20,y+110,120); A(x+132,y+110,3.14,44); T(8,2,x+206,y+108,100,3.14); herzen(x+206,y+48,3); haken(x+290,y+108); }]]],
    ['5','Gelege hüten',['Finde ein Gelege und','beschütze es.'],'#7ac8ff',[
      ['Ein Gelege im hohen Gras',(x,y) => { gelege(x+176,y+110,36); A(x+92,y+92,.3,44); A(x+96,y+136,-.25,44); uhr(x+176,y+46,'1:00'); }],
      ['Räuber wollen es fressen',(x,y) => { gelege(x+112,y+108,34); uhr(x+112,y+46,'0:24'); A(x+190,y+80,.1,42,'rufa'); A(x+186,y+138,-.2,42,'rufa'); T(5,3,x+272,y+108,92,3.14); }],
      ['Es schlüpft und hält euch für Familie',(x,y) => { gelege(x+92,y+124,28); T(7,3,x+194,y+100,112,0); herzen(x+194,y+36,3); haken(x+290,y+100); }]]]];
  const fehl = [];
  R.forEach(([n,t,s,c,F],r) => { const y = 14+r*RH; ctx.fillStyle = '#2f1b10'; ctx.beginPath(); ctx.roundRect(8,y-4,W-16,RH-10,16); ctx.fill(); ctx.lineWidth = 2.6; el(ctx,42,y+42,24,24,0,c,'#1c0f08'); Tx(n,42,y+43,28,'#2a1408','center',700,false); Tx(t,20,y+96,25,c); s.forEach((q,i) => Tx(q,20,y+128+i*22,16,'#f3e2c4','left',500,false));
    F.forEach(([txt,f],i) => { const x = X0+i*(FW+4); ctx.save(); ctx.beginPath(); ctx.roundRect(x,y+4,FW-2,FH,12); ctx.clip(); const q = (r*3+i)%4; ctx.drawImage(bg,q*bg.width*.16,(r%2)*bg.height*.12,bg.width*.5,bg.width*.5*FH/FW,x,y+4,FW,FH); try { f(x,y-4); } catch (e){ fehl.push(t+i+': '+e.message); } ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle = 'rgba(24,12,6,.86)'; ctx.fillRect(x,y+170,FW,30); Tx(txt,x+FW/2,y+186,txt.length > 33 ? 16 : 17.5,'#fff','center',600,false); ctx.restore(); }); });
  const y = 14+5*RH; Tx('Danach ist es bei jedem Weg gleich:',20,y+16,22,'#ffd24a');
  [['Karte bekommen','für deine Sammlung',(a,b) => { pill(a-27,b-38,54,76,'#5a3719','#8fd36a'); T(4,1,a,b,70,-1.57); }],['Revier bauen','auf freier Fläche',(a,b) => btn('hammer',a,b,30,1)],['Es zieht ein','von draußen ins Nest',(a,b) => T(4,1,a,b,104,0)],['Insektenbuch','ein Feld von 50 ist voll',(a,b) => { for (let i=0;i<9;i++){ const u = a+(i%3-1)*25, v = b+((i/3|0)-1)*25; pill(u-11,v-11,22,22,i < 4 ? '#5cb544' : '#4a2a1a','#ffd98c'); } }]].forEach(([a,b,f],i) => { const x = 12+i*306; pill(x,y+40,298,130,'#3d2414','#8d6a45'); f(x+60,y+105); ctx.setTransform(DPR,0,0,DPR,0,0); Tx(a,x+122,y+92,20,'#fff'); Tx(b,x+122,y+118,14.5,'#f3e2c4','left',500,false); });
  return [cv.toDataURL('image/jpeg',.9),fehl];
};
