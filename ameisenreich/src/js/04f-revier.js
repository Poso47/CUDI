// ---------- Revier-Spiel (Geschichte): jede Art hat ihren Beruf aus der Natur, ein eigenes Revier und lebt wirklich im Nest ----------
// Quellen zu den Naturangaben: NATUR.md. Neue Art: hier eintragen (auf = erlaubte Aufgaben, gr = Größe im Revier, nur Kämpferinnen haben eins).
const TASKS = {
  sammeln:{n:'Sammeln', d:'holt Futter und bringt es der Königin', type:'worker'},
  graben:{n:'Graben', d:'räumt Erde weg und baut Block für Block', type:'digger'},
  pflegen:{n:'Pflegen', d:'trägt Eier in die Brutstätte, füttert und hilft beim Bauen', type:'nurse'},
  kampf:{n:'Kämpfen', d:'wartet im Revier, folgt der Fahne und stürmt bei Gefahr los', type:'soldier'},
  wache:{n:'Wache', d:'steht am Weg zur Königin und hält Feinde auf', type:'soldier'},
  spaehen:{n:'Spähen', d:'findet Futter und legt Spuren dorthin', type:'scout'},
  speichern:{n:'Speichern', d:'hängt im Futterlager und bewahrt Futter im Hinterleib auf', type:'honey'},
  patrouille:{n:'Patrouille', d:'bleibt draußen am Eingang und hält Angreifer auf', type:'soldier'},   // Verteidigerinnen, 04g-wache.js
};
const RAR = [{n:'Gewöhnlich', s:'●', c:'#b9ad98'}, {n:'Selten', s:'◆', c:'#6fb7ff'}, {n:'Episch', s:'▲', c:'#c58bff'}, {n:'Legendär', s:'★', c:'#ffcf4a'}];
const NATUR = {
  lasius: {r:0, auf:['graben'], cost:10, hp:10, dmg:1, spd:38, dig:1.5, fx:{hatch:.85, aphid:.02}, kann:'Wurzelläuse: Jedes Tier liefert unter der Erde ein wenig Honigtau.', natur:'Hält Blattläuse und melkt ihren Honigtau. Eine einzige Königin gründet das Volk allein und zieht die ersten Töchter aus eigenen Reserven auf.'},
  flavus: {r:0, auf:['sammeln'], cost:10, hp:11, dmg:1, spd:38, fx:{}, kann:'Staffellauf: Stirbt eine Sammlerin, holt die nächste ihre Last und geht ihren Weg weiter. Kein Futterfund geht verloren.', natur:'Lebt fast nur unter der Erde und hält dort Wurzelläuse. Im Spiel wagt sie sich hinaus und holt das Futter.'},
  rufa:   {r:0, auf:['kampf','wache'], gr:'mittel', cost:22, hp:34, dmg:5, spd:34, fx:{acid:1}, kann:'Ameisensäure: trifft Feinde aus der Entfernung.', natur:'Verspritzt Ameisensäure aus dem Hinterleib und verteidigt damit Hügel und Läuse. Eine eigene Soldatenkaste hat sie nicht.'},
  campo:  {r:0, auf:['wache','kampf'], gr:'groß', cost:30, hp:70, dmg:7, spd:27, fx:{crush:.5}, kann:'Knacker: halber Panzer des Gegners zählt nicht.', natur:'Eine der größten Ameisen Europas. Ihre großen Arbeiterinnen beißen Gegner glatt durch und zerdrücken Köpfe.'},
  tapino: {r:0, auf:['spaehen','sammeln'], cost:9, hp:7, dmg:.6, spd:50, fx:{platz:.5}, kann:'Eierretterin: Kommen Feinde der Brut zu nah, läuft sie heim und bringt Eier in den sichersten Winkel. Danach trägt sie alles zurück.', natur:'Zieht oft um. Das Volk teilt sich auf mehrere kleine Nester auf, die über Duftstraßen Tiere austauschen.'},
  lino:   {r:0, auf:['sammeln'], cost:9, hp:7, dmg:1, spd:40, fx:{platz:.65}, kann:'Superkolonie: Ab drei Tieren ruft sie bei einem Angriff kämpfende Schwestern aus dem Nachbarnest. Danach gehen sie wieder heim.', natur:'Bildet Superkolonien mit vielen Königinnen. Tiere aus verbundenen Nestern bekämpfen sich nicht.'},
  solen:  {r:0, auf:['kampf'], gr:'klein', cost:16, hp:20, dmg:4, spd:36, fx:{rain:1.87}, kann:'Floß-Gift: bei Regen 87 % mehr Schaden, und Regen bremst sie nicht.', natur:'Bei Hochwasser verhaken sich die Arbeiterinnen zu einem Floß. In dieser Zeit sind ihre Stiche deutlich giftiger.'},
  rhyti:  {r:0, auf:['sammeln','pflegen'], cost:12, hp:13, dmg:2, spd:35, fx:{selbst:1}, kann:'Eigene Mütter: Eier liegen gleich in der Brutstätte, niemand muss sie tragen.', natur:'Hier pflanzen sich begattete Arbeiterinnen fort. Königinnen spielen kaum eine Rolle.'},
  pogono: {r:0, auf:['sammeln','spaehen'], cost:13, hp:14, dmg:1.5, spd:35, fx:{store:6}, kann:'Ährenfeld: Verlorene Samen gehen vor dem Nest auf. Bis zu drei Felder wachsen von selbst nach.', natur:'Sammelt Samen. Erst wenn die Kundschafterinnen sicher zurück sind, laufen die Sammlerinnen los.'},
  atta:   {r:1, auf:['sammeln','pflegen'], cost:15, hp:13, dmg:1, spd:33, fx:{leaf:2.5}, kann:'Pilzgarten: Aus ihrer Ernte wächst ein Pilz an der Decke. Er gibt von selbst Futter, solange sie ihn versorgt.', natur:'Mittelgroße Tiere schneiden Blätter, die kleinsten pflegen damit den Pilzgarten, die größten verteidigen.'},
  oeco:   {r:1, auf:['pflegen','kampf'], gr:'mittel', cost:17, hp:22, dmg:4, spd:38, fx:{care:2}, kann:'Seidenhülle: Spinnt bedrohte Brut nahe ihrem Revier ein. Eine Zeit lang kommt kein Feind heran. Baue ihr Revier neben die Brutstätte.', natur:'Näht Blätter mit der Seide der eigenen Larven zusammen. Dafür bilden die Tiere lebende Ketten.'},
  myrmeco:{r:1, auf:['speichern'], cost:20, hp:20, dmg:0, spd:14, fx:{store:28}, kann:'Lebender Topf: Schafft Lagerplatz und füllt in guten Zeiten den eigenen Bauch. Ist das Lager leer, füttert sie die Larven direkt weiter.', natur:'Prall gefüllte Arbeiterinnen hängen reglos an der Decke. Betteln Schwestern mit den Fühlern, geben sie Nahrung ab.'},
  cephal: {r:1, auf:['wache'], gr:'groß', cost:24, hp:60, dmg:3, spd:24, fx:{shield:.4}, kann:'Lebende Tür: nimmt auf Wache 60 % weniger Schaden.', natur:'Soldatinnen verschließen den Eingang mit ihrem flachen, gepanzerten Kopf.'},
  polyrh: {r:1, auf:['wache','kampf'], gr:'mittel', cost:22, hp:38, dmg:4, spd:31, fx:{thorn:3}, kann:'Dornen: wer sie beißt, verletzt sich.', natur:'Trägt Dornen auf dem Rücken und stellt sie bei Gefahr auf. Sie verspritzt Säure statt zu stechen.'},
  odonto: {r:1, auf:['kampf'], gr:'groß', cost:24, hp:28, dmg:5, spd:36, fx:{first:4, jump:1}, kann:'Schnappkiefer: der erste Biss trifft vierfach, und sie springt aus Sandtrichtern.', natur:'Ihre Kiefer schließen in etwa 0,13 Millisekunden mit 35 bis 64 Metern pro Sekunde. Damit kann sie sich auch wegschleudern.'},
  dorylus:{r:1, auf:['kampf'], gr:'mittel', cost:20, hp:24, dmg:4, spd:35, fx:{swarm:.1}, kann:'Treibjagd: jede Schwester in der Nähe gibt 10 % Schaden, höchstens 60 %.', natur:'Völker mit bis über 20 Millionen Tieren. Größere Arbeiterinnen übernehmen eher die Verteidigung.'},
  eciton: {r:2, auf:['kampf'], gr:'mittel', cost:26, hp:36, dmg:7, spd:38, fx:{prey:8}, kann:'Beuteträgerin: jeder Sieg bringt 8 Futter ins Lager.', natur:'Baut Nester aus den eigenen Körpern. Eine Kaste trägt sperrige Beute, die Soldatinnen haben dafür zu lange Sichelkiefer.'},
  cata:   {r:2, auf:['sammeln'], cost:18, hp:12, dmg:1, spd:66, fx:{heat:1}, kann:'Sonnenlauf: Wird es am heißesten, holt sie Beute, die in der Hitze gestorben ist. In dieser Zeit greift sie kein Feind an.', natur:'Läuft bis zu 855 Millimeter pro Sekunde, das 108-Fache ihrer Körperlänge. Silberhaare spiegeln die Hitze weg.'},
  myrmecia:{r:2, auf:['kampf','spaehen'], gr:'riesig', cost:36, hp:80, dmg:11, spd:35, fx:{sight:150}, kann:'Falkenauge: entdeckt Feinde aus doppelter Entfernung.', natur:'Sieht sehr gut und verfolgt Eindringlinge aus einem Meter Entfernung. Sie jagt allein und führt keine Schwestern zum Futter.'},
  parapo: {r:3, auf:['kampf','wache'], gr:'riesig', cost:48, hp:110, dmg:14, spd:32, fx:{venom:1}, kann:'Nervengift: Gestochene sind gelähmt und nehmen weiter Schaden.', natur:'Ihr Stich steht ganz oben auf der Schmidt-Schmerzskala. Das Nervengift Poneratoxin wirkt bis zu 24 Stunden.'},
  // Verteidigerinnen: kein Revier (min 0), immer draußen
  tetra:  {r:0, auf:['patrouille'], cost:18, hp:46, dmg:4.5, spd:38, fx:{}, kann:'Schulterschluss: Kommt ein Feind, haken sich die Schwestern zu einer Reihe ein. Wer auf die Reihe trifft, kommt nicht vorbei, und jeder Treffer verteilt sich auf alle. Nur Anführer brechen durch.', natur:'Benachbarte Völker kämpfen mit Tausenden Arbeiterinnen gegeneinander. Eine Arbeiterin kämpft eher, wenn sie kurz zuvor Schwestern getroffen hat.'},
  crema:  {r:0, auf:['patrouille'], cost:18, hp:40, dmg:4, spd:38, fx:{}, kann:'Abwehrgift: Kommt ein Feind nah, hebt sie den herzförmigen Hinterleib und treibt alle vor sich vom Nest weg.', natur:'Bei Gefahr hebt sie den herzförmigen Hinterleib und streicht ihr Gift auf den Gegner. Das Gift vertreibt andere Ameisen.'},
  mega:   {r:1, auf:['patrouille'], cost:26, hp:62, dmg:6, spd:46, fx:{}, kann:'Sanitäterin: Trägt draußen schwer verletzte Schwestern zum Eingang und leckt ihre Wunden, bis sie wieder kämpfen.', natur:'Nach Kämpfen gegen Termiten trägt sie verletzte Schwestern heim. Im Nest lecken andere die Wunden. Ohne diese Pflege starben im Versuch 80 statt 10 von 100.'},
  explo:  {r:2, auf:['patrouille'], cost:30, hp:32, dmg:3, spd:40, fx:{}, kann:'Letzter Schlag: Umringen sie drei Feinde oder ein großer, platzt sie. Der gelbe Kleber verletzt alle um sie und hält sie fest. Sie selbst stirbt.', natur:'Bei Gefahr spannt eine kleine Arbeiterin den Hinterleib an, bis er reißt. Ein klebriges, leuchtend gelbes Gift tritt aus und die Ameise stirbt.'},
  dino:   {r:3, auf:['patrouille'], cost:60, hp:240, dmg:16, spd:36, fx:{}, kann:'Klammergriff: Sie packt den stärksten Angreifer an den Kiefern. Solange sie lebt, kommt er keinen Schritt weiter.', natur:'Mit 3 bis 4 Zentimetern eine der größten Ameisen der Welt. An der Reviergrenze verhaken sich zwei Gegnerinnen mit den Kiefern, bis eine aufgibt.'},
};
// Naturwissen zu den Gegnern (Anleitung) – das Verhalten im Nest steht in invStep()
const NATUR_G = {
  firebug:'Bildet dichte Gruppen und frisst vor allem Samen, etwa von Linden. In der Natur greift sie keine Nester an.',
  termite:'Bei manchen Termiten spritzen Soldaten ein klebriges Gift gegen Ameisen. Arbeiter klammern sich an Angreifer.',
  roach:'Findet Artgenossen über Duftstoffe, die mit Hilfe von Darmbakterien entstehen. Im Nest stiehlt sie Futter und rennt davon.',
  earwig:'Eine der wenigen Mütter im Insektenreich, die ihre Eier bewacht und vor Schimmel schützt. Die Zange dient Abwehr und Jagd.',
  locust:'Wird es eng, steigt der Botenstoff Serotonin, und aus Einzelgängern wird ein Schwarm.',
  wasp:'Das Volk lebt nur einen Sommer. Bei Gefahr ruft ein Alarmduft die Schwestern, den Winter übersteht nur die junge Königin.',
  bombard:'Mischt zwei Stoffe im Hinterleib und verschießt sie stoßweise mit rund 100 °C, auch gezielt auf Ameisen.',
  mantis:'Lauert reglos. Ihr Fangschlag dauert etwa 60 bis 290 Millisekunden und passt sich dem Tempo der Beute an.',
  ironclad:'Stellt sich tot. Ihr Panzer hält etwa das 39.000-Fache ihres Gewichts aus.',
  stag:'Die meiste Zeit lebt er als Larve in morschem Holz. Männchen hebeln Rivalen mit dem Geweih aus.',
  spider:'Jagt ohne Netz. Das Weibchen trägt erst den Eiersack an den Spinnwarzen, dann die Jungen auf dem Rücken.',
  ladybug:'Ein erwachsener Siebenpunkt frisst rund 25 Blattläuse am Tag. Schwarze Wegameisen vertreiben ihn von ihren Herden.',
  mist:'Formt aus Dung eine Kugel und rollt sie rückwärts fort, oft weit schwerer als er selbst. Ameisennester verstopft er nur im Spiel.',
  zikade:'Das Männchen singt mit Trommelhäuten am Hinterleib. Manche Arten gehören zu den lautesten Insekten. Die Larven leben jahrelang im Boden.',
  lauf:'Ein schneller Jäger, der meist nachts unterwegs ist und andere Insekten am Boden erbeutet.',
  toten:'Ein Paar vergräbt eine tote Maus oder einen Vogel und füttert dort die Larven. Dass er Ameisen nimmt, gibt es nur im Spiel.',
  grille:'Gräbt mit schaufelförmigen Vorderbeinen Gänge. Das Männchen baut eine Röhre wie einen Trichter, die seinen Gesang verstärkt.',
  raupe:'Manche Bläulingsraupen riechen wie Ameisenbrut. Knotenameisen tragen sie ins Nest, dort lassen sie sich füttern oder fressen Larven.',
  libelle:'Fängt ihre Beute im Flug und trifft fast immer. Laufende Ameisen vom Boden holt sie nur im Spiel.',
  raub:'Junge Tiere der Art Acanthaspis petax kleben ausgesaugte Ameisen auf ihren Rücken. Untersucht ist, dass das vor Springspinnen schützt.',
  pit:'Die Larve baut den Trichter so steil, dass Sand gerade noch hält, und wirft Sand nach rutschenden Ameisen.',
};
// Königinnen der Geschichte: ab = so viele Level müssen geschafft sein, w = Wirkung bei Wachstumsstufe 1 und 5 (nur unterstützend, 04k). Die Wirkung ist eine Spielregel, der Naturtext ist belegt (NATUR.md)
const RQ = {
  fertile:{ab:0,  f:'Fürsorge',        w:[.10,.20],  kann:'Eier und Larven in ihrer Nähe wachsen etwas schneller.', e:'% schneller', natur:'Königinnen der Treiberameisen legen nach Schätzungen ein bis mehrere Millionen Eier im Monat.'},
  digger: {ab:3,  f:'Lockere Erde',    w:[.08,.18],  kann:'Arbeiterinnen graben etwas schneller.', e:'% schneller', natur:'Nach dem Hochzeitsflug wirft die junge Königin ihre Flügel ab und gräbt selbst die erste Kammer.'},
  gather: {ab:6,  f:'Süße Spur',       w:[.20,.40],  kann:'Duftspuren zum Futter halten länger, Sammlerinnen riechen Futter von weiter weg.', e:'% länger', natur:'Bei manchen Arten geht die junge Königin selbst auf Futtersuche, weil ihre Reserven nicht für die erste Brut reichen.'},
  runner: {ab:9,  f:'Leichte Beine',   w:[.04,.10],  kann:'Sammlerinnen laufen draußen etwas schneller.', e:'% schneller', natur:'Silberameisen schaffen rund 85 Zentimeter in der Sekunde, mehr als hundert Körperlängen.'},
  fungus: {ab:12, f:'Pilzgarten',      w:[.10,.25],  kann:'Im Nest hat mehr Futter Platz.', e:'% mehr Platz', natur:'Die junge Blattschneider-Königin nimmt ein Stück Pilz in einer Mundtasche mit und legt damit ihren eigenen Garten an.'},
  armor:  {ab:15, f:'Harte Schale',    w:[.20,.50],  kann:'Der erste Treffer auf eine frisch Geschlüpfte wird gedämpft.', e:'% schwächer', natur:'Bei den Türsteherameisen haben meist alle Kasten einen schildartigen Kopf, auch die Königinnen.'},
  warrior:{ab:18, f:'Mut',             w:[.05,.15],  kann:'Kämpferinnen in ihrer Nähe schlagen härter zu.', e:'% mehr Schaden', natur:'Gründen zwei Wegameisen-Königinnen gemeinsam ein Nest, bleibt am Ende oft nur eine übrig.'},
  weaver: {ab:22, f:'Seidenfaden',     w:[.10,.22],  kann:'Reviere, Lager und Brutstätten sind schneller fertig.', e:'% schneller', natur:'Weberameisen nähen Blätter mit der Seide ihrer Larven zusammen. Ein Volk kann über hundert Blattnester haben.'},
  water:  {ab:26, f:'Frischer Tau',    w:[.08,.20],  kann:'Alle Ameisen leben etwas länger.', e:'% länger', natur:'Bei Hochwasser bilden Feuerameisen ein lebendes Floß. Die Königin sitzt geschützt in der Mitte.'},
  scent:  {ab:30, f:'Alarmduft',       w:[.10,.25],  kann:'Wird das Nest angegriffen, laufen alle Kämpferinnen schneller zum Einsatz.', e:'% schneller', natur:'Die Königin der Schwarzen Wegameise trägt einen Duftstoff, der Arbeiterinnen friedlicher macht und ihre Eierstöcke hemmt.'},
  venom:  {ab:34, f:'Bittere Säure',   w:[.08,.20],  kann:'Wer Sammlerinnen oder Arbeiterinnen beißt, verletzt sich leicht daran.', e:'% des Schadens zurück', natur:'Waldameisen spritzen Ameisensäure aus dem Hinterleib gegen Angreifer.'},
  frost:  {ab:38, f:'Winterruhe',      w:[.01,.03],  kann:'Verletzte Ameisen erholen sich im Nest von allein.', e:'% Leben je Sekunde', natur:'Die junge Königin überwintert in der Kammer, die sie nach dem Hochzeitsflug gegraben hat.'},
  shadow: {ab:42, f:'Nachtmantel',     w:[.15,.35],  kann:'Feinde bemerken deine Ameisen draußen erst später.', e:'% kürzere Sicht', natur:'Eine Wegameisen-Königin lebte in Gefangenschaft über 28 Jahre. Arbeiterinnen leben deutlich kürzer.'},
  sun:    {ab:46, f:'Goldener Morgen', w:[.05,.12],  kann:'Ist das Lager mindestens halb voll, arbeitet das ganze Volk etwas schneller.', e:'% schneller', natur:'Wüstenameisen finden mit dem Sonnenstand und dem Muster des Himmelslichts nach Hause.'},
  stars:  {ab:50, f:'Sternenschutz',   w:[.10,.25],  kann:'Eine schwer verletzte Ameise bekommt einmal einen kleinen Schutz.', e:'% ihres Lebens', natur:'Nachtaktive Bulldoggenameisen finden mit dem schwachen Lichtmuster des Mondes nach Hause.'},
};
// Platz im Revier: je = Tiere pro Block, min = kleinstes Revier
// st = so viele Blöcke braucht das Revier für Stufe 1 bis 5
const GROESSE = {klein:{je:4, min:1, st:[1,5,11,18,26]}, mittel:{je:2, min:1, st:[1,5,11,18,26]}, 'groß':{je:1, min:2, st:[2,7,14,22,32]}, riesig:{je:.5, min:4, st:[4,10,18,28,40]}};
for (const k of ZAHM_KEYS) NATUR[k] = {...ZART[k], natur:ZART[k].natur || NATUR_G[ZFAM[ZART[k].zahm].ins]};   // gezähmte Insekten, 01b-zahm.js
for (const k in NATUR) if (NATUR[k].gr) Object.assign(NATUR[k], GROESSE[NATUR[k].gr]);
const isR = sp => !!(NATUR[sp] && NATUR[sp].gr);   // nur Kämpferinnen haben ein Revier
const LAGER = 20, BRUT = 21;   // Zonen im Raster neben den Revieren 1 bis 10
const RWORK = [0, 7, 19, 0, 12, 4];   // Arbeit je Block: Erde, Lehm, Stein (unmöglich), Wurzel, lockere Erde
const BAU = {futter:3, zeit:9, helfer:3, lager:40, brut:3, volk:4, volk0:20, brut0:6, qf:45, chit:4};   // Futter je Block, Bauzeit, Lagerplatz, Eier und Volk je Block, Volk und Eier am Anfang, Vorrat bei der Königin, Chitin je Weg
const AUF = [6,12,20,32];   // Chitin für Stufe 2 bis 5
const isQ = (c,k) => c.qKey === k;
const qFree = (k,won) => RQ[k].ab <= (won ?? cards.vl) || cards.kq.includes(k);   // kq: Königinnen, die der Spieler schon vor der neuen Verteilung hatte
// Kapitel 1. waves: t = Sekunde, k = Art, n = Anzahl, T = Stärke. gibt = sichere Karte, wabe = 3 Zufallskarten
const STORY = [
  // Level 1 ist die ganze Anleitung. probe: ein kleiner Angriff, der erst kommt, wenn genug Kriegerinnen da sind
  {n:'Die junge Königin', deck:['lasius','flavus','rufa'], ants:{}, allein:1, probe:{sp:'rufa', ab:3, k:'earwig', n:2, T:0}, goals:[{k:'brut',v:4},{k:'lager',v:4},{k:'deep',v:9},{k:'waves',v:1}], gibt:['rufa','campo'],
   story:'Ein Ei, ein Rest Futter und alles, was du wissen musst.'},
  {n:'Hunger über dir', ants:{lasius:3,flavus:3}, goals:[{k:'gather',v:260},{k:'deep',v:9},{k:'waves',v:3}], wabe:1, waves:[{t:230,k:'earwig',n:2,T:0},{t:350,k:'earwig',n:4,T:0},{t:470,k:'earwig',n:5,T:0}],
   story:'Viel Futter sammeln, während Ohrwürmer kommen.'},
  {n:'Die Ohrwurmplage', ants:{lasius:4,flavus:4}, goals:[{k:'rv',v:2},{k:'waves',v:4}], wabe:1, waves:[{t:210,k:'earwig',n:3,T:0},{t:320,k:'earwig',n:5,T:0},{t:430,k:'earwig',n:7,T:0},{t:550,k:'earwig',n:9,T:0}],
   story:'Zwei Reviere, vier Angriffe, jeder größer als der letzte.'},
  {n:'Nachbarn im Laub', size:'small', aphids:1, nestX:0.75, ants:{lasius:4,flavus:4}, nests:['firebug','earwig'], goals:[{k:'conquer'}], wabe:1, waves:[{t:330,k:'earwig',n:2,T:0},{t:480,k:'earwig',n:4,T:0},{t:640,k:'earwig',n:6,T:0}],
   story:'Zwei Nester im Laub. Feuerwanzen sind friedlich, Ohrwürmer nicht: Schicke die Fahne erst los, wenn du mindestens 12 Kriegerinnen hast. Dein Deck wählst du ab jetzt selbst.'},
  {n:'Regenzeit', ants:{lasius:4,flavus:4}, rainEvery:50, goals:[{k:'waves',v:5},{k:'gather',v:500}], wabe:1, waves:[{t:180,k:'roach',n:5,T:0},{t:290,k:'earwig',n:7,T:1},{t:400,k:'roach',n:12,T:1},{t:510,k:'earwig',n:10,T:1},{t:640,k:'bombard',n:6,T:1}],
   story:'Regen wäscht jede Spur weg. Schaben stehlen dein Lager leer, danach kommen Bombardierkäfer mit kochend heißem Spray.'},
  {n:'Prüfung: Die Wolfsspinne', ants:{lasius:4,flavus:4}, goals:[{k:'spider',v:1}], gibt:'pogono', wabe:1, rang:2, boss:540, waves:[{t:200,k:'earwig',n:6,T:0},{t:340,k:'earwig',n:8,T:1}],
   story:'Sie baut kein Netz, sie jagt zu Fuß. Heute Nacht kommt sie in dein Nest. Baue so, dass sie die Königin nie erreicht.'},
  // Kapitel 2. herd = Marienkäfer an den Blattläusen, pits = Sandtrichter, lion = Prüfung, again = nach der letzten Welle geht es alle x Sekunden stärker weiter
  {n:'Blütenmeer', aphids:1, ants:{lasius:4,flavus:4}, goals:[{k:'rv',v:2},{k:'waves',v:3}], wabe:1, waves:[{t:230,k:'earwig',n:6,T:0},{t:360,k:'locust',n:12,T:0},{t:490,k:'earwig',n:12,T:1}],
   story:'Hinter dem Wald liegt die Wiese. Dein Volk trägt jetzt fünf Arten. Heuschrecken sind neu hier: schnell, viele und hungrig.'},
  {n:'Blattlaushirten', ants:{lasius:4,flavus:4}, aphids:3, herd:{t:90,every:60,n:3}, goals:[{k:'honig',v:450}], wabe:1, again:170, waves:[{t:210,k:'earwig',n:7,T:0},{t:340,k:'roach',n:10,T:1},{t:470,k:'earwig',n:12,T:1}],
   story:'Blattläuse geben Honigtau, der nie versiegt. Marienkäfer fressen sie auf. Stelle die Fahne deiner Kriegerinnen neben die Herde.'},
  {n:'Fallen im Sand', aphids:2, ants:{lasius:4,flavus:4}, pits:5, goals:[{k:'bugs',v:4}], wabe:1, again:170, waves:[{t:250,k:'earwig',n:5,T:0},{t:380,k:'locust',n:12,T:1},{t:510,k:'earwig',n:12,T:1}],
   story:'Ameisenlöwen lauern am Grund ihrer Trichter und ziehen deine Sammlerinnen hinein. Führe Spuren um sie herum. Waldameisen treffen sie mit Säure vom Rand aus.'},
  {n:'Der große Schwarm', aphids:2, ants:{lasius:4,flavus:4}, nests:['locust','locust','earwig'], goals:[{k:'conquer'}], wabe:1, again:160, waves:[{t:180,k:'locust',n:9,T:0},{t:300,k:'locust',n:15,T:1},{t:430,k:'locust',n:20,T:1}],
   story:'Zwei Heuschreckenschwärme und ihre Nachbarn, die Ohrwürmer, fressen die Wiese kahl. Jedes Futter, das du nicht holst, holen sie. Zerstöre alle drei Nester, bevor nichts mehr übrig ist.'},
  {n:'Wespensommer', aphids:1, ants:{lasius:4,flavus:4}, goals:[{k:'waves',v:5}], wabe:1, waves:[{t:200,k:'wasp',n:5,T:0},{t:310,k:'wasp',n:9,T:0},{t:420,k:'wasp',n:13,T:1},{t:530,k:'earwig',n:16,T:1},{t:650,k:'wasp',n:20,T:1}],
   story:'Wespen fliegen über jeden Stein und sind sofort da. Nur im Nest kannst du sie aufhalten: enge Gänge, Wachen und ein langer Weg.'},
  {n:'Die Lauernde', aphids:2, nestX:.75, ants:{lasius:4,flavus:4}, nests:['mantis','earwig'], goals:[{k:'conquer'}], wabe:1, again:160, waves:[{t:290,k:'wasp',n:4,T:0},{t:430,k:'earwig',n:7,T:1},{t:580,k:'wasp',n:8,T:1}],
   story:'Zwischen den Halmen wartet eine Gottesanbeterin. Sie rührt sich nicht, bis du zu nah bist. Greife nur mit vielen Kriegerinnen an.'},
  {n:'Prüfung: Der Riesen-Ameisenlöwe', aphids:2, ants:{lasius:4,flavus:4}, lion:1, goals:[{k:'lion',v:1}], gibt:'cata', wabe:1, rang:3, again:150, waves:[{t:250,k:'earwig',n:5,T:0},{t:380,k:'locust',n:10,T:1},{t:540,k:'wasp',n:8,T:1}],
   story:'Sein Trichter wächst mit jeder Minute, und er wirft mit Sand. Wartest du zu lange, verschlingt er die halbe Wiese. Säure trifft ihn vom Rand aus.'},
  // Kapitel 3 bis 7. heat = Mittagshitze, beetles = Laufkäfer, king = Anführer (ek/en/every = Nachschub), seasons = Jahreszeiten, nestX = Stärke der Nester
  {n:'Hitze und Sand', ants:{lasius:4,flavus:4}, heat:{every:95,dur:30}, goals:[{k:'stock',v:250},{k:'waves',v:4}], wabe:1, waves:[{t:220,k:'locust',n:16,T:1},{t:350,k:'earwig',n:13,T:1},{t:480,k:'locust',n:26,T:1},{t:610,k:'bombard',n:9,T:1}],
   story:'In der Wüste ist Futter selten, und mittags glüht der Sand. Lege einen Vorrat an, während andere im Nest warten müssen.'},
  {n:'Die Ernte', ants:{lasius:4,flavus:4}, heat:{every:95,dur:30}, nests:['locust'], goals:[{k:'gather',v:1000}], wabe:1, again:140, waves:[{t:230,k:'locust',n:12,T:1},{t:370,k:'earwig',n:12,T:1},{t:510,k:'locust',n:20,T:1}],
   story:'Heuschrecken ziehen von Futter zu Futter. Sammle mehr, als sie fressen, oder zerstöre ihr Nest.'},
  {n:'Dicke Panzer', nestX:.8, ants:{lasius:4,flavus:4}, heat:{every:95,dur:30}, nests:['ironclad','locust'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:260,k:'locust',n:12,T:1},{t:400,k:'bombard',n:5,T:1},{t:540,k:'locust',n:16,T:1}],
   story:'Panzerkäfer sind langsam, aber kaum zu beißen. Die Riesen-Rossameise knackt den halben Panzer.'},
  {n:'Prüfung: Der Heuschrecken-Fürst', ants:{lasius:4,flavus:4}, heat:{every:95,dur:30}, goals:[{k:'boss',v:1}], gibt:'oeco', wabe:1, rang:4, boss:560, king:{n:'Der Heuschrecken-Fürst',k:'locust',T:2,hp:2300,dmg:5,ek:'locust',en:8,every:45}, waves:[{t:220,k:'locust',n:12,T:1},{t:380,k:'earwig',n:12,T:1}],
   story:'Wo er landet, folgt sein Schwarm. Solange er lebt, kommen immer neue Heuschrecken nach.'},
  {n:'Stille Jäger', aphids:1, ants:{lasius:4,flavus:4}, nests:['mantis','termite'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:250,k:'termite',n:14,T:1},{t:390,k:'earwig',n:12,T:1},{t:530,k:'termite',n:24,T:1}],
   story:'Unter dem Blätterdach lauern Gottesanbeterinnen, und im Hügel nebenan wächst ein Termitenheer.'},
  {n:'Der Laufkäfer', aphids:1, ants:{lasius:4,flavus:4}, beetles:{t:90,every:120}, goals:[{k:'bugs',v:4}], wabe:1, again:140, waves:[{t:240,k:'roach',n:16,T:1},{t:370,k:'earwig',n:18,T:1},{t:500,k:'termite',n:32,T:1}],
   story:'Gepanzerte Laufkäfer fressen jede Futterstelle leer. Greife geschlossen an: Ein erlegter Käfer ernährt das ganze Volk.'},
  {n:'Zwei Fronten', aphids:1, ants:{lasius:4,flavus:4}, nests:['termite','stag'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:240,k:'termite',n:18,T:1},{t:400,k:'stag',n:1,T:1},{t:540,k:'termite',n:28,T:1}],
   story:'Auf der einen Seite ein Termitenheer, auf der anderen Hirschkäfer mit riesigen Zangen. Entscheide, wen du zuerst angreifst.'},
  {n:'Prüfung: Die Große Gottesanbeterin', aphids:1, ants:{lasius:4,flavus:4}, goals:[{k:'boss',v:1}], gibt:'solen', wabe:1, rang:5, boss:560, king:{n:'Die Große Gottesanbeterin',k:'mantis',T:2,hp:3900,dmg:.8,ek:'termite',en:18,every:50}, waves:[{t:220,k:'termite',n:21,T:1},{t:370,k:'earwig',n:18,T:1}],
   story:'Ihr Fangschlag ist schneller als jede Flucht. Stelle ihr viele Wachen in enge Gänge, damit sie nie zur Königin kommt.'},
  {n:'Nebelmoor', aphids:1, ants:{lasius:4,flavus:4}, rainEvery:45, nests:['roach','earwig'], goals:[{k:'kills',v:45},{k:'conquer'}], wabe:1, again:140, waves:[{t:220,k:'roach',n:11,T:1},{t:370,k:'bombard',n:4,T:1},{t:520,k:'earwig',n:10,T:1}],
   story:'Im Sumpf regnet es fast immer, und jede Spur verschwindet. Die Feuerameise läuft im Regen so schnell wie sonst und beißt dabei härter.'},
  {n:'Winter im Moor', aphids:2, ants:{lasius:4,flavus:4}, seasons:true, goals:[{k:'survive',v:SEASON_LEN*4+5}], wabe:1, waves:[{t:140,k:'roach',n:14,T:1},{t:230,k:'earwig',n:14,T:1},{t:330,k:'roach',n:20,T:1}],
   story:'Ein ganzes Jahr im Moor. Im Winter wächst draußen nichts nach. Wer im Herbst kein volles Lager hat, hungert.'},
  {n:'Wespenzeit', nestX:.52, aphids:1, ants:{lasius:4,flavus:4}, nests:['wasp','wasp'], goals:[{k:'conquer'}], wabe:1, again:140, waves:[{t:250,k:'wasp',n:6,T:1},{t:400,k:'earwig',n:8,T:1},{t:550,k:'wasp',n:10,T:1}],
   story:'Zwei Wespennester hängen über dem Moor. Sie fliegen über jedes Hindernis und überfallen dein Nest.'},
  {n:'Prüfung: Die Wespen-Königin', aphids:1, ants:{lasius:4,flavus:4}, goals:[{k:'boss',v:1}], gibt:'odonto', wabe:1, rang:6, boss:560, king:{n:'Die Wespen-Königin',k:'wasp',T:2,hp:3900,dmg:3,ek:'wasp',en:16,every:45}, waves:[{t:210,k:'wasp',n:12,T:1},{t:360,k:'wasp',n:21,T:2}],
   story:'Sie ruft ihre Schwestern, solange sie lebt. Lange Gänge halten den Schwarm auf, denn im Nest können Wespen nicht fliegen.'},
  {n:'Glut', nestX:.6, ants:{lasius:4,flavus:4}, heat:{every:85,dur:32}, nests:['bombard','bombard'], goals:[{k:'conquer'}], wabe:1, again:170, waves:[{t:250,k:'bombard',n:3,T:1},{t:400,k:'locust',n:18,T:1},{t:550,k:'bombard',n:5,T:1}],
   story:'Zwischen Lavaspalten brüten Bombardierkäfer. Ihr Spray trifft mehrere Ameisen zugleich, braucht aber Zeit zum Nachladen.'},
  {n:'Feuerprobe', nestX:0.44, ants:{lasius:4,flavus:4}, heat:{every:85,dur:32}, nests:['ironclad','termite','bombard'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:250,k:'termite',n:10,T:1},{t:400,k:'bombard',n:3,T:1},{t:550,k:'termite',n:16,T:1}],
   story:'Panzerkäfer, Termiten und Bombardierkäfer: dicke Schale, große Zahl, heiße Waffen. Alle drei Nester müssen fallen.'},
  {n:'Prüfung: Der Eiserne Käfer', ants:{lasius:4,flavus:4}, heat:{every:85,dur:32}, goals:[{k:'boss',v:1}], gibt:'dorylus', wabe:1, rang:7, boss:560, king:{n:'Der Eiserne Käfer',k:'ironclad',T:3,hp:1400,dmg:3.9,ek:'bombard',en:3,every:50}, waves:[{t:220,k:'termite',n:16,T:2},{t:370,k:'bombard',n:6,T:2}],
   story:'Sein Panzer schluckt fast jeden Biss. Du brauchst Arten, die Panzer knacken, und viel Zeit in deinen Gängen.'},
  {n:'Ewige Nacht', nestX:0.75, aphids:1, ants:{lasius:4,flavus:4}, nests:['roach','earwig','termite'], goals:[{k:'conquer'}], wabe:1, again:140, waves:[{t:240,k:'roach',n:14,T:1},{t:380,k:'earwig',n:12,T:1},{t:520,k:'termite',n:24,T:2}],
   story:'In der Pilzhöhle ist es immer dunkel. Nur Leuchtpilze und Kristalle zeigen dir den Weg zu drei Nestern.'},
  {n:'Das Heer der Tiefe', aphids:1, ants:{lasius:4,flavus:4}, goals:[{k:'waves',v:6},{k:'kills',v:110}], wabe:1, waves:[{t:200,k:'termite',n:24,T:4},{t:310,k:'termite',n:34,T:4},{t:420,k:'termite',n:45,T:4},{t:530,k:'earwig',n:31,T:4},{t:640,k:'termite',n:58,T:4},{t:760,k:'termite',n:72,T:5}],
   story:'Aus der Tiefe marschiert das größte Termitenheer der Geschichte. Heute zählt nur dein Nest: jeder Gang, jede Engstelle, jede Wache.'},
  {n:'Prüfung: Die Herrscherin der Tiefe', aphids:1, ants:{lasius:4,flavus:4}, nestX:3, nests:['termite','termite'], goals:[{k:'conquer'}], gibt:'myrmecia', wabe:1, rang:8, again:160, waves:[{t:230,k:'termite',n:21,T:2},{t:370,k:'stag',n:4,T:2},{t:510,k:'termite',n:30,T:2}],
   story:'Die Termitenkönigin verlässt ihre Burg nie. Zwei Festungen schützen sie. Reiße beide ein, dann gehört die Tiefe dir.'},  // Kapitel 8 bis 11: je Gebiet eine eigene Regel (04m-gebiete.js). kings = mehrere Anführer nacheinander, art = Eigenheit des Anführers, sp/bild = sein Aussehen
  {n:'Goldenes Laub', aphids:1, ants:{lasius:4,flavus:4}, laub:{t:70,every:75,n:3,feind:.2}, goals:[{k:'laub',v:6},{k:'gather',v:900}], wabe:1, again:140, waves:[{t:230,k:'earwig',n:14,T:2},{t:370,k:'locust',n:25,T:2},{t:510,k:'earwig',n:19,T:2}]},
  {n:'Unter den Blättern', ants:{lasius:4,flavus:4}, laub:{t:50,every:60,n:3,feind:.6,wer:2,T:1}, goals:[{k:'laub',v:10},{k:'kills',v:60}], wabe:1, again:140, waves:[{t:250,k:'roach',n:17,T:2},{t:390,k:'earwig',n:17,T:2},{t:530,k:'roach',n:24,T:2}]},
  {n:'Zangen im Holz', nestX:0.44, aphids:1, ants:{lasius:4,flavus:4}, laub:{t:90,every:90,n:2,feind:.12,T:1}, nests:['stag','stag'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:260,k:'earwig',n:8,T:2},{t:430,k:'stag',n:1,T:2},{t:600,k:'earwig',n:14,T:2}]},
  {n:'Sturmnacht', aphids:1, ants:{lasius:4,flavus:4}, laub:{t:40,every:45,n:3,feind:.35,T:2}, goals:[{k:'waves',v:5}], wabe:1, waves:[{t:220,k:'locust',n:17,T:2},{t:345,k:'earwig',n:15,T:2},{t:470,k:'wasp',n:17,T:2},{t:595,k:'stag',n:3,T:2},{t:730,k:'earwig',n:29,T:2}]},
  {n:'Prüfung: Der Hirschkönig', aphids:1, ants:{lasius:4,flavus:4}, laub:{t:80,every:90,n:2,feind:.3,T:1}, goals:[{k:'boss',v:1}], gibt:'eciton', wabe:1, rang:9, boss:560, king:{n:'Der Hirschkönig',k:'stag',sp:'g2',art:'geweih',T:2,hp:2200,dmg:1.1,ek:'earwig',en:11,every:45}, waves:[{t:230,k:'earwig',n:12,T:2},{t:390,k:'stag',n:2,T:2}]},
  {n:'Das erste Hochwasser', ants:{lasius:4,flavus:4}, flut:{t:260,every:210,dur:35,v:8,plus:3}, goals:[{k:'flut',v:2},{k:'waves',v:3}], wabe:1, waves:[{t:200,k:'roach',n:20,T:2},{t:380,k:'earwig',n:22,T:2},{t:540,k:'roach',n:30,T:3}]},
  {n:'Die Insel', size:'small', aphids:1, ants:{lasius:4,flavus:4}, flut:{t:220,every:190,dur:35,v:9,plus:3}, goals:[{k:'flut',v:3},{k:'gather',v:1700}], wabe:1, again:150, waves:[{t:260,k:'earwig',n:14,T:2},{t:420,k:'wasp',n:16,T:2},{t:580,k:'earwig',n:20,T:2}]},
  {n:'Räuber im Ufersand', nestX:0.58, aphids:1, ants:{lasius:4,flavus:4}, flut:{t:300,every:240,dur:30,v:8,plus:3}, nests:['earwig','earwig','earwig'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:260,k:'earwig',n:10,T:2},{t:410,k:'roach',n:16,T:2},{t:560,k:'earwig',n:16,T:2}]},
  {n:'Zwei Fluten', aphids:1, ants:{lasius:4,flavus:4}, flut:{t:200,every:160,dur:35,v:10,plus:4}, goals:[{k:'waves',v:5},{k:'flut',v:3}], wabe:1, waves:[{t:230,k:'earwig',n:13,T:2},{t:350,k:'wasp',n:16,T:2},{t:480,k:'earwig',n:20,T:2},{t:610,k:'stag',n:4,T:2},{t:750,k:'earwig',n:30,T:3}]},
  {n:'Prüfung: Der Sandohrwurm', aphids:1, ants:{lasius:4,flavus:4}, flut:{t:280,every:230,dur:30,v:8,plus:3}, goals:[{k:'boss',v:1}], gibt:'explo', wabe:1, rang:10, boss:560, king:{n:'Der Sandohrwurm',k:'earwig',sp:'o3',art:'graebt',T:3,hp:3000,dmg:2.9,ek:'earwig',en:14,every:45}, waves:[{t:235,k:'earwig',n:19,T:2},{t:380,k:'roach',n:29,T:3}]},
  {n:'Der erste Frost', ants:{lasius:4,flavus:4}, frost:{t:180,every:150,dur:40,tief:6}, goals:[{k:'frost',v:3},{k:'pop',v:70}], wabe:1, again:150, waves:[{t:240,k:'roach',n:26,T:3},{t:390,k:'earwig',n:26,T:3},{t:540,k:'roach',n:38,T:3}]},
  {n:'Hungerwinter', aphids:2, ants:{lasius:4,flavus:4}, seasons:true, frost:{t:150,every:140,dur:35,tief:7}, goals:[{k:'survive',v:SEASON_LEN*4+5}], wabe:1, waves:[{t:170,k:'earwig',n:11,T:2},{t:260,k:'roach',n:20,T:2},{t:350,k:'earwig',n:18,T:3}]},
  {n:'Eis und Eisen', nestX:0.48, ants:{lasius:4,flavus:4}, frost:{t:220,every:180,dur:35,tief:7}, nests:['ironclad','ironclad'], goals:[{k:'conquer'}], wabe:1, again:150, waves:[{t:250,k:'earwig',n:10,T:2},{t:400,k:'ironclad',n:2,T:3},{t:550,k:'earwig',n:15,T:3}]},
  {n:'Prüfung: Die Rote Mordwanze', ants:{lasius:4,flavus:4}, frost:{t:200,every:170,dur:35,tief:7}, goals:[{k:'boss',v:1}], gibt:'parapo', wabe:1, rang:11, boss:560, king:{n:'Die Rote Mordwanze',k:'mantis',sp:'z3',art:'sticht',heilt:.012,T:3,hp:3200,dmg:1,ek:'roach',en:16,every:45}, waves:[{t:240,k:'earwig',n:14,T:2},{t:400,k:'roach',n:26,T:3}]},
  {n:'Unter den Wurzeln', ants:{lasius:4,flavus:4}, netze:{n:9,innen:4,every:35}, goals:[{k:'netze',v:12},{k:'waves',v:3}], wabe:1, again:150, waves:[{t:250,k:'termite',n:26,T:3},{t:400,k:'wasp',n:20,T:2},{t:560,k:'termite',n:40,T:3}]},
  {n:'Alle Stürme', ants:{lasius:4,flavus:4}, laub:{t:60,every:100,n:2,feind:.4,T:3}, flut:{t:300,every:300,dur:30,v:9,plus:3}, frost:{t:180,every:300,dur:30,tief:6}, goals:[{k:'waves',v:5},{k:'gather',v:1500}], wabe:1, waves:[{t:230,k:'locust',n:24,T:2},{t:360,k:'earwig',n:18,T:3},{t:490,k:'wasp',n:24,T:2},{t:620,k:'stag',n:4,T:3},{t:760,k:'termite',n:56,T:3}]},
  {n:'Die Rückkehr', ants:{lasius:4,flavus:4}, netze:{n:6,innen:3,every:45}, goals:[{k:'boss',v:3}], wabe:1, boss:400, pause:130, kings:[{n:'Der Hirschkönig',k:'stag',sp:'g2',art:'geweih',T:3,hp:1500,dmg:1,ek:'earwig',en:8,every:55},{n:'Der Sandohrwurm',k:'earwig',sp:'o3',art:'graebt',T:3,hp:1700,dmg:2.4,ek:'earwig',en:8,every:55},{n:'Die Rote Mordwanze',k:'mantis',sp:'z3',art:'sticht',heilt:.01,T:3,hp:1900,dmg:.9,ek:'roach',en:10,every:55}], waves:[{t:240,k:'termite',n:26,T:3}]},
  {n:'Die Nacht davor', ants:{lasius:4,flavus:4}, netze:{n:6,innen:5,every:30}, goals:[{k:'waves',v:8}], wabe:1, waves:[{t:220,k:'termite',n:26,T:3},{t:340,k:'wasp',n:18,T:2},{t:460,k:'earwig',n:20,T:3},{t:580,k:'stag',n:4,T:3},{t:700,k:'termite',n:46,T:3},{t:820,k:'wasp',n:28,T:3},{t:940,k:'ironclad',n:5,T:3},{t:1070,k:'termite',n:72,T:4}]},
  {n:'Finale: Die Netzherrin', ants:{lasius:4,flavus:4}, netze:{n:8,innen:5,every:35}, goals:[{k:'boss',v:1}], gibt:'dino', wabe:1, rang:12, boss:600, king:{n:'Die Netzherrin',k:'mantis',bild:'netzherrin',art:'spinnt',T:4,hp:4700,dmg:1.15,ek:'wasp',en:14,every:45}, waves:[{t:240,k:'termite',n:30,T:3},{t:400,k:'wasp',n:22,T:3}]},
];
const KAP = [{n:'Mischwald', biome:'forest', von:0, bis:5}, {n:'Blumenwiese', biome:'meadow', von:6, bis:12}, {n:'Wüste', biome:'desert', von:13, bis:16},
  {n:'Dschungel', biome:'jungle', von:17, bis:20}, {n:'Sumpf', biome:'swamp', von:21, bis:24}, {n:'Vulkanland', biome:'volcano', von:25, bis:27}, {n:'Pilzhöhle', biome:'cave', von:28, bis:30},
  {n:'Herbstwald', biome:'herbst', von:31, bis:35}, {n:'Flussufer', biome:'fluss', von:36, bis:40}, {n:'Frostland', biome:'frost', von:41, bis:44}, {n:'Weltenbaum', biome:'baum', von:45, bis:49}];
const kapOf = i => KAP.findIndex(k => i <= k.bis), HAUPT = ['pogono','cata','oeco','solen','odonto','dorylus','eciton','explo','parapo','dino'];   // Hauptkarten kommen nur aus Prüfungen
// Überfälle nach dem Zufall: Manche Runde ist ruhig, manche bringt viele zusätzliche kleine Trupps, und die Abstände schwanken stark. Der Würfel steht in rev.wz und wird gespeichert.
// Die Zahl der Tiere kommt weiter aus dem Level. In den ersten fünf Leveln gibt es keine zusätzlichen Trupps
const wuerfel = (s,k) => { const x = Math.sin(s*127.1+k*311.7)*43758.5453; return x-Math.floor(x); };
let WLF = {l:[]};
function waveAt(L,k,s){
  if (!s) return welleFest(L,k); if (WLF.L !== L || WLF.s !== s) WLF = {L, s, l:[], f:0, t:0};
  const F = WLF, los = STORY.indexOf(L) >= 5 ? wuerfel(s,99) : 0, dicht = 1.04-.2*los;   // los: wie unruhig diese Runde ist
  while (F.l.length <= k){ const i = F.f, w = welleFest(L,i); if (!w) return null; F.f++; const v = i ? welleFest(L,i-1).t : 0, g = (w.t-v)*dicht, [u,o] = fnStreu(STORY.indexOf(L)), t = i ? F.t+g*(u+(o-u)*wuerfel(s,i)) : w.t*(.92+.16*wuerfel(s,i));
    if (i && t-F.t > 70 && wuerfel(s,i+50) < los*.85) F.l.push({...w, n:Math.max(1,Math.round(w.n*.5)), t:F.t+(t-F.t)*(.35+.3*wuerfel(s,i+70))});
    F.l.push({...w,t}); F.t = t; }
  return F.l[k];
}
const welleFest = (L,k) => { const W = L.waves || []; const N = n => Math.max(1, Math.round(n*REV.wn)); if (k < W.length) return {...W[k], n:N(W[k].n), t:W[k].t*REV.wt}; if (!L.again || !W.length) return null; const m = k-W.length, w = W[m%W.length]; return {...w, t:(W[W.length-1].t+(m+1)*L.again)*REV.wt, n:N(w.n+2*(m+1))}; };
const bossT = (L,R) => R && R.bT ? R.bT : L.boss*REV.wt, bossN = (L,R) => L.king || L.kings ? kingOf(L,R).n : 'Wolfsspinne';
const PLATZ = [6,13,17,25,35,45], rvn = () => 4+PLATZ.filter(n => cards.vl >= n).length, platzAb = () => PLATZ[rvn()-4];   // Plätze im Deck: 4 am Anfang, je einer mehr ab diesen Volksleveln, höchstens 10
// pace = Lauftempo in der Geschichte, wt = Streckung aller Angriffszeiten, wn = Zahl der Angreifer
const REV = {pace:.68, wt:1.35, wn:.72, crawl:.34, qbite:3, home:1.6, cold:.6, ambush:1.4, upkeep:.006, tile:15, queenHp:170, eggT:1.76, load:4, bossHp:1840, lionHp:2000, bossDmg:11.4};
const rcol = ['#ffd84a','#66d0ff','#ff8f6b','#b6f07a','#e59bff','#2fd6b0','#ffffff','#ff5a86','#4f86ff','#9a74ff'];
const spCol = a => isW(a.sp) ? SPECIES[a.sp].col : rcol[a.c.rev.deck.indexOf(a.sp)] || a.c.color;   // Hinterleib in der Farbe des Reviers
// Bereiche außerhalb der Level und ab welchem Level sie aufgehen. Bis dahin sind sie Erde (06e-erde.js). BALD: noch nicht gebaut, bleibt auch danach zu
const AUFAB = {ka:2, sc:2, au:2, du:7, zucht:28, mut:32, kreuz:36, erbe:40}, BALD = [], AUFV = {zucht:1, mut:1, erbe:1}, AUFN = {zucht:'Zucht', mut:'Mutation', erbe:'Erstes Erbstück der Königin'},   // AUFV: öffnet das Volkslevel, alles andere öffnet die Geschichte
  aufAb = (k,won) => (AUFV[k] ? cards.vl : won+1) >= AUFAB[k] && !BALD.includes(k), PRUEF_FRUEH = [];
const GRUND = ['lasius','flavus'], decktSatt = d => { for (const k of GRUND) if (!d.some(q => !isZ(q) && NATUR[q].auf.includes(NATUR[k].auf[0]))) d.unshift(k); return d; };   // jedes Deck hat eine Arbeiterin und eine Sammlerin
const KCR = ['kopfab','schleif','keule','flucht','saug','kreisel','blick','schatten','tiefe','haut','knochen','thron'];   // alle zwölf in 3D (K3.SZ), je drei nach Seltenheit: gewöhnlich, selten, episch, legendär
const KC_BESITZ = KCR;
const CARDS0 = () => ({auf:[], c:{lasius:1,flavus:1}, won:0, vl:1, exp:0, st:{}, rang:1, pe:0, pl:0, deck:['lasius','flavus'], queen:'fertile', kq:['fertile'], duel:{}, lar:[], fam:[], zu:[], zl:null, erb:[0,0,0,0], zf:{}, ze:{}, mb:[], wm:[], mz:0, qe:{}, kc:['kopfab'], ka:'kopfab'});
const KQ_ALT = {fertile:0, armor:3, gather:5, warrior:6, scent:8, shadow:10, frost:12};   // Freischaltung bis Fassung 15
function cleanCards(s){   // Unbekannte Arten (aus einer neueren Fassung) werden geparkt statt gelöscht
  if (!s || typeof s !== 'object' || Array.isArray(s) || ('c' in s && (!s.c || typeof s.c !== 'object'))) return null;
  const o = Object.assign(CARDS0(), s), z = (v,a,b,d) => Number.isFinite(v) ? Math.max(a,Math.min(b,Math.floor(v))) : d, all = {...(o.x && typeof o.x === 'object' ? o.x : {}), ...o.c}; o.c = {}; o.x = {}; zuSauber(o);
  for (const k in all){ const n = z(all[k],0,99999,0); if (n > 0) (NATUR[k] ? o.c : o.x)[k] = n; } for (const k of GRUND) o.c[k] = o.c[k] || 1;
  o.won = z(o.won,0,STORY.length,0); if (o.won > 0) for (const k of STORY[0].gibt) o.c[k] = o.c[k] || 1;   // Level 1 gibt seit Fassung 33 beide Karten auf einmal
  o.rang = z(o.rang,1,12,1); o.vl = z(s.vl,1,50,Math.min(50,o.won+1)); o.exp = z(o.exp,0,1200,0); { const S = o.st && typeof o.st === 'object' ? o.st : {}; o.st = {}; for (const i in S) if (+i >= 0 && +i < 50) o.st[i] = z(S[i],0,7,0); }   // alte Stände: Volkslevel = geschaffte Level + 1
  o.pe = z(o.pe,0,1e6,0); o.pl = z(o.pl,0,1e6,0); o.kq = Array.isArray(s.kq) ? [...new Set(['fertile',...s.kq])].filter(k => RQ[k]) : Object.keys(KQ_ALT).filter(k => KQ_ALT[k] <= o.won); if (!RQ[o.queen] || !(RQ[o.queen].ab <= o.vl || o.kq.includes(o.queen))) o.queen = 'fertile';
  { const E = o.qe && typeof o.qe === 'object' && !Array.isArray(o.qe) ? o.qe : {}; o.qe = {}; for (const k in E) if (Object.hasOwn(RQ,k)){ const v = qeSauber(E[k]); if (v) o.qe[k] = v; } }
  o.auf = Object.keys(AUFAB).filter(k => (AUFV[k] ? o.vl : o.won+1) >= AUFAB[k] && !BALD.includes(k) && (!Array.isArray(s.auf) || s.auf.includes(k)));   // auf: schon aufgebrochen. Alte Stände haben alles offen, was sie schon kannten
  o.kc = [...new Set(['kopfab',...(Array.isArray(o.kc) ? o.kc : [])])].filter(k => KC_BESITZ.includes(k)); if (!o.kc.includes(o.ka)) o.ka = 'kopfab';   // Killcams: „Kopf ab“ gehört jedem von Anfang an
  o.fam = [...new Set(Array.isArray(o.fam) ? o.fam : [])].filter(f => ZFAM[f]);
  o.deck = [...new Set(Array.isArray(o.deck) ? o.deck : [])].filter(k => o.c[k]); decktSatt(o.deck);
  const D = o.duel && typeof o.duel === 'object' ? o.duel : {}; o.lar = (Array.isArray(o.lar) ? o.lar : []).filter(l => l && NATUR[l.sp]).slice(0,3).map(l => ({sp:l.sp, r:NATUR[l.sp].r, f:z(l.f,0,999,0), lv:z(l.lv,0,9,0)})); o.duel = {}; for (const n of [5,10]) if (Array.isArray(D[n])) o.duel[n] = [...new Set(D[n])].filter(k => o.c[k]).slice(0,n); return o;   // eigenes Deck fürs Duell, je Größe eins
}
const cards = Object.assign(CARDS0(), store.safe('ameisenreich.karten.v1', cleanCards));
const cardT = store.teil('ameisenreich.karten.v1', cards, cleanCards), saveCards = cardT.save;
// So viele gleiche Karten braucht eine Art insgesamt für Stufe 1, 2, 3 … je Seltenheit. Höchstens Stufe 5, die hohen Stufen brauchen Rang.
const LVN = [[1,4,12,34,90],[1,4,10,22,45],[1,3,5,9,16],[1,2,4,6,10]];
const LVR = [1,2,3,5,7];   // ab diesem Rang ist Stufe 1 bis 5 erreichbar
if (!cards.v2){ for (const k in cards.c) if (NATUR[k]) cards.c[k] = Math.max(cards.c[k], LVN[NATUR[k].r][Math.min(4,cards.rang,Math.floor((cards.c[k]-1)/2))]); cards.v2 = 1; saveCards(); }   // alte Sammlungen behalten ihre Stufe
const cardLv = sp => { const z = G && !G.over && G.opts && G.opts.zl; if (z && z[sp]) return z[sp]; if (isG(sp)){ const g = SPECIES[sp].zu; return g.b ? Math.max(1,Math.floor((cardLv(g.a)+cardLv(g.b))/2)) : cardLv(g.a); } const T = LVN[NATUR[sp].r], n = cards.c[sp] || 1; let l = 1; while (l < T.length && cards.rang >= LVR[l] && n >= T[l]) l++; return l; };
const lvInfo = sp => { const T = LVN[NATUR[sp].r], n = cards.c[sp] || 0, lv = cardLv(sp), max = lv >= T.length || cards.rang < LVR[lv]; return {n, lv, max, noch:max ? 0 : T[lv]-n, p:max ? 1 : Math.max(0,(n-T[lv-1])/(T[lv]-T[lv-1]))}; };
const lvF = sp => 1+.24*(cardLv(sp)-1);
const stOf = (c,sp) => (c.rev && c.rev.lv && c.rev.lv[sp]) || 1, stF = sp => 1+.24*(stOf(G.colonies[0],sp)-1);   // Stufe in dieser Runde: beginnt bei 1, Chitin wertet auf, die Karte begrenzt
// Chancen je Karte [selten, episch, legendär]. In der Schatzkammer wachsen sie mit dem Volkslevel, ab Level 50 sind episch und legendär doppelt so häufig
const kartQ = (vl = 1) => { const t = (vl-1)/49; return [.17+.08*t, .009+.009*t, .0015+.0015*t]; };
function rollR(vl = 1){   // Seltenheit würfeln, mit Garantie nach langer Pechsträhne
  const x = Math.random(), [s,e,l] = kartQ(vl); let r = x < l ? 3 : x < l+e ? 2 : x < l+e+s ? 1 : 0;
  cards.pe++; cards.pl++; if (cards.pl >= 750) r = 3; else if (cards.pe >= 225 && r < 2) r = 2;
  if (r === 3) cards.pl = 0; if (r === 2) cards.pe = 0; return r;
}
function rollSp(r, not=[], alles=false){   // alles: auch zähmbare Insekten, für unbekannte Larven. 'nur': nur Insekten
  const pool = Object.keys(NATUR).filter(k => !isG(k) && NATUR[k].r === r && (alles === 'nur' ? isZ(k) : alles || !isZ(k)) && !not.includes(k) && (!HAUPT.includes(k) || cards.c[k]));   // Hauptkarte nur aus der Prüfung
  const own = pool.filter(k => cards.c[k]), neu = pool.filter(k => !cards.c[k]);
  const p = own.length && neu.length ? (Math.random() < .6 ? own : neu) : pool;   // bekannte Karten kommen öfter
  return p[(Math.random()*p.length)|0];
}
const rollCard = () => { let r = rollR(cards.vl), k; while (!(k = rollSp(r)) && r > 0) r--; return k; };
// Insektenbuch: volle Familie = einmal wenig Nektar und goldener Rahmen, keine stärkeren Werte
const FAM_N = 15, famVoll = f => ZFAM[f].a.every((_,i) => cards.c[f+i]), famGold = k => isZ(k) && cards.fam.includes(SPECIES[k].zahm);
function famCheck(){ cardT.pull(); for (const f in ZFAM) if (!cards.fam.includes(f) && famVoll(f)){ cards.fam.push(f); saveCards(); nektar(FAM_N,'Familie vollständig: '+ZFAM[f].n); toast(ZFAM[f].n+' vollständig! +'+FAM_N+' Nektar und goldener Rahmen','good'); sfx('thud',.5); } const sj = sjCheck(); if (sj) toast(`+${sj} Sonnenjuwelen!`,'good'); }
const giveCard = k => { const neu = !cards.c[k]; cards.c[k] = (cards.c[k] || 0)+1; if (neu) expPlus(EXPT.neu,0,true); return {k, neu}; };

// ---------- Aufbau ----------
function revStart(c, L, deck){
  c.rev = {deck, task:{}, auto:{}, q:[], brood:[], inv:[], eggT:0, wave:0, wz:1+Math.floor(Math.random()*9999), waveOk:0, boss:false, mv:1, maxDeep:0, lv:{}, ups:{}, drop:[]};
  for (const sp of deck) c.rev.task[sp] = NATUR[sp].auf[0];
  c.nest.rv = new Uint8Array(NW*NH); c.nest.fit = new Uint8Array(NW*NH); c.nest.pr = {}; const duel0 = G.opts.mode === 'duel'; c.food = duel0 ? 60 : 60+15*kapOf(G.opts.level); c.maxHp = c.hp = Math.round((duel0 ? REV.queenHp*2*(1+.06*(cards.rang-1)) : REV.queenHp)); c.mat = {soil:0, chit:duel0 ? 12 : L.allein ? 0 : Math.round(Math.max(0,G.opts.level-6)*1.2)};   // Startpaket zum Aufwerten, wächst mit dem Level
  c.rev.qf = c.food; c.qe = c.isPlayer && !G.demo && !G.opts.zl ? qeVon(c.qKey) : '';
  const kp = duel0 || L.allein ? 0 : kapOf(G.opts.level); GRUND.forEach((sp,j) => { const t = NATUR[sp].auf[0], w = deck.includes(sp) ? sp : deck.find(k => NATUR[k].auf.includes(t)) || sp; for (let i=0;i<(L.ants[sp] || 0)+((kp+1-j)>>1);i++) revAnt(c,w,ENT0()); });   // Anfangsvolk: Arbeiterinnen und Sammlerinnen
  if (L.allein && !duel0) alleinStart(c);
  const g = G, k0 = kapOf(g.opts.level), near = (a,b,w=0) => findFree(rnd, 300, (x,y) => { const d = Math.hypot(x-c.x,y-c.y); if (w && g.foods.some(f => Math.hypot(f.x-c.x,f.y-c.y) < 450 && Math.min(Math.hypot(f.x-x,f.y-y), Math.hypot((f.x+c.x)/2-x,(f.y+c.y)/2-y)) < w)) return false; return d > a && d < b && g.spiders.every(s => Math.hypot(s.x-x,s.y-y) > 130); });
  for (let i=0;i<(L.aphids || 0);i++){ const p = near(240,400); if (p){ makeFood(p.x,p.y,'aphid',90); reveal(p.x,p.y,3); } }
  for (let i=0;i<(L.pits || faPits(L));i++){ const p = near(250,440,70); if (p){ g.spiders.push({kind:'pit', x:p.x, y:p.y, a:0, hp:TUNE.pitHp, maxHp:TUNE.pitHp, cd:0, ph:0, lastBy:null}); reveal(p.x,p.y,2); } }
  if (L.lion){ const p = near(340,470,170) || near(340,520,120) || edgeSpot(c); g.foods = g.foods.filter(f => Math.hypot(f.x-p.x,f.y-p.y) > 90); g.spiders.push({kind:'pit', big:1.6, x:p.x, y:p.y, a:0, hp:REV.lionHp, maxHp:REV.lionHp, cd:6, ph:0, lastBy:null}); reveal(p.x,p.y,4); }
}
const ENT0 = () => nIdx(NW>>1, 0);
// ---------- Der Anfang: Königin allein, eingegraben, ein einziges Ei ----------
// R.solo: 1 = wartet auf das erste Tippen, 2 = Ei bis Arbeiterin, 3 = sie gräbt nach oben. Danach R.frei = Zeitpunkt, an dem Licht hereinfällt
const entMap = c => c.rev && c.rev.solo ? qMap(c) : flow(c,'ent',[ENT0()]);   // solange kein Ausgang da ist, beginnt jeder Weg bei der Königin
const schacht = c => { const l = []; for (let y=0;y<c.chambers[0].gy;y++) l.push(nIdx(NW>>1,y)); return l; };
const artFuer = (c,t) => c.rev.deck.find(sp => !isZ(sp) && NATUR[sp].auf[0] === t) || c.rev.deck.find(sp => !isZ(sp) && NATUR[sp].auf.includes(t));
function alleinStart(c){ const N = c.nest; for (const i of schacht(c)){ N.t[i] = 5; N.it[i] = 0; } N.ver++; c.rev.solo = 1; c.food = c.rev.qf = broodCost(artFuer(c,'sammeln'),c)+broodCost(artFuer(c,'graben'),c)*.5+8; c.hp = c.maxHp*.4; }   // der Rest Futter reicht für die erste Arbeiterin und genau eine Sammlerin
function alleinSchritt(c){
  const R = c.rev, N = c.nest; if (c.hp < c.maxHp) c.hp = Math.min(c.maxHp*(R.solo === 1 ? .4 : 1),c.hp);
  if (R.solo === 1 && R.sawQ){ R.solo = 2; const sp = artFuer(c,'graben'); if (!R.brood.length && !c.ants.length) R.brood.push({sp, t:0, home:true, i:queenTiles(c)[2], car:null}); R.laid = G.t; toast('Ihr erstes Ei. Daraus wird eine Arbeiterin.','good'); }
  if (R.solo === 2 && c.ants.length){ R.solo = 3; toast('Deine erste Ameise ist geschlüpft!','good'); sfx('good',.4); }
  if (N.t[ENT0()] === 0 && flow(c,'frei',[ENT0()],'f')[queenTiles(c)[0]] >= 0){ R.solo = 0; R.frei = G.t; R.mv++; c.fl = {}; toast('Licht! Der Weg nach draußen ist frei.','good'); sfx('good',.5); }
}
let antNo = 0;
function revAnt(c,sp,tile){
  const N = NATUR[sp], hp = N.hp*stF(sp), a = {c, sp, no:antNo++, type:'worker', x:c.x, y:c.y, a:rnd()*6.28, hp, maxHp:hp, carry:0, ck:null, state:0, str:1, age:0, life:650*(.8+rnd()*.4), cd:0, dead:false, ph:rnd()*6, inn:{i:tile, j:tile, t:1}, load:null};
  revTask(a); c.ants.push(a); return a;
}
function revTask(a){ if (a.gast){ a.task = 'kampf'; a.type = 'soldier'; return; } const auf = NATUR[a.sp].auf, t = a.c.rev.task[a.sp]; a.task = auf.length < 2 ? auf[0] : t === 'beide' ? duWahl(a,auf) : auf.includes(t) ? t : auf[0]; a.type = TASKS[a.task].type; }
function setTask(c,sp,t){ c.rev.task[sp] = t; for (const a of c.ants) if (a.sp === sp) revTask(a); }
// ---------- Reviere ----------
const rvId = (c,sp) => c.rev.deck.indexOf(sp)+1;
const zoneId = (c,z) => z === 'lager' ? LAGER : z === 'brut' ? BRUT : rvId(c,z);
function zTiles(c,id){   // fertig gebaute, erreichbare Blöcke einer Zone
  const N = c.nest, key = 'rv'+id, k = N.ver+'|'+c.rev.mv; c.rvc = c.rvc || {};
  if (c.rvc[key] && c.rvc[key].k === k) return c.rvc[key].l;
  const m = flow(c,'ent',[ENT0()]), l = []; for (let i=0;i<N.t.length;i++) if (N.rv[i] === id && N.fit[i] && N.t[i] === 0 && m[i] >= 0) l.push(i);
  c.rvc[key] = {k, l}; return l; }
const rvTiles = (c,sp) => zTiles(c,rvId(c,sp)), rvReady = (c,sp) => !isR(sp) || rvTiles(c,sp).length >= NATUR[sp].min;
const platzW = sp => NATUR[sp].fx.platz || 1, wCap = c => BAU.volk0+BAU.volk*zTiles(c,BRUT).length+Math.floor(qE(c,'b','g'));   // Arbeiterinnen teilen sich den Platz im Volk, mehr Brutstätte = größeres Volk
const wVoll = c => { let n = 0; for (const a of c.ants) if (!a.dead && !a.gast && !isR(a.sp) && !isW(a.sp)) n += platzW(a.sp); for (const b of c.rev.brood) if (!isR(b.sp) && !isW(b.sp)) n += platzW(b.sp); return n; };
const rvCap = (c,sp) => isW(sp) ? wMax(sp) : isR(sp) ? rvReady(c,sp) ? Math.floor(rvTiles(c,sp).length*NATUR[sp].je) : 0 : rvPop(c,sp)+rvBrood(c,sp)+Math.max(0,Math.floor((wCap(c)-wVoll(c))/platzW(sp)+1e-6));
const brutCap = c => BAU.brut0+BAU.brut*zTiles(c,BRUT).length;
const rvPop = (c,sp) => { let n = 0; for (const a of c.ants) if (a.sp === sp && !a.dead && !a.gast) n++; return n; };
const rvBrood = (c,sp) => c.rev.brood.filter(b => b.sp === sp).length;
const revCap = c => wCap(c)+c.rev.deck.reduce((s,sp) => s+(isR(sp) || isW(sp) ? rvCap(c,sp) : 0), 0);
const revStore = c => Math.round(revStoreRaw(c));
const revStoreRaw = c => (120 + BAU.lager*zTiles(c,LAGER).length + c.ants.reduce((s,a) => s+(NATUR[a.sp].fx.store || 0)*stF(a.sp), 0))*(1+qKr(c,'fungus')+qE(c,'r','k'));
const depthF = c => kk(c).klima ? 1 : 1+REV.cold*Math.max(0, Math.min(1, (9-qDeep(c))/6));   // Spielregel: oben schwankt die Wärme, die Brut braucht mehr Futter; ab Tiefe 9 normal
const broodCost = (sp,c) => Math.round(NATUR[sp].cost*(G.opts.level >= 3 ? .9 : 1)*(G.opts.level < 1 ? 1 : depthF(c || G.colonies[0])));
function flow(c,key,seeds,stamp){   // Wegekarte zu Zielfeldern, zwischengespeichert bis sich das Nest ändert
  const N = c.nest, k = N.ver+'|'+(stamp ?? ''); c.fl = c.fl || {};
  if (c.fl[key] && c.fl[key].k === k) return c.fl[key].d;
  const d = new Int16Array(N.t.length).fill(-1), q = [];
  for (const s of seeds) if (N.t[s] === 0 && d[s] < 0){ d[s] = 0; q.push(s); }
  for (let h=0;h<q.length;h++) for (const j of nb4(q[h])) if (N.t[j] === 0 && d[j] < 0){ d[j] = d[q[h]]+1; q.push(j); }
  c.fl[key] = {k, d}; return d;
}
const nb4 = i => { const x = i%NW, o = []; if (x > 0) o.push(i-1); if (x < NW-1) o.push(i+1); if (i >= NW) o.push(i-NW); if (i < NW*(NH-1)) o.push(i+NW); return o; };
const queenTiles = c => { const q = c.chambers[0]; return [nIdx(q.gx,q.gy), nIdx(q.gx+1,q.gy), nIdx(q.gx,q.gy+1), nIdx(q.gx+1,q.gy+1)]; };
const qMap = c => flow(c,'queen',queenTiles(c),c.chambers[0].gx+'.'+c.chambers[0].gy);
const pathLen = c => qMap(c)[ENT0()];
const qDeep = c => c.chambers[0].gy;
function openWithout(c,i){   // bleibt der Weg zur Königin offen, wenn Feld i zugeschüttet wird?
  const N = c.nest, was = N.t[i]; N.t[i] = 1; const seenT = new Set([ENT0()]), q = [ENT0()], goal = new Set(queenTiles(c)); let ok = false, free = 0;
  while (q.length){ const k = q.pop(); if (goal.has(k)) ok = true; for (const j of nb4(k)) if (N.t[j] === 0 && !seenT.has(j)){ seenT.add(j); q.push(j); } }
  for (let k=0;k<N.t.length;k++) if (N.t[k] === 0) free++;
  N.t[i] = was; return ok && seenT.size === free;   // auch kein abgeschnittener Hohlraum
}
const fuellbar = (c,i) => !(c.nest.t[i] !== 0 || i === ENT0() || splBau(i) || queenTiles(c).includes(i) || roomAt(c,i%NW,(i/NW)|0) >= 0);
function revMark(c,i,m){   // m: 1 graben, 2 zuschütten, 0 löschen
  const N = c.nest;
  if (m === 1 && !diggable(N.t[i])) return false;
  if (m === 2 && !fuellbar(c,i)) return false;
  if (N.mk[i] === m) return false;
  const z = m === 2 && N.fit[i] ? N.rv[i] : 0; N.mk[i] = m; if (!m)delete N.pr[i]; if (m === 2 && N.rv[i]) N.rv[i] = N.fit[i] = 0; c.rev.mv++; if (z && z <= 10) schrumpft(c,c.rev.deck[z-1]); return true;
}
const frei = (c,i) => c.nest.t[i] === 0 && i !== ENT0() && !splBau(i) && !queenTiles(c).includes(i) && flow(c,'ent',[ENT0()])[i] >= 0;   // Bauplatz: frei gegraben und erreichbar
// Zwischen zwei Kämpferrevieren bleibt ein Block Erde, nur Reviere gekreuzter Arten dürfen ineinanderfließen
function zuNah(c,i,z){
  if (!isR(z) || isK(z)) return false; const N = c.nest, id = zoneId(c,z), x = i%NW, y = (i/NW)|0;
  for (let b=-1;b<2;b++) for (let a=-1;a<2;a++){ if (x+a < 0 || x+a >= NW || y+b < 0 || y+b >= NH) continue; const o = N.rv[(y+b)*NW+x+a]; if (o && o !== id && o <= 10 && !isK(c.rev.deck[o-1])) return true; }
  return false;
}
function revBau(c,i,z,on){   // Block für ein Revier, Lager oder eine Brutstätte vorsehen; gebaut wird er erst, wenn eine Arbeiterin Futter hinträgt
  const N = c.nest, id = zoneId(c,z);
  if (on ? N.rv[i] || !frei(c,i) || zuNah(c,i,z) : N.rv[i] !== id) return false;
  N.rv[i] = on ? id : 0; N.fit[i] = 0; delete N.pr[i]; if (on) N.mk[i] = 0; c.rev.mv++; return true;
}
function moveQueen(c,x,y){   // Umzug der Königin auf freie 2 × 2 Felder
  if (c.rev.inv.length || belAn() && belSturmt() && belIchV()) return 'Während eines Angriffs bleibt die Königin, wo sie ist.'; if (c.rev.zug) return 'Die Königin ist schon unterwegs.';
  const p = placeAt(c,'queen',x,y), m = flow(c,'ent',[ENT0()]);
  if (!spotOk(c,'queen',p.gx,p.gy,0) || splBau(nIdx(p.gx,p.gy)) || splBau(nIdx(p.gx+1,p.gy+1)) || splBau(nIdx(p.gx+1,p.gy)) || splBau(nIdx(p.gx,p.gy+1)) || m[nIdx(p.gx,p.gy)] < 0) return 'Die Königin braucht 2 × 2 freie, erreichbare Felder.';
  const alt = {gx:c.chambers[0].gx, gy:c.chambers[0].gy}; c.chambers[0].gx = p.gx; c.chambers[0].gy = p.gy; for (const i of queenTiles(c)){ c.nest.rv[i] = c.nest.fit[i] = 0; c.nest.mk[i] = 0; }
  for (const b of c.rev.brood) if (!b.car && b.home) b.i = queenTiles(c)[2]; c.rev.mv++; c.rev.moved = true; if (!G.demo) zugStart(c,alt); return null;   // 06g-umzug.js
}
// ---------- Bewegung im Nest ----------
function go(u,d,k){   // einen Schritt entlang der Wegekarte; true = am Ziel
  const p = u.inn;
  if (p.t < 1){ p.t += k; if (p.t < 1) return false; p.i = p.j; p.t = 1; }
  if (d[p.i] === 0) return true;
  if (d[p.i] < 0) return null;   // kein Weg
  let b = -1, n = 0; for (const j of nb4(p.i)) if (d[j] >= 0 && d[j] < d[p.i] && rnd()*(++n) < 1) b = j;
  if (b < 0) return null;
  p.j = b; p.t = Math.min(.99, p.t-1+k); return false;
}
function amble(u,tiles,k,c){   // im Revier umherlaufen
  const p = u.inn; if (p.t < 1){ p.t += k; if (p.t >= 1){ p.i = p.j; p.t = 1; } return; }
  const voll = i => { let n = 0; for (const a of c.ants) if (a.inn && a.inn.j === i) n++; return n; }; if (rnd() > .08) return; const hier = voll(p.i); if (hier < 3 && rnd() > .5) return; const o = nb4(p.i).filter(j => c.nest.t[j] === 0 && (!tiles.length || tiles.includes(j)) && voll(j) < Math.max(2,hier-1)); if (o.length){ p.j = o[(rnd()*o.length)|0]; p.t = 0; }
}
const enter = a => { if (a.c.rev && a.c.rev.kugel) return; a.inn = {i:ENT0(), j:ENT0(), t:1}; a.x = a.c.x; a.y = a.c.y; a.state = 0; };
function trailDir(c){   // Richtung der stärksten Futterspur am Ausgang, sonst zufällig
  let b = -1, bv = .05; const o = rnd()*6.283; for (let k=0;k<16;k++){ const w = o+k*.3927; let v = 0; for (const r of [26,40,54]){ v += c.foodP[gi(c.x+Math.cos(w)*r,c.y+Math.sin(w)*r)] || 0; } v *= .6+rnd()*.6; if (v > bv){ bv = v; b = w; } } return b < 0 ? o : b; }
const leave = a => { if (faTorZu(a)) return; a.inn = null; a.a = a.task === 'sammeln' ? trailDir(a.c) : rnd()*6.283; a.x = a.c.x+Math.cos(a.a)*8; a.y = a.c.y+Math.sin(a.a)*8; a.state = 0; a.str = 1; };
// Mittagshitze (Wüste, Vulkan): nur Arten mit fx.heat sammeln weiter
const hitzeOn = () => { const H = G.cfg.story && G.cfg.story.heat; return !!H && G.t%H.every > H.every-H.dur; }, heatOn = () => hitzeOn() || frostOn(), wetterFest = F => !!F.fx.heat && !frostOn();   // frostOn: 04m-gebiete.js
const revSpd = a => flutTempo(a)*NATUR[a.sp].spd*qTempo(a)*(G.rain.on && ur(a.sp) !== 'solen' && !a.inn ? .75 : 1)*(a.inn ? 1 : (G.S.winter ? .6 : 1)*(heatOn() && !wetterFest(NATUR[a.sp]) ? .6 : 1))*REV.pace*TUNE.antSpeed*kTempo(a)*gTempo(a)*wundTempo(a);
const revDmg = a => { const f = NATUR[a.sp].fx; let m = (a.gast ? VO.lino.dmg : NATUR[a.sp].dmg)*stF(a.sp)*(1+(a.inn && qNah(a.c,a.inn.i) ? qKr(a.c,'warrior') : 0))*(f.rain && G.rain.on ? f.rain : 1)*qeBiss(a)*(splKraft(0) ? RAUB.dmg : 1);
  if (f.swarm){ let n = -1; for (const o of a.c.ants) if (o.sp === a.sp && !!o.inn === !!a.inn && (a.inn ? Math.abs(o.inn.i%NW-a.inn.i%NW)+Math.abs(((o.inn.i/NW)|0)-((a.inn.i/NW)|0)) < 3 : Math.hypot(o.x-a.x,o.y-a.y) < 50)) n++; m *= 1+Math.min(.6, n*f.swarm); }
  if (f.mutter && a.inn && nahBrut(a.c,a.inn.i)) m *= f.mutter; if (f.lauer && G.t-(a.lt ?? -9) > 4) m *= f.lauer; if (f.hinten && a.inn) m *= f.hinten; if (a.wut > G.t) m = Math.max(m,3);
  return m; };
const kampfLos = c => !faStumm(c) && !!(c.rally || c.rev.waveOn || wFeinde(c).length);   // ohne Fahne und ohne Gefahr bleiben Kriegerinnen in ihrem Revier
function schlendern(a,dt){   // Eine Duftspur gibt nur die Richtung vor: Schlangenlinien, Bummeln und Eilen, beim Suchen kleine Abstecher. Der Bogen kostet kaum Weg, das höhere Tempo gleicht ihn aus, damit die Ernte gleich bleibt
  const n = a.no*2.399, t = G.t, k = a.carry ? .7 : 1; a.a += dt*k*(.75*Math.sin(t*2.6+n)+.45*Math.sin(t*4.7+n*1.7)); a.tm = 1.06+.13*Math.sin(t*.9+n)+.08*Math.sin(t*2.3+n*2);
  if (a.ab > 0){ a.ab -= dt; a.a += dt*a.abd; } else if (!a.carry && !a.fo && rnd() < dt*.04){ a.ab = .3+rnd()*.3; a.abd = (rnd() < .5 ? -1 : 1)*(.8+rnd()*.8); }
}
function revAntStep(a,dt){
  const c = a.c, R = c.rev, spd = revSpd(a);
  a.age += dt; if (a.cd > 0) a.cd -= dt; if (a.age > a.life*(1+qKr(c,'water'))){ a.dead = true; dropBrood(c,a); return; }
  a.ph += spd*dt*.6; if ((a.pack || a.wurf || a.traegt) && faFest(a,dt)) return;
  if (a.inn){ if (!R.inv.length && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp+.3*dt); if (a.hp < a.maxHp){ const h = qKr(c,'frost'); if (h) a.hp = Math.min(a.maxHp, a.hp+a.maxHp*h*dt); } }
  else if (heatOn() && !wetterFest(NATUR[a.sp]) && !isW(a.sp)){ a.hp -= .25*dt; if (a.hp <= 0){ a.dead = true; c.st.lost++; return; } }
  if ((a.spl || a.splZ) && splSchritt(a,spd,spd*REV.home/REV.tile*dt,dt)) return;
  if (a.inn) return revInside(a, spd*REV.home/REV.tile*dt, dt);
  if (a.trg || isW(a.sp)) return wStep(a,spd,dt);
  if (a.bote) return zBote(a,spd,dt);
  if (vDraussen(a,spd,dt) || kDraussen(a,spd,dt)) return;
  if (faRuft(c) && SAM(a) || flutZeit()){ steerTo(a,c.x,c.y,.5); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) return enter(a); return move(a,spd*1.3*dt); }
  const foe = (a.task === 'sammeln' || a.task === 'spaehen') && R.waveOn ? nearBug(a,55) : null;   // Alarm: Sammlerinnen kämpfen nicht, sie weichen aus
  if (a.tu && a.tu.dreh && !tuHalt(a)){ a.a += Math.PI; a.tu.dreh = 0; }
  if (!foe && a.tu && a.carry && tuHalt(a)) return;   // draußen: erst packen, dann los
  if (!foe) schlendern(a,dt);
  if (foe && foe.wave){ steerTo(a, a.x*2-foe.x, a.y*2-foe.y, .5); if (a.carry && Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) return enter(a); return move(a,spd*1.25*dt); }
  if (a.task === 'sammeln' || a.task === 'spaehen'){ if (a.task === 'sammeln' || (a.carry && a.state)) workerAI(a); else scoutAI(a); if (G.uw) elLeine(a); }
  else if (a.task === 'kampf'){
    if (!kampfLos(c) && !nearBug(a,85)){ steerTo(a,c.x,c.y,.4); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) return enter(a); return move(a,spd*dt); }
    if (R.inv.length && Math.hypot(c.x-a.x,c.y-a.y) < 300){ steerTo(a,c.x,c.y,.4); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) return enter(a); }
    else {
      const f = NATUR[a.sp].fx, b = nearBug(a, f.acid ? 45 : f.sight || 0);
      if (b && f.acid && a.cd <= 0){ hitBug(a,b,revDmg(a)); a.cd = 1; fxHit(b.x,b.y,'#d9ff8a'); }
      const pit = f.acid && !b ? G.spiders.find(s => s.kind === 'pit' && Math.hypot(s.x-a.x,s.y-a.y) < pitR(s)+40) : null;
      if (pit){ const d = Math.hypot(pit.x-a.x,pit.y-a.y); if (a.cd <= 0){ hitSpider(a,pit,revDmg(a)); a.cd = 1; fxHit(pit.x,pit.y,'#d9ff8a'); } if (d < pitR(pit)+10) steerTo(a,a.x*2-pit.x,a.y*2-pit.y,.6); else if (d < pitR(pit)+30) return; else steerTo(a,pit.x,pit.y,.4); return move(a,spd*dt); }
      if (b && f.sight) steerTo(a,b.x,b.y,.3);
      soldierAI(a, revDmg(a)*(f.first && !a.bit ? f.first : 1)); if ((f.wolke || f.lad) && a.cd === .6) a.cd = f.wolke || f.lad; if (nearBug(a,10)) a.bit = true; else if (!nearBug(a,80)) a.bit = false;
    }
  } else { steerTo(a,c.x,c.y,.3); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) return enter(a); }
  if (a.wg > G.t && G.uw && !NATUR[a.sp].fx.flug && zSchritt(a,zWeg('nest',a.c.x,a.c.y),spd*dt*(G.nassF[gi(a.x,a.y)] ? .45 : 1))) return;
  (NATUR[a.sp].fx.flug || NATUR[a.sp].fx.sprung ? frei2 : move)(a,spd*dt*(a.task === 'sammeln' || a.task === 'spaehen' ? a.tm || 1 : 1));
}
function dropBrood(c,a){
  const J = a.job, i = a.inn ? a.inn.i : ENT0(); if (a.load === 'egg' && a.egg){ a.egg.car = null; a.egg.i = i; }
  if (J){ if (J.d) J.d.a = null; if (a.load === 'food' && J.amt) beute(c,i,J.amt,0); if (a.load === 'chit'){ const u = c.rev.ups[J.sp]; if (J.k === 'auf' && u) u.weg -= J.amt; else if (J.ch) beute(c,i,0,J.ch); } a.job = null; }
  a.load = null; a.egg = null;
}
const brutZiel = c => !c.rev.zug && zTiles(c,BRUT).length > 0 && c.rev.brood.reduce((s,b) => s+(!b.home || b.car ? 1 : 0),0) < BAU.brut*zTiles(c,BRUT).length;
function takeEgg(a){   // Ei von der Königin in die Brutstätte tragen
  const c = a.c; if (!brutZiel(c)) return false;
  const b = c.rev.brood.find(b => b.home && !b.car && (b.i === a.inn.i || (qMap(c)[a.inn.i] === 0 && qMap(c)[b.i] === 0)));
  if (!b) return false; b.car = a; a.load = 'egg'; a.egg = b; tuSag(a,'auf','egg'); return true;
}
function brutPlatz(c,b){ const n = {}; for (const o of c.rev.brood) if (o !== b){ const i = o.car ? o.wz : o.home ? -1 : o.i; n[i] = (n[i] || 0)+1; } const l = zTiles(c,BRUT), v = i => (n[i] || 0)*100-i/NW; return l.reduce((x,y) => v(y) < v(x) ? y : x); }
function carryEgg(a,k){
  const c = a.c, b = a.egg; if (!b || b.car !== a){ a.load = a.egg = null; return; }
  const l = zTiles(c,BRUT); b.i = a.inn.i;
  if (!l.length){ if (go(a,qMap(c),k)){ b.home = true; b.flu = false; b.i = queenTiles(c)[2]; b.car = null; a.load = a.egg = null; } return; }
  if (b.wz === undefined || !l.includes(b.wz)) b.wz = brutPlatz(c,b);   // jedes Ei bekommt seine eigene Wiege
  const r = go(a, zuFeld(c,b.wz), k); b.i = a.inn.i;
  if (r === null) return dropBrood(c,a);
  if (r){ b.home = b.flu = false; b.i = b.wz; b.wz = undefined; b.car = null; a.load = a.egg = null; tuSag(a,'ab',''); }
}
// ---------- Trägerinnen: holen Futter und Chitin aus dem Vorrat und bringen es dorthin, wo es gebraucht wird ----------
const vorrat = c => { const l = zTiles(c,LAGER); return l.length ? l : queenTiles(c); };
const zuVorrat = c => flow(c,'vorrat',vorrat(c),c.rev.mv+'.'+c.chambers[0].gx+'.'+c.chambers[0].gy), zuFeld = (c,i) => flow(c,'f'+i,[i],0);
const HAND = a => a.task === 'graben' || a.task === 'pflegen';
function nimm(c,f){ c.food = Math.max(0,c.food-f); if (c.rev.qf > c.food) c.rev.qf = c.food; }
function rein(c,f,q,art){ const v = c.food; if (art && f > 0){ const m = c.rev.mix = c.rev.mix || {crumb:20, leaf:20}; m[art] = (m[art] || 0)+f; let s = 0; for (const k in m) s += m[k]; if (s > 160) for (const k in m) if ((m[k] *= 120/s) < 1) delete m[k]; } c.food = Math.max(v, Math.min(revStore(c), v+f)); if (q || !zTiles(c,LAGER).length) c.rev.qf = Math.min(c.food, c.rev.qf+c.food-v); }
function ablage(c,i){   // Beute liegt auf festem Boden, nicht in der Luft und nicht auf der Königin oder in einem Raum
  const N = c.nest, Q = queenTiles(c), seen = new Set([i]), q = [i], ok = j => !Q.includes(j) && !N.rv[j] && N.t[j+NW] !== 0 && j !== ENT0(); for (let h=0;h<q.length && h<60;h++){ if (ok(q[h])) return q[h]; for (const j of nb4(q[h])) if (N.t[j] === 0 && !seen.has(j)){ seen.add(j); q.push(j); } } return i; }
const amBoden = (c,l) => { const s = new Set(l), b = l.filter(i => !s.has(i+NW)); return b.length ? b : l; };   // unterste Felder eines Raums
function beute(c,i,f,ch){   // liegt im Gang, bis eine Arbeiterin es wegträgt
  i = ablage(c,i); const D = c.rev.drop, d = D.find(d => d.i === i && !d.a); if (d){ d.f += f; d.ch += ch; } else D.push({i, f, ch, t:G.t, a:null}); }
// Bauen in Gängen: ein Klumpen Futter ist ein Drittel eines Blocks. Kleine Arten tragen einen, kräftige zwei, Riesen drei
const bauLast = a => { const h = NATUR[a.sp].hp; return h >= 60 ? 3 : h >= 24 ? 2 : 1; }, bauDa = (c,i) => Math.min(BAU.futter,Math.floor((c.nest.pr[i] || 0)/BAU.zeit*BAU.futter+1e-6));
const bauJobs = c => { const N = c.nest, l = []; for (let i=0;i<N.rv.length;i++) if (N.rv[i] && !N.fit[i] && frei(c,i)) l.push(i); return l; };
function neuJob(a){
  const c = a.c, R = c.rev; if ((G.steps+a.no*7)%12) return;
  if (zLarvenJob(a)) return;
  const d = R.drop.find(d => !d.a && zuFeld(c,d.i)[a.inn.i] >= 0); if (d){ d.a = a; a.job = {k:'beute', d}; return; }
  const J = c.ants.filter(o => o.job && !o.dead).map(o => o.job);
  if (R.qf < BAU.qf*.6 && zTiles(c,LAGER).length && c.food-R.qf >= 5 && J.filter(j => j.k === 'fuettern').length < 3){ a.job = {k:'fuettern', p:0, res:'food', n:8}; return; }
  for (const sp in R.ups){ const u = R.ups[sp]; if (u.weg < u.n){ const n = Math.min(BAU.chit,u.n-u.weg); u.weg += n; a.job = {k:'auf', p:0, res:'chit', n, amt:n, sp}; return; } }
  if (c.food < 4 || (digJobs(c).s.length && (a.no>>1)%2)) return;   // ein Teil gräbt weiter, der Rest baut
  const m = qMap(c), wer = {}, soll = {}; for (const j of J) if (j.k === 'bauen'){ wer[j.i] = (wer[j.i] || 0)+1; soll[j.i] = (soll[j.i] || 0)+j.n; }
  const rest = i => BAU.futter-bauDa(c,i)-(soll[i] || 0), l = bauJobs(c).filter(i => rest(i) > 0 && (wer[i] || 0) < BAU.helfer); if (!l.length) return;
  const i = l.reduce((x,y) => m[y]-(wer[y] ? 2.5 : 0) < m[x]-(wer[x] ? 2.5 : 0) ? y : x);   // angefangene Blöcke zuerst, damit sie zusammen arbeiten
  a.job = {k:'bauen', p:0, res:'food', n:Math.min(rest(i),bauLast(a)), i};
}
function tragen(a,k,dt){
  const c = a.c, R = c.rev, N = c.nest, J = a.job, weg = () => { dropBrood(c,a); };
  if (J.k === 'beute'){
    if (!J.p){ const r = go(a,zuFeld(c,J.d.i),k); if (r === null) return weg(); if (r){ J.p = 1; J.amt = J.d.f; J.ch = J.d.ch; a.load = J.ch >= 1 ? 'chit' : 'food'; R.drop.splice(R.drop.indexOf(J.d),1); J.d = null; tuSag(a,'auf',a.load); } return; }
    const r = go(a,zuVorrat(c),k); if (r === null) return weg(); if (r){ rein(c,J.amt,0,'carcass'); c.mat.chit += J.ch; tuSag(a,'ab',a.load); a.load = null; a.job = null; } return;
  }
  if (!J.p){   // im Vorrat aufnehmen
    const r = go(a,zuVorrat(c),k); if (r === null) return weg(); if (!r) return;
    if (J.res === 'food'){ if (c.food < J.n) { a.job = null; return; } nimm(c,J.n); J.amt = J.n; } a.load = J.res; J.p = 1; tuSag(a,'auf',J.res); return;
  }
  if (J.k === 'larve'){ const l = zTiles(c,BRUT); if (!l.length) return weg(); const r = go(a,flow(c,'brut',l,c.rev.mv),k); if (r === null) return weg(); if (r){ zLarveSatt(J.l,J.amt); a.load = null; a.job = null; } return; }
  if (J.k === 'fuettern'){ const r = go(a,qMap(c),k); if (r === null) return weg(); if (r){ rein(c,J.amt,1); R.fed = G.t; a.load = null; a.job = null; tuSag(a,'ab','food'); } return; }
  if (J.k === 'auf'){
    const u = R.ups[J.sp], l = isR(J.sp) ? rvTiles(c,J.sp) : []; if (!u){ a.job = null; a.load = null; return; }
    const r = go(a, l.length ? flow(c,'rv'+J.sp,l,R.mv) : qMap(c), k); if (r === null) return weg();
    if (r){ a.workT = G.t; a.workI = a.inn.i; if ((J.t = (J.t || 0)+dt) > 1.2){ u.da += J.amt; a.load = null; a.job = null; if (u.da >= u.n) stufeAuf(c,J.sp); } } return;
  }
  if (N.fit[J.i] || !N.rv[J.i] || !frei(c,J.i)) return weg();   // Plan geändert: das Futter bleibt liegen und wird zurückgetragen
  const r = go(a,zuFeld(c,J.i),k); if (r === null) return weg();
  if (r){ a.workT = G.t; a.workI = J.i; const w = Math.min(J.z ?? (J.z = J.n*BAU.zeit/BAU.futter), dt*flutMehr('bauen')*stF(a.sp)*(1+qKr(c,'weaver')+qE(c,'b','t')+qKr(c,'sun',qVoll(c))+duMehr(c,'g'))); bauKnet(c,J.i,a,w/BAU.zeit*BAU.futter); J.z -= w; J.amt = J.z/BAU.zeit*BAU.futter; N.pr[J.i] = (N.pr[J.i] || 0)+w; if (J.z <= 1e-6 && N.pr[J.i] < BAU.zeit-1e-3){ J.amt = 0; a.load = null; a.job = null; return; } if (N.pr[J.i] >= BAU.zeit-1e-3){ delete N.pr[J.i]; N.fit[J.i] = 1; R.mv++; J.amt = 0; a.load = null; a.job = null; fertig(c,J.i); } }
}
const zName = (c,id) => id === LAGER ? 'Futterlager' : id === BRUT ? 'Brutstätte' : SPECIES[c.rev.deck[id-1]].n;
function fertig(c,i){ const id = c.nest.rv[i], n = zTiles(c,id).length, sp = id <= 10 && c.rev.deck[id-1]; sfx('click',.14); if (sp ? n === NATUR[sp].min : n === 1) toast((sp ? 'Revier fertig: ' : 'Fertig: ')+zName(c,id)+(sp ? '. Tippe es an, um Eier zu bestellen.' : '.'),'good'); }
// Aufwerten: Chitin wird ins Revier getragen, danach verändern sich Raum und Tiere zusammen
// Ein Revier braucht für jede Stufe eine Mindestgröße. Wer zuschüttet, verliert die Stufen, für die es zu klein wird
const rvBl = (c,sp) => { const N = c.nest, id = rvId(c,sp); let n = 0; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id && N.fit[i]) n++; return n; };
const aufBl = (c,sp) => isR(sp) && NATUR[sp].st ? NATUR[sp].st[stOf(c,sp)] || 0 : 0, aufEng = (c,sp) => rvBl(c,sp) < aufBl(c,sp);
const stBei = (sp,n) => NATUR[sp].st.filter(k => k <= n).length;   // höchste Stufe, für die n Blöcke reichen, 0 = zu klein zum Wohnen
function stVerlust(c,i){ const N = c.nest, id = N.fit[i] ? N.rv[i] : 0, sp = id && id <= 10 && c.rev.deck[id-1]; if (!sp || !isR(sp)) return null; const n = rvBl(c,sp), von = stOf(c,sp), nach = stBei(sp,n-1); return nach < Math.min(von,stBei(sp,n)) ? {sp, von, nach, n} : null; }
function schrumpft(c,sp){
  if (!isR(sp)) return; const n = rvBl(c,sp), v = stOf(c,sp), s = Math.max(1,Math.min(v,stBei(sp,n))), u = c.rev.ups[sp], f0 = 1+.24*(v-1);
  if (u && n < NATUR[sp].st[v]){ c.mat.chit += u.n; delete c.rev.ups[sp]; for (const a of c.ants) if (a.job && a.job.k === 'auf' && a.job.sp === sp){ a.job = null; if (a.load === 'chit') a.load = null; } }
  if (s === v) return; c.rev.lv[sp] = s; const f = (1+.24*(s-1))/f0; for (const a of c.ants) if (a.sp === sp){ a.maxHp *= f; a.hp *= f; }
  if (c.rev.neu && c.rev.neu.sp === sp) c.rev.neu = null; c.rev.mv++; toast(SPECIES[sp].n+': zurück auf Stufe '+s+'.','rain'); }
const aufGeht = (c,sp) => stOf(c,sp) < Math.min(5,cardLv(sp)), aufCost = (c,sp) => AUF[stOf(c,sp)-1];
function aufwerten(c,sp){ if (!aufGeht(c,sp) || aufEng(c,sp) || c.rev.ups[sp] || c.mat.chit < aufCost(c,sp) || !rvReady(c,sp)) return false; const n = aufCost(c,sp); c.mat.chit -= n; c.rev.ups[sp] = {n, weg:0, da:0}; return true; }
function stufeAuf(c,sp){
  const v = stF(sp); delete c.rev.ups[sp]; c.rev.lv[sp] = stOf(c,sp)+1; const f = stF(sp)/v; for (const a of c.ants) if (a.sp === sp){ a.maxHp *= f; a.hp *= f; } c.rev.mv++;
  toast(SPECIES[sp].n+': Stufe '+stOf(c,sp)+'!','good'); sfx('thud',.4); c.rev.neu = {sp, t:G.t};
}
function digJobs(c){ const N = c.nest, k = N.ver+'|'+c.rev.mv+''; if (c.dj && c.dj.k === k) return c.dj;
  const m = entMap(c), s = new Set(); for (let i=0;i<N.mk.length;i++) if ((N.mk[i] === 1 && diggable(N.t[i])) || (N.mk[i] === 2 && N.t[i] === 0)) for (const j of nb4(i)) if (N.t[j] === 0 && m[j] >= 0 && N.mk[j] !== 2) s.add(j);
  return c.dj = {k, s:[...s]}; }
function dug(c,i){
  const N = c.nest, v = N.t[i], f = N.it[i]; N.t[i] = 0; N.mk[i] = 0; N.it[i] = 0; delete N.pr[i]; N.ver++; N.dug++; N.last = i;
  if (f){ const ch = f === 1 && abChit(); if (ch) c.mat.chit += 4; else rein(c,20,0,'leaf'); c.rev.fund = {i, k:ch ? 'chit' : 'food', n:ch ? 4 : 20, t:G.t}; sfx('good',.3); toast(ch ? 'Überraschung! Chitin in der Erde: +4' : 'Überraschung! Ein vergrabener Vorrat: +20 Futter','good'); }
  zGraben(c,i); if (rnd() < .4) sfx('click', .1); return TILE_SOIL[v];
}
function revInside(a,k,dt){
  const c = a.c, R = c.rev, N = c.nest, F = NATUR[a.sp];
  if (N.t[a.inn.i] !== 0 || N.t[a.inn.j] !== 0) a.inn = {i:ENT0(), j:ENT0(), t:1};
  if (a.zug && zugSchritt(a,k)) return; if ((tuHalt(a) || a.geb !== undefined && schlT(a) >= 0 && schlT(a) < .75) && !R.inv.length) return;   // 06h-gesten.js
  const fighter = a.task === 'kampf' || a.task === 'wache' || a.wut > G.t;
  if (vDrinnen(a,k,dt)) return;
  if (!(a.tot > G.t) && kDrinnen(a,k,dt)) return;
  if (fighter && faSicht(c).length){
    if (a.tot > G.t) return; let e = invNear(c, a.inn.i, F.fx.acid ? 3 : 1); { const z = kZiel(c,a); if (z && tdist(z.inn.i,a.inn.i) <= (ur(a.sp) === 'g4' ? 2 : 1)) e = z; }
    if (e){ if (a.cd <= 0){ a.cd = F.fx.wolke || F.fx.lad || (F.fx.acid ? 1 : .7); invHit(c,a,e, revDmg(a)*(F.fx.first && a.last !== e ? F.fx.first : 1)); a.last = e; a.hitT = G.t; } if (a.inn.t < 1) go(a, flow(c,'ent',[ENT0()]), k); return; }
    const em = flow(c,'inv', faSicht(c).map(u => u.inn.i), G.steps/10|0), far = em[a.inn.i];
    if (far >= 0 && (a.task === 'kampf' || far < 9)){ go(a,em,k); return; }
  } else if (fighter && a.task === 'kampf' && faPosten(c) >= 0){ const p = faPosten(c); if (tdist(a.inn.i,p) > 1) go(a,flow(c,'beb',[p]),k); return; }
  else if (R.inv.length && a.cd <= 0 && F.dmg >= 1){ const e = invNear(c,a.inn.i,0); if (e){ a.cd = 1; invHit(c,a,e,F.dmg*.5); } }   // Notwehr auf demselben Feld
  if (flutLauf(a,k)) return;   // Hochwasser im Duell, 07gd-flut.js
  if (a.load === 'egg') return carryEgg(a,k);
  if (a.job) return tragen(a,k,dt);
  if (a.load === 'soil'){ if (go(a, entMap(c), k)){ a.load = null; tuSag(a,'raus','soil'); N.hug = (N.hug || 0)+1; } return; }
  if (a.task === 'sammeln' || a.task === 'spaehen'){
    if (a.carry){ if (a.zq === undefined) a.zq = R.qf < BAU.qf || !zTiles(c,LAGER).length; const r = go(a, a.zq ? qMap(c) : zuVorrat(c), k); if (r){   // Futter zuerst an die Königin, was übrig ist ins Lager
        const amt = a.carry*flutMehr('ernte')*(a.ck === 'leaf' && F.fx.leaf ? F.fx.leaf : 1)*(a.ck === 'leaf' || a.ck === 'berry' || a.ck === 'fruit' ? 1+qE(c,'r','m') : 1); if (a.ck === 'aphid') R.honig = (R.honig || 0)+amt; rein(c,amt,a.zq,a.ck); vErnte(a,amt); if (a.zq) R.fed = G.t; a.zq = undefined; c.st.gathered += amt; tuSag(a,'ab','food'); a.carry = 0; a.ck = null; } return; }
    if (heatOn() && !wetterFest(F) && (a.inn.i !== ENT0() || a.inn.t < 1)) return amble(a,[],k,c);
    if (go(a, flow(c,'ent',[ENT0()]), k) && (!heatOn() || wetterFest(F))) leave(a); return;
  }
  if (HAND(a)){ neuJob(a); if (a.job) return; }
  if (a.task === 'graben'){
    const J = digJobs(c);
    if (J.s.length){
      if (N.mk[a.inn.i] === 2 && a.inn.t >= 1){ /* nicht auf dem Feld stehen bleiben, das gefüllt wird */ }
      const r = go(a, flow(c,'dig',J.s,J.k), k);
      if (r){
        let t = nb4(a.inn.i).find(i => (N.mk[i] === 1 && diggable(N.t[i])) || (N.mk[i] === 2 && N.t[i] === 0)); if (t === undefined){ R.mv++; return; }
        N.pr[t] = (N.pr[t] || 0)+dt*flutMehr('bauen')*(F.dig || .9)*stF(a.sp)*(1+qKr(c,'digger')+qE(c,'k','s')+qKr(c,'sun',qVoll(c))+duMehr(c,'g')); a.workT = G.t; a.workI = t;
        if (N.pr[t] >= RWORK[N.mk[t] === 2 ? 1 : N.t[t]]){
          if (N.mk[t] === 1){ a.amt = dug(c,t); a.load = 'soil'; }
          else { delete N.pr[t]; N.mk[t] = 0; R.mv++; const busy = c.ants.some(o => o.inn && (o.inn.i === t || o.inn.j === t)) || R.inv.some(o => o.inn.i === t || o.inn.j === t);
            if (busy) N.mk[t] = 2; else if (!openWithout(c,t)) toast('Hier bleibt offen: Es muss immer ein Weg zur Königin und zu jedem Raum führen.','rain'); else { N.t[t] = 1; N.ver++; for (const b of R.brood) if (b.i === t) b.i = queenTiles(c)[2]; } }
        }
      }
      if (r !== null) return;
    }
  }
  if (HAND(a) && brutZiel(c) && R.brood.some(b => b.home && !b.car)){ if (go(a,qMap(c),k)) takeEgg(a); return; }
  if (a.task === 'wache' && posten(c,a)){ const p = guardPost(c,a.sp); if (p >= 0){ go(a, flow(c,'post'+a.sp,[p],p), k); return; } }
  if (a.task === 'patrouille' || (a.task === 'kampf' && kampfLos(c))){ if (go(a, flow(c,'ent',[ENT0()]), k)) leave(a); return; }
  const [n,l] = heim(c,a); if (R.zug && !R.zug.an && n === 'hof') return amble(a,[],k,c);   // wer nicht mitträgt, wartet, bis die Königin da ist
  if (l.length && !l.includes(a.inn.i)) go(a, flow(c,'heim'+n,l,R.mv+'.'+c.chambers[0].gx+'.'+c.chambers[0].gy), k); else amble(a,l,k,c);
}
function posten(c,a){   // drei Tiere je Art stehen Posten, die anderen warten im Revier und stürmen bei Alarm los
  const k = (G.steps/60|0)+'|'+c.ants.length; if (!c.po || c.po.k !== k){ const m = {}; for (const o of c.ants) if (o.task === 'wache' && !o.dead && (m[o.sp] = m[o.sp] || []).length < 3) m[o.sp].push(o); c.po = {k,m}; }
  return (c.po.m[a.sp] || []).includes(a);
}
function heim(c,a){   // Wartet eine Ameise: Kämpferinnen im Revier, Honigtöpfe im Lager, alle anderen bei der Königin
  if (isR(a.sp)) return [a.sp, rvTiles(c,a.sp)]; if (a.task === 'pflegen' && amme(c,a)) return ['ammen', zTiles(c,BRUT)]; if (a.task === 'speichern' && zTiles(c,LAGER).length) return ['lager', zTiles(c,LAGER)];
  const k = c.nest.ver+'|'+c.rev.mv+'|'+c.chambers[0].gx+'.'+c.chambers[0].gy; if (!c.hof || c.hof.k !== k){ const m = qMap(c), l = []; for (let i=0;i<m.length;i++) if (m[i] > 0 && m[i] <= 3 && !c.nest.rv[i] && i !== ENT0()) l.push(i); if (l.length < 4) l.push(...queenTiles(c)); const N = c.nest.t, weit = l.filter(i => N[i-1] === 0 || N[i+1] === 0); c.hof = {k, l:weit.length > 3 ? weit : l};   // nicht im Schacht stehen und den Weg versperren
  } return ['hof', c.hof.l];
}
function guardPost(c,sp){   // Wachposten: Feld am Weg zur Königin, das dem Revier der Art am nächsten liegt
  const q = qMap(c), l = rvTiles(c,sp), m = flow(c,'rv'+sp, l, c.rev.mv); let i = ENT0(), b = -1, bd = 1e9; if (q[i] < 0) return -1;
  for (let n=0;n<400 && q[i] > 0;n++){ const d = l.length ? m[i] : Math.abs(q[i]-3); if (q[i] < pathLen(c) && d >= 0 && d < bd){ bd = d; b = i; } i = nb4(i).find(j => q[j] === q[i]-1); }
  return b;
}
// ---------- Eindringlinge im Nest ----------
const INV_X = {spider:{n:'Wolfsspinne', spd:22, arm:.1}};
function invade(c,k,T,hp,maxHp,wave,king){
  const I = INSECTS[k] || INV_X[k]; if (king) toast(kingOf(G.cfg.story,c.rev).n+' ist im Nest!','danger'); else if (!c.rev.inv.length) toast((INSECTS[k] ? INSECTS[k].pl : 'Die Wolfsspinne')+(INSECTS[k] ? ' sind im Nest!' : ' ist im Nest!'),'danger');
  c.rev.inv.push({k, T, hp, maxHp:maxHp || hp, wave:!!wave, king:!!king, inn:{i:ENT0(), j:ENT0(), t:1}, cd:0, ph:0, loot:0, stun:0, ven:0, brut:!king && k !== 'spider' && !!((c.rev.brutN = (c.rev.brutN || 0)+1)%2 === 0)}); { const u = c.rev.inv[c.rev.inv.length-1], z = king ? '' : fnZiel(c,k); if (z){ u.fz = z; u.brut = z === 'b'; } } c.lastHit = G.t; alarm('nest');
}
const tdist = (i,j) => Math.abs(i%NW-j%NW)+Math.abs(((i/NW)|0)-((j/NW)|0));
function invNear(c,i,r){ let b = null, bd = r+.5; const m = r > 1 ? flow(c,'see'+i,[i],0) : null; for (const u of faSicht(c)){ if (u.hp <= 0) continue; const d = m ? m[u.inn.i] : tdist(i,u.inn.i); if (d >= 0 && d < bd){ bd = d; b = u; } } return b; }
function invHit(c,a,u,dmg,neben){ if (!neben){ a.bisT = G.t; kHieb(a,u); }
  if (!neben) zTreffer(c,a,u,dmg); if (u.done || u.gone) return;
  const I = INSECTS[u.k], f = NATUR[a.sp].fx; let arm = I ? bugArm(u.k,u.T) : INV_X[u.k].arm; if (f.crush) arm *= f.crush; if (u.umg > G.t) arm = 0; dmg *= faTreffInn(c,a,u,neben);
  { const v = a.task === 'kampf' ? qE(c,'k','z') : 0; if (v && a.hp < a.maxHp) a.hp = Math.min(a.maxHp,a.hp+dmg*v); } u.hp -= dmg*REV.ambush*(1-arm)*zuPlus(u);   // im eigenen dunklen Gang sind Ameisen im Vorteil
  u.hitT = G.t; faNachTreffer(u); if (f.venom){ u.stun = Math.max(u.stun,.8); u.ven = 4; }
  if (u.hp <= 0 && !u.done){ u.done = true; invDead(c,u,a); }
}
function invDead(c,u,a){ const gw = kgWirk(c,a,u); faBeuteTot(c,u); if (u.inn) leiche(c,{...u, sp:0},u);
  const I = INSECTS[u.k] || (INV_X[u.k].sp ? INV_X[u.k] : null); c.st.kills++; kSieg(a); zuSieg(c,a,u,!!(u.king || u.boss)); const food = (((I ? I.food : 60)+u.loot)*.6+(a && NATUR[a.sp].fx.prey || 0))*(gw === 'doppelt' ? 2 : 1), ch = (I ? I.chit : 10)*(1+qE(c,'r','g'))+(u.chB || 0);
  if (u.inn && gw !== 'lager' && c.nest.t[u.inn.i] === 0) beute(c,u.inn.i,food,ch); else { rein(c,food,0,'carcass'); c.mat.chit += ch; }
  if (u.k === 'spider'){ G.spiderKills++; toast('Die Wolfsspinne ist besiegt!','good'); sfx('thud',.7); }
}
function invStep(c,u,dt){
  const I = INSECTS[u.k] || INV_X[u.k], R = c.rev; u.cd -= dt; u.ph += dt*8;
  if (u.ven > 0){ u.ven -= dt; u.hp -= 5*dt; if (u.hp <= 0 && !u.done){ u.done = true; invDead(c,u); return; } }
  if (u.stun > 0){ u.stun -= dt; return; } if (u.leim > 0) u.leim -= dt;
  if (kFeind(c,u,dt)) return;
  if (c.nest.t[u.inn.i] !== 0 || c.nest.t[u.inn.j] !== 0) u.inn = {i:ENT0(), j:ENT0(), t:1}; if (faInv(c,u,dt)) return;
  const thief = I.beh === 'thief' && !u.king, dmg = (u.k === 'spider' ? REV.bossDmg : I.dmg*(1+.14*u.T)*(u.king ? kingOf(G.cfg.story,R).dmg : 1))*TUNE.insDmg, at = c.ants.filter(a => a.inn && !a.dead && tdist(a.inn.i,u.inn.i) <= 1).filter((a,i,l) => kBeissbar(u,a,l));
  const wa = at.filter(a => a.task === 'wache' || a.task === 'kampf'), wall = wa.find(a => !NATUR[a.sp].fx.warn) || wa[0];
  const bite1 = a => { const f = NATUR[a.sp].fx; if (u.done) return; kVon = u; kHieb(u,a); a.hp -= zSchutz(a, dmg*(I.sp ? TUNE_D.dmg*(u.f || 1) : 1)*(f.shield && a.task === 'wache' ? f.shield : 1)); kVon = null; a.hitT = G.t; if (f.thorn){ u.hp -= f.thorn; if (u.hp <= 0 && !u.done){ u.done = true; invDead(c,u,a); } } if (a.hp <= 0){ a.dead = true; c.st.lost++; if (u.at) u.at.k++; dropBrood(c,a); } };
  const k = I.spd*REV.crawl/REV.tile*dt*(u.leim > 0 ? .4 : 1)*qeFeind(c,u,dt); if (u.stun > 0) return;
  if (u.cd <= 0 && at.length && !thief){ const t = wall || at[(rnd()*at.length)|0]; if (I.beh === 'spray') at.slice(0,6).forEach(bite1); else { bite1(t); if (u.k === 'earwig' && !u.done) faPacken(u,t); } u.cd = I.beh === 'spray' ? 2.6 : u.k === 'spider' ? 1 : 1.1; u.hitA = G.t; }
  if (thief){   // Schabe: Futter greifen und wieder hinaus, Wachen versperren ihr den Weg
    if (wall && rnd() < .85) return; const d = u.loot ? flow(c,'ent',[ENT0()]) : qMap(c);
    if (go(u,d,k)){ if (u.loot){ if (R.kugel) return; u.gone = true; faEntkommt(c,u); toast('Eine Schabe entkommt mit '+Math.round(u.loot)+' Futter.','danger'); } else { u.loot = Math.min(c.food,12); nimm(c,u.loot); if (!u.loot) u.loot = .1; } } return;
  }
  const rb = !!u.at && raubAn(); if (u.fz && !u.at){ fnPlan(c,u); if (fnTun(c,u)) return; }
  if (!rb && beisstBrut(c,u,dmg*(u.f || 1))) return;
  if (!rb && !c.flq && u.inn.t >= 1 && !(u.brut && brutWeg(c)) && qMap(c)[u.inn.i] <= 1){ if (u.cd <= 0){ const qd = dmg*(u.f || 1)*REV.qbite*(1-qE(c,'k','k')); c.hp -= qd; if (u.at) u.at.d += qd; u.cd = 1; c.lastHit = G.t; if (G.t-G.lastWarn > 8){ G.lastWarn = G.t; toast('Die Königin wird angegriffen!','danger'); alarm('queen'); } } if (qMap(c)[u.inn.i] === 0) return; }
  if (wall && u.inn.t >= 1) return;
  if (u.king && gBoss(c,u,dt)) return;
  const Z = rb ? raubZiel(c,u) : kWegZu(c,u), nx = u.inn.t >= 1 ? R.inv.filter(o => o !== u && o.inn.j !== u.inn.i && Z[o.inn.j] === Z[u.inn.i]-1).length : 0;
  if (nx >= 2*Math.max(1, nb4(u.inn.i).filter(j => Z[j] === Z[u.inn.i]-1).length)) return;   // Engstelle: höchstens zwei Feinde je Feld
  if (kSperre(c,u,dt)) return; if (rb){ if (go(u,Z,k*(splKraft(2) ? RAUB.seide : 1))) raubDa(c,u); } else go(u,Z,k);
}
// ---------- Volk ----------
function revColony(c,dt){ if (elAn()) elTakt();
  const g = G, R = c.rev, n = c.n; for (const k in n) n[k] = 0; for (const a of c.ants) n[a.type]++; if (g.steps%30 === 0) qWachs(c); kVolk(c); vVolk(c,dt);
  nimm(c, c.ants.length*REV.upkeep*(g.S.winter ? 2.5 : 1)*dt); rein(c, dt*c.ants.reduce((s,a) => s+(NATUR[a.sp].fx.aphid || 0), 0), 0, 'aphid');
  for (const d of R.drop.slice()) if (!d.a && g.t-d.t > 60){ R.drop.splice(R.drop.indexOf(d),1); rein(c,d.f,0,'carcass'); c.mat.chit += d.ch; }   // niemand da, der trägt: die Sammlerinnen nehmen es im Vorbeigehen mit
  if (g.steps%300 === 0 && !g.demo && g.t-(R.handT || -99) > 60 && (digJobs(c).s.length || bauJobs(c).length || Object.keys(R.ups).length) && !c.ants.some(HAND)){ R.handT = g.t; toast('Keine Arbeiterin frei. Stelle eine Art auf „Graben“ oder „Pflegen“.','rain'); }
  // Königin legt Eier, solange Futter und Platz da sind
  if (g.steps%30 === 0) for (const sp of R.deck) if (R.auto[sp] && !R.q.includes(sp) && rvReady(c,sp) && rvPop(c,sp)+rvBrood(c,sp) < rvCap(c,sp)) R.q.push(sp);
  if (R.solo) alleinSchritt(c);
  if (R.zug){ zugTakt(c,dt); R.eggT = Math.max(R.eggT,.4); }   // unterwegs legt sie keine Eier
  R.eggT -= dt;
  // Notbrut: ohne Sammlerin, oder bei leerem Lager mit weniger als vier, zieht die Königin aus eigenen Reserven eine auf. Sonst verhungert das Volk langsam und das Spiel bleibt stecken
  const gath = sp => !isZ(sp) && NATUR[sp].auf.includes('sammeln');
  const nG = c.ants.reduce((s,a) => s+(gath(a.sp) ? 1 : 0),0)+R.brood.reduce((s,b) => s+(gath(b.sp) && !b.hungry ? 1 : 0),0);
  if (R.solo || flutZeit() || nG >= 5 || nG && c.food >= 12) R.notT = 0;
  else if ((R.notT = (R.notT || 0)+dt) > 25){ R.notT = 0; revAnt(c, R.deck.find(gath), queenTiles(c)[2]); c.st.born++; toast('Die Königin hat aus eigener Kraft eine Sammlerin aufgezogen.','good'); }
  if (R.q.length && R.eggT <= 0 && !R.solo && !flutZeit()){ const kann = sp => rvReady(c,sp) && (!belAn() || c.food >= broodCost(sp)*.5+BL.rest) && c.mat.chit >= zChit(sp) && rvPop(c,sp)+rvBrood(c,sp) < rvCap(c,sp); let i = /* hungert das Volk, kommen Sammlerinnen zuerst */ c.food < 12 && nG < c.ants.length*.5 ? R.q.findIndex(sp => gath(sp) && kann(sp)) : -1; if (i < 0) i = R.q.findIndex(kann); if (i >= 0 && (isZ(R.q[i]) ? c.food < broodCost(R.q[i])+5 : R.qf < broodCost(R.q[i])*.5+(bauJobs(c).length ? BAU.futter+4 : 0) || R.brood.length >= brutCap(c))) i = -1;   // der Reihe nach, teure Arten werden nicht übergangen
    if (i >= 0 && isZ(R.q[i])) zEinzug(c,R.q.splice(i,1)[0]); else if (i >= 0){ const sp = R.q.splice(i,1)[0], l = zTiles(c,BRUT), own = NATUR[sp].fx.selbst && brutZiel(c); c.food -= broodCost(sp)*.5; R.qf -= broodCost(sp)*.5; R.eggT = REV.eggT/flutMehr('brut'); R.laid = g.t;
      R.brood.push({sp, t:0, home:!own, i:own ? brutPlatz(c) : queenTiles(c)[(rnd()*4)|0], car:null, gel:own ? undefined : g.t}); if (rnd() < .3) sfx('click',.08); } }
  const care = 1+Math.min(1, .1*c.ants.reduce((s,a) => s+(a.task === 'pflegen' ? (NATUR[a.sp].fx.care || 1)*stF(a.sp) : 0), 0))+duMehr(c,'b');
  for (const b of R.brood){ const N = NATUR[b.sp], T = (6+N.cost*.35)*(N.fx.hatch || 1)*TUNE.hatch;
    const larva = b.t >= .3 && b.t < .7, v = (R.gb && R.gb.fz > (b.home ? qDeep(c)+1 : (b.i/NW)|0) ? 0 : 1)*dt/T*care*flutMehr('brut')*(b.home ? .75 : 1)*(g.S.winter && !kk(c).klima ? qDeep(c) >= 9 ? .8 : .4 : 1);
    if (larva){ const eat = broodCost(b.sp)*.5*v/.4; if (c.food < eat){ if (!vTopf(c,b,eat)){ b.hungry = true; continue; } } else nimm(c,eat); } b.hungry = false;   // nur Larven fressen
    b.t += v*(1+(b.home || qNah(c,b.i) ? qKr(c,'fertile') : 0)+qE(c,'r','b')*(g.S.winter ? 2 : 1)); if (b.t >= 1 && !b.car){ b.out = true; { const a = revAnt(c,b.sp,b.i); a.neu = a.geb = g.t; } c.st.born++; } }
  R.brood = R.brood.filter(b => !b.out);
  // Angriffe
  for (const u of R.inv) if (u.hp > 0) invStep(c,u,dt);
  R.inv = R.inv.filter(u => u.hp > 0 && !u.gone);
  const L = g.cfg.story; faStep(c,dt);
  for (let w; (w = waveAt(L,R.wave,R.wz)) && g.t >= fnZeit(c,w)-fnFrueh(c,w);){ R.wave++; spawnWave(c,w); }
  if (L.probe && !R.wave){ const P = L.probe; if (!R.probeT && rvPop(c,P.sp) >= P.ab && !R.solo){ R.probeT = g.t+30; toast('Zwei Ohrwürmer sind unterwegs. Noch 30 Sekunden.','danger'); alarm('soon'); } else if (R.probeT && g.t >= R.probeT){ R.wave++; spawnWave(c,{...P}); } }
  fnMerk(c); const nx = fnAn() ? null : waveAt(L,R.wave,R.wz);
  if (nx && !R.warned && nx.t-g.t < 30){ R.warned = true; toast('Angriff in '+sek(30)+' Sekunden: '+nx.n+' × '+(nx.n > 1 ? INSECTS[nx.k].pl : INSECTS[nx.k].n)+'.','danger'); alarm('soon'); }
  if (R.inv.length && view === 'surface' && !g.demo) alarm('nest', 6);   // solange Feinde im Nest sind, auch oben hörbar
  const H = L.herd || faHerde(c); if (H && g.t >= (R.herdT ?? H.t*REV.wt)){ R.herdN = (R.herdN || 0)+1; R.herdT = g.t+H.every*REV.wt; const n = H.n+(R.herdN >> 1), q = fnNest(c,'ladybug')[0], p = q || edgeSpot(c);
    for (let i=0;i<n;i++){ const b = addBug({k:'ladybug',T:R.herdN > 3 ? 1 : 0,x:p.x,y:p.y}); b.n = null; b.od = 9999; b.herd = true; if (q) b.raus = g.t+i*.3; } toast(n+' Marienkäfer fliegen zu deinen Blattläusen.','danger'); alarm('soon'); }
  if ((R.waveOn || R.marsch) && !R.inv.some(u => u.wave) && !g.bugs.some(b => b.wave && b.hp > 0)){ R.waveOn = R.marsch = false; R.waveOk = R.wave; fnVorbei(c); toast('Angriff überstanden!','good'); }
  if (L.boss && !R.boss && g.t >= bossT(L,R)-30 && !R.bossWarn){ R.bossWarn = true; toast('Der Boden zittert. '+bossN(L,R)+' kommt in '+sek(30)+' Sekunden!','danger'); alarm('soon'); }
  if (L.boss && !R.boss && g.t >= bossT(L,R)){ R.boss = true; const p = edgeSpot(c), K = kingOf(L,R);
    const bk = Math.max(.9,fnFaktor(c)); /* wie die Trupps: ein starkes Volk bekommt einen stärkeren Boss */ if (!K) g.spiders.push({x:p.x,y:p.y,a:0,hp:Math.round(REV.bossHp*bk),maxHp:Math.round(REV.bossHp*bk),cd:0,ph:0,lastBy:null,boss:true});
    else { const b = addBug({k:K.k, T:K.T, x:p.x, y:p.y}); Object.assign(b, {n:null, od:9999, raid:9999, wave:true, king:true, hp:Math.round(K.hp*bk), maxHp:Math.round(K.hp*bk)}); b.r *= 1.7; R.waveOn = true; R.escT = g.t; toast(K.n+' ist da!','danger'); alarm('now'); } }
  if ((L.king || L.kings) && R.boss && !R.bossK){ const K = kingOf(L,R);   // solange der Anführer lebt, ruft er Nachschub
    if (!R.inv.some(u => u.king) && !g.bugs.some(b => b.king && b.hp > 0)){ toast(K.n+' ist besiegt!','good'); sfx('thud',.7); R.kn = (R.kn || 0)+1; if (L.kings && R.kn < L.kings.length){ R.boss = R.bossWarn = false; R.bT = g.t+(L.pause || 90); } else R.bossK = true; }
    else if (g.t >= R.escT){ R.escT = g.t+K.every; spawnWave(c, {k:K.ek, n:K.en, T:K.T}); } }
  if (L.beetles && g.t >= (R.beetT ?? L.beetles.t) && g.spiders.filter(s => s.kind === 'beetle').length < 2){ R.beetT = g.t+L.beetles.every; const p = edgeSpot(c);
    g.spiders.push({kind:'beetle',x:p.x,y:p.y,a:rnd()*6,hp:TUNE.beetleHp,maxHp:TUNE.beetleHp,cd:0,ph:0,lastBy:null}); reveal(p.x,p.y,3); toast('Ein Laufkäfer plündert deine Futterstellen. Setze die Fahne auf ihn.','danger'); }
  if (heatOn() !== !!R.hot){ R.hot = heatOn(); toast(R.hot ? frostOn() ? 'Schneesturm! Draußen erfriert jede. Alle Sammlerinnen bleiben im Nest.' : 'Mittagshitze. Deine Sammlerinnen warten im Nest, nur die Silberameise läuft weiter.' : L.frost ? 'Der Sturm ist vorbei. Alle Sammlerinnen gehen wieder hinaus.' : 'Die Hitze lässt nach. Alle Sammlerinnen gehen wieder hinaus.', R.hot ? 'danger' : 'good'); }
  const duel = g.opts.mode === 'duel'; if (g.t-c.lastHit > 10 && !(duel && g.t > DUEL_ENG)) c.hp = Math.min(c.maxHp, c.hp+(duel ? .4 : 3)*dt);
  if (duel) duelStep(c,dt);
  gStep(c,dt); R.maxDeep = Math.max(R.maxDeep, qDeep(c));
}
function edgeSpot(c){ for (let k=0;k<60;k++){ const a = rnd()*6.283, x = c.x+Math.cos(a)*430, y = c.y+Math.sin(a)*430; if (drin(x,y,40) && !blockedR(x,y,20)) return {x,y}; } return {x:Math.min(G.x0+G.W-60,c.x+400), y:c.y}; }
function spawnWave(c,w){ if (elAn()) w = elWelle(c,w);
  if (!w.fest && fnTrupp(c,w)) return;   // fest: sofort vom Rand, nur im Testmenü
  const p = edgeSpot(c), R = c.rev; R.waveOn = true; R.warned = false;
  for (let i=0;i<w.n;i++){ const b = addBug({k:w.k, T:w.T, x:p.x, y:p.y}); b.x += (rnd()-.5)*50; b.y += (rnd()-.5)*50; if (blocked(b.x,b.y)){ b.x = p.x; b.y = p.y; } b.n = null; b.od = 9999; b.raid = 9999; b.wave = true; }
  toast((w.n > 1 ? w.n+' '+INSECTS[w.k].pl+' laufen' : 'Ein Angreifer läuft')+' auf dein Nest zu!','danger'); alarm('now');
}
function revGoal(g,c,goal){
  const R = c.rev;
  switch (goal.k){
    case 'rv': return [revArten(R.deck).filter(sp => rvReady(c,sp)).length, goal.v > 1 ? 'Reviere anlegen' : 'Revier anlegen'];
    case 'brut': case 'lager': return [zTiles(c,zoneId(c,goal.k)).length, (goal.k === 'brut' ? 'Brutstätte' : 'Futterlager')+' bauen (Blöcke)'];
    case 'deep': return [qDeep(c), 'Königin in Tiefe'];
    case 'honig': return [Math.floor(R.honig || 0), 'Honigtau ernten'];
    case 'lion': return [R.lionK ? 1 : 0, 'Riesen-Ameisenlöwen besiegen'];
    case 'boss': return G.cfg.story.kings ? [Math.min(R.kn || 0,goal.v), 'Zurückgekehrte Anführer besiegen'] : [R.bossK ? 1 : 0, 'Besiege: '+bossN(G.cfg.story,R)];
    case 'laub': case 'flut': case 'frost': case 'netze': return gZiel(c,goal);
    case 'duel': return DU.mo === 5 ? [0, 'Nest halten und das andere stürmen'] : DU.mo === 4 ? [0, ['','Nest aufbauen','Gegnerische Königin besiegen','Larven und Königin retten'][flutPh()]] : DU.mo > 1 ? [0, DU.mo === 2 ? 'Urei heimziehen und ausbrüten' : 'Krone drei Minuten halten'] : raubAn() ? [0, 'Splitter rauben'] : [0, 'Gegnerische Königin besiegen'];
    case 'waves': return [R.waveOk, 'Angriffe überstehen'];
  }
  return null;
}
// ---------- Speichern ----------
const packRev = c => { const R = c.rev, S = c.ants; return {deck:R.deck, task:R.task, auto:R.auto, q:R.q, eggT:r1(R.eggT), wz:R.wz, pr:Object.fromEntries(Object.entries(c.nest.pr).filter(([k,v]) => c.nest.rv[k] && v > 0).map(([k,v]) => [k,Math.round(v*100)/100])), wave:R.wave, probeT:R.probeT ? r1(R.probeT) : undefined, waveOk:R.waveOk, waveOn:!!R.waveOn, marsch:!!R.marsch, kraft:r1(R.kraft || 0), ruheT:R.ruheT ? r1(R.ruheT) : undefined, tn:R.tn, feig:R.feig ? 1 : undefined, warned:!!R.warned, boss:R.boss, moved:!!R.moved, tut:R.tut || 0, mix:R.mix, garten:r1(R.garten || 0), saat:r1(R.saat || 0), honig:r1(R.honig || 0), lionK:!!R.lionK, herdT:R.herdT, herdN:R.herdN || 0, bossWarn:!!R.bossWarn, bossK:!!R.bossK, kn:R.kn || 0, bT:R.bT, gb:gbPack(R.gb), escT:R.escT, beetT:R.beetT, hot:!!R.hot,
  qf:r1(R.qf), solo:R.solo || undefined, frei:R.frei === undefined ? undefined : r1(R.frei), duft:duSauber(R.duft), lv:R.lv, ups:Object.fromEntries(Object.entries(R.ups).map(([k,u]) => [k,{n:u.n, weg:u.da, da:u.da}])), hug:c.nest.hug || 0, qst:R.qst || 1, drop:[...R.drop.map(d => [d.i,r1(d.f),r1(d.ch)]), ...S.filter(a => a.job && a.inn && (a.load === 'food' || (a.job.k === 'beute' && a.job.p))).map(a => [a.inn.i, r1(a.job.amt || 0), r1(a.job.ch || 0)])],
  fit:String.fromCharCode(...c.nest.fit.map(v => 48+v)), rv:String.fromCharCode(...c.nest.rv.map(v => 48+v)), brood:R.brood.map(b => [R.deck.indexOf(b.sp), Math.round(b.t*1000)/1000, b.home?1:0, b.i, b.hp === undefined ? null : r1(b.hp), b.flu?1:0]),
  inv:R.inv.map(u => [u.k,u.T,r1(u.hp),u.maxHp,u.wave?1:0,u.inn.i,r1(u.loot),u.king?1:0,u.brut?1:0,u.fz || '',r1(u.chB || 0),faBits(u),u.larve ? [R.deck.indexOf(u.larve.sp),r1(u.larve.t)] : 0]), a:S.map(a => [R.deck.indexOf(a.sp), a.inn ? a.inn.i : -1, a.no%2, a.gast?1:0, r1(a.bauch || 0)])}; };
function unpackRev(c,s){
  c.rev = {...s, inv:s.inv.map(u => ({k:u[0],T:u[1],hp:u[2],maxHp:u[3],wave:!!u[4],inn:{i:u[5],j:u[5],t:1},loot:u[6],king:!!u[7],brut:!!u[8],fz:u[9] || '',chB:u[10] || 0,cd:0,ph:0,stun:0,ven:0,...faAusBits(u[11]),larve:u[12] && s.deck[u[12][0]] ? {sp:s.deck[u[12][0]],t:u[12][1]} : null})), brood:s.brood.map(b => ({sp:s.deck[b[0]],t:b[1],home:!!b[2],i:b[3],hp:b[4] ?? undefined,flu:!!b[5],car:null})), mv:1, maxDeep:0};
  c.qe = c.isPlayer && !G.opts.zl ? qeVon(c.qKey) : '';
  const N = c.nest, R = c.rev, u8 = t => Uint8Array.from(t, ch => ch.charCodeAt(0)-48); for (const k of ['rv','a','fit','hug','pr']) delete R[k];
  N.rv = u8(s.rv); N.pr = {}; if (s.pr && typeof s.pr === 'object') for (const k in s.pr) if (N.rv[+k] && s.pr[k] > 0) N.pr[+k] = Math.min(BAU.zeit-.1,+s.pr[k] || 0); N.hug = s.hug ?? N.dug; c.fl = c.rvc = c.dj = c.hof = null;
  R.mix = s.mix; R.lv = s.lv || {}; R.ups = s.ups || {}; R.drop = (s.drop || []).map(d => ({i:d[0], f:d[1], ch:d[2], t:G ? G.t : 0, a:null})); R.qf = s.qf ?? c.food; R.duft = duSauber(s.duft);
  if (s.fit) N.fit = u8(s.fit); else {   // Stand von vor dem neuen Nest: Reviere der Kämpferinnen und das Lager bleiben fertig stehen, die übrigen Räume werden freie Fläche
    N.fit = new Uint8Array(NW*NH); for (let i=0;i<N.rv.length;i++) if (N.rv[i]){ if (!isR(s.deck[N.rv[i]-1])) N.rv[i] = 0; else if (N.t[i] === 0) N.fit[i] = 1; else N.rv[i] = 0; }
    c.chambers.forEach((ch,k) => { if (k && ch && ch.type === 'store' && ch.gx !== undefined) for (let y=ch.gy;y<ch.gy+2;y++) for (let x=ch.gx;x<ch.gx+2;x++){ N.rv[nIdx(x,y)] = LAGER; N.fit[nIdx(x,y)] = 1; } }); c.chambers = c.chambers.slice(0,1); c.digSlot = -1; if (c.mat) c.mat.soil = 0;
  }
  c.ants.forEach((a,k) => { const r = s.a[k]; a.sp = s.deck[r[0]]; a.no = r[2]; a.inn = r[1] >= 0 ? {i:r[1],j:r[1],t:1} : null; a.load = null; a.job = null; a.bauch = r[4] || 0; if (r[3]) a.dead = a.geht = true; revTask(a); }); c.ants = c.ants.filter(a => !a.dead);
  antNo = 1000; faUnpackRev(c);
}
