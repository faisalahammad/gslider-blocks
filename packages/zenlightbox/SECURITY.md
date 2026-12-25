# Security policy of ZenLightbox

## Supported versions

Before `1.0.0`, only the newest published `0.x` version gets fixes.

## What counts as a vulnerability

- Text from an attribute, a label or a field of an item is read as markup.
- An address with a protocol outside the allowed ones reaches an element.
- A video host gets a request before the visitor pressed play.
- A player frame has another origin than `https://www.youtube-nocookie.com` or `https://player.vimeo.com`.
- An object given as options, labels or an item changes a prototype.
- The library sets a cookie, writes to storage or sends a request of its own.
- The library breaks the strict content security policy of `demo/csp.html`.

## What does not

- What your own code builds and hands over: a caption element, an `element` item, `icons`, a function such as `onClick`.
- Addresses that are accepted because your code set `allowLocalSources`.
- What an image, a video or the page of a video host contains.
- The slide engine that you supply. Report a fault in it to its own project.

If you are not sure, report it.

## How to report

**Never in a public issue, discussion or pull request.** Write to [gsliderblocks@gmail.com](mailto:gsliderblocks@gmail.com) with the subject `[SECURITY] ZenLightbox Vulnerability Report`. Say which version and browser you used, what happens, and how to repeat it.

## What happens next

- Within **48 hours** you hear that the report has arrived.
- Within **5 business days** you hear whether it is confirmed, how serious it is, and when a fix is planned.
- The fix is a patch version with nothing else in it.
- You are named in the changelog, unless you do not want that.

A project that ships its own copy of the built files gets the fix through its own release. That holds for the GSlider Blocks plugin whenever a version of it contains such a copy.
