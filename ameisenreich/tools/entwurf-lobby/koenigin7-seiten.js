// Seiten zu den 15 Königinnen
(()=>{const R=[['Gewöhnlich','#c8b99c'],['Selten','#6fb0ff'],['Episch','#c08aff'],['Legendär','#ffcf4a']],TX='text-shadow:0 0 4px #2a1206,0 0 4px #2a1206,0 2px 2px #2a1206';
const L=[['mutter','Mutterkönigin',0,'Fürsorge','Eier und Larven in ihrer Nähe wachsen etwas schneller.','10 bis 20 % schneller'],
['graber','Gräberkönigin',0,'Lockere Erde','Arbeiterinnen graben etwas schneller.','8 bis 18 % schneller'],
['sammler','Sammlerkönigin',0,'Süße Spur','Der reichste Futterplatz wird schneller gefunden.','Duftspur hält 20 bis 40 % länger'],
['laufer','Läuferkönigin',0,'Leichte Beine','Sammlerinnen laufen draußen etwas schneller.','4 bis 10 % schneller'],
['pilz','Pilzkönigin',0,'Pilzgarten','Im Lager hat mehr Futter Platz.','10 bis 25 % mehr Platz'],
['panzer','Panzerkönigin',1,'Harte Schale','Dämpft den ersten Treffer auf frisch Geschlüpfte.','20 bis 50 % schwächer'],
['krieger','Kriegerkönigin',1,'Mut','Kämpferinnen in ihrer Nähe schlagen härter zu.','5 bis 15 % mehr Schaden'],
['weber','Weberkönigin',1,'Seidenfaden','Reviere und Brutstätten sind schneller fertig.','10 bis 22 % schneller'],
['wasser','Wasserkönigin',1,'Frischer Tau','Alle Ameisen leben etwas länger.','8 bis 20 % länger'],
['duft','Duftkönigin',2,'Alarmduft','Bei einem Angriff aufs Nest laufen alle Kämpferinnen schneller zum Einsatz.','10 bis 25 % schneller'],
['gift','Giftkönigin',2,'Bittere Säure','Wer Sammlerinnen oder Arbeiterinnen beißt, verletzt sich leicht daran.','8 bis 20 % des Schadens zurück'],
['frost','Frostkönigin',2,'Winterruhe','Verletzte Ameisen erholen sich im Nest langsam von allein.','1 bis 3 % Leben je Sekunde'],
['schatten','Schattenkönigin',3,'Nachtmantel','Feinde bemerken deine Ameisen draußen erst später. Sammlerinnen kommen öfter heil nach Hause.','Feinde sehen 15 bis 35 % weniger weit'],
['sonne','Sonnenkönigin',3,'Goldener Morgen','Ist das Lager mindestens halb voll, arbeitet das ganze Volk etwas schneller.','5 bis 12 % schneller'],
['sterne','Sternenkönigin',3,'Sternenschutz','Schwer verletzte Ameisen bekommen einmal einen kleinen Schutz und können sich retten.','Fängt 10 bis 25 % ihres Lebens ab']];window.KOENIG=L;
const ST=['Jungkönigin','Nestkönigin','Volkskönigin','Reichskönigin','Urkönigin'],tag=r=>`<span style="background:${R[r][1]};color:#1c0c05;border-radius:8px;padding:1px 8px;font-weight:600;font-size:13px">${R[r][0]}</span>`;
const pan=(q,X,Y,w,h,k)=>{const [id,n,r,a,t,v]=q;return `<div class="pan" style="left:${X}px;top:${Y}px;width:${w}px;height:${h}px;border-color:${R[r][1]}"><div class="a" style="left:4px;top:${(h-k*.66)/2}px;width:${k}px">${KOEN7(id,k,'position:static;display:block')}</div><div class="a" style="left:${k+12}px;right:12px;top:10px;font-size:${k>150?17:15.5}px;line-height:1.24"><b style="font-size:${k>150?22:19}px;color:#ffd24a">${a}</b><br><span style="color:${R[r][1]};font-weight:600">${n}</span><p>${t}</p><p style="color:#a8e08a">${v}</p></div></div>`;};
Object.assign(window.SEITE,{
K7:()=>NBILD({raeume:[[20,60,1160,526,56]],tiefe:18})+L.map((q,i)=>`<div class="a" style="left:${34+i%5*227}px;top:${72+(i/5|0)*168}px;width:226px;text-align:center">${KOEN7(q[0],196,'position:static;display:block;margin:0 auto')}<b style="font-size:17px;${TX}">${q[1]}</b> ${tag(q[2])}</div>`).join('')+'<h1 class="ti1" style="left:36px;top:8px">15 Königinnen</h1>',
K8:()=>NBILD({raeume:[]})+L.slice(0,9).map((q,i)=>pan(q,18+i%3*391,72+(i/3|0)*173,380,164,132)).join('')+'<h1 class="ti1" style="left:24px;top:14px">Gewöhnlich und selten</h1>',
K8b:()=>NBILD({raeume:[]})+L.slice(9).map((q,i)=>pan(q,18+i%2*587,72+(i/2|0)*173,575,164,206)).join('')+'<h1 class="ti1" style="left:24px;top:14px">Episch und legendär</h1>',
K9:()=>NBILD({raeume:[[20,60,1160,526,56]],tiefe:18})+['schatten','sonne','sterne'].map((k,z)=>[1,2,3,4,5].map(s=>`<div class="a" style="left:${34+(s-1)*227}px;top:${70+z*160}px;width:226px;height:180px;text-align:center"><div style="height:156px;display:flex;align-items:flex-end;justify-content:center">${KOEN7(k,[150,168,186,204,222][s-1],'position:static',s)}</div>${z===2?`<b style="font-size:18px;${TX}">${ST[s-1]}</b>`:''}</div>`).join('')).join('')+'<h1 class="ti1" style="left:36px;top:8px">Die drei legendären wachsen mit dem Nest</h1>'});})();
