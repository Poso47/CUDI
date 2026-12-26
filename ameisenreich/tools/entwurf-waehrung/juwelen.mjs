// Skizze: Sonnenjuwelen aufladen, eigene Seite hinter dem Reiter Nektar. node juwelen.mjs <Ausgabe.png>
import {createRequire} from 'module';import {fileURLToPath} from 'url';const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),D=fileURLToPath(new URL('../..',import.meta.url));
const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true})).newPage();p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.goto('file://'+D+'index.html#ohnefilm&testmenue');await p.waitForTimeout(1500);
await p.evaluate(()=>{tmStand(40);NEK.n=600;NEK.sj=26;for(const [k] of sjGrund())NEK.sjg[k]=1;showMenu();shopTab='nektar';goPage('shop');$('testK')?.remove();
 const SP=[[25,'4,99','Morgenrot'],[60,'9,99','Sonnenstrahl'],[125,'19,99','Mittagsglut'],[340,'49,99','Sonnenkrone']],X=[24,192,376,578],B=[156,172,190,240],O=[196,192,186,180];
 // Häufchen: [x,y,Größe,Drehung], hinten zuerst
 const H=[[[40,-62,76,-8]],[[14,-52,66,-14],[84,-56,68,12],[48,-88,74,3]],[[2,-50,66,-18],[118,-52,68,16],[24,-92,68,8],[92,-94,70,-10],[56,-66,82,2],[60,-128,66,14]],[[6,-46,68,-20],[166,-48,70,18],[34,-84,72,10],[138,-86,72,-12],[54,-52,80,4],[108,-54,82,-6],[62,-118,72,-8],[108,-120,72,12],[78,-92,90,2]]];
 $('shopL').innerHTML='<div class="bu">'+tuW('Sonnenjuwelen',30,18,20,'li go2')+tuW('Damit kaufst du alle Waben. Im Spiel gibt es sie nur für Bosse, Gebiete und das volle Insektenbuch.',30,40,12.5,'li kl')
 +SP.map(([n,e,t],i)=>ding('data-eu="sonne"',tuP(X[i]-4,0,B[i]+8,292),'nek',tuB(i>1?'stufe_hoch2':'stufe_hoch',0,O[i]-6,B[i]+12,298-O[i])+H[i].map(([x,y,g,d])=>tuB('sonne',x,O[i]+y-[0,2,6,20][i],g,g,`transform:rotate(${d}deg)`)).join('')+(i===3?tuB('krone1',88,O[i]-168,66,52):'')+tuW(t,B[i]/2+4,O[i]+24,[20,20,22,27][i],'go2')+tuW(n+' Sonnenjuwelen',B[i]/2+4,O[i]+47,[13.5,14,15,17][i])+preis(e+' €',[20,22,24,40][i],[248,248,247,245][i],B[i]-[32,36,40,72][i],[38,38,39,42][i],[19,19,20,23][i],'gelb',[-1,.8,-.8,.7][i]))).join('')
 +tuW('Bezahlen kommt später. Es wird nichts abgebucht.',30,311,14,'li')+ding('data-zu',tuP(640,288,190,42),'infk',tuW('Zum Nektar',78,23,14.5)+`<i class="sy">${TROPF}</i>`)+'</div>';});
await p.waitForTimeout(800);await p.screenshot({path:process.argv[2]});await b.close();
