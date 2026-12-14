# searchlights.js demo

A [live demo](https://bnjmnrsh-projs.github.io/searchlights/) of [searchlights.js](https://github.com/bnjmnrsh/searchlights), a vanilla JavaScript plugin that turns your pointer into an array of searchlights.

Adjust the searchlights with the controls, then copy the code for either way of setting them up: a JavaScript object, or `<canvas>` elements with `data` attributes.

The plugin's code, documentation and issues are in the [main repository](https://github.com/bnjmnrsh/searchlights).

## Running it locally

There is nothing to build. Open `index.html` in a browser.

## Updating the plugin

`js/searchlights.min.js` is a copy of the plugin, built from commit [`43d6ec0`](https://github.com/bnjmnrsh/searchlights/commit/43d6ec037d69a1d92a699a1bf3c28ec31d1fbd75). To update it, run `npm ci && npm run build` in the main repository, then copy `dist/searchlights.min.js` and `dist/searchlights.min.js.map` into `js/`.

## Credits

- Text from _Twenty Thousand Leagues Under the Seas_ by Jules Verne
- [Photo](https://images.unsplash.com/photo-1541028114007-e33143a0a955) from [Unsplash](https://unsplash.com/license)
- [Fraunces](https://github.com/undercasetype/Fraunces) typeface, under the [SIL Open Font License](assets/OFL-Fraunces.txt)
- [Instrument Sans](https://github.com/Instrument/instrument-sans) typeface, under the [SIL Open Font License](assets/OFL-Instrument-Sans.txt)
