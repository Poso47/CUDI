# Umbau auf 3D: vollständige Liste (27.12.)
Auftrag des Nutzers: „Das ganze Spiel soll in 3D sein“, „freie Kamera Bewegung“, „Auch das Nest“, „Riesen Projekt Umstellung bzw. Upgrade“, „Es darf nichts vergessen werden“, „In dem Stil vom Spiel“.
Zahlen aus dem Code gezogen, nicht geschätzt. Ein Punkt gilt erst als fertig, wenn er im Spiel läuft, getestet ist und der Nutzer das Bild gesehen hat. Kommt etwas Neues ins Spiel, kommt es auch hier hinein.

## Grundregeln
- Spielregeln, Werte, Karten, Level, Spielstände bleiben, wie sie sind. Nur Darstellung, Kamera und Bedienung ändern sich, dazu Wege um Hindernisse.
- Echte Körper mit Tuschelinie, flachen Farben, einem harten Schatten. Richtige Größen (`LEITFADEN.md`). Bestätigte Entwürfe (Aussehen der Tiere, Königinnen, Hügel, Räume) werden übernommen, nicht neu erfunden.
- Das alte Bild bleibt als Ersatz, bis die 3D-Fassung alles kann, und danach für Geräte ohne WebGL.
- Umgebaut wird Stück für Stück. Das Testspiel bleibt nach jedem Schritt spielbar.

## A. Technik
- [ ] Spielbare Probe im Testmenü (Wiese und Nest), auf seinem Handy messen
- [ ] Zeichner für viele Tiere und Dinge zugleich, Einzelheiten nach Entfernung, Stufen für schwache Geräte
- [ ] Freie Kamera: schieben, drehen, neigen, zoomen; Grenze = entdecktes Gebiet; nichts verdeckt die Sicht dauerhaft
- [ ] Tippen in 3D: Tiere, Futter, Nester, Boden, Räume
- [ ] Unbekanntes als dunkle Erde, wird sichtbar aufgedeckt
- [ ] Wege um Hindernisse, Klettern über Steine und Hügel
- [ ] Akku und Hitze, Kontextverlust, Handy, Tablet, Computer, Hoch- und Querformat

## B. Draußen
- [ ] 11 Landschaften: Mischwald, Blumenwiese, Wüste, Dschungel, Sumpf, Vulkanland, Pilzhöhle, Herbstwald, Flussufer, Frostland, Weltenbaum, samt Übergängen
- [ ] Sondergebiete der Karten: Silber, Garten, Seide, Gift, Sonne, Stern
- [ ] Hochebenen, Felskanten, Flüsse, Seen, Meere, Inseln, Kontinente
- [ ] Übers Wasser: lebende Brücke, Ameisenfloß, Blattboot, Eis im Winter
- [ ] 8 Futterarten: Pilze, Nüsse, Beeren, Ähren, Blattläuse, Apfel, Kadaver, Fallobst, je voll, angefressen, Rest
- [ ] Ameisenhügel je Königin und Wachstum, überwachsener alter Hügel
- [ ] Nester der 20 Gegner, Trichter des Ameisenlöwen, Spinnennetze, Lava, Tümpel
- [ ] Duftspuren, Angriffsfahne, Sammelpunkt, Kraftbereiche, Beschriftungen, Lebensbalken
- [ ] Wetter und Zeit: Tag, Nacht, vier Jahreszeiten, Regen, Hitze, Schneesturm, Laubfall, Hochwasser

- [ ] Veränderliche Umwelt: Blitz, Ast, Feuer, Asche, Nachwachsen (in der Probe) und die bestätigten Ideen 1 bis 23 aus `LEITFADEN.md`

## C. Lebewesen
- [ ] 25 Ameisenarten (20 und 5 Verteidigerinnen), 5 Stufen
- [ ] 50 gezähmte Insekten (10 Familien × 5), 5 Stufen
- [ ] 16 Mutationen, alle Kreuzungen aus dem Erbgut, Erbstücke
- [ ] 19 Gegnerarten und Ameisenlöwe, Spinnen, Anführer, Bosse
- [ ] 15 Königinnen (3D-Modelle vorhanden), 5 Stufen; Mangrovenkönigin nur nach seinem Ja
- [ ] Ei, drei Larvenstufen, Puppe, unbekannte Larven
- [ ] Bewegungen: gehen, tragen, graben, füttern, putzen, kämpfen, sterben, fliegen, klettern; Verletzungen und Blut
- [ ] Kräfte und Gnadenstöße jeder Art

## D. Nest
- [ ] Erde, Stein als Ganzes, Wurzeln, Aufbrechen mit Bewegung
- [ ] Graben, Bauen, Baustellen, Vergrößern, Auflösen, Umziehen
- [ ] Königskammer, Brutstätte, Futterlager, Reviere jeder Art mit eigenem Biom in 5 Stufen, Mutation und Kreuzung im Raum
- [ ] Eindringlinge im Nest, Fallen, Wachen, versteckte Eier
- [ ] Wasser im Nest (Hochwasser), Nest des Gegners

## E. Modi
- [ ] Geschichte (50 Level), Film und Übergang ins Spiel, Geist der Mutter
- [ ] Freies Spiel, Übungsnest, Unendlichkeit mit Tochternestern und Ereignissen
- [ ] Normales Duell, Splitterraub, Urei, Kronenjagd, Hochwasser, Belagerung, samt Mitte und Baumeister
- [ ] Killcams (sind 3D): Übergang aus dem laufenden Kampf

## F. Alles andere Sichtbare
- [ ] Lobby, Levelkarte, Vorbereitung, Karten, Zucht, Königin, Killcams, Schatzkammer, Aufgaben, Freunde, Duell, Duelldeck, Mehr, Unendlichkeit, Freies Spiel, Dein Volk, Erfolge, Anleitung
- [ ] Karten zeigen die 3D-Modelle, Insektenbuch, Pakete öffnen
- [ ] Bedienfeld, Tipps, kleine Karte, Endfenster, Pause
- [ ] Teamwahl, Kokonwahl, Filme (3D aus Blender, vorhanden)
- [ ] Später genauso: Bienen und Spinnen

## G. Prüfen
- [ ] Alle 48 Tests und Duelltests auf die 3D-Ansicht erweitern, Rundgang mit Bildern je Landschaft
- [ ] Tempo auf seinem Handy, Größe der Spieldatei
- [ ] Jedes Tier in jedem System (`PLAN.md`)

## Reihenfolge ○
1. Probe. 2. Draußen (Wiese, dann alle Landschaften und Wasser). 3. Tiere. 4. Nest. 5. Modi. 6. Menüs und Karten.

## Biome im Nest (Auftrag 27.12.)
Bauweise (`tools/entwurf-3d/raum.js`): geformte Höhle mit Boden, Rand aus dem Material des Bioms, Auslaufen in die Erde, Bewegung je Stufe. Skizze ✔ `vorlagen/nest3d2/reviere.mp4`.
- [x] Bauweise bestätigt (27.12.) · [ ] in die Probe eingebaut und auf dem Handy gemessen
- [ ] Physik für alles, was sich bewegt oder gebaut wird: fünf Vorlagen (Fäden, Schüttgut, schwere Dinge, Pflanzen und Wetter, weiche Körper), jede mindestens 9 von 10, dann sparsam auf jedes Revier, Lager, Brutstätte, Tier, Wetter, Mutation und Kreuzung und in jedem Modus
- [ ] Seide als eigener Baustein mit Physik (`tools/entwurf-3d/seide.js`): gebaut und in der Weberameise, wartet auf Ja ○; später Spinnen, Mutierte, Kreuzungen
- [ ] Königin, Lager, Brutstätte und Gang in derselben Bauweise · [ ] Hügel und Eingang, 15 Betten, Feindnester
- [ ] 16 Mutationen: ein Merkmal wächst durch den Raum

67 Räume mit ihren bestätigten Stufen ([x] = Skizze in der neuen Bauweise fertig):
- [ ] Feuerameise: Krümelhügel → Hügel wächst → harte Kruste → dicke Platten → Hügel füllt den Raum
- [ ] Gemeine Wespe: Papiernest → zweite Hülle → Muschelmuster → Waben in Etagen → Nest füllt den Raum
- [ ] Schildkrötenameise: lebende Tür → Tür mit Rand → Rückenplatten → Seitenplatten → Raum wird zum Panzer
- [ ] Hirschkäfer: Eiche mit Baumsaft → Saft fließt stärker → erster Bernstein → Adern aus Bernstein → Bernsteinhalle
- [ ] Wanderameise: Biwak → Ameisenketten → lebende Brücke → lebende Säulen → Wände aus Schwestern
- [ ] Orchideenmantis: Orchideenwand → Blüten gehen auf → Riesenblüten → Blätter schließen ein → in einer Riesenblüte
- [ ] Patronenameise: Brettwurzeln → Wurzeln verflechten → Wurzeltor treibt aus → Herz des Urwaldbaums → Herz blüht auf
- [ ] Blaue Rucksacktermite: kleine Kristalle → Kristallader → Druse öffnet sich → Kristallsäulen → Raum wird zur Druse
- [ ] Tarantulafalke: Wüstenhöhle → Sandsteinwellen → Felsbogen → Wüstenrosen → Schlucht im Abendrot
- [ ] Nashornschabe: Eukalyptusrinde → Rinde schält sich → bunte Rinde → Regenbogenstämme → unter den Wipfeln
- [ ] Riesenohrwurm: Vulkansäulen → Risse glühen → Lavaadern → Lavafall → im Vulkankrater
- [ ] Riesenweta: Silberfarn → Farnspiralen → Riesenspirale → Riesenfarne → Leuchthöhle
- [ ] Picasso-Wanze: Hibiskusblüten → Blüten wachsen → Riesenblüten → erstes Mosaik → Raum ist Mosaik
- [ ] Fühlerkäfer: fremdes Nest → erste Pilze → Pilzgarten → Riesenpilze → Pilzpalast
- [ ] Teufelsblume: Savannenbusch → Baum keimt → Baum wächst → Affenbrotbaum → Baum blüht am Abend
- [ ] Teuflischer Eisenkäfer: Eichenrinde → Rinde wird Stein → Erzadern → Achatscheibe → versteinerter Baum
- [ ] Giraffen-Hirschkäfer: Würgefeige → dicke Wurzeln → Wurzelbrücke → Wurzelbögen → Wurzelkathedrale
- [ ] Glutwespe (Kreuzung): verkohltes Papier → Glut bricht auf → Flammen steigen → kleine Sonne → Nest wird zur Sonne
- [ ] Schattenfächer (Kreuzung): Nachtlaub → Augen öffnen sich → Nachtfalter → das große Auge → Mondfinsternis
- [x] Rote Waldameise: Nadelhügel → Hügel wächst → Hügel über den Zweigen → hoher Nadelbau → Hügel füllt den Raum
- [x] Rossameise: Holzgänge → erste Säule → zwei Säulen → drei Säulen → Säulenhalle
- [ ] Feldwespe: kleine Wabe → Wabe wächst → große Wabe → schwere Wabe → Riesenwabe
- [ ] Bodentermite: zerfressenes Holz → Stumpf wächst → breiter Stumpf → dicker Stumpf → Riesenstumpf
- [ ] Nasentermite: Kartonwand → Kartonnest → Nest wächst → großes Nest → Nest füllt den Raum
- [ ] Deutsche Schabe: Holzritzen → erster Baumpilz → zwei Pilze → drei Pilze → Pilzwand
- [ ] Waldschabe: Buchenlaub → größeres Laub → Laub deckt zu → dichtes Laubdach → Riesenlaub
- [ ] Gemeiner Ohrwurm: Steinfugen → größere Steine → Moospolster → Steinblöcke → Felswand mit Moos
- [ ] Gebüsch-Ohrwurm: dichtes Gebüsch → erste Rosen → mehr Rosen → große Rosen → Rosenbusch
- [ ] Grashüpfer: Wiesengras → Margeriten → Blumen wachsen → hohe Blumen → Blumenwald
- [ ] Heupferd: hohe Stauden → eine Brennnessel → zwei Nesseln → drei Nesseln → Nesselwald
- [ ] Feuerwanze: Lindenblätter → Blätter wachsen → ein großes Blatt → zwei große Blätter → Riesenblätter
- [ ] Streifenwanze: Doldenblüten → große Dolde → zwei Dolden → drei Dolden → Doldendach
- [ ] Großer Bombardierkäfer: Kreidefels → ein Ammonit → zwei Ammoniten → drei Ammoniten → Fossilienwand
- [ ] Kleiner Bombardierkäfer: Ackerschollen → erster Mohn → Kornblume dazu → hoher Mohn → Mohnfeld
- [ ] Europäische Mantis: Trockenrasen → erster Lavendel → Lavendel wächst → hoher Lavendel → Lavendelfeld
- [ ] Chinesische Mantis: Ginkgolaub → Laub wächst → großes Ginkgoblatt → zwei große Blätter → Riesenlaub
- [ ] Staubkäfer: Flugsand → Silbergras → zwei Büschel → hohes Gras → Dünengras
- [ ] Totenkäfer: Tropfsteinhöhle → Zapfen wachsen → große Zapfen → dichte Zapfen → Zapfen treffen sich
- [ ] Balkenschröter: Buchenholz → Pilzring → zwei Ringe → drei Ringe → großes Ringmuster
- [ ] Kopfhornschröter: Fraßgänge → Gangmuster → Muster wächst → zwei Muster → Musterwand
- [x] Weberameise: Blätterwand → zwei Blätter gebogen → mit Seide genäht → Blattkugel → großer Blattpalast
- [x] Treiberameise: rote Erde → Erdtor → zwei Erdschichten → Ameisen bauen mit → lebendes Erdtor
- [ ] Goldene Dornameise: goldener Sand → Sandring mit Zacken → zwei Ringe → Zackenkranz → goldene Dornenkrone
- [ ] Schnappkieferameise: morsches Holz → Holz splittert → Splitter wachsen → Holz wird zur Falle → Falle schnappt zu
- [ ] Hornisse: hohle Eiche → zwei Etagen → drei Etagen → vier Etagen → Etagenturm
- [ ] Kompasstermite: schmale Burg → zwei Türme → drei Türme → vier Türme → Turmstadt
- [ ] Fauchschabe: Rinde am Stamm → Rindenschild → zwei Lagen → drei Lagen → Panzer aus Rinde
- [ ] Zweipunkt-Ohrwurm: Bergschiefer → Schieferstufen → höhere Stufen → Schiefertreppe → Schlucht aus Stufen
- [ ] Blaue Ödlandschrecke: steiniger Boden → Steinfächer → Fächer wächst → blauer Innenfächer → großer Doppelfächer
- [ ] Ritterwanze: warmer Fels → Fels reißt auf → Spalt blüht → Spalt wird breit → blühende Schlucht
- [ ] Afrikanischer Bombardier: Trockenschlamm → Schlammhügel → Hügel spuckt → drei Vulkane → Vulkane brechen aus
- [ ] Geistermantis: welke Blätter → ein Geisterblatt → drei Blätter → Blattmantel → Mantel deckt alles
- [ ] Blauer Wüstenkäfer: Kaktusholz → Kugelkaktus → Kaktus wächst → drei blaue Blüten → Riesenkaktus
- [ ] Speerspringer (Kreuzung): Speergras → Speere wachsen → mehr Speere → Speerwall → Speere kreuzen sich
- [ ] Bulldoggenameise: Kieshügel → Kies ballt sich → Kiefer aus Stein → Augen gehen auf → Steinkopf erwacht
- [ ] Riesenhornisse: Nest an Wurzeln → Nest ballt sich → erste Flügel → vier Flügel → Nest erwacht
- [ ] Kriegstermite: Burg mit Kammern → Pilzgarten → Garten quillt auf → Pilze schießen hoch → Garten lebt
- [ ] Grüne Bananenschabe: Bananenblätter → Blütenknospe → Knospe öffnet sich → Blüte geht auf → volle Bananenblüte
- [ ] Sandohrwurm: Strandsand → Sand hebt sich → Sandwelle → zwei Wellen → Welle bricht
- [ ] Wüstenheuschrecke: Wanderdünen → erste Schwestern → Schwarm sammelt sich → Schwarm kreist → Wirbel aus Flügeln
- [ ] Rote Mordwanze: Distelhang → Ranken wachsen → Ranken krümmen sich → Ranken greifen → Ranken fangen
- [ ] Asiatischer Bombardier: Uferschlamm → Knospe am Wasser → Seerose öffnet sich → Seerose blüht → Riesenseerose
- [ ] Juwelen-Rüsselkäfer: Blätterdach → Blätter richten sich auf → Federn wachsen → Federrad → Pfauenrad
- [ ] Regenbogen-Hirschkäfer: weißes Holz → ein Regenbogenpilz → zwei Pilze → Pilze schwingen → voller Regenbogen
- [ ] Kristallzange (Kreuzung): Kristalle im Stein → erste Kristallbögen → Zange formt sich → Zange wächst hoch → Zange schließt sich
- [ ] Geweihameise (Kreuzung): Jahresringe → Geweih sprießt → Äste verzweigen sich → Geweih treibt aus → Geweihbaum blüht
- [ ] Maskenpanzer (Kreuzung): Augensteine → zwei Augen → Augen erwachen → Gesicht aus Stein → Maske lebt
