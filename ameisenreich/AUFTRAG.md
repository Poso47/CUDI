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
