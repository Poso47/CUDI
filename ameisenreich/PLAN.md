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
- Später: Shop, danach Mehrspieler gegen Freunde.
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

## Herz des Spiels (5 Wege vorgeschlagen, Entscheidung offen)
1. **Das wandernde Zuhause** (Empfehlung): Larve finden, großziehen, sie wird zum Riesenkäfer und trägt den Bau durch die Welten. Ersetzt die Levelliste, die Level selbst bleiben. Achtung: „The Wandering Village“ nutzt ein Dorf auf einem Riesentier, wir brauchen einen eigenen Dreh.
2. Der Held an deiner Seite: Gefährten direkt steuern.
3. Das lebende Terrarium: ruhiger Garten für alle Tiere.
4. Das Larven-Geheimnis: Futter und Umgang bestimmen, was schlüpft.
5. Freund oder Feind: jedes Insekt besiegen oder gewinnen.
Empfohlene Mischung: 1 als Herz, dazu 4 und 5.

### Gefährten (Pets)
- Karten sind Truppen, Gefährten sind einzelne Tiere mit Name, Charakter und Eigenheiten. Beide nutzen dasselbe Erbgut, kein zweites Zuchtsystem.
- Finden (Larve, verletzt, im Netz) → gewinnen (Lieblingsfutter, 3 Herzen) → spielen → einer begleitet dich und hilft.
- Gefährten sterben nie und leiden nicht, wenn man pausiert.

### Freischaltung (höchstens eine Neuheit je Level)
1 Königin und Brüten · 2 Graben und Bauen · 3 erster Gefährte (Larve im Spinnennetz) · 4 Kokon und Deck · 5 Königinnen · 6 Fähigkeiten · 7 Anfreunden · 8 Zuchtkammer (erste gepanzerte Gegner) · 9 wanderndes Zuhause (Weltwechsel) · 11 Nachbargruppen kreuzen · 14 Aufzucht steuern · 17 Brückenarten · 21 Endlose Reise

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
- Neues dort lehren, wo Scheitern billig ist: Die Zuchtkammer öffnet in Ruhe vor Level 8, die erste Kreuzung gelingt immer.
- Vor dem Höhepunkt eine Pause: ruhige Szene mit dem Gefährten zwischen Level 8 und 9.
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
