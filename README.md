# searchlights.js demo

Live demos of [searchlights.js](https://github.com/bnjmnrsh/searchlights), a vanilla JavaScript plugin that turns your pointer into an array of searchlights:

- [using DOM `<canvas>` elements for configuration](https://bnjmnrsh-projs.github.io/searchlights/)
- [using a JavaScript object for configuration](https://bnjmnrsh-projs.github.io/searchlights/javascript.html)

The plugin's code, documentation and issues are in the [main repository](https://github.com/bnjmnrsh/searchlights).

## Running it locally

There is nothing to build. Open `index.html` in a browser.

## Updating the plugin

`js/searchlights.min.js` is a copy of the plugin, built from commit [`b78eb9f`](https://github.com/bnjmnrsh/searchlights/commit/b78eb9fbc1207d27aada797a1fd9e3d31cc30a28). To update it, run `npm ci && npm run build` in the main repository, then copy `dist/searchlights.min.js` and `dist/searchlights.min.js.map` into `js/`.

## Credits

- Text from _Twenty Thousand Leagues Under the Seas_ by Jules Verne
- [Photo](https://images.unsplash.com/photo-1541028114007-e33143a0a955) from [Unsplash](https://unsplash.com/license)
- [Fraunces](https://github.com/undercasetype/Fraunces) typeface, under the [SIL Open Font License](assets/OFL.txt)
