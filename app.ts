// ============================================================
//  Screens and flow:
//  HOME -> SLOTS (3 players) -> [AVATAR for a new player] -> WORLDS
//  -> LEVELS -> LESSON -> ACTIVITY -> QUIZ -> RESULT -> next level
//  MENU (the white button) opens a small panel everywhere: volume and
//  brightness, plus Continue / Start again / Back to map in a level,
//  Delete player on the players screen, Teacher mode on the worlds screen.
//  The game is paused while it is open.
//  Drawing: one persistent 160x128 canvas, redrawn only when
//  `dirty` (or the activity's dirty flag) is set. The ARCADE:BIT shows
//  only rows 0-119: the help line is y 112-119, every screen stays above it.
// ============================================================

namespace app {
    const M_HOME = 0
    const M_SLOTS = 1
    const M_AVATAR = 2
    const M_WORLDS = 3
    const M_LEVELS = 4
    const M_LESSON = 5
    const M_ACT = 6
    const M_QUIZ = 7
    const M_RESULT = 8
    const M_PANEL = 9
    const M_CONFIRM = 10

    const C_ERASE = 1
    const C_UNLOCK = 2

    export const VERSION = "0.2"

    let mode = M_HOME
    let modeAt = 0
    let canvas: Image = null
    let dirty = true
    let lastT = 0
    let animUntil = 0          // keep redrawing (blinking pictures) until then

    let sel = 0                // selection on the current menu screen
    let world = 0
    let level = 0
    let page = 0
    let pages: string[] = []
    let activity: Activity = null
    let quizQ: string[] = []
    let quizOrder: number[] = []
    let quizSel = 0
    let quizTried: boolean[] = []
    let quizWrong = false
    let quizDone = false
    let resultStars = 0
    let resultBest = false
    // the MENU panel
    const I_CONTINUE = 0
    const I_VOLUME = 1
    const I_BRIGHT = 2
    const I_RESTART = 3
    const I_MAP = 4
    const I_DELETE = 5
    const I_TEACHER = 6
    const I_CLOSE = 7
    let panelItems: number[] = []
    let panelSel = 0
    let panelBack = M_HOME     // the screen under the panel
    let confirmWhat = 0
    let confirmSel = 0
    let confirmBack = M_HOME
    let toastText = ""
    let toastUntil = 0

    // ============================================================
    export function init() {
        canvas = image.create(160, 128)
        save.loadLang()
        sfx.initLevels()
        lastT = game.runtime()
        scene.setBackgroundColor(art.BG)
        scene.createRenderable(0, function (t: Image, cam: scene.Camera) { draw(t) })
        game.onUpdate(update)
        const route = function (btn: controller.Button, code: number) {
            btn.onEvent(ControllerButtonEvent.Pressed, function () { onButton(code) })
        }
        // Released events never fire on the real ARCADE:BIT: A/B releases are found
        // by polling isPressed() in update() (see pollReleases)
        controller.A.onEvent(ControllerButtonEvent.Pressed, function () { heldA = true; onButton(act.BTN_A) })
        controller.B.onEvent(ControllerButtonEvent.Pressed, function () { heldB = true; onButton(act.BTN_B) })
        route(controller.up, act.BTN_UP)
        route(controller.down, act.BTN_DOWN)
        route(controller.left, act.BTN_LEFT)
        route(controller.right, act.BTN_RIGHT)
        // our own MENU handler replaces MakeCode's system menu
        controller.menu.onEvent(ControllerButtonEvent.Pressed, onMenu)
        mbit.init(onMbit)
        setMode(M_HOME)
    }

    function setMode(m: number) {
        mode = m
        modeAt = game.runtime()
        dirty = true
        if (m == M_HOME || m == M_SLOTS || m == M_AVATAR || m == M_WORLDS || m == M_LEVELS || m == M_LESSON)
            leds.show(art.LED_SMILE)
        else if (m == M_QUIZ) leds.show(art.LED_QUESTION)
        else if (m == M_RESULT) leds.show(art.LED_STAR)
    }

    function toast(s: string) {
        toastText = s
        toastUntil = game.runtime() + 1600
        dirty = true
    }

    function worldStars(w: number): number {
        let t = 0
        for (let L = levels.WORLD_START[w]; L < levels.WORLD_START[w + 1]; L++) t += save.stars[L]
        return t
    }

    function worldOpen(w: number): boolean {
        return save.unlocked(save.stars, levels.WORLD_START[w], save.allOpen)
    }

    function worldSize(w: number): number {
        return levels.WORLD_START[w + 1] - levels.WORLD_START[w]
    }

    // ============================================================
    //  Buttons
    // ============================================================
    function onButton(b: number) {
        if (mode == M_ACT) {
            if (activity == null || activity.done) return
            const ab = b == act.BTN_A || b == act.BTN_B || b == act.BTN_A_UP || b == act.BTN_B_UP
            if (ab && mbit.real && activity.mbitButtons()) {
                // this lesson is about the micro:bit's own buttons
                if (b == act.BTN_A || b == act.BTN_B)
                    toast(txt.T("Use the A and B on the micro:bit!", "Guna A dan B pada micro:bit!"))
                return
            }
            activity.button(b)
            return
        }
        if (b == act.BTN_A_UP || b == act.BTN_B_UP) return
        const up = b == act.BTN_UP
        const down = b == act.BTN_DOWN
        const left = b == act.BTN_LEFT
        const right = b == act.BTN_RIGHT
        const A = b == act.BTN_A
        const B = b == act.BTN_B

        if (mode == M_HOME) {
            if (up || down) { sel = 1 - sel; sfx.move(); dirty = true }
            else if (A && sel == 0) { sfx.select(); sel = 0; setMode(M_SLOTS) }
            else if ((A || left || right) && sel == 1) {
                txt.lang = 1 - txt.lang
                save.saveLang()
                sfx.select()
                dirty = true
            }
        } else if (mode == M_SLOTS) {
            if (up) { sel = (sel + save.NSLOTS - 1) % save.NSLOTS; sfx.move(); dirty = true }
            else if (down) { sel = (sel + 1) % save.NSLOTS; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = 0; setMode(M_HOME) }
            else if (A) {
                sfx.select()
                if (save.used(sel)) {
                    save.open(sel)
                    world = levels.worldOf(save.nextLevel(save.stars))
                    setMode(M_WORLDS)
                } else {
                    save.slot = sel
                    sel = 0
                    setMode(M_AVATAR)
                }
            }
        } else if (mode == M_AVATAR) {
            const n = art.AVATARS.length
            if (left) { sel = (sel + n - 1) % n; sfx.move(); dirty = true }
            else if (right) { sel = (sel + 1) % n; sfx.move(); dirty = true }
            else if (up || down) { sel = (sel + 3) % n; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = save.slot; setMode(M_SLOTS) }
            else if (A) {
                save.create(save.slot, sel)
                sfx.win()
                world = 0
                setMode(M_WORLDS)
            }
        } else if (mode == M_WORLDS) {
            if (up) { world = (world + levels.NWORLDS - 1) % levels.NWORLDS; sfx.move(); dirty = true }
            else if (down) { world = (world + 1) % levels.NWORLDS; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = save.slot; setMode(M_SLOTS) }
            else if (A) {
                if (!worldOpen(world)) {
                    sfx.locked()
                    toast(txt.T("Locked! Finish the world before.", "Berkunci! Habiskan dunia sebelum ini."))
                } else {
                    sfx.select()
                    // start on the first level of this world that still needs stars
                    level = levels.WORLD_START[world]
                    for (let L = levels.WORLD_START[world]; L < levels.WORLD_START[world + 1]; L++)
                        if (save.stars[L] == 0) { level = L; break }
                    setMode(M_LEVELS)
                }
            }
        } else if (mode == M_LEVELS) {
            const first = levels.WORLD_START[world]
            const last = levels.WORLD_START[world + 1] - 1
            if (left && level > first) { level--; sfx.move(); dirty = true }
            else if (right && level < last) { level++; sfx.move(); dirty = true }
            else if (B) { sfx.back(); setMode(M_WORLDS) }
            else if (A) {
                if (!save.unlocked(save.stars, level, save.allOpen) || !levels.ready(level)) {
                    sfx.locked()
                } else {
                    sfx.select()
                    startLesson()
                }
            }
        } else if (mode == M_LESSON) {
            if (A || right) {
                sfx.select()
                if (page < pages.length - 1) { page++; dirty = true; animUntil = game.runtime() + 60000 }
                else startActivity()
            } else if (B || left) {
                sfx.back()
                if (page > 0) { page--; dirty = true }
                else setMode(M_LEVELS)
            }
        } else if (mode == M_QUIZ) {
            if (quizDone) {
                if (A) finishLevel()
                return
            }
            if (up) { quizSel = (quizSel + 2) % 3; sfx.move(); dirty = true }
            else if (down) { quizSel = (quizSel + 1) % 3; sfx.move(); dirty = true }
            else if (A && !quizTried[quizSel]) {
                quizTried[quizSel] = true
                if (quizOrder[quizSel] == 0) {
                    quizDone = true
                    sfx.good()
                    leds.show(art.LED_TICK)
                } else {
                    quizWrong = true
                    sfx.bad()
                    leds.flash(art.LED_CROSS, 500)
                }
                dirty = true
            }
        } else if (mode == M_RESULT) {
            if (A) {
                sfx.select()
                const next = level + 1
                if (next < levels.N && levels.ready(next)) {
                    level = next
                    world = levels.worldOf(level)
                    startLesson()
                } else {
                    world = levels.worldOf(Math.min(next, levels.N - 1))
                    setMode(M_WORLDS)
                }
            } else if (B) { sfx.back(); setMode(M_LEVELS) }
        } else if (mode == M_PANEL) {
            panelKey(b)
        } else if (mode == M_CONFIRM) {
            if (left || right || up || down) { confirmSel = 1 - confirmSel; sfx.move(); dirty = true }
            else if (B) { sfx.back(); setMode(confirmBack) }
            else if (A) {
                if (confirmSel == 1) {
                    if (confirmWhat == C_ERASE) {
                        save.erase(sel)
                        toast(txt.T("Player deleted.", "Pemain dipadam."))
                    } else if (confirmWhat == C_UNLOCK) {
                        save.openAll()
                        toast(txt.T("All levels are open.", "Semua tahap dibuka."))
                    }
                    sfx.select()
                } else sfx.back()
                setMode(confirmBack)
            }
        }
    }

    /** the micro:bit's own A/B: only used by activities that teach buttons */
    function onMbit(b: number) {
        if (mode == M_ACT && activity != null && !activity.done && activity.mbitButtons()) activity.button(b)
    }

    // ============================================================
    //  The MENU panel
    // ============================================================
    function onMenu() {
        if (mode == M_PANEL) closePanel()
        else if (mode != M_CONFIRM) openPanel()
    }

    function openPanel() {
        panelBack = mode
        panelItems = []
        if (mode == M_ACT) {
            panelItems = [I_CONTINUE, I_VOLUME, I_BRIGHT, I_RESTART, I_MAP]
        } else {
            panelItems = [I_VOLUME, I_BRIGHT]
            if (mode == M_SLOTS && save.used(sel)) panelItems.push(I_DELETE)
            if (mode == M_WORLDS && !save.allOpen) panelItems.push(I_TEACHER)
            panelItems.push(I_CLOSE)
        }
        panelSel = 0
        mode = M_PANEL
        sfx.select()
        dirty = true
    }

    function closePanel() {
        mode = panelBack
        dirty = true
        if (mode == M_ACT && activity != null) activity.dirty = true
    }

    function askConfirm(what: number, back: number) {
        confirmWhat = what
        confirmSel = 0
        confirmBack = back
        setMode(M_CONFIRM)
    }

    function panelKey(b: number) {
        const n = panelItems.length
        const it = panelItems[panelSel]
        if (b == act.BTN_UP) { panelSel = (panelSel + n - 1) % n; sfx.move() }
        else if (b == act.BTN_DOWN) { panelSel = (panelSel + 1) % n; sfx.move() }
        else if (b == act.BTN_LEFT || b == act.BTN_RIGHT) {
            const d = b == act.BTN_RIGHT ? 1 : -1
            if (it == I_VOLUME) sfx.setVolume(sfx.volume + d)
            else if (it == I_BRIGHT) { sfx.setBright(sfx.bright + d); sfx.move() }
        } else if (b == act.BTN_B) { sfx.back(); closePanel(); return }
        else if (b == act.BTN_A) {
            if (it == I_VOLUME) sfx.setVolume(sfx.volume >= 10 ? 0 : sfx.volume + 1)
            else if (it == I_BRIGHT) { sfx.setBright(sfx.bright >= 10 ? 1 : sfx.bright + 1); sfx.move() }
            else {
                sfx.select()
                if (it == I_CONTINUE || it == I_CLOSE) closePanel()
                else if (it == I_RESTART) startActivity()
                else if (it == I_MAP) setMode(M_LEVELS)
                else if (it == I_DELETE) askConfirm(C_ERASE, M_SLOTS)
                else if (it == I_TEACHER) askConfirm(C_UNLOCK, M_WORLDS)
                return
            }
        } else return
        dirty = true
    }

    // ============================================================
    //  Level flow
    // ============================================================
    function startLesson() {
        pages = levels.lesson(level)
        page = 0
        animUntil = game.runtime() + 60000
        setMode(M_LESSON)
    }

    function startActivity() {
        activity = act.make(level)
        activity.start()
        setMode(M_ACT)
    }

    function startQuiz() {
        quizQ = levels.quiz(level)
        quizOrder = [0, 1, 2]
        for (let i = 2; i > 0 && !act.testMode; i--) {
            const j = Math.randomRange(0, i)
            const t = quizOrder[i]
            quizOrder[i] = quizOrder[j]
            quizOrder[j] = t
        }
        quizTried = [false, false, false]
        quizSel = 0
        quizWrong = false
        quizDone = false
        setMode(M_QUIZ)
    }

    function finishLevel() {
        resultStars = Math.max(1, activity.stars - (quizWrong ? 1 : 0))
        resultBest = save.record(level, resultStars)
        sfx.fanfare()
        setMode(M_RESULT)
    }

    // ============================================================
    //  Update
    // ============================================================
    // console A/B held since their Pressed event (for release detection)
    let heldA = false
    let heldB = false

    /** a console A/B release = it was pressed and isPressed() is now false */
    function pollReleases() {
        if (heldA && !controller.A.isPressed()) { heldA = false; onButton(act.BTN_A_UP) }
        if (heldB && !controller.B.isPressed()) { heldB = false; onButton(act.BTN_B_UP) }
    }

    function update() {
        const now = game.runtime()
        const dt = Math.min(100, now - lastT)
        lastT = now
        pollReleases()
        leds.update()
        if (mode == M_ACT && activity != null) {
            activity.update(now, dt)
            if (activity.done) {
                sfx.win()
                startQuiz()
            }
        }
        if (toastText.length > 0 && now >= toastUntil) {
            toastText = ""
            dirty = true
        }
    }

    // ============================================================
    //  Drawing
    // ============================================================
    let lastAnim = 0
    function draw(t: Image) {
        const now = game.runtime()
        if (now < animUntil && now - lastAnim > 200) { lastAnim = now; if (mode == M_LESSON) dirty = true }
        const actDirty = (mode == M_ACT) && activity != null && activity.dirty
        if (dirty || actDirty) {
            dirty = false
            const c = canvas
            if (mode == M_PANEL) {
                drawScreen(c, panelBack)
                drawPanel(c)
            } else drawScreen(c, mode)
            if (toastText.length > 0) {
                // just above the help line
                ui.panel(c, 6, 92, 148, 20, art.ORANGE)
                ui.paraCenter(c, toastText, toastText.length > 24 ? 93 : 98, 24, art.WHITE, 9)
            }
        }
        t.drawImage(canvas, 0, 0)
    }

    function drawScreen(c: Image, m: number) {
        if (m == M_HOME) drawHome(c)
        else if (m == M_SLOTS) drawSlots(c)
        else if (m == M_AVATAR) drawAvatar(c)
        else if (m == M_WORLDS) drawWorlds(c)
        else if (m == M_LEVELS) drawLevels(c)
        else if (m == M_LESSON) drawLesson(c)
        else if (m == M_ACT) { activity.dirty = false; activity.draw(c) }
        else if (m == M_QUIZ) drawQuiz(c)
        else if (m == M_RESULT) drawResult(c)
        else if (m == M_CONFIRM) drawConfirm(c)
    }

    function menuItem(c: Image, s: string, y: number, on: boolean) {
        if (on) {
            ui.panel(c, 22, y - 2, 116, 12, art.BLUE)
            ui.print(c, ">", 26, y, art.YELLOW)
        }
        ui.center(c, s, y, on ? art.WHITE : art.LIGHT)
    }

    function drawHome(c: Image) {
        c.fill(art.BG)
        ui.panel(c, 4, 2, 152, 44, art.WHITE)
        c.drawTransparentImage(logo.IMG, 10, 4)
        c.print("BIT", 26, 48, art.ORANGE, ui.BIG)
        c.print(":QUEST", 62, 48, art.WHITE, ui.BIG)
        ui.center(c, txt.T("Learn how computers work!", "Jom belajar komputer!"), 64, art.SKY)
        menuItem(c, txt.T("Play", "Main"), 76, sel == 0)
        menuItem(c, txt.T("Language: English", "Bahasa Malaysia"), 88, sel == 1)
        ui.tinyCenter(c, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 100, art.LIGHT)
        ui.tinyCenter(c, "All rights reserved.", 106, art.LIGHT)
        ui.tiny(c, "V" + VERSION, 141, 106, art.GREY)
        ui.help(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"))
    }

    function drawSlots(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Who is playing?", "Siapa yang main?"), "")
        for (let s = 0; s < save.NSLOTS; s++) {
            const y = 15 + s * 32
            const on = s == sel
            ui.panel(c, 6, y, 148, 30, on ? art.BLUE : art.PANEL)
            if (save.used(s)) {
                c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(s)]), 12, y + 7)
                const st = save.loadStars(s)
                ui.print(c, txt.T("Player ", "Pemain ") + (s + 1), 36, y + 5, art.WHITE)
                c.drawTransparentImage(art.STAR, 36, y + 17)
                ui.print(c, save.total(st) + "/" + (levels.N * 3), 46, y + 17, art.YELLOW)
                ui.print(c, txt.T("World ", "Dunia ") + (levels.worldOf(save.nextLevel(st)) + 1), 100, y + 17, art.SKY)
            } else {
                ui.print(c, txt.T("+ New player", "+ Pemain baru"), 36, y + 11, on ? art.WHITE : art.LIGHT)
            }
        }
        ui.help(c, txt.T("A: PLAY  B: BACK  MENU: DELETE, SOUND", "A: MAIN  B: KEMBALI  MENU: PADAM, BUNYI"))
    }

    function drawAvatar(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Pick your robot", "Pilih robot kamu"), "")
        for (let i = 0; i < art.AVATARS.length; i++) {
            const x = 22 + (i % 3) * 42
            const y = 18 + Math.idiv(i, 3) * 42
            if (i == sel) ui.panel(c, x - 2, y - 2, 38, 38, art.YELLOW)
            ui.panel(c, x, y, 34, 34, art.PANEL)
            c.drawTransparentImage(art.bitty(art.AVATARS[i]).doubled(), x + 1, y + 1)
        }
        ui.center(c, txt.T("This is you!", "Ini kamu!"), 101, art.LIGHT)
        ui.help(c, txt.T("ARROWS: CHOOSE  A: OK  B: BACK", "ANAK PANAH: PILIH  A: OK  B: KEMBALI"))
    }

    function drawWorlds(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Player ", "Pemain ") + (save.slot + 1), save.total(save.stars) + "/" + (levels.N * 3))
        c.drawTransparentImage(art.STAR, 157 - (save.total(save.stars) + "/" + (levels.N * 3)).length * 6 - 9, 2)
        for (let w = 0; w < levels.NWORLDS; w++) {
            const y = 13 + w * 14
            const on = w == world
            const open = worldOpen(w)
            if (on) ui.panel(c, 2, y, 156, 14, art.BLUE)
            ui.panel(c, 5, y + 2, 10, 10, open ? art.WORLD_COLOURS[w] : art.GREY)
            ui.print(c, "" + (w + 1), 8, y + 3, art.WHITE)
            ui.print(c, levels.worldName(w), 20, y + 3, open ? art.WHITE : art.GREY)
            if (open) {
                const s = worldStars(w) + "/" + (worldSize(w) * 3)
                ui.print(c, s, 156 - s.length * 6, y + 3, art.YELLOW)
            } else c.drawTransparentImage(art.LOCK, 148, y + 3)
        }
        ui.help(c, txt.T("A: OPEN  B: BACK  MENU: TEACHER, SOUND", "A: BUKA  B: PEMAIN  MENU: GURU, BUNYI"))
    }

    function drawLevels(c: Image) {
        c.fill(art.BG)
        ui.header(c, (world + 1) + ". " + levels.worldName(world), "")
        const first = levels.WORLD_START[world]
        const n = worldSize(world)
        const x0 = 80 - (n - 1) * 14
        for (let i = 0; i < n; i++) {
            const L = first + i
            const x = x0 + i * 28
            const open = save.unlocked(save.stars, L, save.allOpen)
            if (L == level) c.fillCircle(x, 36, 13, art.WHITE)
            c.fillCircle(x, 36, 11, open ? art.WORLD_COLOURS[world] : art.PANEL)
            if (open) ui.print(c, "" + (i + 1), x - 2, 32, art.WHITE)
            else c.drawTransparentImage(art.LOCK, x - 3, 32)
            if (save.stars[L] > 0) {
                for (let k = 0; k < 3; k++)
                    c.fillRect(x - 7 + k * 6, 52, 4, 4, k < save.stars[L] ? art.YELLOW : art.GREY)
            }
        }
        ui.paraCenter(c, levels.name(level), 64, 24, art.WHITE, 10)
        ui.stars(c, 67, 78, save.stars[level])
        if (!levels.ready(level)) ui.center(c, txt.T("Coming soon!", "Akan datang!"), 94, art.ORANGE)
        else if (!save.unlocked(save.stars, level, save.allOpen))
            ui.center(c, txt.T("Locked", "Berkunci"), 94, art.GREY)
        else ui.center(c, txt.T("Press A to play", "Tekan A untuk main"), 94, art.GREEN)
        ui.help(c, txt.T("LEFT/RIGHT: LEVEL  A: PLAY  B: BACK", "KIRI/KANAN: TAHAP  A: MAIN  B: KEMBALI"))
    }

    function drawLesson(c: Image) {
        c.fill(art.BG)
        ui.header(c, levels.name(level), (page + 1) + "/" + pages.length, level)
        let s = pages[page]
        let pic = 0
        if (s.charAt(0) == "@") {
            pic = s.charCodeAt(1) - 48
            s = s.substr(3)
        }
        if (pic > 0) {
            ui.picture(c, pic, 13)
            ui.panel(c, 3, 64, 154, 47, art.PANEL)
            ui.para(c, s, 7, 67, ui.CHARS, art.WHITE, 9)
        } else {
            ui.panel(c, 3, 14, 154, 97, art.PANEL)
            ui.para(c, s, 7, 18, ui.CHARS, art.WHITE, 9)
            c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), 138, 93)
        }
        const last = page == pages.length - 1
        ui.help(c, last ? txt.T("A: START!  B: BACK", "A: MULA!  B: KEMBALI") : txt.T("A: NEXT  B: BACK", "A: SETERUSNYA  B: KEMBALI"))
    }

    function drawQuiz(c: Image) {
        c.fill(art.BG)
        if (quizDone) {
            c.fillRect(0, 0, 160, 12, art.GREEN)
            ui.print(c, txt.T("Correct! Well done!", "Betul! Bagus!"), 3, 2, art.WHITE)
        } else ui.header(c, txt.T("Quiz", "Kuiz"), "?", level)
        ui.para(c, quizQ[0], 5, 16, 25, art.WHITE, 10)
        for (let i = 0; i < 3; i++) {
            const y = 56 + i * 18
            const right = quizOrder[i] == 0
            let fill = art.PANEL
            if (quizTried[i]) fill = right ? art.GREEN : art.RED
            else if (i == quizSel && !quizDone) fill = art.BLUE
            ui.panel(c, 6, y, 148, 16, fill)
            if (i == quizSel && !quizDone) ui.print(c, ">", 10, y + 4, art.YELLOW)
            ui.print(c, quizQ[1 + quizOrder[i]], 20, y + 4, quizTried[i] && !right ? art.LIGHT : art.WHITE)
        }
        ui.help(c, quizDone ? txt.T("A: CONTINUE", "A: TERUSKAN") : txt.T("UP/DOWN: CHOOSE  A: ANSWER", "ATAS/BAWAH: PILIH  A: JAWAB"))
    }

    function drawResult(c: Image) {
        c.fill(art.BG)
        ui.header(c, levels.name(level), "", level)
        ui.centerBig(c, txt.T("WELL DONE!", "SYABAS!"), 16, art.YELLOW)
        ui.bigStars(c, 34, resultStars)
        if (resultBest) ui.center(c, txt.T("New best!", "Rekod baru!"), 65, art.GREEN)
        const next = level + 1
        let msg = ""
        if (next >= levels.N) msg = txt.T("You finished BIT:QUEST!", "Kamu tamatkan BIT:QUEST!")
        else if (levels.worldOf(next) != levels.worldOf(level))
            msg = txt.T("New world: ", "Dunia baru: ") + levels.worldName(levels.worldOf(next)) + "!"
        if (msg.length > 0) ui.paraCenter(c, msg, 76, 25, art.SKY, 10)
        c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), 72, 95)
        ui.help(c, txt.T("A: NEXT  B: LEVELS", "A: SETERUSNYA  B: TAHAP"))
    }

    function itemLabel(it: number): string {
        if (it == I_CONTINUE) return txt.T("Continue", "Teruskan")
        if (it == I_VOLUME) return txt.T("Volume", "Kelantangan")
        if (it == I_BRIGHT) return txt.T("Brightness", "Kecerahan")
        if (it == I_RESTART) return txt.T("Start again", "Mula semula")
        if (it == I_MAP) return txt.T("Back to map", "Kembali ke peta")
        if (it == I_DELETE) return txt.T("Delete Player ", "Padam Pemain ") + (sel + 1)
        if (it == I_TEACHER) return txt.T("Teacher mode", "Mod guru")
        return txt.T("Close", "Tutup")
    }

    /** the MENU panel, drawn over the screen it was opened from (everything fits above the help line, y < 112) */
    function drawPanel(c: Image) {
        const inLevel = panelBack == M_LESSON || panelBack == M_ACT || panelBack == M_QUIZ || panelBack == M_RESULT
        const n = panelItems.length
        const x = 6
        const w = 148
        const top = (inLevel ? 26 : 16)
        const h = top + n * 13 + 12
        const y = Math.max(2, 59 - (h >> 1))
        ui.panel(c, x, y, w, h, art.PANEL)
        ui.frame(c, x, y, w, h, art.WHITE)
        ui.center(c, panelBack == M_ACT ? txt.T("Paused", "Rehat") : txt.T("Settings", "Tetapan"), y + 4, art.YELLOW)
        if (inLevel) {
            // the chapter we are in, e.g. "World 1: Button Town"
            ui.center(c, ui.worldLabel(levels.worldOf(level)), y + 14, art.SKY)
        }
        for (let i = 0; i < n; i++) {
            const it = panelItems[i]
            const yy = y + top + i * 13
            const on = i == panelSel
            if (on) {
                ui.panel(c, x + 3, yy - 2, w - 6, 12, art.BLUE)
                ui.print(c, ">", x + 6, yy, art.YELLOW)
            }
            ui.print(c, itemLabel(it), x + 14, yy, on ? art.WHITE : art.LIGHT)
            if (it == I_VOLUME || it == I_BRIGHT) {
                const v = it == I_VOLUME ? sfx.volume : sfx.bright
                for (let k = 0; k < 10; k++)
                    c.fillRect(x + w - 47 + k * 4, yy + 7 - Math.idiv(k, 2), 3, 2 + Math.idiv(k, 2), k < v ? art.YELLOW : art.GREY)
            }
        }
        ui.tinyCenter(c, txt.T("LEFT/RIGHT: CHANGE   B/MENU: CLOSE", "KIRI/KANAN: UBAH   B/MENU: TUTUP"), y + h - 8, art.LIGHT)
        ui.help(c, txt.T("UP/DOWN: CHOOSE  A: OK  B: CLOSE", "ATAS/BAWAH: PILIH  A: OK  B: TUTUP"))
    }

    function drawConfirm(c: Image) {
        c.fill(art.BG)
        const q = confirmWhat == C_ERASE
            ? txt.T("Delete Player ", "Padam Pemain ") + (sel + 1) + txt.T(" and all their stars?", " dan semua bintangnya?")
            : txt.T("Teacher mode: open all levels for this player?", "Mod guru: buka semua tahap untuk pemain ini?")
        ui.panel(c, 8, 20, 144, 84, art.PANEL)
        ui.paraCenter(c, q, 30, 22, art.WHITE, 10)
        ui.panel(c, 26, 80, 46, 16, confirmSel == 0 ? art.BLUE : art.BG)
        ui.panel(c, 88, 80, 46, 16, confirmSel == 1 ? art.RED : art.BG)
        ui.print(c, txt.T("No", "Tidak"), 49 - txt.T("No", "Tidak").length * 3, 84, art.WHITE)
        ui.print(c, txt.T("Yes", "Ya"), 111 - txt.T("Yes", "Ya").length * 3, 84, art.WHITE)
        ui.help(c, txt.T("LEFT/RIGHT: CHOOSE  A: OK", "KIRI/KANAN: PILIH  A: OK"))
    }
}
