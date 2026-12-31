/**
 * The release build: what lands in the store package and what the clean step removes
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { outdated } from "../src/builder/cleanBuilder.js";
import { getFiles } from "../src/builder/zipBuilder.js";
import contentFileBuilder from "../src/builder/content-file-builder.js";

describe("store package", () => {
    let dir;
    beforeEach(() => {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), "sba-build-"));
        fs.mkdirSync(path.join(dir, "assets"));
        ["icon16.png", "icon128.png", "notes.txt"].forEach((f) => fs.writeFileSync(path.join(dir, "assets", f), ""));
    });
    afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

    it("contains the minified and the unminified script, the release notes of this version and the icons", async () => {
        const files = await getFiles({ buildPath: dir, version: "6.2.0", name: "spelling-bee-assistant" });
        expect(files).toEqual(expect.arrayContaining([
            "spelling-bee-assistant.js",
            "spelling-bee-assistant.min.js",
            "release-notes.6.2.0.md",
            "manifest.json",
            "content.js",
            "assets/icon16.png",
            "assets/icon128.png",
        ]));
        expect(files).not.toContain("assets/notes.txt");
    });
});

describe("clean step", () => {
    const files = [
        "build-6.1.0.zip", "build-6.2.0.zip", "release-notes.6.1.0.md", "release-notes.6.2.0.md",
        "manifest.json", "readme.md", "LICENSE.md", "spelling-bee-assistant.js", "assets",
    ];

    it("removes zips and release notes of other versions only", () => {
        expect(outdated(files, "6.2.0")).toEqual(["build-6.1.0.zip", "release-notes.6.1.0.md"]);
    });

    it("leaves everything alone when there is nothing old", () => {
        expect(outdated(["build-6.2.0.zip", "release-notes.6.2.0.md", "readme.md"], "6.2.0")).toEqual([]);
    });
});

describe("content script", () => {
    const build = () => {
        let source = "";
        contentFileBuilder({ name: "spelling-bee-assistant" }, "spelling-bee-assistant.js").generateBundle.call({
            emitFile: (file) => (source = file.source),
        });
        return source;
    };

    afterEach(() => {
        document.body.classList.remove("display-settings-enabled");
        document.getElementById("spelling-bee-assistant")?.remove();
        delete window.chrome;
    });

    it("unlocks the page's own dark mode, then adds the assistant once", () => {
        window.chrome = { runtime: { getURL: (file) => file } };
        new Function(build())();
        new Function(build())();
        expect(document.body.classList.contains("display-settings-enabled")).toBe(true);
        expect(document.querySelectorAll("#spelling-bee-assistant")).toHaveLength(1);
    });
});
