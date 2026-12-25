// Schreibt src/js/06c-symbole.js: alle Knopf-Symbole „Das Ding selbst“, wie von Hand getuscht (Vorlage vorlagen/welt/symbole_von_hand.jpg).
// Flache Farbe, ein harter Schatten, Linie rechts unten dicker. Zeichenfläche 100 x 100 mit Mitte 0,0. Farben nur aus C.
import fs from 'fs';
const K='#1d0d08', C={erde:'#d9a866',gras:'#9dbb52',him:'#a9cdc6',rot:'#d8704a',creme:'#ecd2a0',holz:'#9a6438',stein:'#b9ab98',rost:'#c0492b',gelb:'#edb13a',mint:'#86d6a4',blau:'#4c7899',weiss:'#fbefd6',laub:'#5f8c35',beere:'#bf3350',lehm:'#a5623a',lila:'#7b5596',rosa:'#e58aa6'};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join(''), n=v=>+v.toFixed(2);
const clip=new Map(), cid=d=>{if(!clip.has(d))clip.set(d,'ky'+clip.size.toString(36));return clip.get(d);};
const f=(d,c,o={})=>{const w=o.w||3.6,s=o.s??5;return `<path d="${d}" stroke-width="${n(w*1.9)}" transform="translate(.9 1.3)"/><path d="${d}" stroke-width="${n(w*1.5)}" fill="${s?mix(c,'#5a1c2a',.36):c}"/>`+(s?`<g clip-path="url(#${cid(d)})"><path d="${d}" stroke="none" fill="${c}" transform="translate(${n(-s*.75)} ${-s})"/></g>`:'');};
const l=(d,c=K,w=2.8)=>`<path d="${d}" fill="none"${c===K?'':` stroke="${c}"`} stroke-width="${w}"/>`, au=(a,b,p,q,c=K)=>`<ellipse cx="${a}" cy="${b}" rx="${p}" ry="${q}" fill="${c}" stroke="none"/>`;
const an=(a,b,r,q,s)=>`<g transform="translate(${n(a)} ${n(b)})${r?` rotate(${n(r*57.296)})`:''}${q&&q!==1?` scale(${typeof q==='number'?n(q):q.join(' ')})`:''}">${s}</g>`;
const zweig=(L=1)=>f(`M-4 ${n(-50*L)}C-1 ${n(-53*L)} 4 ${n(-52*L)} 5 ${n(-49*L)}C3 ${n(-30*L)} 6 -14 4 8L-4 8C-6 -10 -2 -28 -4 ${n(-50*L)}Z`,C.holz,{s:3})+l(`M1 ${n(-40*L)}C0 ${n(-32*L)} 2 ${n(-28*L)} 1 -20`,K,1.8)+f(`M4 ${n(-34*L)}C9 ${n(-36*L)} 10 ${n(-41*L)} 13 ${n(-42*L)}C15 ${n(-39*L)} 11 ${n(-30*L)} 4 ${n(-28*L)}`,C.holz,{s:0,w:2.8});
const stab=(y,c=C.holz)=>an(0,y,0,1,f('M-37 -7C-20 -10 18 -9 36 -8C41 -5 41 5 37 8C18 7 -18 10 -36 7C-41 4 -41 -4 -37 -7Z',c,{s:4})+l('M-24 0L-8 -1M8 1L26 0',K,2));
const blatt=(a,b,r,q,c=C.laub)=>an(a,b,r,q,f('M0 0C-13 -8 -13 -24 1 -36C13 -23 12 -8 0 0Z',c,{s:4})+l('M0 2C1 -10 0 -18 1 -27M0 -9L-5 -14M1 -15L6 -20',K,2));
const TR='M1 -17C8 -7 13 0 12 7C11 15 5 18 -1 18C-8 17 -13 12 -12 5C-11 -2 -4 -8 1 -17Z', tropf=(a,b,q,r=0,c=C.mint,o={s:4})=>an(a,b,r,q,f(TR,c,o));
const KL='M-12 -6C-9 -13 0 -14 7 -11C14 -8 15 2 12 8C8 14 -4 14 -10 10C-16 6 -15 0 -12 -6Z', klump=(a,b,q,c,t=0)=>an(a,b,t*1.3,q,f(KL,c,{s:4}));
const ameise=(a,b,q,c)=>an(a,b,0,q,(B=>B.map(d=>l(d,K,9)).join('')+B.map(d=>l(d,mix(c,'#5a1c2a',.3),3.6)).join(''))(['M-7 6L-19 16L-23 32','M0 8L-2 20L-5 32','M7 6L17 17L21 32'])
 +f('M-14 1C-20 -13 -42 -17 -49 -3C-52 10 -40 19 -28 16C-19 14 -13 9 -14 1Z',c,{s:6,w:3.4})+l('M-34 -12C-29 -5 -29 6 -33 15M-24 -9C-20 -3 -20 4 -22 11',K,2.4)+f('M-13 0C-11 -9 7 -11 12 -3C14 6 6 12 -3 11C-10 10 -14 6 -13 0Z',c,{s:4,w:3.4})
 +(H=>H.map(d=>l(d,K,8)).join('')+H.map(d=>l(d,c,3)).join(''))(['M27 -19L31 -36L47 -42','M21 -19L20 -36L33 -48'])+f('M38 4C48 2 53 8 50 17C46 12 42 11 37 12Z',C.gelb,{s:0,w:3})+f('M10 -4C11 -18 25 -24 36 -17C46 -10 45 6 36 12C25 17 11 10 10 -4Z',c,{s:5,w:3.4})+au(31,-5,4,6));
const KI='M17 20C31 27 28 44 5 47C12 40 11 34 3 29Z', kopf=(a,b,q,c,o={})=>an(a,b,o.r||0,q,(H=>H.map(d=>l(d,K,10.5)).join('')+H.map(d=>l(d,c,4.4)).join(''))(['M-11 -17L-21 -36L-40 -29','M12 -17L24 -36L40 -27'])+an(0,0,0,[-1,1],f(KI,C.gelb,{s:0,w:3}))+f(KI,C.gelb,{s:0,w:3})
 +f('M-34 -4C-35 -18 -21 -25 -11 -23C-4 -21 4 -21 11 -23C23 -25 36 -17 34 -2C33 12 22 31 1 33C-20 32 -32 13 -34 -4Z',c,{s:8})+(o.tot?l('M-24 -7L-10 8M-10 -7L-24 8M10 -7L24 8M24 -7L10 8',K,5.2):[-1,1].map(s=>au(s*19,-2,6.4,9)+(o.boese?l(`M${s*28} -17L${s*9} -9`,K,4.6):au(s*19-2,-6,2.2,2.8,C.weiss))).join(''))+l(o.tot?'M-7 20L8 20':'M-6 19C-2 22 3 22 7 19',K,3));
const bluete=(a,b,q,c,r=0)=>an(a,b,r,q,f('M0 -10C4 -14 10 -9 7 -4C13 -3 12 5 6 5C6 11 -2 12 -4 7C-10 9 -13 1 -8 -2C-12 -8 -5 -13 0 -10Z',c,{s:0,w:2.6})+au(-1,-1,2.8,2.8,c===C.gelb?C.rost:C.gelb));
const kranz=()=>bluete(-23,-14,1.12,C.weiss,-.46)+bluete(24,-14,1.12,C.weiss,.48)+bluete(-9,-18,1.12,C.gelb,-.18)+bluete(9,-19,1.12,C.beere,.18);
const PF='M1 -25C8 -17 15 -11 21 -3C17 -1 12 -1 8 -1C7 8 9 14 8 22C3 24 -4 24 -8 22C-7 13 -8 7 -8 -1C-13 0 -17 0 -21 -2C-15 -9 -7 -17 1 -25Z', pfeil=(a,b,r,q,c=C.gelb)=>an(a,b,r,q,f(PF,c,{s:5}));
const huegel=an(0,8,0,1,f('M-43 27C-34 21 -29 7 -20 -3C-14 -9 -8 -10 0 -10C9 -10 15 -8 21 -1C30 9 35 21 44 27C30 37 -28 37 -43 27Z',C.lehm,{s:7})+l('M-28 22L-23 19M-22 11L-18 9M27 14L31 17M18 27L23 26M-8 30L-3 31',K,2.6)+f('M-15 -8C-12 -14 12 -15 15 -8C13 -1 -12 -1 -15 -8Z','#3a190e',{s:0,w:3}));
const spur=ds=>ds.map(d=>l(d,K,21)+an(1,1.6,0,1,l(d,K,21))).join('')+ds.map(d=>l(d,mix(C.mint,'#5a1c2a',.3),14.5)+an(-1.4,-2.2,0,1,l(d,C.mint,10.5))).join('');
const kreuz=(c=C.rost)=>f('M-26 -25C-19 -31 -12 -26 0 -13C9 -2 19 9 28 20C27 28 20 31 14 29C5 18 -6 6 -15 -4C-23 -12 -29 -19 -26 -25Z',c,{s:4})+f('M27 -23C20 -29 12 -25 1 -13C-9 -1 -20 12 -27 22C-26 29 -19 31 -13 28C-4 16 7 5 16 -5C24 -12 30 -18 27 -23Z',c,{s:4});
const ei=(a,b,r,q,c=C.weiss)=>an(a,b,r,q,f('M0 -21C10 -20 14 -6 13 4C11 15 5 18 -1 18C-9 17 -14 11 -13 2C-12 -8 -7 -21 0 -21Z',c,{s:5}));
const schale=f('M-40 0C-26 6 26 6 41 -1C40 22 24 37 1 37C-23 37 -39 21 -40 0Z',C.lehm,{s:8})+l('M-28 14L-21 17M-10 24L-3 25M18 17L25 14',K,2.6);
const flagge=c=>f('M-16 -40C-4 -47 8 -33 20 -36C28 -37 34 -41 41 -41C35 -31 35 -25 40 -14C28 -11 21 -17 11 -13C2 -9 -7 -8 -17 -12Z',c,{s:7})+l('M-10 -26C4 -30 16 -25 28 -27',K,2.2)+an(-19,33,-.03,1,zweig(1.62))+f('M-44 36C-36 24 -27 22 -17 23C-4 22 8 27 16 37C-2 43 -28 43 -44 36Z',C.lehm,{s:5})+l('M-27 33L-22 31M-6 34L-1 35',K,2.4);
const FL='M-38 8C-36 -34 18 -38 41 14C16 24 -20 24 -38 8Z', fluegel=(a,b,r,c)=>an(a,b,r,1,f(FL,c,{s:7})+l('M-30 5C-12 -13 16 -12 33 11',K,2.8));
const dreieck=(a,q,c=C.gelb)=>an(a,0,0,q,f('M-17 -31C-12 -35 -8 -32 -3 -29C7 -21 17 -12 25 -3C27 2 23 5 18 9C9 18 -2 26 -11 32C-16 33 -19 30 -18 25C-16 8 -19 -14 -17 -31Z',c,{s:6}));
const st=(ds,c,w=5)=>ds.map(d=>l(d,K,w+7)).join('')+ds.map(d=>l(d,c,w)).join('');
const VS=(V=>an(0,31,-.06,1,l(V,K,17)+l(V,C.weiss,7)))('M-23 -13L-14 13L-6 -12M20 -9C14 -15 5 -12 7 -5C9 2 20 0 19 7C17 14 8 13 4 8');
const tafel=f('M-34 -36C-20 -40 18 -38 33 -37C37 -20 35 18 34 36C18 40 -20 39 -34 37C-38 18 -36 -18 -34 -36Z',C.creme,{s:7});
// Name: [Feldfarbe, Zeichnung]
const S={
dig:['erde',an(-1,-1,.55,1,zweig(1.02)+f('M-17 6C-8 1 9 0 17 5C21 20 14 37 1 49C-14 38 -21 22 -17 6Z',C.stein,{s:7})+l('M-6 18L-2 28M7 14L5 20',K,2.4)+f('M-10 -3C-3 -6 3 -1 10 -4L11 9C3 12 -3 7 -11 10Z',C.gelb,{s:0,w:2.8})+l('M-9 4L7 -2M-6 8L9 3',K,2))],
fill:['erde',klump(-19,-17,1.5,C.lehm)+klump(20,-18,1.5,C.holz,2)+klump(-20,19,1.55,C.holz,3)+klump(19,19,1.55,C.lehm,1)],
bau:['erde',an(2,4,-.62,1,an(0,30,0,1,zweig(1.05))+f('M-27 -31C-20 -40 12 -41 26 -34C31 -27 30 -15 25 -9C10 -4 -17 -5 -26 -11C-31 -17 -32 -25 -27 -31Z',C.stein,{s:7})+l('M-20 -25L-14 -18M18 -30L20 -24',K,2.4)+f('M-9 -40L8 -40L9 -4L-8 -4Z',C.gelb,{s:0,w:2.8})+l('M-7 -30L7 -37M-7 -19L8 -27M-6 -9L8 -16',K,2))],
up:['him',huegel+pfeil(0,-20,0,1.12)], down:['him',huegel+pfeil(0,-24,3.14,1.12)],
ok:['creme',f('M-40 3C-35 -8 -26 -11 -19 -5L-9 6C1 -13 15 -30 35 -40C43 -36 45 -27 41 -21C23 -8 9 11 -3 33C-9 38 -17 36 -21 29C-27 19 -33 11 -40 3Z','#7fae3c',{s:5})],
trail:['gras',spur(['M-47 34C-20 40 -26 8 -2 6C22 4 14 -28 44 -34'])+tropf(-27,-12,.72,.2)+tropf(-6,-30,.5,.2)+tropf(29,17,.8,.2)],
erase:['gras',spur(['M-47 34C-38 36 -31 31 -27 24','M27 -23C32 -29 37 -32 44 -34'])+kreuz()],
flag:['rot',flagge(C.rost)], sieg:['creme',flagge(C.gelb)],
egg:['creme',ei(0,-9,.05,1.5)+schale], ei:['creme',ei(0,3,.08,2.15)],
auto:['creme',an(0,0,0,1,st(['M-31 12C-36 -14 -14 -36 12 -31','M31 -12C36 14 14 36 -12 31'],C.gelb,9))+an(20,-29,1.9,.62,f('M1 -25C10 -14 19 -4 26 7C10 12 -10 12 -24 7C-17 -5 -8 -15 1 -25Z',C.gelb,{s:0,w:5}))+an(-20,29,5.04,.62,f('M1 -25C10 -14 19 -4 26 7C10 12 -10 12 -24 7C-17 -5 -8 -15 1 -25Z',C.gelb,{s:0,w:5}))+ei(0,1,.06,.82)],
star:['him',f('M1 -44C6 -33 9 -24 13 -15C23 -15 33 -14 44 -11C36 -2 28 5 21 12C24 22 27 32 28 43C18 38 9 32 0 26C-9 33 -18 38 -28 42C-27 31 -24 21 -21 11C-29 5 -37 -3 -44 -12C-33 -15 -23 -15 -13 -16C-9 -25 -5 -34 1 -44Z',C.gelb,{s:7})],
plus:['erde',f('M-11 -37C-4 -40 5 -39 11 -37C13 -29 11 -20 12 -12C20 -13 29 -13 38 -11C40 -4 40 5 37 12C29 13 20 12 12 13C12 21 13 29 11 38C4 40 -5 40 -12 37C-13 29 -12 21 -12 13C-20 12 -30 14 -38 11C-40 4 -39 -5 -37 -12C-29 -13 -20 -12 -12 -12C-11 -20 -13 -29 -11 -37Z',C.gelb,{s:7})],
task:['creme',an(0,40,0,1,zweig(1.75))+f('M-14 -33C2 -35 16 -34 27 -33C33 -28 38 -23 42 -18C37 -12 32 -8 27 -5C14 -4 0 -3 -15 -5C-13 -14 -12 -24 -14 -33Z',C.gelb,{s:5})+f('M15 3C0 1 -14 2 -26 3C-32 8 -37 13 -41 18C-36 23 -31 28 -26 31C-13 32 0 31 15 30C13 21 13 12 15 3Z',C.mint,{s:5})],
info:['him',f('M-8 -39C-1 -44 9 -40 9 -32C9 -23 0 -20 -6 -23C-13 -26 -14 -34 -8 -39Z',C.weiss,{s:4})+f('M-15 -13C-7 -14 3 -14 10 -13C11 0 9 14 11 27C15 28 18 29 19 32C18 36 17 39 15 41C5 42 -7 43 -17 41C-19 38 -19 34 -17 30C-14 28 -11 28 -9 27C-10 17 -9 8 -10 -1C-13 -2 -16 -2 -18 -4C-19 -8 -18 -11 -15 -13Z',C.weiss,{s:6})],
weg:['rot',an(-15,2,-.2,1,f('M8 -31C-4 -33 -17 -28 -23 -17C-29 -3 -26 15 -16 25C-8 31 0 31 8 29L1 17L9 6L0 -5L8 -17Z',C.lehm,{s:6}))+an(17,4,.24,1,f('M-6 -29C6 -31 18 -24 23 -12C27 2 23 17 13 25C7 29 0 30 -6 29L-1 17L-9 6L1 -5L-7 -17Z',C.lehm,{s:6}))+klump(-4,-38,.42,C.lehm)+klump(9,41,.46,C.lehm,2)+klump(38,-31,.36,C.lehm,1)],
zieh:['erde',kopf(-13,7,.8,'#9c4230')+an(-13,7,0,.8,kranz())+pfeil(30,10,1.571,.86)],
brut:['creme',ei(-17,-8,-.4,1)+ei(16,-9,.4,1)+ei(0,-15,.05,1)+schale],
lager:['creme',klump(-1,-21,1.25,C.gelb)+klump(-19,-1,1.2,'#d98f35',1)+klump(18,-2,1.25,'#c98a4a',2)+klump(-32,21,1.15,C.gelb,3)+klump(33,20,1.2,'#d98f35',1)+klump(0,18,1.5,C.beere,4)+l('M-2 -24l2.4 1.4M3 -18l2.4 1.4M19 -6l2.4 1.4M14 1l2.4 1.4M-22 -4l2.4 1.4M-33 18l2.4 1.4M34 16l2.4 1.4M-7 13l2.4 1.4M4 17l2.4 1.4M0 25l2.4 1.4',K,2.6)],
chit:['stein',fluegel(2,-15,-.14,'#a5552c')+fluegel(-2,19,.07,'#d18a45')],
volk:['creme',ameise(14,-23,.52,mix(C.rost,C.creme,.35))+ameise(-14,-6,.62,mix(C.rost,C.creme,.18))+ameise(3,17,.82,C.rost)],
tropfen:['creme',an(0,0,0,2.35,f(TR,C.gelb,{s:3,w:1.7}))],
duft:['gras',[0,1,2,3,4].map(i=>an(0,2,i*1.2566,1,f('M0 -10C-15 -17 -15 -40 1 -43C16 -40 15 -17 0 -10Z',C.rosa,{s:0}))).join('')+an(0,2,0,1,f('M-12 -3C-10 -12 6 -14 11 -5C15 5 8 13 -1 13C-10 12 -14 5 -12 -3Z',C.gelb,{s:4}))],
herz:['creme',f('M1 40C-17 27 -40 9 -39 -12C-37 -31 -14 -36 0 -19C13 -36 37 -32 40 -12C40 9 20 26 1 40Z',C.beere,{s:8})],
krone:['creme',kopf(0,8,1.02,'#9c4230')+an(0,8,0,1.02,kranz())],
feind:['rot',(B=>B.map(d=>l(d,K,10)).join('')+B.map(d=>l(d,mix(C.lila,'#5a1c2a',.3),4)).join(''))(['M-18 -6L-34 -14L-43 -8','M18 -6L34 -14L43 -8','M-21 9L-42 12','M21 9L42 12','M-17 22L-32 31L-35 42','M17 22L32 31L35 42','M-6 -30L-18 -44','M6 -30L18 -44'])+f('M-14 -19C-15 -35 14 -36 14 -19Z',mix(C.lila,'#1d0d08',.35),{s:0})+f('M0 -21C19 -23 29 -7 27 12C25 32 12 42 0 42C-13 42 -25 32 -27 12C-28 -7 -18 -22 0 -21Z',C.lila,{s:8})+l('M0 -19C2 0 -1 22 0 40',K,3)+l('M-14 4L-9 11M13 1L10 8M-11 23L-7 28',K,3)],
ziel:['holz',tafel+l('M-24 -20L-18 -13L-9 -25M-24 1L-18 8L-9 -4M-24 22L-18 29L-9 17',C.laub,5)+l('M2 -18L23 -19M2 3L22 2M2 24L20 23',K,4)],
pause:['creme',f('M-28 -34C-22 -36 -14 -36 -9 -34C-7 -12 -8 12 -9 34C-15 37 -23 36 -28 34C-30 12 -29 -12 -28 -34Z',C.gelb,{s:5})+f('M9 -34C15 -36 23 -36 28 -34C30 -12 29 12 28 34C22 37 14 36 9 34C7 12 8 -12 9 -34Z',C.gelb,{s:5})],
tempo:['creme',dreieck(-19,1.05)+dreieck(20,1.05)], spiel:['creme',dreieck(-2,1.35)],
menu:['creme',stab(-25)+stab(1)+stab(27)],
duell:['rot',kopf(-25,-7,.74,C.rost,{r:.12,boese:1})+kopf(25,-7,.74,C.blau,{r:-.12,boese:1})+VS],
tot:['stein',kopf(0,4,1.08,'#9c8d80',{tot:1})],
food:['gras',f('M-42 32C-41 8 -35 -6 -23 -10C-19 -23 -7 -24 -3 -15C4 -30 18 -27 20 -14C32 -15 40 -2 43 32C20 37 -24 38 -42 32Z','#e0b04c',{s:7})+l('M-33 14C-18 2 8 24 36 9',C.rost,3.4)+l('M-17 -3l3 2M6 -11l3 2M18 1l3 2M-24 25l3 2M0 27l3 1M23 23l3 1',K,3)],
beere:['gras',[[-15,-9],[3,-12],[19,-8],[-21,7],[-4,5],[13,7],[-13,21],[5,22],[-3,36]].map(([a,b])=>an(a,b,a*.04,.82,f('M-11 -5C-8 -12 6 -13 11 -5C14 4 8 12 0 12C-9 12 -14 4 -11 -5Z',C.beere,{s:5}))).join('')+blatt(-3,-17,-1.05,.82)+blatt(3,-17,1,.8)+blatt(0,-17,-.05,.8)],
pflegen:['creme',klump(27,-14,1.05,'#f0d8a4',1)+klump(17,3,1.2,'#f5dfb0',2)+klump(2,15,1.35,'#f0d8a4',3)+klump(-18,14,1.6,'#f5dfb0')+l('M-29 9l1 4M-19 7l1 4',K,5)+l('M-28 21C-24 24 -20 24 -17 21',K,3)],
wache:['rot',f('M1 -45C11 -37 25 -35 36 -37C40 -10 31 27 2 47C-28 29 -40 -8 -36 -36C-24 -34 -10 -36 1 -45Z',C.lehm,{s:9,w:4})+l('M1 -40C0 -14 2 16 1 40M-34 -12C-20 -5 -10 -4 0 -5M35 -13C22 -6 12 -4 2 -5M-27 12C-17 17 -9 18 0 17M29 11C19 17 10 18 2 17',K,3)],
spaehen:['him',f('M-41 1C-27 -21 21 -25 41 -2C25 22 -23 25 -41 1Z',C.weiss,{s:6})+f('M-15 -2C-14 -14 -4 -18 4 -16C14 -13 17 -5 15 3C12 13 3 16 -5 14C-12 11 -16 6 -15 -2Z',C.gelb,{s:0,w:3})+au(0,-1,7,9.5)+blatt(-34,42,-.35,1)+blatt(-14,45,-.05,.8)+blatt(13,45,.12,.85)+blatt(34,42,.4,1)],
speichern:['creme',f('M-24 -21C-41 -8 -42 22 -24 37C-9 42 11 42 25 37C42 22 41 -8 24 -21Z',C.lehm,{s:8})+f('M-31 -34C-12 -38 14 -38 31 -34C33 -29 32 -23 30 -20C12 -16 -13 -16 -30 -20C-33 -24 -33 -29 -31 -34Z',C.creme,{s:4})+f('M-14 -20C-15 -8 -13 2 -8 2C-3 1 -4 -7 -1 -8C3 -8 1 8 6 9C12 9 13 -6 14 -20Z',C.gelb,{s:0,w:2.8})],
uhr:['creme',f('M-9 -43C-3 -45 5 -45 9 -43L8 -30L-8 -30Z',C.holz,{s:0})+f('M-35 6C-35 -16 -18 -32 1 -31C22 -31 36 -14 36 7C35 27 20 41 0 41C-20 41 -35 27 -35 6Z',C.holz,{s:6})+f('M-24 6C-24 -9 -13 -20 1 -20C15 -20 25 -9 25 6C24 20 14 30 0 30C-14 30 -24 20 -24 6Z',C.weiss,{s:0,w:2.8})+l('M0 -9L0 7L12 14',K,5)],
rueck:['creme',f('M-4 -41L-3 -21C22 -22 40 -8 40 14C40 28 33 37 22 42C27 20 16 11 -3 12L-3 31C-17 19 -29 7 -41 -5C-29 -17 -17 -29 -4 -41Z',C.gelb,{s:6})],
welle:['him',f('M-43 40C-43 2 -22 -31 10 -31C28 -31 40 -20 43 -5C34 -14 20 -12 17 -2C14 11 29 16 43 11C44 21 44 31 43 40C15 43 -16 43 -43 40Z',C.blau,{s:8})+l('M-29 23C-25 4 -14 -11 4 -16M-2 27C8 33 20 33 31 27',C.weiss,4.4)],
schnee:['blau',st([0,60,120].map(w=>{const c=Math.cos(w/57.296),s=Math.sin(w/57.296),q=(a,b)=>n(a*c-b*s)+' '+n(a*s+b*c);return `M${q(0,-40)}L${q(0,40)}M${q(-11,-34)}L${q(0,-23)}L${q(11,-34)}M${q(-11,34)}L${q(0,23)}L${q(11,34)}`;}),C.weiss,5)],
blatt:['creme',f('M-36 37C-46 -4 -18 -38 38 -39C45 14 11 47 -25 30Z','#e0862c',{s:7})+l('M-42 42C-24 14 -2 -6 24 -24M-8 3l-4 -22M2 -5l24 4M-18 16l26 6',K,3.2)],
netz:['stein',st(['M0 -42V42M-40 -24L40 24M40 -24L-40 24','M0 -28Q12 -16 26 -14Q20 0 26 14Q10 18 0 30Q-10 18 -26 14Q-20 0 -26 -14Q-10 -16 0 -28Z','M0 -14Q6 -8 13 -7Q10 0 13 7Q5 9 0 15Q-5 9 -13 7Q-10 0 -13 -7Q-5 -8 0 -14Z'],C.weiss,3.4)],
honig:['gras',an(0,0,0,2.35,f(TR,'#e39a24',{s:3,w:1.7}))+l('M-13 14C-11 23 -4 28 5 29',C.weiss,4.4)],
trichter:['erde',f('M-42 10C-41 -11 -20 -20 1 -20C24 -20 42 -10 42 10C41 30 22 40 0 40C-23 40 -42 30 -42 10Z',C.holz,{s:0})+f('M-28 12C-27 -1 -14 -8 0 -8C16 -8 28 -1 28 12C27 24 14 31 0 31C-15 31 -28 24 -28 12Z','#5a2c18',{s:0,w:2.8})+f('M-5 17C-21 9 -27 -14 -15 -31C-16 -14 -8 -4 0 5Z',C.rost,{s:0})+f('M5 17C21 9 27 -14 15 -31C16 -14 8 -4 0 5Z',C.rost,{s:0})]};
const RAND='M-6 -46C14 -50 37 -38 44 -17C50 4 43 31 23 42C4 51 -24 48 -38 31C-50 15 -50 -10 -39 -27C-31 -38 -19 -44 -6 -46Z', FELD='M-5 -38C12 -41 31 -31 36 -14C41 4 35 25 19 34C3 41 -19 39 -31 26C-41 13 -41 -8 -32 -22C-26 -31 -16 -36 -5 -38Z';
const kurz=s=>s.replace(/ 0\.(\d)/g,' .$1').replace(/-0\.(\d)/g,'-.$1').replace(/'/g,'"'), N=Object.keys(S);
fs.writeFileSync(new URL('../src/js/06c-symbole.js',import.meta.url),`// ---------- Eigene Symbole der Bedienung. Erzeugt von tools/symbole-bauen.mjs, nicht von Hand ändern ----------
const SYM = {\n${N.map(k=>`  ${k}:'${kurz(S[k][1])}',`).join('\n')}\n};
const SYF = {${N.map(k=>`${k}:'${C[S[k][0]]}'`).join(', ')}};   // Farbe des Feldes im runden Knopf
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...clip].map(([d,i])=>`<clipPath id="${i}"><path d="${d}"/></clipPath>`).join('')}</defs></svg>');
// .kn ist die Holzscheibe, sie zeigt sich nur in runden Knöpfen. .ic ist das Ding, nur das bewegt sich
const sym = k => \`<svg class="sy" viewBox="0 0 106 106" stroke="${K}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g class="kn" transform="translate(53 53) scale(1.22) rotate(\${(k.length*83+k.charCodeAt(0)*47)%360})"><path class="ku" d="${RAND}" transform="translate(1.2 3)"/><path class="kr" d="${RAND}"/><path d="${FELD}" fill="\${SYF[k]}"/></g><g class="ic"><g transform="translate(53 53)">\${SYM[k]}</g></g></svg>\`;
document.querySelectorAll('[data-sym]').forEach(el => el.insertAdjacentHTML('afterbegin', sym(el.dataset.sym)));\n`);
console.log(N.length+' Symbole, '+Math.round(fs.statSync(new URL('../src/js/06c-symbole.js',import.meta.url)).size/1024)+' KB');
