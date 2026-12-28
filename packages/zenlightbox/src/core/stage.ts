import type { EngineFactory, StageEngine } from '../engines/engine.js';
import { createElement, setAttr } from './dom.js';
import { prefersReducedMotion } from './preferences.js';
import { report } from './report.js';
import type { ChangeCause } from './types.js';

export interface StageOptions {
	readonly engine: EngineFactory;
	/** Number of items, at least 1. */
	readonly count: number;
	readonly index: number;
	/** Whether the first item follows the last. */
	readonly loop: boolean;
	readonly rtl: boolean;
	/** Name of a slide, also of one of a new list. */
	readonly getName: ( index: number ) => string;
	/** Length of a move in ms. */
	readonly duration: number;
	/** Destroys the engine when it aborts. */
	readonly signal: AbortSignal;
	/** Another item is shown. `index` of the stage has moved already. */
	readonly onChange: ( previousIndex: number, cause: ChangeCause ) => void;
	readonly onSettle: () => void;
	/** A press beside the item: on the stage, the track or a slide itself. */
	readonly onEmptyTap: () => void;
	readonly onDrag: ( isDragging: boolean ) => void;
	/** An animated change begins, comes before `onChange`; null: none runs. */
	readonly onDirection: ( direction: Direction | null ) => void;
}

/** Toward a later or an earlier item. No side of the screen. */
export type Direction = 'forward' | 'backward';

/** An index, or the item beside the current one. */
export type MoveTarget = number | 'next' | 'prev';

export type Stage = ReturnType< typeof createStage >;

/** Whether a value from outside is the index of an entry in the list. */
export const isIndex = ( value: unknown, count: number ): value is number =>
	Number.isInteger( value ) &&
	( value as number ) >= 0 &&
	( value as number ) < count;

/**
 * The direction of a change, or null when there is none. `hint` is the method
 * that was called, and right also where the list goes round. `loop` says that a
 * change without one may have gone round: then a step between the two ends is
 * the short way. Two items have no short way.
 */
export function changeDirection(
	previousIndex: number,
	index: number,
	count: number,
	loop: boolean,
	hint?: 'next' | 'prev'
): Direction | null {
	if (
		previousIndex === index ||
		! isIndex( previousIndex, count ) ||
		! isIndex( index, count )
	) {
		return null;
	}
	if ( hint ) {
		return hint === 'next' ? 'forward' : 'backward';
	}
	const step = index - previousIndex;
	const isRound = loop && count > 2 && Math.abs( step ) === count - 1;
	return step > 0 !== isRound ? 'forward' : 'backward';
}

/** The length of a move, or 0 for a visitor who asked for less motion. */
export const moveDuration = ( duration: number ) =>
	prefersReducedMotion() ? 0 : duration;

/**
 * Builds the stage with one empty slide for each item, and speaks with the
 * engine that moves it. Nothing else does.
 */
export function createStage( options: StageOptions ) {
	const element = createElement( 'div', 'zenlightbox-stage' );
	const track = createElement( 'div', 'zenlightbox-track' );
	element.append( track );
	let slides: readonly HTMLElement[] = [];
	let { index } = options;
	let engine: StageEngine | undefined;
	/** False until the engine runs, while it gets new slides and at the end. */
	let isListening = false;
	/** What asked for the move in progress. */
	let call: {
		readonly cause: ChangeCause;
		readonly hint?: 'next' | 'prev';
		readonly animate: boolean;
	} | null = null;
	/** Whether a `change` waits for its `settle`. */
	let isMoving = false;
	/** What the engine was told about the pointer. It starts with true. */
	let canDrag = true;

	function mark( slide: HTMLElement, isCurrent: boolean ) {
		slide.classList.toggle( 'is-current', isCurrent );
		setAttr( slide, 'inert', ! isCurrent );
		setAttr( slide, 'aria-hidden', isCurrent ? false : 'true' );
	}

	function build( count: number ) {
		slides = Array.from( { length: count }, ( _, position ) => {
			const slide = createElement( 'div', 'zenlightbox-slide' );
			setAttr( slide, 'data-zenlightbox-index', position );
			setAttr( slide, 'role', 'group' );
			setAttr( slide, 'aria-label', options.getName( position ) );
			mark( slide, position === index );
			return slide;
		} );
		track.replaceChildren( ...slides );
	}

	/** Class hooks for the stylesheet of a page. Only while a move is seen. */
	function setHooks(
		direction: Direction | null,
		leaving?: HTMLElement,
		entering?: HTMLElement
	) {
		for ( const slide of slides ) {
			slide.classList.toggle( 'is-leaving', slide === leaving );
			slide.classList.toggle( 'is-entering', slide === entering );
		}
		options.onDirection( direction );
	}

	const isEmptyPart = ( target: EventTarget | null ) =>
		target === element ||
		target === track ||
		slides.includes( target as HTMLElement );

	/** Runs a call of the engine. Returns whether it did not throw. */
	function attempt( call: () => void ) {
		try {
			call();
			return true;
		} catch ( error ) {
			report( 'error', 'the engine failed.', error );
			return false;
		}
	}

	const update = () => void attempt( () => engine?.update() );

	/** Tells the engine when the stage gets another size, until it ends. */
	function watchSize() {
		if ( typeof ResizeObserver !== 'function' ) {
			return;
		}
		let { clientWidth: width, clientHeight: height } = element;
		const observer = new ResizeObserver( () => {
			const { clientWidth, clientHeight } = element;
			// The observer tells the first size too.
			if ( clientWidth !== width || clientHeight !== height ) {
				width = clientWidth;
				height = clientHeight;
				update();
			}
		} );
		observer.observe( element );
		signal.addEventListener( 'abort', () => observer.disconnect() );
	}

	function listen( mounted: StageEngine ) {
		mounted.on( 'change', ( { index: next, byUser } ) => {
			if (
				! isListening ||
				next === index ||
				! isIndex( next, slides.length )
			) {
				return;
			}
			const previousIndex = index;
			index = next;
			isMoving = true;
			mark( slides[ previousIndex ]!, false );
			mark( slides[ next ]!, true );
			const by = byUser ? null : call;
			const direction =
				options.duration && by?.animate !== false
					? changeDirection(
							previousIndex,
							next,
							slides.length,
							// A call to an index does not go round.
							options.loop && byUser,
							by?.hint
					  )
					: null;
			if ( direction ) {
				setHooks( direction, slides[ previousIndex ], slides[ next ] );
			} else {
				setHooks( null );
			}
			options.onChange(
				previousIndex,
				byUser ? 'drag' : by?.cause ?? 'api'
			);
		} );
		mounted.on( 'settle', () => {
			if ( isListening && isMoving ) {
				isMoving = false;
				call = null;
				setHooks( null );
				options.onSettle();
			}
		} );
		mounted.on( 'tap', ( { target } ) => {
			if ( isListening && isEmptyPart( target ) ) {
				options.onEmptyTap();
			}
		} );
		for ( const type of [ 'dragstart', 'dragend' ] as const ) {
			mounted.on( type, () => {
				if ( isListening ) {
					options.onDrag( type === 'dragstart' );
				}
			} );
		}
	}

	/** One item stays where it is. */
	function fitDrag() {
		if ( canDrag !== slides.length > 1 ) {
			canDrag = ! canDrag;
			attempt( () => engine?.setDragEnabled( canDrag ) );
		}
	}

	/** Something else follows the pointer. One item stays where it is after. */
	const holdDrag = ( isHeld: boolean ) =>
		void attempt( () => engine?.setDragEnabled( ! isHeld && canDrag ) );

	build( options.count );
	const { signal } = options;
	// Safari scrolls the page when a drag from here passes the edge.
	element.addEventListener(
		'mousedown',
		( event ) => {
			if ( isEmptyPart( event.target ) ) {
				event.preventDefault();
			}
		},
		{ signal }
	);

	// The browser would drag a ghost of the image, and the track would stay.
	element.addEventListener(
		'dragstart',
		( event ) => event.preventDefault(),
		{ signal }
	);

	return {
		element,

		/** For the modules. There is one once mount() returned true. */
		get engine() {
			return engine!;
		},

		/** The slide of an item in the list. */
		getSlide: ( at: number ) => slides[ at ]!,

		/** The size of the stage has changed. */
		update,

		holdDrag,

		get index() {
			return index;
		},

		get count() {
			return slides.length;
		},

		/**
		 * Starts the engine. The dialog has to be open: before that the stage
		 * has no size. Returns false when the engine cannot start.
		 */
		mount() {
			const isMounted = attempt( () => {
				const created = options.engine();
				engine = created;
				created.mount( element, {
					track,
					slides,
					index,
					loop: options.loop,
					rtl: options.rtl,
					duration: options.duration,
				} );
				listen( created );
			} );
			isListening = isMounted;
			if ( isMounted ) {
				fitDrag();
			}
			if ( isMounted && ! signal.aborted ) {
				watchSize();
			}
			signal.addEventListener( 'abort', () => {
				isListening = false;
				setHooks( null );
				if ( isMounted ) {
					attempt( () => engine?.destroy() );
					return;
				}
				try {
					engine?.destroy();
				} catch {
					// What failed to start may fail to stop. That is told.
				}
			} );
			return isMounted;
		},

		/**
		 * Asks the engine for an item, and keeps the call until it answers. It
		 * may do so later: `index` moves then. Returns whether it took the call,
		 * and false where there is no next or previous item.
		 */
		moveTo(
			target: MoveTarget,
			by: ChangeCause,
			{ animate }: { animate: boolean }
		) {
			const count = slides.length;
			if ( typeof target === 'number' ) {
				call = { cause: by, animate };
				return attempt( () => engine?.goTo( target, { animate } ) );
			}
			const isInside = isIndex(
				index + ( target === 'next' ? 1 : -1 ),
				count
			);
			if ( count < 2 || ! ( isInside || options.loop ) ) {
				return false;
			}
			call = { cause: by, hint: target, animate };
			return attempt( () => {
				if ( isInside || engine?.capabilities.loop ) {
					engine?.[ target ]( { animate } );
				} else {
					engine?.goTo( target === 'next' ? 0 : count - 1, {
						animate,
					} );
				}
			} );
		},

		/** New slides for a new list. `index` is in it. Tells no handler. */
		replace( count: number, at: number ) {
			index = at;
			call = null;
			isMoving = false;
			setHooks( null );
			options.onDrag( false );
			isListening = false;
			build( count );
			attempt( () => engine?.update( { slides, index } ) );
			fitDrag();
			isListening = ! signal.aborted;
		},
	};
}
