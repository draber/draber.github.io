/**
 *  Spelling Bee Assistant is an add-on for Spelling Bee, the New York Times’ popular word puzzle
 *
 *  Copyright (C) 2020  Dieter Raber
 *  https://www.gnu.org/licenses/gpl-3.0.en.html
 */

import settings from "../modules/settings.js";
import { isEmptyObject } from "./utils.js";
import nyt from "../nyt/nyt.js";

export const utils = (self) => ({

    /**
     * Check if hue, saturation and lightness are all numeric
     * @param {Object} hsl
     * @returns {Boolean}
     */
    isValidHsl(hsl) {
        return !!hsl && !isEmptyObject(hsl) && !isNaN(hsl.hue) && !isNaN(hsl.sat) && !isNaN(hsl.lig);
    },

    /**
     * Return the hsl values if valid, otherwise the stored ones or the defaults
     * @see src/css/inc/colors.css body[data-mode] --sba-dhue, --sba-dsat and --sba-dlig
     * @param {Object} hsl
     * @returns {Object} {hue: number, sat: number, lig: number}
     */
    ensureValidHsl(hsl) {
        if (self.isValidHsl(hsl)) {
            return hsl;
        }
        const scheme = settings.get(`options.${self.key}`);
        if (scheme?.hsl && self.isValidHsl(scheme.hsl)) {
            return scheme.hsl;
        }
        return {
            hue: 0,
            sat: 0,
            lig: 7,
        };
    },

    /**
     * Check if the mode is `dark` or `light`
     * @param {String} mode
     * @returns {Boolean}
     */
    isValidMode(mode) {
        return ["dark", "light"].includes(mode);
    },

    /**
     * Return the mode if valid, otherwise the one matching the system settings
     * @param {String} mode
     * @returns {String}
     */
    ensureValidMode(mode) {
        if (self.isValidMode(mode)) {
            return mode;
        }
        return self.usesSystemDarkMode() ? "dark" : "light";
    },


    /**
     * What the user chose: 'light' or 'dark' if stored (the page's choice first, SBA's from before 6.2.0 second),
     * otherwise 'system'
     * @returns {String} 'light' | 'dark' | 'system'
     */
    getModeChoice() {
        const stored = nyt.getStoredDisplayMode();
        if (self.isValidMode(stored)) {
            return stored;
        }
        const own = settings.get(`options.${self.key}.mode`);
        return self.isValidMode(own) ? own : "system";
    },

    /**
     * Retrieve the current configuration of the color mode
     * @returns {Object} {{ mode: 'light' | 'dark', hsl: { hue: number, sat: number, lig: number }}}
     */
    ensureValidColorScheme(requestedScheme = null) {
        // copy, so that neither the argument nor the stored settings are changed
        const scheme = { ...(requestedScheme || settings.get(`options.${self.key}`) || {}) };
        if (!requestedScheme) {
            // the choice stored by the page wins over the one SBA kept before 6.2.0
            const storedMode = nyt.getStoredDisplayMode();
            if (self.isValidMode(storedMode)) {
                scheme.mode = storedMode;
            }
        }
        scheme.mode = self.ensureValidMode(scheme.mode);
        scheme.hsl = self.ensureValidHsl(scheme.hsl);
        return scheme;
    },
    

    /**
     * Check if a scheme is what it's meant to be
     * @param {{mode: string, hsl: Object}|null} scheme
     * @returns {Boolean}
     */
    isValidColorScheme(scheme = null) {
        return !!scheme && !isEmptyObject(scheme) && self.isValidHsl(scheme.hsl) && self.isValidMode(scheme.mode);
    },

    /**
     * This function checks if the dark mode is enabled by SBA.
     * @returns {boolean} - True if the dark mode is enabled, false otherwise.
     */
    usesSbaDarkMode() {
        return self.ensureValidColorScheme().mode === "dark";
    },

    /**
     * This function checks the user's system settings for dark mode.
     * @returns {boolean} - True if the system dark mode is enabled, false otherwise.
     */
    usesSystemDarkMode() {
        const darkMode = window.matchMedia("(prefers-color-scheme: dark)");
        return !!darkMode.matches;
    },

    /**
     * Compares two color config objects for equality.
     *
     * @param {Object} a {{mode: 'light' | 'dark', hsl: {hue: number, sat: number, lig: number}}} a
     * @param {Object} b {{mode: 'light' | 'dark', hsl: {hue: number, sat: number, lig: number}}} b
     * @returns {boolean} True if both objects are equal, false otherwise.
     */
    colorSchemesAreEqual(a, b) {
        return a.mode === b.mode && a.hsl.hue === b.hsl.hue && a.hsl.sat === b.hsl.sat && a.hsl.lig === b.hsl.lig;
    },

    /**
     * Turn scheme into a hsl string for CSS
     * @param {Object} scheme
     * @returns {String}
     */
    cssHslFromColorScheme(scheme) {
        return `hsl(${scheme.hsl.hue}, ${scheme.hsl.sat}%, ${scheme.hsl.lig}%)`;
    },
});
