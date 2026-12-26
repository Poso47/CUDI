# Ameisenreich – Regeln (gelten dauerhaft)

- **Gerade aufs Ziel zu.** Nicht drumherum arbeiten, keine Umwege, keine Nebenbaustellen – außer der Nutzer sagt es ausdrücklich.
- **`LEITFADEN.md` ist bindend** für jedes Volk: Ameisen sind das Maß, 1 zu 1 gleiche Regeln, Rohstoffe, Anzahl und Bedienung.
- **Eigene Ideen vorher fragen**, nie ungefragt mit den Wünschen des Nutzers vermischen. Nur ändern, was er nennt.
- **Immer gleich die beste Lösung geben.** Möglichkeiten zuerst selbst vergleichen und die beste liefern, nicht erst auf Nachfrage.
- **Bekannte Lücken gleich miterledigen.** (Lücken im Auftrag, keine eigenen Ideen.) Wenn beim Umsetzen klar ist, was zum Auftrag noch fehlt oder besser sein muss, sofort einbauen und testen, statt es am Ende als Vorschlag oder „nicht geprüft“ zu melden.
- Bericht: kurz, Deutsch, Ergebnis zuerst. Nichts behaupten, was nicht geprüft ist.
- Nur kostenlose Mittel, nur Assets mit geprüfter freier Lizenz (`CREDITS.md`). Eigene Grafik, keine Kopie fremder Spiele.
- Quellen in `src/`, dann `./build.sh`, dann `node tools/smoke.mjs`. Balance: `node tools/revier-bot.mjs` (Geschichte), `node tools/bot.mjs` (freies Spiel). Aufbau und Verlauf: `AUFTRAG.md`.
- Skills in `.claude/skills/` (gamedev-skills, Apache-2.0): vor passender Arbeit lesen. Karten → `card-game`, Zucht und Zufall → `procedural-gen`, Werte → `rpg`, Speichern → `save-systems`, Bedienung → `game-ui-ux`, Effekte → `game-feel`, Level und Freischaltung → `level-design`, Gegner → `game-ai`, Ton → `audio-design`, Tempo → `performance-optimization`, Grafik → `create-game-assets`, Test → `web-game-playtest` (mit `NODE_PATH=/opt/node22/lib/node_modules`). Beispiele dort sind meist für Godot oder Unity: Prinzip übernehmen, nicht den Code. Regeln hier gehen vor.
- Naturangaben im Spiel nur mit Quelle in `NATUR.md`. Jede Art macht nur ihre eigenen Aufgaben (`NATUR[..].auf`).
- **Immer alle Tiere mitdenken.** Vor jeder Skizze, jedem Vorschlag und jedem Umbau die Prüfliste „Jedes Tier in jedem System“ in `PLAN.md` durchgehen: reine Ameisen, Verteidigerinnen, gezähmte Insekten, Kreuzungen, Mutationen und Gegner, jeweils in Raum, Platz, Aufgabe, Brut, Nahrung, Deck, Duell, Laden, Anzeige und Freischaltung. Nichts fest auf eine Artenliste bauen, sondern aus dem Erbgut ableiten.
- **Muss bei allen laufen.** Das Spiel wird veröffentlicht. Vor jeder Aktualisierung `tools/alles-testen.sh <Ordner>`: ein Aufruf für alle Pflichttests (Namen, Rauchtest, Bedienung, Geräte, Zähmen, Kraft, Königin, Erde, Zucht, Erbgut, Duft, Film, Hof, Laden, Start, Rundgang, Debug). Zeigt nur Fehler. Bei Änderungen am Duell zusätzlich mit `duell`, bei Werten `node tools/revier-bot.mjs`. Neue Browserfunktionen nur mit Ersatz in `00-compat.js`.
- **Immer zuerst Skizzen, dann bauen.** Neue Inhalte und Ansichten erst als Bild zeigen, gebaut wird nach dem Ja des Nutzers.
- **Drei Völker.** Ameise, Biene, Spinne in gleicher Größe (`LEITFADEN.md`). Jede neue Idee für alle drei durchdenken, Volk ist im Code nur Daten.
- **Feste Arbeitsweise.** Vor jeder Aufgabe `.claude/skills/so-arbeiten/SKILL.md` lesen und den Ablauf samt Zählliste einhalten.
- **Zweiter Durchgang gegen den KI-Look (Nutzer 26.12., gilt für das ganze Spiel).** Gefällt eine Skizze, wird sie vor dem Einbau noch einmal neu gezeichnet, sodass sie nicht nach KI aussieht. Prüfliste „Nicht nach KI“ in `LEITFADEN.md`. Erst diese Fassung wird eingebaut.
- **Sparsam arbeiten (Nutzer 26.12.).** Abschnitt „Sparsam“ in `.claude/skills/so-arbeiten/SKILL.md` einhalten: große Dateien nur mit `grep` und Ausschnitt lesen, mehrere Änderungen sammeln, dann einmal bauen und einmal alles testen.
- **Immer mit dem aktuellsten Stand arbeiten (Nutzer 26.12.).** Vor jeder Zeichnung, jedem Film und jedem Einbau prüfen, welche Fassung der Nutzer zuletzt bestätigt hat (Modelle, Bilder, Texte), und genau die verwenden. Nie eine ältere oder vereinfachte Fassung, ohne es zu sagen.
