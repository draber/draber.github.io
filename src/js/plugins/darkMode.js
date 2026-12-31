/**
 *  Spelling Bee Assistant is an add-on for Spelling Bee, the New York Times’ popular word puzzle
 *
 *  Copyright (C) 2020  Dieter Raber
 *  https://www.gnu.org/licenses/gpl-3.0.en.html
 */
import fn from "fancy-node";
import settings from "../modules/settings.js";
import Plugin from "../modules/plugin.js";
import PopupBuilder from "../widgets/popupBuilder.js";
import { prefix } from "../utils/string.js";
import nyt from "../nyt/nyt.js";
import { utils } from "../utils/darkMode.utils.js";
import { ui } from "../utils/darkMode.ui.js";

/**
 * Show a color scheme on the page: the page's own mode, SBA's hue on top
 * @param {Object} scheme {{ mode: 'light' | 'dark', hsl: { hue: number, sat: number, lig: number }}}
 * @param {Boolean} storeMode Store the mode as an explicit choice
 */
const showColorScheme = (scheme, storeMode) => {
    nyt.setDisplayMode(scheme.mode, storeMode);
    document.body.style.setProperty("--sba-dhue", scheme.hsl.hue);
    document.body.style.setProperty("--sba-dsat", scheme.hsl.sat + "%");
    document.body.style.setProperty("--sba-dlig", scheme.hsl.lig + "%");
};

/**
 * The stored color scheme, before the app starts: moments such as Queen Bee or Genius come before the game,
 * and the page's dark mode may already be on (see the content script). Stores nothing, the plugin does that.
 */
export const showStoredColorScheme = () => {
    const self = { key: "darkMode" };
    Object.assign(self, utils(self));
    showColorScheme(self.ensureValidColorScheme(), false);
};

/**
 * Dark Mode plugin
 *
 * @param {App} app
 * @returns {Plugin} DarkMode
 */
class DarkMode extends Plugin {
    /**
     * Toggle pop-up
     * @returns {DarkMode}
     */
    togglePopup() {
        if (this.popup.isOpen) {
            this.popup.toggle(false);
            return this;
        }
        this.popup.toggle(true);
        // keyboard users can pick a color with the arrow keys right away
        fn.$("input:checked", this.popup.ui)?.focus();
        return this;
    }

    /**
     * Apply a color scheme and store it.
     * Light and dark are switched by the page itself, SBA adds its colors on top.
     * @param {Object} scheme {{ mode: 'light' | 'dark', hsl: { hue: number, sat: number, lig: number }}}
     * @param {Boolean} [storeMode=true] Store the mode as an explicit choice; without one the system decides
     * @returns {DarkMode}
     */
    applyColorScheme(scheme, storeMode = true) {
        // scheme has mode but no valid hsl
        scheme = this.ensureValidColorScheme(scheme);

        showColorScheme(scheme, storeMode);
        // don't override other keys such as shortcuts
        settings.set(`options.${this.key}.hsl`, scheme.hsl);
        if (storeMode) {
            settings.set(`options.${this.key}.mode`, scheme.mode);
        }
        return this;
    }

    /**
     * Toggle between dark and light mode
     * @returns {DarkMode}
     */
    toggleColorScheme() {
        const scheme = this.ensureValidColorScheme();
        scheme.mode = scheme.mode === "dark" ? "light" : "dark";
        return this.applyColorScheme(scheme);
    }

    /**
     * DarkMode constructor
     * @param {App} app
     */
    constructor(app) {
        super(app, "Dark Mode", "Choose your vibe: shades for morning people and night owls.");

        Object.assign(this, utils(this), ui(this));

        // an explicit choice, the page's or one made in SBA before 7.0.0, is kept (and handed to the page);
        // without one the system decides and nothing is stored
        const hasChoice =
            this.isValidMode(nyt.getStoredDisplayMode()) || this.isValidMode(settings.get(`options.${this.key}.mode`));
        this.applyColorScheme(null, hasChoice);

        this.menu = {
            action: "popup",
        };

        this.shortcuts = [
            {
                combo: "Shift+Alt+D",
                method: "toggleColorScheme",
                label: "Dark Mode",
            },
            {
                combo: "Shift+Alt+K",
                method: "togglePopup",
                label: "Dark Mode Colors",
            },
        ];

        this.popup = new PopupBuilder(this.app, this.key);

        this.popup
            .setContent("title", this.title)
            .setContent("subtitle", this.description)
            .setContent(
                "body",
                fn.div({
                    classNames: [prefix("color-selector", "d")],
                    content: [this.getSwatches(), this.getHive()],
                })
            );
    }
}

export default DarkMode;
