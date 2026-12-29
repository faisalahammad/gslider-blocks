# Browser tests

These tests open every slider in a real browser and use it as a visitor does: arrows, pagination dots, swipes, a phone screen, a resize. They also add every block in the editor and check that saved sliders and the bundled patterns are still valid.

## Run them

```bash
npm ci
npm --prefix packages/mcp-server ci --ignore-scripts
npm run build
npm run mcp:build
npx playwright install chromium
npm run test:e2e
```

The tests start their own WordPress with [WordPress Playground](https://wordpress.github.io/wordpress-playground/). It runs in memory, needs no Docker and no database, and is gone afterwards. Your own site is not touched.

One slider only:

```bash
npm run test:e2e -- -g news-ticker
```

| Variable | Meaning | Default |
| :--- | :--- | :--- |
| `E2E_BROWSERS` | `chromium`, `firefox`, `webkit`, separated by commas | `chromium` |
| `E2E_CHANNEL` | `chrome` uses the Chrome of your computer instead of a download | |
| `E2E_WP` | WordPress version | the one in `.wp-env.json` |
| `E2E_PHP` | PHP version | `8.3` |
| `E2E_SITE` | `full`, or `minimal`: without WooCommerce, which does not run on an old WordPress | `full` |
| `E2E_PORT` | Port of the test site | `9400` |

To keep the site running between runs, start it in another terminal with `node tests/e2e/site/server.mjs`. Changes in `build/`, `includes/` and `patterns/` show at once. Changes in `site/` need a restart.

## On GitHub

`.github/workflows/browser-tests.yml` runs them in Chrome on each pull request that changes a file a slider depends on. Eight machines share the work, a ninth runs the tests of filtered content on WordPress 6.6. They use the Chrome that GitHub installs, so there is nothing to download. A failed run keeps screenshots and traces for five days under "Artifacts". Before a release, start the workflow by hand from the Actions tab, once for each browser. WebKit runs on macOS, because the one for Linux plays no video files.

## Files

- `site/pages.mjs`: the pages, one per slider. The markup comes from the block generator in `packages/mcp-server`.
- `site/content/`: saved post content, one file per page, for what the block generator cannot write. Each file was saved in the editor, never written by hand. `clip.webm` is a drawn colour change of five seconds, for the page of a video file.
- `site/seed.php`: posts, products, the page of each bundled pattern and the pages an Author stored.
- `site/server.mjs`, `site/blueprint.json`, `site/blueprint-minimal.json`, `site/wait.js`: the test site.
- `known-filtered-failures.json`: saved blocks that are not valid after WordPress filtered them.
- `slider.js`: what a visitor can do with a slider and what they see.
- `comparison.js`: the same for the Before/After block.
- `specs/`: the tests.

## Adding saved markup

WordPress filters what a user without the `unfiltered_html` capability saves, an Author for example. What it takes out differs between versions. Add a case for new markup to the frozen files of the block (`src/blocks/image-slider/test/fixtures/save/`), and the files of another block to `FILTERED_FIXTURES` in `site/server.mjs`. The test site then stores it as an Author, and it has to be valid in the editor on the default version and on 6.6, the oldest one whose editor loads the blocks, without a new entry in `known-filtered-failures.json`:

```bash
npm run test:e2e -- -g "without unfiltered_html|an Author saves"
E2E_WP=6.6 E2E_SITE=minimal npm run test:e2e -- -g "without unfiltered_html|an Author saves"
```

An entry of that list has the case, the WordPress versions it fails on, what the filter took out, and the issue that repairs it. That issue takes the entry out. The test also fails when a listed case is valid, so the list only gets shorter.

## Add a slider

Add a page to `PAGES` in `site/pages.mjs` and a line to `SLIDERS` in `specs/sliders.spec.js`. The arrow, dot, swipe and phone tests then run for it. A new pattern in `patterns/` is tested without any change.

The Before/After block is not a slider; its pages are `before-after*`. Its tests are in `specs/before-after.spec.js`, and those of the comparison types other than Wipe in `specs/before-after-types.spec.js`. A new setting gets its own test there, and a page of its own when it needs one.

Check what can be seen, not what Swiper reports: a slider can be on the right slide by its own count and still show an empty slot.
