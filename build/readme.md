# Spelling Bee Assistant

Spelling Bee Assistant is an add-on for Spelling Bee, the New York Times’ popular word puzzle.

## What does the extension do?
Visit the [project's homepage](https://spelling-bee-assistant.app/) for a full feature list.

## Build the extension

```
// Clone the repository
git clone draber/draber.github.io

// install node modules
npm i

// compile the extension
npm run build
```

`npm run build` is the build for a release: it needs the release notes of the current version in `build/`, removes the zips and release notes of older versions and creates two IIFE bundles, an uncompressed and a compressed version of the same code base, plus the store package `build/build-<version>.zip`. The extension loads the compressed version; the uncompressed one is part of the package for anyone who wants to read the code.

For a test build use `npm run dev` (uncompressed only, no zip) or `npm run watch` (the same, rebuilt on every change).

## Source code
The source code of this extension is available on [GitHub](https://github.com/draber/draber.github.io). 

- [Source code](https://github.com/draber/draber.github.io/tree/main/src)
- [License](https://github.com/draber/draber.github.io/blob/main/LICENSE.md)
