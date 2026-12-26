# Freie Grafiken in Ameisenreich

Alle eingebundenen Fremd-Grafiken sind **CC0 (gemeinfrei)** – kostenlos, auch kommerziell, ohne Namensnennungspflicht.
Wir nennen die Quellen trotzdem gern.

| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/gfx/ant_std.png`, `ant_big.png`, `ant_slim.png`, `spider_walk.webp`, `nest.webp`, `nest_dead.webp`, Leuchtpilze und Kristalle im Atlas | eigene 3D-Modelle (three.js, `tools/assets3d/creatures.html`), von oben gerendert | eigenes Werk |
| `assets/film/*`, `assets/gfx/netzherrin.webp` | eigene 3D-Modelle (tools/natur3d), gerendert mit Blender | eigene Arbeit |
| `assets/gfx/atlas.webp` | 3D-Modelle von Poly Haven, von oben gerendert (tools/assets3d): rock_moss_set_01, rock_09, stone_01, boulder_01, tree_stump_01, fern_02, dandelion_01, celandine_01, grass_medium_01, dry_branches_medium_01, bark_debris_01, croissant, strawberry_chocolate_cake – je polyhaven.com/a/<name> | CC0 |

Alles andere (Nester, Futter, Spinne, Felsen, Licht, Wetter, Effekte) ist eigener Code.

## Töne (alle CC0, opengameart.org)

| Datei | Quelle |
|---|---|
| `assets/sfx/amb_birds.mp3` (32-s-Ausschnitt, Mono) | „Park ambiences“ von Thimras, opengameart.org/content/park-ambiences |
| `assets/sfx/click.mp3` | „10 Clicks and Switches“ von StarNinjas, opengameart.org/content/10-clicks-and-switches |
| `assets/sfx/thud.mp3` (gekürzt) | „Muffled Distant Explosion“ von NenadSimic, opengameart.org/content/muffled-distant-explosion |

Regen-Rauschen wird im Spiel erzeugt.

## Biome (v4)
| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/gfx/atlas.webp` (Biom-Bewuchs) | Poly-Haven-Modelle: flower_gazania, flower_ursinia, flower_heliophila, flower_empodium, nettle_plant, shrub_sorrel_01, periwinkle_plant, cheiridopsis_succulent, crystalline_iceplant, leipoldtia_schultzei, namaqualand_stones_01, namaqualand_boulder_02, dead_quiver_branch_01, dry_quiver_leaf, lambis_shell, calathea_orbifolia_01, anthurium_botany_01, weed_plant_02, root_cluster_02, single_root, pine_roots, rock_moss_set_02, moon_rock_01/03/05 – je polyhaven.com/a/<name> | CC0 |

## Futter und Tiere (v5)
| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/gfx/atlas.webp` (Futter) | Poly-Haven-Modelle: food_apple_01, food_kiwi_01, food_lime_01, food_lychee_01, food_pomegranate_01, lemon, bananas, carrot_cake – je polyhaven.com/a/<name> | CC0 |
| `assets/gfx/atlas.webp` (Zucker, Beeren, Blätter, Blattläuse, Käferkadaver) | eigene 3D-Modelle (`tools/assets3d/creatures.html`) | Teil dieses Projekts |
| `assets/gfx/beetle_walk.webp` | eigener 3D-Laufkäfer, 8 Laufbilder | Teil dieses Projekts |

## Schrift (v6.1, Cartoon-Stil)
| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/fonts/fredoka-latin-500/700-normal.woff2` | Fredoka, The Fredoka Project Authors (github.com/hafontia/Fredoka-One), über @fontsource | SIL Open Font License 1.1 (`assets/fonts/OFL-Fredoka.txt`) |

## Filmmusik
Lizenz am 26.12.2026 auf der Seite jedes Stücks nachgelesen: „released under CC-BY 4.0“, Nutzung mit Nennung erlaubt. Nennung auch im Spiel unter „Mehr“.

| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/musik/film1.mp3`, `assets/musik/film2.mp3` | 'Echoes Of Home' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au ([Seite](https://www.scottbuckley.com.au/library/echoes-of-home/)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| ebenso | 'The Long Dark' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au ([Seite](https://www.scottbuckley.com.au/library/the-long-dark/)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| ebenso | 'Goliath' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au ([Seite](https://www.scottbuckley.com.au/library/goliath/)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Bearbeitet mit `tools/filmmusik.py`: gekürzt, auf die Szenen geschnitten, überblendet, in der Lautstärke angepasst, kleiner gerechnet. Nachhall, Wind und tiefer Schlag beim Zerbrechen des Herzens sind dort selbst erzeugt.

## Entwicklungshilfen (nicht im Spiel enthalten)
- Skills in `.claude/skills/`: [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), Stand `2edd54a`, Abhishek Barali und Mitwirkende, Apache-2.0, unverändert (`LICENSE` und `NOTICE` liegen bei).
- Schrift „Grandstander“ (im Spiel: Schatzkammer, Aufgaben, Duell, Karten): The Grandstander Project Authors, SIL Open Font License 1.1 (`assets/fonts/OFL-Grandstander.txt`), über Fontsource.
- Getuschte Bilder `assets/tu/`: eigene Zeichnungen, erzeugt mit `tools/tusche-bauen.mjs`.
