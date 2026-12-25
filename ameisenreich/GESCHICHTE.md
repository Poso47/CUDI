# Das Bernsteinherz: Hauptgeschichte für alle drei Völker

✔ = vom Nutzer bestätigt · ○ = Vorschlag, wartet auf sein Ja. Skizzen: `vorlagen/geschichte/` (Quelle `tools/geschichte/`).

## Vorgaben vom Nutzer ✔ (25.12.)
- Eine Hauptgeschichte. Bienen und Spinnen spielen von Anfang an mit.
- Dieselbe Geschichte für alle drei Völker, je Team aus einer anderen Sicht.
- Beginn mit Krieg, Kampf und Hunger, danach der Neuaufbau.
- Die Kreuzung passiert im Lauf der Geschichte, möglichst passend zum Freischalten des Duells.
- Die Gegnerin am Ende (Netzherrin) ist eine Kreuzung.
- Volkslevel kommen durch EXP, daneben gibt es Level für die Geschichte.

## Kern ○
Unter dem Weltenbaum lag das Bernsteinherz. Es hielt das Land warm und gehörte allen drei Völkern. In einer Nacht zerbrach es. Jedes Volk sah nur einen Teil und beschuldigte ein anderes:

| Volk | glaubt | was es selbst wirklich tat |
|---|---|---|
| Ameisen | Bienen flogen zum Baum und stahlen das Herz | gruben, um die kranken Wurzeln zu retten |
| Bienen | am Herzen klebte Seide, also waren es die Spinnen | flogen hin, um alle vor dem Feuer zu warnen |
| Spinnen | unter den Wurzeln bebte es, also waren es die Ameisen | hielten das brechende Herz mit Seide zusammen |

**Die Wahrheit:** Niemand hat gestohlen. Das Herz war ein Ei. Aus ihm kam das Kind der drei Völker, die erste Kreuzung der Welt. Alle wollten helfen, und genau daraus wurde der Krieg.

## Das Kind ○
| Story-Level | Was geschieht | Was im Spiel öffnet |
|---|---|---|
| 7 | Eine Larve liegt zwischen den Fronten. Alle drei wollen sie. | **Duell** |
| 21 | Sie hat sich im Nest des Spielers verpuppt. | |
| 36 | Die Hülle ist leer. Sie verrät, wie aus zwei Arten eine neue wird. | **Kreuzung** |
| 50 | Die Netzherrin trägt das Herz in sich. Der Spieler kämpft gegen das Kind, das er gerettet hat. | Finale |

Sie ist nicht böse. Sie friert, weil das Herz in ihr zerbrochen ist, und sammelt die Splitter. Am Ende schlägt das Herz weiter und gehört wieder allen.
Aussehen: Ameisenkörper, Flügel aus Spinnenseide, Hinterleib aus leuchtenden Waben. Ausnahme zur Regel „zwei Eltern“, nur sie hat drei. Der Spieler kreuzt weiter aus zwei Arten.

## Anfang ○: drei kurze spielbare Szenen, überspringbar
1. **Krieg** (etwa 1 Minute): ein riesiges Volk führen und sehen, was einmal möglich ist.
2. **Kampf und Flucht:** Der Baum bricht. Die Königin mit der Duftspur in Sicherheit bringen.
3. **Hunger:** Winter, leere Vorräte, mit dem letzten Krümel sechs Töchter großziehen.
Dann beginnt Level 1 (bisheriges Level 1 mit sechs Töchtern bleibt).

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
- Deckel: höchstens ein Level über dem Ende des Kapitels, bis die Prüfung geschafft ist. Überschuss bleibt gespeichert. So bleibt der alte Wunsch erhalten, dass man die Geschichte spielen muss.
- Duell, Zähmen, Kreuzung und die fünf Modi öffnen in ihrem Story-Moment. Larven, Zucht, Mutation, Erbstücke, Königinnen und Kartenplätze öffnet das Volkslevel.
- Rechnung: normale Spielweise ist bei Story 28 auf Volkslevel 28 und bei Story 36 auf 37. Wer ohne Sterne durchrennt, endet bei etwa 43.

## Verbessern und umsetzen ○
1. Geschichte in Bildern und im Spielgeschehen, höchstens zwei Sätze je Bild, jede Szene überspringbar und später ansehbar.
2. Alle 31 fertigen Level behalten ihre Spielregeln und bekommen nur neue Texte, Bilder und Bienen oder Spinnen als Gegner.
3. Orte und Regeln gelten für alle drei Völker. Je Volk wechseln Sicht, Ziel und Nest. Das spart zwei Drittel der Arbeit an den Karten.
4. Alte Spielstände: Volkslevel = geschaffte Story-Level + 1, nichts geht verloren.
5. Reihenfolge: EXP und Sterne → Anfang und Geschichte für Level 1 bis 31 → Level 32 bis 50 mit der Netzherrin → Kreuzung.
