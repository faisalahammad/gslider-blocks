# Review checklist

For a pull request that adds or changes a feature. Copy the three lists into it. Tick a line when you have seen its proof, and write "does not apply" where the feature has nothing of the kind.

The rules and their reasons are in [DESIGN.md](../DESIGN.md#rules). This page adds none. "Unit" is `tests/unit/`, "browser" is `tests/browser/`. A named file has to cover the new feature: that it passes is not enough.

## Safety

- [ ] **Text** reaches the page only through `setText()` or `setAttr()`. An element is used only when code of the page handed it over. Proof: `npm run lint`, and a unit test that gives markup as text.
- [ ] **Addresses** come only from `safeUrl()`, `safeSrcset()` or `setUrl()`. Proof: read each place that sets one; `url.spec.ts` (unit).
- [ ] **A new option** is in the option table with its type, and a number with its range. Proof: `modules-index.spec.ts` and `random.spec.ts` (unit), which list every option.
- [ ] **Content stays data:** nothing from an item or an attribute becomes a selector, a class, an `id` or the name of a property. Proof: read each place that uses content; `items.spec.ts` and `bind.spec.ts` (unit).
- [ ] **No request, cookie or stored value of its own.** Proof: `npm run lint`, `npm run check:build`, and a state of the feature in `helpers/walk.ts`, which `privacy.spec.ts` (browser) walks through.
- [ ] **No style from script,** except custom properties. Proof: the same state in `csp.spec.ts` (browser). The lint does not see a write to a single property such as `color`: search the change for `.style`.
- [ ] **Nothing is left after close:** listeners end with the signal of the open or through `on()`, and timers and observers are released. Proof: `watchLeaks()` in the unit spec of the feature.
- [ ] **Limits:** texts, lists and numbers have a cap, and zero, negative and non-finite numbers do no harm. Proof: a unit test with such values.

## Accessibility

- [ ] **Each control** is a `<button type="button">` with a name from `labels`. Proof: `accessibility.spec.ts` (browser).
- [ ] **Each control** is at least 44 by 44 CSS pixels and shows its focus. Proof: `layout.spec.ts` for the size, `accessibility.spec.ts` for the focus, and `THEMES` in `dialog.spec.ts` for the size on a page with styles of its own (browser).
- [ ] **Any other stop for Tab,** such as a text that scrolls, has a role and a name. Proof: `accessibility.spec.ts` (browser).
- [ ] **Each gesture** has a key or a button (WCAG 2.5.1), and each drag a way with single presses (WCAG 2.5.7). Proof: a browser test that does the same without the gesture.
- [ ] **A key that is a single character** does nothing when `shortcuts` is false (WCAG 2.1.4). Proof: a unit test with that option.
- [ ] **One change, one announcement,** through the one live region. Proof: `announce.spec.ts` (browser).
- [ ] **Less motion and forced colours.** Proof: `reduced-motion.spec.ts` and `forced-colors.spec.ts` (browser).
- [ ] **Right to left.** Proof: `rtl.spec.ts` (browser).
- [ ] **320 pixels wide, and text at 200 %.** Proof: `layout.spec.ts` (browser).
- [ ] **The new state is scanned.** Proof: an entry in `helpers/states.ts`, which `accessibility.spec.ts` (browser) goes through.
- [ ] **A phone or a screen reader** is needed for a part of it: that part is a step in [manual-checks.md](manual-checks.md).

## Records

- [ ] **Readme:** a row for each new option, label, event, method and custom property. Proof: `readme.spec.ts` (unit).
- [ ] **Changelog:** a line under the version that is not published yet. Proof: read [CHANGELOG.md](../CHANGELOG.md).
- [ ] **Size:** the built files are within their limits. When a limit was raised, the pull request has the heading "Size limit" with both values, the measured size and the reason. Proof: `npm run size`.
