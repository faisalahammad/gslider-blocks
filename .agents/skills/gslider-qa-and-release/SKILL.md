---
name: gslider-qa-and-release
description: >-
  Use this skill when preparing a plugin release, updating versions, running linters and formatters,
  building production bundles, creating distribution zip packages, or testing WordPress.org compliance.
---

# GSlider QA, Build & Release Skill

This skill documents the complete Quality Assurance (QA), testing, code formatting, version synchronization, and release packaging workflow for **GSlider Blocks**.

---

## 📋 Release Preparation Checklist

Before releasing a new version or packaging the plugin zip, execute the following steps in order:

```mermaid
graph TD
    A[Code Formatting & Linting] --> B[Version Synchronization]
    B --> C[Update readme.txt Changelog]
    C --> D[Compile Production Assets]
    D --> E[Generate Distributable ZIP]
    E --> F[Verification & Testing]
```

---

## 1. Code Formatting & Linting

Run the WordPress coding standard tools before committing:

```bash
# Format JS and SCSS/CSS according to WordPress standards
npm run format

# Run ESLint for JavaScript files
npm run lint:js

# Run Stylelint for SCSS/CSS files
npm run lint:css
```

---

## 2. Version Synchronization Matrix

When releasing a new version (e.g., `1.1.9`), the version string MUST be updated in all of the following locations:

| File | Target Line / Constant |
| :--- | :--- |
| **`gslider-blocks.php`** | Plugin Header: `Version: 1.1.9`<br>Constant: `define( 'GSLIDER_VERSION', '1.1.9' );` |
| **`package.json`** | `"version": "1.1.9"` |
| **`readme.txt`** | Header: `Stable tag: 1.1.9`<br>Changelog section: `== Changelog ==` |
| **`README.md`** | Version badge: `Version-1.1.9-orange.svg` |
| **`src/blocks/*/block.json`** | `"version": "1.1.9"` in each block's metadata |

### 📝 `readme.txt` Changelog & Props Protocol

When documenting changes under `== Changelog ==`:
- **Clean Lines:** Keep each feature, performance improvement, and bugfix on a clean, standalone line without inline props clutter.
- **Dedicated Props Entry:** Place a consolidated `* Props:` line at the bottom of the version section honoring all contributors and support forum reporters.
- **Attribution Priority:** Check for the contributor's **WordPress.org profile username** first (`profiles.wordpress.org/<username>`); if unavailable, fall back to their canonical **GitHub username** (`github.com/<username>`).

---

## 3. Production Asset Compilation

Compile both Gutenberg block bundles and admin stylesheets in production mode:

```bash
# Compile Gutenberg blocks production bundle
npm run build:production

# Compile admin SCSS production bundle
npm run admin:build
```

---

## 3a. Generated Files, Translations and Combined Checks

Three sets of files are generated from block source and are tracked in git. After a change to block attributes, presets or `styling.js`, regenerate them **in this order** and commit the result:

```bash
npm run mcp:build          # packages/mcp-server/dist and src/core/schemas
npm run defaults:generate  # includes/RestApi/defaults (reads the schemas above)
npm run mcp:test           # fails on any drift between source and schemas
composer test              # includes "defaults match the MCP schema"
```

`defaults:generate` reads the schemas `mcp:build` writes. Run before it, it compiles the old schemas and the PHP test fails.

When a user-facing string is added or changed, regenerate the template:

```bash
npm run makepot
```

Before merging several open pull requests, merge all of their branches on a detached copy of `main` and run every check there (`npm run lint:js`, `npm run lint:css`, `npm run build`, the four commands above). Branches that pass alone can still conflict in generated files or in one import line; resolve that on the branch that merges last, by rebasing it once the others are in.

Visual changes are verified with the [`gslider-block-audit`](../gslider-block-audit/SKILL.md) skill before they are merged.

---

## 4. Distributable ZIP Generation

Generate the clean distributable zip file using the custom archiver script:

```bash
npm run zip
```
- This script uses `webpack.zip.js` to create `gslider-blocks.zip` in the root directory.
- It automatically excludes `node_modules`, `.git`, `.agents`, `src`, `admin/scss`, and dev config files.

---

## 5. WordPress.org Compliance Verification

Verify that all changes meet WordPress.org repository standards:
- [x] All user-facing strings use `__( '...', 'gslider-blocks' )` or `esc_html__( '...', 'gslider-blocks' )`.
- [x] All PHP superglobals (`$_POST`, `$_GET`, `$_REQUEST`) are unslashed and sanitized (`sanitize_text_field`, `sanitize_key`, `absint`).
- [x] Output values in PHP are escaped (`esc_html`, `esc_attr`, `esc_url`).
- [x] Nonce verification is present on all AJAX and REST endpoints.
- [x] Dynamic styles use `StyleGenerator.php` with `WP_Filesystem`.
- [x] No jQuery dependency; frontend relies strictly on vanilla JavaScript and Swiper bundle.
