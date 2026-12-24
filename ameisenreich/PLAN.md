# Arbeitsplan Ameisenreich: Karten, Zucht, seltene Gegner

Stand: Konzept, noch nicht im Spiel. Zahlen sind Startwerte und werden beim Testen angepasst.

## Vom Auftraggeber festgelegt
- Alles läuft über die Welt: Königin antippen = brüten, Bausymbol = bauen, Ameisen laufen sichtbar hin, Fertiges ist antippbar.
- Karten sammeln und aufwerten. Bekannte Karten kommen öfter als neue. Episch und Legendär sind sehr selten.
- Jede Art hat eine eigene Fähigkeit.
- Deutlich mehr Ameisen, Insekten und Unterarten. Seltene Gegner mit seltenerer Beute.
- Insekten frei züchten und kreuzen, ohne feste Rezepte. Daraus entstehen neue Karten.
- Vorschläge A bis D angenommen: Kokon, Riesengegner, Kombinationen, leuchtende Nacht.
- Strategie und Zucht laufen Hand in Hand, keines ist nur Beiwerk.
- Zucht braucht Regeln: Grenzen beim Kreuzen, Erfolgsquote (seltener und stärker = schwerer), Werte passen sich geregelt an.
- Shop und Duell gegen Freunde sind gebaut (v14). Offen: Aufladen mit echtem Geld, Belohnung für eingeladene Freunde, Tauschen (brauchen Anbieter, Server und Entscheidung).
- Spielwährung: mit echtem Geld aufladbar, zusätzlich verdient man sie beim Aufleveln, durch Missionen und Einladen von Freunden. Wird erst ausgearbeitet, wenn das Spiel steht.

## Fundament (zuerst, alles Weitere baut darauf auf)
1. **Erbgut für jedes Tier**: 14 Gene, je 2 Anlagen (Mutter, Vater). Auch die festen Arten sind nur ein Erbgut. Ein Zeichner für alle. Prototyp: `tools/zucht/gen-prototyp.js`.
2. **Art pro Ameise statt pro Volk**: bisher gehört ein ganzes Volk zu einer Art.
3. **Sammlung** als eigener Speicher: Karten-ID, Stufe, Anzahl, Herkunft, Züchtername.
4. **Beutetabellen als Daten**: Gegner-Seltenheit bestimmt Karten- und Gen-Beute.
5. **Währungsbuch**: jede Einnahme und Ausgabe mit Grund, damit der Shop später sauber andockt.
6. **Spielstand mit Versionsnummer** und Umzug alter Stände.
7. **Zufall mit Startwert**, damit Kämpfe und Züchtungen nachprüfbar sind (Mehrspieler).

## Seltenheit (berechnet mit `tools/zucht/seltenheit.py`)
| Gegner | Auftreten | Episch | Legendär |
|---|---|---|---|
| Gewöhnlich | 90 % | 2 % | 0,3 % |
| Selten | 8 % | 6 % | 1 % |
| Episch | 1,8 % | 25 % | 5 % |
| Legendär | 0,2 % | 75 % | 25 % |

Sonst: Chance auf eine neue gewöhnliche oder seltene Karte 45 % sinkend auf 15 %, sonst eine bekannte.
Pechschutz: episch spätestens nach 75, legendär spätestens nach 250 Siegen.

## Arten
- Ameisen 20 → 40. Neu: Getreideameise, Springameise, Explodierende Ameise, Riesenameise, Marodeurameise, Pharaoameise, Rasenameise, Rote Gartenameise, Blutrote Raubameise, Amazonenameise, Verrückte Ameise, Akrobatenameise, Akazienameise, Großaugenameise, Stachel-Blattschneiderin, Dinoponera, Zwerg-Fallenkieferameise, Eichelameise, Glänzendschwarze Holzameise, Draculaameise.
- Königinnen 7 → 12.
- Insekten 10 → 20 Familien mit je 3 Unterarten. Neu: Marienkäfer, Nashornkäfer, Mistkäfer, Leuchtkäfer, Grille, Hummel, Hornisse, Libelle, Raubwanze, Stabschrecke.
- Beispiel Unterarten: Europäische Gottesanbeterin (gewöhnlich), Orchideenmantis (episch), Teufelsblume (legendär).

## Zucht
Eltern wählen → Aufzucht (Futter, Wärme, Duft) → 6 Larven → auslesen und weiterkreuzen → nach 3 Generationen stabile eigene Art mit Name, Karte, Stammbaum und Teilen-Code.
- Versteckte Anlagen: Horn, Flügel und Dornen zeigen sich erst, wenn beide Eltern sie weitergeben.
- Fairness: Punktebudget je Seltenheit, Stärke kostet Futter, Inzucht schwächt, seltene Gene nur bei seltenen Gegnern.

### Regeln (Prototyp `tools/zucht/regeln-prototyp.js`, Prüfung `node tools/zucht/pruefen.mjs`)
- **Verwandtschaft**: Hautflügler – Käfer – Wanzen – Schrecken und Schaben – Libellen. Nur gleiche Gruppe oder Nachbar. Mischlinge liegen dazwischen und dienen als Brücke.
- **Erfolgsquote** gleiche Gruppe / Nachbar: gewöhnlich 95/60 %, selten 62/39 %, episch 32/20 %, legendär 11/7 %. Je Fehlversuch derselben Paarung +5 Punkte. Eltern gehen nie verloren.
- **Werte**: Leben, Panzer, Biss, Tempo, Sammeln teilen sich ein Budget (100/108/116/125 je Seltenheit). Ein Wert liegt immer zwischen etwa 8 und 36 %.
- **Abstammungsgrenze**: höchstens eine Seltenheitsstufe über den besten Vorfahren.
- **Aussehen**: Farben nur von den Eltern, höchstens 2 sichtbare Hauptmerkmale.
- **Menge**: Zuchtregal mit begrenzten Plätzen, höchstens 2 eigene Arten im Deck, nur stabile Arten werden Karten. Überzählige auswildern bringt Genmaterial.

### Hand in Hand
Sieg = Zuchtnektar für einen Versuch, Gegner = Gene, eigene Arten = Lücken im Deck füllen. Alle Level bleiben ohne Zucht schaffbar. Zuchtaufträge geben eigene Belohnungen.

## Herz des Spiels: neuer Vorschlag (Entscheidung offen)
Ersetzt die früheren fünf Wege und deren Freischaltung.

Feste Vorgaben: Jedes Insekt und jede Kreuzung ist nur als Karte spielbar. Aufstieg nur über die Story. Reihenfolge Sammeln → Züchten → viel später Kreuzen. Einfacher, geführter Einstieg, danach deutlich schwerer. Für die breite Masse.

Fünf neue Wege: 1 **Kartennest** (Empfehlung) · 2 Jahreszeiten-Deck · 3 Expedition · 4 Königinnen-Duell · 5 lebendes Album.

### Nest und Reviere (vom Nutzer gewünschte Fassung des Kartennests)
- Karten sind nur zum Sammeln und für das Deck da. Im Spiel gibt es keine Kartenhand. Arten wählt man nur bei der Königin oder im Revier der Art.
- **Stand v11:** Kapitel 1 ist spielbar (`04f-revier.js`, `07d-revier-ui.js`). Jede Art macht nur ihre eigenen Aufgaben, Fähigkeiten nach echter Natur (`NATUR.md`).
- **Revier** (Name vom Nutzer bestätigt): eigener Bereich je Art mit Mindestgröße in Blöcken, vorläufig 4, 6 oder 9 je nach Größe des Tieres. Vorher kann die Art nicht gebrütet werden. Mehr Blöcke = mehr Tiere.
- Kreislauf: Arbeiter holen Futter → Königin frisst und legt ein Ei → Ei wird ins Revier getragen → Larve wird gefüttert → Ameise schlüpft dort.
- Graben: Form frei einzeichnen, die beauftragte Art trägt Block für Block weg. Auch Erweiterungen gräbt die Art selbst.
- Angriff: Feinde laufen durch die Gänge zur Königin. Stirbt sie, ist die Runde verloren. Engstellen, Umwege und Reviere am Weg halten auf.
- Regeln: Es muss immer ein Weg zur Königin offen sein. Erde lässt sich zurückschütten. Offene Flächen helfen beiden Seiten. Tiefe ist hart, aber sicherer. Spätere Feinde graben selbst, Stein hält sie auf.
- Balance (`python3 tools/zucht/nestform.py`, Modell mit angenommenen Werten): Weg zur Königin 9 bis 12 Blöcke trägt in allen Kapiteln, 16 meist auch. 3 Blöcke verlieren immer, ab 22 verhungert das Volk in späteren Kapiteln. Beim Einbau mit dem Bot nachmessen. Im guten Bereich ist das Modell noch zu leicht, die Härte muss dort aus Gegnerarten und Levelregeln kommen.

### Kapitel (31 Level gebaut, Ziel 50)
| Kapitel | Level | Neu | Prüfung | Hauptkarte danach |
|---|---|---|---|---|
| 1 Mischwald | 6 | Graben, Karten legen, erste Wabe | Wolfsspinne | Ernteameise: harte Samen |
| 2 Blumenwiese (gebaut, v12) | 7 | 4 Reviere, Königinnen, Blattlausherden (Wabenhändler kommt mit der Währung) | Riesen-Ameisenlöwe | Silberameise: heißer Sand |
| 3 Wüste (gebaut, v13) | 4 | Mittagshitze, Vorrat | Heuschrecken-Fürst | Weberameise |
| 4 Dschungel (gebaut, v13) | 4 | Laufkäfer, Hirschkäfer | Große Gottesanbeterin | Feuerameise: läuft im Regen |
| 5 Sumpf (gebaut, v13) | 4 | Dauerregen, Winter | Wespen-Königin | Schnappkieferameise |
| 6 Vulkanland (gebaut, v13) | 3 | Hitze und Panzer zugleich | Eiserner Käfer | Treiberameise |
| 7 Pilzhöhle (gebaut, v13) | 3 | Dunkelheit, Termitenheer | Herrscherin der Tiefe | Bulldoggenameise |

Noch offen aus dem Plan: Zucht, Gefährten, Kreuzung, Brückenarten, weitere Level je Kapitel, mehr als 5 Reviere, drei Siegel.

### Aufstieg
- Rang steigt nur durch die Prüfung. Er erhöht die Zahl der Reviere (3 bis 8) und die höchste Kartenstufe (Rang + 1). Wiederholen alter Level ersetzt die Story nicht.
- Hauptkarten kommen immer sicher aus der Prüfung, nie aus Zufall. Fortschritt darf nicht am Glück hängen.
- Drei Siegel je Level als schwere, freiwillige Zusatzziele. Später: Rückkehr zu versteckten Orten.

### Wabe (Kartenpaket)
- 3 Zufallskarten, gekauft mit erspieltem Nektar oder als Belohnung der Prüfung. Eigene Wabe je Welt.
- Je Karte: gewöhnlich 81,95 %, selten 17 %, episch 0,9 %, legendär 0,15 %. Sicher spätestens nach 75 (episch) und 250 Waben (legendär).
- Rechnung `python3 tools/zucht/wirtschaft.py` (3.000 Spieler, Versuche je Level angenommen, ohne Verbrauch durch Zucht): nach Kapitel 3 im Mittel 27 Waben und 22 von 50 Arten, am Ende 69 Waben und 27 Arten. Erste epische Karte im Mittel nach 26 Waben, legendäre nach 152.

### Zucht und Kreuzung
- Zucht (Kapitel 4): zwei gleiche Karten, die Linie wird besser. Doppelte Karten sind also Aufwertung oder Zuchtpaar.
- Kreuzung (Kapitel 6): nur reine Linien aus drei Generationen. Ergebnis ist eine neue Karte. Regeln und Quoten wie oben.

### Schwierigkeit
Kapitel 1 geführt · 2–3 Hilfe auf Wunsch, Deckwahl zählt · 4–5 Panzer, Flieger, Schwärme brauchen Konter · 6–7 Sonderregeln, mehrere Fronten, gemischte Gegner. Jede Prüfung muss mit Hauptkarten und gewöhnlichen Karten schaffbar sein (Bot-Test).

## Reihenfolge
1. Fundament · 2. Bedienung und Karten · 3. Seltenheit und seltene Gegner · 4. Zuchtkammer · 5. Artenflut, Fähigkeiten, Kombinationen, Nacht · 6. Shop · 7. Freunde
Nach jedem Schritt: Test, Bot über alle 21 Level, spielbarer Stand.

## Funde aus den Spiele-Skills (`.claude/skills/`)
Ins Fundament:
- **Fehler:** `loadGame()` löscht den Spielstand, wenn das Laden scheitert (nachgestellt). Stattdessen behalten, Sicherungskopie laden, Spieler informieren.
- Spielstand mit Versionsnummer und Umbau-Schritten je Version, neuere Stände ablehnen, je Version einen echten Stand als Test aufheben.
- Karten als Daten mit einem einzigen Wirkungs-Auswerter, jede Karte mit eigener Nummer an genau einem Ort. Eigener Zufallsgenerator für Karten und Zucht.
- Werte immer aus Grundwert plus Zusätzen mit Herkunft neu berechnen, nie den Grundwert ändern.

Beim Ausbau:
- Panzer nach `Schaden * K / (K + Panzer)` rechnen, damit kein Zuchttier unverwundbar wird (heute Anteil bis 93 %).
- Neues dort lehren, wo Scheitern billig ist: Zucht (Kapitel 4) und Kreuzung (Kapitel 6) öffnen in einem ruhigen ersten Level, der erste Versuch gelingt immer.
- Vor dem Höhepunkt eine Pause: ruhiges Level vor jeder Prüfung.
- Gefühl: Ereignisse in klein, mittel, groß einteilen. Wackeln der Kamera abschaltbar machen (heute nicht möglich).
- Lesbarkeit: Schriften unter 12 px entfernen, Seltenheit mit Symbol statt nur Farbe.

## Leicht zu vergessen
- Sicherung des Spielstands (Export), damit gezüchtete Arten nicht verloren gehen.
- Einführung in die Zucht in kleinen Schritten, erst nach den ersten Leveln.
- Ziel nach Level 21: endlose Welt mit wechselnden Bedingungen.
- Filter für eigene Namen, sobald Arten geteilt werden.
- Ein Zeichenstil für alle: feste Arten und Züchtungen aus demselben Zeichner.
- Seltenheit auch am Symbol erkennbar, nicht nur an der Farbe.
- Konter-System (Panzer, Flieger, Schwarm), damit viele Züchtungen sinnvoll sind.

## Offen
- Spielwährung im Detail, dabei Regeln der App-Stores und Zufallskarten gegen Geld prüfen.
- Server für Tauschen, Mehrspieler und fälschungssicheren Shop (bisher liegt der Spielstand nur im Gerät).

## Nektar und Waben (v15, durchgerechnet)
Anker: 100 Nektar kosten geplant 0,99 €, große Mengen sind bis 28 % günstiger (100 / 550 / 1200 / 2600 / 7000 Nektar für 0,99 / 4,99 / 9,99 / 19,99 / 49,99 €).

**Verdienen**
| Quelle | Nektar |
|---|---|
| alle drei Tagesaufgaben fertig (einzeln gibt es nichts) | 20 |
| jeder siebte volle Tag, Pausen kosten nichts | 60 extra |
| neuer Rang in der Geschichte | 100 |

Wer jeden Tag alles schafft: 200 je Woche, rund 870 im Monat (Gegenwert etwa 8 €).

**Waben**
| Wabe | Karten | Nektar | je Karte | erspielt in | Gegenwert |
|---|---|---|---|---|---|
| Kleine | 3 | 60 | 20 | 3 Tagen | 0,60 € |
| Honig | 10 | 180 | 18 | 1 Woche | 1,80 € |
| Volle | 30, mind. 5 seltene | 480 | 16 | 2,5 Wochen | 4,80 € |
| Königinnen | 80, mind. 14 seltene, 1 epische | 1120 | 14 | 5,5 Wochen | 11,20 € |
| Schatz | 200, mind. 36 seltene, 2 epische | 2400 | 12 | 12 Wochen | 24,00 € |

Gegenwert mit dem kleinsten Paket gerechnet. Kartenstufen kosten steigend viele gleiche Karten (gewöhnlich 3, 5, 7, 12, 20, 34, 56, 90 insgesamt), höchstens Rang + 1. Geld ersetzt also die Geschichte nicht.

**Vor echtem Geld zu klären:** Konten und Server, Zahlungsanbieter, Preis in Euro neben jeder Wabe, offene Chancen, Regeln für Minderjährige. Eigener Nachrichtendienst statt der öffentlichen Testdienste (`NETZ` in `07g-duel.js`).

## v16 (Entwurf, noch nicht im Spiel): Nest, Karten, Level 50
Vom Auftraggeber festgelegt: erst graben, dann auf freier Fläche bauen · Biome passend zur Art · alles Essbare ist „Futter“ und kommt nur von Pilzen, Obst, essbaren Pflanzen und besiegten Gegnern · Futter baut und brütet, Chitin verbessert · nur Kämpferinnen bekommen Reviere, Platz nach Körpergröße · Arbeiterinnen ohne Aufgabe warten bei der Königin · Erbgut in Seltenheitsstufen · vorerst 5 Verteidigerinnen, immer draußen auf Patrouille · Start mit 4 Karten, höchstens 10 · Duell mit 5 oder 10 Karten, getrennte Suche · vorerst höchstens Level 50.

Vorschläge dazu: Plätze 5/6/7/8/9/10 nach Level 6/13/17/25/35/45 · großes Duell ab Level 45 · Blütenduft und Zähmen ab 10, Zucht ab 18, Kreuzung ab 30 · Geschichte von 31 auf 50 Level.

### Prüfliste: jedes Tier in jedem System
| System | Reine Ameise | Gezähmtes Insekt | Kreuzung | Mutation |
|---|---|---|---|---|
| Raum | Nistmaterial der Art | eigenes Material (Waben, Moderholz, Steine, Gras …) | Grund von einem Elternteil, Wände vom anderen | wie die Art, dazu sichtbares Zeichen |
| Platz | nach Größe | nach Größe, Hirschkäfer 3 Blöcke, Gottesanbeterin allein | aus dem Größen-Gen berechnet | Riesenwuchs doppelt |
| Aufgabe | feste Aufgaben | feste Aufgabe der Art | höchstens 2, nur von den Eltern | wie die Art |
| Verteidigerin | 5 Arten | nein, außer Kreuzung | wenn ein Elternteil Verteidigerin ist | wie die Art |
| Brut | Königin legt Ei, Futter | zieht von draußen ein, Futter und Blütenduft | schlüpft im eigenen Raum aus der Puppe | wie die Art |
| Karte | Waben, Belohnung | nur durch Zähmen | nur durch Zucht, nach 3 Generationen | nur durch Zucht, selten |
| Deck | frei | zählt als normaler Platz | mit Mutationen: höchstens 2 von 5, 4 von 10 | siehe Kreuzung |
| Duell | Art und Stufe | Art und Stufe | Erbgut wird mitgeschickt, sonst sieht der Gegner sie nicht | Erbgut wird mitgeschickt |
| Anzeige | Kartenrand Sand | Rand grün | Rand rosa | Rand türkis |
| Eigene und Gegner | goldener Ring, Gegner roter Ring (gleiche Tiere auf beiden Seiten) | gleich | gleich | gleich |

Offen fürs Bauen: `NATUR`, `SPECIES`, `INSECTS` und Zuchttiere auf ein gemeinsames Erbgut umstellen, Zeichner `antSprites`/`insSprite` darauf aufsetzen, Spielstand umziehen.

### Ergänzung: Kreuzungen, Biome, 50 Arten (Entwurf, Zeichner in `tools/entwurf-v16/`)
- **Kreuzung = Körperteile + neue Kraft.** Kopf, Rumpf, Hinterleib, Beine, Flügel, Waffe und Haut kommen einzeln von den Eltern. Kraft = WIE handelt Elternteil A × WAS bewirkt Elternteil B (Wespe „aus der Luft“ × Bombardierkäfer „heiße Wolke“ = Feuerregen). Andersherum entsteht eine andere Kraft. Mit den Gruppenregeln sind 28 Familienpaare möglich, in beide Richtungen 56 Kräfte, dazu Mutationen.
- **Kräfte sieht man im Kampf** (Skizze `kraefte`): jede Kraft hat ein eigenes Bild, das ohne Text verständlich ist (Feuerregen, Rammkeil, Schreckstarre, Falsches Gesicht, Speersprung, Kristallfalle).
- **Drei Generationen bis zur eigenen Art** (Skizze `generationen`): Waffe und Muster wachsen sichtbar, danach gibt der Spieler den Namen.
- **Drei Larven je Kreuzung**, eine wird großgezogen. Nie ein vorhersehbares Ergebnis, aber immer eine Entscheidung.
- **Biome leben:** eigenes Licht, eigene Deko an Decke und Boden, wachsen in 3 Stufen mit, Stufe 3 hat eine Wirkung. Wo sich zwei Reviere berühren, entsteht eine **Mischzone** mit Bonus (Harzglut klebt Angreifer fest, Hängende Gärten halten Futter länger, Tauquelle heilt).
- **10 zähmbare Familien × 5 Arten** (2 gewöhnlich, 1 selten, 1 episch, 1 legendär), Insektenbuch mit Belohnung je volle Familie.
- **16 Mutationen**, je 4 pro Stufe. Vorschlag je Zucht: 8 % gewöhnlich, 2,5 % selten, 0,6 % episch, 0,1 % legendär, die Chance steigt mit jeder Zucht ohne Mutation.

## v17 (Entwurf, noch nicht im Spiel): Drei Völker, 1. Ameise 2. Biene 3. Spinne
Beim ersten Start wählt man ein Volk. Jedes Volk ist gleich groß, spielt sich aber anders. Völker kämpfen gegeneinander und können befreundet sein. Reihenfolge: Ameise, Biene, Spinne, jedes Mal erst Skizzen. Intro kommt später. Zeichner: `biene.js`, `stock.js` in `tools/entwurf-v16/`.

| Bereich | Ameise | Biene (Entwurf) | Spinne |
|---|---|---|---|
| Zuhause | Erde, Raster aus Blöcken | hohler Baum, Raster aus Sechsecken | offen |
| Platz schaffen | graben (Schaufel) | Waben bauen (Wabensymbol), dann Hammer | offen |
| Steuern | Königinnenduft, 3 Tropfen | Schwänzeltanz: Pfeil ziehen, Richtung und Länge = Ziel | offen |
| Bauen und brüten | Futter | Honig (nicht „Nektar“, so heißt schon die Ladenwährung) | offen |
| Verbessern | Chitin | Propolis | offen |
| Ab Level gemeinsam | Blütenduft, Erbgut, Nektar | gleich | gleich |
| Arten | 20 | 20 (9 gewöhnlich, 7 selten, 3 episch, 1 legendär) | 20 |
| Kämpferinnen mit Revier | 11 | 11 (Zwergbiene, Zuckerbeutelbiene je 4 pro Wabe; Neon, Afrikanische, Räuber, Krieger, Kap je 2; Holzbiene, Riesenhonigbiene, Riesenhummel je 1; Wallace 1 auf 2) | 11 |
| Verteidigerinnen | 5 | 5 (Garten-Wollbiene, Jataí, Zwerghonigbiene, Östliche Honigbiene, Beißbiene) | 5 |
| Königinnen | 7 | 7 (Honig, Hummel, Klippen, Kap, Schimmer, Harz, Nacht) | 7 |
| Zähmbar | 10 Familien × 5 | 10 Familien × 5, je 1 gezeichnet, 40 offen | 10 × 5 |
| Mutationen | 16 | dieselben 16, „Flügel“ wird zu „Schmetterlingsflügel“ | 16 |
| Kreuzungen | frei nach Gruppen | gleiche Regeln | gleich |
| Level, Karten, Laden, Duell | 50, 4 bis 10, 5 Waben, 5 oder 10 | gleich | gleich |

- **Kriegsgrund:** Eine alte Linde. Unten wohnen Ameisen, oben Bienen, beide holen Honigtau von Blattläusen. Plötzlich sind beide Lager leer, jede Seite verdächtigt die andere. In Wahrheit stiehlt die Spinne von beiden. Das kommt erst spät heraus und führt das dritte Volk ein.
- **Freundschaft:** Geschenke, gemeinsam gegen Bosse (Riesenhornisse), Freundschaftskreuzung Ameise × Biene nur zu zweit (beide Hautflügler, passt zu den Zuchtgruppen).
- **Fliegen ist kein Freifahrtschein:** Im fremden Nest müssen Bienen laufen, wie alle anderen. Ameisen klettern am Stamm zum Flugloch, Propolisringe halten sie auf.
- **Duellsuche** trennt nur nach 5 oder 10 Karten, nie nach Volk, sonst fehlen Gegner.
- **Zweites Volk** später im selben Konto startbar: eigener Fortschritt, Nektar gemeinsam. Niemand bereut die erste Wahl.
- **Wort „Volk“** statt „Insekt“, denn Spinnen sind Spinnentiere. „Ameisenreich“ passt als Name dann nicht mehr. Vorschlag „Wurzel & Krone“, Verfügbarkeit nicht geprüft.
- **Technik:** ein gemeinsames Fundament, in dem ein Volk nur aus Daten besteht (Raster, Rohstoffnamen, Steuerung, Arten, Zeichner). Vor dem Einbau von v16 anlegen, nicht danach.

## Vor der Veröffentlichung (muss bei allen gleich laufen)
| Punkt | Stand |
|---|---|
| Ältere iPhones (iOS 14/15): Bild fror ein | behoben, App ab iOS 16 |
| Beschädigte Karten oder Nektar: Start unmöglich | behoben, letzte gute Fassung wird genommen |
| Zwei offene Fenster überschrieben Karten | behoben |
| Falsche Paare bei vielen Suchenden | behoben im Rechentest bis 120, ersetzt keinen eigenen Dienst |
| Große Tablets und schwache Geräte zu langsam | Bildschärfe passt sich an |
| Eigener Online-Dienst (Spielersuche, Konto, Fortschritt auf mehreren Geräten) | **fehlt**, heute öffentliche Testdienste |
| Schutz vor Schummeln (Karten, Nektar, Duell prüft heute nur das eigene Gerät) | **fehlt**, braucht den Dienst |
| Test auf echten iPhones, iPads und Android-Handys | **fehlt**, bisher nur Chromium mit nachgestellten Größen |
| Android-App | **fehlt**, bisher iOS-Projekt und Web |
| Datenschutz, Impressum, Altersfreigabe, sichtbare Ziehungschancen, Namensprüfung | **fehlt** |
| Eigene Namen für Arten sind im Duell für Fremde sichtbar | **fehlt**: Wortfilter und Meldeknopf |
| Selbst gekreuzte Arten im Duell | **fehlt**: Bauplan der Art muss mitgeschickt und geprüft werden |
