# 20 Feinde: Plan für Level 1 bis 50 ○

Vorschlag, noch nicht gebaut. Zahlen mit ◇ sind geschätzt und müssen vor dem Einbau mit `tools/revier-bot.mjs` gemessen werden. Bild: `3_zwanzig.jpg`.

## Die 20

Spalte „Stand“: **da** = Verhalten läuft schon im Spiel, **teils** = Tier oder Kern ist da, die Angriffsart fehlt noch, **neu** = Tier und Verhalten fehlen.
Trupp: erster Auftritt → Level 50 ◇, vor der Anpassung an den Spieler.

| Ab | Feind | Nest | So greift er an | Was der Spieler tun muss | Trupp | Stand |
|---|---|---|---|---|---|---|
| 1 | Ohrwurm | Stein | packt eine Ameise und hält sie fest | zweite Ameise dazu, dann lässt er los | 2 → 24 | teils |
| 4 | Feuerwanze | Rindenstücke | kommt als dichter Klumpen, nur der Rand ist zu treffen | von mehreren Seiten angreifen oder spritzen | 6 → 40 | teils (heute friedlich) |
| 5 | Schabe | Laubhaufen | schnappt Futter und rennt weg | Lager schützen, Fluchtweg abschneiden | 4 → 30 | da |
| 7 | Heuschrecke | Grasbüschel | frisst draußen alle Futterstellen kahl | früh ernten, Schwarm draußen stellen | 8 → 30 | da |
| 8 | Marienkäfer | eingerolltes Blatt | holt Blattläuse, lässt das Lager in Ruhe | Wachen zur Herde | 3 → 10 | da, Nest neu |
| 9 | Ameisenlöwe | Sandtrichter | wartet unten, wer abrutscht, wird gepackt | anderen Weg legen oder mit vielen angreifen | 1 → 4 Trichter | da |
| 10 | Bombardierkäfer | Steinkrater | heiße Wolke auf ganze Gruppen | Truppe verteilen, einzeln angreifen | 2 → 9 | da |
| 11 | Wespe | Papiernest | fliegt über die Wachen direkt zur Brut | Wachen an die Brut, nicht nur ans Tor | 4 → 26 | teils |
| 12 | Gottesanbeterin | Schaumnest | wartet still am Weg, greift blitzschnell zu | Späherin schicken, Weg ändern | 1 → 3 | da |
| 14 | Mistkäfer | Sandhügel | rollt eine Kugel in den Eingang | Kugel wegziehen oder zweiten Eingang graben | 1 → 4 | neu |
| 15 | Singzikade | Stammfuß | übertönt den Alarm, Soldaten kommen später | zuerst die Zikade ausschalten | 1 → 4 | neu |
| 16 | Panzerkäfer | hohler Ast | stellt sich tot, steht hinter dir wieder auf | liegende Käfer weiter beißen | 1 → 6 | da |
| 18 | Termite | Erdtürme | greifst du eine an, kommt der ganze Bau | erst angreifen, wenn genug Soldaten da sind | 10 → 70 | da |
| 19 | Laufkäfer | bemooster Stumpf | hetzt Sammlerinnen draußen | Sammlerinnen ins Nest rufen | 1 → 5 | teils (frisst heute Futterstellen) |
| 20 | Hirschkäfer | hoher Stumpf | wirft Ameisen mit dem Geweih zur Seite | von hinten und den Seiten angreifen | 1 → 4 | da |
| 23 | Totengräber | frisches Grab | vergräbt Gefallene und zieht damit neue Käfer groß | Gefallene schnell holen, Grab stören | 2 → 8 | neu |
| 29 | Maulwurfsgrille | Erdtrichter | gräbt sich von unten in eine Kammer | auf bebende Erde achten, Trupp dorthin | 1 → 5 | teils (Graben kann heute nur ein Boss) |
| 33 | Bläulingsraupe | Wiesenknopf | riecht wie Brut, die eigenen Ameisen tragen sie hinein, dort frisst sie Larven | rosa Raupe in der Brutkammer antippen | 1 → 4 | neu |
| 38 | Libelle | Tümpel | schnappt Trägerinnen von oben weg | Träger mit Spritzerinnen begleiten | 1 → 5 | neu |
| 42 | Raubwanze | Felsspalte | tarnt sich mit toten Ameisen, Wachen erkennen sie nicht | den wackelnden Haufen antippen, dann greifen alle an | 1 → 4 | neu |

Zwei ähneln einem Boss mit Absicht, als Vorübung: Die Maulwurfsgrille (29) bereitet auf den grabenden Sandohrwurm (41) vor, die Raubwanze (42) auf die Rote Mordwanze (45).

## Was sich an den jetzigen Levels ändert

- Level 5: Die letzte Welle ist heute schon Bombardierkäfer. Sie wird zu Feuerwanzen, damit nur die Schabe neu ist. Der Bombardierkäfer kommt in Level 10 statt einer Heuschreckenwelle.
- Heute sind Ohrwürmer in 39 von 50 Leveln dabei. Ab Level 14 ersetzt der neue Feind jeweils eine Ohrwurmwelle.
- Bosslevel (6, 13, 17, 21, 25, 28, 31, 36, 41, 45, 50) bekommen nie einen neuen Feind.
- Jeder neue Feind kommt zuerst allein und in kleiner Zahl. Erst ein Level später mischt er sich.

## Steigerung nach Level

| Level | Gebiet | Nester draußen | Größte Neststufe | Arten im Trupp | Neues Verhalten |
|---|---|---|---|---|---|
| 1–6 | Mischwald | 0–2 | 1 | 1 | gehen geradeaus zum Eingang |
| 7–13 | Blumenwiese | 1–3 | 2 | 1–2 | fliehen, wenn die Hälfte tot ist |
| 14–17 | Wüste | 1–3 | 2 | 2 | einer stört, die anderen rauben |
| 18–21 | Dschungel | 2–3 | 3 | 2 | rufen Hilfe aus dem eigenen Nest |
| 22–25 | Sumpf | 2–3 | 3 | 2–3 | kommen von zwei Seiten |
| 26–28 | Vulkanland | 2–4 | 3 | 3 | Panzer laufen vorn, Schwache hinten |
| 29–31 | Pilzhöhle | 2–4 | 4 | 3 | greifen auch von unten an |
| 32–36 | Herbstwald | 3–4 | 4 | 3 | täuschen an einem Eingang, kommen am anderen |
| 37–41 | Flussufer | 3–4 | 4 | 3 | nutzen das Hochwasser |
| 42–45 | Frostland | 3–4 | 5 | 3–4 | suchen den schwächsten Eingang |
| 46–50 | Weltenbaum | 3–5 | 5 | 4 | alle Arten möglich, zwei Trupps mit Plan |

**Neststufe:** Ein Nest beginnt klein und wächst etwa alle 4 Minuten ◇ um eine Stufe, wenn es niemand stört, höchstens bis zur Stufe in der Tabelle. Man sieht es: mehr Löcher, mehr Tiere davor. Ein größeres Nest schickt mehr und hält mehr aus. Ein zerstörtes Nest entsteht später an anderer Stelle neu ✔.

**Gemischte Trupps** bestehen aus Rollen, nie aus zufälligem Durcheinander:

| Rolle | Wer |
|---|---|
| Masse | Ohrwurm, Feuerwanze, Heuschrecke, Termite |
| Dieb | Schabe, Marienkäfer, Wespe, Libelle, Raupe |
| Störer | Mistkäfer, Zikade, Bombardierkäfer, Raubwanze |
| Brecher | Panzerkäfer, Hirschkäfer, Laufkäfer, Maulwurfsgrille |

Ameisenlöwe, Gottesanbeterin und Totengräber bleiben draußen und machen den Weg gefährlich. Beispiel Level 30: Termiten vorn, eine Zikade dahinter, Schaben schleichen zum Lager.

## Takt

- Bleibt wie jetzt: erster Angriff nach etwa 200–250 Sekunden, danach alle 110–170, beides mal 1,35.
- Der Zufall wird mit dem Level breiter: Pause mal 0,85–1,15 in Level 1–6, mal 0,72–1,28 in 7–25 (wie heute), mal 0,6–1,5 ab 26. So kommt mal lange nichts, mal zwei kurz hintereinander.
- Mindestens 45 Sekunden ◇ Pause nach einem überstandenen Angriff.
- Die Warnung kommt erst, wenn die Feinde den Hügel gefunden haben ✔. Die jetzige Meldung 30 Sekunden vorher fällt weg.

## Anpassung an den Spieler

1. **Kraft K** = Leben × Schaden aller Kämpferinnen, dazu ein Viertel der Arbeiterinnen. Es zählt der höchste Wert der letzten 3 Minuten, damit absichtliches Kleinbleiben nichts bringt.
2. **Erwartet E** = dieselbe Zahl, die der Testspieler in diesem Level zur gleichen Minute hat ◇ (einmal messen, als Tabelle ablegen).
3. **Faktor f** = Wurzel aus K ÷ E, mindestens **0,75**, höchstens **1,4**.
4. Trupp = Zahl aus dem Level × f × Glück (0,85–1,15).
5. **Mehr Kraft bringt nicht nur mehr Tiere.** Ab f 1,15 kommt eine zweite Rolle dazu, ab 1,3 greifen sie von einer zweiten Seite an.
6. **Schutz nach oben:** Die Kraft eines Trupps ist nie höher als das 1,2-Fache ◇ der jetzigen Kraft des Spielers. Dieser Schutz geht vor der Untergrenze 0,75.
7. **Schutz nach unten:** Verliert der Spieler in einem Angriff mehr als die Hälfte seiner Kämpferinnen, ist die nächste Pause 1,5-mal so lang.

Immer schwerer bleibt es, weil die Zahl aus dem Level steigt und f daran nur wenig ändert.

| Beispiel ◇ | Level | schwach (0,75) | normal (1) | stark (1,4) |
|---|---|---|---|---|
| Ohrwürmer | 3 | 4 | 5 | 7 |
| Wespen | 11 | 7 | 9 | 13 |
| Termiten | 30 | 28 | 37 | 52 |
| Termiten | 49 | 39 | 52 | 73 |

**Kein Level gleicht dem anderen:** Beim Start zieht das Spiel aus den Feinden, die zum Gebiet passen und schon bekannt sind. Fest sind nur der neue Feind, die Aufgabe und der Boss. Im selben Durchlauf kommt nie zweimal hintereinander der gleiche Trupp. Beim Wiederholen eines Levels wird neu gezogen.

**Bosse** ändern sich mit f nur bei Leben (0,85–1,2) und Begleitern, nicht beim Schaden.

## Quellen für NATUR.md

- Feuerwanze, Gruppen aus Dutzenden Tieren, Linde und Malve: https://en.wikipedia.org/wiki/Pyrrhocoris_apterus
- Laufkäfer, tagsüber unter Steinen und Holz, jagen nachts: https://mdc.mo.gov/discover-nature/field-guide/ground-beetles-carabids · https://hort.extension.wisc.edu/articles/ground-beetles/
- Totengräber, vergraben kleine tote Tiere und füttern damit ihre Larven: https://en.wikipedia.org/wiki/Burying_beetle · https://pmc.ncbi.nlm.nih.gov/articles/PMC6217399
- Mistkäfer (Heiliger Pillendreher), rollt und vergräbt Kugeln: https://en.wikipedia.org/wiki/Scarabaeus_sacer · https://en.wikipedia.org/wiki/Dung_beetle
- Maulwurfsgrille, Grabbeine, Gang mit trichterförmiger Öffnung: https://en.wikipedia.org/wiki/Gryllotalpa_gryllotalpa · https://en.wikipedia.org/wiki/Mole_cricket
- Singzikade, Lautstärke, Larven unter der Erde an Wurzeln: https://en.wikipedia.org/wiki/Cicada · https://entnemdept.ufl.edu/walker/ufbir/chapters/chapter_24.shtml
- Dunkler Wiesenknopf-Ameisenbläuling, Raupe wird von Knotenameisen ins Nest getragen und frisst dort Brut: https://link.springer.com/article/10.1007/s10841-010-9337-8 · https://pmc.ncbi.nlm.nih.gov/articles/PMC7565011
- Libelle, fängt Beute im Flug, Larven leben im Wasser: https://www.nationalgeographic.com/animals/invertebrates/facts/dragonflies
- Raubwanze *Acanthaspis petax*, trägt tote Ameisen auf dem Rücken: https://en.wikipedia.org/wiki/Acanthaspis_petax · https://www.smithsonianmag.com/science-nature/this-insect-uses-its-victims-carcasses-as-camouflage-83656246/

Gelesen wurden Suchauszüge, nicht die ganzen Seiten.

**Fürs Spiel erfunden:** Mistkäfer verstopft Ameisennester, Zikade übertönt den Alarm (Ameisen warnen sich vor allem mit Duft), Totengräber nimmt Ameisen statt Mäuse, Maulwurfsgrille überfällt Nester, Feuerwanzen greifen an, Libelle holt laufende Trägerinnen. Die Tarnung der Raubwanze ist bei Springspinnen untersucht, nicht bei Ameisen, und nur ihre Jungtiere tragen sie. Laufkäfer jagen nachts, das Spiel hat keine Nacht. Marienkäfer, Mistkäfer, Libelle und Raubwanze bauen in der Natur kein Nest wie auf dem Bild, ebenso ist der Stumpf des Laufkäfers nur angelehnt.
