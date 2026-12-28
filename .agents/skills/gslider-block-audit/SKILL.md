---
name: gslider-block-audit
description: >-
  Use this skill when auditing how a GSlider block looks and behaves: reviewing an existing block or its presets
  for visual defects, checking a new block before its first release, or checking a block after a feature was added.
  Covers building read-only preview pages, measuring them at three widths, the defect checklist, confirming a
  finding before an issue is opened, and splitting an audit between parallel agents.
---

# GSlider Block Audit Skill

A block audit answers one question with evidence: **does this block look finished on a real page, at every width, with real content?** It produces measured findings, and each confirmed finding becomes one issue and one pull request (see [`gslider-contribution-workflow`](../gslider-contribution-workflow/SKILL.md)).

The method was first used on the eight Post Carousel presets. The scripts live in [`scripts/audit/`](../../../scripts/audit/).

---

## 1. When to Run an Audit

| Situation | Scope |
| :--- | :--- |
| Existing block, quality pass | Every preset (or, without presets, the default block plus its main layout options) |
| New block before its first release | Default insert, every preset, every layout mode |
| Feature added to a block | The feature on and off, combined with each layout it can meet |
| Bug report about appearance | The reported configuration, then its neighbours |

Always audit two placements: **wide alignment** and the **theme's content column** (about 645px in a block theme). A block is inserted into the content column by default, so that is what a new user sees first.

---

## 2. What the Audit Reads and What It Cannot See

A preview page combines four sources. Knowing which is which decides what a preview proves.

| Part of the preview | Comes from |
| :--- | :--- |
| Attribute defaults, preset values, generated block CSS | The source tree (`--source`, default: the checkout the script runs from) |
| Static stylesheet | That tree's `build/blocks/<block>/style-index.css` (run `npm run build` there first) |
| Markup | The block's PHP renderer **of the plugin installed on the site** |
| Frontend script (`view.js`) | The **installed** plugin's build |

So a preview built with `--source <worktree>` shows that worktree's CSS and preset values, but PHP and `view.js` changes are only visible once the installed plugin is on that branch and built.

The audit does not cover:

- **The editor.** Inserting a block, Undo, the device preview and the inspector need a manual pass (section 7).
- **Text over photos.** Contrast is computed only against a flat background. For text on an image or gradient the script reports `n/a`; judge it from a screenshot and the scrim values.
- **Other browsers, RTL, touch and screen readers.** Say so in the report instead of implying they were checked.
- **Static blocks as previews.** `preview.js` renders dynamic blocks only (today: Post Carousel and Product Carousel). For a static block, audit a real page that holds it (section 6).

---

## 3. Setup

Requirements: a local WordPress site with the plugin active, WP-CLI, and one **published page that holds one block of the type under audit** (the frame page: its theme chrome is reused, its block is replaced, and the block's stylesheet, linked or printed inline by WordPress, is swapped for the source tree's).

```bash
export GSLIDER_AUDIT_FRAME_URL='http://<site>/?page_id=<id>'   # required
export GSLIDER_AUDIT_WP_ROOT='/path/to/wordpress'               # optional: default is the nearest parent with wp-load.php
export GSLIDER_AUDIT_WP='wp'                                    # optional: the WP-CLI command
```

On a site whose database listens on a socket (Local, for example), put the PHP flags into the command:

```bash
export GSLIDER_AUDIT_WP='php -d mysqli.default_socket="/path/to/mysqld.sock" -d error_reporting=0 /usr/local/bin/wp'
```

Give the site realistic content before measuring. Useful test posts: a title with an apostrophe and an ampersand, one very long title, one post without a featured image, a hand-written excerpt and an automatic one, a second author with a long name.

**Hard limits on the site.** Previews are read-only: the renderer queries the database, and files are written only to `wp-content/uploads/gslider-audit/`. During an audit never save, publish or delete content, and never change settings. Editor checks create draft pages through autosave; move those to the trash when finished and say so.

---

## 4. Build Previews

```bash
npm run build
node scripts/audit/preview.js --block post-carousel --preset classic-card --name base-classic-card
```

This prints two URLs: `<name>.html` (wide alignment) and `<name>-narrow.html` (content column).

| Option | Use |
| :--- | :--- |
| `--preset <slug>` | A key of `presetStyles` in the block's `preset.ts` (`preset.js` in Testimonial). Leave out for the bare defaults. |
| `--overrides '<json>'` | Attribute values applied after the preset: a layout mode, a separator, a feature toggle, a per-device value. |
| `--source <dir>` | Read attributes, presets, generated CSS and the stylesheet from another tree, for example a worktree with a fix. |
| `--name <name>` | Output name. Use a prefix per state, for example `base-…` for `main` and `fix-…` for a branch. |

Build the baseline from `main` first and keep it. Every finding is later reported as a before and after pair.

Attributes the editor derives from others (synced `*CssStyle` strings, icon markup) are filled in by `preview.js`. A block that derives more has to add them to `DERIVED` in that script, otherwise the preview differs from a real page.

---

## 5. Measure

Open a preview page. `audit.js` is loaded in it and exposes `window.gsliderAudit`:

```js
// One page, full detail: sizes, overlaps, contrast, card styles.
gsliderAudit.measure( 'post-carousel' );

// Several pages at 1440, 820 and 390px, flags only.
await gsliderAudit.scan( { pages: [ 'base-classic-card', 'base-classic-card-narrow' ] } );
```

`scan()` loads each page in a hidden iframe at each width and returns the column count, the first card's width, and a list of flags: page overflow, overlaps, content outside its card, contrast below 4.5:1, separators left alone at a row edge. An empty list means the script found nothing, not that the page is right. Cards in slides turned in 3D (the side slides of coverflow, cube or flip) carry `turned: true`, and the overlap and outside-card flags skip them, because the boxes of a turned slide are its projection; check those slides by eye.

Rules for measuring:

1. **Three widths, always:** 1440, 820 and 390px, plus the content column page at 1440px.
2. **Look as well as measure.** Take a screenshot at each width. Spacing rhythm, a button that looks disabled, and text on a photo are judged by eye.
3. **Look past the first slides.** Advance the carousel (`document.querySelector( '<wrapper> .swiper' ).swiper.slideNext( 0 )`) to reach the long title and the post without an image.
4. **Report numbers from the output**, with the viewport, not impressions.
5. **Hidden tabs freeze transitions.** A page in a background tab never advances a CSS transition, and a computed style then returns the value the transition started from. `measure()` finishes running animations first; do the same in any ad hoc check, or the value read is one step behind.

---

## 6. Other Blocks

**A static block** (its markup is saved by the editor) cannot be rendered by `preview.js`. Audit a page that holds it:

1. Add a selector profile for the block to `profiles` in `scripts/audit/browser/audit.js` (wrapper, track, slide, card and the parts it has).
2. Open the page, load the script with `await import( '/wp-content/uploads/gslider-audit/audit.js' )` (run `preview.js` once for any block to copy it there), and call `measure()` or `scan()` with full page URLs.
3. To compare states, use one page per state, or switch the installed plugin's branch and rebuild.

**A new dynamic block** works with `preview.js` once it has `attributes`, `styling` (both `.ts` or `.js`), a `render` entry in `block.json`, and a wrapper class of the form `gslider-<block>-wrapper`. Presets need a `presetStyles` export in `preset.ts` or `preset.js`.

---

## 7. Editor Pass

The preview cannot show these. Check them by hand in the block editor, on a new page that is not saved:

- **Insert a new block** and look at it before touching any control. Do not verify a preset only by clicking it in the picker: a new block must already carry its preset's values.
- **Undo** after each kind of change: one press reverts one edit, and Undo on a new block removes it.
- **Canvas equals frontend:** same markup, same columns, same colours as the preview of the same configuration.
- **Switching controls that depend on each other** (layout mode and preset, carousel mode and columns) leaves no unreadable or broken state.

---

## 8. Defect Checklist

Judge the block as a designer would on a production site.

- Text overlapping text, badges, arrows or buttons; content leaving its card; clipped text that is not an intended line clamp.
- Contrast below WCAG AA: 4.5:1 for body text, 3:1 for large text (24px, or bold from 18.66px).
- A button that looks disabled (grey mid-tone fill), or whose radius does not relate to the card radius.
- Cards without separation where the layout needs it; less than 16px between neighbouring cards.
- Cards too narrow to read: under about 200px, or 380px where image and text sit side by side.
- A row that wraps badly: a separator alone at a line edge, items touching, one orphaned item.
- Navigation that overlaps the content, or stays visible where it is switched off.
- Horizontal page overflow at any width.
- A setting hidden for one device that leaves a trace (a separator, a gap, an empty box).
- The same information shown twice, or shown only to sighted users (`aria-hidden` on real content).
- A default that contradicts a preset: check the attribute default, the inspector fallback, the generated CSS fallback, the PHP fallback, the stylesheet fallback and every preset together.

---

## 9. Confirm Before Filing

A finding is a claim until it is reproduced. Before opening an issue:

1. Reproduce it on a preview built from current `main`, and record the measured values and the viewport.
2. Check that the measurement itself is right. Known false alarms: a slide outside the visible track reported as overlapping an arrow (the track's clipping, by `overflow` or an `inset()` clip-path, decides which slides are in view); a computed colour read during a frozen transition; an element that is covered geometrically but stacked on top (test with `document.elementsFromPoint`).
3. Reports from another agent or an earlier audit are leads, not findings. Re-measure them; some will already be fixed or were never real.
4. If it cannot be reproduced, do not open an issue. Say in the report what was checked.

Then fix it under the contribution workflow: one issue, one branch, one pull request per defect, with a before and after table of measured values per viewport and a plain list of what was not verified.

Before asking for a merge, merge every open branch of the audit together on a detached copy of `main` and run the full checks there (`npm run lint:js`, `npm run lint:css`, `npm run build`, `npm run mcp:build && npm run defaults:generate && npm run mcp:test`, `composer test`), then scan the previews built from that combined tree.

---

## 10. Splitting an Audit Between Agents

One agent per preset (or per layout mode) works well when each has a narrow, exclusive scope.

- **Own worktree**, branched from `origin/main`. The main checkout is not edited or switched.
- **Own files only:** the preset file and that layout's stylesheet. In a preset file change values only; all presets keep the same key set.
- **Shared files are off limits** (`edit.js`, `attributes/`, `styling/`, shared stylesheets, PHP, `src/components/`). A defect that can only be fixed there is reported, not fixed. The coordinator collects those reports, confirms each (section 9), and fixes them one at a time afterwards, because they touch the same files.
- **Own browser tab**, and previews under an own name prefix.
- **A fixed budget:** the most valuable defects, about six at most, and the preset's identity is kept.
- **A fixed report:** issue and pull request links, each fix with viewport and before and after values, shared-file findings, and what could not be verified.
