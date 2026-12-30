// ============================================================
//  The micro:bit's own A and B buttons (not the console's).
//  World 1 and the "When This Happens" code level teach buttons,
//  so there the player presses the buttons on the micro:bit.
//
//  On the micro:bit V2 button A is P5 (nRF P0.14) and button B is
//  P11 (nRF P0.23), active low with pull-ups on the board. The
//  ARCADE:BIT's config does not use these pins (console buttons come
//  from the smart display), so we add them as P5/P11 below and poll
//  them every 10 ms on their own fiber.
//  In the simulator there is no micro:bit: the console A and B
//  (keyboard) stand in for them.
// ============================================================

// lets pins.pinByCfg(DAL.CFG_PIN_P5 / P11) find the two button pins
namespace userconfig {
    export const PIN_P5 = 14     // DAL.P0_14 (a plain number, so the simulator build compiles too)
    export const PIN_P11 = 23    // DAL.P0_23
}

namespace mbit {
    /** true on the ARCADE:BIT, where the micro:bit buttons are read */
    export let real = false
    let pinA: DigitalInOutPin = null
    let pinB: DigitalInOutPin = null
    let downA = false
    let downB = false
    let lastA = false       // previous raw reading (two equal readings = debounced)
    let lastB = false
    let handler: (b: number) => void = null

    /** is the micro:bit's A (act.BTN_A) or B (act.BTN_B) down now? */
    export function isPressed(b: number): boolean {
        if (!real) return b == act.BTN_A ? controller.A.isPressed() : controller.B.isPressed()
        return b == act.BTN_A ? downA : downB
    }

    /** start reading; `h` gets act.BTN_A / BTN_B / BTN_A_UP / BTN_B_UP */
    export function init(h: (b: number) => void) {
        handler = h
        if (control.deviceDalVersion() == "sim") return
        pinA = pins.pinByCfg(DAL.CFG_PIN_P5)
        pinB = pins.pinByCfg(DAL.CFG_PIN_P11)
        if (!pinA || !pinB) return
        pinA.digitalRead()                  // make them inputs, then add pull-ups
        pinB.digitalRead()
        pinA.setPull(PinPullMode.PullUp)
        pinB.setPull(PinPullMode.PullUp)
        real = true
        control.runInParallel(function () {
            while (true) {
                poll()
                pause(10)
            }
        })
    }

    function poll() {
        const a = !pinA.digitalRead()       // pressed = low
        const b = !pinB.digitalRead()
        if (a == lastA && a != downA) {
            downA = a
            if (handler) handler(a ? act.BTN_A : act.BTN_A_UP)
        }
        if (b == lastB && b != downB) {
            downB = b
            if (handler) handler(b ? act.BTN_B : act.BTN_B_UP)
        }
        lastA = a
        lastB = b
    }
}
