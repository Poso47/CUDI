# Auftrag v3 – „So habe ich dich verstanden“

**ZIEL:** Bis heute 08:00 (MEZ) ist Ameisenreich deutlich hübscher, eigenständiger und leicht zu warten. Ergebnis
liegt spielbar unter demselben Artefakt-Link.

**WARUM:** Grafik entscheidet über den ersten Eindruck. Ein Debug-Werkzeug spart künftig Neuschreiben: Werte live
ändern, Fehler mit Spielstand melden, gezielt eine Datei anfassen.

**GRUNDSÄTZE:** nur kostenlose Mittel (Canvas, eigene Prozedur-Grafik, Google Fonts, Playwright) · sparsam (nur
betroffene Datei lesen/ändern) · Profi-Standard (Module, automatischer Rauchtest, keine Fehler in der Konsole) · eigenes
Spiel, kein Nachbau.

**AUFGABE:**
1. Quelltext in Module teilen (`src/`), `build.sh` setzt zusammen.
2. Debug: Konsole (F2 oder `?debug`), Messwerte, Cheats, Live-Regler für Balance (`TUNE`), Fehlerfang mit
   „Bericht kopieren“ (Seed + Zustand), Test-Schnittstelle `window.AR`.
3. Grafik: Boden mit Tiefe, schattierte Ameisen mit Beinanimation, weiche Duftspuren, Nest als Erdhügel,
   Partikel (Kampf, Staub, Regen, Schnee, Blätter), Tag/Nacht mit Licht, schönere Felsen, Futter und Spinne.
   Maßstab „gut“: was Spieler in Bewertungen loben – klare Lesbarkeit, Licht und Tiefe, lebendige Bewegung,
   einheitlicher Stil.
4. Eigene Ideen: Tag/Nacht, Ereignisse (Schuh-Schatten, Platzregen), Veteranen-Soldatinnen, Erfolge.
5. Rauchtest `tools/smoke.mjs`: keine JS-Fehler, Level 1 gewinnbar, Speichern/Laden gleich, Tempo pro Schritt.

**NICHT TUN:** Spielregeln ohne Test umbauen · kostenpflichtige Dienste/Grafiken · `game.html` von Hand ändern.

**ABNAHME:** Rauchtest grün, Vorher/Nachher-Bild, Artefakt aktualisiert, Branch gepusht.

## Debug – Kurzanleitung
- Öffnen: Taste **F2**, URL mit `?debug`, oder 5× schnell auf „Ameisenreich“ tippen.
- Regler ändern Werte sofort; „Werte kopieren“ gibt JSON, das in `src/js/01-config.js` → `TUNE` eingetragen wird.
- „Bericht kopieren“: Version, Seed, Fehler, Zustand – einfach in den Chat einfügen, dann reicht eine gezielte Änderung.

## Gelerntes (für künftige Sitzungen)
- Quelle nur `src/`; `./build.sh` baut `game.html` (Artefakt `N8U5LXGdHgvt5iS8HPm5ux`), `index.html`, `www/`. Prüfen: `node tools/smoke.mjs <ordner>`.
- Fehler in `frame()` werden gefangen → Konsole bleibt leer, `AR.DBG.errors` prüfen.
- Freie Assets: Poly Haven (`api.polyhaven.com/files/<id>`), OpenGameArt-Suche mit `field_art_licenses_tid[]=4` (CC0). kenney.nl ist per Proxy gesperrt (403). Quellen in `CREDITS.md`, Einbettung als Base64 durch `build.sh`.
- Stolperfallen: `shade()` liefert `rgb(...)`, `hex()` braucht `#rrggbb`. Boden nie aus dem Welt-Zufall `R` zeichnen (verschiebt Spielstände). Original nur als Stilvorbild, keine fremden Bilder.

### 3D-Sprites (v3.2)
- Neue Grafik aus Poly-Haven-3D-Modellen (CC0): `tools/assets3d/fetch.py <id…>` lädt glTF (1k), `render.mjs <id> <split 0|1> <px>` rendert mit three.js von oben (Licht oben links wie im Spiel, Schatten eingebacken), `OUT=out python3 pack.py assets/gfx/atlas.webp src/js/00-atlas.js` packt den Atlas.
- Im Spiel: `atl(ctx, name, x, y, größe, drehung)`; Bewuchs je Jahreszeit in `DECOR` (03-world.js), Jahreszeit-Färbung per `SEASON_FX` (ctx.filter, fällt ohne Unterstützung weg).
- Ameise, Wolfsspinne, Ameisenhügel: eigene prozedurale 3D-Modelle in `tools/assets3d/creatures.html` (`node creatures.mjs ant|spider|nest`), 8 Laufbilder, Kopf oben. Volksfarbe färbt nur den Hinterleib (Blend „color“ + „soft-light“).
- Fremde Repos ohne Lizenzdatei (z. B. TmoneyMKII/Ant-Colony-Simulator) nicht einbauen: alle Rechte beim Urheber.

### v4: Biome, 20 Arten, 7 Königinnen
- `BIOMES` (01-config.js): Boden (`tex`), Farbstimmung (`grade` = ctx.filter, `wash`), Dunkelheit (`dark`, Farbe `amb`), Bewuchs (`decor`), Steine (`rocks`), Extras (`pools`, `lava`, `dapple`, `embers`, `spores`). Neues Biom = ein Eintrag + Bodentextur + Sprites im Atlas.
- `SPECIES`: `col` (Körperfarbe, per multiply auf helle 3D-Ameise), `shape` std/big/slim (`ant_<shape>.png`), `sz`, `home` (+10 % Tempo im Heimat-Biom), `mod`.
- `QUEENS`: `mod` wirkt zusätzlich zur Art (`M(c,k)` multipliziert beide; `carry` addiert). Neue mod-Schlüssel: carry, scent, cap, qhp, spdr.
- Rivalen-Arten und -Königinnen nutzen eigenen Zufall (seed+7771), damit die Welt eines Spielstands gleich bleibt.

### v5: besser als das Vorbild
- Rezensionen des Vorbilds bemängeln: zu wenige Level, keine Anleitung, Fortschrittsverlust, zu wenige Arten. Antwort: 21 Level in 7 Welten, Anleitung im Menü, Autosave, 20 Arten.
- Futter = 3D-Sprites (`foodSprite()` in 05-render.js), schrumpft mit der Menge. Neue Futterart `fruit` (Fallobst).
- Duftspur = weiche Fläche (Gitter → ImageData → geglättet), keine Leuchtpunkte. Tote Ameisen = abgedunkelter 3D-Körper.
- Gegner liegen alle in `G.spiders` mit `kind`: undefined = Wolfsspinne, `beetle` = Laufkäfer (frisst Futter), `pit` = Ameisenlöwe (Falle, fest). Ziel `bugs` zählt Käfer und Ameisenlöwen.
- Neue Ziele: `bugs`, `kills`, `stock`, `research`.

### v6: Pixel-Cartoon ist die Grafik-Engine (kein Umschalter)
- Welt wird in halber Auflösung gerendert (`pixSize() = 2`, DPR = 1/2) und mit `image-rendering: pixelated` hochskaliert.
- Alle Sprites laufen durch `toonize()` (03-world.js): auf echte Pixelgröße verkleinert, Licht in 4 Stufen, Farben ×1,4, 1-Pixel-Umriss, weiche Schatten → flache Cartoon-Schatten. Cache `TOON[name|größe]`.
- Boden wird direkt in Pixelauflösung gezeichnet und mit `toonGround()` in Farbflächen gestuft.
- Ameisen sind echte Pixel-Art (`pixelAnt()` in 05-render.js): 3 Körperformen, 4 Laufbilder, Hinterleib in Volksfarbe.
- Schrift überall Pixelify Sans (OFL, eingebettet), UI eckig mit harten Schatten.

### v6.1: abgerundet statt grob-pixelig (Wunsch: „besser abrunden, nicht so 100 % pixelig")
- Welt wieder in voller Auflösung mit Glättung; `pixSize() = 1`. Sprites behalten Cel-Shading, kräftige Farben und dunklen Umriss (`toonize`).
- Boden weicher gestuft (Unschärfe 2,2 px, 10 Farbstufen).
- Ameisen (`pixelAnt`) in 2,4-facher Dichte gezeichnet → runde Kanten.
- Schrift Fredoka (rund, OFL, eingebettet), UI mit runden Ecken und weichem Bodenschatten.

### v7: Fortschrittssystem (Wunsch: „Level-System, Fähigkeiten, Verbesserungen – RPG-Gefühl")
Selbst-Auftrag: Gib dem Spiel echten Charakter-Fortschritt wie in einem Rollenspiel, ohne die Simulation umzubauen. Alles läuft über `M(c,k)` (Faktoren) und `c.buff` (Zeitwirkungen), damit neue Talente nur Daten sind.
- Modul `src/js/04c-rpg.js` (Logik + Daten) und `src/js/07c-rpg-ui.js` (Oberfläche).
- **Volk-Stufe 1–30**: Erfahrung `XP` für Futter (0,6/Futter), Brut (4), Kill (8), Tier erlegt (80), Kammer (60), Ausbau (40). Kurve `xpNeed(l) = 40·l^1,35`. Debug-Regler „Erfahrung (×)“ und „Stufen-Kosten (×)“.
- **Talentbaum**: `TALENTS` (18), 3 Zweige `TREES`, Stufen 1–4 brauchen 0/2/5/8 Punkte im Zweig. Neues Talent = ein Eintrag mit `mod` (multiplikativ je Rang) oder `add`.
- **Aktive Fähigkeiten** `ACTS` (Tasten 4–9): Kriegsruf, Duftsturm, Brutschub, Erdwall, Erntefest, Heilpheromon.
- **Kammer-Ausbau** bis Stufe 5 (`upgradeChamber`, `chLvl`), `chCount` zählt Stufen. Sonderboni `PERKS` ab Stufe 3/5 (Königliches Gelee, Zwillinge, Vorratspflege, Sporenregen, Gegenwehr).
- KI-Völker steigen ebenfalls auf und lernen zufällige passive Talente.
- Neue Ziele `level`, Erfolge „Aufstrebendes Reich“ und „Meisterbaumeisterin“, Cheats für Stufe/Punkte/Abklingzeit.

### v7.1: Fähigkeiten über die Volk-Stufe, Talente pro Kaste
Wunsch: Fähigkeiten schaltet das Aufsteigen des ganzen Volkes frei; einzelne Kasten (Sammlerinnen, Kriegerinnen, Späherinnen …) gezielt verbessern.
- `ACTS[a].lv` = Freischalt-Stufe (3/5/8/10/13/16/20), `ACTS[a].tree` = Kaste, deren Punkte die Fähigkeit stärken (`actPow`). Neu: Späherblick.
- `TREES` = Kasten: worker, soldier, scout, queen. `TALENTS` mit `cm` (Faktor nur für eine Kaste), `ca` (Zuschlag) oder `mod` (ganzes Volk). Abfrage über `CM(c,typ,k)` / `CA(c,typ,k)` in Tempo, Schaden, Lebenspunkte, Lebensdauer, Brutzeit, Kosten, Traglast, Sicht, Jagdschaden, Veteranen-Rang.
- Neue Kaste = Eintrag in `TYPES` + `TREES` + Talente; die Formeln greifen automatisch.

### v7.2: Neue Kasten Ammen, Gräberinnen, Honigtöpfe
- `TYPES.nurse/digger/honey` mit `lv` (Freischaltung 4/6/9), `home` (Radius um den Bau, `homeAI`) und Beschreibung `d`. `TYPE_SZ` = Figurengröße je Kaste.
- Wirkung in `colonyStep`/Formeln: Ammen → `hatchTime` (−8 % je Amme, max. 12) und Heilung am Bau; Gräberinnen → Grabtempo (+35 % je Gräberin, max. 15) und Bau-Reparatur; Honigtöpfe → `storeCap` (+40 je Topf) und Winterverbrauch (−3 % je Topf, min. 40 %).
- Je 4 Talente in `TREES.nurse/digger/honey`; Figur in `pixelAnt` (blasse Amme, großköpfige Gräberin, bernsteinfarbener Honigtopf). Bau-Ansicht zeigt sie in Brut-, Vorrats- und Baustellen-Kammern.
- Handy: Brut-Reihe waagerecht wischbar (`#broodG`), `#app` mit `grid-template-columns:minmax(0,1fr)`.

### v8: Der Bau als Ameisenfarm-Kasten
- Auftrag: Nest als ganzer Kasten, Erde muss weggegraben werden, Kammern brauchen Material, Chitin zum Aufrüsten; Einstieg wie beim Start einer neuen Kolonie.
- `04d-nest.js`: Raster 26 × 24 (Erde, Lehm, Stein, Wurzel), Fundstücke (Chitin, Samen), Markieren → `nestStep` gräbt das nächste erreichbare Feld (Tempo `digRate`), jedes Feld gibt Erde. Kammern (`ROOM` = Größe + Erdkosten) frei auf gegrabener Fläche (`roomSpot`, `buildRoom`). Chitin: Forschung `upChit`, Kammer-Ausbau `chUpChit`. Quellen: Fundstücke, Kämpfe (+0,5), Spinne/Käfer/Ameisenlöwe, 5 % je Futterlieferung.
- Nur der Spieler hat den Kasten (`c.nest`, `c.mat`); KI behält das abstrakte Platzmodell. Alte Spielstände werden mit `migrateNest` übertragen.
- `06-under.js`: Holzrahmen, Glas, Himmel, weiche Erdschichten, Felsbrocken, Wurzeln, Gänge mit Kontur; Ameisen laufen durch die Gänge; Anleitung „Erste Schritte“ (3 Schritte, `TUT`).
- Neues Spiel startet im Bau bei der Königin, nur mit Königinnenkammer.

### v9: Block-Bau nach Skizze (vom Nutzer bestätigt)
- Start: Königin in winziger Brutkammer (2 × 2), schmaler Schacht. Erde als Blöcke (Erde, Dreck, Lehm, Stein, Wurzel), Block für Block abbauen.
- Frei bauen: Leiste „Bauen“ (Brutplatz, Futterlager, Pilzgarten, Wache, Honig) → Vorschau grün/rot → antippen. Kammern versetzen und abreißen über das Kammerblatt. Neue Honigkammer (+120 Lager, −10 % Winterverbrauch).

### v9.1: Lücken geschlossen (Regel „gerade aufs Ziel“, siehe CLAUDE.md)
- Gegner züchten Ammen, Gräberinnen, Honigtöpfe; starten ohne geschenkte Kammern; wachsen planbar (`TUNE.aiGrow`), längere Schonzeit.
- Boden: kein Einmauern mehr durch Stein. Ziel „Ameisen besiegen“ zählt als erfüllt, wenn alle Rivalen tot sind.
- Level 4, 6, 9, 11, 20 entschärft. Balance-Bot: `node tools/bot.mjs [Level|alle|frei] [Minuten] [Wdh.]`.

### v10: Wilde Insektennester statt gegnerischer Ameisenvölker
- Auftrag: Gegner sind Insekten mit Nestern, langsame Zucht, stärker mit dem Fortschritt, Verhalten nach Art (Schwarm, Diebe, Flieger, Panzer …), Panzer sichtbar dicker.
- `04e-insects.js` (Tabelle `INSECTS`, Nester, Verhalten, Bedrohungsstufe `insT`), `05c-insects-draw.js` (Sprites, Nester, Insektenkunde). Regler `insHp/insDmg/insBreed` in F2.
- Volk gegen Volk bleibt als Grundlage für den späteren Multiplayer: `opts.vs = [{sp,q,lvl}]`. Alte Spielstände: `opts.legacy`, Rivalen werden durch Nester ersetzt.
- Notbrut verhindert Steckenbleiben ohne Ameisen.

### v11: Revier-Spiel, Kapitel 1 (Reiter „Geschichte“)
- Auftrag: Reviere je Art, strenge Berufe, Fähigkeiten und Entwicklung nach echten Insekten, Nest als Festung, Königin als Ziel.
- `04f-revier.js`: Daten (`TASKS`, `NATUR`, `STORY`), Karten (`cards`, `rollCard`), Tiere im Nest (`a.inn` = Feld, `flow` = Wegekarten), Brut, Graben und Zuschütten, Wachposten, Eindringlinge (`invade`, `invStep`). Neue Art = eine Zeile in `NATUR`, neues Level = eine Zeile in `STORY`, Stellwerte in `REV`.
- `07d-revier-ui.js`: Zeichnen, Nahansicht (`ncam`), Tutorial `RTUT`, Königin- und Revierblatt, Kartensammlung und Deck, Belohnung.
- Speichern: Version 2 mit Umbau-Schritten, Sicherung und Rettung beschädigter Stände. Es wird nichts mehr gelöscht, wenn das Laden scheitert.
- Balance: `node tools/revier-bot.mjs [Level|alle] [Läufe] [gut,kurz,ohne] [log]`.

### v12: Kapitel 2, Königinnen, Querformat, neuer Bereich vor dem Spiel
- Auftrag: drei Lücken schließen (Kartenstufe, Königinnen, Warnsignal), Kapitel 2 Blumenwiese, Menü entlasten, auf dem Handy quer.
- `KAP`, `STORY` (Level 7–13), `RQ` (Königinnen mit Freischaltung `ab`), `waveAt` (Wellen laufen mit `again` weiter), `alarm()` (Töne im Browser erzeugt), Marienkäfer `beh:'herd'`, Riesentrichter `s.big`.
- `07e-menu.js`: eine Seite je Aufgabe (`goPage`): Start, Levelkarte, Vorbereitung, Karten, Königin, Mehr. Neues Kapitel = eine Zeile in `KAP`.
- Querformat: hochkant dreht `orient()` das ganze Spiel (`.rot`), Koordinaten laufen über `local()` und `boxOf()`. Klasse `.lc` = flaches Querformat. CSS nutzt `@container` statt `@media`, damit es auch gedreht stimmt.

### v13: Ein einziger Weg, langsameres Tempo
- Auftrag: Geschichte = Kampagne = Story. Ameisen langsamer, Futter weiter weg, kein Durchrushen. Danach: Multiplayer und Shop.
- Kampagnen-Seite entfernt, ihre Ideen stecken in `STORY` (Kapitel 3 bis 7). `LEVELS` enthält nur noch die Regeln für alte Spielstände.
- Tempo: `REV.pace` (Lauftempo), `REV.wt` (Angriffszeiten), `REV.wn` (Angreiferzahl), `REV.load`. Futter in Ringen: zwei nahe Stellen, eine mittlere, der Rest ab 420; Weg zum ersten Futter ist frei von Steinen.
- Neue Level-Felder: `heat`, `beetles`, `king` (Anführer mit Nachschub), `seasons`, `nestX`. Notbrut, wenn keine Sammlerin mehr lebt.

### v14: Duell gegen Freunde und Shop
- **Auftrag an mich:** „Baue Mehrspieler gegen Freunde und den Shop, kostenlos und ohne eigenen Server. Was Geld oder Entscheidungen braucht, offen benennen statt vortäuschen.“
- **Shop** (`07f-shop.js`): Nektar mit Buch (`nektar(betrag, grund)`, einzige Stelle für Buchungen), Tagesaufgaben, Wabe 100, Große Wabe 300, drei Tagesangebote (nur Arten im Besitz). Ab dem ersten Sieg. Alte Spielstände bekommen Nektar für geschaffte Level nachgezahlt.
- **Duell** (`07g-duel.js`): ab Level 6 geschafft. Jeder rechnet nur sein Nest, Stand wird jede Sekunde absolut gesendet. `DUEL_V` erhöhen, wenn sich das Format ändert. Leitung: Raum des Artefakts (5-stelliger Code) oder WebRTC (Einladungstext). Fremde Daten laufen durch `cleanPeer`.
- **Fairness:** Karten zählen als Stufe 1, 4 Arten, gleiche Karte, Uhr statt Bildrate, nach 15 Minuten Dürre. Angriffswerte in `TUNE_D`.
- **Grenzen:** Kein Betrugsschutz ohne Server. WebRTC ohne TURN klappt nicht in jedem Mobilfunknetz.

### v15: Duell weltweit, Wabenladen, Erde ohne Kacheln
- **Auftrag an mich:** „Duell wie eine normale Runde mit voller Kartenstärke, dazu weltweite Gegnersuche. Shop als eigenes Fenster mit fünf Waben und gerechneter Wirtschaft, Nektar nur für volle Tagesaufgaben. Nest: Raster nur in der Bedienung, zu sehen ist durchgehende Erde.“
- **Nest:** `fieldPath()` macht aus Feldern weiche Umrisse, `earthLayer()` ist die feste Erdschicht, `cachedPath()` rechnet nur bei Änderungen neu. Raster erscheint nur beim Zeichnen (`gridHint`).
- **Duell:** Start mit Königin, 3 Ameisen, 60 Futter. Kartenstufe und Rang zählen voll, Stärke reist im Angriff mit (`warF`). `kanal()` ist die gemeinsame Leitung: Artefakt-Raum oder MQTT, sonst Einladungstext. `weltPick()` bildet Paare. Übung: `computerNet()`.
- **Shop:** `PACK`, `rollPack()`, `LVN` (Karten je Stufe). Rechnung in `PLAN.md`.

### v17: Drei Völker (Entwurf)
- **Auftrag an mich:** „Mach alles, was es für Ameisen gibt, in gleicher Größe für Bienen, mit eigener Spielweise und einem logischen Kriegsgrund. Erst Skizzen. Danach dasselbe für Spinnen.“
- **Stand:** 11 Bienen-Skizzen (`B1` bis `B11`), im Spiel nichts geändert. Zeichnen: `cd tools/entwurf-v16; O=<Ordner> F=volkswahl,bienenstock,bauenB,bienen20,bienenVK,familien,geschichte,duellB,kreuzB,revierB,mutB node zeichnen.mjs`

## Auftrag: Leitfaden und Abgleich der Bienen (v17)
**Verstanden als:** Aus dem ganzen Ameisen-Projekt einen Leitfaden machen, mit dem jedes Tier 1 zu 1 gleich entsteht. Dann die Bienen in allem abgleichen, nicht nur bei den Biomen. Keine eigenen Zusätze.
**Ergebnis:** `LEITFADEN.md`, ruhige Bienenbiome (`innenB`), drei Vergleichsbilder (`abSpiel`, `abArten`, `abTiere`). Im Spiel nichts geändert.
**Danach, erst nach dem Ja:** restliche Bilder je Volk in der Reihenfolge aus Abschnitt 5 des Leitfadens.

### Nachtrag: Brut in der Wabe
**Verstanden als:** Eier liegen in Zellen und werden dort gelegt, alles näher am echten Tier, auch das Futter. Es bleiben 5 Rohstoffe, bei den Bienen heißt Futter Honig und Chitin Propolis.
**Ergebnis:** `innenB` neu, Nahaufnahmen `abBrut`, `abSpiel` mit Honig, Propolis und Zellen. Offen: Herkunft von Propolis. Danach korrigiert: keine Eier mehr in den Biomen, bei Ameisen und Bienen.

## Restliche Bienenreviere
**Auftrag:** Die 7 fehlenden Bienenreviere zeichnen, Propolis von bewachten Harzstellen. Danach: näher an der Bienenart, als Biom, bei allen. Danach: dezenter. Danach: keine Rohre, Deko nur natürlich und pflanzlich, zum Beispiel Pilze. Danach: Wabenmuster in jedem Biom sichtbar, es bleibt ein Bienenstock.
**Ergebnis:** alle 11 Reviere in `heimat.js` (`innenB`, `innenC`, `innenD`), die Wabe läuft durch alle Räume, ein Teil der Zellen ist mit dem Material der Heimat gefüllt, darauf nur Pilze, Moos, Farne, Ranken und Blüten. Harzstelle in `abHarz`. Das Spiel ist unverändert.

## Alle Biome im Ameisen-Team
**Auftrag:** Die vier Ameisenräume gefallen. Auf dieser Grundlage alle übrigen Biome zeichnen: jede Art, jedes gezähmte Insekt, alles, was ein Biom braucht.
**Verstanden als:** 7 Kämpferinnen, 50 gezähmte Arten, 6 Kreuzungen, 16 Mutationen. Gleiche Bauweise wie `innenA`, jede Wand mit eigener Form, keine Eier, nichts, was wie ein Rohstoff aussieht. Erst zeigen, dann bauen.
**Ergebnis:** 79 Räume in 18 Bildern. Zeichnen: `cd tools/entwurf-v16; O=<Ordner> F=revA,revB,rev0,…,rev9,revX1,revX2,revM0,…,revM3 node zeichnen.mjs`. Das Spiel ist unverändert.

### Speichern mit zwei Fenstern
**Fehler:** Jedes Fenster schrieb seinen ganzen Stand. Ein stillgelegter Tab überschrieb beim Zurückkehren Nektar und Karten des anderen.
**Lösung:** `store.teil()` in `02-state.js` liest vor jedem Schreiben und führt beide Änderungen zusammen (`store.mix`). Nur für Karten und Nektar. Test: `node tools/geraete-test.mjs F`. Grenze: Schreiben beide Fenster im selben Augenblick, kann noch etwas verloren gehen.

## Etappe 2: Verteidigerinnen, Kartenplätze, Duell 5/10, Duell-Deck
**Auftrag:** Wie gezeigt einbauen, dazu ein eigenes Duell-Deck.
**Ergebnis:** `04g-wache.js` (Verteidigerinnen), `PLATZ` und `rvn()` (Plätze), `DU.n` (Größe des Duells), `cards.duel` (Duell-Deck je Größe, Seite `ddeck`). Ohne eigene Wahl schlägt das Spiel ein Duell-Deck aus dem Level-Deck vor.
**Tests:** `geraete-test.mjs` lässt sich teilen (`G 1/3`). Bot mit Verteidigerinnen: `revier-bot.mjs 4,7 2 gut - wache`.

## Biome ruhiger, Übergänge weicher
**Auftrag:** 79 Biome behalten, aber „bessere Übergänge und weniger Schnickschnack“. Die vier bestätigten Räume nicht anfassen.
**Ergebnis:** `tools/entwurf-v16/ruhig.js` zeichnet alle 79 Räume. Gewicht je Raum auf einem 2-px-Raster, mit Wolken verzogen und normiert. Ohne `ctx.filter`, damit die Rechnung so ins Spiel kann (Etappe 1).
**Nächster Schritt:** erst nach dem Ja des Nutzers mit dem neuen Nest einbauen.

## 5 Stufen für Biome und Tiere
**Auftrag:** Wird aufgewertet, verändern sich Biom und Tier sichtbar mit, insgesamt 5 Stufen, je seltener desto kreativer.
**Ergebnis:** 8 Beispiele (`tools/entwurf-v16/fuenf.js`, Szenen `st5a` bis `st5d`), je Seltenheit eine Ameise und ein Insekt. Noch nicht im Spiel.
**Nächster Schritt:** nach dem Ja alle übrigen Arten zeichnen, dann mit dem neuen Nest einbauen (Etappe 1).

## Alle Legendären in 5 Stufen
**Auftrag:** Zeigen, wie die Legendären aussehen, danach entscheidet der Nutzer über das Go für alle Arten.
**Ergebnis:** 12 Arten in 6 Bildern (`legendaer.js`, Szenen `leg1` bis `leg6`), noch nicht im Spiel. Aufwerten mit Chitin und die 79 Biome sind bestätigt.
**Nächster Schritt:** nach dem Go die übrigen Arten zeichnen, dann Etappe 1 einbauen.

## Alle übrigen Arten in 5 Stufen, dann Etappe 1
**Go vom 24.12.:** „Jaa hast mein Go“ gilt für alle übrigen Arten und danach den Einbau mit dem neuen Nest.
**Ergebnis:** 61 Tiere in 22 Bildern gezeichnet und geprüft. Zusammen 81 Tiere mit je 5 Stufen.
**Nächster Schritt:** Etappe 1 ins Spiel bauen.

## Etappe 1: Neues Nest im Spiel
**Ergebnis:** Code in `04f-revier.js`, `06b-nestbild.js`, `07d-revier-ui.js`, `05e-futter.js`; `05d-biomlib.js` wird von `tools/biomlib.mjs` erzeugt.
**Gelernt:** Die Zeichnungen aus `entwurf-v16` überschrieben `SPECIES`, dadurch blieben Verteidigerinnen im Nest. Sie bekommen jetzt eine Kopie, der Rauchtest prüft das.
**Balance:** Bot, je 1 bis 3 Läufe. Schwer sind Level 27 und 30 (je 1 von 3 gewonnen).
**Nächster Schritt:** Rückmeldung zum Nest, dann Etappe 3.

## Neue Bedienung und Futterklumpen
**Auftrag:** Aufteilung A mit besseren Symbolen, Futter als einfarbige Klumpen je Fundart, im Lager ein bunter Haufen.
**Ergebnis:** `07d-revier-ui.js` (Leiste, Feld unten, Info), `06c-symbole.js` (erzeugt), `06b-nestbild.js` (Klumpen), `tools/bedien-test.mjs` (38 Prüfungen).
**Gelernt:** Der Tipp, der ein Feld öffnet, darf darin nichts auslösen. Duelltests brauchen je einen eigenen Server.
**Nächster Schritt:** Etappe 3 (Level bis 50, Zähmen).

## Zähmen, Larven und 50 Insekten im Spiel
**Auftrag:** Alles, was zu den Ameisen gehört, plus zähmbare Tiere. Überall auf der Karte, nicht einfach. Eine Blüte wirkt begrenzt. Zähmen ab Level 20, Larven ab 25.
**Ergebnis:** `01b-zahm.js`, `04h-zahm.js`, `07h-zahm-ui.js`, Prüfung mit `tools/zahm-test.mjs` (alle vier Seltenheiten, Larven, alle 50 Arten).
**Gelernt:** `ctx.filter` auf der ganzen Karte kostete 5 Sekunden je Weltaufbau. Filter immer auf das kleine Bild anwenden.
**Nächster Schritt:** Level 32 bis 50.

## 50 eigene Fähigkeiten, Chitin beim Einzug, Lobby
**Auftrag:** Der Reihe nach: 50 Fähigkeiten (je seltener, desto besser), Chitin beim Einzug, Insektenbuch, Lobby, Schwerpunkt des Volks. Lobby-Skizzen noch einmal zeigen.
**Stand:** Chitin eingebaut (`zChit` in `04h-zahm.js`). Fähigkeiten als Bilder gezeigt, warten auf Ja. Lobby-Skizzen gezeigt, warten auf Antwort.

## Königin, Schatzkammer, Lobby (Skizzen) und 50 Fähigkeiten (gebaut)
**Auftrag:** Lobby außer Bild 3 weiter ausarbeiten, Königin spannender und wächst mit dem ganzen Nest, Laden neu mit Marketing und mehr Farbe, darf stärker machen. Fähigkeiten und Insektenbuch bestätigt.
**Stand:** Skizzen in `vorlagen/koenigin`, `vorlagen/laden`, `vorlagen/lobby_neu` (Quelle `tools/entwurf-lobby`), Ja steht aus. Gebaut: 50 Fähigkeiten, Insektenbuch-Belohnung.
**Offen:** bessere Fähigkeiten für acht Ameisen, die nur eine Zahl haben (lasius, tapino, lino, pogono, myrmeco, atta, oeco, cata). Erst nach dem Ja.

## 25.12. Rückmeldung vom Testen
Tempo von Laufen, Graben und Bauen deutlich senken, ohne die Schwierigkeit zu ändern. Kamera startet nah bei der Königin und zoomt mit dem Nest heraus, Funde bleiben versteckt. Texte gehen weg und verdecken nichts. Brutstätte und Eingang (innen und oben passend) zuerst als Skizzen.

## 25.12. Schatzkammer, Lehmwiegen, acht Fähigkeiten, Feinde an der Brut (gebaut)
**Auftrag:** Bestätigte Skizzen einbauen, Feinde greifen auch die Brut an. Danach Skizzen: Hügel je Biom, sieben deutlich verschiedene Königinnen mit Fähigkeiten nach Seltenheit, drei hochwertige Lobbybilder nach demselben Grundsatz.
**Stand:** Gebaut und getestet, Spiel aktualisiert (v15). Skizzen liegen in `vorlagen/huegel`, `vorlagen/koenigin_neu`, `vorlagen/lobby_drei`, Ja steht aus.
**Stand:** Lobby 1 bestätigt. Königinnen als echte Ameisen, nur unterstützende Fähigkeiten, Hügel je Königin gezeichnet. Nach dem Ja alle drei zusammen einbauen.

## 25.12. 15 Königinnen, Hügel, fließende Lobby
**Auftrag:** Acht weitere Königinnen (zusammen 15, genau 3 legendär) als echte Ameisen mit kleiner Hilfe fürs Volk, eigenem Hügel und 5 Stufen. Lobby 1 schöner und fließender.
**Stand:** Skizzen in `vorlagen/koenigin_neu`, `vorlagen/huegel`, `vorlagen/lobby_koenigin`, Ja steht aus. Danach alles zusammen einbauen.
**Go (25.12.):** einbauen, Freischaltung bis Level 50 verteilen. Dazu fünf Ideen für Mutation und Kreuzung der Königin nur als Skizze zeigen.

## Auftrag 25.12.: Hauptgeschichte und zwei Arten von Leveln
Eine Geschichte für Ameise, Biene und Spinne ausarbeiten, je Team aus eigener Sicht, Beginn mit Krieg, Kampf, Hunger, dann Neuaufbau. Kreuzung und Duell in der Handlung verankern, die Netzherrin als Kreuzung. Volkslevel (EXP) und Story-Level trennen und durchrechnen. Nur Konzept und Skizzen, Bau erst nach dem Ja. Ergebnis: `GESCHICHTE.md`, `vorlagen/geschichte/`.

## Auftrag 25.12.: Vorfilm, Teamwahl, mächtige Königinnen
Geschichte spannender machen, einen Vorfilm wie im Cartoon entwerfen, danach die Teamwahl mit drei epischen Königinnen, Grenze je Kapitel streichen (nur Volkslevel 50). Nur Vorschau und Skizzen. Ergebnis: `vorlagen/geschichte/Vorfilm.mp4`, Bilder 4 bis 11, Quelle `tools/geschichte/` (`maechtig.js`, `film.js`, `video.mjs`).

## Auftrag 25.12.: Längerer Film, Wahl vor der Larve, Königinnen als Mittelding
Film flüssiger (60 Bilder je Sekunde, echte Lauf- und Flugbewegung) und länger, Teamwahl vor den Larvenfund ziehen, danach die Flucht der gewählten Königin zeigen, die ins Tutorial führt. Königinnen neu als Mittelding aus Bösewicht und Heldin. Nur Vorschau. Quelle `tools/geschichte/` (`mitte.js`, `film.js`, `video.mjs`, `bogen.mjs`).

## Auftrag 25.12. abends: Einbauen und offene Punkte abarbeiten
1. Grafik der Dinge auf 3D-Niveau heben (Form, Material, Schatten), Königinnen und Film im selben Stil. 2. Film 1, Teamwahl, Film 2 ins Spiel, führt ins Tutorial. 3. Debug-Werkzeug, mit dem Fehler schnell zu finden sind. 4. Offenes der Reihe nach: EXP und Sterne, Geschichte Level 1–31, Level 32–50, Zucht/Mutation/Kreuzung/Erbstücke, fünf Modi. Nach jeder Etappe testen, Leitfaden nachführen, sichern, Spiel aktualisieren.

## Auftrag 25.12. nachts: Design überall, dann Splitterraub
Design D (Rinde, Lehm, Holz, Chitin, Bernstein) auf alle Knöpfe, Felder und Fenster, danach Splitterraub als zweite Duellart, normales Duell unverändert. Test: `tools/raub-test.mjs` (zwei echte Spiele gegeneinander), Bilder aller Seiten: `tools/seiten-bilder.mjs`. Danach offen: Film verbessern, vier weitere Modi.

## Auftrag 25.12.: Film auf Kinoniveau
1. Teamwahl: Königinnen bildfüllend und mächtig, neues Aussehen (die bisherigen 3D-Königinnen findet der Nutzer langweilig, Richtung erfragt). 2. Schlacht: klare Linien statt Haufen, jede Biene eigene Haltung. 3. Blitz mit Verästelung und Licht, Riss im Herz als echter Bruch. 4. Filmmusik mit freier Lizenz (`CREDITS.md`). Erst Skizzen, dann einbauen. Danach nach Erde und Wiese fragen.

## Fassung 23 (25.12.): Königinnen und Sprüche
Auftrag: die drei neuen Königinnen bauen, je Anlass 10 Sprüche für jede. Erledigt: Film und Teamwahl mit neuen Modellen, 11 Anlässe × 10 Sprüche × 3 (`src/js/04o-sprueche.js`), 10 Streitgespräche in der Teamwahl, Sprechblase (`src/js/07l-hof.js`), Test `tools/hof-test.mjs`. Danach offen: Skizzen Schlacht, Blitz und Riss im Herz, Musikwahl, dann nach Erde und Wiese fragen.

## 25.12. Bewegung und Bedienfeld
Wunsch: „die Insekten brauchen richtige Animationen … benutze Blender vernünftig … das selbe gilt für Bedienfelder … Es soll mit den Symbolen etc. bedienbar sein“.
Auftrag: Alle Tiere bekommen Gelenkmodelle aus Blender mit eigenen Bewegungen je Aufgabe. Das Feld im Spiel wird nur über bewegte Symbole bedient, ohne Sätze.
Stand: Ja für alles (25.12.): Insekten so einbauen, Bedienfeld so einbauen (Info und Auflösen auf langem Drücken), Schlacht, Blitz und Riss im Herz samt Musik „Titan“ in den Film. **Insekten gebaut** (`05i-tierwerk.js`). **Bedienfeld gebaut** (`07da-feld.js`, dazu Zähmen, Ziele und Anleitung mit Symbolen). **Bewegung in Menüs und Fenstern gebaut** (`07m-leben.js`). **Film gebaut** (`07j-film.js`, Musik `assets/musik`). Danach: alle Tests, Fassung 24, dann nach Erde und Wiese fragen.

## 25.12. abends: Großer Umbau (Sprachnachricht des Nutzers, Punkt für Punkt)
Auftrag: Die ganze Welt auf das Niveau der Blender-Ameisen heben und aus Abkürzungen echte, sichtbare Abläufe machen. Aussehen erst als Skizze, klare Regeln direkt bauen.

**A Aussehen, erst Skizze, dann Ja**
- [x] 1 Erde im Nest im Stil der Königin, nicht mehr matschig und knetig
- [x] 2 Welt draußen: Wiese, Bäume, Büsche, Äste, Steine, alles stimmig
- [x] 3 Futter neu im Stil der Königin, richtige Größe, verbindet sich mit dem Raum
- [x] 4 Symbole neu, von Hand getuscht, zeigen die Handlung (ersetzt die Köpfe)
- [x] 5 Königinnenkammer und Brutstätte mit eigenem Biom, kein rosa Leuchten
- [x] 6 Futterlager mit eigenem Biom
- [x] 7 Duftspur schön und als ungefähre Richtung
- [x] 8 Lobby lebendig: Himmel, Sonne, Wolken, Wetter der Spielwelt, Bäume, laufende Tiere
- [x] 9 Sichtbare Verletzungen: Beine, Fühler, Kiefer und Teile des Hinterleibs fehlen, in drei Stufen, langsamer je schwerer, Blutspur, wächst beim Erholen nach. Keine Risse
- [x] 10 Baustelle in Stufen: erste Skizze zu einfach, Nutzer will es „noch detaillierter“. Neu zeichnen, zeigen, dann bauen

**B Abläufe**
- [x] 11 Start nur mit Königin, ein Arbeiterinnen-Ei, Rest Futter für die erste Sammlerin
- [x] 12 Bauen: Futter holen, tragen, arbeiten, zurück; gemeinsam; stärkere Arten tragen mehr
- [x] 13 Arbeiterinnen sammeln nicht, bei vielen teilen sie sich auf
- [x] 14 Graben ein wenig schneller
- [x] 15 Umzug der Königin als Animation, Animation für jede Tätigkeit
- [x] 16 Ein Block reicht für das erste Kampftier (große mehr), nah an der Königin erlaubt, ein Block Abstand, Kreuzungen dürfen fließen
- [x] 17 Duftspur: natürliche Bewegung statt gerader Linie
- [x] 18 (Regeln und zehn vorhandene Arten, neue 10 Arten warten aufs Ja) Feindliche Nester draußen, Trupp zieht sichtbar heran, auf der Wiese aufzuhalten, Ziele Futter, Brut, Chitin, Königin
- [x] 19 Überfälle zufällig verteilt und häufiger, Anzahl nach Level

**C Bedienung und Einstieg**
- [x] 20 Keine aufploppenden Kommentare, keine Namen im Nest
- [x] 21 Anleitung klappt zu einem Knopf zusammen
- [x] 22 Eine kompakte Anleitung in Level 1 (Ja 26.12.): Graben, Bauen, Lager, Umzug, erster kleiner Angriff, dann kurz Karten und Laden. Level 2 und 3 werden echte Level, 50 bleiben
- [x] 23 Ruckeln und Ladezeit: Ursache finden und beheben

**D Karten, Laden, Geschichte**
- [x] 24 Oberkategorien, Pflichtrollen im Deck ✔ (26.12.): Symbol klein auf der Karte, groß auf der Rückseite
- [x] 25 Zweite, seltene Währung
- [x] 26 Gratiswabe alle 24 Stunden und kleine Geschenke
- [ ] 27 Film, Schlacht: Beine und Fühler fallen ab, kurz, hart und episch, kein Disney-Film (Wirkung wie im Anime, aber unser Stil)
- [ ] 28 Film, Flucht (zuerst Ameise, danach Biene und Spinne genauso): Königin schwer ramponiert, kommt kaum voran, findet unterwegs etwas Futter, gräbt sich ein, hinterlässt mit letzter Kraft eine **gewöhnliche** Königinnenlarve, die sich von der eigenen Mutter ernährt. Mit dieser gewöhnlichen Königin startet das Spiel

## 26.12.: Schatzkammer, Aufgaben, Duell und Karten verbessern (Nutzer)
„Die Schatzkammer, Aufgaben, Duell und Karten müssen auch verbessert werden.“ Alle vier Bereiche im neuen Look (Methode der Königin, getuschte Symbole). Erst Skizzen, gebaut wird nach dem Ja.
- [x] Schatzkammer
- [x] Aufgaben
- [x] Duell
- [x] Karten

## 26.12.: Vier Bereiche einbauen (Fassung 27)
Schatzkammer (4 Seiten, wachsender Inhalt, Geschenk der Königin), Aufgaben (werden schwerer, passen sich an), Duell und Karten nach `vorlagen/welt/` im getuschten Stil einbauen. Bedienung, Preise und Freischaltungen bleiben.
- [x] Tuschewerkzeug ins Spiel, Schrift
- [x] Schatzkammer samt Öffnen und Geschenk
- [x] Juwelen mit Insekten, Erbgut, Mutation nach Volkslevel
- [x] Aufgaben: Schwierigkeit
- [x] Duell, Karten
- [x] Alle Tests, Fassung 27

Stand Fassung 27: eingebaut und geprüft, neuer Test `tools/laden-test.mjs`, Bilder mit `tools/bereiche-bilder.mjs`. Offen aus dem Großen Umbau: 9 bis 12, 15 bis 19, 22 bis 25, 27 und 28.

## 26.12.: Kompletter Check-up, Fassung 28
- [x] Tiere auf allen Karten mittig und ganz im Bild (257 vermessen)
- [x] Schatzkammer-Fenster, Kartenblatt, Königin, Erbstücke, Mutationsbuch: nichts mehr abgeschnitten
- [x] Eigene Arten behalten ihren vollen Namen
- [x] Weltkarte ohne Kanten, hochkant richtig geteilt; Freies Spiel mit Bildern der Arten
- [x] Meldungen verdecken die Leiste nicht; Ameisen stehen nicht im Raster im Schacht
- [x] Offen, Nutzer fragen: Erfolge passen noch zum alten Spiel

## 26.12.: Skizzen Spielstart und Erfolge
- [x] Spielstart als Bildfolge in echter Spielgrafik (`tools/entwurf-start/start.mjs`)
- [x] Zwölf neue Erfolge als Trophäen (`tools/entwurf-start/erfolge.js`)
- [x] Ja des Nutzers zu Start und Erfolgen (26.12.)
- [x] Bildfolge Film: Schlacht, Flucht, letzte Larve, sie frisst die Mutter, Kokon, junge Königin (`tools/entwurf-start/ende.mjs`)
- [x] Erfolge einbauen (Nektar nur für die vier schwersten, `src/js/07b-ach.js`, Bilder `tusche-bauen.mjs nur=^erf`)
- [x] Spielstart mit Königin allein einbauen (`alleinStart`, `alleinSchritt` in `04f-revier.js`, Test `tools/start-test.mjs`)
- [x] (Fassung 30) Film umbauen (Ja 26.12.): 8 Bilder aus `film_ende.jpg`, die Schlacht episch und detailliert, Gliedmaßen fallen ab; Bernsteinlarve in der Geschichte erst später finden lassen
- [ ] Film als echtes Blender-Video: Figuren mit Gelenken, flüssige Bewegung, echte Kamera. Zuerst der Zweikampf als Probe, nach dem Ja der ganze Film.
  - Werkzeug: `tools/natur3d/gelenk.py` (Figuren an den Gelenken zerlegt, Füße setzen selbst nach, Knie, Kopf, Kiefer, Fühler, Hinterleib und Umhang schwingen nach), `tools/natur3d/filmduell.py` (Szene, Regie, Kamera, Teilchen, Hieb). Aufruf: `filmduell.py <Ordner> von=0 schritt=3 breite=960 proben=10 kerne=1`, dreimal nebeneinander mit von=0,1,2. Gemessen: rund 8 s je Bild, ganzer Film (79 s) rund 4 Stunden.
- [ ] Alles im Film 3D: Feuer, Rauch und Hieb im Zweikampf als Körper statt Flächen, danach alle Szenen von Film 1 und 2 ohne 2D-Teile.

- [x] Fassung 31 (26.12.): gemeinsam bauen, Reviere ab einem Block, zufällige Überfälle, natürliche Wege. Live-Fassung `1798241814-a845`
- [x] Verletzungen eingeschaltet, Blutspur und Nachwachsen im Spiel (Fassung 32)
- [x] Geist, Namensfrage, Name in Geschichte und Duell statt Karmina (Fassung 32)
- [x] Stein im Nest als ein ganzer Fels, mit der Erde vermischt (Nutzer 26.12.)
- [x] Baustelle: zweite Skizze `vorlagen/baustelle/baustelle2.jpg` gezeigt, Ja steht aus
- [x] Geist erklärt bis Level 50 jede Neuheit genau einmal und kurz (Nutzer 26.12.) (gebaut)
- [x] Baustelle: dritte Skizze, lebendiger (zweite abgelehnt: zu stumpf)
- [x] Geist erklärt bis Level 50 jede Neuheit einmal (Fassung 34, `tools/neues-test.mjs`)
- [x] Baustelle: Futter einmassieren, Nummer 1 gewählt, zweiter Durchgang und Einbau
- [ ] Film in 3D: Probe Zweikampf gezeigt (`vorlagen/start/Zweikampf_Probe.mp4`), Aussehen ✔, Schlag muss treffen, mehr Wucht und Effekte, danach lückenlos jede Szene von Film 1 und Film 2
- [x] Teamwahl als angehaltener Film: Nr. 1 „Die Zeit steht“ gebaut (`07i-teamwahl.js`), Zeile antippen erklärt sie, Bienen und Spinnen nur ansehen
- [x] Film 2: das Dreieck (dritte Königin mischt sich ein, die gewählte flüchtet), für alle drei Völker (gebaut, Biene und Spinne später)
- [x] Klingen treffen jetzt Knie und Fühler wirklich (gemessen 0,06 und 0,01), Glied fällt erst bei Berührung, Einschlag, Funken, Trefferpause
- [x] Kampf neu: Karmina verliert mehrere Gliedmaßen und fällt gerade um, Lavinia greift ein, Karmina flüchtet. Dabei die Kamera weiter weg: zweiter Treffer lag über dem Bildrand, der Einschlagstern verdeckt die Klinge (gebaut, Video rechnet)
- [ ] Danach alle übrigen Szenen von Film 1 und 2 in 3D, dann einbauen
- [x] Baustellen: „jede knetet ihren eigenen Klumpen“ einbauen
- [x] Film 1, letzte Einstellung: Kamera kreist 2–3 Mal um alle drei und hält im Bild der Teamwahl (gebaut, Video rechnet)
- [ ] Mehr Kamera im ganzen Film
- [x] Film 2 unter der Erde in 3D (`tools/natur3d/filmhoehle.py`): Zusammenbruch, letzte Kraft, Tod, Larve frisst, Kokon, junge Königin; Endfassung mit 60 Bildern fehlt noch
- [x] Film 2: Flucht mit letztem Bissen und Eingraben in 3D (zwischen `filmrettung.py` und `filmhoehle.py`) (gebaut, Video rechnet)
- [x] Film 1 in 3D: Weltenbaum, Bund, Herz zerbricht, Kälte und Hunger, Anklagen, Aufmarsch, Schlacht (gebaut, Video rechnet)
- [x] Teamwahl-Bilder aus `filmkreis.py teile=1` neu gerechnet (`assets/film/f_tw_*.webp`)
- [x] 3D-Film im Spiel: `assets/video/film1.mp4` und `film2.mp4` werden abgespielt, sobald sie da sind, mit Texten, Musik und Schlaggeräuschen auf den gemessenen Treffern (`07j-film.js`: `VS`, `VTEXT`, `VHALL`, `VSPR`). Ohne Datei läuft der gezeichnete Film. Test: `tools/video-test.mjs`
- [x] Beide Filme als Vorschau (960 px, 24 Bilder) fertig und im Spiel
- [ ] Endfassung mit 60 Bildern, groß, nach dem Ja. Dabei im Kampf nach der Teamwahl Bild 200 bis 230 (24er Zählung) die Kamera weiter weg: Karminas Hinterleib verdeckt viel
- [x] Fassung 35 (26.12.): Baustellen mit Futterklumpen, 33 von 33 Tests grün (Hof einzeln wiederholt), Spiel aktualisiert, Version `1798249601-c0ac`

## 26.12.: Testmenü (Fassung 36)
Auftrag: Der Nutzer springt beim Testen gezielt an jede Stelle, ohne alles durchzuspielen, und verliert dabei nie seinen Spielstand.
- [x] Knopf in Lobby und Spiel, sechs Bereiche, 50 Level in drei Bauständen
- [x] Ereignisse starten selbst ein passendes Level, wenn das laufende nicht passt
- [x] Sicherung und Rückkehr, auch nach Neuladen geprüft
- [x] Nebenbei behoben: Das Endfenster klappte verspätet auf, wenn inzwischen etwas anderes lief
- [ ] Vor der öffentlichen Veröffentlichung ausschalten

## 26.12.: Dreikampf neu, über das ganze Feld
- [x] Ablaufplan mit verschiedenen Bewegungen und Orten, Umgebung geht kaputt (Bäume, Boden, Glut)
- [x] Jeder Kamerastoß liegt auf einem gemessenen Treffer, keine Körper ineinander
- [x] Endbild für die Teamwahl bleibt gleich
- [x] Kamera hält Abstand zu Körpern und Bäumen, für jedes Bild nachgemessen
- [x] Vorschau gezeigt (26.12.), Rückmeldung offen
- [x] Dieselbe Regel für den Kampf in Film 2 (`filmrettung.py`), Vorschau mit 461 Bildern gerechnet und gezeigt (26.12.), Ja offen. Danach behoben (`gelenk.py`): Der Umhang folgt dem Hinterleib und klappt nicht mehr um, gilt ab der Endfassung

## 26.12.: Ergänzung des Nutzers
- [x] Film, Abschnitte vor dem Kampf: genauso detailliert in 3D wie der Kampf (Film 1 komplett gerechnet, 71 s, `assets/video/film1.mp4`, gezeigt 26.12., Ja offen)
- [ ] Ameisen: alles mit ✔ fertig bauen und ins Spiel bringen
- [x] Gegner-Nester: Familie, Größe, Trupp, Takt und Verhalten je Level und Volksstärke verschieden, immer schwerer (gebaut)
- [x] 20 Feinde mit eigenem Nest und eigener Angriffsart, Skizze ✔ (26.12.), wird gebaut

## 26.12.: Alles lebt, Feinde wohnen draußen (Zweig `claude/ameisen-tun`)
Auftrag: Jede Tätigkeit ist zu sehen, auch der Umzug der Königin. Angriffe kommen aus echten Nestern auf der Wiese und passen sich dem Spieler an.
- [x] Umzug als Zug durch die Gänge: Späherinnen vorn, Königin, Trägerinnen mit Eiern und Futter (`06g-umzug.js`, `tools/umzug-test.mjs`)
- [x] Handgriffe sichtbar: aufheben, ablegen, Erde hinauswerfen, legen, fressen, schlüpfen, Larven füttern (`06h-gesten.js`, `tools/gesten-test.mjs`)
- [x] Feindnester (`04p-feindnest.js`, `tools/nest-test.mjs`): je angreifende Art ein Nest, höchstens drei zusätzliche; Trupp läuft sichtbar los, sucht, findet; Warnung erst beim Fund; Ziele Futter, Brut, Chitin, Königin mit Ausnahmen; zerstörtes Nest schickt niemanden und entsteht nach 170 bis 290 Sekunden woanders neu
- [x] Stärke nach Spieler: übliche Kraft über Level 2 bis 50 gemessen (`fnSoll`), zwölf schwere Level nachgeprüft: 25 von 48 Siegen, keines unmöglich
- [x] Zusammengeführt mit „Ruckeln“, Fassung 37 (26.12.). 34 von 39 Tests im ersten Lauf grün, die fünf übrigen behoben und einzeln wiederholt. Echter Fehler dabei: Feld `z` am Eindringling war schon das Kennzeichen wilder Tiere, heißt jetzt `fz`
- [x] Vier übrige Spielmodi skizziert (`tools/entwurf-modi/`), Ja abwarten
- [x] Vier Spielmodi bauen (nach dem Ja)
- [x] Fassung 38 (26.12.): neue Teamwahl im Standbild, 39 von 39 Tests grün, Spiel aktualisiert, Version `1798261887-d1d7`
- [x] Fassung 39 (26.12.): Film 1 (71 s) und Film 2 (69 s) in 3D im Spiel, 39 von 39 Tests und Videotest grün, Version `1798271368-c4c9`. Offen: auf einem echten iPhone ansehen

## 26.12.: Film-Feinheiten und Spielmodi
Auftrag: Film behält Ablauf und Look. Larve beißt sichtbar Stücke ab, Kokon wird wirklich gesponnen, Musik geht von friedlich zu düster, Figuren reden in Sprechblasen, nichts wirkt nach KI.
- [ ] Larve: Biss, Stück reißt ab, kauen, schlucken, Loch wächst genau dort
- [ ] Kokon: Larve spinnt selbst, Faden kommt aus dem Mund, Schicht um Schicht
- [x] Musik friedlich zu düster, passend zu den Schnitten
- [x] Sprechblasen in Film 1 und 2, folgen den Köpfen
- [ ] Durchgang „Nicht nach KI“ durch alle Szenen
- [x] Urei und Kronenjagd bauen ✔
- [x] Eroberung und Lange Nacht: entfallen (Nutzer 26.12.)
- [x] Alle vier Modi auf Fehler prüfen, faire Suche, eigene oder Zufallskarten
- [x] Hochwasser: gebaut, getestet, Testmenü (Fassung 41)
- [x] Belagerung umbauen: Nest selbst graben, bauen, sammeln, alles beschleunigt oder billiger (Ablauf, Fallen und Sturm stehen schon). Vorher: Ja unter der Bedingung „Maps mehr dekorieren“; eigene Karten oder Zufallskarten; dann bauen (gebaut, Tests grün, in Fassung 42)
- [x] Sonnenjuwel: Kern ohne Stern, glüht von innen (Skizze sonnenjuwel2.jpg), danach zweite Währung einbauen

## Danach (Nutzer 26.12.)
- [ ] Kampf-Animationen im ganzen Spiel, alle Tiergruppen und Gegner: erst bewegte Probe, dann Einbau. Beginn erst, wenn die aktuellen Aufgaben fertig sind

## 26.12.: Belagerung mit 5 Minuten, ohne Baustopp, mit Täuschung
- [x] Weiterbauen die ganze Partie, Angriff ab Minute 3, Heer aus dem eigenen Volk
- [x] Lockkammern, verborgene Königin, Überraschungen nach dem Spähen
- [x] Computer baut mit, Balance mit ganzen Partien gemessen
- [x] Alle Tests, Fassung 43 (60 von 60)

## 26.12.: Film 2 mit Wahl der Königinnenart
- [x] Skizzen: Wahlbild im Kokon (Entwicklung von innen: Video folgt)
- [x] Drei Königinnenarten vom Nutzer bestätigt: Mutter, Gräber, Sammler
- [ ] Film: Einspinnen im Liegen, Entwicklung innen, Baby-Ameise frisst und wächst (für alle drei)
- [ ] Wahl im Spiel einbauen, führt ins Tutorial, Testmenü, Tests

## 26.12.: Fassung 44, Sonnenjuwel im Spiel
- [x] Zweite Währung: 3 je Boss, 10 je Gebiet, 100 für das volle Insektenbuch, jede Belohnung genau einmal
- [x] Alle Pakete für Nektar oder Sonnenjuwelen (1 Juwel = 20 Nektar)
- [x] Infofenster je Paket: Beschreibung, Wahrscheinlichkeiten, alle ziehbaren Karten
- [ ] Später, wenn das Spiel sitzt: Rüstungen und Nest-Designs für Sonnenjuwelen (erst Skizzen)
- [x] Seite mit vier Paketen Sonnenjuwelen (bezahlen erst später)
- [x] Fassung 44: alle 60 Testgruppen grün, Spiel aktualisiert (26.12.)

## 26.12.: Nachprüfung aller Wünsche (Nutzer: „Alle meine Ideen umgesetzt und nichts vergessen?“)
Alle 146 längeren Nachrichten im Original gelesen und mit dieser Liste verglichen, unsichere Punkte im Code nachgesehen. Offen:
- [ ] Königinnenwahl im Kokon ins Spiel, neue Filmteile, Endfassung 60 Bilder
- [ ] Kampf-Animationen im ganzen Spiel
- [ ] Bienen, danach Spinnen als spielbare Völker, mit eigener Sicht der Geschichte und Film
- [x] Belohnung fürs Einladen von Freunden (Wunsch vom 23.12.)
- [ ] Werbevideos für Sonnenjuwelen (Wunsch vom 25.12.), Bezahlen, eigener Server
- [x] Fassung 45 aktualisiert: Seite „Sonnenjuwelen kaufen“, 60 von 60 Tests grün
- [x] Neuer Flug in den Kokon gerendert (`vorlagen/film/im_kokon.mp4`)

## 26.12. abends: Königinnenwahl und Kampfprobe
- [x] Königinnenwahl im Kokon im Spiel: Bild, Musikschleife, Wahl wird erste Königin, Testmenü, Filmtest
- [ ] Endbilder ab dem Kokon in drei Fassungen (`voll.sh` rechnet: Geburt, Kokon, Flug, dann mutter, graeber, sammler), danach film2 bis Bild 913 und film3_*.mp4 schneiden, Videotest, Fassung 46
- [x] Kampfprobe bestätigt
- [ ] Kampfbewegungen in alle Kämpfe: Ameisen, Verteidigerinnen, Gezähmte, Kreuzungen, Mutierte, 20 Feinde, Bosse, Feindnester; draußen, Nest, Duell, sechs Modi
- [ ] Epische Tiere: stärkere Effekte. Legendäre: Signature-Move als Gnadenstoß, zufällig, erst Probe zeigen
- [ ] Stufe, Mutation, Zucht, Kreuzung verändern Bewegung und Effekt sichtbar
- [ ] Messen: Tempo auf schwachen Geräten, Test je Tiergruppe
- [ ] Gnadenstöße dritte Fassung: zwölf verschiedene Abläufe, passend zur Fähigkeit, mit Wirkung im Spiel (erst zeigen)
- [ ] Killcam: 3 je Seltenheit (12), eine frei, Rest ziehen, tauschen, beide Spieler sehen sie (erst Skizzen, dann Laden, Auswahl, Netz)
- [ ] Killcam: danach sechs lustige (je zwei bei Selten, Episch, Legendär), nur zum Ziehen

## Ameise abschließen (Reihenfolge Nutzer 27.12., geändert: „mach die killcams jetzt zu erst wenn du eh am Film machen bist“)
- [ ] Danach Punkt 2 und der Rest (Nutzer 27.12.: „Dann 2. und den Rest“)
- [ ] 0 ZUERST Killcams, der Film rechnet nebenher: acht in 3D, dann sechs lustige als Skizzen, Auswahl und Ziehen (jede erst zeigen)
- [ ] 1 Film: Sammlerin fertig rechnen, schneiden, KI-Look prüfen, Nutzer zeigen, danach 60 Bilder
- [ ] 2 Königinnenwahl im Kokon mit dem Film ins Testspiel (Fassung 46)
- [x] 3 Balance (27.12.): alle Level und Modi mit dem Testspieler, Level 12 und 24 zuerst
- [ ] 4 Komplett durchspielen: Film, Tutorial, bis 50, alle Modi
- [x] 5 Belohnung für eingeladene Freunde, erst Skizze

## Check-up Ameisen (Nutzer 27.12.: „nur scannen und auflisten, nachdem wir mit den Videos fertig sind machen wir uns daran“). NICHT vor den Videos beginnen
Schnellscan aus Code und Bildern des letzten Rundgangs (Fassung 45, 844 × 390), nichts davon nachgespielt.
**Fehlt im Spiel**
- [x] Königinnenwahl im Kokon samt neuem Film (Fassung 46, 27.12.)
- [x] Alle zwölf Killcams in 3D im Spiel (27.12.), im Testmenü einzeln abspielbar; Computergegner nutzen alle
- [x] Killcams: Auswahlseite, Vorschau aller zwölf, Ziehen aus Juwelen (27.12.)
- [ ] Killcams: sechs lustige (Skizzen auf sein Wort); kleine Bewegungsreste laut LEITFADEN
- [ ] Bezahlen, eigener Server (dann Einladungen dort prüfen); Werbevideos; Rüstungen und Nest-Designs (später)
- [ ] Einstellung „weniger Blut“ (Frage offen); Finger halten ruft Hilfe (Vorschlag, nie gebaut)
**Fähigkeiten**
- [ ] Feuerameise: wirkt nur bei Regen, in Gebieten ohne Regen also nie
- [ ] Gegen die eigene Regel „nicht nur eine Zahl höher“: Rossameise, Türsteherameise, Bulldoggenameise, Treiberameise prüfen
- [ ] Zu ähnlich: Tarnung/Unsichtbar (s1, s3, h2, m2, Schattenkönigin), Vierfachschlag (odonto, m0), Umkehren/Zögern der Feinde (w1, s2, z0, k1)
- [ ] Doppelte Namen: Pilzgarten (Königin und Blattschneiderin), Alarmduft (Königin und Wespe)
- [ ] Königinnen: sieben geben nur „etwas schneller/mehr“, Wirkung sichtbar machen; Sammelnde und brutrettende Kräfte in den kurzen Modi prüfen
**Modi und Zeit**
- [ ] Normales Duell: ab Minute 10 schwächt Dürre beide Königinnen, Ende spätestens etwa Minute 16. Nirgends angesagt (Berichtigung: ein Zeitlimit gibt es also)
- [ ] Splitterraub, Urei, Kronenjagd bis 10 Minuten, Hochwasser 3+3+2, Belagerung 5 Minuten Aufbau: gegeneinander messen
- [ ] Langes Level 49 (letzte Welle bei Spielzeit 1070, sonst 350 bis 760); Level 12 und 24 Balance
- [ ] Alle Modi mit schwachem, gleichem und starkem Gegner sowie kleinem und großem Deck durchspielen
**Ansicht und Überlappung**
- [ ] Nest: schwarze Ameisen stehen als Knäuel übereinander und auf der Königin
- [ ] Bauen: Hinweis liegt über der Baustelle, Leiste und Ameisen verdecken Bauplätze
- [ ] Sprechblase unten verdeckt das Nest
- [ ] Traumkarten: Name läuft rechts aus dem Bild, „Nicht nötig“ unverständlich
- [ ] Duell: Regeltext eingeklemmt, leerer Balken unter dem Gegner, Knöpfe dicht gedrängt
- [ ] Karten: Deckkarten und Namen sehr klein; große leere Fläche in der Mitte
**Bedienung und Stil**
- [ ] Alter Kachelstil: Level vorbereiten, Duell-Deck, Königin, Zucht, Mutation, Kreuzung, Mehr, Anleitung, Freies Spiel, Art und Königin, Karte der Welt, Siegfenster
- [ ] Königin im Nest: viel Text, Bauen/Brut/Schwerpunkt in getrennten Leisten; Deck an drei Orten mit drei Bedienungen
- [ ] Freies Spiel nutzt noch das alte Artensystem
- [ ] Anleitung ist eine Textwand

### Tiefer Scan (Nutzer 27.12.: „noch intensiveren scann … Jede Zeile … Vergleich mit meinem Plan … aussehen auch … Shop auch“)
Grundlage: Regeln, Modi, Laden, Speichern und Netz größtenteils selbst gelesen; 528 Ansichten bei 844×390 und 667×375 automatisch vermessen. (N) = im laufenden Spiel nachgewiesen, sonst aus dem Code. Noch nicht Zeile für Zeile gelesen: Zeichendateien 03, 05*, 06*, style.css, 04b/c/d, Teile von 04-sim, 04h, 04n, 07-ui, 07d, 07i, 07j, 07k, 07gc/07gd/07ge, 08*.
**A. Echte Fehler (zuerst)**
- [x] (N) Level 48 mit mehreren Bossen und Dinoponera (oder Rasenameisen) im Deck: Rechenfehler, `story.king.dmg` in 04g-wache.js:40, `kingOf` nutzen. Alle Level mit `kings` prüfen
- [ ] Bombardierkäfer-Fähigkeit b3: `break` steht im Kommentar, sie bekommt dazu den Schutz von k0 (04i-kraft.js)
- [x] `K.wolke`: Giftwolke des Gnadenstoßes und Stinkwolke k1 überschreiben sich **Behoben 27.12.**
- [x] (N) Ewiger Thron verspricht „mutierte Art 100 %“. Bei 24 vollen Zuchtplätzen kommt keine, nur Erbgut **Behoben 27.12.: Sie wartet (`cards.wm`) und zieht ein, sobald ein Platz frei ist.**
- [x] (N) Uhr vorstellen gibt sofort neue Tagesgeschenke (5 Tage = 5 Geschenke), Aufgaben und Angebote **Behoben 27.12.: Wer vorstellt, leiht den Tag nur, danach gibt es nichts, bis der echte Kalender dort ist. Ganz sicher erst mit Server.**
- [x] (N) Tagesangebot verkauft Karten, die schon höchste Stufe haben **Behoben 27.12.**
- [x] (N) Zufallsdeck enthält ab Fortschritt 14 oft Verteidigerinnen (42 % der Decks auf Fortschritt 40), in Urei, Kronenjagd und Hochwasser können sie nicht aufs Feld. Beim eigenen Deck keine Warnung **Behoben 27.12., eigenes Deck mit Hinweis.**
- [x] Erbgut tauschen geht mit einem Tipp ohne Nachfrage (07k), Verlust aus Versehen möglich **Behoben 27.12.: zweiter Tipp nötig.**
- [ ] Üben gegen den Computer zählt voll für EXP, Tagesaufgabe und Erfolge
**B. Spielerisch**
- [ ] (N) Richtzeiten: Level 49 30 Min., 5 26 Min., 30 und 18 bis 22 Min. weitere acht Level. Für Handy lang, Level 5 so früh besonders
- [x] Belagerung: beide starten jedes Mal mit leerem Nest, ohne Fallen (27.12.). Auch der Computer baut Revier für Revier. Gemessen: Nest nach 2 bis 3 Min. gegraben, nach 5 Min. etwa 55 Tiere, Bauzeit passt
- [ ] Urei und Kronenjagd: Nest kaum angreifbar, Verteidigung bauen lohnt sich nicht
- [ ] Duell verlassen: keine Niederlage, der andere wartet 60 s und gewinnt erst nach etwa 3 Min.; kein Wiedereinstieg
- [ ] Niederlage: nur zwei verschiedene Tipps
**C. Laden**
- [ ] „Juwelen“ (Pakete) und „Sonnenjuwelen“ (Währung) verwechselbar; auf der Kaufseite heißen die Pakete noch „Waben“; in der Lobby liegen noch Waben in der Schatzkammer
- [ ] Sonnenjuwelen bei gleichem Preis etwas schlechter als Nektar (4,99 €: Wert 500 statt 550; 49,99 €: 6800 statt 7000)
- [x] (N) Nektar bei 667×375: Knopf „Sonnenjuwelen“ liegt auf „Nektarozean“ **Nachgesehen 27.12.: überlappt nicht mehr sichtbar.**
- [ ] Traumkarten: Name läuft rechts hinaus, „Nicht nötig“ unklar, leerer rosa Strich; Kartennamen 6,6 bis 8 px
- [ ] Info-Fenster „Chancen“ ist eine Textwand, besser Tabelle oder Bilder
- [ ] Text verspricht „dazu trägt dein Volk Gold“ zum Thronpass, dafür keine Spielfunktion gefunden
- [ ] Erste Seite sieht für Neue und Fortgeschrittene fast gleich aus
**D. Aussehen und Bedienung**
- [ ] (N) Schrift: Kartennamen 6 bis 8 px in Karten, Traumkarten, Laden. Knöpfe unter 36 px: Pause, Tempo, Menü, Ameisen/Insekten, Freies Spiel, Königinnenstufen
- [ ] Zwei Stile nebeneinander: Lobby, Laden, Karten, Duell neu; Zucht, Kreuzung, Königin, Mehr, Freies Spiel alte Kacheln (auf kleinem Bild erneut bestätigt)
- [ ] „Halte ein Symbol gedrückt“ liegt groß über Königin und Baustelle; Handlungen sind nur Symbole ohne Wort
- [ ] Karten: viel leere Sandfläche, Karten der zweiten Reihe angeschnitten; Duellseite auf kleinem Handy unten gedrängt
**E. Technik und Veröffentlichung**
- [ ] Spielstand nur im Browser, kein Sicherungscode: Gerätewechsel oder Löschen verliert alles, später auch Gekauftes
- [ ] Duell über fremde öffentliche Vermittler ohne Garantie, kein Ausweichserver (viele Mobilnetze scheitern), jedes Gerät meldet seine Werte selbst (Schummeln leicht), Nachrichten ab 8000 Zeichen fallen still weg
- [ ] Viele Ameisen: quadratische Schleifen; Nachholen bis 90 Schritte je Bild kann schwache Handys einfrieren
- [ ] Etwa 16 MB je Start neu, Filme nicht offline; ältere Handys ohne `:has`, `color-mix`, `inset` ohne Ersatz
- [ ] Vor Veröffentlichung: Testmenü aus, Impressum, Datenschutz, Altersfreigabe (Zufallspakete, Blut), Kaufregeln für Minderjährige, Beschreibung in manifest veraltet
- [ ] Toter Code in 03, 04f, 04q, 05*, 07-ui, 07gb, 08b entfernen; leere `catch` melden lassen
**F. Vergleich mit den Wünschen**
- Drin: 20 Arten, 5 Verteidigerinnen, 15 Königinnen, 50 zähmbare Insekten, 20 Feinde, 50 Level, Zucht, Mutation, Kreuzung, Erbstücke, sechs Modi, eigene/Zufallskarten, passende Gegner, Geist bis Level 50, Regen fließt nach Nestform, Feinde fressen Brut, Info je Paket, zweite Währung, Gnadenstöße
- Teilweise: Killcams (4 von 12 im Spiel), Thronpass (nur Anzeige), neuer Stil (nicht alle Seiten), Fähigkeiten „nicht nur eine Zahl“, Laden nach Fortschritt (Pakete ja, erste Seite kaum)
- Fehlt: Freunde-Belohnung, neuer Film samt Königinnenwahl, Auswahl/Ziehen der Killcams, sechs lustige, echtes Bezahlen, Werbevideos, eigener Server
- Später nach Plan: Bienen, Spinnen, Rüstungen, Nest-Designs
- **Balance der Geschichte (27.12., läuft):** Testspieler `revier-bot.mjs gut - wache`, je Level 4 bis 8 Läufe. Neue Zahlen ○: 12 (weniger je Welle, Nester schwächer), 13 (Ameisenlöwe hält 2000 statt 2200, erste Welle später und leichter), 22, 24, 36 und 41 mit einer Blattlausherde mehr als Futterquelle, 24 mit schwächeren Wespennestern, 33 mit weniger Ohrwürmern unter dem Laub, Hirschkönig und Sandohrwurm etwas schwächer. Ziel: normale Level etwa 6 von 8, Prüfungen etwa 5 von 8 Siege.
- [x] Absturz behoben: Level 48, wenn ein Boss eine Verteidigerin beißt (`04g-wache.js`)
- [x] Absturz behoben: Raupe trägt eine Sammlerin weg, wurde für eine Räuberin gehalten (`04q-feindart.js`, Feld heißt jetzt `trag`)
- **Balance fertig (27.12.):** zusätzlich Level 4, 25, 27 bis 32, 34, 35, 38 bis 40, 44 leichter. Letzte Messung dieser Level: 60 von 84 Siege, danach 27/34/44 noch einmal nachgestellt (5, 7, 6 von 8).
- **Duell-Modi (27.12., neuer Testspieler `tools/duell-bot.mjs`):** Normales Duell und Splitterraub bauen jetzt schneller auf, `DUEL_MEHR` ○: graben und brüten 1,7-fach, Ernte 1,8-fach, für beide gleich. Vorher war bei Splitterraub in 10 Minuten kein Angriff möglich. Jetzt gegen den Computer auf Level 45: Duell 14 bis 16 Min., 2 Siege, 2 Niederlagen; Splitterraub 10 Min., 2 Siege, 2 Unentschieden; Hochwasser 8 Min., 16 zu 19 Larven. Urei 13:11, Kronenjagd 12:12. Belagerung: nur die Bauzeit gemessen, nicht der Sieganteil.
- [x] Giftwolken von zwei Fähigkeiten getrennt (`K.giftw`, `K.wolke`)
- [x] Komplettes Durchspielen (27.12., `tools/durchspiel.mjs`): ein Spielstand, nur verdiente Karten. Gefunden und behoben: Level mit Angriffsziel (Nest, Ameisenlöwe, Laufkäfer) ließen sich mit reinen Wachen starten und waren dann nicht zu gewinnen, jetzt steht der Grund auf der Deckseite. Danach Level 6, 23, 26, 31 nachgestellt. Offen beim Nutzer: Nektar-Tempo.
- [x] Freunde einladen und Startgeschenk (27.12.). Test `freunde-test.mjs`, Fehlerliste `fehler-test.mjs`. Offen: Verbindung auf zwei echten Handys.
- [x] Mehr, Königin, Zucht (alle vier Kammern samt Larven, Ergebnis, Mutationsliste) und Freies Spiel im getuschten Stil (27.12., `07q-seiten.js`, Prüfbilder `tools/seiten-bilder.mjs`). Offen: Seite „Dein Volk“ im freien Spiel und die Anleitung haben noch den alten Stil.
- [ ] Unendlichkeit (27.12., Skizzen ✔). Reihenfolge: a) ✔ Generator ohne KI-Look ins Spiel, b) ✔ Welt gründen, erkunden, Nestbau, speichern (Fassung 52), c) Tochternester und 22 Karten, d) Ereignisse, e) ✔ Königin tot = Neustart in derselben Welt, f) Chronik und Test. Danach Zufallswelt in Geschichte, freiem Spiel und Duellen. Openworld später.
- [ ] Zufällig erzeugte Welt in allen Modi (27.12.): prüfen, wo Karten noch fest sind, und umstellen. Im Duell dieselbe für beide. Gemessen (je 4 Starts, Level 5, Level 20, freies Spiel, Duell): Steine, Futter, Insektennester, Erde schon jedes Mal neu. Noch fest: Nest immer links in der Mitte (nur leicht verschoben), Kartengröße, ein Biom je Karte, keine echte Landschaft (Bach, Hügel, Wald). Erde im Duell bei beiden verschieden (`02-state.js:193`, eigener Zufall statt `opts.seed`).

## 3D-Umbau (27.12.)
- [ ] Spielbare 3D-Probe im Testmenü: Wiese und Nest, freie Kamera, Aktionen, Bilder pro Sekunde
- [ ] Nach seinem Ja: Draußen im Spiel auf 3D (erst Wiese, dann alle Landschaften, Wasser, Meer)
- [ ] Alle Arten, Gegner und Gezähmte als leichte 3D-Modelle
- [ ] Nest in 3D mit Graben, Bauen, Revieren
- [ ] Alle Modi, Ersatz für Geräte ohne WebGL
- [ ] GANZ AM ENDE: Aussehen vom Futter neu gestalten (Nutzer 27.12.: gefällt ihm nicht), Skizzen zuerst

## Merkliste nach den Revieren und Ameisen in 3D
- [ ] Aufstiegs-Animationen von Stufe zu Stufe: 3 je Seltenheit, zusammen 12 (Nutzer 28.12., Einzelheiten am Ende von `LEITFADEN.md`).
