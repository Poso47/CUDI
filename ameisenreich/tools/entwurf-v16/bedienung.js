// Skizze Bedienung: eigene Symbole + Leisten als Überlagerung auf dem echten Spielbild
const K='stroke="#2a170b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const I={
 dig:`<g ${K}><path d="M31 5l12 12-4 4-4-4-11 11-4-4 11-11-4-4z" fill="#c98a4a"/><path d="M21 21l6 6c3 9-4 16-20 16C7 28 12 18 21 21z" fill="#dfe6ea"/><path d="M12 38l9-10" fill="none"/></g>`,
 fill:`<g ${K}><path d="M4 41c3-13 10-19 20-19s17 6 20 19z" fill="#9a6236"/><path d="M20 4h8v9h6L24 23 14 13h6z" fill="#ffd98a"/><circle cx="17" cy="33" r="2" fill="#d9b48a"/><circle cx="30" cy="35" r="2.4" fill="#d9b48a"/></g>`,
 bau:`<g ${K}><path d="M21 19l7 5-14 20-7-5z" fill="#c98a4a"/><path d="M11 10l9-6 20 14c3 3 3 7 1 11l-8-3-7 2-13-9z" fill="#dfe6ea"/></g>`,
 up:`<g ${K}><path d="M4 31h40v12H4z" fill="#9a6236"/><path d="M4 31c3-6 5-6 7 0 2-8 5-8 7 0M30 31c2-8 5-8 7 0 2-6 4-6 7 0z" fill="#7fb83a"/><path d="M24 4l11 13h-6v17H19V17h-6z" fill="#ffd34d"/></g>`,
 down:`<g ${K}><path d="M4 13h40v30H4z" fill="#9a6236"/><path d="M4 13c3-7 5-7 7 0 2-9 5-9 7 0M30 13c2-9 5-9 7 0 2-7 4-7 7 0z" fill="#7fb83a"/><path d="M24 41L13 28h6V6h10v22h6z" fill="#ffd34d"/></g>`,
 trail:`<g ${K}><path d="M7 41c13 1 5-15 17-17S28 9 40 7" fill="none" stroke-width="10"/><path d="M7 41c13 1 5-15 17-17S28 9 40 7" fill="none" stroke="#ffd34d" stroke-width="5.4" stroke-dasharray="1 9"/></g>`,
 erase:`<g ${K}><path d="M28 6l14 13-20 23H12L5 34z" fill="#f59ab4"/><path d="M16 20l15 13-9 9H12l-7-8z" fill="#fff3e2"/></g>`,
 flag:`<g ${K}><path d="M12 5h5v38h-5z" fill="#c98a4a"/><path d="M17 7c9-4 14 5 25 1-3 6-3 9 0 15-11 4-16-5-25-1z" fill="#ee4f37"/></g>`,
 egg:`<g ${K}><path d="M24 4c10 0 16 14 16 23 0 10-7 17-16 17S8 37 8 27C8 18 14 4 24 4z" fill="#fff6e4"/><path d="M15 25c0-6 3-11 6-13" fill="none" stroke="#fff" stroke-width="4"/></g>`,
 auto:`<g fill="none" ${K}><path d="M9 26a15 15 0 0 1 26-11M39 22a15 15 0 0 1-26 11" stroke-width="10"/><path d="M9 26a15 15 0 0 1 26-11M39 22a15 15 0 0 1-26 11" stroke="#8fd05a" stroke-width="5.4"/><path d="M39 5v14H26zM9 43V29h13z" fill="#8fd05a"/></g>`,
 star:`<g ${K}><path d="M24 3l17 18h-9v8H16v-8H7z" fill="#5fb0f2"/><path d="M16 33h16v6H16z" fill="#5fb0f2"/><path d="M16 42h16" fill="none" stroke-width="4"/></g>`,
 plus:`<g ${K}><rect x="4" y="14" width="19" height="19" rx="4" fill="#dba25f"/><rect x="25" y="14" width="19" height="19" rx="4" fill="#ffd34d" stroke-dasharray="4 4"/><path d="M34.500 18v11M29 23.500h11" fill="none" stroke-width="4"/></g>`,
 weg:`<g ${K}><path d="M9 14h30l-3 30H12z" fill="#e2583f"/><path d="M6 9h36v6H6zM18 4h12v5H18z" fill="#f08a72"/><path d="M19 21v16M29 21v16" fill="none"/></g>`,
 task:`<g ${K}><circle cx="13" cy="33" r="9" fill="#ff8a3c"/><path d="M27 43l3-13 8 0 4 13z" fill="#9a6236"/><path d="M24 4l7 8h-4v9h-6v-9h-4z" fill="#fff3dc"/></g>`,
 info:`<g ${K}><path d="M4 9c8-3 15-2 20 2 5-4 12-5 20-2v30c-8-3-15-2-20 2-5-4-12-5-20-2z" fill="#fff3dc"/><path d="M24 11v30M10 17l8 1M10 24l8 1M30 18l8-1M30 25l8-1" fill="none"/></g>`,
 krone:`<g ${K}><path d="M6 14l9 9 9-15 9 15 9-9-4 24H10z" fill="#ffd34d"/><circle cx="24" cy="29" r="3" fill="#ff7fb2"/></g>`,
 zieh:`<g ${K}><path d="M4 9l6 6 6-10 6 10 6-6-3 16H7z" fill="#ffd34d"/><path d="M16 32h17v-6l12 10-12 10v-6H16z" fill="#fff3dc"/></g>`,
 brut:`<g ${K}><path d="M4 30c0-14 40-14 40 0v13H4z" fill="#f2a0bd"/><ellipse cx="15" cy="34" rx="6" ry="8" fill="#fff6e4"/><ellipse cx="33" cy="34" rx="6" ry="8" fill="#fff6e4"/><ellipse cx="24" cy="28" rx="6" ry="8" fill="#fff6e4"/></g>`,
 lager:`<g ${K}><circle cx="13" cy="36" r="8" fill="#ff8a3c"/><circle cx="35" cy="36" r="8" fill="#ff8a3c"/><circle cx="24" cy="36" r="8" fill="#ff9d55"/><circle cx="18" cy="23" r="8" fill="#ff8a3c"/><circle cx="30" cy="23" r="8" fill="#ff9d55"/><circle cx="24" cy="11" r="8" fill="#ff8a3c"/></g>`,
 food:`<g ${K}><circle cx="24" cy="25" r="17" fill="#ff8a3c"/><ellipse cx="18" cy="18" rx="5" ry="4" fill="#ffd9b8" stroke="none"/></g>`,
 chit:`<g ${K}><path d="M6 37C6 18 13 7 24 7s18 11 18 30c-10 5-26 5-36 0z" fill="#5fb0f2"/><path d="M24 8v31M12 24c4-2 8-2 12 0 4-2 8-2 12 0" fill="none"/></g>`,
 volk:`<g ${K}><path d="M16 14L9 5M32 14l7-9M13 25L3 21M35 25l10-4M14 33L5 41M34 33l9 8" fill="none" stroke="#e8a35c" stroke-width="3.6"/><circle cx="24" cy="13" r="7" fill="#e8a35c"/><ellipse cx="24" cy="34" rx="10" ry="12" fill="#e8a35c"/><circle cx="24" cy="23" r="5" fill="#e8a35c"/></g>`,
 herz:`<g ${K}><path d="M24 43C8 31 4 24 4 16 4 6 18 3 24 13 30 3 44 6 44 16c0 8-4 15-20 27z" fill="#ee4f5f"/></g>`,
 pause:`<g ${K}><rect x="10" y="7" width="10" height="34" rx="3" fill="#fff3dc"/><rect x="28" y="7" width="10" height="34" rx="3" fill="#fff3dc"/></g>`,
 tempo:`<g ${K}><path d="M5 8l18 16L5 40zM24 8l19 16-19 16z" fill="#ffd34d"/></g>`,
 menu:`<g ${K}><path d="M20 4h8l1 6 5 2 5-4 6 6-4 5 2 5 6 1v0l-1 7-6 1-2 4 3 6-6 5-5-4-4 2-1 0h-6l-2-6-5-2-5 4-5-6 4-5-2-5-6-1V17l6-1 2-4-3-5 6-5z" fill="#cfd6da" transform="translate(1 1) scale(.94)"/><circle cx="24" cy="24" r="7" fill="#2a170b"/></g>`,
 feind:`<g ${K}><path d="M10 6c-7 12 2 19 10 20M38 6c7 12-2 19-10 20" fill="none" stroke-width="8"/><path d="M10 6c-7 12 2 19 10 20M38 6c7 12-2 19-10 20" fill="none" stroke="#ee4f37" stroke-width="4"/><circle cx="24" cy="32" r="12" fill="#ee4f37"/><circle cx="19" cy="30" r="2.6" fill="#fff"/><circle cx="29" cy="30" r="2.6" fill="#fff"/></g>`,
 duell:`<g ${K}><path d="M7 5l25 27-5 5L5 12zM41 5L16 32l5 5 22-25z" fill="#dfe6ea"/><path d="M30 38l8-8 5 13zM18 38l-8-8-5 13z" fill="#c98a4a"/></g>`,
 ziel:`<g ${K}><path d="M9 5h26v34c0 5 6 5 6 0v-4H19v4c0 7-10 7-10 0z" fill="#fff3dc"/><path d="M15 14l3 3 6-6M15 25l3 3 6-6" fill="none" stroke="#5a9b2e" stroke-width="3.600"/></g>`,
 ok:`<g ${K}><path d="M6 25l8-8 7 8L36 8l8 7-23 26z" fill="#8fd05a"/></g>`,
};
const ic=(k,s=30)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}">${I[k]}</svg>`;
const CSS=`
#sk{position:fixed;inset:0;z-index:99;font:700 12px/1.1 Fredoka,sans-serif;color:#fff3dc;pointer-events:none}
#sk *{box-sizing:border-box}
#sk .a{position:absolute;display:flex;gap:8px;align-items:flex-end}
#sk .chip{display:flex;align-items:center;gap:5px;height:34px;padding:0 11px 0 5px;border-radius:17px;background:rgba(38,21,11,.9);border:2px solid #8d6a45;font-size:15px;white-space:nowrap}
#sk .chip small{color:#c9ab86;font-size:11px;font-weight:600}
#sk .b{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:58px;text-align:center;text-shadow:0 0 4px #1a0c04,0 0 4px #1a0c04,0 1px 2px #1a0c04;font-size:12.5px}
#sk .r{flex:none;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#3b2414;border:3px solid #a27a4f;box-shadow:0 3px 0 #1d0f06;position:relative}
#sk .r.g{width:68px;height:68px}#sk .r.k{width:46px;height:46px}
#sk .on .r{background:#ffb42e;border-color:#fff0c0}#sk .rot .r{border-color:#e2583f}
#sk .pr{position:absolute;right:-13px;bottom:-9px;display:flex;align-items:center;gap:1px;background:#26150b;border:2px solid #a27a4f;border-radius:11px;padding:1px 6px 1px 2px;font-size:12px;text-shadow:none}
#sk .pan{position:absolute;background:rgba(38,21,11,.95);border:2px solid #a27a4f;border-radius:20px;display:flex;align-items:center;gap:9px;padding:9px 12px}
#sk .f{background:radial-gradient(circle,#e9c48f,#b98a55);border-radius:50%}#sk .pan .b{align-self:center;height:78px;justify-content:flex-start}#sk .c{width:112px;background:#4a2f1b;border:2px solid #8d6a45;border-radius:14px;padding:5px;text-align:center;position:relative;flex:none}
#sk .c img{width:46px;height:46px;background:radial-gradient(circle,#e9c48f,#b98a55);border-radius:50%;display:block;margin:0 auto 1px}#sk .c b{display:block;font-size:11.500px;height:25px;overflow:hidden}
#sk .c .z{font-size:12px;color:#ffe1ae;margin:1px 0 4px}#sk .two{display:flex;gap:4px}
#sk .ei{flex:1;display:flex;align-items:center;justify-content:center;gap:2px;height:38px;border-radius:11px;background:#ffb42e;color:#3a1c06;font-size:14px}
#sk .lo{width:38px;height:38px;border-radius:11px;background:#2d1a0d;border:2px solid #8d6a45;display:flex;align-items:center;justify-content:center}#sk .lo.an{background:#dff3c4;border-color:#8fd05a}
#sk .pip{display:inline-block;width:13px;height:13px;border-radius:50%;border:2px solid #5fb0f2;margin-right:3px}#sk .pip.v{background:#5fb0f2}
#sk .n{position:absolute;left:0;right:0;text-align:center;font-size:13px;text-shadow:0 0 4px #1a0c04,0 0 4px #1a0c04}
#sk .bar{height:9px;width:62px;border-radius:5px;background:#5a2a20;overflow:hidden}#sk .bar i{display:block;height:100%;width:88%;background:#8fd05a}`;
const B=(k,t,c='',s='',p='')=>`<div class="b ${c}"><div class="r ${s}">${ic(k,s==='g'?46:s==='k'?30:38)}${p}</div>${t}</div>`;
const pr=(k,n)=>`<span class="pr">${ic(k,16)}${n}</span>`;
const kopf=`<div class="a" style="left:10px;top:8px"><span class="chip">${ic('food',24)}90<small>/120</small></span><span class="chip">${ic('chit',24)}12</span><span class="chip">${ic('volk',24)}17<small>/74</small></span><span class="chip">${ic('krone',24)}<span class="bar"><i></i></span></span></div>
<div class="a" style="right:10px;top:8px"><span class="chip" style="border-color:#e2583f">${ic('feind',24)}3:56</span><span class="chip" style="padding:0 8px">${ic('pause',21)}</span><span class="chip" style="padding:0 9px 0 6px">${ic('tempo',21)}1×</span><span class="chip" style="padding:0 6px">${ic('menu',22)}</span></div>`;
const ziel=`<div class="a" style="left:10px;top:50px"><span class="chip" style="height:30px;font-size:13px">${ic('ziel',20)}Nester zerstören 0/3</span></div>`;
const links=(k,t)=>`<div class="a" style="left:14px;bottom:10px">${B(k,t,'','g')}</div>`;
const HUD={
 A1:()=>kopf+ziel+links('up','Nach oben')+`<div class="a" style="right:14px;bottom:10px">${B('bau','Bauen','','g')}${B('dig','Graben','','g')}</div>`,
 A2:()=>kopf+ziel+links('up','Nach oben')+`<div class="a" style="right:14px;bottom:10px">${B('fill','Zuschütten')}${B('ok','Fertig')}${B('dig','Graben','on','g')}</div>`,
 A3:()=>kopf+links('up','Nach oben')+`<div class="pan" style="left:50%;transform:translateX(-50%);bottom:12px;gap:12px">${B('brut','Brutstätte','on','',pr('food',3))}${B('lager','Lager','','',pr('food',3))}${['rufa','campo'].map(k=>`<div class="b"><div class="r"><img class="f" src="${antPic(k)}" width="50">${pr('food',3)}</div>${k==='rufa'?'Waldameise':'Rossameise'}</div>`).join('')}</div><div class="a" style="right:14px;bottom:10px">${B('ok','Fertig','','g')}</div>`,
 A4:()=>kopf+`<div class="pan" style="left:10px;right:10px;bottom:8px;gap:8px">${[['lasius','Schwarze Wegameise','6',10,1],['flavus','Gelbe Wiesenameise','3',12,0],['rufa','Rote Waldameise','8/16',18,1],['campo','Rossameise','0/0',0,0],['tetra','Rasenameise','2/6',26,0]].map(([k,n,z,f,a])=>`<div class="c"><img src="${antPic(k)}"><b>${n}</b><div class="z">${ic('volk',13)} ${z}</div><div class="two">${f?`<div class="ei">${ic('egg',18)}${ic('food',13)}${f}</div><div class="lo ${a?'an':''}">${ic('auto',24)}</div>`:`<div class="ei" style="background:#5f4129;color:#fff3dc;font-size:12px">${ic('bau',20)}Revier bauen</div>`}</div></div>`).join('')}<div style="margin-left:auto;display:flex;gap:6px">${B('brut','Brutstätte','','',pr('food',3))}${B('zieh','Weg: zu kurz','','','<span class="pr" style="padding-left:6px;border-color:#ffb42e">3</span>')}</div></div>`,
 A5:()=>kopf+`<div class="pan" style="left:50%;transform:translateX(-50%);bottom:10px;gap:14px"><div style="text-align:center"><img src="${antPic('rufa',2)}" width="58" class="f" style="display:block;margin:auto"><div style="font-size:14px;margin:3px 0 5px">Rote Waldameise</div><i class="pip v"></i><i class="pip v"></i><i class="pip"></i><i class="pip"></i><i class="pip"></i><div style="margin-top:5px;color:#ffe1ae">${ic('volk',14)} 8 / 16</div></div>${B('egg','Ei legen','','',pr('food',18))}${B('auto','Immer voll','on')}${B('star','Aufwerten','','',pr('chit',12))}${B('plus','Vergrößern')}${B('info','Info')}<div style="width:2px;height:60px;background:#6b4a2d"></div>${B('weg','Auflösen','rot','k')}</div>`,
 A6:()=>kopf+ziel+links('down','Ins Nest')+`<div class="a" style="right:14px;bottom:10px">${B('erase','Wegwischen')}${B('trail','Duftspur','on','g')}${B('flag','Angriff hier','','g')}</div>`,
 B1:()=>kopf+ziel+`<div class="pan" style="left:50%;transform:translateX(-50%);bottom:8px;gap:20px;padding:7px 22px">${B('up','Nach oben')}${B('krone','Königin')}${B('dig','Graben')}${B('fill','Zuschütten')}${B('bau','Bauen')}</div>`,
};
window.skizze=k=>{document.getElementById('sk')?.remove();const s=document.createElement('style');s.textContent=CSS+'#top,#bar,#rinfo,#goals,#toasts,#mini,#rtut,#bauwahl,#hint,#ralarm{visibility:hidden!important}#bar *,#top *{visibility:hidden!important}';document.head.append(s);const d=document.createElement('div');d.id='sk';d.innerHTML=HUD[k]();document.body.append(d);};
window.symbole=()=>{const L=[['Nest',['dig:Graben','fill:Zuschütten','bau:Bauen','up:Nach oben']],['Oben',['trail:Duftspur','erase:Wegwischen','flag:Angriff hier','down:Ins Nest']],['Antippen',['egg:Ei legen','auto:Immer voll','star:Aufwerten','plus:Vergrößern','task:Aufgabe','info:Info','weg:Auflösen','zieh:Umziehen']],['Bereiche',['brut:Brutstätte','lager:Futterlager']],['Kopfleiste',['food:Futter','chit:Chitin','volk:Volk','krone:Königin','feind:Nächster Angriff','ziel:Ziel','pause:Pause','tempo:Tempo','menu:Menü und Ton']],['Duell',['duell:Angreifen']]];
 document.body.innerHTML=`<style>${CSS}</style><div id="sk" style="background:#2b1a0e;padding:12px 18px">${L.map(([t,l])=>`<div style="display:flex;align-items:center;gap:6px;margin-bottom:9px"><div style="width:86px;font-size:15px;color:#ffc65c">${t}</div>${l.map(x=>{const [k,n]=x.split(':');return `<div style="width:80px">${B(k,n,'','k')}</div>`}).join('')}</div>`).join('')}</div>`;};
