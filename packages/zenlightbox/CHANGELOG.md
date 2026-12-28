# Changelog

What a user of the package can notice. The layout is that of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the numbers follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html):

- A **patch** (0.1.0 to 0.1.1) mends something.
- A **minor** version (0.1.0 to 0.2.0) adds options or modules.
- A **major** version (1.0.0 to 2.0.0) changes behaviour, markup or class names. Before 1.0.0 a minor version may do that too, and says so here.

The first change after a published version raises `version` in `package.json` and opens a new entry marked `Unreleased`. The release puts the date in its place.

## [0.1.0] - Unreleased

The first version.

### Viewing

- Images fitted to the screen, video files, YouTube and Vimeo videos, and elements of the page in one gallery.
- Three ways to open it: from links in the page, from elements of your choice, and from a list in code.
- Moves with arrows, keys, swipe and mouse drag.
- Needs Swiper 14 or later. With an older one that the page already has, the counter, the caption and focus still follow the item shown.
- Only the item changes from one to the next: toolbar, arrows and stage keep their place, whatever the caption is.
- On a page that a visitor made larger with two fingers, everything stays on the part that is seen.
- A quiet look: an opaque dark ground, buttons without a face in one line with the close button, and a caption as wide as its text that fades out where more of it follows.
- A loading state, and an error state with a button to try again. A bad item keeps its place.

### Modules

- `counter`, `caption`, `zoom`, `thumbnails`, `slideshow`, `fullscreen`, `idle`, `video` and `embed`. Leave out what you do not need, or write your own.
- A list given to `setItems()` reaches every module, also from a `settle` listener.
- Zoom with buttons, a click, keys, the mouse wheel and a trackpad pinch.
- On a touch screen: two fingers zoom, one finger moves a zoomed image, and a double tap zooms in and back.
- With `closeOnSwipeDown`, one finger that pulls a fitted item down closes the lightbox.
- A toolbar with buttons of your own, and icons that can be replaced.

### Accessibility

- A native modal dialog with a name. Focus goes in, stays in and comes back.
- One announcement for each change, and a button for each gesture.
- Every text is a label that you can translate, and right-to-left pages are supported.
- Follows the settings of the visitor for less motion and for contrast themes. A slideshow starts only when the visitor or the page asks for it.

### Safety

- Text is never read as markup, and only listed kinds of address are used.
- No cookie, no storage and no request of its own. A video host is contacted only after a press on play.
- Runs under a strict content security policy with Trusted Types.

### Limits

- **You supply the slide engine:** `swiperEngine` with Swiper 14 or later.
- **No CommonJS build.** There are ES modules and a classic script.
- **No fullscreen button** where the browser has no fullscreen for a part of a page, as in Safari on an iPhone.
- **Zooming and moving an image with the fingers is not yet tried on a phone.** The buttons do all of it.
