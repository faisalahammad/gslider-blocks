# SVG Upload Security

GSlider Blocks lets users upload SVG files in the Media Library so they can be used in sliders and as custom icons. An SVG file is XML that a browser can run script from when the file is opened directly, so every upload is checked before it is saved. This guide explains what the check does, how to restrict who can upload SVG, and how to add a server header that stops script in SVG files even if one gets through.

---

## What is checked

GSlider Blocks allows SVG uploads in wp-admin (the Media Library and the media dialog), and every SVG uploaded or sideloaded there goes through `SupportSVG::validateSvgUpload()`. Outside wp-admin (the REST API, front-end forms) the plugin does not allow SVG, so an SVG uploaded there was allowed by another plugin or the theme and is left to it. A refused upload shows an error that starts with "GSlider Blocks:", so it is clear which plugin refused the file.

The check:

- The root element must be `svg`.
- Elements in the SVG namespace must be known SVG elements. `script`, `foreignObject`, `use`, `image`, `set` and `animate*` are rejected, as is any element in the XHTML namespace. Names are compared by local name, so a namespace prefix cannot hide an element.
- Event handler attributes (`on*`) and `javascript:`, `data:` and `vbscript:` values are rejected.
- SVG elements keep known SVG attributes and any `data-*` or `aria-*` attribute. Another attribute without a namespace is removed when the file is saved, for example the `t` and `p-id` attributes some icon sites add, or `ping` on a link. Attributes in a namespace of their own, such as the `inkscape:` and `sodipodi:` editor data, are left as they are.
- A DOCTYPE may only declare comments and plain-text entities (like the namespace entities older Adobe Illustrator exports use).
- The saved file is written from the parsed document: comments, processing instructions such as `xml-stylesheet`, `@import` rules in `<style>`, `xml:base` attributes, and `href` values on non-link elements that point outside the file are removed. Links on `<a>` and same-file references such as `href="#gradient"` are kept.

Flattened vector artwork from Illustrator, Inkscape, Figma, Sketch and icon sets passes this check and is saved without the items listed above. Not every export is flattened, though. A file is refused when it contains `<use>`, `<image>`, `<foreignObject>` or an animation element, and some export settings add them: Sketch reuses shapes with `<use>`, Figma embeds bitmap fills with `<image>`, and Illustrator's "Preserve Illustrator Editing Capabilities" option adds `<foreignObject>`. Export such artwork again as plain outlines, without embedded images or editing data.

`url(...)` values in CSS and in attributes such as `fill` are not changed, also when they point to another site: they cannot run script, and browsers do not load them when the SVG is shown with `<img>` or as a background. The header in [Add a Content Security Policy for SVG files](#add-a-content-security-policy-for-svg-files) stops them when a file is opened on its own.

---

## Restrict who can upload SVG

By default everyone who can upload media can upload SVG files. To allow only users who may post unfiltered HTML (Administrators, and Editors on a single site), add this to a site plugin or your theme's `functions.php`:

```php
add_filter( 'gslider_svg_upload_capability', function () {
    return 'unfiltered_html';
} );
```

Users without the capability no longer see `.svg` as an allowed type, and an SVG they try to upload is rejected.

---

## Leave SVG uploads to another plugin

If a dedicated SVG plugin (for example Safe SVG) handles SVG files on the site, both plugins check the same upload in wp-admin and the stricter one wins: a file the other plugin would clean and accept, such as an export that contains `<use>` or `<image>`, is refused by GSlider Blocks. To hand SVG over completely, turn the GSlider Blocks handling off:

```php
add_filter( 'gslider_svg_upload_enabled', '__return_false' );
```

GSlider Blocks then neither allows nor checks SVG uploads. Without another plugin that allows SVG, WordPress refuses SVG uploads again.

---

## Check SVG files uploaded before 1.2.3

The stricter check applies to new uploads. From 1.2.3, when the library has SVG files from before the update, administrators see a notice on **Media → Library** that offers to check them with the same rules. The notice can be dismissed. Files that would now be rejected are listed with a link to each one. Nothing is changed or deleted; open each file, check where it is used, and delete any you do not trust.

---

## Add a Content Security Policy for SVG files

Uploaded files are served by your web server, not by WordPress, so a header on the server is the strongest protection: browsers then refuse to run script from SVG files in the uploads folder, whatever the file contains. Add it if your host lets you change the server configuration.

### nginx

Inside the `server` block of the site:

```nginx
location ~* /wp-content/uploads/.*\.svg$ {
    add_header Content-Security-Policy "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

Three things to check on your server:

- **The path.** The pattern matches the default uploads folder, also when WordPress is installed in a subdirectory such as `/blog/wp-content/uploads/`. If the site uses another upload folder, change the path to match the URL of an uploaded file.
- **The order.** nginx uses the first regular-expression location that matches. Put this block before a general static-file block such as `location ~* \.(svg|png|jpg|css|js)$`, or it is never used.
- **Your other headers.** `add_header` inside a location replaces the headers set in the `server` block for these responses. Repeat the ones you rely on, for example `Strict-Transport-Security`, inside this location.

### Apache

In the `.htaccess` file of `wp-content/uploads` (requires `mod_headers`):

```apache
<IfModule mod_headers.c>
    <FilesMatch "\.svg$">
        Header set Content-Security-Policy "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"
        Header set X-Content-Type-Options "nosniff"
    </FilesMatch>
</IfModule>
```

The header only affects an SVG opened on its own (for example from a direct link or the lightbox link "open in new tab"). SVG images shown in pages with `<img>` or as CSS backgrounds are not affected and keep displaying normally.

To check it, open an uploaded `.svg` URL in the browser and look for the `Content-Security-Policy` response header in the developer tools.

---

## Why not an external sanitizer library?

`enshrined/svg-sanitize` (used by Safe SVG and WordPress VIP) was evaluated for 1.2.3. GSlider Blocks keeps its own check instead: it covers every bypass reported so far with tests that run on PHP 7.4 to 8.5, and it avoids shipping a second copy of a library that other plugins also bundle, which would need prefixing with Strauss or PHP-Scoper to prevent version conflicts. This can be revisited if the check needs to grow beyond its current rules.
