// Schreibt alle Sprüche aus src/js/04o-sprueche.js lesbar nach CHARAKTER.md
import fs from 'fs'; const q=fs.readFileSync('src/js/04o-sprueche.js','utf8'),{SPRUCH,STREIT}=new Function('const PRUEF_FRUEH=[];'+q+';return {SPRUCH,STREIT};')();
const A={wahl:'Teamwahl',start:'Start eines Levels',tipp:'Königin angetippt',oft:'Oft angetippt',angriff:'Angriff',hunger:'Hunger',sieg:'Sieg',niederlage:'Niederlage',karte:'Neues Revier, neue Art',verletzt:'Königin verletzt',larve:'Larve gefunden'},N={ameise:'Karmina',biene:'Lavinia',spinne:'Nyxara'};
let t='## Sprüche\nQuelle ist `src/js/04o-sprueche.js`, diese Liste schreibt `node tools/sprueche-liste.mjs`. Je Königin 11 Anlässe mit 10 Sprüchen, zusammen 330. Kein Spruch wiederholt sich, bevor alle zehn dran waren.\n';
for(const k in SPRUCH){t+=`\n### ${N[k]}\n`;for(const a in A)t+=`\n**${A[a]}**\n`+SPRUCH[k][a].map((s,i)=>`${i+1}. „${s}“`).join('\n')+'\n';}
t+='\n## Wenn sie sich treffen (Teamwahl)\n'+STREIT.map((s,i)=>`${i+1}. Karmina: „${s[0]}“ Lavinia: „${s[1]}“ Nyxara: „${s[2]}“`).join('\n')+'\n';
const c=fs.readFileSync('CHARAKTER.md','utf8');fs.writeFileSync('CHARAKTER.md',c.slice(0,c.indexOf('## Sprüche'))+t);
