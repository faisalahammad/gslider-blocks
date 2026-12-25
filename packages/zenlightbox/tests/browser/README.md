# Browser tests

Every spec in this folder runs in Chromium, Firefox and WebKit, the engine of Safari.

```sh
npx playwright install chromium firefox webkit
npm run test:browser
npm run test:browser -- --project=webkit scroll
```

## When they run

| When | Chromium | Firefox and WebKit |
| :--- | :--- | :--- |
| Every pull request that changes the package, and every push to `main` | Every spec | `journey.spec.ts` |
| The workflow "ZenLightbox" started by hand | Every spec | Every spec |

Start it by hand on `main` before the first run of the [checks by hand](../../docs/manual-checks.md), before the built files are copied into the plugin, and before each release of the package:

```sh
gh workflow run zenlightbox.yml --ref main
```

The report with its screenshots stays at the run for five days.

## Checked in one engine only

One row for each call of `test.skip()` and `test.fixme()` in this folder. A skip is for something that the test tool cannot do, or that the browser does in the same way without the library. A fault of the library is never skipped: it is mended, or it gets an issue and `test.fixme()` with its number.

| Check | Spec | Runs in | Why not in the others | Issue |
| :--- | :--- | :--- | :--- | :--- |
| Nodes and listeners after 50 openings | `stress-large.spec.ts` | Chromium | The counters are read through a DevTools session, which the other two do not offer | |
| A finger scrolls a long caption, and the page stays | `caption.spec.ts` | Chromium | A finger that drags needs a DevTools session | |
| One finger does not scroll the page behind | `scroll.spec.ts` | Chromium | The same | |
| Two fingers do not zoom the page | `scroll.spec.ts` | Chromium | The same | |
| Nothing moves when the scrollbar of the page goes, with both values of `scrollLock` | `scroll.spec.ts` | Chromium | In a run without a window the scrollbars of the other two lie over the page and take no place, so there is nothing to make up for | |
| The page keeps its place when its body scrolls and has `content-visibility: auto` | `scroll.spec.ts` | Chromium, Firefox | WebKit does not scroll such a body at all, neither with the wheel nor from a script. A visitor cannot move that page, with or without the lightbox | |
| A video file waits for the visitor and shows its captions | `video.spec.ts` | Chromium, Firefox | A plain `<video>` shows no captions in the WebKit of the test tool | |
| A video file keeps its keys | `video.spec.ts` | Chromium, Firefox | A plain `<video>` does not play with the space bar there | |
| A video file with a poster is not asked for before it plays | `video.spec.ts` | Chromium, Firefox | A plain `<video preload="none">` asks for its file there | |
| Every control can be seen in forced colours | `forced-colors.spec.ts` | Chromium, Firefox | WebKit answers the media query and paints no forced colours: a plain button keeps its own | |
| The mark of a video on a small image in forced colours | `forced-colors.spec.ts` | Chromium, Firefox | The same | |

One check runs in no engine and has no test: that Escape leaves fullscreen and keeps the lightbox open. The browser itself takes that key, and one that the test tool sends does not get there. P-07 and K-09 of the [checks by hand](../../docs/manual-checks.md) cover it. Fullscreen by its button is tried in all three.

To compare the number of rows with the number of calls, in the folder of the package:

```sh
grep -rn "test\.\(skip\|fixme\)" tests/browser --include="*.ts" | wc -l
```

## What a green run does not mean

- **WebKit is not Safari.** The test tool has its own build of the engine, on GitHub for Linux. Layout and scripts come from the same engine as in Safari. How media is played, the gestures of the system and the address bar do not. No iPhone or iPad is in the run.
- **A phone here is a small window.** The touch screen of the test tool can tap and nothing else. A drag with a finger is tried in Chromium only.
- **A pinch, a pan and a double tap are events that the test sends.** They prove the arithmetic and that the parts are connected, not what the browser itself makes of two fingers.
- **WebKit runs with one pixel for each CSS pixel,** as the other two do, so that an image has the same room to zoom. An iPhone or a new Mac has two or three. The journey runs with two.
- **No screen reader is in the run.** The tests read names, roles and the live region.

A person has to try these: [Checks by hand](../../docs/manual-checks.md).
