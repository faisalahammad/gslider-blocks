# GSlider Blocks - Project Architecture & AI Agent Guide

Welcome to **GSlider Blocks**, an advanced WordPress Gutenberg Carousel and Slider Block plugin built with modern React (Gutenberg Block Editor) and PHP (PSR-4 Singleton architecture).

This document outlines the core architecture, conventions, and links to specialized skills for AI agents and developers working on this codebase.

---

## 🏗️ Architecture Overview

```
gslider-blocks/
├── gslider-blocks.php         # Main plugin bootstrap file (constants, singleton init)
├── composer.json              # PSR-4 Autoloading configuration (`GSlider\` -> `includes/`)
├── package.json               # Build scripts & npm dependencies (@wordpress/scripts)
├── webpack.config.js          # Custom webpack configuration with path aliases
├── webpack.config.admin.js    # Dedicated webpack build for admin styles
├── webpack.zip.js             # Production zip package generator
├── includes/                  # PHP Backend Services (PSR-4, Singleton Pattern)
│   ├── Plugin.php             # Core bootstrap on `plugins_loaded`
│   ├── Assets/                # Asset managers (FrontendAssets, AdminAssets)
│   ├── Blocks/                # Server renderers, one folder per dynamic block (PostCarousel, NewsTicker, ProductCarousel, Testimonial, BeforeAfter)
│   ├── Carousel/              # Shared PHP for every server-rendered slider (Swiper settings, wrapper, thumbnail strip, icon markup)
│   ├── Classes/               # Service classes (RegistrationBlocks, StyleGenerator, FontLoader, SupportSVG, RegistrationPatterns)
│   ├── Query/                 # Post and product query builders
│   ├── RestApi/               # Headless REST API services & compiled attribute defaults
│   ├── Traits/                # Reusable traits (SingletonTrait)
│   └── Utils/                 # Utility services (Helper, CssSanitizer, legacy tracking cleanup)
├── src/                       # Gutenberg React Frontend Source
│   ├── blocks/                # Block modules (base, flexi-content, image-slider, logo-carousel, testimonial, post-carousel, news-ticker, product-carousel, before-after)
│   ├── carousel/              # Shared slider code (alias `@Carousel`): front-end runtime, inspector panels, attribute sets, style builders
│   ├── components/            # 23+ Reusable UI controls (Responsive controls, color, typography, etc.)
│   ├── constants/             # Global options, bounds, alignment definitions, font lists
│   ├── store/                 # Redux store for deviceType and editor state
│   └── utils/                 # Helpers (useBlockIdGenerator, getCustomCss, loadGoogleFont, etc.)
├── patterns/                  # Modular Gutenberg Block Pattern templates
├── packages/                  # Monorepo packages
│   ├── mcp-server/            # Local Model Context Protocol stdio server for AI tools & template resources
│   └── zenlightbox/           # ZenLightbox, the lightbox library (TypeScript, own lock file, build, tests and workflow)
├── admin/                     # Admin SCSS stylesheets
├── assets/                    # Compiled assets, vector SVGs, vendor libraries (Swiper, fsLightbox), and two generated files: `js/zenlightbox.min.js` and `css/zenlightbox.min.css`
├── build/                     # Compiled Gutenberg blocks output directory
├── tests/                     # Zero-dependency PHP CLI test harness (PHP 7.4-8.5 matrix) and browser tests (`e2e/`)
├── types/                     # Types for the imports of `src/components/`, written outside that folder
└── scripts/                   # Developer automation and build codegen utilities, with the sync of the two ZenLightbox files
```

---

## 🧭 Core Specialized Skills

When developing or modifying code in this repository, reference the dedicated workspace skills located in `.agents/skills/`:

| Skill Name | Purpose & Scope |
| :--- | :--- |
| **[`gslider-contribution-workflow`](.agents/skills/gslider-contribution-workflow/SKILL.md)** | Standardized international open-source workflow: PR title & description standards, Conventional Commits, locked core components policy, Use of AI guidelines, good first issue discovery protocol, and maintainer review flow. |
| **[`gslider-block-development`](.agents/skills/gslider-block-development/SKILL.md)** | Step-by-step procedure for creating new blocks, modifying existing blocks, managing attributes, deprecations, and block lifecycle. |
| **[`gslider-style-engine`](.agents/skills/gslider-style-engine/SKILL.md)** | Dynamic CSS generation pipeline (`styling.js` -> `blockStyle` attribute -> `StyleGenerator.php`), responsive breakpoints (`Desktop`, `Tablet`, `Mobile`), unit parsing, and custom CSS. |
| **[`gslider-swiper-integration`](.agents/skills/gslider-swiper-integration/SKILL.md)** | Swiper.js integration in editor (`edit.js` lifecycle with cleanup) and frontend (`save.js` + `view.js`), handling transitions, pagination, navigation, and autoplay. |
| **[`gslider-ui-controls`](.agents/skills/gslider-ui-controls/SKILL.md)** | Guide to using the 23+ custom React UI controls in `src/components/` (Responsive range/typography/spacing, color pickers, icon picker, etc.). |
| **[`gslider-php-backend`](.agents/skills/gslider-php-backend/SKILL.md)** | Backend architecture, PSR-4 autoloading, WordPress hooks, Singleton pattern, security/sanitization, and dynamic block registration. |
| **[`gslider-qa-and-release`](.agents/skills/gslider-qa-and-release/SKILL.md)** | Quality Assurance, testing, linting, version synchronization, production builds, and distributable zip packaging. |
| **[`gslider-testing-standards`](.agents/skills/gslider-testing-standards/SKILL.md)** | Modern enterprise PHP testing standards, 1-to-1 class-to-test mapping (matching Google Site Kit, WooCommerce, and 10up), and test execution. |
| **[`gslider-block-audit`](.agents/skills/gslider-block-audit/SKILL.md)** | Visual and behavioural audit of a block, its presets or a new feature: read-only preview pages, measurements at three widths, the defect checklist, confirming findings before filing, and splitting an audit between agents. |

---

## ⚡ Development & Build Workflows

### Essential NPM Scripts
- `npm run start` : Watch mode for block development (`wp-scripts start`)
- `npm run build` : Production build of blocks (`wp-scripts build`)
- `npm run admin` : Watch mode for admin SCSS (`webpack --config webpack.config.admin.js --watch`)
- `npm run admin:build` : Production build of admin assets
- `npm run format` : Format code according to WordPress coding standards
- `npm run lint:js` : Lint JavaScript code
- `npm run lint:css` : Lint CSS/SCSS code
- `npm run typecheck` : Check the types of the `.ts` and `.tsx` files under `src/`
- `npm run zip` : Generate distributable plugin zip archive
- `npm run mcp:build` : Build local MCP TypeScript server and schemas
- `npm run mcp:test` : Run MCP schema drift test
- `npm run zenlightbox:build` : Build the ZenLightbox package into its own `dist/`
- `npm run zenlightbox:test` : Run the unit tests of the ZenLightbox package
- `npm run zenlightbox:sync` : Build the package and copy its two files to `assets/`
- `npm run test:e2e` : Use every slider in a real browser on a throwaway WordPress (see `tests/e2e/README.md`)
- `npm run check:minimum-wordpress` : After a build, check that the stated minimum WordPress version has every script the blocks need
- `npm run defaults:generate` : Regenerate REST PHP defaults from block schemas
- `npm run makepot` : Regenerate `languages/gslider-blocks.pot` (requires WP-CLI 2.5+)

---

## 📐 Golden Architectural Rules

1. **Strict Block Directory Structure**: Every block in `src/blocks/<slug>/` MUST contain:
   - `block.json`, `index.js`, `attributes.js`, `edit.js`, `save.js`, `styling.js`, `view.js`, `inspector.js`, `style.scss`, `editor.scss`, `deprecated.js`, `icon.js`.
   - Before/After, Image Slider, News Ticker, Post Carousel and Product Carousel are TypeScript: the files have the same names and end in `.ts`, or in `.tsx` when they hold JSX, and the types are in `types.ts`. Base, Flexi Content, Flexi Content Item, Logo Carousel and Testimonial are JavaScript.
   - Where a rule names a file of every block, such as `edit.js`, it means the TypeScript file too. The built files are always `index.js` and `view.js`.
2. **Standardized Attribute Schemas**: Every `attributes.js` file must strictly follow the existing blocks' attribute conventions:
   - **Spacing**: 8-key pattern (`<prefix>PaddingUnits`, `<prefix>PaddingDesktop`, `<prefix>PaddingDesktopCssStyle`, `<prefix>PaddingTablet`, `<prefix>PaddingTabletCssStyle`, `<prefix>PaddingMobile`, `<prefix>PaddingMobileCssStyle`, `<prefix>PaddingLink`).
   - **Typography**: 13-key pattern (`<prefix>FontFamily`, `<prefix>FontSize`, `<prefix>FontSizeUnits`, `<prefix>FontWeight`, `<prefix>FontStyle`, `<prefix>TextTransform`, `<prefix>TextDecoration`, `<prefix>LineHeight`, `<prefix>LineHeightUnits`, `<prefix>LetterSpacing`, `<prefix>LetterSpacingUnits`, `<prefix>WordSpacing`, `<prefix>WordSpacingUnits`).
   - **Colors**: `<prefix>ColorSwitcher`, `<prefix>Color`, `<prefix>ColorHover`.
   - **Mandatory Defaults**: `blockId`, `deviceType`, `blockStyle`, `globalID`, `globalClass`, `globalCustomCSS`, `zIndex`.
3. **Dynamic CSS Generation**: Never write hardcoded inline CSS in `save.js`. Dynamic styles MUST be generated via `styling.js`, saved into the `blockStyle` attribute, and rendered via `StyleGenerator.php`.
4. **Unique Block ID**: Always call `useBlockIdGenerator` in `edit.js` to ensure unique scoping (`gslider-xxxxxxxx`) for styling and Swiper instances.
5. **Responsive-First Architecture**: All visual and layout attributes must support responsive objects: `{ Desktop: value, Tablet: value, Mobile: value }`.
6. **No Direct DOM Mutations Outside Swiper**: Let React manage the editor DOM; Swiper is initialized using container refs in `useEffect` and cleaned up with `swiper.destroy(true, true)` on changes.
7. **WordPress Security Standards**: In PHP, always sanitize inputs (`sanitize_text_field`, `sanitize_key`), escape outputs (`esc_html__`, `esc_attr__`, `esc_url`), verify nonces, and use `WP_Filesystem` for disk operations.
8. **Protected Component Directory & Strict Design System**:
   - `src/components/` is strictly locked: **NO ONE EXCEPT `@noruzzamans` IS ALLOWED TO EDIT OR ADD FILES TO `src/components/`**. Any external PR or AI modifying `src/components/` will be rejected to protect 2,000+ live sites.
   - Blocks MUST exclusively use the 23 approved `@Components/*` controls. Raw `@wordpress/components` input controls are forbidden.
   - Nobody edits these files by hand:
     - A vendored file in `assets/` is replaced only by a new upstream release. The plugin's own rules go into its own files (`tests/phpunit/Assets/FrontendAssetsTest.php` checks this for Swiper's stylesheet). `assets/js/fslightbox.min.js` is a vendored file that stays until #1627.
     - `assets/js/zenlightbox.min.js` and `assets/css/zenlightbox.min.css` are written only by `npm run zenlightbox:sync`. CI fails when they differ from a fresh build.
9. **Codebase-First & Surgical Diffs**:
   - Always inspect existing traits, interfaces, and classes before making changes to prevent duplicating patterns already provided (e.g. `SingletonTrait`).
   - PR diffs must remain atomic and surgical: change only the exact lines requested by the issue with zero unprompted methods or speculative boilerplate.
10. **Admin Dashboard Centralized Design Tokens**:
    - Never hardcode font families or color palette directly in admin dashboard SCSS.
    - All dashboard design tokens MUST be imported from `admin/scss/dashboard/_variables.scss` (`@use 'variables' as *;`) keeping each module (`block-controls` and `dashboard`) clean and self-contained with its own scoped variables.
11. **Directory Architecture & Subsystem Conventions**:
    - `patterns/`: Houses curated, lightweight Gutenberg Block Pattern templates (`patterns/*.php`).
      - **Lifecycle Rule**: Bundled starter patterns register unconditionally on the WordPress `init` hook across all contexts (Admin, REST, Frontend/FSE).
      - **Plugin Dependency Rule**: A pattern for another plugin's data (such as the WooCommerce Product Carousel pattern) declares `Requires Plugins: woocommerce` in its header; `RegistrationPatterns` registers it only while that plugin runs. Unknown plugin names never register.
      - **Remote Library Rule**: The future remote pattern library (500+ patterns) must NEVER download, fetch, or register on `init`. Remote patterns must be fetched on-demand strictly via REST API requests and cached with transients.
      - **Localization Rule**: All bundled pattern metadata must have an explicit entry in `RegistrationPatterns::get_pattern_translations()` with literal strings for `title`, `description`, and `keywords` for `make-pot` compatibility.
      - **Asset Rule**: Bundled patterns must never hotlink external third-party images (GDPR compliance); use local, lightweight vector SVGs in `assets/images/patterns/`.
      - **Escaping Rule**: Use `esc_url_raw()` inside Gutenberg block delimiter JSON comments (`<!-- wp:... -->`) and `esc_url()` inside HTML tag attributes (`<img src="...">`).
    - `packages/mcp-server/`: Local Model Context Protocol (MCP) server for AI tool introspection.
      - Communicates over local `stdio` (zero cloud cost).
      - Exposes tools (`gslider_ping`, `gslider_list_blocks`, `gslider_get_block_schema`) and template resources (`gslider://templates/*`).
      - Compiled output in `packages/mcp-server/dist/` is intentionally tracked in git for zero-build external AI execution, without its type declarations and source maps.
      - Always run `npm test` inside `packages/mcp-server` to verify zero schema drift when updating block attributes.
    - `packages/zenlightbox/`: ZenLightbox, the lightbox library in TypeScript. It must be able to move to its own repository with no code change.
      - It is self-contained TypeScript: it imports nothing from `src/`, `includes/`, `@wordpress/*`, a plugin alias or Swiper, reads no path outside its folder, has no runtime dependency and names no block. No attribute name of old content is passed into it.
      - Plugin source never imports it, and has no webpack alias or `jsconfig.json` path for it.
      - The lightbox is changed only in `packages/zenlightbox/src/`. Read `CONTRIBUTING.md` of the package first, with `DESIGN.md` beside it. You must be able to make the statement in its section "Independence" for your own contribution: no code, text, icon or style from any other lightbox.
      - It has its own lock file and its own workflow (`.github/workflows/zenlightbox.yml`). Install it with `npm --prefix packages/zenlightbox ci`, and run each check as `npm --prefix packages/zenlightbox run <name>`: `typecheck`, `lint`, `test`, `build`, `check:build`, `size`, `test:browser`.
      - `dist/` is not tracked, unlike `packages/mcp-server/dist/`.
      - Its unit tests are `tests/unit/*.spec.ts`, which the root `npm run test:js` does not collect. For the same reason no file of the package is named `test.*` or `*.test.*`, and no folder `test` or `__tests__`.
      - When the build output changes, the same pull request commits the two copies in `assets/` (`npm run zenlightbox:sync`). They are the only files outside the package it may change that a WordPress page loads.
    - `includes/RestApi/`: Decoupled Headless REST API serialization layer.
      - `BlocksController.php`: Registers `/wp-json/gslider/v1/blocks/<id>` and exposes the `gslider_blocks` field on core post/page endpoints.
      - `BlockParser.php`: Normalizes stored Gutenberg block attributes against defaults so decoupled frontend consumers receive complete Swiper configurations.
      - `includes/RestApi/defaults/`: Generated PHP defaults compiled from block schemas via `npm run defaults:generate`.
    - `tests/`: Zero-dependency PHP CLI test harness.
      - Fast standalone unit tests executable via `for f in tests/*.php; do php "$f"; done`.
      - Tested on GitHub Actions across a PHP 7.4 through 8.5 matrix on every PR.
    - `tests/e2e/`: Browser tests of every slider and of the block editor, run on each PR that can affect a slider. A new block or slider mode gets a page there.
    - `scripts/`: Internal developer automation utilities.
      - `scripts/generate-block-defaults.js`: Reads block schemas and compiles PHP attribute defaults for headless REST parsing.
      - `scripts/check-minimum-wordpress.js`: Fails when the stated minimum WordPress version lacks a script the built files need. Runs in CI after the build.
      - `scripts/sync-zenlightbox.mjs`: Copies the two built files of `packages/zenlightbox/` to `assets/`. With `--check` it writes nothing and fails when they differ.
      - `scripts/audit/`: Block audit tooling. `preview.js` builds read-only preview pages of a dynamic block from a source tree; `browser/audit.js` measures a page in the browser. See the `gslider-block-audit` skill.
    - `types/components/`: The types of `src/components/`, which TypeScript code reads instead of that folder's JavaScript.
      - One `.d.ts` file per import path: `@Components/color-control` is typed by `types/components/color-control/index.d.ts`.
      - Write the file when the first `.ts` or `.tsx` file imports the component, from what the component does with each prop. Nothing checks it against the component: change both together.
12. **Branch Preservation Rule (Zero Branch Deletion)**:
    - Feature, bugfix, and chore branches MUST NEVER be deleted after PR merge (neither locally nor remotely).
    - NEVER run `git branch -d`, `git branch -D`, `git push origin --delete`, or use `--delete-branch` flags in `gh pr merge`.
    - All merged branches must be permanently preserved to maintain historical integrity and traceability.
13. **Block Independence & Shared Slider Code**:
    - A block never uses another block's files: no import from `src/blocks/<other>/` in JS or SCSS, and no `GSlider\Blocks\<Other>\` class in PHP. Changing one block must not be able to break another.
    - Code that a second block needs moves to a shared folder instead of being copied or imported across blocks: slider code to `src/carousel/` (JS, SCSS) and `includes/Carousel/` (PHP), query code to `includes/Query/` and `src/utils/`.
    - Shared code never uses a block's files and never names a block. What differs per block (a wrapper class, a selector, a layout mode) is passed in as an argument or a prop.
    - Every block's inspector uses the controls in `src/components/` directly, one control per setting with its attribute names written out, as the older blocks do. There are no wrapper controls that take an attribute prefix, and no builder functions that make attribute definitions from a prefix: every attribute is written out in the block's attribute files. `src/components/` uses neither blocks nor `src/carousel/`.
    - `src/carousel/` and `includes/Carousel/` are used by several blocks at once: a change there must show that every block using the code still gives the same markup and `blockStyle`.
    - In the scripts that open ZenLightbox, `src/carousel/lightbox.ts` is the only file that names the lightbox attributes old content saved. A block passes selectors and functions to `bindSliderLightbox()`; `GSlider\Carousel\LightboxLabels::attach()` takes the wrapper class as an argument.
    - A block never reads `window.ZenLightbox` (`getLightboxLibrary()` does that), never writes `data-fslightbox` in new markup and never saves translated text in post content. No lightbox handle is added to a `block.json`.
    - While the lightbox is open, the slider behind it stands still, its autoplay waits and its videos are paused. The steps are in the skill `gslider-swiper-integration`.
    - `src/test/codeBoundaries.js` checks these rules on every PR. Its `KNOWN_DEBT` list names the places that still break them; entries are only ever removed. It also checks that `packages/zenlightbox/` and the plugin source stay apart.
