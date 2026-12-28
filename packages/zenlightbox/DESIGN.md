# ZenLightbox design record

This file says what ZenLightbox is, which names it has, how its parts fit together and which rules every change keeps. It is written for people who work on the library. The guide for people who use it is a separate file, `README.md` (#1607).

Contents:

1. [Purpose and status](#purpose-and-status)
2. [Scope of version 1](#scope-of-version-1)
3. [Public interface](#public-interface)
4. [Package and tools](#package-and-tools)
5. [Engine contract](#engine-contract)
6. [Elements and styles](#elements-and-styles)
7. [Rules](#rules)
8. [Naming](#naming)
9. [Licence and independence](#licence-and-independence)
10. [Decision log](#decision-log)
11. [Phone check of touch zoom](#phone-check-of-touch-zoom)

## Purpose and status

ZenLightbox opens images, videos and elements of a page in a large view on top of that page. It is a library in TypeScript, built on the browser's own modal `<dialog>`, and it is used in two forms: as ES modules, or as one classic script with a global.

The library stands alone:

- It reads nothing outside its own folder, `packages/zenlightbox/`.
- It imports nothing from the plugin whose repository it lives in, from WordPress or from a block.
- It has no runtime dependency. The slide engine it needs in version 1 is handed over by the caller.

Status: design. No code exists yet. The record was started on 2026-12-25, before the first line of code.

How to read and change this record:

- A number such as #1557 is an issue of the project's tracker. In a table, the column "Added by" names the issue whose pull request adds the name.
- A name becomes binding when the issue that adds it merges. A pull request that adds, changes or removes a public name changes this file in the same pull request.
- Every choice between two ways gets a dated entry in the [decision log](#decision-log). An entry marked "open" describes the plan, not a settled answer.
- "Public" means that a page author or an npm user may rely on it. "Internal" means that only code inside the package uses it; it is not exported.

## Scope of version 1

### Basics

| ID | What version 1 does | Delivered by |
| :--- | :--- | :--- |
| A1 | A page opens the lightbox from links in a container or from a list in code, at any item, and is told when it closes | #1555, #1557, #1572 |
| A2 | Links that are added later, or copied by a looping slider, work without a refresh call, and no image appears twice | #1572 |
| A3 | A listener can stop the lightbox before it opens | #1552, #1557 |
| A4 | An image fits the screen with a margin and is fitted again after a resize or a rotation | #1563 |
| A5 | The visitor moves with two buttons and the arrow keys and leaves with Escape; the gallery wraps around by default | #1557, #1565 |
| A6 | The visitor moves between items with a swipe or a mouse drag | #1561, #1562 |
| A7 | A counter shows the position | #1569 |
| A8 | A button enters fullscreen; it is absent where the browser has none, and closing leaves fullscreen | #1571 |
| A9 | A close button is always there; a click on the empty stage closes too, unless that is switched off | #1557 |
| A10 | Only the current item and its neighbours are loaded, or the current one alone | #1563 |
| A11 | A slow item shows an indicator; an item that fails shows a translated message | #1563, #1564 |
| A12 | The type of an item is found without a request and without storage | #1555 |
| A13 | The page behind does not scroll, jump or shift | #1559 |
| A14 | Focus moves into the lightbox and back to the element that opened it | #1558 |
| A15 | Video files, YouTube, Vimeo and elements built by the caller are items; a player starts after a press and stops on a change of item | #1583, #1587, #1588, #1589 |
| A16 | The library is one script and one stylesheet of known size, loaded only by pages that use a lightbox | #1546, #1604, #1612, #1613 |

### Features

| ID | What version 1 does | Delivered by |
| :--- | :--- | :--- |
| B1 | Captions come from an attribute or from code, and their text can be selected | #1570, #1572 |
| B2 | A row of thumbnails follows the item, marks videos and can be shown and hidden | #1573, #1574 |
| B3 | An image is zoomed with buttons, a click, the wheel, keys and fingers, and is moved while zoomed; the zoom stops where the file has no more detail | #1575, #1576, #1577; touch: #1579, #1580, #1581 |
| B4 | A slideshow with a play and pause button, an interval and Space as its key | #1582, #1584 |
| B5 | A page adds its own buttons to the toolbar | #1568 |
| B6 | The built-in buttons can get another icon, another text, another order, or be left out | #1568 |
| B7 | State classes let a page animate the first load of an item and a change of item | #1586 |
| B8 | The controls fade when nothing happens; the caption stays | #1585 |
| B9 | A listener is told about every change of item | #1561 |

### Accessibility, safety and robustness

| ID | What version 1 does | Delivered by |
| :--- | :--- | :--- |
| C1 | The lightbox is a native modal dialog with a name, and its controls are real buttons with names | #1557, #1592 |
| C2 | Focus stays inside, the page behind is inert, and focus returns to the opener or to a fallback | #1558 |
| C3 | A screen reader hears one polite sentence per change | #1569 |
| C4 | Everything works from the keyboard, every gesture has a button, and targets are large enough | #1560, #1565, #1576, #1593 |
| C5 | Reduced motion, forced colours, text at 200 % and a screen 320 pixels wide are supported | #1560, #1591, #1593 |
| C6 | All text comes from labels, and right-to-left pages work | #1556, #1590 |
| C7 | Every string is written as text; nothing is parsed as markup | #1549, #1557, #1570 |
| C8 | One validator checks every media address; attributes can only give `http:` and `https:` | #1554, #1596 |
| C9 | A YouTube or Vimeo player is built from a checked ID on a fixed host, and nothing is requested before the press | #1587, #1588, #1596 |
| C10 | The library runs under a strict content security policy with Trusted Types, and has no storage, no telemetry and no request of its own | #1549, #1594, #1595 |
| C11 | Options are read by known keys, numbers are bounded, lists are capped, loads time out, and one broken gallery does not break another | #1553, #1555, #1564, #1572, #1575, #1596, #1599, #1600, #1601 |
| C12 | `destroy()` leaves nothing behind, and several galleries live on one page | #1557, #1598 |
| C13 | `srcset`, `sizes`, `width` and `height` are accepted, and each address in them is checked | #1554, #1555, #1563 |

### After version 1

These wait. Their names are listed under [Names held for later versions](#names-held-for-later-versions).

| What waits | Issue |
| :--- | :--- |
| Checking, packing and publishing the package on npm, and a procedure for moving it to its own repository | #1629 to #1632 |
| Opening from, and closing to, the place of the image on the page | #1634, #1635, #1636 |
| The open item in the page address | #1637, #1638, #1639 |
| A checked link helper, a download button and a share button | #1640, #1641, #1642 |
| Bold, italic and links in captions | #1643, #1644 |
| A progress line for the slideshow | #1645 |
| A position option for the caption and for the thumbnail row | #1646, #1647 |
| Rotate and flip | #1648 |
| A sharper file when an image is zoomed in | #1649 |
| An example of loading the library on first use | #1652 |
| A built-in stage engine, so that no slide engine has to be handed over | #1653 to #1659 |

Not planned at all: an item type for an arbitrary frame, for a markup string or for a fetched page; options in attributes; a CommonJS build.

## Public interface

### Functions and exports

```ts
function createLightbox( options?: ZenLightboxOptions ): ZenLightboxInstance;
function bindGallery( root: HTMLElement, options?: BindOptions ): GalleryBinding;
function isSupported(): boolean;
function parseVideoUrl( value: unknown ): ParsedVideo | null;
function createSvg( viewBox: string, paths: readonly string[] ): SVGSVGElement;
const version: string;
```

| Name | What it does | Added by |
| :--- | :--- | :--- |
| `createLightbox` | Returns an instance. It never throws for bad input, builds no element and adds no listener until `open()` | #1557 |
| `bindGallery` | Opens a lightbox from the links in one container, see [Opening from links](#opening-from-links) | #1572 |
| `isSupported` | True when `HTMLDialogElement.prototype.showModal` is a function. False, without an error, where there is no DOM | #1558 |
| `parseVideoUrl` | Says which YouTube or Vimeo video an address names, or null. Never throws | #1587 |
| `createSvg` | Builds an `<svg>` from a view box and path data, for the caller's own icons. Never throws | #1568 (internal since #1557) |
| `version` | The version of the package | #1546 |

What each import path gives:

| Import path | Exports |
| :--- | :--- |
| `zenlightbox` | The six names above and the public types |
| `zenlightbox/engines/swiper` | `swiperEngine` (#1562) |
| `zenlightbox/modules` | Every module by name, and `allModules` (#1567) |
| `zenlightbox/modules/<name>` | The one module of that name |
| `zenlightbox/style.css` | All styles |
| `zenlightbox/styles/<name>.css` | One stylesheet: `tokens`, `core`, `caption`, `counter`, `thumbnails`, `zoom`, `slideshow` or `video` |

The classic script defines one global, `ZenLightbox`, with the same names:

```ts
window.ZenLightbox = {
  createLightbox,
  bindGallery,
  isSupported,
  parseVideoUrl,
  createSvg,
  version,
  swiperEngine,
  modules,      // { counter, caption, fullscreen, thumbnails, zoom, slideshow, idle, video, embed }
  allModules,   // the same modules as a frozen array, in set-up order
};
```

- The global and `ZenLightbox.modules` are frozen. Loading the file twice keeps the first object and does not throw.
- In this build `modules` defaults to `allModules` and `engine` defaults to `swiperEngine()`. Each default applies only when the caller's options have no own key of that name, so `modules: []` gives the bare core. The module build has neither default.
- No other global is defined. One is read: `globalThis.Swiper`, see [The Swiper engine](#the-swiper-engine).

### Three ways to call it

1. **Links in the page.** The links carry `data-zenlightbox`, or one container carries it around plain links, and the page calls `bindGallery( root )` once.
2. **Links made or changed at run time.** The same single call. The links are read when a click happens, so links that were added, moved or copied later just work. A page whose links use other attribute names passes `selector` and `getItem`.
3. **A list in code.** `createLightbox( { items, engine } )`, then `open( index, { opener } )`.

### Items

An item is a plain object. The library copies the fields it knows into a new frozen object and keeps no reference to the caller's object. `element`, an element given as `caption`, and `opener` are the exceptions: they are elements and are kept by reference.

```ts
type ItemType = 'image' | 'video' | 'youtube' | 'vimeo' | 'element';

interface ItemBase {
  type?: ItemType;
  alt?: string;
  caption?: string | HTMLElement;
  thumb?: string;
  width?: number;
  height?: number;
  opener?: HTMLElement;
}

interface ImageItem extends ItemBase {
  type?: 'image';
  src: string;
  srcset?: string;
  sizes?: string;
}

interface VideoItem extends ItemBase {
  type: 'video';
  src?: string;
  sources?: { src: string; type?: string }[];
  poster?: string;
  tracks?: VideoTrack[];
}

interface VideoTrack {
  src: string;
  kind?: 'captions' | 'subtitles' | 'descriptions' | 'chapters';
  srclang?: string;
  label?: string;
  default?: boolean;
}

interface YouTubeItem extends ItemBase {
  type: 'youtube';
  src?: string;
  videoId?: string;
  poster?: string;
  start?: number;
}

interface VimeoItem extends ItemBase {
  type: 'vimeo';
  src?: string;
  videoId?: string;
  videoHash?: string;
  poster?: string;
}

interface ElementItem extends ItemBase {
  type: 'element';
  element: HTMLElement;
}

type ZenLightboxItem = ImageItem | VideoItem | YouTubeItem | VimeoItem | ElementItem;
```

| Field | Item types | Meaning and check | From an attribute | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `type` | all | One of the five names. Found by the library when missing | yes, but never `element` | #1555 |
| `src` | image, video, youtube, vimeo | The address of the file, or of the video's page on an allowed host | yes | #1555 |
| `srcset` | image | Candidate files. One bad part drops the list, and `src` is used alone | yes | #1555 |
| `sizes` | image | At most 500 characters. Used only with `srcset`, and passed as given | yes | #1555 |
| `alt` | all | Text alternative of an image; the name of a player ("Play video: {text}"). Cut to 1,000 characters | yes | #1555 |
| `caption` | all | Text, cut to 5,000 characters, or an element the caller built | text only | #1555; element: #1570 |
| `thumb` | all | Small image for the thumbnail row | yes | #1555 |
| `width`, `height` | all | Pixels of the largest file, 1 to 100000, rounded | yes | #1555 |
| `opener` | all | The element on the page that stands for this item | set by `bindGallery` | #1555 |
| `poster` | video, youtube, vimeo | Still image the site supplies. The library never asks a video host for one | yes | #1583; players: #1587 |
| `sources` | video | Up to 8 files in different formats, the first 8 entries of the list. A `type` has at most 100 characters | no | #1583 |
| `tracks` | video | Up to 16 text tracks on the page's own origin. `kind` defaults to `captions`, `srclang` matches `^[A-Za-z0-9-]{1,35}$`, `label` has at most 300 characters | no | #1583 |
| `videoId` | youtube, vimeo | The ID of the video. When it is given, `src` is not used | no | #1587 |
| `videoHash` | vimeo | The hash of an unlisted video | no | #1587 |
| `start` | youtube | Whole seconds, 0 to 86400 | no | #1587 |
| `element` | element | The caller's element, kept as it is | no | #1589 |

The type is found in this order, with no request and no storage:

1. The item's own `type`, when it is one of the five.
2. `element`, when the field `element` holds an `HTMLElement` (#1589).
3. `youtube` or `vimeo`, when `parseVideoUrl( src )` gives an answer (#1587).
4. `video`, when the path of `src` ends in `.mp4`, `.m4v`, `.webm`, `.ogv`, `.ogg` or `.mov`, in any letter case.
5. `image`.

An item that fails a check stays in the list at its index and shows the error state, so one bad item never moves the others. The reason is `invalid`, or `unsupported` when no module that is set up can show the type.

- An item is invalid when its `type` is given and is none of the five names, exactly as they are written here, when the `src` of an image is missing or refused, when neither the `src` nor one of the `sources` of a video is good, when an item of the type `element` has no `HTMLElement`, or when it is not an object. An array, a function and a hole in the list are not objects here. The copy of an item with an unknown type is an image without an address. Any other field that fails its check is left out, and the item stays good.
- The list must be an array. It can come from any window. A list of nodes, a set or an object with a `length` gives an empty list. The length is asked for once and at most 2,000 entries are read, each once and by its index, so an iterator is never called. Only the cut of a longer list is a warning; a bad item is none, and no warning holds an address.
- The type is found from the address after it was parsed, so an extension in a query or a fragment does not count, and `a%2Emp4` is an image. An address that `safeUrl()` refuses is an image here, and so is a `blob:` address: a video from a `blob:` address needs its `type`. The type that is found decides nothing about the address, which is checked for that type afterwards.
- An item of the type `youtube` or `vimeo` is invalid when a given `videoId` or, for Vimeo, `videoHash` has the wrong shape, when `src` names no video, or when it names one of the other provider. A wrong `videoId` never falls back to `src`. The copy keeps the field that was used: `videoId` and `videoHash`, or else `src`. `videoHash` without a `videoId` is checked and not used.
- An ID alone does not say which host it belongs to, so an item with a `videoId` and no `src` needs its `type`.
- `srcset` and `sizes` are kept for an image only, `sources` and `tracks` for a video file only. An item that has `sources` and no `src` needs its `type`.
- With both `src` and `sources`, `src` is the first file the browser tries.
- A track of another origin is left out, with one warning for the list. The `<video>` has no `crossorigin`, and the browser then refuses such a track without a word.
- `width` and `height` are checked first and rounded after, so 0.5 and 100000.4 are refused and 1.5 gives 2.
- A text is cut by UTF-16 units, and one unit earlier where the cut would split a surrogate pair. Half a pair that was in the text is left as it is, and an emoji made of several characters can lose its last parts.

An `element` item is moved into the dialog while it is mounted and taken out again unchanged. If it was in the page before, it is not put back there. The same element twice in one list makes the second item `invalid`, and so does an element that has the dialog in it. The library adds no listener to the element and changes nothing on it. When the box around it scrolls, the box is a stop for the keyboard, named by `alt`.

### Options

Options are one flat object. Only the keys below are read. An unknown key is dropped; a value of the wrong type or outside its range gives the default; values are never converted. One `console.warn` per call names what was dropped.

- The object can be of any class and come from any window. Only its own keys are read, each value once. An array, a function or a text in its place gives all defaults.
- `undefined` counts as a missing key and is not in the warning. `null` is a value, and only an element option takes it.
- A number, a text or a boolean wrapped in an object, such as `new Number( 5 )`, has the wrong type. So has an element of another window.
- The warning names at most ten keys, each cut to 40 characters. A key that is a symbol is ignored without it, and so is an unknown key inside an option that has keys of its own, such as `on`.

Options of the core:

| Option | Type | Default | Range and notes | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `items` | `ZenLightboxItem[]` | `[]` | At most 2,000; the rest is dropped with a warning | #1555 |
| `engine` | `EngineFactory` | none; classic script: `swiperEngine()` | Code only. Without one, `open()` returns false | #1561; classic default: #1562 |
| `modules` | `ZenLightboxModule[]` | `[]`; classic script: `allModules` | An entry that is not a module is dropped with a warning. Of two with one `name`, the first wins | #1566; classic default: #1567 |
| `labels` | `Partial<ZenLightboxLabels>` | `{}` | See [Labels](#labels). A bad label gives its English default and is not in the warning | #1556 |
| `lang` | `string` | `''` | At most 35 characters. Empty: taken from the page | #1556 |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | `'auto'` | `auto`: taken from the page | #1556 |
| `on` | `Partial<{ [K in keyof ZenLightboxEventMap]: ( event: ZenLightboxEvent<K> ) => void }>` | `{}` | The same as calling `on()` for each entry | #1552 |
| `closeOnBackdrop` | `boolean` | `true` | A click on the empty stage closes | #1557 |
| `closeOnSwipeDown` | `boolean` | `false` | One finger that pulls a fitted item down closes, see [Closing with a pull](#closing-with-a-pull) | #1633 |
| `returnFocus` | `'opener' \| 'current'` | `'opener'` | Where focus goes on close, see [Focus](#focus) | #1558 |
| `focusFallback` | `HTMLElement \| null` | `null` | Gets focus when the chosen element is gone or cannot take it | #1558 |
| `scrollLock` | `'contain' \| 'root'` | `'contain'` | `contain` writes nothing outside the dialog. `root` is a switch for a site where that is not enough | #1559 |
| `className` | `string` | `''` | Extra class tokens on the dialog, at most 500 characters. Each token matches `^[A-Za-z_][A-Za-z0-9_-]*$` and does not start with `is-`, `has-` or `zenlightbox`, in small or capital letters; others are dropped | #1560 |
| `slideDuration` | `number` (ms) | `300` | 0 to 2000. Counts as 0 under reduced motion | #1561 |
| `preload` | `number` | `1` | Whole number, 0 to 2: neighbours loaded on each side. 0 loads the current item only | #1563 |
| `referrerPolicy` | `'strict-origin-when-cross-origin' \| 'no-referrer'` | `'strict-origin-when-cross-origin'` | Covers images, thumbnails and the poster image of a player. HTML has no such attribute for `video`, `source` or `track`, so a video file, its poster and its tracks are not covered. A player frame always uses the default value | #1563 |
| `loadTimeout` | `number` (ms) | `20000` | 1000 to 120000. After it the item shows the error state | #1564 |
| `allowLocalSources` | `boolean` | `false` | Code only. Also accepts `blob:` addresses, and `data:` images of five types. Never applies to an attribute | #1555 |
| `loop` | `boolean` | `true` | Wraps around at both ends | #1565 |
| `toolbar` | `Array<string \| ToolbarButton>` | `[ 'zoom-out', 'zoom-in', 'slideshow', 'thumbnails', 'fullscreen' ]` | Which buttons are shown, in this order, see [Toolbar](#toolbar) | #1568 |
| `icons` | `Partial<Record<IconName, SVGElement \| ( () => SVGElement )>>` | `{}` | Code only. Replaces built-in icons, see [Icons](#icons) | #1568 |
| `shortcuts` | `boolean` | `true` | The single-character keys `+`, `=`, `-`, `0` and Space. The arrow keys, Home, End, Escape and Tab always work | #1576 |

Options of the modules. A key is known only while its module is registered; the key with the module's name turns it on:

| Option | Module | Type | Default | Range and notes | Added by |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `counter` | `counter` | `boolean` | `true` | Visible counter | #1569 |
| `caption` | `caption` | `boolean` | `true` | Caption region | #1570 |
| `fullscreen` | `fullscreen` | `boolean` | `true` | Fullscreen button; absent where `document.fullscreenEnabled` is not true | #1571 |
| `thumbnails` | `thumbnails` | `boolean` | `false` | Thumbnail row | #1573 |
| `thumbnailsOpen` | `thumbnails` | `boolean` | `true` | Whether the row is shown at open. On a viewport lower than 480 CSS pixels it always starts hidden, and is not shown while the item is a YouTube or Vimeo player | #1574 |
| `zoom` | `zoom` | `boolean` | `true` | Zoom of image items | #1575 |
| `zoomStep` | `zoom` | `number` | `0.5` | 0.1 to 2: ratio added or removed per button or key press | #1575 |
| `zoomMax` | `zoom` | `number` | `4` | 1 to 8: highest ratio. The limit of one item can be lower | #1575 |
| `zoomClick` | `zoom` | `boolean` | `true` | A mouse or pen click on the image switches between fitted and zoomed | #1576 |
| `zoomWheel` | `zoom` | `boolean` | `true` | A plain wheel zooms. A trackpad pinch zooms whenever `zoom` is on | #1577 |
| `zoomDoubleTap` | `zoom` | `boolean` | `true` | A double tap switches between fitted and zoomed | #1581, see [Zoom controller](#zoom-controller) |
| `slideshow` | `slideshow` | `boolean` | `false` | Play and pause button | #1582 |
| `slideshowInterval` | `slideshow` | `number` (ms) | `4000` | 1000 to 60000 | #1582 |
| `slideshowAutoStart` | `slideshow` | `boolean` | `false` | Starts at open; never under reduced motion, with one item, or at the last item without `loop` | #1584 |
| `idle` | `idle` | `boolean` | `false` | Fades the controls when nothing happens | #1585 |
| `idleDelay` | `idle` | `number` (ms) | `3000` | 1000 to 60000 | #1585 |
| `video` | `video` | `boolean` | `true` | Video file items | #1583 |
| `embed` | `embed` | `boolean` | `true` | YouTube and Vimeo items | #1588 |

### Instance

```ts
interface ZenLightboxInstance {
  readonly index: number;
  readonly items: readonly ZenLightboxItem[];
  readonly isOpen: boolean;

  open( index?: number, options?: { opener?: HTMLElement | null } ): boolean;
  close(): boolean;
  goTo( index: number, options?: { animate?: boolean } ): boolean;
  next(): boolean;
  prev(): boolean;
  setItems( items: ZenLightboxItem[] ): void;
  update(): void;
  destroy(): void;

  on<K extends keyof ZenLightboxEventMap>( type: K, handler: ( event: ZenLightboxEvent<K> ) => void ): () => void;
  off<K extends keyof ZenLightboxEventMap>( type: K, handler: ( event: ZenLightboxEvent<K> ) => void ): void;

  zoomIn(): boolean;
  zoomOut(): boolean;
  zoomTo( ratio: number, point?: { x: number; y: number } ): boolean;
  zoomReset(): boolean;
  toggleFullscreen( force?: boolean ): boolean;
  toggleSlideshow( force?: boolean ): boolean;
  toggleThumbnails( force?: boolean ): boolean;
}
```

Every method is safe in any order and in any state, also twice and after `destroy()`. A method that returns a boolean returns false when it could not act. None throws.

Properties:

| Property | Meaning | Added by |
| :--- | :--- | :--- |
| `index` | The current index; while closed, the one shown last; 0 before the first open | #1557 |
| `items` | The list as the library keeps it: frozen copies | #1557 |
| `isOpen` | Whether the dialog is there, so also while it fades out. False in a `close` listener | #1557 |

Methods:

| Method | What it does | Added by |
| :--- | :--- | :--- |
| `open( index = 0, { opener } )` | Opens at `index`, clamped to the list, and returns true. A fraction and any value that is no number count as 0. Returns false when a `beforeopen` listener cancelled, when there is no item, no engine, no support or no `<body>`, when the dialog or the engine cannot start or the page hides every dialog, and after `destroy()`. The answer is there at once, so a click handler can decide about `preventDefault()`. While open it acts as `goTo( index )`, so an index outside the list gives false there, and so does a call without an index: it stays where it is | #1557; engine and move: #1561 |
| `close()` | Starts closing. False when not open, already closing, or cancelled by `beforeclose`. The `close` event follows after the closing animation | #1557 |
| `goTo( index, { animate = true } )` | Moves to `index`. False while closed or closing, for the current index, and when `index` is not a whole number in range. True means that the engine was asked: `index` moves with `change`, which may come later. Known limit: until then the old item is the current one, so with an engine that answers late a call back to it gives false and the move goes on | #1561 |
| `next()` | One item forward. Wraps around when `loop` is true; false at the end when it is not, and with one item. An engine may drop the move while another one runs; the method has returned true by then | #1565 |
| `prev()` | One item back, by the same rules | #1565 |
| `setItems( items )` | Replaces the list, while open or closed. While open the current index is kept when it still exists, otherwise the last item is shown, with one `change`; an empty list closes with the cause `api`. A value that is no list counts as an empty one | #1561 |
| `update()` | Fits the current item to the viewport again. The library calls it on a resize; a page needs it only after it changed the size of the dialog itself. Does nothing while closed | #1563 |
| `destroy()` | Closes without animation when open, removes every element, listener and timer, emits `destroy`, then drops all listeners | #1557 |
| `on( type, handler )` | Adds a listener and returns a function that removes it. The same handler twice counts once | #1552 |
| `off( type, handler )` | Removes a listener | #1552 |
| `zoomIn()` | One `zoomStep` in. False while closed, for an item that cannot zoom, and when nothing would change. The same holds for the next three | #1575 |
| `zoomOut()` | One `zoomStep` out | #1575 |
| `zoomTo( ratio, point )` | Zooms to `ratio`, clamped; 1 is fitted. `point` is in viewport pixels and defaults to the centre of the stage | #1575 |
| `zoomReset()` | Back to fitted | #1575 |
| `toggleFullscreen( force )` | Enters or leaves fullscreen. Entering works only inside a user gesture. True when a request was sent | #1571 |
| `toggleSlideshow( force )` | Plays or pauses. True when the state changed | #1582 |
| `toggleThumbnails( force )` | Shows or hides the thumbnail row. True when the state changed | #1574 |

The last seven belong to modules. They are on the instance from #1566 on, and each returns false until its module is set up and provides the behaviour.

### Focus

- **On open** the dialog element itself gets focus, so a screen reader starts with the dialog's name and Enter cannot close by accident. The dialog has `autofocus` and no `tabindex`. Firefox and WebKit follow it, Chrome 159 focuses the first button in `showModal()`, so the library focuses the dialog right after it. The first Tab goes to a control inside the current item, if it has one, otherwise to the close button.
- **On close** focus goes to the `opener` given to `open()` (`returnFocus: 'opener'`), or to the `opener` of the item shown last, and to the one given to `open()` when that item has none (`returnFocus: 'current'`).
- An element that is no longer in the document, or that does not take focus, counts as gone. Then `focusFallback` is tried the same way. Without one the library does nothing more, and focus is where the browser put it: on what had it before the open, or nowhere. The body does not count as an element that takes focus, and an element of another window counts as none.
- **Focus that somebody moved stays.** When focus is, after the dialog is gone, neither where it was before the open nor nowhere, a script or the visitor put it there. That covers a focus handler of the opener that sends it on, a page that closes the dialog itself and focuses a field, and a second dialog above this one. A script that sends it to the element that had it before cannot be told from the browser, and the opener wins.
- A `close` listener that moves focus has the last word.
- The order at close is fixed: the dialog's own `close()`, removal of the tree, the return of focus, the `close` event.
- **On a move or a new list** focus that is inside a slide goes to the dialog element before that slide becomes inert or is taken away. Focus on a control stays.
- When focus falls out of the open dialog, for example because a button was blurred by a press on the stage, one `focusout` listener brings it back to the dialog element in the next task (#1562). Firefox and WebKit send no event for a focused element that is taken away, so a `MutationObserver` watches the parents of the element that has focus, up to the dialog, and only their own children. One that is disabled, hidden or inert sends the event in all three. The key guard covers the time until then, see [The page behind](#the-page-behind).
- **The focus ring of the dialog** shows after a key and not after a mouse. Safari focuses no button that is clicked, and would take the click for a key. So the ring follows the `opener`, or what has focus: with a `:focus-visible` there the dialog has one, otherwise it has none. Without an `opener` the browser decides. In Firefox an opener that was clicked and got focus back has no ring of its own, so Enter on it gives the dialog none either.
- One internal function, `moveFocus( element, focusVisible )` in `src/core/focus.ts`, moves focus, always with `preventScroll: true`. No other file of the package calls `focus()`. In fullscreen Firefox gives no focus to the dialog, which lies outside of what fills the screen. Then its child `.zenlightbox-wrapper` takes it, with `tabindex="-1"` until focus goes elsewhere, so that the keys work.

### Keys

| Key | What it does | Added by |
| :--- | :--- | :--- |
| Escape | Closes. In fullscreen the browser takes the first press to leave fullscreen | #1557 |
| Tab, Shift+Tab | Moves between the controls of the dialog | #1558 |
| ArrowRight, ArrowLeft | Next and previous item; the two change places on a right-to-left page | #1565, #1590 |
| Home, End | First and last item | #1565 |
| The four arrow keys while an image is zoomed | Move the image | #1576 |
| `+` or `=`, `-`, `0` | Zoom in, zoom out, back to fitted; only with `shortcuts` | #1576 |
| Space | Plays and pauses the slideshow; only with `shortcuts` | #1582 |

One listener on the dialog gets every key, asks the handlers in turn, the one added last first, and ends with the guard against scrolling. It stops the event there, so a slider of the page that listens on the document does not move behind the dialog. A script that listens in the capture phase still gets it first.

Apart from Escape and Tab, a key is left alone while Ctrl, Cmd, Alt or Shift is held, and while focus is in a form field, in editable content, on a video, in the caption box or inside an element of the caller.

### Events

```ts
interface ZenLightboxEvent<K extends keyof ZenLightboxEventMap> {
  readonly type: K;
  readonly detail: Readonly<ZenLightboxEventMap[ K ]>;
  readonly lightbox: ZenLightboxInstance;
  readonly cancelable: boolean;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

type ChangeCause = 'api' | 'button' | 'key' | 'drag' | 'thumbnail' | 'slideshow';
type CloseCause = 'api' | 'button' | 'escape' | 'backdrop' | 'swipe';
type ErrorReason = 'invalid' | 'unsupported' | 'network' | 'timeout';
```

A listener receives one event object. Two events can be cancelled with `preventDefault()`: `beforeopen` and `beforeclose`. On any other event the call does nothing.

| Event | Detail | Can be cancelled | When | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `beforeopen` | `{ index: number; item: ZenLightboxItem; opener: HTMLElement \| null; originalEvent: Event \| null }` | yes | Before anything is built. `originalEvent` is the click when `bindGallery` opens (#1572), otherwise null | #1557 |
| `open` | `{ index: number; item: ZenLightboxItem; opener: HTMLElement \| null }` | no | The dialog is open | #1557 |
| `change` | `{ index: number; previousIndex: number; item: ZenLightboxItem; cause: ChangeCause }` | no | The current index changed. Not emitted for the first item at open | #1561 |
| `settle` | `{ index: number; item: ZenLightboxItem }` | no | The move to the current item has finished; also after `setItems()` while open, for the item that is shown then | #1561 |
| `load` | `{ index: number; item: ZenLightboxItem }` | no | The media of an item is ready. Also for a neighbour that was loaded ahead, with its own index | #1563 |
| `error` | `{ index: number; item: ZenLightboxItem; reason: ErrorReason }` | no | An item failed and shows the error state. Also for a neighbour | #1564 |
| `fullscreen` | `{ active: boolean }` | no | Fullscreen was entered or left, as the browser reports it | #1571 |
| `zoom` | `{ index: number; ratio: number; previousRatio: number }` | no | The zoom ratio changed. Not emitted for a pan alone | #1575 |
| `slideshow` | `{ playing: boolean }` | no | Playing started or stopped | #1582 |
| `video` | `{ index: number; item: ZenLightboxItem; playing: boolean }` | no | A video file started or stopped. For a player (#1588), true means that the visitor pressed play and the frame was created, false that it was removed | #1583 |
| `beforeclose` | `{ index: number; item: ZenLightboxItem; cause: CloseCause }` | yes | Before the closing animation | #1557 |
| `close` | `{ index: number; item: ZenLightboxItem }` | no | The dialog is gone and focus has been returned | #1557 |
| `destroy` | `{}` | no | The last event of an instance | #1557 |

- `index` changes, and `change` is emitted, when the engine reports the change, not when it is asked for.
- A cause outside `ChangeCause` counts as `api`. Escape and the back gesture of Android, where the browser sends it, close with the cause `escape`.
- The browser may close the dialog by itself, for example after a second Escape. That close cannot be cancelled and ends with `close` like any other.
- `open()` returns false, and leaves nothing behind, when a script of the page hides, closes, moves or removes the dialog while focus goes into it. There is no `open` event then.
- Each `open` is followed by exactly one `close`. When a script of the page closes the dialog itself, there is no `beforeclose`. The same when it takes the dialog out of the document, puts it somewhere else with `append()` or a similar method, or replaces the body: the dialog is modal no more, `isOpen` is false at once, and one observer notices it before the next task of the page. A dialog that is moved with `moveBefore()` stays modal and open. The page is then free, focus is returned and `close` is emitted. A call of `open()`, `close()` or `destroy()` before that does the same first.
- A method may be called from any listener:

  | Called from | `open()`, `goTo()` | `close()` | `destroy()` |
  | :--- | :--- | :--- | :--- |
  | `beforeopen` | false: one is on its way | false: nothing is open, use `preventDefault()` | Nothing is built, and the outer `open()` returns false |
  | `open`, `change`, `settle` | Move to the item | Closes; the outer `open()` or `goTo()` still returns true | The same |
  | `beforeclose` | false: it is about to close | false: it is about to close | Closes at once, also when a listener cancelled; the outer `close()` returns false |
  | `close` | `open()` opens again, `goTo()` gives false | false | Ends the instance |
  | `destroy` | false | false | Does nothing |

- `setItems()` works in every listener. In `beforeopen` the new list counts for this open: the index is moved into it, and `open()` returns false when it is empty.
- `setItems()` while open ends with one `settle`. Called from a `settle` listener it gives another one only when the index changed, so a listener that always gives a list does not call itself for ever. When it gives none, the modules that ran before the listener would keep the old list. So after that `settle`, the `settle` handlers of the modules alone are called once more, with no public event. Not when the listener also went on to another item: the `change` and the `settle` of that move tell them.
- When `setItems()` gets an empty list while open, the old list stays until the dialog is gone, so `beforeclose` and `close` carry the item that was shown. A `beforeclose` listener that cancels keeps the lightbox open with the old list. `items` is empty in a `close` listener.
- A move that is on its way when the lightbox closes may still be answered during the fade: `change` can come between `beforeclose` and `close`, and focus then goes by the item shown last.
- An event that a listener causes reaches its listeners before the outer event goes on to the next one. `destroy()` drops all listeners: those that have not had the outer event do not get it.
- `open()` during the closing fade ends the fade first. When a `close` listener opens the lightbox in that moment, the outer `open()` returns false.
- A listener that throws is reported with one `console.error`. The others still run.
- Listeners run in the order they were added. One that is removed during an event is not called any more, and one that is added waits for the next event.
- The event and its `detail` are frozen. An object inside `detail` is not, unless the library froze it, as it does with an item.
- `preventDefault()` counts until the last listener has returned, so an `async` listener has to call it before its first `await`. The library does not look at what a listener returns: a promise that rejects is an unhandled rejection of the page.

### Opening from links

```ts
interface BindOptions extends Omit<ZenLightboxOptions, 'items'> {
  selector?: string;
  getItem?: ( trigger: HTMLElement ) => ZenLightboxItem | null;
  unique?: boolean;
  capture?: boolean;
}

interface GalleryBinding {
  readonly lightbox: ZenLightboxInstance;
  destroy(): void;
}
```

| Bind option | Type | Default | Notes | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `selector` | `string` | `'a[href]'` when `root` has the attribute `data-zenlightbox`, otherwise `'[data-zenlightbox]'` | Which elements inside `root` open the lightbox. Written by the page author, never built from content | #1572 |
| `getItem` | `( trigger: HTMLElement ) => ZenLightboxItem \| null` | reads the attributes below | Null means: not an item. A click on that element is left alone | #1572 |
| `unique` | `boolean` | `true` | Two links of one group with the same type and the same address are one item, so a copy made by a slider is not shown twice | #1572 |
| `capture` | `boolean` | `false` | Listens in the capture phase and stops a click it opened for, so that a second script on the same links does not open too | #1572 |

`GalleryBinding.lightbox` is the instance; `GalleryBinding.destroy()` removes the listener and destroys it.

What happens on a click:

1. `bindGallery` has added one `click` listener to `root` and nothing else. A click with Ctrl, Cmd, Shift or Alt, with another button, or that was already prevented is left alone.
2. The trigger is the closest element that matches `selector`, inside `root`.
3. Its group is the value of `data-zenlightbox`; empty or missing is the default group of this root. The gallery is every trigger of that group in `root`, in document order.
4. `getItem` turns each trigger into an item, with the trigger as `opener`.
5. The list is set and the lightbox opens at the clicked item, or at the first one with the same address when `unique` is on.
6. Only when `open()` returned true is the click prevented (with `capture`, also stopped for later listeners). Otherwise the link does what a link does: it opens its file.
7. An error while one root is read is logged, leaves the click alone and never reaches another root.

An address that is refused never makes two links one item, and two players that `getItem` names by an ID are one item when the ID and the hash are the same. A link behind the first 2,000 items of its group opens its file. The `opener` of an item is always its trigger, also when `getItem` gives another one.

Attributes the default `getItem` reads:

| Attribute | Item field | Notes | Added by |
| :--- | :--- | :--- | :--- |
| `data-zenlightbox` | none | On a trigger: the group. On the root: every link inside is a trigger | #1572 |
| `data-zenlightbox-src` | `src` | Else `href` | #1572 |
| `data-zenlightbox-type` | `type` | `image`, `video`, `youtube` or `vimeo`. Any other value gives the error state | #1572 |
| `data-zenlightbox-caption` | `caption` | Text only | #1572 |
| `data-zenlightbox-alt` | `alt` | Else the `alt` of the first `<img>` inside | #1572 |
| `data-zenlightbox-thumb` | `thumb` | Else the `currentSrc` or `src` of that `<img>` | #1572 |
| `data-zenlightbox-width` | `width` | Whole number | #1572 |
| `data-zenlightbox-height` | `height` | Whole number | #1572 |
| `data-zenlightbox-srcset` | `srcset` | Each address is checked | #1572 |
| `data-zenlightbox-sizes` | `sizes` | | #1572 |
| `data-zenlightbox-poster` | `poster` | | #1572 |

No attribute can give an `element` item, a caption element, `sources`, `tracks`, `videoId`, `videoHash`, `start`, an option or a function, and none carries JSON. The library itself writes two attributes of this prefix: `data-zenlightbox-index` on a slide (#1561) and `data-zenlightbox-button` on a toolbar button (#1568).

### Labels

Every visible and every spoken text is a label. The package holds the English defaults below and no other language.

- A label is a string of 1 to 300 characters with named placeholders in braces. From code it may also be a function `( values: Record<string, string> ) => string`. Any other value gives the default, so no control loses its name.
- A label needs one character that can be seen or heard. White space, control characters and characters that Unicode calls "default ignorable", such as a zero-width space or a direction mark, do not count.
- Placeholders are filled in one pass. A value that contains braces is not expanded again. A name is letters from a to z and takes the case as written, without spaces: `{ current }`, `{Current}` and a name without a value stay as they are.
- A label function gets a frozen object of texts, its numbers already formatted. When it throws, or returns something that is no label text or is longer than 5,300 characters, a label and a caption together, the English default is used. Its answer is not searched for placeholders.
- Numbers are formatted with `Intl.NumberFormat` for the dialog's language. A language that the browser refuses gives the browser's own, and a page without a working `Intl` gets plain digits. The library keeps the last formatter only, because making one is slow.
- The library never joins two texts by itself. Where two belong together, the combination is a label too (`positionWithText`).

| Key | English default | Placeholders | Used for | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `dialog` | `Media viewer` | | Name of the dialog | #1557 |
| `close` | `Close` | | Close button | #1557 |
| `loading` | `Loading` | | Name of the loading indicator | #1564 |
| `error` | `This item could not be loaded.` | | Message of the error state | #1564 |
| `retry` | `Try again` | | Button of the error state | #1564 |
| `previous` | `Previous` | | Previous arrow | #1565 |
| `next` | `Next` | | Next arrow | #1565 |
| `toolbar` | `Viewer controls` | | Name of the toolbar | #1568 |
| `counter` | `{current} of {total}` | `current`, `total` | Visible counter | #1569 |
| `imagePosition` | `Image {current} of {total}` | `current`, `total` | Name of an image slide, and its announcement | #1569 |
| `videoPosition` | `Video {current} of {total}` | `current`, `total` | The same for video, YouTube and Vimeo items | #1569 |
| `itemPosition` | `Item {current} of {total}` | `current`, `total` | The same for element items | #1569 |
| `positionWithText` | `{position}: {text}` | `position`, `text` | A position label with the caption, the `alt` or the error message: announcements and names of thumbnails | #1569 |
| `caption` | `Caption` | | Name of the caption box while it scrolls | #1570 |
| `enterFullscreen` | `Enter fullscreen` | | Fullscreen button | #1571 |
| `exitFullscreen` | `Exit fullscreen` | | Fullscreen button while active | #1571 |
| `thumbnails` | `Thumbnails` | | Name of the thumbnail row | #1573 |
| `showThumbnails` | `Show thumbnails` | | Toggle button while the row is hidden | #1574 |
| `hideThumbnails` | `Hide thumbnails` | | Toggle button while the row is shown | #1574 |
| `zoomIn` | `Zoom in` | | Button | #1576 |
| `zoomOut` | `Zoom out` | | Button | #1576 |
| `zoomReset` | `Reset zoom` | | Button | #1576 |
| `zoomLevel` | `Zoom {percent}%` | `percent` | Announcement after a change of zoom | #1576 |
| `panUp` | `Move image up` | | Pan button | #1576 |
| `panDown` | `Move image down` | | Pan button | #1576 |
| `panLeft` | `Move image left` | | Pan button | #1576 |
| `panRight` | `Move image right` | | Pan button | #1576 |
| `playSlideshow` | `Play slideshow` | | Button while paused | #1582 |
| `pauseSlideshow` | `Pause slideshow` | | Button while playing | #1582 |
| `slideshowStarted` | `Slideshow started` | | Announcement | #1584 |
| `slideshowPaused` | `Slideshow paused` | | Announcement | #1584 |
| `playVideo` | `Play video` | | Play button of a player without an `alt` | #1588 |
| `playVideoNamed` | `Play video: {text}` | `text` | Play button when the item has an `alt` | #1588 |
| `embedPlayer` | `{provider} video player` | `provider` | Title of the player frame | #1588 |
| `embedNotice` | `Playing this video loads content from {provider}.` | `provider` | Line under the play button | #1588 |

`{provider}` is `YouTube` or `Vimeo`. A video file uses the browser's own controls and needs no label.

Language and direction are read at every open. The language is the option `lang`, else the closest `lang` attribute at or above the opener, else the one of the root element. The direction is the option `dir`, or with `auto` the computed direction of the opener, else of the root element. Both are written on the dialog, because the dialog is a child of `<body>` and would lose a language or a direction set on a part of the page.

- A language must have the form of a language tag: parts of 1 to 8 letters or digits with a hyphen between them, letters only in the first, at most 35 characters. Another text counts as empty and is not trimmed.
- The closest `lang` attribute decides, also when it is empty or no language tag. The dialog then gets no `lang`. An empty one says in HTML that the language is not known, so nothing further up is asked.
- From an opener in a shadow tree the search goes on at the host of that tree.
- The direction is `ltr` when the browser gives no computed style. An opener outside the document has none, so the root element is asked.

### Modules

A feature that not every page needs is a module: one file in `src/modules/` that exports one constant with the name of the file. The contract is public (#1566), so a page can bring its own module.

```ts
interface ZenLightboxModule {
  readonly name: string;
  readonly options: Readonly<Record<string, OptionSpec>>;
  setup( api: ModuleApi ): void | ( () => void );
}

type OptionSpec =
  | { readonly type: 'boolean'; readonly default: boolean }
  | { readonly type: 'number'; readonly default: number; readonly min?: number; readonly max?: number };
```

| Module | Default | Toolbar button IDs | Regions, states and item types | Added by |
| :--- | :--- | :--- | :--- | :--- |
| `counter` | on | none; the counter is text in the toolbar | | #1569 |
| `caption` | on | none | region `caption`, states `has-caption`, `has-caption-row` and `has-tight-player` | #1570, #1752 |
| `fullscreen` | on | `fullscreen` | state `is-fullscreen` | #1571 |
| `thumbnails` | off | `thumbnails` | region `thumbnails`, state `has-thumbnails` | #1573, #1574 |
| `zoom` | on | `zoom-out`, `zoom-in`, `zoom-reset` | region `overlay` with the pan buttons, states `is-zoomed` and `is-zooming` | #1575, #1576, #1577; touch: #1579, #1580, #1581 |
| `slideshow` | off | `slideshow` | state `is-playing` | #1582, #1584 |
| `idle` | off | none | state `is-idle` | #1585 |
| `video` | on | none | item type `video` | #1583 |
| `embed` | on | none | item types `youtube` and `vimeo` | #1588 |

The table is in the order of `allModules`, which is also the order of set-up. `allModules` is a frozen array. It exists from #1567 on; each module's issue adds its line.

Not modules, but part of the core: the close button, the arrows, the toolbar itself, image and element items, the live region, the loading indicator, the error state and the class hooks.

Life cycle:

- **Registered** means that the module is in the `modules` list of the instance. Its option keys are known from then on.
- **Set up** means that `setup( api )` ran. It runs at every open, in list order, for each registered module whose own key is true. It comes after `showModal()` and the engine's `mount()`, and before the first item is rendered and `open` is emitted.
- The function that `setup` returned runs at close, after the closing animation, and at `destroy()`, in reverse order and before the tree is removed. Then the core takes back what the module added through `api`, and `api.signal` aborts.
- A module keeps no state between two opens. One that throws in `setup` is skipped with one `console.error`, and the lightbox still opens.
- A module of the package imports from `src/core/`, from `src/engines/engine.ts` and from the two folders of pure logic, `src/zoom/` and `src/embed/`. It never imports another module or the Swiper engine (#1567).

What `setup` receives:

```ts
interface ModuleApi {
  readonly lightbox: ZenLightboxInstance;
  readonly options: Readonly<Record<string, unknown>>;
  readonly elements: Readonly<{
    dialog: HTMLDialogElement;
    wrapper: HTMLElement;
    stage: HTMLElement;
    toolbar: HTMLElement;
  }>;
  readonly engine: StageEngine;
  readonly signal: AbortSignal;

  on: ZenLightboxInstance[ 'on' ];
  emit<K extends keyof ZenLightboxEventMap>( type: K, detail: ZenLightboxEventMap[ K ] ): ZenLightboxEvent<K>;
  label( key: keyof ZenLightboxLabels, values?: Record<string, string | number> ): string;
  announce( text: string ): void;

  addButton( button: ToolbarButton ): ButtonHandle;
  addRegion( name: 'caption' | 'thumbnails' | 'overlay', element: HTMLElement ): void;
  setState( name: StateName, on: boolean ): void;
  onKey( handler: ( event: KeyboardEvent ) => boolean ): void;
  registerType( type: ItemType, renderer: ItemRenderer ): void;
  provide( method: ProvidedMethod, fn: ( ...args: never[] ) => boolean ): void;
  getSlide( index: number ): { holder: HTMLElement; media: HTMLElement | null; item: ZenLightboxItem } | null;
  navigate( target: number | 'next' | 'prev', cause: ChangeCause, options?: { animate?: boolean } ): boolean;
}

type StateName = 'zoomed' | 'zooming' | 'idle' | 'playing' | 'fullscreen' | 'caption' | 'captionRow' | 'tightPlayer' | 'thumbnails';

type ProvidedMethod =
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomTo'
  | 'zoomReset'
  | 'toggleFullscreen'
  | 'toggleSlideshow'
  | 'toggleThumbnails';

interface ItemRenderer {
  render( item: ZenLightboxItem, holder: HTMLElement ): RenderedItem;
}

interface RenderedItem {
  readonly element: HTMLElement;
  readonly ready: Promise<void>;
  activate?(): void;
  deactivate?(): void;
  beforeMove?(): void;
  destroy(): void;
}
```

- #1566 defines `ModuleApi`. #1568 adds `addButton` and `elements.toolbar`, #1569 adds `announce`, and #1577 adds the state `zooming`.
- `setState` writes a state class on the dialog: `is-…` for the first five names, `has-…` for `caption`, `captionRow`, `tightPlayer` and `thumbnails`.
- `addRegion` puts the element after the arrows, in the fixed order `overlay`, `caption`, `thumbnails`.
- A handler added with `onKey` returns true when it handled the key. Handlers added later run first, so a module's keys come before the keys of the core.
- `navigate` is the one way a module changes the item with a cause of its own. It returns what `goTo()`, `next()` or `prev()` would return.
- `provide` gives one of the seven module methods of the instance its behaviour.
- `ready` resolves when the media can be shown and rejects with an `ErrorReason`. `activate` and `deactivate` say that the item became, or stopped being, the current one; a player stops its sound in the second. `beforeMove` comes before a new list replaces the slides: a frame has to go first, because it would load again there without a press.

How the modules behave:

- **`counter`** is the first child of the toolbar. It is hidden from screen readers, because the live region says the position. It is not shown for one item.
- **`caption`** shows text with its line breaks, or the caller's element. A long caption scrolls in its own box and can then be reached with Tab.
- **`fullscreen`** puts the one child of the dialog into fullscreen, so every control is still there. Closing the lightbox leaves a fullscreen it entered. One press of Escape does one thing: the first leaves fullscreen, also when the key stays down, and the next one closes.
- **`thumbnails`** is a row of real buttons in a native horizontal scroller. A button of the toolbar shows and hides it. Its name says what a press does, so it has no `aria-pressed`. A hidden row has `display: none`: its buttons are out of the Tab order and its images are not loaded. Focus in it goes to that button, or to the dialog when the toolbar does not show it. Video, YouTube and Vimeo items have a play mark. Only 30 buttons on each side of the current item exist at a time, and one with focus stays until focus has left it. A press on a button changes the item; focus on it does not. The row scrolls smoothly to the current one, and at once when the buttons before it have changed. An item without a small image has an empty grey button: its large file is never loaded for the row. A gallery of one item has neither the row nor its button.
- **`zoom`** works on image items. While an image is zoomed the arrow keys move it and four pan buttons are shown. The zoom goes back to fitted on every change of item.
- **`slideshow`** is off until the visitor presses play. It waits while the mouse is over the stage, during a drag, while an image is zoomed, while a video plays and while the tab is hidden, and goes on afterwards. Keyboard focus on a control, or the button, pauses it until the visitor presses play again. It stops at the last item when `loop` is false.
- **`idle`** fades the toolbar, the arrows, the thumbnail row and the pan buttons, by opacity only. They keep their place in the Tab order, and a press on a faded one works. The opacity stays above 0: Safari on an iPhone takes a tap that brings back something hidden for a hover, and presses nothing, also on the close button. Nothing fades while keyboard focus is on a control, while the mouse is over one of the four groups, during a drag or a zoom gesture, under reduced motion or in forced colours. The close button, the caption and the content of a slide never fade.
- **`video`** is a `<video>` with the browser's own controls. The library never calls `play()`. The video pauses on a change of item, on close and when the tab is hidden, and its file is released when the item is taken away. With a `poster` nothing of the file is asked for before the press. `ready` ends at `loadedmetadata`, or at `suspend` when the browser chose to ask for nothing yet. A file whose `type` the browser cannot play is passed over. The reason is `unsupported` when that leaves none or when the file cannot be decoded, else `network`: a missing file and an unknown format give the same code.
- **`embed`** shows a poster, a play button and one line that says from where the video loads. The frame is created by the press and removed on a change of item, with a new list and on close. The address is built with the item: one that names no video has the error state and no button. `ready` does not wait for the poster, and a poster that fails leaves the dark box. Only the button of the current item answers, and neither to a click that was prevented, which is how a drag ends, nor to the second half of a double click on the opener.

### Toolbar

The toolbar belongs to the core (#1568). The close button is not part of it: it is an element of its own, always there, never moved or hidden by the option `toolbar`.

| Button ID | Group | Note |
| :--- | :--- | :--- |
| `zoom-out` | built in, listed by default | Module `zoom`, #1576 |
| `zoom-in` | built in, listed by default | Module `zoom`, #1576 |
| `zoom-reset` | built in, not listed by default | Module `zoom`, #1576 |
| `slideshow` | built in, listed by default | Module `slideshow`, #1582 |
| `thumbnails` | built in, listed by default | Module `thumbnails`, #1574 |
| `fullscreen` | built in, listed by default | Module `fullscreen`, #1571 |
| `download` | reserved | #1641 |
| `share` | reserved | #1642 |
| `rotate-left`, `rotate-right`, `flip` | reserved | #1648 |

```ts
interface ToolbarButton {
  id: string;
  label: string;
  icon?: SVGElement | ( () => SVGElement );
  className?: string;
  onClick( lightbox: ZenLightboxInstance, event: MouseEvent ): void;
}

interface ButtonHandle {
  readonly element: HTMLButtonElement;
  setLabel( label: string ): void;
  setIcon( icon: SVGElement | ( () => SVGElement ) ): void;
  setPressed( pressed: boolean | null ): void;
  setDisabled( disabled: boolean ): void;
  remove(): void;
}
```

- The option `toolbar` lists IDs and buttons of the caller in the order in which they appear. An ID that is not listed is not shown; its module still works through keys and methods. A repeated ID counts once.
- An ID whose module is not set up, whose feature the browser lacks, or that is reserved is skipped without a warning.
- The `id` of a caller's button matches `^[a-z][a-z0-9-]{0,31}$`. A built-in or a reserved ID is refused with one warning, so a later version can use a reserved ID without breaking a page. So is `text`, whose class would be `zenlightbox-button--text`. That one marks a button without an icon.
- The `label` of a caller's button is 1 to 300 characters of text. Without an `icon` the button shows it.
- `setPressed( null )` removes `aria-pressed`. The handle of a button that is not listed still works, so a module needs no special case.
- A button that is disabled or removed while it has focus gives focus to the dialog, so its keys still work.
- An empty toolbar is hidden.

### Icons

Icons are drawn for this project and built with `createSvg`. There is no icon font, no image file and no markup string. The keys of the option `icons` are the values of the type `IconName`:

| Icon | Used for | Added by |
| :--- | :--- | :--- |
| `close` | Close button | #1557 |
| `error` | Error state | #1564 |
| `previous`, `next` | Arrows; a drawing each, as they look from left to right. From right to left the stylesheet turns both round, also those of the page | #1565, #1590 |
| `enterFullscreen`, `exitFullscreen` | Fullscreen button | #1571 |
| `thumbnails` | Thumbnail button | #1574 |
| `zoomIn`, `zoomOut`, `zoomReset` | Zoom buttons | #1576 |
| `pan` | The four pan buttons; one arrow, turned by the stylesheet | #1576 |
| `play`, `pause` | Slideshow button | #1582 |
| `playVideo` | Play button of a player | #1588 |

An element given as an icon is cloned for each place where it is drawn. The caller's node is never moved.

### Public types

`ZenLightboxOptions`, `ZenLightboxInstance`, `ZenLightboxItem`, `ZenLightboxLabels`, `ZenLightboxEvent`, `ZenLightboxEventMap`, `ZenLightboxModule`, `ItemType`, `ImageItem`, `VideoItem`, `VideoTrack`, `YouTubeItem`, `VimeoItem`, `ElementItem`, `ChangeCause`, `CloseCause`, `ErrorReason`, `IconName`, `ToolbarButton`, `ButtonHandle`, `BindOptions`, `GalleryBinding`, `OptionSpec`, `ModuleApi`, `ItemRenderer`, `RenderedItem`, `StateName`, `ProvidedMethod`, `EngineFactory` and `ParsedVideo`.

The type of `ModuleApi.engine`, `StageEngine`, is internal: a module from outside the package must not rely on it.

```ts
type ParsedVideo =
  | { provider: 'youtube'; id: string }
  | { provider: 'vimeo'; id: string; hash?: string };
```

### Names held for later versions

These names are planned and must not be used for anything else. None of them exists in version 1.

| Issue | Names |
| :--- | :--- |
| #1634 | option `openFromOpener`; classes `is-from-opener`, `zenlightbox-transition-image`; properties `--zenlightbox-transition-left`, `--zenlightbox-transition-top`, `--zenlightbox-transition-width`, `--zenlightbox-transition-height` |
| #1636 | option `viewTransition`; transition name `zenlightbox-opener`. Only if that issue adopts them |
| #1637 | field `group` of the second argument of `open()` and of the detail of `beforeopen` and `open` |
| #1638 | module and option `address` |
| #1639 | function `followAddress`; method `openGroup()` of `GalleryBinding` |
| #1640 | `addLink()` of `ModuleApi`; types `ToolbarLink`, `LinkHandle` |
| #1641 | module, option and label `download`; label `openOriginal`; icons `download`, `external` |
| #1642 | module, option and label `share`; labels `copyLink`, `linkCopied`, `shareFailed`; icons `share`, `link`, `copied` |
| #1644 | option `captionFormat`; property `--zenlightbox-caption-link-color` |
| #1645 | classes `zenlightbox-progress`, `zenlightbox-progress-bar`; properties `--zenlightbox-progress-color`, `--zenlightbox-progress-height` |
| #1646 | option `captionPosition`; classes `zenlightbox--caption-above`, `zenlightbox--caption-side`; property `--zenlightbox-caption-side-width`; type `RegionPosition` |
| #1647 | option `thumbnailsPosition`; classes `zenlightbox--thumbnails-above`, `zenlightbox--thumbnails-side` |
| #1648 | module, option and event `rotate`; methods `rotateLeft()`, `rotateRight()`, `flip()`; labels `rotateLeft`, `rotateRight`, `flip`, `rotation`; icons `rotate`, `flip`; class `is-sideways`; properties `--zenlightbox-rotate`, `--zenlightbox-flip` |
| #1653, #1659 | function `builtinEngine`; import path `zenlightbox/engines/builtin` |

## Package and tools

### Folder tree

```
packages/zenlightbox/
├── package.json, package-lock.json    The package has a lock file of its own
├── README.md                          For users (#1607, #1608)
├── CHANGELOG.md, SECURITY.md          #1610
├── CONTRIBUTING.md                    #1611
├── DESIGN.md                          This file
├── LICENSE                            MIT (#1546)
├── .gitignore                         dist/, node_modules/, test output
├── tsconfig.json                      Strict type check of src/; writes declarations only
├── eslint.config.mjs                  Lint rules with the bans (#1549)
├── vitest.config.ts                   Unit tests: jsdom, tests/unit/**/*.spec.ts only
├── scripts/
│   ├── build.mjs                      Writes dist/ (#1546)
│   ├── check-build.mjs                Looks for forbidden code in dist/ (#1549)
│   ├── draw-fixtures.mjs              Draws the images in tests/fixtures/ (#1550)
│   ├── serve.mjs                      Static server for the demo pages (#1550)
│   └── size.mjs                       Compares dist/ with the size limits (#1604)
├── docs/
│   ├── manual-checks.md               Phone and screen reader checks with a log (#1605)
│   └── review-checklist.md            What a reviewer checks (#1611)
├── src/
│   ├── index.ts                       Entry of the module build
│   ├── global.ts                      Entry of the classic script
│   ├── bind.ts                        bindGallery
│   ├── core/
│   │   ├── lightbox.ts                createLightbox: states, open, close, navigation, modules
│   │   ├── options.ts                 Option table and its reader
│   │   ├── events.ts                  Listeners and the event object
│   │   ├── report.ts                  The one place that writes to the console
│   │   ├── items.ts                   Item reader and type detection
│   │   ├── url.ts                     The one address validator
│   │   ├── dom.ts                     The one place that creates elements and writes attributes
│   │   ├── labels.ts                  English defaults and the label reader
│   │   ├── icons.ts                   The icons
│   │   ├── shell.ts                   Builds and removes the dialog tree
│   │   ├── focus.ts                   Focus on open and close; the one place that calls focus()
│   │   ├── scroll.ts                  The page behind does not scroll
│   │   ├── keyboard.ts                The one keydown handler of the dialog
│   │   ├── media.ts                   Image items, loading, neighbours
│   │   ├── element.ts                 Element items (#1589)
│   │   ├── lowWindow.ts               What a window as low as a phone held sideways leaves out (#1752)
│   │   ├── preferences.ts             Reduced motion and forced colours (#1591)
│   │   ├── announce.ts                The live region
│   │   ├── toolbar.ts                 The toolbar and its buttons
│   │   ├── module.ts                  Module contract and life cycle
│   │   ├── constants.ts               Limits and fixed numbers
│   │   └── types.ts                   Public types
│   ├── engines/
│   │   ├── engine.ts                  StageEngine, EngineFactory, ZoomController
│   │   └── swiper.ts                  swiperEngine
│   ├── zoom/
│   │   ├── math.ts                    Zoom and pan arithmetic
│   │   ├── controller.ts              The library's own ZoomController
│   │   └── pinch.ts                   Touch gestures
│   ├── embed/
│   │   └── parse.ts                   parseVideoUrl, player addresses, host list
│   ├── modules/                       index.ts and one file per module
│   └── styles/                        index.css, tokens.css, core.css, caption.css, counter.css,
│                                      thumbnails.css, zoom.css, slideshow.css, video.css
├── tests/
│   ├── tsconfig.json                  Type check of the tests and scripts
│   ├── unit/                          *.spec.ts and helpers/
│   ├── browser/                       playwright.config.ts, *.spec.ts and helpers/
│   └── fixtures/                      Small images and one video, with a file of their licences
├── demo/                              Pages for the browser tests; no inline script
└── dist/                              Build output, not tracked
```

- `idle` has no stylesheet of its own: its rules are in `core.css` and its property is in `tokens.css`. `fullscreen` needs none.
- No folder of the package is named `test` or `__tests__`, and no file `test.*` or `*.test.*`. The plugin's root unit test run collects those names, and it must not see the package.
- Files that come after version 1 are named in their issues.

### Manifest

```json
{
  "name": "zenlightbox",
  "version": "0.1.0",
  "license": "MIT",
  "type": "module",
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "style": "./dist/zenlightbox.css",
  "unpkg": "./dist/zenlightbox.min.js",
  "jsdelivr": "./dist/zenlightbox.min.js",
  "sideEffects": [ "*.css", "./dist/zenlightbox.min.js" ],
  "files": [ "dist", "README.md", "CHANGELOG.md", "LICENSE" ],
  "exports": {
    ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./engines/swiper": { "types": "./dist/engines/swiper.d.ts", "default": "./dist/engines/swiper.js" },
    "./modules": { "types": "./dist/modules/index.d.ts", "default": "./dist/modules/index.js" },
    "./modules/*": { "types": "./dist/modules/*.d.ts", "default": "./dist/modules/*.js" },
    "./style.css": "./dist/zenlightbox.css",
    "./styles/*.css": "./dist/styles/*.css",
    "./package.json": "./package.json"
  },
  "dependencies": {},
  "peerDependencies": { "swiper": ">=14" },
  "peerDependenciesMeta": { "swiper": { "optional": true } },
  "sizeBudget": { "dist/zenlightbox.min.js": 31000, "dist/zenlightbox.min.css": 4900 },
  "scripts": {
    "build": "node scripts/build.mjs",
    "typecheck": "tsc --noEmit && tsc --noEmit --project tests",
    "lint": "eslint src tests scripts demo",
    "test": "vitest run",
    "test:browser": "playwright test --config tests/browser/playwright.config.ts",
    "check:build": "node scripts/check-build.mjs",
    "size": "node scripts/size.mjs",
    "serve": "node scripts/serve.mjs",
    "prepack": "npm run build"
  }
}
```

- #1546 writes the manifest with `build`, `typecheck`, `test` and `prepack`, and adds `repository` with `directory` set to `packages/zenlightbox`. #1549 adds `lint` and `check:build`, #1550 adds `serve` and `test:browser`, #1604 adds `size` and `sizeBudget`.
- `typecheck` runs twice: over the source, and through `tests/tsconfig.json` over the tests and the scripts, which may use Node.
- `serve` offers `demo/`, `dist/`, `tests/fixtures/` and the two bundle files of Swiper, on `127.0.0.1` and port 9410. `ZENLIGHTBOX_PORT` sets another port; a port that is taken stops it. `test:browser` starts the same server, and `ZENLIGHTBOX_CHANNEL=chrome` runs it in the installed Chrome.
- `prepack` is the only lifecycle script. There is no `prepare`, `install` or `postinstall`, so installing the package runs nothing.
- Swiper is an optional peer dependency from version 14 on. A page that brings its own engine does not need it.

### Build outputs

| File in `dist/` | What it is |
| :--- | :--- |
| `index.js` | ES module: the core and `bindGallery` |
| `engines/swiper.js` | ES module: `swiperEngine` |
| `modules/index.js`, `modules/<name>.js` | ES modules: all modules, and one file per module |
| `chunks/*.js` | Code that two ES modules share, written once. The entries import it; it is not an import path |
| `*.d.ts`, `*.js.map` | Type declarations and source maps beside each ES module, and in `core/` the declarations they import. `core/` is not an import path |
| `zenlightbox.min.js` | Classic script, minified. Its first line is `/*! ZenLightbox <version> \| MIT */`. It bundles nothing of Swiper |
| `zenlightbox.min.js.map` | Source map of the classic script. The script has no `sourceMappingURL` comment, so it can be copied alone |
| `zenlightbox.css`, `zenlightbox.min.css` | All styles |
| `styles/<name>.css` | The single stylesheets (#1560) |

- There is no CommonJS build. Every browser in the table below, every current bundler and Node read ES modules, and a page without a build step has the classic script.
- `scripts/build.mjs` holds the list of ES modules. An issue that adds an import path adds its file there.
- Imports in `src/` are written with the extension `.js`, as in `./core/url.js`, because the declarations keep them and TypeScript users of ES modules need it. The type check fails without it.
- Nothing runs when a built file loads, apart from defining the global.
- Two builds of one commit give the same bytes: no date, no absolute path and no machine name is written into a file.

### Browsers

| Browser | From version | Build target |
| :--- | :--- | :--- |
| Chrome | 110 | `chrome110` |
| Edge | 110 | `edge110` |
| Firefox | 112 | `firefox112` |
| Safari | 16.4 | `safari16.4` |

Firefox 112 is the first version with the `inert` attribute, which #1561 sets on the slides that are not current. In Firefox 110 and 111 the lightbox opens and works. The attribute is ignored there, so Tab can reach a control inside a neighbouring item; `aria-hidden` still applies.

The stylesheet uses nothing these browsers lack: no native nesting, no `:has()` and no `color-mix()`.

### Tools

| Tool | Used for | Why this one | Added by |
| :--- | :--- | :--- | :--- |
| TypeScript | Type check and `.d.ts` files | The types are part of the public interface and are written from the source. Version 6.0, see the [decision log](#decision-log) | #1546 |
| esbuild | JavaScript and CSS | One fast tool for both builds and the stylesheets, with a target per browser | #1546 |
| `postcss` | Reads the stylesheets in the unit test of the [style rules](#custom-properties) | A search in the text cannot tell a selector from a value. It was there already as a dependency of Vitest, and nothing of it is in the build | #1560 |
| Vitest with jsdom | Unit tests | Runs TypeScript and ES modules without a separate compile step, and takes only the paths it is given, so it stays apart from the plugin's own test run | #1546 |
| ESLint | The bans of [Forbidden code](#forbidden-code) | Reads code and not text, so a word inside a label cannot trip it. Its core rules can express most bans | #1549 |
| Playwright | Browser tests | One interface for Chromium, Firefox and WebKit. The repository already uses it, so the same browser downloads serve both | #1550 |
| `@axe-core/playwright` | Automatic accessibility scan | Runs inside the browser tests, on every state of the dialog | #1592 |
| `fast-check` | Random-input tests | Shrinks a failure to the smallest input and prints the seed that repeats it | #1596 |

All of them are development dependencies. None reaches `dist/`.

### Size limits

| File | Measured on 2026-12-28, gzip | Limit, gzip |
| :--- | :--- | :--- |
| `dist/zenlightbox.min.js` | 30,869 bytes | 31,000 bytes |
| `dist/zenlightbox.min.css` | 4,801 bytes | 4,900 bytes |

Each limit is the measured size plus about 2 %. The field `sizeBudget` in `package.json` is what counts, and `npm run size` compares the build with it. A pull request that adds a feature and goes over a limit raises it there, changes this table, and gives both values, the measured size and the reason under the heading "Size limit" in its text. The measurement has every module of version 1 in it, with the whole touch zoom (#1579 to #1581).

## Engine contract

This section is internal. Of its names only the function `swiperEngine` and the type `EngineFactory` are public.

### The stage engine

The library owns the stage, the track and one slide element per item. An engine only moves the track.

```ts
type EngineFactory = () => StageEngine;

interface EngineMountOptions {
  track: HTMLElement;
  slides: readonly HTMLElement[];
  index: number;
  loop: boolean;
  rtl: boolean;
  duration: number;
}

interface EngineCapabilities {
  readonly loop: boolean;
  readonly rtl: boolean;
  readonly mouseDrag: boolean;
  readonly touchZoom: boolean;
}

interface EngineEventMap {
  change: { index: number; previousIndex: number; byUser: boolean };
  settle: { index: number };
  tap: { target: EventTarget | null; x: number; y: number; pointerType: string };
  dragstart: Record<string, never>;
  dragend: Record<string, never>;
}

interface StageEngine {
  mount( stage: HTMLElement, options: EngineMountOptions ): void;
  destroy(): void;
  goTo( index: number, options?: { animate?: boolean } ): void;
  next( options?: { animate?: boolean } ): void;
  prev( options?: { animate?: boolean } ): void;
  readonly index: number;
  readonly count: number;
  setDragEnabled( enabled: boolean ): void;
  on<K extends keyof EngineEventMap>( type: K, handler: ( detail: EngineEventMap[ K ] ) => void ): () => void;
  update( options?: { slides?: readonly HTMLElement[]; index?: number } ): void;
  readonly capabilities: EngineCapabilities;
  createZoom?(): ZoomController;
}
```

Rules for every engine:

- It reads no option of the lightbox, touches nothing outside the stage, adds no live region, and never listens for keys on `document` or `window`.
- `index` is always the position in the item list, also when a looping engine reorders the slides.
- `mount()` runs after `showModal()`, because the stage has no size before. If it throws, the dialog is removed and `open()` returns false.
- `goTo()` may finish later. The engine emits `change` before the `settle` of the same move, one `settle` for a burst of moves, and nothing for the first item at open.
- A drag ends in a fixed order: `dragend`, then the `change` it causes in the same task, then `settle`. A drag that ends on the item it began on emits no `change`.
- A `tap` is a press that did not become a drag. The second press of a double click is none, because the first may have hit the opener and the lightbox would close at once, and neither is one with Ctrl, which opens the context menu on a Mac.
- An engine may drop a `next()` or `prev()` made while a move runs.
- `update( { slides, index } )` ends the move or the drag in progress and shows the new list at `index`, with no event.
- A listener of the page may close the lightbox or give it another list in the middle of a `change`: an engine has to bear `destroy()` and `update()` while it calls a handler.
- The core does not trust the order: it ignores a `change` to the current index or to no item, a `settle` without a `change` before it, and every event before `mount()` has returned or after `destroy()`.
- When `mount()` throws, `destroy()` is called once, and an error there is not told a second time. When another method throws, it is reported and the lightbox goes on; a `goTo()` that throws returns false.
- The styles of the stage, the track and the slides belong to the engine. The core and the modules write no style property on those three elements.
- `setDragEnabled( false )` stops the track from following the pointer. It also cancels a drag in progress: the track goes back to the current item, `dragend` is told and no `change`, and the same press moves nothing more (#1579).
- `duration` is in milliseconds; 0 means no animation. `createZoom` exists only when `capabilities.touchZoom` is true.

The core turns `change` and `settle` into the public events of the same names. From `tap` it learns about a click on the empty stage, which closes, and on an image, which zooms. A fake engine in `tests/unit/helpers/fakeEngine.ts` has the same interface, so everything above the engine is tested without a slide engine (#1561).

### The Swiper engine

```ts
function swiperEngine( config?: { Swiper?: SwiperConstructor } ): EngineFactory;

type SwiperConstructor = new ( element: HTMLElement, options: Record<string, unknown> ) => SwiperInstance;
```

- The package never imports Swiper. The caller hands over the constructor: `swiperEngine( { Swiper } )`. The few members the engine uses are declared by their shape.
- When no constructor is given, the engine reads `globalThis.Swiper` once, at mount, and uses it only when it is a function. This serves the classic script. Without a constructor `mount()` fails, `open()` returns false and the page is as before.
- The word "swiper" is public in three places only: the import path `zenlightbox/engines/swiper`, the function `swiperEngine` and its key `Swiper`.

What it sets (#1562 checks each against the documentation of the engine or its real behaviour):

| Parameter | Value | Why |
| :--- | :--- | :--- |
| `initialSlide` | the index at open | |
| `slidesPerView` | `1` | One item at a time |
| `loop` | from the mount options | |
| `speed` | from `duration`; `0` under reduced motion | The engine does not look at that preference |
| `runCallbacksOnInit` | `false` | No `change` for the first item |
| `loopPreventsSliding` | `false` | With `true`, four of five quick `next()` calls in a loop were lost while a move ran |
| `keyboard` | off | It listens on `document` and has no Escape, Home or End. The dialog has one key handler of its own |
| `a11y` | off | Its live region would repeat every announcement |
| `simulateTouch` | `true` | Drag with a mouse |
| `allowTouchMove` | `true`, switched by `setDragEnabled()` | Off while an image is zoomed. Swiper then tells no `tap` once the mouse has moved at all, so the engine tells it itself for a press that ends less than 5 pixels from where it began |
| `wrapperClass`, `slideClass` | `zenlightbox-track`, `zenlightbox-slide` | The library's own elements are used |
| `containerModifierClass` and the state classes of slides | prefix `zenlightbox-engine-` | No `swiper-…` class gets into the dialog, so a stylesheet of the page for its sliders does not apply there |
| `noSwipingClass` | `zenlightbox-no-drag` | A drag that starts on an element with this class does not move the track |
| `zoom` | off | The library has its own zoom, see [Zoom controller](#zoom-controller) |
| Navigation, pagination, scrollbar, virtual slides, autoplay, thumbs, mousewheel, hash and history | not set | The library draws its own controls, and no slide is ever built from a string |

| Its event | Becomes |
| :--- | :--- |
| `realIndexChange` | `change`; `byUser` is false only while a call of the engine itself is pending |
| `slideChangeTransitionEnd` | `settle` |
| `tap` and the `click` after it | `tap`; none for the second press of a double click or with Ctrl |
| `sliderFirstMove`, or the first `sliderMove` when that did not come | `dragstart` |
| the `touchEnd` after it | `dragend` |

- Its events reach the handlers when none of its code runs any more, in the same task: a handler may call `destroy()`, and the slider cannot bear that in the middle of its own event.
- It ends a move in the `transitionend` of the track. When no transition runs, because a theme forbids them or a second move went back to the start, the engine sends that event itself in the next frame.
- It has no call that cancels a drag. For `setDragEnabled( false )` the engine clears `isTouched` and `isMoved` in its `touchEventsData`, which its documentation does not name, and calls `slideTo()` with the current slide. `tests/browser/engine.spec.ts` guards this when the version changes.
- A press that went 5 pixels away and came back is no `tap`: it has moved the zoomed image, and the stage has taken the pointer, so the click would count as one beside the image and close.
- It leaves a `pointercancel` alone outside Safari. The engine ends the drag then.
- Known limit: a drag that begins on a button with focus moves nothing until the pointer has left that button. The slider does this for every element it counts as a control.
- A new list goes through `update( { slides } )`, which destroys the slider and creates it again at the index.
- `capabilities`: `loop`, `rtl` and `mouseDrag` are true. `touchZoom` is false.
- The direction is read from the stage at mount, so `dir` is on the dialog before. A change of direction needs a new open.
- Classes that start with `zenlightbox-engine-` and the attribute `data-swiper-slide-index`, whose name cannot be changed, are private to the engine. No style rule and no test selects them.

### Closing with a pull

With `closeOnSwipeDown` one finger, or a pen, pulls the current item down. `src/core/dismiss.ts` holds it.

- **One drag, one owner.** The direction is read once, after 10 pixels: steeper than 45 degrees and down is a pull, everything else stays with the engine. That is the line the engine draws itself, after 5 pixels. When the engine began first, the pull stands down. While it runs, the engine's drag is off.
- **What it leaves alone:** a zoomed image, a second finger, a mouse, and a press that begins on a control, a video, a player, an element of the page or `.zenlightbox-no-drag`.
- **What closes:** a pull over more than a quarter of the stage, or a flick of at least 40 pixels that is faster than 0.5 pixels for each ms. A quarter is more than a hand moves by accident, and a flick needs a way of its own, or a trembling tap would close.
- **What gives the item back:** a shorter pull, `pointercancel`, a second finger, a change of the item, and a `beforeclose` listener that cancels.
- It is made before the engine and the modules, so it hears each pointer first: a pinch that begins amid a pull finds the drag as it would have been.
- The close button, Escape and the backdrop do the same without a gesture.

### Zoom controller

```ts
interface ZoomLimits { maxRatio: number; step: number }
interface ZoomState { ratio: number; x: number; y: number }
type Point = { x: number; y: number };

interface ZoomController {
  attach( holder: HTMLElement, media: HTMLElement, limits: ZoomLimits ): void;
  detach(): void;
  in( point?: Point ): void;
  out( point?: Point ): void;
  toggle( point?: Point ): void;
  zoomTo( ratio: number, point?: Point ): void;
  reset(): void;
  readonly ratio: number;
  readonly maxRatio: number;
  pan( dx: number, dy: number ): void;
  isAtEdge( direction: 'left' | 'right' | 'up' | 'down' ): boolean;
  on( type: 'change', handler: ( state: ZoomState ) => void ): () => void;
  destroy(): void;
}
```

- The `zoom` module owns every input: buttons, click, wheel, trackpad pinch, keys and pan buttons. It talks to this interface only and emits the public `zoom` event from the controller's `change`.
- A ratio of 1 is the fitted size. `x` and `y` are the offset of the image in CSS pixels; a `Point` is in viewport pixels.
- The highest ratio of one item is `max( 1, min( zoomMax, filePixels / ( fittedWidth × min( devicePixelRatio, 2 ) ) ) )`. `filePixels` is the pixel width of the file the browser loaded; for a `srcset` image that comes from the candidate in use. At 1 the item cannot zoom, and the zoom buttons are disabled. The limit is worked out again after a resize.
- `toggle` goes to the smaller of 2 and that limit, or back to 1.
- All arithmetic is in pure functions in `src/zoom/math.ts`. For zero, negative, infinite or missing numbers they return the state unchanged.
- The library's own controller writes `--zenlightbox-zoom-scale`, `--zenlightbox-zoom-x` and `--zenlightbox-zoom-y`; the stylesheet turns them into one `transform`.
- While the ratio is above 1 the track does not follow a drag, unless the image is pulled past its edge. The zoom resets on `change`, when the slide changes size, and at close.

Touch (pinch, one-finger pan, double tap) is the library's own work, route B of the two that #1551 compared: #1579, #1580 and #1581 build it in `src/zoom/pinch.ts`, on the library's own controller. A pan that begins at the edge of the image hands the finger over to the track. The zoom of the engine, route A, stays off. [Phone check of touch zoom](#phone-check-of-touch-zoom) has the reason.

- `reduceGesture( state, input )` makes every decision and touches nothing. `createPinchRecognizer()` gives it the pointer events of the stage and carries out what it says, one write in each frame.
- The first two fingers on the stage are the pinch; a third does not count. A mouse and a pen never pinch.
- The place of the image is counted from the start of the pinch, not from the last frame. Near the fitted size the image is held in the centre, and steps added up would lose the detail between the fingers there.
- The track gets its drag back when the image is fitted and the last of the two fingers is up.
- One finger, a mouse or a pen moves a zoomed image. After 5 pixels it is decided once whether the gesture is a pan or belongs to the track: to the track when it goes more sideways than up or down and the image is at that edge. With a single item it is always a pan.
- For the track the module calls `setDragEnabled( true )` in the middle of the press. When no `change` follows the `dragend` in the same task, it takes the drag back in a microtask.
- Two quick taps of a finger on the image toggle the zoom around the second one. The pair is decided from time stamps when the second tap ends, so no timer runs and a single tap waits for nothing. On a zoomed image a tap may move less than 5 pixels, because it is a pan from there on.
- After a pinch the finger that stays moves the image, with no second decision.
- A quick release makes the image glide, up to its bounds, the next press, the wheel, a change of item or the close. Never under reduced motion.

`zoomDoubleTap` is the only public name this step adds.

## Elements and styles

### Element tree

The tree is built at open, added to the real `<body>` and removed at close. The class names are public hooks for a stylesheet. The nesting is not: a page must not rely on it.

```
dialog.zenlightbox                         aria-label, lang, dir, autofocus; opened with showModal()
└─ div.zenlightbox-wrapper                 the only child; the element that goes fullscreen
   ├─ div.zenlightbox-backdrop             the dark background
   ├─ div.zenlightbox-stage                the engine mounts here
   │  └─ div.zenlightbox-track
   │     └─ div.zenlightbox-slide          one per item; role="group", aria-label, data-zenlightbox-index;
   │        │                              when not current: inert and aria-hidden="true"
   │        ├─ div.zenlightbox-media       the element that zoom moves; holds one of:
   │        │  ├─ img.zenlightbox-image
   │        │  ├─ video.zenlightbox-video
   │        │  ├─ div.zenlightbox-embed
   │        │  │  ├─ img.zenlightbox-embed-poster
   │        │  │  ├─ button.zenlightbox-embed-play
   │        │  │  ├─ p.zenlightbox-embed-notice
   │        │  │  └─ iframe.zenlightbox-embed-frame    only after the press, in place of the three above
   │        │  └─ div.zenlightbox-element              around the caller's element
   │        ├─ div.zenlightbox-loader      role="img", aria-label
   │        └─ div.zenlightbox-error
   │           ├─ p.zenlightbox-error-text
   │           └─ button.zenlightbox-error-retry
   ├─ div.zenlightbox-toolbar              role="group", aria-label
   │  ├─ div.zenlightbox-counter           aria-hidden="true"
   │  └─ button.zenlightbox-button.zenlightbox-button--{id}    aria-label, data-zenlightbox-button
   │     └─ svg.zenlightbox-icon           aria-hidden="true", focusable="false"
   ├─ button.zenlightbox-close             aria-label
   ├─ button.zenlightbox-arrow.zenlightbox-arrow--previous     aria-label
   ├─ button.zenlightbox-arrow.zenlightbox-arrow--next         aria-label
   ├─ div.zenlightbox-pan                  region "overlay"; only while zoomed
   │  └─ button.zenlightbox-pan-button.zenlightbox-pan-button--up | --down | --left | --right
   ├─ div.zenlightbox-caption              region "caption"; when it scrolls: tabindex="0", role="group", aria-label
   │  └─ div.zenlightbox-caption-text      the text, or the caller's element
   ├─ div.zenlightbox-thumbnails           region "thumbnails"; role="group", aria-label
   │  └─ button.zenlightbox-thumbnail      aria-label; aria-current="true" on the current one
   │     └─ img.zenlightbox-thumbnail-image    alt="", loading="lazy", decoding="async"
   └─ div.zenlightbox-live                 aria-live="polite", aria-atomic="true"; visually hidden
```

- Media elements exist only for the current item and for `preload` neighbours on each side. The other slides are empty.
- A neighbour is asked for once the current item is ready or has failed. During a move the item that leaves stays until `settle`; one that still loads and is no neighbour any more goes at the `change`, so a quick run through a long list does not ask for every image on the way.
- A new list keeps the element of an image that is in both lists. It does not load again, fades in no second time and has no second `load`.
- An image is hidden until it is loaded and decoded, and then fades in. The fade hangs on `is-loaded`, so a page can replace it. For a visitor who asked for less motion the image is there at once.
- The arrows and the counter are left out when there is one item. Without `loop` the arrow at an end is `disabled`, and focus goes to the other one first.
- Every press on an arrow counts, also a quick second one. The exception is the second half of a double click on the opener, which can land there.
- A click closes only when it begins and ends on the background or on the close button. The second half of a double click does not count, or a double click on the opener would open and close, and neither does a click with Ctrl, which opens the context menu on a Mac.
- The library waits for the animations inside the dialog that run and will end, for `CLOSE_TIMEOUT` at most. One that repeats without end or is paused is not waited for.
- No element gets an `id`, unless ARIA needs one; it then ends in a random part.
- The caption is not the description of the dialog: `aria-describedby` is not used.
- The library writes neither `inert` nor `aria-hidden` on an element of the page. The page behind is inert because the dialog is modal.

### Classes

| Class | Element | Added by |
| :--- | :--- | :--- |
| `zenlightbox` | The dialog | #1557 |
| `zenlightbox-wrapper` | The one child of the dialog | #1557 |
| `zenlightbox-backdrop` | The background | #1557 |
| `zenlightbox-close` | Close button | #1557 |
| `zenlightbox-icon` | Every icon | #1557 |
| `zenlightbox-scroll-lock` | `<html>`, and only with `scrollLock: 'root'`. This class and the next are the only ones written outside the dialog | #1559 |
| `zenlightbox-scroll-lock--body` | `<html>`, together with the class above, on a page where the window takes its overflow from `<body>` | #1559 |
| `zenlightbox-stage` | The area in which items move | #1561 |
| `zenlightbox-track` | The element that the engine moves | #1561 |
| `zenlightbox-slide` | One per item | #1561 |
| `zenlightbox-no-drag` | On the caption, a video, a player and an element of the caller: a drag that starts here does not move the track | #1561 |
| `zenlightbox-media` | Around the media of an item | #1563 |
| `zenlightbox-image` | Image | #1563 |
| `zenlightbox-loader` | Loading indicator | #1564 |
| `zenlightbox-error` | Error state | #1564 |
| `zenlightbox-error-text` | Its message | #1564 |
| `zenlightbox-error-retry` | Its button | #1564 |
| `zenlightbox-arrow` | Both arrows | #1565 |
| `zenlightbox-arrow--previous` | Arrow to the previous item | #1565 |
| `zenlightbox-arrow--next` | Arrow to the next item | #1565 |
| `zenlightbox-toolbar` | Toolbar | #1568 |
| `zenlightbox-button` | Every button of the toolbar | #1568 |
| `zenlightbox-button--{id}` | The toolbar button with that ID | #1568 |
| `zenlightbox-button--text` | A button of the caller that has no icon | #1568 |
| `zenlightbox-counter` | Counter | #1569 |
| `zenlightbox-live` | Live region | #1569 |
| `zenlightbox-caption` | Caption region | #1570 |
| `zenlightbox-caption-text` | Its content | #1570 |
| `zenlightbox-thumbnails` | Thumbnail row | #1573 |
| `zenlightbox-thumbnail` | One thumbnail button | #1573 |
| `zenlightbox-thumbnail-image` | Its image | #1573 |
| `zenlightbox-pan` | Group of the pan buttons | #1576 |
| `zenlightbox-pan-button` | Every pan button | #1576 |
| `zenlightbox-pan-button--up` | Pan button up | #1576 |
| `zenlightbox-pan-button--down` | Pan button down | #1576 |
| `zenlightbox-pan-button--left` | Pan button left | #1576 |
| `zenlightbox-pan-button--right` | Pan button right | #1576 |
| `zenlightbox-video` | Video file | #1583 |
| `zenlightbox-embed` | Box of a YouTube or Vimeo item | #1588 |
| `zenlightbox-embed-poster` | Its poster image | #1588 |
| `zenlightbox-embed-play` | Its play button | #1588 |
| `zenlightbox-embed-notice` | Its line about the video host | #1588 |
| `zenlightbox-embed-frame` | Its player frame | #1588 |
| `zenlightbox-element` | Around an element of the caller | #1589 |

Any other class on an element of the dialog is a state class, a token of the option `className`, the `className` of a caller's button, or a class of the engine that starts with `zenlightbox-engine-`.

### State classes

| Class | On | Meaning | Added by |
| :--- | :--- | :--- | :--- |
| `is-opening` | dialog | From `showModal()` until the opening animation ends | #1557 |
| `is-open` | dialog | Open, and the opening animation is over | #1557 |
| `is-closing` | dialog | From `close()` until the dialog is removed | #1557 |
| `is-dragging` | dialog | The visitor drags the track | #1561 |
| `is-dismissing` | dialog | A finger pulls the item down | #1633 |
| `is-single` | dialog | The list has one item | #1565 |
| `has-caption` | dialog | The current item has a caption to show | #1570 |
| `has-caption-row` | dialog | An item of the list has a caption: the row of one line under the stage is kept | #1752 |
| `has-tight-player` | dialog | A YouTube or Vimeo player without a caption is shown in a window lower than 480 pixels | #1752 |
| `is-fullscreen` | dialog | The lightbox is in fullscreen | #1571 |
| `has-thumbnails` | dialog | The thumbnail row is shown, so not for one item | #1573 |
| `is-zoomed` | dialog | The zoom ratio is above 1 | #1575 |
| `is-zooming` | dialog | A wheel or pinch gesture is going on | #1577 |
| `is-playing` | dialog | The slideshow plays | #1582 |
| `is-idle` | dialog | The controls are faded | #1585 |
| `is-forward` | dialog | A change to a later item is going on; removed at `settle` | #1586 |
| `is-backward` | dialog | A change to an earlier item is going on; removed at `settle` | #1586 |
| `is-current` | slide, thumbnail | The current item | #1561; thumbnail: #1573 |
| `is-loading` | slide | The media was requested and is not ready | #1563 |
| `is-loaded` | slide | The media is ready. Set once, so it is the hook for an animation of the first load | #1563, #1586 |
| `is-error` | slide | The error state is shown | #1564 |
| `is-video-playing` | slide | A video file plays, or a player frame is present | #1583; players: #1588 |
| `is-entering` | slide | The slide that becomes current, during a change | #1586 |
| `is-leaving` | slide | The slide that stops being current, during a change | #1586 |
| `is-video` | thumbnail | The item is a video, YouTube or Vimeo item | #1574 |

### Class hooks

A page gives the lightbox a motion of its own with its stylesheet alone. No option names an animation, and the package has no rule for the first four classes.

| Class | On | When |
| :--- | :--- | :--- |
| `is-leaving` | the slide that was current | From `change` to `settle` |
| `is-entering` | the slide that becomes current | From `change` to `settle` |
| `is-forward`, `is-backward` | the dialog | From `change` to `settle`; never both |
| `is-loaded` | a slide | From the moment its media is ready |

- The direction is about the order of the items, not a side of the screen: `[dir="rtl"]` tells the side. `next()` is forward and `prev()` backward, also where the list goes round. A drag between the two ends of a looping list goes the short way. For `goTo()` the indexes decide.
- A second change before `settle` moves the classes. The end of the lightbox removes them.
- They are not set when the change is not animated: with less motion asked for, `slideDuration: 0` or `animate: false`. So a page that forgets the media query still moves nothing then.

```css
@media (prefers-reduced-motion: no-preference) {
  .my-lightbox .zenlightbox-slide.is-entering .zenlightbox-media { animation: my-rise 0.3s both; }
  .my-lightbox.is-backward .zenlightbox-slide.is-entering .zenlightbox-media { animation-name: my-sink; }
}
```

`my-lightbox` is given in `className`.

A pressed button is styled through `[aria-pressed="true"]`, a disabled one through `:disabled`, and the direction through `[dir="rtl"]` on the dialog. The package brings no keyframes beyond a plain fade.

### Custom properties

The defaults are set on `:where(.zenlightbox)`, which counts for nothing. A page changes one by setting it on `.zenlightbox`, or on a class given through the option `className`, and wins wherever its stylesheet is loaded. No colour and no size is written by script.

- A property on `:root` or `body` changes nothing: the default on the dialog is nearer.
- The seven lengths and the six colours up to `--zenlightbox-focus-offset` in this table have a type, given with `@property`. A value of another type, such as `44` without a unit or a gradient for a colour, counts as the default, and `0` needs no unit. Firefox has this from version 128 on. In 112 to 127 such a value spoils the rule that uses it, and the icon or the focus ring may be gone.
- A class name in `className` should be one of the site's own. Rules that a theme or a framework has for a common name such as `fade` or `modal` count for the dialog too.
- The font size counts for the dialog, and what is inside inherits it. An element that needs another size takes `em` of that. A page that sets the property in `em` gets that part of the size of its `<body>`.
- `inherit` as the font family is the font that the dialog inherits, so that of `<body>`.

`tests/unit/styles.spec.ts` reads every file in `src/styles/`. It fails on a selector outside the dialog, a physical side, an address, a text size in `px`, `!important` anywhere but on the outline of the focus ring, a nested rule, `:has()` and `color-mix()`, and when a property or its default is not the one of its list. A new property joins that list and this table.

| Property | Default | Used for | Added by |
| :--- | :--- | :--- | :--- |
| `--zenlightbox-backdrop-color` | `#0c0c0e` | Colour of the background | #1560 |
| `--zenlightbox-backdrop-opacity` | `1` | Opacity of the background: text of the page behind cannot be read around a small image | #1560 |
| `--zenlightbox-color` | `#fff` | Text and icons | #1560 |
| `--zenlightbox-font-family` | `inherit` | Font of all text | #1560 |
| `--zenlightbox-font-size` | `max(0.875rem, 0.875em)` | Size of the text of the dialog | #1560 |
| `--zenlightbox-line-height` | `1.5` | Line height of all text | #1560 |
| `--zenlightbox-edge` | `16px` | Distance of the controls from the edge of the viewport; a larger safe area of the device wins | #1560 |
| `--zenlightbox-gap` | `8px` | Space between controls | #1560 |
| `--zenlightbox-stage-padding` | `16px` | Margin around the fitted item | #1560 |
| `--zenlightbox-media-radius` | `6px` | Corner radius of the item | #1560 |
| `--zenlightbox-control-size` | `44px` | Smallest width and height of every button, and never below 24 pixels. A button with text grows with it | #1560 |
| `--zenlightbox-icon-size` | `24px` | Width and height of an icon | #1560 |
| `--zenlightbox-control-color` | `var(--zenlightbox-color)` | Colour of the icons | #1560 |
| `--zenlightbox-control-background` | `transparent` | Background of a button | #1560 |
| `--zenlightbox-control-background-hover` | `rgb(255 255 255 / 0.14)` | Background of a button on hover and focus | #1560 |
| `--zenlightbox-overlay-background` | `rgb(40 40 44 / 0.75)` | Background of a button that can lie over the item: arrows, pan pad, retry and play. White on it has at least 3:1 over any picture | #1754 |
| `--zenlightbox-overlay-background-hover` | `rgb(72 72 78 / 0.9)` | The same on hover and focus | #1754 |
| `--zenlightbox-control-radius` | `50%` | Corner radius of a button | #1560 |
| `--zenlightbox-focus-color` | `#fff` | Colour of the focus outline | #1560 |
| `--zenlightbox-focus-width` | `2px` | Width of the focus outline | #1560 |
| `--zenlightbox-focus-offset` | `-4px` | Distance of the focus outline of a button from its edge. It stops before the icon, so on a button of less than 32 pixels it moves out, and the dark face reaches behind it | #1560 |
| `--zenlightbox-duration` | `200ms` | Length of the fades: open, close, controls, class hooks | #1560 |
| `--zenlightbox-easing` | `ease` | Easing of the same fades | #1560 |
| `--zenlightbox-loader-size` | `32px` | Size of the loading indicator | #1564 |
| `--zenlightbox-loader-color` | `var(--zenlightbox-color)` | Colour of the loading indicator | #1564 |
| `--zenlightbox-error-color` | `var(--zenlightbox-color)` | Colour of the error text | #1564 |
| `--zenlightbox-error-border-color` | `rgb(255 255 255 / 0.5)` | Edge of the button in the error state | #1564 |
| `--zenlightbox-counter-color` | `rgb(255 255 255 / 0.7)` | Colour of the counter | #1569 |
| `--zenlightbox-caption-color` | `var(--zenlightbox-color)` | Colour of the caption | #1570 |
| `--zenlightbox-caption-background` | `rgb(12 12 14 / 0.85)` | Background of the caption, also where it lies over an image | #1570, #1752 |
| `--zenlightbox-caption-max-width` | `60ch` | Largest width of the caption | #1570 |
| `--zenlightbox-caption-max-height` | `30vh` | Largest height of the caption before it scrolls | #1570 |
| `--zenlightbox-caption-align` | `center` | `text-align` of the caption | #1570 |
| `--zenlightbox-thumbnail-size` | `56px` | Width and height of a thumbnail | #1573 |
| `--zenlightbox-thumbnail-gap` | `8px` | Space between thumbnails | #1573 |
| `--zenlightbox-thumbnail-radius` | `6px` | Corner radius of a thumbnail | #1573 |
| `--zenlightbox-thumbnail-opacity` | `0.5` | Opacity of thumbnails that are not current | #1573 |
| `--zenlightbox-thumbnail-outline-color` | `#fff` | Outline of the current thumbnail | #1573 |
| `--zenlightbox-idle-opacity` | `0` | Opacity of faded controls, never less than 0.01 | #1585 |
| `--zenlightbox-video-max-width` | `1280px` | Largest width of a video or a player | #1583 |

Five more are written by the script and are not meant for themes:

| Property | On | Meaning | Added by |
| :--- | :--- | :--- | :--- |
| `--zenlightbox-scrollbar-width` | `<html>` | Only with `scrollLock: 'root'` and where a scrollbar has to go; removed at close. `0px` when the browser keeps the place of the bar free, the width of the bar when it does not, as in Safari | #1559 |
| `--zenlightbox-media-ratio` | `.zenlightbox-media` | Aspect ratio from the item's `width` and `height` | #1563 |
| `--zenlightbox-media-width` | `.zenlightbox-media` | The item's `width` in pixels: no image is drawn wider. Both are set only when the item has `width` and `height`, or for an SVG file without a size | #1563 |
| `--zenlightbox-caption-cover` | `.zenlightbox-slide` | How far a long caption reaches over the stage, in pixels. Only on a slide that is no image or shows an error | #1752 |
| `--zenlightbox-view-offset` | dialog | Where the part of the window that is seen begins, from the middle and the top. Only while the page is enlarged with two fingers, like the next two | #2169 |
| `--zenlightbox-view-width` | dialog | Width of that part, in pixels | #2169 |
| `--zenlightbox-view-height` | dialog | Height of that part, in pixels | #2169 |
| `--zenlightbox-dismiss-offset` | dialog | How far the item is pulled down, in pixels | #1633 |
| `--zenlightbox-dismiss-progress` | dialog | The same as a part of the stage height, 0 to 1 | #1633 |
| `--zenlightbox-zoom-scale` | `.zenlightbox-media` | Zoom ratio | #1575 |
| `--zenlightbox-zoom-x` | `.zenlightbox-media` | Horizontal offset | #1575 |
| `--zenlightbox-zoom-y` | `.zenlightbox-media` | Vertical offset | #1575 |

### Layout

- The dialog fills the viewport, or the part that is seen on a page enlarged with two fingers. The stage takes the space that the toolbar, the caption row and the thumbnail row leave, so no control lies over a video or a player.
- **Only the item changes.** Toolbar, arrows and stage keep their place from one item to the next. When any item of the list has a caption, a row of one line is kept for all of them; without a caption in the list there is none. A longer caption grows upwards from the row over an image, up to its largest height. An item of another type, and the message of an error, keep clear of it: their slide is shorter by `--zenlightbox-caption-cover`. (Not by a padding, after which Firefox keeps the old container units.) They stay in the middle of the stage where they are clear of it there. While an image is zoomed the caption has the height of the row and scrolls. In a window lower than 480 pixels the stage of a YouTube or Vimeo player without a caption reaches over the empty row (`has-tight-player`), because a player needs 200 pixels; the arrows stay where they were. Opening or closing the row of thumbnails moves them. The counter is as wide as its longest text.
- **The bar.** The counter stands at the start, the buttons at the end, and the close button follows them in one line, in the tree and in the Tab order too. Between them a press reaches the background. Up to 480 pixels of width the buttons stand without a gap.
- **Faces.** A button in the bar has none at rest: nothing but the background is behind it. One that can lie over the item has `--zenlightbox-overlay-background`, and the caption the ground of the lightbox.
- **A caption that scrolls** fades out where more text follows, by a mask of its box; at the end of the text a larger padding lies there, which its `role` brings. The role goes for the measure, or a text that just fits would go on scrolling. While an image is zoomed the mask leaves one whole line. There is none with forced colours, and none while the box has the focus ring, which it would hide.
- `touch-action` is `none` on the wrapper and with it on the stage, and `pan-y` on the caption. `overscroll-behavior` is `contain` on the dialog and on the caption.
- The dialog is `100dvh` high, and `100vh` where a browser does not know that unit.
- A control at an edge keeps `max( 16px, env( safe-area-inset-… ) )` from it. At the side it takes the larger of the left and the right inset, so one rule holds in both directions.
- Every control is in one list of selectors in `core.css`: `zenlightbox-button`, `zenlightbox-close`, `zenlightbox-arrow`, `zenlightbox-pan-button`, `zenlightbox-error-retry` and `zenlightbox-thumbnail`. The rule sets size, colours, corner radius and states, and what a plain rule of a theme for `button`, `svg` or `path` could use to hide, move or stretch one. A new control joins the list and brings its place only.
- A theme that insists with `button { … !important }` changes colours, padding, corner radius and size of the controls. Only the focus ring has `!important` itself, and its colour among forced colours.
- The dialog takes over the font, the font weight and the direction of the page, but not what the page sets for its own text: capitals, letter and word spacing, alignment, indent, shadow, italics, line breaks and the pointer.
- In a window of 480 pixels of width or less a thumbnail is 48 pixels at most, and never below 24.
- The focus ring of a thumbnail stands outside it on a dark band, because its face is a picture.
- **Less motion.** Every `transition`, `animation` and smooth scroll of the package is inside `@media (prefers-reduced-motion: no-preference)`. `styles.spec.ts` fails when one stands outside. What has a `transition` there also has `transition: none` outside, or one that runs would go on to its end when the visitor turns the setting on. Only the track has none: the engine waits for the end of its move, which takes the rest of its time. The script asks at the moment of an action. A move it starts is not animated, and opening and closing wait for no animation, also not for one of the page. The engine keeps the time it got at open: when the setting changes while the lightbox is open, the end of a drag still takes the old time.
- **Forced colours.** The rules in `core.css` find every `button` of the library by its class prefix, so a new control needs none: it gets an opaque `ButtonFace`, an edge in `ButtonText` and a ring in `Highlight`. A disabled one has a dashed edge, one with `aria-pressed="true"` a bar under its icon, and one with `aria-current="true"` a thick edge; the last is for a control with a fixed size. A module writes rules of its own only for what it draws with a background, such as the play mark, or for text that lies on a picture. Only system colours are used there.
- Only `src/core/preferences.ts` asks the browser about media features.
- At 320 pixels wide and at a text size of 200 % the toolbar wraps and nothing leaves the viewport.
- `core.css` holds all the layout a stage needs. The lightbox works on a page that does not load the stylesheet of the slide engine.
- `src/styles/index.css` imports the other files: `tokens.css` has the custom properties, `core.css` the dialog and its controls, and each module brings its own file.

### The page behind

A modal dialog stops clicks and focus on the page behind, but not its scroll. `src/core/scroll.ts` and the stylesheet stop that.

- **Wheel and keys:** the dialog cancels a `wheel` event, and a `keydown` of Space, Page Up, Page Down, Home, End or an arrow, unless something in the dialog can still scroll that way. One that is `overflow: hidden` or `clip` does not count.
- **Keys that are left alone:** all of them in a text field, a list, a player or editable text; all but Space on a slider; Space on a button or a checkbox; Space and the arrows on a radio button; left and right with Alt, Ctrl or Cmd, which go back in the history or to another tab.
- **Keys while nothing has focus:** they go to `<body>` and never pass the dialog. A listener on `<html>` cancels the same keys there, unless another modal dialog lies above. A key that goes to an element of the page is never touched.
- **Middle button:** a press on the dialog is cancelled, because it starts a scroll that follows the mouse, unless something under it can scroll.
- **Wheel with Ctrl** is the zoom of the browser, and how it tells a pinch on a trackpad. The core leaves it alone. The module `zoom` takes it, and the pinch events of Safari, over an image that can zoom and nowhere else: a visitor keeps the zoom of the browser where the lightbox offers none.
- **Touch:** `touch-action: none`, so neither one finger nor two move or zoom the page.
- **A drag that starts on the background** is cancelled: Safari scrolls the page when it passes the edge of the window.
- **No event but `keydown` is stopped.** A script of the page still gets each of the others.

`scrollLock: 'root'` adds `overflow: hidden` on `<html>`, or on `<body>` where the window takes its overflow from there: when `<html>` is `visible`, `<body>` has `auto`, `scroll` or `hidden`, and neither has a containment, also one through `container-type` or `content-visibility`. With the rule on `<html>` such a body would become a scroller of its own. One as high as the window would then lose the place on the page, and a sticky element would let go. A theme that insists on another overflow of the body with `!important` may keep the scroll of the window, and the place stays. The place of the scrollbar stays free through `scrollbar-gutter: stable`, and in Safari, which gives that place away, through `padding-inline-end`. Lightboxes that are open are counted, and the last one frees the root. An attribute that was not there before is gone afterwards. On paper the rules do not apply. The page is never scrolled by the library.

Limits of `contain`, the default:

- A classic scrollbar stays visible beside the dialog and can be dragged with the mouse.
- A script of the page that listens for `wheel` and scrolls on its own goes on when it does not look at `defaultPrevented`, or when it listens before the dialog does (`capture`). `root` does not stop `scrollTo()` either.
- A field or a player that does nothing with a key passes it on to the page. Version 1 builds no field.
- A touch that began before the lightbox opened goes on scrolling to its end. `root` ends it.
- The wheel over the scrollbar of the page scrolls it.
- Firefox on a Mac scrolls the page with Ctrl and the wheel, except over an image that can zoom.

Limits of `root`:

- In Safari, and only where it draws a classic scrollbar, an element fixed to the viewport grows by the width of the bar. With `dir="rtl"` on `<body>` instead of `<html>` the content moves by that width, and a `padding` of the theme on the end side of `<html>` is replaced.
- In that Safari, a `transition` on every element, or a centred `max-width` on `<html>`, moves the content.
- In Chrome and Firefox the free place of the scrollbar shows as a strip beside the dark layer.
- In Chrome a block of `100vw` loses the width of the scrollbar. When it has a fixed ratio, what is below it moves up a little.
- An element fixed to the bottom drops by the height of a horizontal scrollbar.
- When a script moved the dialog with `moveBefore()` and then removes it, the page stays locked until the next call of a method.
- A page that replaces `<html>` or calls `document.write()` loses the lock.
- Two copies of the library on one page count apart.

In both modes Safari scrolls the page to the element that had focus, when that is out of view and the lightbox closes in the same task in which it opened.

## Rules

Every rule has a proof: a check that fails when the rule is broken. A pull request that cannot keep a rule changes this section first, with an entry in the decision log.

### Safety

| Rule | How it is kept | Proof |
| :--- | :--- | :--- |
| Text only | A string from outside reaches the page through `setText()`, which sets `textContent`, or as the value of an attribute on a fixed list. A caption that looks like markup becomes one text node. An element is used as it is only when the caller's code hands it over | Lint and build check #1549; unit tests #1557, #1570 |
| One address validator | `safeUrl()` checks every media address, and only the text it returns is used. `safeSrcset()` checks each address of a list | Table test #1554; random input #1596 |
| No link in version 1 | The library creates no `<a>` element | Type of `createElement()`, #1557 |
| Video players after a press | A frame is created only in the handler of a click on the play button, from a checked ID and constants. Before it nothing is requested from a video host: no thumbnail, no script, no early connection | Unit and browser tests #1587, #1588; request count #1595 |
| No storage | No cookie, no local or session storage, no database, no cache | Lint and build check #1549; counts before and after a full run #1595 |
| No request of its own | No telemetry and no fetch. The only requests are the loads of the media elements and, after a press, one player | Lint and build check #1549; request count #1595 |
| Options by known keys | A reader loops over its own list of keys, never over the keys of its input, and copies an own property that passes its check into an object without a prototype. Nothing is merged recursively | Unit tests #1553; random input #1596 |
| Content cannot configure | An attribute gives item fields only. No option, function, element, `blob:` or `data:` address comes from an attribute, and nothing is read from a global, the page address or storage. The one global that is read is the constructor of the slide engine | Unit tests #1553, #1555, #1572 |
| Styles in the stylesheet | No style element, no `style` attribute and no rule from script. Script sets custom properties only | Lint and build check #1549, except for the last sentence, which review keeps; strict page #1594 |
| Strict policies | The library runs under the policy below, with Trusted Types and without a Trusted Types policy of its own | Browser test #1594 |
| Limits | Lists, texts and numbers are capped, a load times out, and a wrong number leaves the state unchanged | Unit tests #1554, #1555, #1564, #1575; large galleries #1600 |
| Hostile pages | The real `<html>` and `<body>` and the base address are read through the prototype getters, so an element named `body` or `baseURI` cannot stand in for them | Unit tests #1554, #1557, #1559; browser test #1597 |
| Content is data | A group name, a type or an index from content is compared through a `Map` or with a fixed list. It is never joined into a selector, a class, an `id` or a property name | Unit tests #1555, #1572 |
| Nothing left behind | One `AbortController` per open; every listener, timer, frame request and observer ends at close | Leak check of the unit tests #1566; browser tests #1557, #1598, #1600 |

The policy of the strict demo page:

```
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self';
frame-src https://www.youtube-nocookie.com https://player.vimeo.com;
connect-src 'none'; base-uri 'none';
require-trusted-types-for 'script'; trusted-types 'none'
```

#### Addresses

`safeUrl( value, purpose, { allowLocal } )` in `src/core/url.ts` never throws. It returns the normalised address, or null. In order:

1. The value is a string.
2. Trimmed, it has 1 to 2,048 characters. The address that comes out has no more either: encoding can make it longer, and a caller may check it a second time.
3. `new URL()` parses it against the base address of the page. A user name and a password in that base address are left out.
4. The protocol is on the list for the purpose.
5. It has no user name and no password.

| Purpose | Allowed | Also with `allowLocalSources`, for items from code |
| :--- | :--- | :--- |
| `image`, `thumb`, `poster` | `http:`, `https:` | `blob:`, and `data:` of the media types `image/png`, `image/jpeg`, `image/gif`, `image/webp`, `image/avif` |
| `video` | `http:`, `https:` | `blob:` |
| `track` | `http:`, `https:`; the item reader also requires the page's own origin | nothing more |

- The raw text is never tested with a pattern. The media type of a `data:` address is read from the parsed address and must equal one of the five, so an SVG `data:` address is never accepted. One without a comma has no data and is rejected.
- `safeSrcset()` splits a list the way the HTML specification does, so a comma inside an address does not end it. A width matches `^[1-9]\d{0,4}w$` and a density `^\d+(\.\d+)?x$`. A density is at least 0.1, because near 0 a browser draws an image millions of pixels wide, and it is no longer than 20 characters. A list has at most 32 candidates. One bad part drops the list. Commas too many are no bad part, as in a browser.
- `allowLocal` counts only as an own key with the value `true`.
- A rejected address sets nothing, and the item shows the error state.

#### Video hosts

`parseVideoUrl()` requires `http:` or `https:` and a host name that equals one of these. It never looks for a part of a host name.

| Provider | Hosts | Address shapes | ID |
| :--- | :--- | :--- | :--- |
| YouTube | `youtube.com`, `www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `youtu.be`, `youtube-nocookie.com`, `www.youtube-nocookie.com` | `/watch?v=ID`, `/embed/ID`, `/shorts/ID`, `/live/ID`, `/v/ID`, and `youtu.be/ID` | `^[A-Za-z0-9_-]{11}$` |
| Vimeo | `vimeo.com`, `www.vimeo.com`, `player.vimeo.com` | `/ID`, `/video/ID`, `/manage/videos/ID`, `/channels/{name}/ID`, `/groups/{name}/videos/ID`, `/ondemand/{name}/ID`, `/showcase/{number}/video/ID`, `/album/{number}/video/ID`; the hash from `?h=`, else from the path part after the ID | ID `^[0-9]{1,12}$`, hash `^[0-9a-f]{6,16}$` |

- The address has to be absolute, at most `MAX_URL_LENGTH` characters after a trim, and without a user name, a password and a port. Any other shape gives null.
- An empty `?h=` counts as none. One that is not empty and is no hash makes the address null. A path part after the ID that is no hash is ignored.
- `videoseries` and `live_stream` are no IDs, although they have the length of one: YouTube's player takes them for a playlist and for the live stream of a channel.
- The answer holds the provider, the ID and the hash. A start time, a playlist and everything else in the address is ignored.

The player address is built from constants and the checked ID. Nothing of the original address is carried over.

| Provider | Player address | Parameters |
| :--- | :--- | :--- |
| YouTube | `https://www.youtube-nocookie.com/embed/{id}` | `autoplay=1`, `playsinline=1`, `rel=0`, and `start` when the item has one |
| Vimeo | `https://player.vimeo.com/video/{id}` | `autoplay=1`, `dnt=1`, and `h` when the item has a hash |

The frame has a `title`, a fixed `allow` list (`autoplay; encrypted-media; picture-in-picture; fullscreen`), `allowfullscreen` and `referrerpolicy="strict-origin-when-cross-origin"`. It has no `name`. No script of a video host is loaded and no messages are exchanged with the frame, so a player that is blocked cannot be noticed.

#### Limits

| Constant in `src/core/constants.ts` | Value | Effect | Added by |
| :--- | :--- | :--- | :--- |
| `MAX_URL_LENGTH` | 2048 | A longer address is rejected | #1554 |
| `MAX_SRCSET_CANDIDATES` | 32 | A longer `srcset` is dropped | #1554 |
| `MAX_ITEMS` | 2000 | Further items are dropped with one warning | #1555 |
| `MAX_CAPTION_LENGTH` | 5000 | Longer text is cut | #1555 |
| `MAX_ALT_LENGTH` | 1000 | Longer text is cut | #1555 |
| `MAX_LABEL_LENGTH` | 300 | A longer label gives the default | #1555 |
| `MAX_SIZES_LENGTH` | 500 | A longer `sizes` is dropped | #1555 |
| `MIN_SLIDESHOW_INTERVAL` | 1000 | Lowest `slideshowInterval`, in ms | #1555 |
| `LOADER_DELAY` | 300 | Time before the loading indicator shows, in ms | #1555 |
| `CLOSE_TIMEOUT` | 1000 | Longest wait for the closing animation, in ms | #1557 |
| `ANNOUNCE_DELAY` | 150 | Delay of a message to the live region, in ms | #1569 |
| `THUMBNAIL_WINDOW` | 30 | Thumbnail buttons on each side of the current one | #1573 |
| `THUMBNAILS_MIN_HEIGHT` | 480 | Below this viewport height the row starts hidden | #1574 |
| `PAN_STEP` | 80 | Pixels per pan button or arrow key press | #1576 |
| `WHEEL_ZOOM_RATE` | 0.002 | Wheel | #1577 |
| `PINCH_ZOOM_RATE` | 0.01 | Trackpad pinch | #1577 |
| `PINCH_MIN_DISTANCE` | 10 | Two fingers that land closer than this start no pinch, in CSS pixels | #1579 |
| `TAP_MAX_MS` | 300 | A finger that is longer on the image is no tap, in ms | #1581 |
| `TAP_SLOP` | 10 | Nor is one that moves this far, in CSS pixels | #1581 |
| `DOUBLE_TAP_MS` | 300 | Longest time from the end of one tap to the start of the next, in ms | #1581 |
| `DOUBLE_TAP_DISTANCE` | 30 | Longest way between the two, in CSS pixels | #1581 |
| `PAN_SLOP` | 5 | Way of a pointer on a zoomed image after which it is no press any more, in CSS pixels | #1580 |
| `GLIDE_MIN_SPEED` | 0.3 | A slower pan does not glide, in CSS pixels per ms | #1580 |
| `GLIDE_FRICTION` | 0.95 | What is left of the speed of a glide after each sixtieth of a second | #1580 |
| `ZOOM_SETTLE_DELAY` | 150 | End of a wheel or trackpad gesture, in ms | #1577 |
| `MAX_VIDEO_SOURCES` | 8 | Files of one video item | #1583 |
| `MAX_VIDEO_TRACKS` | 16 | Tracks of one video item | #1583 |

#### Forbidden code

Two gates (#1549) fail on these: the lint of `src/`, and `scripts/check-build.mjs`, which reads every file in `dist/`. Both match whole names and call forms, so a word inside a label does not trip them.

They stop a mistake, not somebody who hides a call on purpose. What neither can see is listed below the table.

| Group | Forbidden |
| :--- | :--- |
| Markup from strings | `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `document.writeln`, `DOMParser`, `createContextualFragment`, `srcdoc`, `setHTML`, `setHTMLUnsafe`, `parseHTML`, `parseHTMLUnsafe`, `execCommand`, `XSLTProcessor` |
| Code from strings | `eval`, `new Function`, `Function()`, `constructor( '…' )`, a string given to `setTimeout` or `setInterval`, `javascript:`, an event handler attribute such as `setAttribute( 'onclick', … )` |
| Styles from script | `createElement( 'style' )`, `createElement( 'link' )`, `setAttribute( 'style', … )`, `element.style = …`, `cssText`, `insertRule`, `adoptedStyleSheets`, `document.styleSheets`, `CSSStyleSheet`, `attributeStyleMap` |
| Scripts from script | `createElement( 'script' )`, dynamic `import()`, `importScripts`, `Worker`, `SharedWorker`, `serviceWorker`, `document.currentScript`, `import.meta` |
| Storage | `document.cookie`, `cookieStore`, `localStorage`, `sessionStorage`, `indexedDB`, `caches`, `getDirectory`, `requestStorageAccess` |
| Requests | `fetch`, `fetchLater`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `WebTransport`, `RTCPeerConnection` |
| Messages and history | `postMessage`, `addEventListener( 'message', … )`, `onmessage`, `BroadcastChannel`, `history.pushState`, `history.replaceState`, `location.hash` |
| Trusted Types | `trustedTypes`, `createPolicy` |
| Imports | `swiper`, `@wordpress/…`, an import alias of the plugin |
| Names | `gslider`, and the name of the vendored lightbox script. `swiper-` in `dist/index.js` and `dist/zenlightbox.min.js`, and any `swiper` in `dist/index.d.ts` |
| Addresses | Any literal with `http://`, `https://`, `ws://`, `wss://` or `ftp://`, or that starts with `//host`, except `https://www.youtube-nocookie.com`, `https://player.vimeo.com` and `http://www.w3.org/2000/svg` |

- Version 1 has no exception. A later issue that needs one names the exact files in both gates (a block in `eslint.config.mjs`, an entry in `EXCEPTIONS` of `scripts/check-build.mjs`) and records it here. A comment that switches a rule off has no effect in `src/`.
- `createElementNS()` and `setAttributeNS()` count like the forms without a namespace, and tag and attribute names count in any letter case.
- The second gate also reads the source maps, which hold `src/` with its comments. So a comment in `src/` names nothing from the table and holds no address. The message says when a finding is in a map, with the source file and line.
- The words `write`, `eval`, `Worker`, `cookie`, `caches` and `fetch` count as a member, a key, a call or a whole string, not inside a sentence. The other names count everywhere.
- Neither gate follows a value. Not found are: a name that is put together while the script runs; a tag, attribute or event name that reaches the call through a variable or a helper, such as `const type = 'message'`, except for `style` and `script`, which the lint refuses as a string; a variable that holds a text and is given to a timer; a `style` key handed to `Object.assign()`; the hash read out of `location.href`; and a request that a media element makes for its address. The strict page (#1594) and the counts of requests and storage (#1595) test what happens in a browser.
- A direct write such as `element.style.color = …` is not found either. It is no `style` attribute in the eyes of a content security policy, and an engine works that way.
- The plugin's own test (#1548) adds what only the plugin can check: every import in `src/` is relative and stays inside `src/`, no file of the package reaches outside it, and no line of `src/` holds a block name.

### Accessibility

| Rule | How it is kept | Proof |
| :--- | :--- | :--- |
| A named modal dialog | A native `<dialog>` opened with `showModal()`, named by the label `dialog`. The browser keeps the page behind inert | Browser tests #1557; scan #1592 |
| Focus in and back | Focus goes to the dialog at open and to the opener at close, see [Focus](#focus) | Unit and browser tests #1558 |
| Only the current slide can be reached | Every other slide has `inert` and `aria-hidden="true"` | #1561, #1592 |
| Real buttons of 44 pixels | Each control is a `<button type="button">` with a name and measures at least 44 by 44 CSS pixels | Styles #1560; measured in #1593 |
| A button or key for every gesture | A swipe has the arrows and the arrow keys, a pinch has the zoom buttons and keys, a drag of a zoomed image has the pan buttons and arrow keys. Escape and the close button close | #1565, #1576, #1592 |
| Single-character keys can be switched off | Option `shortcuts` | Unit tests #1576 |
| One polite live region | `.zenlightbox-live` is the only one. It is empty at open and says one sentence per change. No other element has `aria-live` or a role of status, alert or log | Unit and browser tests #1569; scan #1592 |
| Reduced motion | No animated move, no fade and no automatic start of the slideshow | Browser tests #1591 |
| Forced colours | Every control, the focus ring and the current thumbnail can be seen | Browser tests #1591 |
| Labels from the caller | Every text is a [label](#labels). An empty or wrong value gives the English default, so no control loses its name | Unit tests #1556 |
| Right-to-left | `dir` comes from the option or the page. The stylesheet uses logical properties, the arrow keys follow the direction on the screen, and the engine is told | Unit and browser tests #1590 |
| Large text and small screens | Text at 200 % and a view 320 pixels wide | Browser tests #1593 |
| Contrast | Text and controls meet the WCAG AA ratios over a light and a dark image | Contrast test #1592 |
| Checked by people | Phones and screen readers, with a list and a dated log | #1605, #1606 |

## Naming

| Thing | Name |
| :--- | :--- |
| Display name | ZenLightbox |
| npm package | `zenlightbox`, unscoped and without a hyphen |
| Folder | `packages/zenlightbox/` |
| Global of the classic script | `ZenLightbox`, one frozen object |
| Built files for a page without a build step | `zenlightbox.min.js`, `zenlightbox.min.css` |
| Class of the dialog, prefix of classes | `.zenlightbox`, `zenlightbox-…` |
| Variants of one element | `zenlightbox-…--…`, for example `zenlightbox-arrow--next` |
| State classes | `is-…` and `has-…`, only on an element that also has a `zenlightbox` class |
| Attribute, prefix of attributes | `data-zenlightbox`, `data-zenlightbox-…` |
| Prefix of custom properties | `--zenlightbox-…` |
| Prefix of the main public types | `ZenLightbox…` |
| First npm version | `0.1.0` |
| Git tag of a release | `zenlightbox-vX.Y.Z` |
| Scope of commits and pull request titles | `zenlightbox` |

| Kind of name | Case |
| :--- | :--- |
| Options, methods, label keys, item fields, icon names | lower camel case: `slideDuration`, `goTo`, `zoomLevel` |
| Events | one lower-case word: `beforeopen` |
| Classes, attributes, custom properties, toolbar button IDs | kebab-case: `zoom-in` |
| Modules | one lower-case word, the same for the file, the export and the option key |
| Types | upper camel case |
| Constants | upper case with underscores |

What a public name never contains:

- a Swiper parameter, event or class name, or the word "swiper" outside the three places of [The Swiper engine](#the-swiper-engine);
- the name of a block, `gslider` or `wp`;
- a name that another lightbox is known by.

A few short words, such as `loop`, `on` and `update`, are also used by other libraries. They are the plain English word for the thing and were chosen for that reason alone.

## Licence and independence

ZenLightbox is released under the MIT licence. #1546 adds the file `LICENSE` with the standard text and this line:

```
Copyright (c) 2026 Noruzzaman (https://github.com/noruzzamans)
```

The plugin in whose repository the library lives stays under GPL-2.0-or-later. The two licences are compatible.

ZenLightbox is an independent implementation. Its authors have had no access to the source code of any commercial lightbox product, and no code, text, artwork or styles were taken from any other lightbox.

The icons are drawn for this project.

## Decision log

"Settled" means decided by the maintainer. "Followed" means that the issues are written to this choice; changing it means editing the issues named. "Open" means that the plan is written down and the answer is still to come.

| Date | Decision | Reason | Alternative | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-25 | The licence is MIT, with the line above | Free to use in any project, and compatible with the licence of the plugin | GPL-2.0-or-later, like the plugin | Settled |
| 2026-12-25 | The browser floor is Chrome and Edge 110, Firefox 112, Safari 16.4 | Firefox 112 is the first version with `inert`, which keeps Tab out of the slides that are not current | Firefox 110, with a script that keeps Tab out | Settled |
| 2026-12-25 | The npm name is `zenlightbox` | The registry had no package of that name on this day | A name with a scope | Followed |
| 2026-12-25 | An event name is one lower-case word: `beforeopen` | The events of the browser are written like that, and there is no doubt about the case | `beforeOpen`, `before-open` | Followed, #1552 |
| 2026-12-25 | A listener receives one event object | `preventDefault()` is known to everyone, and a field can be added to `detail` without breaking a listener | Positional arguments, and `return false` to cancel | Followed, #1552 |
| 2026-12-25 | A feature is turned on by a flat option key | One flat list of known keys can be checked key by key, and nothing has to be merged | An object of options per feature | Followed, #1553, #1566 |
| 2026-12-25 | Feature files are called modules | They are ES modules and are imported as such | "Plugins", which has another meaning on a WordPress site; "extensions" | Followed, #1566 |
| 2026-12-25 | The global holds the same names as the module exports | One set of documents serves both builds, and an example can move from one to the other | A global that is itself the function | Followed, #1546 |
| 2026-12-25 | The word "swiper" is public in three places only | The engine can be replaced without a change of any other name | Options that pass through to the slide engine | Followed, #1562 |
| 2026-12-25 | A native modal `<dialog>` with a replaceable stage engine | The browser gives the top layer, the inert page and Escape. The engine starts with a slider that sites already load, and can change later | A `div` with a script for focus and stacking; a track of its own from the first day | Followed, #1557, #1561 |
| 2026-12-25 | Swiper is an optional peer dependency from 14 on, and its constructor is handed over | One copy on the page, nothing bundled twice, and no import in the package | A dependency; a bundled copy | Followed, #1546, #1562 |
| 2026-12-25 | A module is set up at every open and taken down at every close | Nothing is left on the page while the lightbox is closed | Set-up once per instance | Followed, #1566 |
| 2026-12-25 | The classic script starts with all nine modules and the Swiper engine; the module build starts with none | A page without a build step works with one call, and a bundler takes only what is imported | The same defaults in both | Followed, #1562, #1567 |
| 2026-12-25 | The close button stands alone and cannot be removed | A visitor can always leave | A toolbar button like the others | Followed, #1557 |
| 2026-12-25 | Escape, a click on the background and the arrow keys work by default, `loop` is on, and focus returns to the opener | What visitors expect of a gallery and what the vendored lightbox script does; the focus return follows the dialog pattern | `loop` off; focus to the item shown last | Followed, #1557, #1558, #1565 |
| 2026-12-25 | No option comes from an attribute | Text that an author can write must not configure the script | An attribute with JSON | Followed, #1572 |
| 2026-12-25 | Two links of a group with one address are one item | A looping slider copies its slides | Every link is an item | Followed, #1572 |
| 2026-12-25 | Unit tests run in Vitest with jsdom, bans in ESLint, browser tests in Playwright, random input with `fast-check` | See [Tools](#tools) | The plugin's own test and lint set-up, which would tie the package to the repository | Followed, #1546, #1549, #1550, #1596 |
| 2026-12-25 | No CommonJS build | See [Build outputs](#build-outputs) | Both formats | Followed, #1546 |
| 2026-12-25 | TypeScript stays on 6.0 (`~6.0.3`) | The TypeScript parser that the lint of #1549 needs supports versions below 6.1, and the README test of #1608 needs the compiler interface that version 7 no longer has under the same import | Version 7, once the parser supports it | Followed, #1546 |
| 2026-12-25 | The two gates share one list of names, and the build check is a text search | A name added once counts in both. The lint reads code and sees what stands in a file; the search sees what the minifier put together and what the build added. It has no parser and takes a few milliseconds | A parser for the built files; two lists, which would drift apart | Followed, #1549 |
| 2026-12-25 | The lint also covers `scripts/` and `demo/`, with the recommended rules only | They are code that people run. The bans are for `src/`: a script has to read files, and the server has to listen | `src/` and `tests/` only | Followed, #1550 |
| 2026-12-25 | Swiper is also a development dependency, at exactly 14.5.0 | The demo pages and browser tests run with the version that the plugin ships. No test compares the two files, because no path may leave the package | A range; a copy of the file; the plugin's own file | Followed, #1550 |
| 2026-12-25 | The type of `detail` is read-only, like the object itself | A write fails while the page runs, so the type check should find it first | The plain type, as this record had it | Followed, #1552 |
| 2026-12-25 | `OptionSpec` is one form per type | A boolean option with a number as its default is then a type error | One interface with `boolean \| number`, as this record had it | Followed, #1553 |
| 2026-12-25 | An entry of the option table is an object with named fields | The reference of #1608 and the random test of #1596 read type, default and range from it. With all 38 planned keys it costs about 60 bytes more with gzip than a list without names | A list such as `[ 'n', 300, 0, 2000 ]` | Followed, #1553 |
| 2026-12-25 | The address that comes out has the same limit as the one that comes in | `setUrl()` checks an address that the item reader has already accepted, and must not refuse it | A limit for the text that comes in only | Followed, #1554 |
| 2026-12-25 | A density under 0.1, a width of more than five digits and a descriptor of more than 20 characters drop a `srcset` | See [Addresses](#addresses). A density of 0.000001 made an image of 320 pixels 33,554,431 wide, and a width of 19 digits made it 0 | The pattern alone | Followed, #1554 |
| 2026-12-25 | The list of items is an array, and a list of nodes is refused | An array is what the type says, and one check answers it. A page that has links uses `bindGallery` | Any object with a `length` | Followed, #1555 |
| 2026-12-25 | A `type` that is refused makes the item invalid; only a missing one is found from the address | The caller asked for something the library does not have. To show it as an image would hide the mistake | Find the type in both cases | Followed, #1555 |
| 2026-12-25 | A label function is wrapped when the labels are read | It cannot throw where a text is shown, and the wrapper knows the English default, so no caller of `formatLabel` has to pass one | A fourth argument with the default | Followed, #1556 |
| 2026-12-25 | An empty `lang` on the page ends the search | HTML gives it the meaning "not known" | Go on to the next ancestor | Followed, #1556 |
| 2026-12-25 | `isOpen` stays true during the closing fade | The dialog is on the screen and the page behind is inert until it is gone | False from `close()` on | Followed, #1557 |
| 2026-12-25 | Every selector of the stylesheet has two parts, such as `.zenlightbox .zenlightbox-close`, and the dialog sets each property that could hide or move it | Rules of themes such as `dialog[open] { display: flex }` or `div { z-index: 1 }` left a modal dialog that nobody could see or close. `button:hover` gave the controls the colours of the theme | One class for each selector | Followed, #1557 |
| 2026-12-25 | A page that hides every dialog gets no lightbox | A modal dialog that nobody sees would block the page. `open()` returns false, so a link opens its file | Open all the same | Followed, #1557 |
| 2026-12-25 | Both fades are one transition of the wrapper | A close amid the fade in goes on from what is on the screen. With keyframes for the fade in, Chrome and Firefox removed the dialog without a fade | Keyframes | Followed, #1557 |
| 2026-12-25 | Focus that a script or the visitor moved during the close stays there | They know better than the library where the visitor goes on | Focus the opener in any case | Followed, #1558 |
| 2026-12-25 | The browser decides whether the opener shows a focus ring after the close | Each one goes by the last input: none after the mouse. The option `focusVisible` changed nothing in Chrome and Firefox, and in WebKit only turned the ring on | `focus( { focusVisible } )` | Followed, #1558 |
| 2026-12-25 | An observer notices a dialog that the page took away | With `scrollLock: 'root'` the page would stay locked until the next call | `close` with the next call only | Decided, #1559 |
| 2026-12-25 | The root lock keeps the place of the scrollbar with `scrollbar-gutter`, and with a padding only where that gives the place away | The gutter also holds elements fixed to the viewport | The padding everywhere | Decided, #1559 |
| 2026-12-25 | The root lock hides the overflow of the body where the window takes it from there | The page keeps its place, a sticky element stays, and a theme with `!important` cannot make the page jump | `overflow: visible` on the body: such a theme wins, and the page goes back to the top | Decided, #1559 |
| 2026-12-25 | One key listener outside the dialog, on `<html>` | A key without focus goes to the body and scrolled the page. It acts only then, and only while no other modal dialog lies above | Bringing focus back: that is #1565, and a key may come before it | Decided, #1559 |
| 2026-12-25 | That padding is on the logical end side | Safari draws the scrollbar of a right-to-left page on the left | `padding-right` | Decided, #1559 |
| 2026-12-25 | The defaults of the custom properties are on `:where(.zenlightbox)` | A page wins with one class, also when its stylesheet is loaded first | On `.zenlightbox`: the order of the files decides | Decided, #1560 |
| 2026-12-25 | The dialog shows its focus ring only when the opener, or what has focus, had one | Safari draws a ring around the whole window after a click | The choice of the browser alone; no ring at all | Decided, #1560 |
| 2026-12-25 | Lengths and colours of the controls are registered with `@property` | A typing error, such as a number without a unit, made the icon invisible, the button 2 pixels wide or the focus ring vanish. Now it counts as the default. It costs about 150 bytes compressed, and the rules stay as they are | A second, fixed value in each rule: more rules, and it covers fewer mistakes, but Firefox 112 to 127 too | Decided, #1560 |
| 2026-12-25 | `!important` on the outline of the focus ring, and nowhere else | Many themes remove every outline with it, and a visitor with a keyboard would not see where they are | None: the ring is gone there | Decided, #1560 |
| 2026-12-25 | The dialog resets the text styles that a page sets for its own text, but not font, weight, direction or language | Capitals, wide letters or a hidden pointer of the page are not meant for the lightbox; the others are the choice of the site or belong to the language | No reset; `all: initial` | Decided, #1560 |
| 2026-12-25 | `className` drops names that start with `is-`, `has-` or `zenlightbox` | They are the states and parts of the library: `is-open` from a site would take the fade away | Any name | Decided, #1560 |
| 2026-12-25 | A theme that sets buttons with `!important` changes the controls | Of 29 installed themes one stretches the close button and one gives it other colours; none hides it. Fighting it would take `!important` in every rule, also from a site that wants its own look | `!important` on size and colours | Decided, #1560 |
| 2026-12-25 | The dialog stops every `keydown`, also one it does not use | A slider of the page may listen on the document and does not ask where focus is | Stopping only the keys that are used: PageDown would still move the slider | Decided, #1565 |
| 2026-12-25 | An arrow or End that does nothing at an end without `loop` is cancelled all the same | It would scroll the page behind | Leaving it to the browser | Decided, #1565 |
| 2026-12-25 | `goTo()` between the two ends of a looping list follows the indexes | The engine moves through the list there; only a drag goes round | The short way for every change | Decided, #1586 |
| 2026-12-25 | The click for `beforeopen` goes through an internal function of the core | `open()` gets no key that a page could set to a wrong event | A hidden option of `open()` | Decided, #1572 |
| 2026-12-25 | The thumbnail row jumps to the current item when the buttons before it changed, and scrolls smoothly otherwise | In Chrome a smooth scroll whose start is corrected while it runs ends in the wrong place, seen with quick key presses in a list of 300 | A correction of the offset before each smooth scroll | Decided, #1573 |
| 2026-12-25 | `slideshowAutoStart` does nothing when the last item opens without `loop` | The visitor chose that item, and play would lead back to the first at once | Starting from the first item | Decided, #1584 |
| 2026-12-25 | Focus that returns with the window does not stop the slideshow | The browser reports it like an arrival, and the hidden hold says that the slideshow goes on | Stopping at every change of the tab | Decided, #1584 |
| 2026-12-25 | In a window lower than 480 pixels the thumbnail row is hidden while a YouTube or Vimeo player is shown, and its button is disabled | A player is at least 200 pixels high, and with the row the stage of a phone held sideways has 180: 36 pixels were cut off | A row that lies over the player | Decided, #1574 |
| 2026-12-25 | The play mark of a thumbnail is a triangle on a dark disc | White alone cannot be seen on a light picture | A triangle with a shadow | Decided, #1574 |
| 2026-12-25 | A key press makes the visitor a keyboard user until the next press of a pointer, and focus on a control then holds the fade off | `:focus-visible` can stay false on a button that was clicked and is then used with the keyboard | `:focus-visible` alone | Decided, #1585 |
| 2026-12-25 | Touch zoom takes route A or route B | Only a run on real phones can tell | Version 1 without touch zoom | Open, #1551 |
| 2026-12-25 | `--zenlightbox-font-size` is `max(0.875rem, 0.875em)` | With `rem` alone the text is 8.75 pixels in a theme that sets the root to 62.5 % and the body back to 16 pixels. With `em` alone it does not follow a visitor who asks for larger text when the theme sets the body in pixels. The larger of the two is right in both | `0.875rem`, `0.875em` | Decided, #1560 |
| 2026-12-25 | Among forced colours a pressed button has a bar, not a wider outline | The focus ring is an outline too: a button that is pressed and has focus would lose one of the two. A wider border would move its neighbours | A wider outline | Decided, #1591 |
| 2026-12-25 | The focus outline stays white and is drawn 4 pixels inside the button | Over a white image an outline outside the button is 1:1 against it, and at the edge only its inner side can be seen. At -4 pixels it has 12.6:1 on both sides | A second outline colour, which adds a custom property | Decided, #1560 |
| 2026-12-25 | The stage keeps a height of at least 120 pixels | A proposal; nobody has measured it | A lower number; a lower caption on small screens | Open, #1593 |
| 2026-12-25 | A long caption lies over the lower edge of an image | With the space that the caption left, the image, the arrows and the stage jumped with every caption | A row as high as the longest caption of the list, which makes every image smaller for one text | Decided, #1752 |
| 2026-12-25 | The buttons of the bar have no face, and those that can lie over the item have one | Black discs are heavier than the picture. In the bar nothing is behind an icon but the ground | A face on every button; none at all, which cannot be seen on a white picture | Decided, #1754 |
| 2026-12-25 | The slideshow is off by default and changes every 4 seconds | Nothing moves before the visitor asks for it | On; another interval | Open, #1582 |
| 2026-12-25 | The slideshow waits while the mouse is over the stage | A visitor who points at an image looks at it | Wait only over a control; no wait | Decided, #1584 |
| 2026-12-25 | `video` and `embed` are on by default | An item of that type should show without another option | Off | Open, #1583, #1588 |
| 2026-12-25 | A Vimeo address is read by a list of shapes | Showcase and album addresses give the right video. The shapes are the ones in Vimeo's oEmbed documentation, with `/ondemand/`, and `/showcase/`, today's name of an album, and `/manage/videos/`, the address an author sees in their own account | The first path part that is all digits, which reads the wrong number from showcase and album addresses | Followed, #1587 |
| 2026-12-25 | The YouTube player gets no scripting parameter | The library exchanges no messages with a frame | A parameter that allows it | Open, #1588 |
| 2026-12-25 | A player frame gets `sandbox` only for a provider that works under it | Nobody has checked yet whether they do | Always; never | Open, #1588 |
| 2026-12-25 | The size limits are the measured size plus about 2 %: 31,000 and 4,900 bytes. The first was 29,900 until #1756 and 30,000 until #1633. The second was 4,200 until #1752, 4,300 until #1754 and 4,750 until #2169 | The first plan of 15,360 and 3,072 bytes was made before any build existed. The script without a single module has 19,177 bytes, so the plan would cost features | The first plan; a round of savings, which found 126 bytes in the source; a second minifier, which saves 1,312 bytes and is one more tool in the build | Decided, #1604 |
| 2026-12-25 | Security reports go to private channels: e-mail and the private reporting form of the repository | A report, its fix and its notice stay in one private place | E-mail only | Open, #1610 |
| 2026-12-25 | The npm package contains the source maps | They help a developer who debugs | No maps, which makes the package smaller | Open, #1629 |
| 2026-12-25 | The first publish on npm is version `0.1.0` | One path for every release | A placeholder version before it | Open, #1631 |
| 2026-12-25 | With the thumbnail row above the item, a later choice, the element order follows the eye | A focus order that differs from the visual order confuses keyboard users | The order of version 1 | Open, #1647 |
| 2026-12-25 | The built-in engine, once it exists, becomes the default in both builds | The first example of the README then works with one import | No default in the module build | Open, #1659 |
| 2026-12-25 | `open()` without an index on an open lightbox stays where it is and returns false | A page that binds its handler twice must not throw the visitor back to the first item | Moving to the first item, the default index | Decided, #1561 |
| 2026-12-25 | `goTo()` compares with the item that is current now, not with the one on its way | One index has one meaning, and it moves with `change` | Comparing with the last call, which needs a second index | Decided, #1561 |
| 2026-12-25 | `setItems( [] )` keeps the old list until the dialog is gone, and for good when a `beforeclose` listener cancels | The events carry the item that was shown, and an open lightbox always has an item | An empty list at once, with events without an item | Decided, #1561 |
| 2026-12-25 | `setItems()` with a value that is no list counts as an empty one | `createLightbox()` reads a wrong `items` the same way | Ignoring the call | Decided, #1561 |
| 2026-12-25 | The engine tells its events after the code of the slider has run, in the same task | A `change` listener may close the lightbox. The slider throws when it is destroyed in the middle of its own event | Destroying it in a later task, which leaves its listeners on the page for that time | Decided, #1562 |
| 2026-12-25 | A `tap` waits for the `click` of the same press | Only the `click` tells a double click and Ctrl apart: the slider cancels the pointer down, so no `mousedown` follows | Counting presses by time | Decided, #1562 |
| 2026-12-25 | Quick calls of `next()` in a loop are all followed | Four of five were lost with the default of the slider | Dropping them, which the engine contract allows | Decided, #1562 |
| 2026-12-25 | An item that failed keeps its error state when a new list has it too | Nothing tries again by itself. An `error` listener that gives the same list would otherwise load for ever | Another try with each list | Decided, #1564 |
| 2026-12-25 | `error` for an item that cannot be shown at all comes in a microtask | The error state is there at once, and the event follows the `open` or the `change` that led to the item | The event before `open` | Decided, #1564 |
| 2026-12-25 | The `video` event comes in a microtask | A listener may close the lightbox while the core is in the middle of a move. At close the last one comes before `close` | At once | Decided, #1583 |
| 2026-12-25 | A video leaves the place of the arrows free on a stage of 600 pixels or more, and has the full width below that. A player keeps that place free at every width | On a phone it would be 270 pixels wide. The arrows lie over the middle of its sides there, and the controls of the browser at the lower edge stay free | The place of the arrows free at every width, as the issue has it | Decided, #1583 |
| 2026-12-25 | Both providers ship without `sandbox` for now | `demo/embed-check.html` compares a frame with and without it. No browser was checked yet: Chromium, Firefox and WebKit are all open, for both providers | The tokens without a check | Open, #1588 |
| 2026-12-25 | A new list ends a player, also when its video is in the new list | The item gets another slide, and a frame that moves in the page loads again | Keeping it, which would ask the video host again without a press | Decided, #1588 |
| 2026-12-25 | Touch zoom takes route B, the library's own gestures | With the engine's zoom, a drag at the edge of a zoomed image that does not begin outward never brought the next item, in three browser engines. No parameter changed it in Chrome | Route A, the zoom of the engine | Decided, #1551 |
| 2026-12-25 | A pinch cancels a drag through the private marks of the slider | Its parameters `shortSwipes` and `longSwipes` are documented, but the first finger would stay a drag that goes on once the image is fitted again | The two parameters | Decided, #1579 |

An issue that settles an open entry adds a new line with its date and leaves the old one in place.

## Phone check of touch zoom

**The route is B:** the library's own gestures, #1579, #1580 and #1581. The issues of the way not taken are #1578, #1657 and #1658.

**No phone was used.** The three desk checks decided before the phones did. #1551 takes route B when one part of G11 fails in one desktop browser and no parameter of the engine's zoom module fixes it, and that happened.

### Desk checks

Run on 2026-12-25 with `demo/zoom-check.html`, Swiper 14.5.0, the adapter set-up and a window of 1280 by 900 pixels. A script moved the mouse, one move every 16 ms; no hand did. The WebKit is the build that comes with Playwright. It is not Safari, and Safari was not run.

| Browser | G9: zoom at a cell, then drag | G10: 2, 3, 2 | G11: four directions | G11: offset buttons | G11: next item at the edge |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Chrome 159.0.8154.113 | Passed, 15 of 15: drift 0 cells, no jump | Passed | Passed | Passed | **Failed** |
| Firefox 159.0, from Playwright | Passed, 15 of 15: drift 0 cells, no jump | Passed | Passed | Passed | **Failed** |
| WebKit 27.2, from Playwright | Passed, 15 of 15: drift 0 cells, no jump | Passed | Passed | Passed | **Failed** |

The drag of G9 began 500 ms after the click. A drag that began while the zoom still ran, in its 300 ms, slid by up to 0.71 cells in Chrome and Firefox; WebKit was not measured for this. In Chrome at 1600 by 700 pixels the cell of G9 drifted by up to 0.62 cells, because the image was held at its bounds, and two quick flicks at the edge did not bring the next item.

The last column in numbers, the same in each of the three browsers. The image was zoomed and lay at its left or right edge, and the drag went outward:

| First movement of the drag | The next item came |
| :--- | :--- |
| 1 pixel outward or more | 24 of 24 |
| 1 pixel up, 3 pixels up, or 1 pixel back | 0 of 18 |

### Why this decides

- A hand rarely begins a drag exactly outward. The zoom module looks at the direction once, at the first movement, and then keeps the drag for the image until the release.
- `maxRatio: 8`, `limitToOriginalSize: true` and `toggle: false` changed nothing in Chrome: 0 of 12 with each. They were not tried in the other two.
- The library's own way decides after the first 5 pixels (#1580). A trial in Chrome that kept the first 4 pixels of each drag from the engine brought the next item 24 of 24 times, also after a first movement up or back.
- Route A has a second cost. `zoom.in()` ignores an offset that was written from outside, so the library would have to write the offset again after each step, and no documentation of the engine covers that.

### Not run

- G1 to G8, the gestures, on any phone: the iPhone in Safari and in Chrome and both Android phones of the smallest set have no row, and neither has any other device. They no longer decide, because one failed desk check is enough for route B. Nothing here says how the engine's pinch feels on a phone.
- G9 to G11 in the stock set-up and in Safari.
- The library's own gestures on a phone. Their checks are in `docs/manual-checks.md` and are open until somebody has done them.
