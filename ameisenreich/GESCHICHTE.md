# Das Bernsteinherz: Hauptgeschichte für alle drei Völker

✔ = vom Nutzer bestätigt · ○ = Vorschlag, wartet auf sein Ja. Skizzen: `vorlagen/geschichte/` (Quelle `tools/geschichte/`).

## Vorgaben vom Nutzer ✔ (25.12.)
- Eine Hauptgeschichte. Bienen und Spinnen spielen von Anfang an mit.
- Dieselbe Geschichte für alle drei Völker, je Team aus einer anderen Sicht.
- Beginn mit Krieg, Kampf und Hunger, danach der Neuaufbau.
- Die Kreuzung passiert im Lauf der Geschichte, möglichst passend zum Freischalten des Duells.
- Die Gegnerin am Ende (Netzherrin) ist eine Kreuzung.
- Volkslevel kommen durch EXP, daneben gibt es Level für die Geschichte.

- Grundsatz der Geschichte ist gut ✔, sie soll spannender werden ✔.
- **Ablauf beim ersten Start ✔ (25.12., neue Reihenfolge):** Film 1 → die drei Königinnen stehen da, Volk wählen → Film 2 → Tutorial. **Neu seit 26.12. ✔ (Ameise):** In Film 2 verliert Karmina die Schlacht, zwei Beine und einen Fühler, stirbt unter der Erde und hinterlässt eine Königinlarve, die sich von ihr ernährt. Mit dieser jungen, gewöhnlichen Königin beginnt das Spiel. Die Bernsteinlarve wird erst später gefunden (Level 6 ○). Ab der Wahl gelten Geschichte, Tiere und alle Möglichkeiten dieses Volks.
- Der Film soll länger, besser und flüssiger animiert sein ✔. Aus der Geschichte mehr herausholen ✔.
- Die drei Königinnen: mächtiger, cooler, epischer ✔. **Abgelehnt:** die Bösewichte (`maechtig.js`) und die Heldinnen (`helden.js`). Gewünscht ist ein **Mittelding aus beiden ✔**, die Ausführung steht zur Wahl ○.

## Film 1, Teamwahl, Film 2 ○ (im Spiel: `src/js/07j-film.js`, Bilder `vorlagen/geschichte/`; der alte Zeichenfilm in `tools/geschichte/` ist überholt)
60 Bilder je Sekunde, laufende Beine, schlagende Flügel, Kamerafahrten. Im Spiel selbst gezeichnet, überspringbar. Noch ohne Ton.
- **Film 1 (70 Sekunden):** Weltenbaum, der Bund, das Herz bricht, Kälte und Hunger, drei Anklagen, Aufmarsch, Schlacht, Königin gegen Königin, der Baum fällt und die Zeit bleibt stehen.
- **Teamwahl (10 Sekunden Vorschau):** im stillstehenden Augenblick, „Wen führst du?“.
- **Film 2 der Ameisen ✔ (79 Sekunden, Bildfolge `vorlagen/start/film_ende.jpg`):** Blick in ihr Gesicht, Sturmlauf, Zweikampf mit Nyxara in Zeitlupe (Beine, Fühler und Krone fallen ab), ihr Volk fällt, Flucht mit letztem Bissen, Eingraben, Zusammenbruch, die letzte Kraft, Stille, die Larve frisst, Kokon, die junge Königin. Sie trägt den Namen ihrer Mutter ○, darum heißt sie in der Geschichte weiter Karmina.
- **Film 2 der anderen Völker (noch zu bauen, in derselben Art) ○:** Lavinia fliegt durch die brennende Krone, Nyxara schwingt am Faden über die Flammen. Das letzte Bild geht in die erste Aufgabe über.
- **Königinnen:** Karmina ✔, Lavinia ✔, Nyxara ✔. Charakter: `CHARAKTER.md`. Echter, wuchtiger Insektenkörper in Rüstung, ruhiger stolzer Blick. Quelle `tools/geschichte/mitte.js`, von vorn und von der Seite.
- **○ Die gewählte Königin ist die spielbare:** Sie verliert die Krone und wird mit den Stufen wieder mächtig (passt zu „die Königin soll sich im Laufe des Spiels verbessern“).
- Solange Bienen und Spinnen noch nicht gebaut sind, darf die Teamwahl nur anbieten, was wirklich spielbar ist.

## Der Anfang ✔ (Nutzer 27.12., gilt vor allem Älteren in dieser Datei)
1. **Warum Frieden:** Die drei Völker waren Feinde. Dann kam ein Winter, der nicht aufhörte. Nur um den Weltenbaum blieb es warm, dort schlug das Bernsteinherz, und es wurde schwächer. Ameisen pflegen die Wurzeln, Bienen füttern es mit Nektar, Spinnen halten es mit Seide. Sie brauchen einander. Schwur: Keine rührt das Herz je allein an.
2. **Wie es zerbricht:** Sturmnacht. Im Herzen bewegt sich etwas, der erste Riss kommt von innen. Der Blitz setzt den Baum in Brand. Die Ameisen graben es frei (es verliert den Halt), die Bienen schlagen gegen das Feuer (und fachen es an), die Spinnen ziehen die Fäden fest (der Riss springt auf). Es fällt und zerspringt. Alle wollten helfen.
3. **Warum Krieg:** Im Rauch sieht jede Königin nur die anderen am Herzen. Das Licht geht aus, der Winter kommt zurück. Die Splitter wärmen noch, reichen aber nicht für alle.
Was sich im Herzen bewegte (drei Larven), bleibt bis Level 50 ein Rätsel.

## Kern ○
Unter dem Weltenbaum lag das Bernsteinherz. Es hielt das Land warm und gehörte allen drei Völkern. In einer Nacht zerbrach es. Jedes Volk sah nur einen Teil und beschuldigte ein anderes:

| Volk | glaubt | was es selbst wirklich tat |
|---|---|---|
| Ameisen | Bienen flogen zum Baum und stahlen das Herz | gruben, um die kranken Wurzeln zu retten |
| Bienen | am Herzen klebte Seide, also waren es die Spinnen | flogen hin, um alle vor dem Feuer zu warnen |
| Spinnen | unter den Wurzeln bebte es, also waren es die Ameisen | hielten das brechende Herz mit Seide zusammen |

**Die Wahrheit:** Niemand hat gestohlen. Das Herz war ein Gelege. Aus ihm kamen die drei Larven, die später zur ersten Kreuzung der Welt werden. Alle wollten helfen, und genau daraus wurde der Krieg.

## Drei Larven ○
Aus dem Herzen fielen **drei** Larven. Jedes Volk findet später eine und hält sie für die einzige. Darum passt derselbe Anfang für alle drei Völker.

| Story-Level | Was geschieht | Was im Spiel öffnet |
|---|---|---|
| 6 ○ | Die Wolfsspinne bewachte eine Larve, die wie Bernstein glüht. Das Volk nimmt sie mit. | |
| 7 | Die Larve ruft wieder, und zwei andere antworten. Jedes Volk glaubt, die anderen hätten sein Kind gestohlen. | **Duell** |
| 21 | Sie verpuppt sich im Nest des Spielers. | |
| 36 | Alle drei Hüllen sind leer. Die drei Kinder sind zu einem Wesen geworden, der ersten Kreuzung der Welt. | **Kreuzung** |
| 50 | Die Netzherrin trägt das Herz in sich. Der Spieler kämpft gegen das Kind, das er gerettet hat. | Finale |

Sie ist nicht böse. Sie friert, weil das Herz in ihr zerbrochen ist, und sammelt die Splitter. Am Ende schlägt das Herz weiter und gehört wieder allen.
Aussehen: Ameisenkörper, Flügel aus Spinnenseide, Hinterleib aus leuchtenden Waben. Ausnahme zur Regel „zwei Eltern“, nur sie hat drei. Der Spieler kreuzt weiter aus zwei Arten.
**Empfehlung zu Duell und Kreuzung (der Nutzer hat nach meiner Meinung gefragt):** Die Larven lösen bei Level 7 das Duell aus. Aus denselben Larven wird bei 36 die erste Kreuzung, und ab da kreuzt der Spieler selbst. So hängen Duell und Kreuzung an einem Faden, und das eigene Kreuzen kommt viel später als die Zucht.

## Spannung: jedes Kapitel endet mit einer Wendung ○
1. Mischwald: Die Wolfsspinne wollte nie zur Königin. Sie bewachte die Bernsteinlarve.
2. Blumenwiese: Deine Larve ruft, und zwei andere antworten. Alle greifen an. **Duell.**
3. Wüste: Jemand verrät das Lager, eine aus dem eigenen Volk.
4. Dschungel: Das Kind spinnt sich ein. Nachts laufen die Ameisen im Schlaf zu ihm.
5. Sumpf: Die geretteten Bienen warnen: „Töte die Puppe, solange du kannst.“
6. Vulkanland: Das Herz war ein Gelege, und in der Glut liegt noch ein Ei.
7. Pilzhöhle: Alte Bilder zeigen das Ende. Auf dem letzten ist der Spieler zu sehen.
8. Herbstwald: Alle drei Hüllen sind leer, aus drei Kindern ist eines geworden. Die Verräterin hat geöffnet, der Duft des Kindes hat sie gelenkt. **Kreuzung.**
9. Flussufer: Die erste der drei Königinnen verschwindet.
10. Frostland: Frieden, und in derselben Nacht greift die Netzherrin an.
11. Weltenbaum: Die beiden anderen Königinnen hängen lebend in Kokons. Ihr kämpft gemeinsam. Entscheidung: Herz zerschlagen oder Kind heilen. Danach knackt das zweite Ei.
Bienen und Spinnen erleben dieselben Wendungen, die Verräterin kommt dort aus ihrem Volk.

## Elf Kapitel, drei Sichten ○
| Story-Level | Ort | Ameisen | Bienen erleben dort | Spinnen erleben dort | öffnet |
|---|---|---|---|---|---|
| 1–6 | Mischwald | Neuaufbau, eine Wolfsspinne dringt ein | neuer Stock im hohlen Ast, Späher melden Spinnen | **du bist die Wolfsspinne** und suchst nur das Kind | |
| 7–13 | Blumenwiese | das Kind zwischen den Fronten | Ameisen besetzen eure Wiese | ihr habt das Kind verloren | Duell |
| 14–17 | Wüste | Hungermarsch, erste Splitter | kein Nektar, weiter Flug | Netze fangen nur Sand | Splitterraub |
| 18–21 | Dschungel | wilde Tiere werden Freunde, das Kind verpuppt sich | ihr sucht das Kind | ihr bewacht es heimlich | Zähmen |
| 22–25 | Sumpf | Wespen belagern einen Bienenstock, ihr helft | **ihr seid die Belagerten** | ihr haltet die Wespen im Netz | Kronenjagd |
| 26–28 | Vulkanland | die Erde glüht, ein uraltes Ei | Stock schmilzt | Seide verbrennt | Tauziehen |
| 29–31 | Pilzhöhle | alte Zeichen: die Völker waren eins | Waben aus alter Zeit | Netze aus alter Zeit | |
| 32–36 | Herbstwald | der Baum stirbt, die Hülle ist leer | letzte Tracht | Fäden reißen | Kreuzung |
| 37–41 | Flussufer | Land versinkt, eine trockene Wurzel | Stock im Hochwasser | Netze über dem Wasser | Eroberung |
| 42–45 | Frostland | lange Nacht, erster Frieden | ihr gebt Wärme | ihr gebt Seide | Lange Nacht |
| 46–50 | Weltenbaum | Wahrheit und Netzherrin | dieselbe Nacht, eure Sicht | dieselbe Nacht, eure Sicht | Finale |

**Wahres Ende ○:** Wer alle drei Völker gespielt hat, sieht die ganze Nacht und schließt den Bund neu.

## Volkslevel und Story-Level
Zwei getrennte Zähler ✔. Zahlen ○, gerechnet mit `tools/geschichte/exp.py` (angenommene Spielweisen, keine echten Spieler).
- Von Volkslevel n nach n+1: `100 + 20 × (n − 1)` EXP.
- Story-Sieg 70 % eines Levels, jeder von drei Sternen 10 %, Duellsieg 10 %, neue Art 6 %, Tagesaufgabe 5 %, Niederlage 4 %.
- **Einzige Grenze ist Volkslevel 50 ✔ (25.12.). Kein Deckel je Kapitel, vom Nutzer abgelehnt.** Zur Geschichte lockt die EXP: Sie bringt dort am meisten.
- Duell, Zähmen, Kreuzung und die fünf Modi öffnen in ihrem Story-Moment. Larven, Zucht, Mutation, Erbstücke, Königinnen und Kartenplätze öffnet das Volkslevel.
- Rechnung: normale Spielweise ist bei Story 28 auf Volkslevel 28 und bei Story 36 auf 37, wer viel nebenbei spielt, auf 40. Wer ohne Sterne durchrennt, endet bei etwa 43.

## Verbessern und umsetzen ○
1. Geschichte in Bildern und im Spielgeschehen, höchstens zwei Sätze je Bild, jede Szene überspringbar und später ansehbar.
2. Alle 31 fertigen Level behalten ihre Spielregeln und bekommen nur neue Texte, Bilder und Bienen oder Spinnen als Gegner.
3. Orte und Regeln gelten für alle drei Völker. Je Volk wechseln Sicht, Ziel und Nest. Das spart zwei Drittel der Arbeit an den Karten.
4. Alte Spielstände: Volkslevel = geschaffte Story-Level + 1, nichts geht verloren.
5. Reihenfolge: EXP und Sterne → Filme, Teamwahl und Geschichte für Level 1 bis 31 → Level 32 bis 50 mit der Netzherrin → Kreuzung.
