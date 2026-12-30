# BIT:QUEST: learn how computers work, on the ARCADE:BIT

A single-player adventure for ages 8-10 on the **Cytron ARCADE:BIT** (MakeCode Arcade).
Bitty the robot guides the player through 7 worlds and 32 levels. Each world teaches one part of
the little computer inside, using the real hardware: buttons, LEDs, speaker, accelerometer,
magnetometer, radio, and finally code. English and Bahasa Malaysia. About 1.5-2 hours of play.

**Status: all 7 worlds (32 levels) are playable**, tested in the simulator and by the logic tests.
Worlds 2-7 have not been played on a real ARCADE:BIT yet (see Tests).

| Home | Bahasa Malaysia | Players | Pick a robot |
|---|---|---|---|
| ![](docs/screenshots/01_home.png) | ![](docs/screenshots/02_home_bm.png) | ![](docs/screenshots/03_slots.png) | ![](docs/screenshots/04_avatar.png) |
| **Worlds** | **Levels** | **Lesson** | **Activity** |
| ![](docs/screenshots/05_worlds.png) | ![](docs/screenshots/06_levels.png) | ![](docs/screenshots/07_lesson1.png) | ![](docs/screenshots/10_press_A.png) |
| **Feedback** | **Quiz** | **Quiz answered** | **Stars** |
| ![](docs/screenshots/12_oops.png) | ![](docs/screenshots/13_quiz.png) | ![](docs/screenshots/15_quiz_right.png) | ![](docs/screenshots/16_result.png) |
| **Reaction game** | **Pause (MENU) and chapter** | **Worlds in BM** | **Hold game in BM** |
| ![](docs/screenshots/19_react_now.png) | ![](docs/screenshots/21_pause.png) | ![](docs/screenshots/27_worlds_bm.png) | ![](docs/screenshots/31_hold_oops_bm.png) |
| **MENU: settings (worlds screen)** | **MENU in a level, in BM** | | |
| ![](docs/screenshots/23_settings_worlds.png) | ![](docs/screenshots/32_pause_settings_bm.png) | | |

## Files

| File | What it is |
|---|---|
| `BitQuest-ARCADEBIT.hex` | Ready to flash: copy it to the MICROBIT drive |
| `app.ts` | Screens and flow: home, players, worlds, levels, lesson, quiz, results, pause, teacher mode |
| `levels.ts` | The 7 worlds and 32 levels: names, activity settings, lessons and quizzes (EN + BM) |
| `act.ts`, `act_*.ts` | The hands-on activities: `act_buttons` (World 1), `act_leds` (2), `act_sound` (3), `act_tilt` (4, and the shared sensor set-up), `act_compass` (5), `act_radio` (6), `act_code` (7) |
| `mbit.ts` | The micro:bit's own A and B buttons (P5 / P11), read for the button lessons |
| `motion.ts` | Tilt and compass: the set-up steps, tilt, shake, heading, field strength; arrow buttons stand in for the sensors in the simulator |
| `save.ts` | 3 player slots, stars packed 2 bits per level, teacher unlock |
| `txt.ts` | Language switch `T(english, malay)` and word wrap |
| `ui.ts` | Drawing helpers, tiny 3x5 font, lesson pictures |
| `art.ts`, `logo.ts`, `sfx.ts`, `leds.ts` | Colours and sprites, the Cytron Education logo, sounds (and the saved volume and brightness), the 5x5 LEDs |
| `assets/cytron-education-logo.png` | Logo source; `tools/make_logo.py` turns it into `logo.ts` |
| `tests/` | Node logic tests, simulator steps (`sim-steps.json` World 1, `sim-tour.json` from `sim-tour.js`: worlds 2-7) and test hooks |
| `tools/` | Logo and font generators, local simulator test, screenshot crop and contact sheets |

## Playing

* **Home:** Play, or switch the language (English / Bahasa Malaysia).
* **Players:** 3 save slots. A new player picks a robot colour. MENU, then "Delete Player" deletes one (with a confirmation).
* **Worlds and levels:** finishing a level (1-3 stars) opens the next one.
* **Each level:** a short lesson with Bitty, the activity, then a quiz.
  * Stars come from mistakes in the activity.
  * A wrong first quiz answer costs one star; you can then try again.
  * The best result is kept.
* **The white MENU button** opens a small panel on every screen, and the game waits while it is open:
  * **Volume** (0-10) and **Brightness** (1-10): LEFT/RIGHT (or A) to change. They are saved, so they stay after the
    console is switched off (same settings as MakeCode's own menu, which BIT:QUEST replaces).
  * In a level it is the pause panel: **Continue**, Volume, Brightness, **Start again**, **Back to map**. It also
    shows which world (chapter) you are in.
  * On the players screen it has **Delete Player**; on the worlds screen **Teacher mode**: open every level for that
    player, e.g. for a class demo.
  * B or MENU closes it.
* **Chapter:** during a level the top bar starts with the world's coloured number badge (the same badge as on the
  worlds screen), then the level name, so players always see which world they are in.
* **micro:bit buttons:** the button lessons (all of World 1, Button Town, and trying out a "WHEN A / B pressed" program in
  Code Lab) use the **A and B buttons on the micro:bit itself**, not the big console buttons. The screen says so
  ("Use A/B on the micro:bit"), and pressing the console's A/B there only shows that reminder. The D-pad and MENU still
  work (e.g. DOWN takes 1 away in Count with A; MENU pauses). In the simulator there is no micro:bit, so the console
  A/B (Space / X) stand in.

| World | Teaches | Levels |
|---|---|---|
| 1 Button Town | Inputs: buttons A, B, A+B, tap vs hold, counting (variables), reaction time | Meet the Buttons, Quick Fingers, Count with A, Tap or Hold, A + B Together |
| 2 LED City | Outputs: the 5x5 LEDs, on/off, x/y coordinates, icons, letters | Light It Up, Find the Spot, Copy the Icon, Look at the LEDs, Secret Letters |
| 3 Sound Valley | The speaker: pitch, order of notes, sound shapes, tunes | High or Low, Echo Echo, Sound Match, Make a Tune |
| 4 Tilt Mountain | The accelerometer: tilt directions, level, rolling, shaking | Which Way?, Bubble Level, Ball Maze, Shake It!, Star Catcher |
| 5 Magnet Cave | The magnetometer: compass set-up, north, N/E/S/W, magnetic fields | Earth is a Magnet, Find North, N E S W, Magnet Hunt |
| 6 Radio Island | Radio: sending messages, groups, number codes, signal strength (dBm) | Send a Message, Radio Groups, Secret Code, Hot or Cold |
| 7 Code Lab | Code: events, sequences, loops, conditions | When This Happens, Step by Step, Loop It, Sensor Code, Graduation |

| World 2 | World 3 |
|---|---|
| ![](docs/screenshots/world2.png) | ![](docs/screenshots/world3.png) |
| **World 4** | **World 5** |
| ![](docs/screenshots/world4.png) | ![](docs/screenshots/world5.png) |
| **World 6** | **World 7** |
| ![](docs/screenshots/world6.png) | ![](docs/screenshots/world7.png) |

### Difficulty

Tuned for ages 8-10, one notch easier than milestone 1: fewer rounds per level, wider timing windows
(A+B 350 ms, tap up to 600 ms, hold 800 ms, reaction stars at 0.7 s / 1.2 s), and more mistakes allowed for
2 stars. Every activity can still be finished after any number of mistakes (1 star).

### Sensor levels on the ARCADE:BIT

* **Tilt set-up** (first tilt level, and any sensor level before it has been done): hold it the way you like to
  play and press A, tilt it right and press A, tilt the top away and press A. This tells the game how the
  sensor sits in the console; it is saved for the console, not per player.
* **Compass set-up** (Earth is a Magnet): lay it flat and turn it slowly all the way round. This finds the
  console's own magnetism (speaker, batteries). Compass levels work best held flat, away from metal.
* **Magnet Hunt** needs a magnet (a fridge magnet works). No magnet: hold B for 2 seconds to skip with 1 star.
* **Send a Message** uses the real radio (group 23): ARCADE:BITs nearby on that level see each other's pictures.
* In the simulator there are no sensors: the arrow buttons tilt and turn, A shakes, UP brings a pretend magnet.

## How it is built

* MakeCode Arcade TypeScript with the template's `hw/arcadebit` package, unchanged and checksum-checked.
* Drawing uses one persistent 160x128 canvas, redrawn only when something changes. The ARCADE:BIT screen shows only
  rows 0-119 (160x120, measured on the hardware, the same as the simulator), so nothing is drawn in rows 120-127.
* micro:bit A and B: V2 button A is edge pin P5 (nRF P0.14), B is P11 (nRF P0.23), active low. `hw/arcadebit`'s
  config does not name these pins and does not use them (console buttons come from the smart display as key events), so
  `mbit.ts` adds them with `namespace userconfig { PIN_P5, PIN_P11 }` and reads them with `pins.pinByCfg`, polled
  every 10 ms with a 2-reading debounce. (MakeCode Arcade has no `input.buttonIsPressed`; that is micro:bit MakeCode.)
* The last 8 visible rows (y 112-119) hold the controls help line ("A: OK  B: BACK" style), on every screen, on the
  console and in the simulator. Every screen keeps its own content above y 112.
* Every sentence is `txt.T("English", "Bahasa Malaysia")`, so both languages stay side by side.
* Build: `npm run build` (needs `node_modules` linked to `~/arcadebit-toolchain`, see the skill's `toolchain.md`).
  GitHub Actions builds and tests every push too.
* Logo: `tools/.venv/bin/python tools/make_logo.py 140` (needs a venv with Pillow).

## Tests

| Test | How | Result |
|---|---|---|
| Word wrap, save packing (3,000 random cases), unlock rules, saved stars | `node tests/logic.test.js . node_modules/pxt-core/built/web/typescript.js` | Pass |
| Every name, lesson page, quiz and help line fits on screen, in English **and** BM; header with the world badge, the chapter label in the MENU panel and the micro:bit reminders fit too | same | Pass |
| Nothing is drawn in rows 120-127 (the ARCADE:BIT shows 160x120) and nothing is hidden under the help line (rows 112-119): every app screen (home, players, robot, worlds, levels, every lesson page of all 32 levels, activity, MENU panels, quiz, result, confirm, toasts) and every activity frame, in English and BM | same | Pass |
| Which levels use the micro:bit's A/B (all of World 1, Code Lab only while trying WHEN A/B) | same | Pass |
| All 32 activities: perfect play gives 3 stars, random buttons and sensor values never crash or draw off-screen, still finishable | same, both languages | Pass (1189 checks in all) |
| Tilt and compass maths with a pretend sensor mounted at 40 random angles (half mirrored), with magnet offsets | same | Pass: tilt directions right, heading within 10 degrees flat or tilted 10 degrees |
| World 1 flow in the simulator, incl. the MENU panel (pause, volume, teacher mode) | `sh tools/simtest.sh` (World 1 steps) | Pass, 34 screenshots, no errors |
| Worlds 2-7 in the simulator: every lesson, activity and a few moves, 93 screenshots checked by eye | `node tests/sim-tour.js`, then the skill's `simrun.js` with `tests/sim-tour.json` | Pass, no errors |
| Hardware build | `npm run build` (cloud C++ cache) | Pass: 440,416 of 471,040 bytes, about 30 KB flash free |
| micro:bit A/B, volume, brightness on a real ARCADE:BIT | | **Not tested yet** |
| Played on a real ARCADE:BIT (LEDs, sound, buttons, tilt, compass, radio) | | **Not tested yet** |
| Bahasa Malaysia wording checked by a native speaker | | **Not yet** |

## Trademarks

micro:bit is a trademark of the Micro:bit Educational Foundation. BIT:QUEST is an independent Cytron product and
is not made, endorsed or sponsored by the Micro:bit Educational Foundation. The game names the micro:bit only in plain
words: to say what the ARCADE:BIT runs on, and which A and B buttons to press. All artwork is our own: the board picture is a generic board, and the LED
icons and the 5x5 letter font were drawn for BIT:QUEST, not copied from any built-in icon set.

© 2026 Cytron Technologies Sdn Bhd. All rights reserved.
