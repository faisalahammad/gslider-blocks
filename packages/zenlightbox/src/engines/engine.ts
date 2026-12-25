/**
 * What moves the track. The library owns the stage, the track and one slide
 * element for each item; an engine gets them and nothing else.
 *
 * An engine
 *
 * - reads no option of the lightbox, touches nothing outside the stage, adds no
 *   live region and listens for no key on `document` or `window`;
 * - counts in the order of the items, also when it puts the slides in another
 *   order;
 * - may answer a call later. A `change` comes before the `settle` of the same
 *   move, a burst of moves has one `settle`, and the first item has neither;
 * - ends a drag with `dragend`, then the `change` it causes, in the same task,
 *   then `settle`. A drag that ends on the item it began on has no `change`;
 * - owns the style of the stage, the track and the slides, and may take their
 *   `style` attribute away in destroy(). The library writes none there;
 * - has to bear destroy() and update() while it calls a handler.
 */
export type EngineFactory = () => StageEngine;

export interface EngineMountOptions {
	/** The only child of the stage. */
	track: HTMLElement;
	/** The children of the track, in the order of the items. */
	slides: readonly HTMLElement[];
	index: number;
	loop: boolean;
	rtl: boolean;
	/** Length of a move in ms. 0 means no animation. */
	duration: number;
}

export interface EngineCapabilities {
	readonly loop: boolean;
	readonly rtl: boolean;
	readonly mouseDrag: boolean;
	readonly touchZoom: boolean;
}

/** What an engine reports, by name. */
export interface EngineEventMap {
	/** `byUser` is false when a call of a method caused it. */
	change: { index: number; previousIndex: number; byUser: boolean };
	settle: { index: number };
	/**
	 * A press that did not become a drag. Not the second one of a double click,
	 * whose first may have hit the element that opened the lightbox, and not
	 * one with Ctrl, which opens the context menu on a Mac.
	 */
	tap: {
		target: EventTarget | null;
		x: number;
		y: number;
		pointerType: string;
	};
	dragstart: Record< string, never >;
	dragend: Record< string, never >;
}

/** CSS pixels, to the right and down. */
export interface Point {
	readonly x: number;
	readonly y: number;
}

/** `x` and `y` are the way from the stage centre to the image centre. */
export interface ZoomState extends Point {
	/** 1 is the fitted image. */
	readonly ratio: number;
}

export interface ZoomLimits {
	readonly maxRatio: number;
	/** What in() adds and out() takes away. */
	readonly step: number;
}

/**
 * Zooms one image at a time. Every ratio is moved into the limits, and the image
 * leaves no gap at an edge of the stage. A point is in viewport pixels, and
 * without one it is the centre. Does nothing while no image is attached.
 */
export interface ZoomController {
	/** The image starts fitted. One that was attached before goes back to it. */
	attach( holder: HTMLElement, media: HTMLElement, limits: ZoomLimits ): void;
	detach(): void;
	in( point?: Point ): void;
	out( point?: Point ): void;
	/** To 2, or as far as it goes, and from any zoom back to 1. */
	toggle( point?: Point ): void;
	zoomTo( ratio: number, point?: Point ): void;
	reset(): void;
	readonly ratio: number;
	readonly maxRatio: number;
	pan( dx: number, dy: number ): void;
	/** Whether the image can move no further that way. */
	isAtEdge( direction: 'left' | 'right' | 'up' | 'down' ): boolean;
	/** Once for each real change. Returns what removes the handler. */
	on( type: 'change', handler: ( state: ZoomState ) => void ): () => void;
	destroy(): void;
}

export interface StageEngine {
	/** Called once, when the stage has its size. May throw. */
	mount( stage: HTMLElement, options: EngineMountOptions ): void;
	destroy(): void;
	goTo( index: number, options?: { animate?: boolean } ): void;
	/** May be dropped while a move runs. The same for prev(). */
	next( options?: { animate?: boolean } ): void;
	prev( options?: { animate?: boolean } ): void;
	readonly index: number;
	readonly count: number;
	/**
	 * False stops the track from following the pointer. A drag that has begun is
	 * cancelled: the track goes back to the current item, with `dragend` and no
	 * `change`, and the same press moves nothing more.
	 */
	setDragEnabled( enabled: boolean ): void;
	/** Returns what removes the handler. */
	on< K extends keyof EngineEventMap >(
		type: K,
		handler: ( detail: EngineEventMap[ K ] ) => void
	): () => void;
	/**
	 * Measures again. New slides end the move or the drag in progress and show
	 * `index` at once, with no event.
	 */
	update( options?: {
		slides?: readonly HTMLElement[];
		index?: number;
	} ): void;
	readonly capabilities: EngineCapabilities;
	/** Only of an engine with the capability `touchZoom`. */
	createZoom?(): ZoomController;
}
