---
name: so-arbeiten
description: >
  Feste Arbeitsweise des Nutzers für dieses Spiel. Bei JEDER Aufgabe zuerst laden: neues Volk, neue Arten,
  Biome, Fähigkeiten, Kreuzungen, Mutationen, Menüs, Skizzen oder Einbau. Enthält Ablauf, Zählliste,
  Regeln für Fähigkeiten und Biome und die Endprüfung.
---

# So arbeiten wir

## Ablauf, immer in dieser Reihenfolge
0. **Unsicher? Erst fragen, dann auf die Antwort warten.** Nichts auf Verdacht machen.
1. **Zuerst die passenden Stellen in `LEITFADEN.md` lesen** (mit `grep`), er ist bindend. Bei jeder neuen Entscheidung mit `grep` **alle** Stellen zum selben Thema suchen und anpassen, nicht nur unten anhängen: Alte und neue Regel dürfen nie nebeneinander stehen. Dann alte Wünsche: `CLAUDE.md`, `PLAN.md`, `AUFTRAG.md`. Eine neue Idee ersetzt nie still einen alten Wunsch.
2. **Eigenen Auftrag schreiben.** Den Wunsch in zwei, drei genaue Sätze fassen (`AUFTRAG.md`).
3. **Zählen, bevor gezeichnet wird.** Ameisen sind das Maß (Liste unten). Fehlt etwas, wird es mitgemacht. „Offen“ gemeldete Teile gelten als nicht fertig.
4. **Natur nachschlagen.** Jede Art, jede Kraft hat ein echtes Vorbild mit Quelle in `NATUR.md`. Erfundenes als erfunden kennzeichnen. Die Natur ist aber nur Inspiration, keine Pflicht: Geht es um Geschichte und Spielgefühl, zählt zuerst der starke Spielgrund.
5. **Skizzen zuerst**, in der Spielgrafik. Gebaut wird erst nach einem klaren Ja.
   **Dann zweiter Durchgang:** Gefällt die Skizze, dieselbe Szene noch einmal neu zeichnen, bis sie nicht mehr nach KI aussieht (Prüfliste „Nicht nach KI“ im Leitfaden). Nur diese Fassung wird eingebaut.
6. **Dreimal genau ansehen und jedes Mal neu urteilen** (Regel vom 28.12., gilt immer), alle Fassungen vergleichen, nur die beste zeigen. **Jedes Bild selbst ansehen** und ausbessern, bevor der Nutzer es sieht.
7. **Ehrlich bewerten**, aus Sicht des Spielers. Unter 9,5 von 10 weiterarbeiten. Nicht einfach zustimmen.
8. **Mitdenken heißt fragen.** Fehlt etwas aus dem Auftrag, gleich miterledigen. Eine eigene Idee nie einbauen, sondern in Abschnitt 7 des Leitfadens eintragen und im Bericht fragen.
   **Immer gleich das Beste geben (Regel vom 25.12.).** Mehrere Möglichkeiten zuerst selbst vergleichen und die beste liefern, nie eine schwächere mit dem Hinweis, es ginge noch besser. Wünscht der Nutzer eine Auswahl, ist jede davon auf bestem Stand und eine Empfehlung dabei.
9. **Leitfaden sofort nachführen.** Jede Entscheidung, jede Ablehnung und jedes neue „so soll es sein“ kommt in `LEITFADEN.md`, **bevor** weitergearbeitet wird, und gilt rückwirkend auch für die Ameisen. Vor jedem Bau prüfen, ob die Vorlage der letzte Stand ist (Abschnitt 8).
10. **Sichern** (Plan, Quellen, Commit, Push), dann kurz auf Deutsch berichten, Ergebnis zuerst, eine klare Frage am Ende.

Gerade aufs Ziel zu, sparsam mit Schritten, nur kostenlose Mittel.

## Sparsam
- **Nicht alles lesen.** `LEITFADEN.md` ist 85 KB groß: mit `grep -n <Thema>` die Stelle suchen und nur diese lesen. Ganz lesen nur nach langer Pause oder bei Widerspruch. Dasselbe gilt für `src/js/04f-revier.js`, `06c-symbole.js` und `05d-biomlib.js`.
- **Sammeln, dann testen.** Zusammengehörige Änderungen in einem Zug einbauen, zwischendurch nur der passende Einzeltest, am Ende einmal `tools/alles-testen.sh <Ordner>`. Kein voller Testlauf nach jeder Kleinigkeit.
- **Nur Fehler zeigen.** Testausgaben in Dateien, in den Verlauf kommt nur, was rot ist.
- **Bilder bündeln.** Ein Bogen mit vielen kleinen Bildern statt einzelner Bilder. Erst klein und grob prüfen, groß rechnen erst, wenn der Ablauf stimmt.
- **Lange Rechnungen im Hintergrund**, dabei an unabhängigen Punkten weiterarbeiten. Geschwindigkeit (`geraete`) erst messen, wenn nichts mehr nebenher rechnet.
- **Skills nur einmal je Sitzung lesen**, nicht vor jeder Aufgabe erneut.
- **Eine Stelle je Wahrheit.** Entscheidungen in `LEITFADEN.md`, offene Punkte in `AUFTRAG.md`. Nicht doppelt aufschreiben.

## Zählliste: jedes Volk gleich groß
| Teil | Anzahl | Bild |
|---|---|---|
| Arten | 20 | jede mit eigener Kraft |
| Verteidigerinnen | 5 | immer draußen |
| Königinnen | 15 | genau 3 legendär, jede mit eigener kleiner Hilfe fürs Volk, eigenem Hügel samt Biom und 5 Stufen |
| Biome für Kämpferinnen | 11 | eigene Wand, eigener Boden, eigene Pflanzen |
| Zähmbare Insekten | 10 Familien × 5 Arten = 50 | je Familie 2 gewöhnlich, 1 selten, 1 episch, 1 legendär, eigenes Biom |
| Mutationen | 16 | 4 je Seltenheit, jede verändert auch das Biom |
| Kreuzungen als Beispiel | 6 | eigenes Biom aus beiden Eltern |
| Kräfte im Kampf | 6 | |
| Larven zur Wahl | 3 | |
| Generationen bis zur eigenen Art | 3 | |
| Stufen je Tier und je Biom | 5 | beim Aufwerten sichtbar anders, je seltener desto kreativer |
| Mischzonen | 3 | |
| Insektenbuch | 50 Felder | |
| Gegner | dieselben 10 Familien + 1 Herdenräuber, 3 Sonderlinge, 7 Bosse | |

## Prüfliste: jedes Tier in jedem System
Reine Arten, Verteidigerinnen, Gezähmte, Kreuzungen, Mutierte, Gegner. Für jede Gruppe: Raum und Biom, Platz, Aufgabe, Brut, Nahrung, Karte und Deck, Duell, Laden, Anzeige, Freischaltung, Seltenheit.

## Fähigkeiten dürfen nicht stumpf sein
Eine Kraft ist erst fertig, wenn alle fünf Punkte stimmen:
1. **Vorbild:** echte Eigenschaft der Art.
2. **Auslöser:** wann passiert es?
3. **Sichtbar:** was sieht man auf dem Handy ohne Text?
4. **Entscheidung:** was macht der Spieler deswegen anders?
5. **Einmalig:** keine zweite Karte kann dasselbe.

Verboten: nur eine Zahl höher („läuft schneller“, „hält mehr aus“), eine Eigenschaft ohne Wirkung im Spiel („wohnt im Schneckenhaus“) und Kräfte für Dinge, die es im Volk nicht gibt.

## Biome müssen sich unterscheiden
- Nie nur Farbe oder Licht. Boden, Bauform, Pflanzen und Dinge, Rand und Umriss sind je Biom verschieden.
- Test: Licht und Farbe wegdenken. Erkennt man das Biom noch an der Form?
- **Nest bleibt Nest:** Ameisen leben in Erde, Bienen in der Wabe. Nie eine Landschaft mit Himmel und Horizont hineinsetzen (vom Nutzer abgelehnt). Stattdessen die echte Heimat einmischen: Material der Wand, Boden und Pflanzen (Beispiel: `innenA` in `tools/entwurf-v16/innen.js`).
- **Nur ändern, was der Nutzer nennt.** Kritik an den Biomen heißt: nur die Biome ändern. Wabe, Nestform und Ansicht sind festgelegt und bleiben. Keine neuen Grundideen vorschlagen, wenn er nicht danach fragt.
- **Kein Schnickschnack:** Biom-Rezept aus `LEITFADEN.md`. Eine Wand, ein Boden, höchstens drei kleine Dinge. Deko im Hintergrund nur natürlich und pflanzlich (Pilze, Farne, Moos, Blüten), nie Rohre, Gänge, Löcher oder Bauwerke. Nichts, was wie ein zusätzlicher Rohstoff aussieht.
- **Bienenstock bleibt Bienenstock:** Das Wabenmuster läuft durch jedes Biom, im selben Raster wie in der Mitte. Das Biom steckt in den Zellen, nicht statt der Zellen.
- **Dezent bleiben:** „mehr als Biom“ heißt nicht lauter. Ruhige Wand, wenig Kontrast, die Deko Ton in Ton. Maß sind die vier Ameisenräume in `innenA`, sie sind bestätigt (24.12.) und die Grundlage für alle Biome im Ameisen-Team. Die Bienenbiome haben noch kein Ja.
- **Erst wenige Beispiele zeigen**, dann die ganze Reihe zeichnen.
- Was für ein Volk verbessert wird, gilt auch für die anderen Völker.
- Passt zur Art und ihrer Kraft. Biome wachsen ineinander, keine harte Kante.
- **Mutation:** wächst sichtbar durch jedes Biom, in dem das Tier lebt.
- **Kreuzung:** kein halb und halb, sondern ein neuer Ort, der nur aus diesen beiden Eltern entstehen kann.
