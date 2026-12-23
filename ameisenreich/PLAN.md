# Arbeitsplan Ameisenreich: Karten, Zucht, seltene Gegner

Stand: Konzept, noch nicht im Spiel. Zahlen sind Startwerte und werden beim Testen angepasst.

## Vom Auftraggeber festgelegt
- Alles läuft über die Welt: Königin antippen = brüten, Bausymbol = bauen, Ameisen laufen sichtbar hin, Fertiges ist antippbar.
- Karten sammeln und aufwerten. Bekannte Karten kommen öfter als neue. Episch und Legendär sind sehr selten.
- Jede Art hat eine eigene Fähigkeit.
- Deutlich mehr Ameisen, Insekten und Unterarten. Seltene Gegner mit seltenerer Beute.
- Insekten frei züchten und kreuzen, ohne feste Rezepte. Daraus entstehen neue Karten.
- Vorschläge A bis D angenommen: Kokon, Riesengegner, Kombinationen, leuchtende Nacht.
- Später: Shop, danach Mehrspieler gegen Freunde.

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
- Fairness: gleiche Punktsumme für alle, Stärke kostet Futter und Tempo, Inzucht schwächt, seltene Gene nur bei seltenen Gegnern.

## Reihenfolge
1. Fundament · 2. Bedienung und Karten · 3. Seltenheit und seltene Gegner · 4. Zuchtkammer · 5. Artenflut, Fähigkeiten, Kombinationen, Nacht · 6. Shop · 7. Freunde
Nach jedem Schritt: Test, Bot über alle 21 Level, spielbarer Stand.

## Offen
- Shop nur mit Spielwährung oder auch mit Echtgeld.
- Server für Tauschen, Mehrspieler und fälschungssicheren Shop (bisher liegt der Spielstand nur im Gerät).
