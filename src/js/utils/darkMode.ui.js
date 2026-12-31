/**
 *  Spelling Bee Assistant is an add-on for Spelling Bee, the New York Times’ popular word puzzle
 *
 *  Copyright (C) 2020  Dieter Raber
 *  https://www.gnu.org/licenses/gpl-3.0.en.html
 */

import fn from "fancy-node";
import { prefix } from "./string.js";
import hive from "../modules/hive.js";

export const ui = (self) => ({
    /**
     * Light | Dark | System, the mode as the user chose it
     * @returns {HTMLElement}
     */
    getModeControl() {
        const choice = self.getModeChoice();
        self.modeControl = fn.div({
            classNames: [prefix("mode-control", "d")],
            attributes: {
                role: "radiogroup",
            },
            aria: {
                label: "Mode",
            },
            content: ["light", "dark", "system"].map((mode) =>
                fn.label({
                    content: [
                        fn.input({
                            attributes: {
                                type: "radio",
                                name: prefix("mode", "d"),
                                value: mode,
                                checked: mode === choice,
                            },
                            events: {
                                change: () => self.applyModeChoice(mode),
                            },
                        }),
                        fn.span({
                            content: mode.charAt(0).toUpperCase() + mode.slice(1),
                        }),
                    ],
                })
            ),
        });
        return self.modeControl;
    },

    /**
     * Show the current choice in the mode control, e.g. after Shift+Alt+D
     * @returns {void}
     */
    syncModeControl() {
        if (!self.modeControl) {
            return;
        }
        const choice = self.getModeChoice();
        fn.$$("input", self.modeControl).forEach((input) => {
            input.checked = input.value === choice;
        });
    },

    /**
     * Build a single swatch: a hue for the dark mode
     * @param {Object} scheme {{ mode: 'dark', hsl: { hue: number, sat: number, lig: number }}}
     * @returns {HTMLElement}
     */
    getSwatch(scheme) {
        const current = self.ensureValidColorScheme();
        const isCurrent = self.colorSchemesAreEqual({ ...scheme, mode: current.mode }, current);
        // shown with lig: 22, the standard for hive cells, so the tiles aren't too dark to tell apart
        const background = self.cssHslFromColorScheme({
            ...scheme,
            hsl: {
                ...scheme.hsl,
                lig: 22,
            },
        });
        const id = prefix("h" + scheme.hsl.hue);
        return fn.li({
            content: [
                fn.input({
                    attributes: {
                        name: "color-picker",
                        type: "radio",
                        value: scheme.hsl.hue,
                        checked: isCurrent,
                        id,
                    },
                    events: {
                        change: () => {
                            // a colour is for the dark mode: from light it switches to dark,
                            // with 'system' it stays with the system
                            if (self.getModeChoice() === "system") {
                                self.applyColorScheme({ ...scheme, mode: self.ensureValidColorScheme().mode }, false);
                            } else {
                                self.applyColorScheme(scheme);
                            }
                        },
                    },
                }),
                fn.label({
                    attributes: {
                        htmlFor: id,
                    },
                    style: {
                        background,
                    },
                }),
            ],
        });
    },

    /**
     * Build the swatches widget
     * @returns {HTMLElement}
     */
    getSwatches() {
        const swatches = fn.ul({
            classNames: [prefix("swatches", "d")],
        });
        // @see src/css/inc/colors.css body[data-mode] --sba-dlig
        const lig = 7;

        for (let hue = 0; hue < 360; hue += 30) {
            const sat = hue === 0 ? 0 : 25;
            swatches.append(self.getSwatch({ mode: "dark", hsl: { hue, sat, lig } }));
        }
        return swatches;
    },

    /**
     * Build a static SVG representation of the spelling bee hive.
     * Center letter is always in the yellow hex.
     *
     * @returns {HTMLElement} SVG element containing the hive.
     */
    getHive() {
        const translate = ({ x, y }) => `translate(${x} ${y})`;

        // The order of the cells in the DOM of the actual game is:
        const canonicalOrder = ["c", "nw", "n", "ne", "se", "s", "sw"];

        const hiveLayout = {
            c: { x: 19.2, y: 22.01 },
            nw: { x: 0, y: 11.01 },
            n: { x: 19.2, y: 0.01 },
            ne: { x: 38.4, y: 11.01 },
            se: { x: 38.4, y: 33.01 },
            s: { x: 19.2, y: 44.01 },
            sw: { x: 0, y: 33.01 },
        };

        const symbol = fn.symbol({
            isSvg: true,
            attributes: {
                id: prefix("cell-tpl", "d"),
            },
            content: fn.polygon({
                isSvg: true,
                attributes: {
                    points: "18,0 24,10.39 18,20.78 6,20.78 0,10.39 6,0",
                },
            }),
        });

        const defs = fn.defs({
            isSvg: true,
            content: symbol,
        });

        const elements = [defs];

        let i = 0;
        for(const [letter, cell] of Object.entries(hive.getCells())) {
            const orientation = canonicalOrder[i];
            elements.push(
                fn.g({
                    isSvg: true,
                    attributes: {
                        transform: translate(hiveLayout[orientation]),
                    },
                    classNames: [i === 0 ? "center-cell" : "cell"].map((name) => prefix(name, "d")),
                    content: [
                        fn.use({
                            isSvg: true,
                            attributes: {
                                href: `#${prefix("cell-tpl", "d")}`,
                            },
                        }),
                        fn.text({
                            isSvg: true,
                            attributes: {
                                x: 12,
                                y: 11,
                            },
                            content: letter,
                        }),
                    ],
                })
            );
            i++;
        }

        return fn.div({
            classNames: [prefix("dark-mode-preview", "d")],
            content: fn.svg({
                isSvg: true,
                attributes: {
                    viewBox: "0 0 62.4 64.8",
                },
                content: elements,
            }),
        });
    },
});
