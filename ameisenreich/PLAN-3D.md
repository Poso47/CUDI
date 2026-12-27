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
- [ ] Skizzen bestätigt: 4 Kämpferinnen, Königin, Lager, Brutstätte, Gang (`vorlagen/nest3d/`)
- [ ] in die Probe eingebaut, Bilder je Sekunde auf dem Handy geprüft
- [ ] 7 weitere Kämpferinnen · 50 gezähmte Arten · 6 Kreuzungen · 16 Mutationen
- [ ] je 5 Stufen · 15 Betten der Königinnen · Hügel und Eingang je Königin · Feindnester
