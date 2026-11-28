/**
 *  Spelling Bee Assistant is an add-on for Spelling Bee, the New York Times’ popular word puzzle
 *
 *  Copyright (C) 2020  Dieter Raber
 *  https://www.gnu.org/licenses/gpl-3.0.en.html
 */
import fs from "fs/promises";
import { existsSync } from "fs";
import { logger, getSetup } from "./bootstrap.js";

export const id = "Clean";

/**
 * Store packages and release notes in build/ that belong to another version
 * @param {String[]} files names in build/
 * @param {String} version the current version
 * @returns {String[]}
 */
export const outdated = (files, version) =>
    files.filter((file) => {
        const match = file.match(/^(?:build-(.+)\.zip|release-notes\.(.+)\.md)$/);
        return match !== null && (match[1] ?? match[2]) !== version;
    });

/**
 * First step of `npm run build`, a build for a release:
 * stops when the release notes of this version are missing, then removes what belongs to other versions.
 * Test builds are `npm run dev`.
 * @returns {Promise<void>} rejects when the release notes are missing
 */
export async function build() {
    const setup = getSetup();
    const notes = `${setup.buildPath}/release-notes.${setup.version}.md`;
    if (!existsSync(notes)) {
        throw new Error(
            `${notes} not found. npm run build is for a release of ${setup.version} and needs its release notes, use npm run dev for a test build`,
        );
    }
    for (const file of outdated(await fs.readdir(setup.buildPath), setup.version)) {
        await fs.rm(`${setup.buildPath}/${file}`);
        logger.success(`${id}: removed ${setup.buildPath}/${file}`);
    }
}
