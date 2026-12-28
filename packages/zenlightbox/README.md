# ZenLightbox

> **Not on npm yet.** The import paths below work from the first release on.

## What it is

ZenLightbox shows images and videos of a page in a layer above it. It is built on the native modal `<dialog>` and written in TypeScript.

- MIT licence, and no runtime dependency.
- No cookie and no storage. It sends no request of its own: only the images and videos that you name are loaded.
- Every text is a label, so you can translate all of them.

Three facts to know before you choose it:

- **You supply the slide engine.** Version 1 moves between items through Swiper, which is not part of the package. See [Requirements](#requirements).
- **There is no fullscreen button on an iPhone, and zooming and moving an image with the fingers is not yet tried on a phone.** See [Browser support and limits](#browser-support-and-limits).
- **A YouTube or Vimeo item contacts the video host only after a press on play.** See [Privacy and page policy](#privacy-and-page-policy).

## Requirements

- **A slide engine.** The package comes with one, `swiperEngine`. You hand it the constructor of Swiper 14 or later. The package never imports Swiper; it is an optional peer dependency. The stylesheet of Swiper is not needed.
- **A browser with modal dialogs.** See [Browser support and limits](#browser-support-and-limits). Without them a link opens its file.

The two builds start with different defaults:

| Build | `engine` | `modules` |
| :--- | :--- | :--- |
| Module build | none: nothing opens until you give one | none: you name those you want |
| Classic script | `swiperEngine()`, which reads the global `Swiper` | all of them |

## Install

### Module build

```sh
npm install zenlightbox swiper
```

```js
import Swiper from 'swiper';
import { createLightbox } from 'zenlightbox';
import { swiperEngine } from 'zenlightbox/engines/swiper';
import { allModules } from 'zenlightbox/modules';
import 'zenlightbox/style.css';

const lightbox = createLightbox( {
	items: [
		{ src: '/images/lake.jpg', alt: 'A lake at dawn' },
		{ src: '/images/forest.jpg', alt: 'A path in a forest' },
	],
	engine: swiperEngine( { Swiper } ),
	modules: allModules,
} );

const button = document.querySelector( '#open' );
button.addEventListener( 'click', () => lightbox.open( 0, { opener: button } ) );
```

### Classic script

Load Swiper first. Everything is in the one global `ZenLightbox`.

```html
<link rel="stylesheet" href="/vendor/zenlightbox.min.css">
<script src="/vendor/swiper-bundle.min.js" defer></script>
<script src="/vendor/zenlightbox.min.js" defer></script>
<script src="/gallery.js" defer></script>
```

```js
// gallery.js
const { createLightbox } = window.ZenLightbox;

const lightbox = createLightbox( {
	items: [ { src: '/images/lake.jpg', alt: 'A lake at dawn' } ],
} );
const button = document.querySelector( '#open' );
button.addEventListener( 'click', () => lightbox.open( 0, { opener: button } ) );
```

The global also holds `bindGallery`, `isSupported`, `parseVideoUrl`, `createSvg`, `version`, `swiperEngine`, `allModules` and `modules`, which has each module by its name.

## Three ways to call it

The examples from here on use the names of the classic script. In the module build, import them and add `engine` and `modules` as above. Those of this section are also on the page `demo/calls.html` in the repository, with the images of the tests.

### 1. Links in the page

Put `data-zenlightbox` on a container, and all its links are one gallery. Or put it on the links themselves: its value is then the name of a group, and each group is a gallery of its own.

<!-- demo:calls.html#links -->

```html
<p id="gallery" data-zenlightbox>
	<a href="/tests/fixtures/grid-1.png"><img src="/tests/fixtures/grid-1-small.png" alt="Grid 1" width="160" height="120"></a>
	<a href="/tests/fixtures/grid-2.png"><img src="/tests/fixtures/grid-2-small.png" alt="Grid 2" width="160" height="120"></a>
	<a href="/tests/fixtures/grid-3.png"><img src="/tests/fixtures/grid-3-small.png" alt="Grid 3" width="160" height="120"></a>
</p>

<ul id="groups">
	<li><a href="/tests/fixtures/grid-1.png" data-zenlightbox="trip" data-zenlightbox-caption="The first day">Day 1</a></li>
	<li><a href="/tests/fixtures/grid-2.png" data-zenlightbox="trip" data-zenlightbox-caption="The second day">Day 2</a></li>
	<li><a href="/tests/fixtures/grid-3.png" data-zenlightbox="trip" data-zenlightbox-caption="The way home">Day 3</a></li>
	<li><a href="/tests/fixtures/tall.png" data-zenlightbox="detail">The tower</a></li>
	<li><a href="/tests/fixtures/wide.png" data-zenlightbox="detail">The view</a></li>
</ul>
```

Call `bindGallery()` once for each container:

<!-- demo:calls.js#links -->

```js
bindGallery( document.querySelector( '#gallery' ) );
bindGallery( document.querySelector( '#groups' ) );
```

Without the library, or in a browser that cannot open it, each link opens its file. A click with Ctrl, Cmd, Shift or Alt is left to the browser.

These attributes of a link are read. They are text, and none of them can hold an option.

| Attribute | Gives | Without it |
| :--- | :--- | :--- |
| `data-zenlightbox-src` | The address | `href` |
| `data-zenlightbox-type` | `image`, `video`, `youtube` or `vimeo` | Found from the address |
| `data-zenlightbox-caption` | The caption | None |
| `data-zenlightbox-alt` | The text alternative | The `alt` of the first image inside |
| `data-zenlightbox-thumb` | The address of a small image | The address of that image |
| `data-zenlightbox-width`, `data-zenlightbox-height` | The size of the largest file, in pixels | Known once the file is there |
| `data-zenlightbox-srcset`, `data-zenlightbox-sizes` | Files for other screen sizes | The one address |
| `data-zenlightbox-poster` | The still image of a video | None |

### 2. Links that change

It is the same call, once. The links are read at each click, so links that are added, moved or copied later are in the gallery.

<!-- demo:calls.html#runtime -->

```html
<p id="changing" data-zenlightbox>
	<a href="/tests/fixtures/grid-1.png">Image 1</a>
	<a href="/tests/fixtures/grid-2.png">Image 2</a>
</p>
```

<!-- demo:calls.js#runtime -->

```js
bindGallery( document.querySelector( '#changing' ) );
```

When your links have attributes of their own, say which elements open the lightbox and how an item is made from one:

<!-- demo:calls.html#custom -->

```html
<ul id="products">
	<li><a href="/tests/fixtures/grid-3-small.png" data-full="/tests/fixtures/grid-3.png" data-title="Seen from the front">Chair</a></li>
	<li><a href="/tests/fixtures/grid-4-small.png" data-full="/tests/fixtures/grid-4.png" data-title="Seen from above">Table</a></li>
</ul>
```

<!-- demo:calls.js#custom -->

```js
bindGallery( document.querySelector( '#products' ), {
	selector: 'a[data-full]',
	getItem: ( link ) => ( {
		src: link.dataset.full,
		alt: link.textContent,
		caption: link.dataset.title,
	} ),
} );
```

`bindGallery()` takes every option of `createLightbox()` except `items`, and four of its own:

| Option | Default | What it does |
| :--- | :--- | :--- |
| `selector` | `a[href]` when the container has `data-zenlightbox`, otherwise `[data-zenlightbox]` | Which elements inside the container open the lightbox. Write it yourself and never build it from content |
| `getItem` | Reads the attributes above | Makes the item of an element. `null` means that this one is no item |
| `unique` | `true` | Two links of a group with the same address are one item. A slider that copies its slides needs this |
| `capture` | `false` | Listens before other scripts and keeps them from the click that opened. For a page with a second script on the same links |

It returns `lightbox`, the instance, and `destroy()`, for when the page no longer needs it.

### 3. A list in code

<!-- demo:calls.html#code -->

```html
<button type="button" id="open">Open the third image</button>
```

<!-- demo:calls.js#code -->

```js
const lightbox = createLightbox( {
	items: [
		{ src: '/tests/fixtures/grid-1.png', alt: 'Grid 1' },
		{ src: '/tests/fixtures/grid-2.png', alt: 'Grid 2' },
		{
			src: '/tests/fixtures/grid-3.png',
			alt: 'Grid 3',
			caption: 'Opened first',
		},
	],
} );
const button = document.querySelector( '#open' );
button.addEventListener( 'click', () =>
	lightbox.open( 2, { opener: button } )
);
```

`open()` returns whether it opened. Focus goes back to `opener` at the end.

## Items

An item is a plain object. The library copies the fields it knows, so a later change of your object changes nothing. To show another list, call `setItems()`.

**For every type:** `type`, `alt`, `caption`, `thumb`, `width`, `height` and `opener`. Give `width` and `height` when you know them: the item then has its place before the file is there.

| Type | Its own fields | Notes |
| :--- | :--- | :--- |
| `image` | `src`, `srcset`, `sizes` | The type when nothing says otherwise |
| `video` | `src`, `sources`, `poster`, `tracks` | A video file, with the controls of the browser. It never starts by itself. A track has to come from the origin of the page |
| `youtube` | `src` or `videoId`, `poster`, `start` | `src` is the page of the video |
| `vimeo` | `src` or `videoId`, `videoHash`, `poster` | `videoHash` is for an unlisted video |
| `element` | `element` | An element that your code built, shown as it is |

**An `element` stays yours.** The library puts it into the dialog, adds no listener and changes nothing on it. When the item goes, the element is taken out again, and it is not put back where it was in the page. Give each item an element of its own. With `alt`, a box that has to scroll has a name:

```js
const card = document.createElement( 'div' );
card.textContent = 'Open every day from nine to five.';

const lightbox = createLightbox( {
	items: [
		{ src: '/images/lake.jpg', alt: 'A lake at dawn' },
		{ element: card, alt: 'Opening hours' },
	],
} );
```

Without a `type` it is found from the address: a page of YouTube or Vimeo, a file name that ends like a video, and otherwise an image.

**Only from code, never from an attribute:** an `element`, an element as the `caption`, `sources`, `tracks`, `videoId`, `videoHash` and `start`. With `getItem` your own code can set them.

**A caption is text.** Text that looks like markup shows its characters. For a link or bold words, build an element and give that:

```js
const caption = document.createElement( 'p' );
const link = document.createElement( 'a' );
link.href = '/about-the-lake';
link.textContent = 'About this lake';
caption.append( link );

const lightbox = createLightbox( {
	items: [ { src: '/images/lake.jpg', alt: 'A lake at dawn', caption } ],
} );
```

**A bad item stays in its place** and shows an error text, so the others keep their numbers. An address has to be `http:` or `https:` and holds no user name. The option `allowLocalSources` also accepts `blob:` addresses and `data:` images, and is for code only: it does not count for an attribute.

## Modules

What not every page needs is a module. The option with its name turns it on or off.

| Module | On by default | What it adds |
| :--- | :--- | :--- |
| `counter` | yes | The position, such as "3 of 12" |
| `caption` | yes | The caption under the item. A long one grows over the lower edge of an image, so nothing else moves |
| `fullscreen` | yes | A button that fills the screen with the lightbox. It is not there where the browser has no fullscreen for elements, as on an iPhone. Closing the lightbox leaves fullscreen |
| `zoom` | yes | Zoom of images, up to where the file has no more detail. See [Zoom](#zoom) |
| `video` | yes | Items of the type `video` |
| `embed` | yes | Items of the types `youtube` and `vimeo` |
| `thumbnails` | no | A row of small images under the item, and a button that hides it. It shows the `thumb` of an item, never the large file. Without one the button is empty and has only its spoken name. `thumbnailsOpen: false` starts with the row hidden; in a window lower than 480 pixels it always starts hidden |
| `slideshow` | no | A button that shows one item after the other. See [Slideshow](#slideshow) |
| `idle` | no | Fades the toolbar, the arrows, the row of thumbnails and the buttons that move a zoomed image when nothing happens for `idleDelay` milliseconds, 3000 by default. They can still be reached and pressed. The close button and the caption never fade, and nothing fades while the keyboard is on a control |

In the module build, name the ones you want. The others are then not in your bundle:

```js
import { createLightbox } from 'zenlightbox';
import { caption } from 'zenlightbox/modules/caption';
import { counter } from 'zenlightbox/modules/counter';

const lightbox = createLightbox( { items, engine, modules: [ counter, caption ] } );
```

### Zoom

| The visitor | What happens | Turned off by |
| :--- | :--- | :--- |
| presses the buttons `zoom-out` and `zoom-in` | One step out or in | `toolbar` without them |
| clicks the image with a mouse or a pen | Zooms to that place, and back | `zoomClick: false` |
| turns the mouse wheel | Zooms at the pointer | `zoomWheel: false` |
| pinches on a trackpad | The same | `zoom: false` |
| taps the image twice with a finger | Zooms to that place, and back | `zoomDoubleTap: false` |
| moves two fingers on a touch screen | Zooms around the place between them | `zoom: false` |
| drags a zoomed image with a finger, the mouse or a pen | Moves it. A drag outward that begins at its left or right edge brings the next item | `zoom: false` |
| presses `+`, `=`, `-` or `0` | In, in, out, and back to the fitted image | `shortcuts: false` |

While an image is zoomed, the arrow keys and four buttons move it, too. After a quick drag it glides on for a moment, but not when the visitor asks for less motion. A change of item takes the zoom back.

`zoomStep` is what a button or a key adds, and `zoomMax` the highest ratio. A small file stops earlier, and one that has no more detail than its place on the screen does not zoom at all. `zoomIn()`, `zoomOut()`, `zoomTo()` and `zoomReset()` do the same from code. A third button, `zoom-reset`, is shown only when `toolbar` lists it:

```js
const lightbox = createLightbox( {
	items,
	zoomMax: 6,
	zoomWheel: false,
	toolbar: [ 'zoom-out', 'zoom-reset', 'zoom-in' ],
} );
```

What the fingers do was tested with events made by a script and is not yet tried on a phone.

### Slideshow

```js
const lightbox = createLightbox( {
	items,
	slideshow: true,
	slideshowInterval: 6000,
} );
```

- **Nothing plays by itself** unless you set `slideshowAutoStart`. That does nothing for a visitor who asked for less motion.
- **It waits** while the mouse is over the item, during a drag, while an image is zoomed, while a video plays and while the tab is hidden. Then it goes on.
- **It pauses** when the visitor presses the button or Space, and when the keyboard reaches a control. Then it goes on only after a press on play.
- **It stops** at the last item when `loop` is `false`.

`toggleSlideshow()` does the same as the button. Give it `true` or `false` to play or to pause.

### Write your own

A module is an object with a `name`, its `options` and a function `setup`. One of the options has the name of the module and turns it on. `setup` runs at each open. What it returns runs at each close, and everything added through `api` goes by itself.

```js
const mark = {
	name: 'mark',
	options: { mark: { type: 'boolean', default: true } },
	setup( { addButton, announce, lightbox, on } ) {
		const marked = new Set();
		const button = addButton( {
			id: 'mark',
			label: 'Mark',
			onClick() {
				const { index } = lightbox;
				if ( ! marked.delete( index ) ) {
					marked.add( index );
				}
				show();
				announce( marked.has( index ) ? 'Marked' : 'Not marked' );
			},
		} );
		const show = () => button.setPressed( marked.has( lightbox.index ) );
		on( 'open', show );
		on( 'change', show );
	},
};

const lightbox = createLightbox( {
	items,
	modules: [ ...allModules, mark ],
	toolbar: [ 'mark' ],
} );
```

`api` also offers `label()`, `emit()`, `onKey()`, `addRegion()`, `registerType()`, `navigate()`, `getSlide()`, the `elements` of the dialog and a `signal` for your listeners. The type `ModuleApi` describes all of it. Its member `engine` is internal.

### Toolbar and icons

The option `toolbar` lists the buttons in their order: the ID of a button of a module, or a button of your own. An ID that is not listed is not shown. The close button is always there.

`createSvg( viewBox, paths )` builds an icon from path data, so no markup string is needed:

```js
const lightbox = createLightbox( {
	items,
	toolbar: [
		{
			id: 'info',
			label: 'About this image',
			icon: createSvg( '0 0 24 24', [ 'M11 10H13V18H11Z', 'M11 6H13V8H11Z' ] ),
			onClick: ( { index, items: list } ) => showInfo( list[ index ] ),
		},
	],
	icons: {
		close: createSvg( '0 0 24 24', [ 'M4 11H20V13H4Z' ] ),
	},
} );
```

The IDs of the library are `zoom-out`, `zoom-in`, `zoom-reset`, `slideshow`, `thumbnails` and `fullscreen`. A button of your own needs another one; `download`, `share`, `rotate-left`, `rotate-right`, `flip` and `text` are reserved too.

The option `icons` replaces drawings of the library. Its keys are those of the type `IconName`: `close`, `error`, `previous`, `next`, `playVideo`, `zoomIn`, `zoomOut`, `zoomReset`, `play`, `pause`, `thumbnails`, `enterFullscreen`, `exitFullscreen` and `pan`, the arrow of the four buttons that move a zoomed image.

## Reference

The type declarations of the package say more about each name, and an editor shows them as you type.

### Options

A value of another type or outside its range counts as missing, and one warning in the console names it. The options from `counter` on belong to modules. Without the module they are unknown.

<!-- reference:options -->

| Name | Type | Default | Range | What it does |
| :--- | :--- | :--- | :--- | :--- |
| `items` | `ZenLightboxItem[]` | an empty list | up to 2,000 | What is shown. See [Items](#items) |
| `engine` | `EngineFactory` | see [Requirements](#requirements) | | What moves the items. Nothing opens without one |
| `modules` | `ZenLightboxModule[]` | see [Requirements](#requirements) | | The features beside the core. See [Modules](#modules) |
| `loop` | `boolean` | `true` | | Goes on with the first item after the last |
| `slideDuration` | `number` | `300` | 0 to 2000 | Length of a move, in milliseconds |
| `preload` | `number` | `1` | 0 to 2 | How many neighbours are loaded ahead on each side. A whole number |
| `loadTimeout` | `number` | `20000` | 1000 to 120000 | Longest wait for an item, in milliseconds |
| `referrerPolicy` | `'strict-origin-when-cross-origin' \| 'no-referrer'` | `'strict-origin-when-cross-origin'` | | What the host of an image learns about the page. See [Privacy and page policy](#privacy-and-page-policy) |
| `allowLocalSources` | `boolean` | `false` | | Also takes `blob:` addresses and `data:` images. For code only |
| `labels` | `Partial<ZenLightboxLabels>` | English | | The texts. See [Labels](#labels) |
| `lang` | `string` | `''` | up to 35 characters | Language of the dialog. Taken from the page when empty |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | `'auto'` | | Direction of the dialog. `auto` takes that of the opener |
| `className` | `string` | `''` | up to 500 characters | Classes for the dialog, with spaces between them. One that starts with `is-`, `has-` or `zenlightbox` is left out |
| `toolbar` | `(string \| ToolbarButton)[]` | `zoom-out`, `zoom-in`, `slideshow`, `thumbnails`, `fullscreen` | | The buttons, in this order. See [Toolbar and icons](#toolbar-and-icons) |
| `icons` | `Partial<Record<IconName, Icon>>` | the drawings of the library | | Other drawings, by name |
| `shortcuts` | `boolean` | `true` | | The keys `+`, `=`, `-` and `0` of the zoom, and Space for the slideshow |
| `closeOnBackdrop` | `boolean` | `true` | | A click beside the item closes |
| `closeOnSwipeDown` | `boolean` | `false` | | On a touch screen, one finger that pulls a fitted item down closes |
| `scrollLock` | `'contain' \| 'root'` | `'contain'` | | How the page behind is kept still. `contain` writes nothing outside the dialog, `root` also hides the overflow of `<html>` |
| `returnFocus` | `'opener' \| 'current'` | `'opener'` | | Where focus goes at close: to the element that opened, or to the `opener` of the item shown last |
| `focusFallback` | `HTMLElement \| null` | `null` | | Gets focus when that element is gone |
| `on` | `object` | none | | Listeners by the name of the event, the same as calls of `on()` |
| `counter` | `boolean` | `true` | | The module `counter` |
| `caption` | `boolean` | `true` | | The module `caption` |
| `fullscreen` | `boolean` | `true` | | The module `fullscreen` |
| `thumbnails` | `boolean` | `false` | | The module `thumbnails` |
| `thumbnailsOpen` | `boolean` | `true` | | Whether the row is shown at open. In a window lower than 480 pixels it starts hidden |
| `zoom` | `boolean` | `true` | | The module `zoom` |
| `zoomStep` | `number` | `0.5` | 0.1 to 2 | What a button or a key adds to the ratio |
| `zoomMax` | `number` | `4` | 1 to 8 | The highest ratio. A small file stops earlier |
| `zoomClick` | `boolean` | `true` | | A click on the image zooms to that place, and back |
| `zoomWheel` | `boolean` | `true` | | The mouse wheel zooms |
| `zoomDoubleTap` | `boolean` | `true` | | A double tap on the image zooms to that place, and back |
| `slideshow` | `boolean` | `false` | | The module `slideshow` |
| `slideshowInterval` | `number` | `4000` | 1000 to 60000 | How long each item stays, in milliseconds |
| `slideshowAutoStart` | `boolean` | `false` | | Plays from the start. Not for a visitor who asked for less motion |
| `idle` | `boolean` | `false` | | The module `idle` |
| `idleDelay` | `number` | `3000` | 1000 to 60000 | Time without activity before the controls fade, in milliseconds |
| `video` | `boolean` | `true` | | The module `video` |
| `embed` | `boolean` | `true` | | The module `embed` |

<!-- /reference:options -->

### Methods and properties

None of them throws. A method that belongs to a module returns whether it changed something, and always false while that module is not there.

<!-- reference:methods -->

| Name | Returns | What it does |
| :--- | :--- | :--- |
| `index` | number | The current item, counted from 0. While closed, the one shown last. Read only |
| `items` | array | The list as the library keeps it: frozen copies. Read only |
| `isOpen` | boolean | True until the dialog is gone, so also while it fades out. Read only |
| `open` | boolean | `open( index, { opener } )` opens, and returns whether it did. While open it is the same as `goTo()` |
| `close` | boolean | Returns whether it started to close |
| `goTo` | boolean | `goTo( index, { animate } )` moves to an item. `index` of the lightbox follows with the event `change`, which may come later |
| `next` | boolean | One item forward. False at the end without `loop` |
| `prev` | boolean | One item back, by the same rules |
| `setItems` | nothing | `setItems( items )` replaces the list. An empty one closes |
| `update` | nothing | Measures again. The library does so itself when its size changes |
| `zoomIn` | boolean | One step in. Module `zoom` |
| `zoomOut` | boolean | One step out. Module `zoom` |
| `zoomTo` | boolean | `zoomTo( ratio, { x, y } )` zooms to a ratio, at a point of the window if you give one. Module `zoom` |
| `zoomReset` | boolean | Back to the fitted image. Module `zoom` |
| `toggleFullscreen` | boolean | Enters or leaves fullscreen. `true` or `false` says which. Returns whether it asked the browser, which may refuse outside a click or a key press. Module `fullscreen` |
| `toggleSlideshow` | boolean | Plays or pauses. `true` or `false` says which. Module `slideshow` |
| `toggleThumbnails` | boolean | Shows or hides the row, in the same way. Module `thumbnails` |
| `destroy` | nothing | Closes at once and removes every element, listener and timer. It cannot be opened again |
| `on` | function | `on( type, handler )` adds a listener. What it returns removes it |
| `off` | nothing | `off( type, handler )` removes a listener |

<!-- /reference:methods -->

Beside `createLightbox()` and `bindGallery()` the package exports:

- `isSupported()`: whether the browser has modal dialogs.
- `parseVideoUrl( address )`: what the library reads from the page address of a YouTube or Vimeo video, or `null`.
- `createSvg( viewBox, paths )`: an icon from path data.
- `version`: the version of the package.

### Events

`lightbox.on( 'change', ( { detail } ) => { … } )` listens. An event that can be cancelled has `preventDefault()`, which counts only until the listener returns.

<!-- reference:events -->

| Name | `detail` | Can be cancelled | When |
| :--- | :--- | :--- | :--- |
| `beforeopen` | `index`, `item`, `opener`, `originalEvent` | yes | Before anything is built. `originalEvent` is the click on a link, or `null` |
| `open` | `index`, `item`, `opener` | no | It is open |
| `change` | `index`, `previousIndex`, `item`, `cause` | no | Another item is shown. Not for the first one. `cause` is `api`, `button`, `key`, `drag`, `thumbnail` or `slideshow` |
| `settle` | `index`, `item` | no | The move has finished. Once for several quick ones |
| `load` | `index`, `item` | no | An item can be seen. Also one that is loaded ahead |
| `error` | `index`, `item`, `reason` | no | An item cannot be shown. Also one that is loaded ahead, and once for each try. `reason` is `invalid`, `unsupported`, `network` or `timeout` |
| `zoom` | `index`, `ratio`, `previousRatio` | no | The ratio changed. 1 is the fitted image |
| `video` | `index`, `item`, `playing` | no | A video file started or stopped |
| `slideshow` | `playing` | no | The slideshow began to play, or stopped |
| `fullscreen` | `active` | no | The lightbox fills the screen, or no longer does |
| `beforeclose` | `index`, `item`, `cause` | yes | Before it closes. `cause` is `api`, `button`, `escape` or `backdrop`. The browser may close it all the same |
| `close` | `index`, `item` | no | The dialog is gone. Once for each `open` |
| `destroy` | nothing | no | The last event of a lightbox |

<!-- /reference:events -->

### Labels

A label is a text or a function that gets the values of the placeholders and returns one.

<!-- reference:labels -->

| Key | English | Placeholders | Used for |
| :--- | :--- | :--- | :--- |
| `dialog` | `Media viewer` | | Name of the dialog |
| `close` | `Close` | | The close button |
| `previous` | `Previous` | | The arrow back |
| `next` | `Next` | | The arrow forward |
| `loading` | `Loading` | | Name of the loading indicator |
| `error` | `This item could not be loaded.` | | In place of an item that cannot be shown |
| `retry` | `Try again` | | The button below that text |
| `toolbar` | `Viewer controls` | | Name of the row of buttons |
| `playVideo` | `Play video` | | Play button of a YouTube or Vimeo item without `alt` |
| `playVideoNamed` | `Play video: {text}` | `{text}` | The same with `alt` |
| `embedPlayer` | `{provider} video player` | `{provider}` | Name of the player frame |
| `embedNotice` | `Playing this video loads content from {provider}.` | `{provider}` | The line under the play button |
| `counter` | `{current} of {total}` | `{current}`, `{total}` | The visible position. Its place is as wide as the text of the last item: with a function of your own, keep the others no longer |
| `imagePosition` | `Image {current} of {total}` | `{current}`, `{total}` | Name of the slide of an image, spoken on arrival |
| `videoPosition` | `Video {current} of {total}` | `{current}`, `{total}` | The same for a video |
| `itemPosition` | `Item {current} of {total}` | `{current}`, `{total}` | The same for an element |
| `positionWithText` | `{position}: {text}` | `{position}`, `{text}` | Joins the position and the text of the item |
| `caption` | `Caption` | | Name of a caption that scrolls |
| `thumbnails` | `Thumbnails` | | Name of the row of thumbnails |
| `zoomIn` | `Zoom in` | | Zoom button |
| `zoomOut` | `Zoom out` | | Zoom button |
| `zoomReset` | `Reset zoom` | | Zoom button |
| `zoomLevel` | `Zoom {percent}%` | `{percent}` | Spoken after a zoom |
| `panUp` | `Move image up` | | Button that moves a zoomed image |
| `panDown` | `Move image down` | | Button that moves a zoomed image |
| `panLeft` | `Move image left` | | Button that moves a zoomed image |
| `panRight` | `Move image right` | | Button that moves a zoomed image |
| `playSlideshow` | `Play slideshow` | | The slideshow button while it is paused |
| `pauseSlideshow` | `Pause slideshow` | | The slideshow button while it plays |
| `slideshowStarted` | `Slideshow started` | | Spoken when it starts |
| `slideshowPaused` | `Slideshow paused` | | Spoken when it stops |
| `showThumbnails` | `Show thumbnails` | | The button for the row while that is hidden |
| `hideThumbnails` | `Hide thumbnails` | | The button for the row while that is shown |
| `enterFullscreen` | `Enter fullscreen` | | The fullscreen button |
| `exitFullscreen` | `Exit fullscreen` | | The same while fullscreen is on |

<!-- /reference:labels -->

### Custom properties

[Styling](#styling) shows how to set them.

<!-- reference:properties -->

| Name | Default | Used for |
| :--- | :--- | :--- |
| `--zenlightbox-backdrop-color` | `#0c0c0e` | Colour of the dark layer |
| `--zenlightbox-backdrop-opacity` | `1` | How dense that layer is |
| `--zenlightbox-color` | `#fff` | Text and icons |
| `--zenlightbox-font-family` | `inherit` | Font of every text |
| `--zenlightbox-font-size` | `max(0.875rem, 0.875em)` | Size of every text |
| `--zenlightbox-line-height` | `1.5` | Line height of every text |
| `--zenlightbox-edge` | `16px` | Space between the controls and the edge of the screen |
| `--zenlightbox-gap` | `8px` | Space between controls |
| `--zenlightbox-stage-padding` | `16px` | Space around the item |
| `--zenlightbox-media-radius` | `6px` | Corners of images and videos |
| `--zenlightbox-control-size` | `44px` | Width and height of a button |
| `--zenlightbox-icon-size` | `24px` | Width and height of its icon |
| `--zenlightbox-control-color` | `var(--zenlightbox-color)` | Icon of a button |
| `--zenlightbox-control-background` | `transparent` | Face of a button in the bar. The arrows do not follow it, see the two for the overlay |
| `--zenlightbox-control-background-hover` | `rgb(255 255 255 / 0.14)` | The same under the mouse |
| `--zenlightbox-overlay-background` | `rgb(40 40 44 / 0.75)` | Face of a button that can lie over the item: the arrows, the pad that moves a zoomed image, "Try again" and play |
| `--zenlightbox-overlay-background-hover` | `rgb(72 72 78 / 0.9)` | The same under the mouse |
| `--zenlightbox-control-radius` | `50%` | Corners of a button |
| `--zenlightbox-focus-color` | `#fff` | The focus ring |
| `--zenlightbox-focus-width` | `2px` | Its width |
| `--zenlightbox-focus-offset` | `-4px` | Its distance. Below 0 it lies on the button |
| `--zenlightbox-loader-size` | `32px` | The loading indicator |
| `--zenlightbox-loader-color` | `var(--zenlightbox-color)` | The loading indicator |
| `--zenlightbox-error-color` | `var(--zenlightbox-color)` | The text of an error |
| `--zenlightbox-error-border-color` | `rgb(255 255 255 / 0.5)` | Edge of the button "Try again" |
| `--zenlightbox-idle-opacity` | `0` | Controls that the module `idle` has faded |
| `--zenlightbox-duration` | `200ms` | Fade of the dialog and the controls, and the move of a zoom. `slideDuration` is the move between items |
| `--zenlightbox-easing` | `ease` | The same motions |
| `--zenlightbox-caption-color` | `var(--zenlightbox-color)` | Text of the caption |
| `--zenlightbox-caption-background` | `rgb(12 12 14 / 0.85)` | Behind the caption, also over an image |
| `--zenlightbox-caption-max-width` | `60ch` | Longest line of the caption |
| `--zenlightbox-caption-max-height` | `30vh` | A longer caption scrolls, and fades out where more of it follows |
| `--zenlightbox-caption-align` | `center` | Alignment of the caption |
| `--zenlightbox-counter-color` | `rgb(255 255 255 / 0.7)` | The position |
| `--zenlightbox-thumbnail-size` | `56px` | Width and height of a thumbnail |
| `--zenlightbox-thumbnail-gap` | `8px` | Space between them |
| `--zenlightbox-thumbnail-radius` | `6px` | Their corners |
| `--zenlightbox-thumbnail-opacity` | `0.5` | Those that are not the current one |
| `--zenlightbox-thumbnail-outline-color` | `#fff` | Edge of the current one |
| `--zenlightbox-video-max-width` | `1280px` | Widest video or player |

<!-- /reference:properties -->

The script sets these. Your stylesheet can read them, and should not set them:

<!-- reference:script-properties -->

| Name | Default | Used for |
| :--- | :--- | :--- |
| `--zenlightbox-media-ratio` | none | Shape of the item, such as `1600 / 1200` |
| `--zenlightbox-media-width` | none | Width of its file |
| `--zenlightbox-caption-cover` | none | On a slide with a video, a player, an element or an error: how far a long caption reaches over the stage |
| `--zenlightbox-zoom-scale` | none | The zoom ratio |
| `--zenlightbox-zoom-x` | none | How far a zoomed image was moved sideways |
| `--zenlightbox-zoom-y` | none | How far it was moved up or down |
| `--zenlightbox-dismiss-offset` | none | With `closeOnSwipeDown`: how far the item is pulled down |
| `--zenlightbox-dismiss-progress` | none | The same as a part of the stage height, 0 to 1. Fades the backdrop |
| `--zenlightbox-view-offset` | none | On a page enlarged with two fingers: where the part that is seen begins |
| `--zenlightbox-view-width` | none | Width of that part |
| `--zenlightbox-view-height` | none | Height of that part |
| `--zenlightbox-scrollbar-width` | none | On `<html>` with `scrollLock: 'root'`: the space that the scrollbar took |

<!-- /reference:script-properties -->

## Styling

Set custom properties on `.zenlightbox`, or on a class of your own that you give in `className`:

```js
const lightbox = createLightbox( { items, className: 'my-lightbox' } );
```

```css
.my-lightbox {
	--zenlightbox-backdrop-color: #10202b;
	--zenlightbox-control-size: 56px;
	--zenlightbox-caption-align: start;
}
```

A property on `:root` or `body` changes nothing, because the default on the dialog is nearer. These are the ones used most; [Custom properties](#custom-properties) lists all of them:

| Property | Default |
| :--- | :--- |
| `--zenlightbox-backdrop-color`, `--zenlightbox-backdrop-opacity` | `#0c0c0e`, `1` |
| `--zenlightbox-color` | `#fff` |
| `--zenlightbox-control-size`, `--zenlightbox-icon-size` | `44px`, `24px` |
| `--zenlightbox-control-background`, `--zenlightbox-control-radius` | `transparent`, `50%` |
| `--zenlightbox-focus-color`, `--zenlightbox-focus-width` | `#fff`, `2px` |
| `--zenlightbox-duration`, `--zenlightbox-easing` | `200ms`, `ease` |
| `--zenlightbox-caption-max-width`, `--zenlightbox-caption-max-height` | `60ch`, `30vh` |

### State classes

They tell what goes on, and your stylesheet can answer to them.

- **On the dialog:** `is-opening`, `is-open`, `is-closing`, `is-dragging`, `is-dismissing`, `is-single`, `is-zoomed`, `is-zooming`, `has-caption`, `has-caption-row`, `has-tight-player`, `has-thumbnails`, `is-playing`, `is-idle`, `is-forward` and `is-backward`.
- **On a slide:** `is-current`, `is-loading`, `is-loaded`, `is-error`, `is-video-playing`, `is-entering` and `is-leaving`.

With them you can give a change a motion of your own. Keep it inside the media query, for visitors who asked for less motion:

```css
@media (prefers-reduced-motion: no-preference) {
	.my-lightbox .zenlightbox-slide.is-entering .zenlightbox-media {
		animation: my-rise 0.3s both;
	}

	.my-lightbox.is-backward .zenlightbox-slide.is-entering .zenlightbox-media {
		animation-name: my-sink;
	}
}

@keyframes my-rise {
	from { opacity: 0; transform: translateY(2rem); }
}

@keyframes my-sink {
	from { opacity: 0; transform: translateY(-2rem); }
}
```

### Single stylesheets

`zenlightbox/style.css` holds all styles. For fewer, import `zenlightbox/styles/tokens.css` and `zenlightbox/styles/core.css`, and one file for each module you use: `counter`, `caption`, `zoom`, `thumbnails`, `slideshow` or `video`. The players of the module `embed` are in `video`, and the module `idle` needs no file.

**Do not rely on how the elements lie inside each other.** Class names and custom properties stay; the nesting may change in any version.

## Accessibility behaviour

This is what the library does. It is no statement of conformance for your page, and no person has checked it with a screen reader yet.

- **A modal dialog with a name.** The name is the label `dialog`. The page behind takes no click, no focus and no scroll while it is open.
- **Focus.** It starts on the dialog, stays inside, and goes back to the element that opened it. When that one is gone, it goes to the element given in `focusFallback`.
- **Keys.** The arrow keys, Home and End move, Escape closes, and Tab goes through the controls. In a video, a long caption or a form field these keys keep their own meaning.
- **A button for each gesture.** The two arrows do the same as a drag, the zoom buttons the same as a click, the wheel or a pinch, the four buttons on a zoomed image the same as moving it, and the close button the same as Escape.
- **Single keys can be turned off.** `shortcuts: false` leaves `+`, `=`, `-` and `0` to the page. The other keys stay.
- **One announcement for a change.** A screen reader hears the position and the caption, or the text alternative when there is no caption. Several quick moves give one announcement, and opening gives none.
- **Less motion.** For a visitor who asked for it, the items change without a move and the dialog opens without a fade.
- **Colours of the visitor.** In a contrast theme every control keeps an edge, an icon and a focus ring in the colours of the system.
- **Right-to-left pages.** The arrows, the arrow keys and a swipe follow the direction of the element that opened the lightbox, or the option `dir`.
- **Your language.** Every text is in the option `labels`. An empty label gives the English one, so no button loses its name.

```js
const lightbox = createLightbox( {
	items,
	labels: {
		dialog: 'Bildergalerie',
		close: 'Schließen',
		next: 'Nächstes Bild',
		previous: 'Vorheriges Bild',
		counter: '{current} von {total}',
	},
} );
```

## Privacy and page policy

- **Images and videos** load from the addresses that you give, and from nowhere else. By default the current item and one on each side are loaded; the option `preload` changes that.
- **YouTube and Vimeo.** Nothing is requested from the video host until the visitor presses play: no still image, no script and no early connection. The press creates one frame, from `https://www.youtube-nocookie.com` or `https://player.vimeo.com`. It is removed when the item changes and when the lightbox closes. A line beside the button says where the video comes from.
- **After the press the video host is in charge of its player.** What the player requests and stores inside the frame is outside the control of this library. As the owner of a site you need to know that, and maybe to tell your visitors.
- **`referrerPolicy`** covers images, small images and the still image of a player. HTML has no such attribute for `video`, `source` and `track`, so a video file, its still image and its tracks are not covered.
- **For site owners: a page with the referrer policy `unsafe-url`** sends its full address with the request for a video file and its still image, also with `referrerPolicy: 'no-referrer'`. The remedy is a stricter policy on the page itself, such as `strict-origin-when-cross-origin`, which is what browsers use when a page sets none.
- **It runs under a strict content security policy:** no inline code, no inline style, no markup from a string, and Trusted Types with no policy allowed. The library needs no exception. Name the origins of your files, and of the players if you use them:

```
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self';
frame-src https://www.youtube-nocookie.com https://player.vimeo.com;
connect-src 'none'; base-uri 'none';
require-trusted-types-for 'script'; trusted-types 'none'
```

## Contributing

How to contribute is in [CONTRIBUTING.md](CONTRIBUTING.md), and what a reviewer checks in [docs/review-checklist.md](docs/review-checklist.md).

## Browser support and limits

| Browser | From version |
| :--- | :--- |
| Chrome and Edge | 110 |
| Firefox | 112 |
| Safari | 16.4 |

In Firefox 110 and 111 the lightbox opens, but those versions ignore the attribute `inert`, so Tab can reach a control inside a neighbouring item.

`isSupported()` says whether the browser has modal dialogs. Where it has none, `open()` returns false and a link opens its file.

**What is tested.** The whole test suite runs in Chromium, Firefox and WebKit, the engine of Safari. A few checks run in one or two of them only; the list with the reasons is in the repository, in `tests/browser/README.md`. The versions in the table come from the features that the library needs; the oldest ones have not been tried.

**Known limits of this version**

- **Nobody has tried it by hand on a phone or a tablet, or with a screen reader.** The list of those checks is in the repository, in `docs/manual-checks.md`.
- **Zooming and moving an image with the fingers is not yet tried on a phone.** The buttons do all of it.
- **No fullscreen button on an iPhone.** Its browsers have fullscreen for videos only, so a video keeps the one of its own controls.
- **Captions** are text or an element built in code, never a string of markup.
- **Attributes** carry the fields of an item and no options.
- **A list** has at most 2,000 items. A caption is cut after 5,000 characters.
- **Only ES modules and the classic script.** There is no CommonJS build.

## Changes and security

[CHANGELOG.md](CHANGELOG.md) lists what each version brings. [SECURITY.md](SECURITY.md) says how to report a vulnerability in private.
