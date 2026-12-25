# Contributing to ZenLightbox

Thank you for helping. Read [Independence](#independence) first: it decides whether you can contribute code.

## Independence

> ZenLightbox is an independent implementation. Its authors have had no access to the source code of any commercial lightbox product, and no code, text, artwork or styles were taken from any other lightbox.

**By opening a pull request you confirm that the same is true of your contribution.**

- Take nothing from another lightbox: no code, documentation text, icon, CSS, class name or other name.
- Icons are drawn for this project.
- If you cannot say this, please do not contribute code. A report of a bug is still welcome.

## Licence

Your contribution is under the MIT licence of [LICENSE](LICENSE). Write new code. Do not copy it from a file outside this folder, which may have another licence.

## Self-contained

- Nothing outside this folder is read or imported.
- There is no runtime dependency. A new development tool needs a reason in the pull request.

## Set up

You need Node 22, in version 22.22.2 or later. Run these in this folder:

| Command | What it does |
| :--- | :--- |
| `npm ci` | Installs the tools |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Finds [forbidden code](DESIGN.md#forbidden-code) in the source |
| `npm test` | Runs the unit tests |
| `npm run build` | Writes `dist/` |
| `npm run check:build` | Finds forbidden code in `dist/` |
| `npm run size` | Compares the built files with their size limits |
| `npm run test:browser` | Runs the browser tests on the built files |
| `npm run serve` | Shows the demo pages of the last build |

The browser tests need the browsers of Playwright. To use the Chrome you have, run `ZENLIGHTBOX_CHANNEL=chrome npm run test:browser -- --project=chromium`.

## Make a change

1. **One issue, one pull request.** For something new, open an issue first.
2. **Read the part of [DESIGN.md](DESIGN.md) that you change.** It holds the public interface, the [rules](DESIGN.md#rules) and the [names](DESIGN.md#naming). Every class and attribute starts with `zenlightbox`, and every custom property with `--zenlightbox-`. If the design changes, change the document in the same pull request.
3. **Write a test that fails without your change.**
   - In `tests/unit/*.spec.ts`, whatever needs no real browser.
   - In `tests/browser/*.spec.ts`, whatever does: the dialog, focus, layout, touch.
4. **Write down what a user can notice.** Add a line to [CHANGELOG.md](CHANGELOG.md), as its introduction says. A new option, label, event, method or custom property also needs its row in the tables of [README.md](README.md).
5. **Say what a person has to check.** A phone or a screen reader needs a step in [docs/manual-checks.md](docs/manual-checks.md). Its log has a date for each check. Never write that something works on a device you did not try.
6. **Go through [docs/review-checklist.md](docs/review-checklist.md)** when you add or change a feature. The reviewer uses the same list.

A security problem does not belong in an issue or a pull request. [SECURITY.md](SECURITY.md) says where to send it.
