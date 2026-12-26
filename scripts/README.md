# Scripts

## admin-use-map.json

Source-to-bundle map for the admin dashboard's translation JSON. WordPress
resolves script translations for a handle from the built file's path, so
`wp i18n make-json` needs this map to collect every string under `admin/src`
into the one JSON file core looks for (`assets/admin/js/dashboard.js`).

Generate the dashboard JSON with:

    wp i18n make-json languages/gslider-blocks-de_DE.po languages --use-map=scripts/admin-use-map.json --no-purge

`--no-purge` is required. By default, `make-json` purges every entry whose
references are all JavaScript files from the PO file once it has run. That
also covers block-editor entries this map does not map: they would be deleted
from the PO even though no JSON was generated for them.

## audit/

Tooling for a visual block audit. The method is described in
`.agents/skills/gslider-block-audit/SKILL.md`.

- `audit/preview.js` builds two standalone preview pages (wide alignment and
  content column) of a dynamic block: attribute defaults, preset values and
  generated CSS come from a source tree, the markup from the block's PHP
  renderer on a local site. It writes only to
  `wp-content/uploads/gslider-audit/` and saves nothing to the database.
- `audit/browser/audit.js` runs in the page and exposes `window.gsliderAudit`
  with `measure()`, `flags()` and `scan()`: sizes, overlaps, contrast ratios
  and row-edge separators at several widths.
- `audit/lib/` holds the WP-CLI render script and the `@wordpress/i18n`
  stand-in used when block modules are bundled for Node.

Build previews with:

    GSLIDER_AUDIT_FRAME_URL='http://<site>/?page_id=<id>' node scripts/audit/preview.js --block post-carousel --preset classic-card --name base-classic-card

`GSLIDER_AUDIT_FRAME_URL` is a published page that holds one block of that
type. `GSLIDER_AUDIT_WP_ROOT` and `GSLIDER_AUDIT_WP` override the WordPress
root and the WP-CLI command.

## check-minimum-wordpress.js

Fails when "Requires at least" in `gslider-blocks.php` or `readme.txt` is older
than the scripts in `build/` need. WordPress leaves a script out without a
message when a dependency is missing, and then no block is in the editor. CI
runs it after the build:

    npm run build
    npm run check:minimum-wordpress

## sync-zenlightbox.mjs

Copies the two built files of `packages/zenlightbox` that the plugin ships to
`assets/js/` and `assets/css/`. Never edit a copy by hand. To make both again:

    npm --prefix packages/zenlightbox ci
    npm run zenlightbox:sync

With `--check` the script writes nothing and exits 1 when a copy is not the
built file, or when `readme.txt` names another version of the library. CI does
that on every change of the package or of a copy.
