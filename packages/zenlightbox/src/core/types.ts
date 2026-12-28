import type { EngineFactory } from '../engines/engine.js';
import type { Icon, IconName } from './icons.js';
import type { ZenLightboxModule } from './module.js';
import type { ToolbarButton } from './toolbar.js';

/** The events: name and what `detail` holds. */
export interface ZenLightboxEventMap {
	/** Can be cancelled. Nothing is built yet. */
	beforeopen: {
		index: number;
		item: Readonly< ZenLightboxItem >;
		opener: HTMLElement | null;
		/** The click that opens a link. Null when a script opens. */
		originalEvent: Event | null;
	};
	open: {
		index: number;
		item: Readonly< ZenLightboxItem >;
		opener: HTMLElement | null;
	};
	/** Another item is shown. Not for the first one at open. */
	change: {
		index: number;
		previousIndex: number;
		item: Readonly< ZenLightboxItem >;
		cause: ChangeCause;
	};
	/** The move has finished. Once for several quick ones. */
	settle: { index: number; item: Readonly< ZenLightboxItem > };
	/** An item is ready to be seen. Also one that is loaded ahead. */
	load: { index: number; item: Readonly< ZenLightboxItem > };
	/**
	 * An item cannot be shown and has the error state. Also one that is loaded
	 * ahead. Once for each try.
	 */
	error: {
		index: number;
		item: Readonly< ZenLightboxItem >;
		reason: ErrorReason;
	};
	/** The zoom ratio changed. 1 is the fitted image. Not when it only moved. */
	zoom: { index: number; ratio: number; previousRatio: number };
	/** A video file started or stopped, also when its item is left. */
	video: {
		index: number;
		item: Readonly< ZenLightboxItem >;
		playing: boolean;
	};
	/** The slideshow began to play, or stopped. */
	slideshow: { playing: boolean };
	/** The lightbox fills the screen, or no longer does. */
	fullscreen: { active: boolean };
	/** Can be cancelled. The browser may close the dialog all the same. */
	beforeclose: {
		index: number;
		item: Readonly< ZenLightboxItem >;
		cause: CloseCause;
	};
	/** The dialog is gone. Comes once for each `open`. */
	close: { index: number; item: Readonly< ZenLightboxItem > };
	/** The last one of a lightbox. */
	destroy: Record< never, never >;
}

/** What moved to another item. */
export type ChangeCause =
	| 'api'
	| 'button'
	| 'key'
	| 'drag'
	| 'thumbnail'
	| 'slideshow';

/** What closes the lightbox. The back gesture of Android is `escape`. */
export type CloseCause = 'api' | 'button' | 'escape' | 'backdrop' | 'swipe';

/** What a listener receives. */
export interface ZenLightboxEvent< K extends keyof ZenLightboxEventMap > {
	readonly type: K;
	/** Frozen on the first level: an object inside it is not. */
	readonly detail: Readonly< ZenLightboxEventMap[ K ] >;
	readonly lightbox: ZenLightboxInstance;
	readonly cancelable: boolean;
	readonly defaultPrevented: boolean;
	/**
	 * Cancels a cancelable event. Does nothing on any other event, and nothing
	 * after the last listener has returned, so not after an `await`.
	 */
	preventDefault(): void;
}

/** Every method is safe at any time, also after destroy(), and never throws. */
export interface ZenLightboxInstance {
	/** The current index; while closed, the one shown last. */
	readonly index: number;
	/** The list as the library keeps it: frozen copies. */
	readonly items: readonly Readonly< ZenLightboxItem >[];
	/** True until the dialog is gone, so also while it fades out. */
	readonly isOpen: boolean;
	/**
	 * Returns whether it opened. The index is moved into the list. While open it
	 * does the same as goTo(), and nothing without an index.
	 */
	open( index?: number, options?: { opener?: HTMLElement | null } ): boolean;
	/** Returns whether it started to close. */
	close(): boolean;
	/**
	 * Moves to an item. Returns false when it is not open, when that item is
	 * shown already and when `index` is no whole number in the list. `index`
	 * of the lightbox moves with the event `change`, which may come later.
	 */
	goTo( index: number, options?: { animate?: boolean } ): boolean;
	/**
	 * One item forward. With `loop` the first one follows the last. Returns
	 * false when it is not open, with one item, and at the end without `loop`.
	 * An engine may drop the move while another one runs.
	 */
	next(): boolean;
	/** One item back, by the same rules. */
	prev(): boolean;
	/**
	 * Replaces the list. While open the index stays, or moves to the last item
	 * of a shorter list. An empty list closes.
	 */
	setItems( items: readonly ZenLightboxItem[] ): void;
	/**
	 * Measures the stage again. The library does so when its size changes. Does
	 * nothing while closed.
	 */
	update(): void;
	/*
	 * Each of these belongs to a module. It returns false while none that is
	 * set up provides it.
	 */
	zoomIn(): boolean;
	zoomOut(): boolean;
	zoomTo( ratio: number, point?: { x: number; y: number } ): boolean;
	zoomReset(): boolean;
	/** Without `force` it switches. The same for the two below. */
	toggleFullscreen( force?: boolean ): boolean;
	toggleSlideshow( force?: boolean ): boolean;
	toggleThumbnails( force?: boolean ): boolean;
	/** Closes at once and removes every element, listener and timer. */
	destroy(): void;
	/** Adds a listener, the same one only once. Returns what removes it. */
	on< K extends keyof ZenLightboxEventMap >(
		type: K,
		handler: ( event: ZenLightboxEvent< K > ) => void
	): () => void;
	off< K extends keyof ZenLightboxEventMap >(
		type: K,
		handler: ( event: ZenLightboxEvent< K > ) => void
	): void;
}

export interface ZenLightboxOptions {
	items?: readonly ZenLightboxItem[];
	/** What moves the items. Nothing opens without one. */
	engine?: EngineFactory;
	/** Goes on with the first item after the last. True by default. */
	loop?: boolean;
	/**
	 * The features beside the core. Each one is set up at every open, in this
	 * order, when the option with its name is true.
	 */
	modules?: readonly ZenLightboxModule[];
	/** The visible position, such as "3 of 12". True by default. */
	counter?: boolean;
	/** The caption under the item. True by default. */
	caption?: boolean;
	/**
	 * The fullscreen button. True by default; it is absent where the browser has
	 * no fullscreen for elements.
	 */
	fullscreen?: boolean;
	/** Zoom of images. True by default. This and the next four: module `zoom`. */
	zoom?: boolean;
	/** What one step adds to the ratio or takes away, 0.1 to 2. 0.5 by default. */
	zoomStep?: number;
	/**
	 * The highest ratio, 1 to 8. 4 by default. An image stops earlier when its
	 * file has no more detail.
	 */
	zoomMax?: number;
	/**
	 * A click of a mouse or a pen on the image zooms to that place, and back.
	 * True by default.
	 */
	zoomClick?: boolean;
	/**
	 * The wheel of a mouse zooms. True by default. A pinch on a trackpad zooms
	 * without it too.
	 */
	zoomWheel?: boolean;
	/**
	 * Two quick taps of a finger on the image zoom to that place, and back.
	 * True by default.
	 */
	zoomDoubleTap?: boolean;
	/** Items with a video file. True by default. */
	video?: boolean;
	/** YouTube and Vimeo items. True by default. */
	embed?: boolean;
	/** Shows a row of small images. Off by default. */
	thumbnails?: boolean;
	/**
	 * Whether that row is shown at open. True by default. In a window lower than
	 * 480 pixels it starts hidden all the same.
	 */
	thumbnailsOpen?: boolean;
	/** A button that shows one item after the other. False by default. */
	slideshow?: boolean;
	/** How long each item stays in ms, 1000 to 60000. 4000 by default. */
	slideshowInterval?: number;
	/**
	 * Plays from the start. False by default. Not for a visitor who asked for
	 * less motion.
	 */
	slideshowAutoStart?: boolean;
	/** Fades the controls when nothing happens. Off by default. */
	idle?: boolean;
	/** The time until then in ms, 1000 to 60000. 3000 by default. */
	idleDelay?: number;
	/** Length of a move in ms, 0 to 2000. 300 by default. */
	slideDuration?: number;
	/**
	 * How many neighbours are loaded ahead on each side, 0 to 2. 1 by default;
	 * 0 loads the current item only.
	 */
	preload?: number;
	/** Longest wait for an item in ms, 1000 to 120000. 20000 by default. */
	loadTimeout?: number;
	/**
	 * What the host of an image learns about the page: its origin by default.
	 * Covers images, thumbnails and the poster image of a player. HTML has no
	 * such attribute for a video file, its poster and its tracks.
	 */
	referrerPolicy?: 'strict-origin-when-cross-origin' | 'no-referrer';
	/** Also takes `blob:` addresses and `data:` images. */
	allowLocalSources?: boolean;
	/** Texts in another language. English when one is missing. */
	labels?: Partial< ZenLightboxLabels >;
	/** Language of the dialog. Taken from the page when empty. */
	lang?: string;
	dir?: 'auto' | 'ltr' | 'rtl';
	/**
	 * Classes for the dialog, with spaces between them. Each has letters,
	 * digits, `-` and `_`, and does not start with a digit, `-`, `is-`, `has-`
	 * or `zenlightbox`. Others are left out.
	 */
	className?: string;
	/**
	 * The buttons of the toolbar, in this order: IDs of the library, and buttons
	 * of the page. An ID that is not listed is not shown. The close button is
	 * always there.
	 */
	toolbar?: readonly ( string | ToolbarButton )[];
	/** Other drawings for the icons of the library, by name. */
	icons?: Partial< Record< IconName, Icon > >;
	/**
	 * The keys `+`, `=`, `-` and `0`. True by default. The arrows, Home, End,
	 * Escape and Tab always work.
	 */
	shortcuts?: boolean;
	/** A click on the dark background closes. True by default. */
	closeOnBackdrop?: boolean;
	/**
	 * On a touch screen, one finger that pulls a fitted item down closes. False
	 * by default.
	 */
	closeOnSwipeDown?: boolean;
	/**
	 * How the page behind is kept from scrolling. `contain`, the default,
	 * writes nothing outside the dialog. `root` also hides the overflow of
	 * `<html>` while the lightbox is open.
	 */
	scrollLock?: 'contain' | 'root';
	/**
	 * Where focus goes on close: to the `opener` given to open(), or to the one
	 * of the item shown last. The first is the default.
	 */
	returnFocus?: 'opener' | 'current';
	/** Gets focus when that element is gone or cannot take it. */
	focusFallback?: HTMLElement | null;
	/** The same as a call of on() for each entry. */
	on?: {
		[ K in keyof ZenLightboxEventMap ]?: (
			event: ZenLightboxEvent< K >
		) => void;
	};
}

/** How a module declares one option. */
export type OptionSpec =
	| { readonly type: 'boolean'; readonly default: boolean }
	| {
			readonly type: 'number';
			readonly default: number;
			readonly min?: number;
			readonly max?: number;
	  };

/** A text with placeholders such as `{current}`, or a function that makes one. */
export type Label = string | ( ( values: Record< string, string > ) => string );

/** Every text a visitor can see or hear. A feature adds its own key. */
export interface ZenLightboxLabels {
	/** Name of the dialog. */
	dialog: Label;
	close: Label;
	/** Names of the arrows. */
	previous: Label;
	next: Label;
	/** Name of the loading indicator. */
	loading: Label;
	/** Message in place of an item that cannot be shown. */
	error: Label;
	/** The button below that message. */
	retry: Label;
	/** Name of the row of buttons. */
	toolbar: Label;
	/** Play button of a YouTube or Vimeo item without an `alt`. */
	playVideo: Label;
	/** The same with the `alt` of the item as `text`. */
	playVideoNamed: Label;
	/** Name of the player frame. `provider` is YouTube or Vimeo. */
	embedPlayer: Label;
	/** The line under the play button. */
	embedNotice: Label;
	/** The visible position. This one and the next three get `current` and `total`. */
	counter: Label;
	/** Name of the slide of an image, and what is said on arrival. */
	imagePosition: Label;
	/** The same for a video, also one of a video host. */
	videoPosition: Label;
	/** The same for an element. */
	itemPosition: Label;
	/** Joins a `position` and the `text` of the item, or the text `error`. */
	positionWithText: Label;
	/** Name of the caption while it is longer than its box. */
	caption: Label;
	/** Name of the thumbnail row. */
	thumbnails: Label;
	/** Names of the zoom buttons. */
	zoomIn: Label;
	zoomOut: Label;
	zoomReset: Label;
	/** What is said after a zoom. Gets `percent`. */
	zoomLevel: Label;
	/** Names of the buttons that move a zoomed image. */
	panUp: Label;
	panDown: Label;
	panLeft: Label;
	panRight: Label;
	/** The button of the slideshow. It has the second name while that plays. */
	playSlideshow: Label;
	pauseSlideshow: Label;
	/** What is said when it starts, and when it stops. */
	slideshowStarted: Label;
	slideshowPaused: Label;
	/** Names of the button for the row, while it is hidden and while it is shown. */
	showThumbnails: Label;
	hideThumbnails: Label;
	/** The button for fullscreen. It has the second name while that is on. */
	enterFullscreen: Label;
	exitFullscreen: Label;
}

/**
 * Why an item cannot be shown: its address was refused, nothing can show its
 * type, the file did not come, or it took too long.
 */
export type ErrorReason = 'invalid' | 'unsupported' | 'network' | 'timeout';

/** What an item can be. Found by the library when the item does not say it. */
export type ItemType = 'image' | 'video' | 'youtube' | 'vimeo' | 'element';

interface ItemBase {
	type?: ItemType;
	/** Text alternative. Cut to 1,000 characters. */
	alt?: string;
	/**
	 * A text, always shown as such and cut to 5,000 characters. Or an element
	 * that a script built: it is shown as it is, and taken out again.
	 */
	caption?: string | HTMLElement;
	/** Address of a small image for the thumbnail row. */
	thumb?: string;
	/** Pixels of the largest file, 1 to 100000. */
	width?: number;
	height?: number;
	/** The element on the page that stands for this item. */
	opener?: HTMLElement;
}

export interface ImageItem extends ItemBase {
	type?: 'image';
	src: string;
	/** Used only when every address in it is good. */
	srcset?: string;
	/** Used only with `srcset`. At most 500 characters. */
	sizes?: string;
}

/** One file of a video. The browser takes the first one it can play. */
export interface VideoSource {
	src: string;
	/** Its media type, such as `video/webm`. At most 100 characters. */
	type?: string;
}

/** A text track. Its file has to be on the origin of the page. */
export interface VideoTrack {
	src: string;
	/** `captions` by default. */
	kind?: 'captions' | 'subtitles' | 'descriptions' | 'chapters';
	/** Language tag, such as `en`. */
	srclang?: string;
	/** Its name in the menu of the browser. Cut to 300 characters. */
	label?: string;
	/** On from the start. */
	default?: boolean;
}

/** Needs `src` or `sources`. With both, `src` is the first file. */
export interface VideoItem extends ItemBase {
	type: 'video';
	src?: string;
	/** The same video in other formats. The first 8 are read. */
	sources?: readonly VideoSource[];
	/** Address of a still image. The file is then asked for at the press. */
	poster?: string;
	/** The first 16 are read. */
	tracks?: readonly VideoTrack[];
}

/** Needs `videoId` or `src`. */
export interface YouTubeItem extends ItemBase {
	type: 'youtube';
	/** The page of the video. Not used when there is a `videoId`. */
	src?: string;
	/** The 11 characters that name the video. */
	videoId?: string;
	/** Address of a still image. None is asked for at the video host. */
	poster?: string;
	/** Where the video starts, in whole seconds, 0 to 86400. */
	start?: number;
}

/** Needs `videoId` or `src`. */
export interface VimeoItem extends ItemBase {
	type: 'vimeo';
	/** The page of the video. Not used when there is a `videoId`. */
	src?: string;
	/** The digits that name the video. */
	videoId?: string;
	/** The hash of an unlisted video. Used only with `videoId`. */
	videoHash?: string;
	/** Address of a still image. None is asked for at the video host. */
	poster?: string;
}

/** Something else that a script of the page built. */
export interface ElementItem extends ItemBase {
	type?: 'element';
	/** Shown as it is. The same element twice makes the second item invalid. */
	element: HTMLElement;
}

export type ZenLightboxItem =
	| ImageItem
	| VideoItem
	| YouTubeItem
	| VimeoItem
	| ElementItem;
