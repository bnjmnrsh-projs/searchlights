# searchlights.js demo

A [live demo](https://bnjmnrsh-projs.github.io/searchlights/) of [searchlights.js](https://github.com/bnjmnrsh/searchlights), a vanilla JavaScript plugin that turns your pointer into an array of searchlights.

Adjust the searchlights with the controls, then copy the code for either way of setting them up: a JavaScript object, or `<canvas>` elements with `data-sl-*` attributes.

The plugin's code, documentation and issues are in the [main repository](https://github.com/bnjmnrsh/searchlights).

## Running it locally

There is nothing to build. Open `index.html` in a browser.

## Updating the plugin

`js/searchlights.min.js` is a copy of the plugin, built from commit [`5f8e208`](https://github.com/bnjmnrsh/searchlights/commit/5f8e2087ad6986ffc289f21362fc83c478cdc1e9). To update it, run `npm ci && npm run build` in the main repository, then copy `dist/searchlights.min.js` and `dist/searchlights.min.js.map` into `js/`, and change the version number in the footer of `index.html`.

## Credits

- Text from [_Twenty Thousand Leagues under the Sea_](https://www.gutenberg.org/files/164/164-h/164-h.htm#chap06) by Jules Verne, from Project Gutenberg
- [Photo of the sea](https://unsplash.com/photos/a-wave-in-the-ocean-v7joSaO5R1I) by [Tobias Rademacher](https://unsplash.com/@tobbes_rd), under the [Unsplash License](https://unsplash.com/license)
- [Fraunces](https://github.com/undercasetype/Fraunces) typeface, under the [SIL Open Font License](assets/OFL-Fraunces.txt)
- [Instrument Sans](https://github.com/Instrument/instrument-sans) typeface, under the [SIL Open Font License](assets/OFL-Instrument-Sans.txt)
