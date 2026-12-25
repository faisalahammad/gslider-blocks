import type {
	EngineEventMap,
	EngineFactory,
	EngineMountOptions,
	StageEngine,
} from './engine.js';

/** The members of a Swiper that the engine uses. */
export interface SwiperInstance {
	readonly realIndex: number;
	readonly activeIndex: number;
	readonly animating: boolean;
	allowTouchMove: boolean;
	slideTo( index: number, speed?: number, runCallbacks?: boolean ): unknown;
	slideToLoop(
		index: number,
		speed?: number,
		runCallbacks?: boolean
	): unknown;
	slideNext( speed?: number ): unknown;
	slidePrev( speed?: number ): unknown;
	// The names and the handlers of its events are its own.
	on( type: never, handler: never ): unknown;
	update(): void;
	recalcSlides(): void;
	updateSlides(): void;
	destroy( deleteInstance?: boolean, cleanStyles?: boolean ): unknown;
}

/** The constructor of Swiper 14 or later. */
export type SwiperConstructor = new (
	element: HTMLElement,
	options: never
) => SwiperInstance;

/**
 * Its handlers get the Swiper and, for a press, the event of the browser. Swiper 5
 * leaves the Swiper out, so nothing here counts on a place in the list.
 */
type Listen = (
	type: string,
	handler: ( ...args: ( SwiperInstance | PointerEvent )[] ) => void
) => void;

/** A press that moves less than this, in CSS pixels, is still a press. */
const TAP_TOLERANCE = 5;

const NO_DRAG = 'zenlightbox-no-drag';

const PREFIX = 'zenlightbox-engine-';

/** What never changes. Each name was read in Swiper 14.5.0. */
const PARAMETERS = {
	slidesPerView: 1,
	// It listens on the document, and the dialog has its own keys.
	keyboard: { enabled: false },
	// Its live region would repeat what the library says.
	a11y: { enabled: false },
	wrapperClass: 'zenlightbox-track',
	slideClass: 'zenlightbox-slide',
	noSwipingClass: NO_DRAG,
	// While a move runs the track may leave a part of the stage free. A press there
	// counts too.
	touchEventsTarget: 'container',
	// Private to the engine, so that a stylesheet for the sliders of the page
	// finds none of its own classes in the dialog.
	containerModifierClass: PREFIX,
	slideActiveClass: `${ PREFIX }active`,
	slidePrevClass: `${ PREFIX }prev`,
	slideNextClass: `${ PREFIX }next`,
	slideVisibleClass: `${ PREFIX }visible`,
	slideFullyVisibleClass: `${ PREFIX }fully-visible`,
	slideBlankClass: `${ PREFIX }blank`,
	runCallbacksOnInit: false,
	// Or a press on the next button is lost while a move runs.
	loopPreventsSliding: false,
	simulateTouch: true,
	// The stage tells its size to update(). With loop Swiper would go back to the
	// item of that time a frame later, also when the visitor has moved on.
	updateOnWindowResize: false,
};

function findConstructor( given: SwiperConstructor | undefined ) {
	const found: unknown = given ?? Reflect.get( globalThis, 'Swiper' );
	if ( typeof found !== 'function' ) {
		throw new Error( 'Swiper is missing.' );
	}
	return found as new (
		element: HTMLElement,
		options: Record< string, unknown >
	) => SwiperInstance;
}

/**
 * Moves the items with Swiper: swipe, mouse drag and loop. The page hands its
 * constructor over; without one `globalThis.Swiper` is read when the lightbox
 * opens. Nothing opens when there is none.
 */
export function swiperEngine( config?: {
	Swiper?: SwiperConstructor;
} ): EngineFactory {
	return () => createEngine( () => findConstructor( config?.Swiper ) );
}

function createEngine(
	find: () => ReturnType< typeof findConstructor >
): StageEngine {
	const handlers: {
		[ K in keyof EngineEventMap ]: Set<
			( detail: EngineEventMap[ K ] ) => void
		>;
	} = {
		change: new Set(),
		settle: new Set(),
		tap: new Set(),
		dragstart: new Set(),
		dragend: new Set(),
	};
	const controller = new AbortController();
	const { signal } = controller;
	let queue: ( () => void )[] = [];
	let Swiper: ReturnType< typeof findConstructor >;
	let stage: HTMLElement;
	let options: EngineMountOptions;
	let swiper: SwiperInstance | null = null;
	/** The index reported last. */
	let index = 0;
	/** Calls of a method that wait for their `realIndexChange`. */
	let pending = 0;
	let isCalling = false;
	let isDragging = false;
	/** Whether a `change` waits for its `settle`. */
	let isMoving = false;
	let canDrag = true;
	/** A press that is one so far. The click after it says how it ended. */
	let press: string | null = null;
	/** Where a press began while the track follows no drag. */
	let start: PointerEvent | null = null;
	/** The kind of pointer that went down last. */
	let pointer = '';
	let frame = 0;

	const isNear = ( x: number, y: number ) =>
		!! start &&
		Math.hypot( x - start.clientX, y - start.clientY ) < TAP_TOLERANCE;

	/**
	 * Tells the handlers when no code of Swiper runs any more: one of them may
	 * destroy it, and it cannot bear that in the middle of its own event. That
	 * is still the same task.
	 */
	function report< K extends keyof EngineEventMap >(
		type: K,
		detail: EngineEventMap[ K ]
	) {
		queue.push( () => {
			for ( const handler of [ ...handlers[ type ] ] ) {
				handler( detail );
			}
		} );
		if ( ! isCalling ) {
			queueMicrotask( flush );
		}
	}

	function flush() {
		for ( let next = queue.shift(); next; next = queue.shift() ) {
			next();
		}
	}

	function setDragging( isActive: boolean ) {
		if ( isDragging !== isActive ) {
			isDragging = isActive;
			report( isActive ? 'dragstart' : 'dragend', {} );
		}
	}

	/**
	 * Swiper waits for the `transitionend` of the track. It never comes when a
	 * rule of the page forbids transitions, or when a second move goes back to
	 * the place where the first began.
	 */
	function endWithoutTransition( current: SwiperInstance ) {
		cancelAnimationFrame( frame );
		frame = requestAnimationFrame( () => {
			const { track } = options;
			if (
				current === swiper &&
				current.animating &&
				! track.getAnimations().length
			) {
				track.dispatchEvent( new Event( 'transitionend' ) );
			}
		} );
	}

	/**
	 * Swiper has no call for this. Without the two marks it takes the pointer for
	 * one that is up, whether it follows it by pointer or by touch events, and it
	 * forgets the way so far: a release would turn the page. The next press sets
	 * them again.
	 */
	function cancelDrag( current: SwiperInstance ) {
		const { touchEventsData } = current as { touchEventsData?: object };
		if ( touchEventsData ) {
			Object.assign( touchEventsData, {
				isTouched: false,
				isMoved: false,
			} );
		}
		current.slideTo( current.activeIndex );
		setDragging( false );
	}

	/**
	 * Before version 9 loop goes round over copies of the slides, made before the
	 * items were in them. Swiper stays on an empty one until the next move.
	 */
	function leaveCopy( current: SwiperInstance ) {
		const { slides } = current as { slides?: ArrayLike< HTMLElement > };
		const active = slides?.[ current.activeIndex ];
		if ( active && ! options.slides.includes( active ) ) {
			current.slideToLoop( current.realIndex, 0, false );
		}
	}

	function create() {
		index = options.index;
		pending = 0;
		isMoving = false;
		press = null;
		const current = new Swiper( stage, {
			...PARAMETERS,
			initialSlide: index,
			loop: options.loop,
			speed: options.duration,
			allowTouchMove: canDrag,
		} );
		for ( const name of [ 'slideTo', 'on', 'destroy' ] as const ) {
			if ( typeof current?.[ name ] !== 'function' ) {
				throw new Error( 'This Swiper is of another kind.' );
			}
		}
		swiper = current;
		const listen = current.on.bind( current ) as unknown as Listen;
		listen( 'realIndexChange', () => {
			const { realIndex } = current;
			const byUser = ! pending;
			pending = Math.max( 0, pending - 1 );
			if ( realIndex !== index ) {
				const previousIndex = index;
				index = realIndex;
				isMoving = true;
				report( 'change', { index, previousIndex, byUser } );
			}
		} );
		listen( 'transitionStart', () => endWithoutTransition( current ) );
		// Not `slideChangeTransitionEnd`: Swiper leaves it out when an update() came
		// on the way, as when the next caption has another height.
		listen( 'transitionEnd', () => {
			leaveCopy( current );
			if ( isMoving ) {
				isMoving = false;
				report( 'settle', { index } );
			}
		} );
		const startDrag = () => {
			if ( ! isDragging ) {
				// A call that Swiper refused must not claim the change of a drag.
				pending = 0;
				setDragging( true );
			}
		};
		listen( 'sliderFirstMove', startDrag );
		// The first move is not told when the press was on a button with focus.
		listen( 'sliderMove', startDrag );
		listen( 'touchEnd', () => setDragging( false ) );
		listen( 'touchStart', () => ( press = null ) );
		listen( 'tap', ( ...args ) => {
			const event = args.find( ( arg ) => arg !== current ) as
				| PointerEvent
				| undefined;
			// Before version 9 it can be a touch or a mouse event, which has none.
			press = event?.pointerType || pointer;
		} );
	}

	/**
	 * With loop Swiper puts the slides in another order as it goes round, and
	 * moves by that order: to the left for a later item. When the target lies on
	 * the wrong side, the slides go back to the order of the items first. The
	 * current one is not touched, because a player in it would load again.
	 */
	function turnToOrder( current: SwiperInstance, next: number ) {
		const { track, slides } = options;
		const { realIndex } = current;
		const from = slides[ realIndex ];
		const to = slides[ next ];
		if ( ! from || ! to || from === to ) {
			return;
		}
		// Both are children of the track, so this is the whole answer.
		const isAfter =
			from.compareDocumentPosition( to ) ===
			Node.DOCUMENT_POSITION_FOLLOWING;
		if ( isAfter === next > realIndex ) {
			return;
		}
		// The order is the one of the items, begun in another place.
		const order = [ ...track.children ];
		const start = order.indexOf( slides[ 0 ]! );
		if ( order.indexOf( from ) < start ) {
			track.prepend( ...order.slice( start ) );
		} else {
			track.append( ...order.slice( 0, start ) );
		}
		current.recalcSlides();
		current.updateSlides();
		current.slideTo( realIndex, 0, false );
		// Or the move would begin where the slide was before.
		void track.clientLeft;
	}

	/** Takes the Swiper away, and what it still had to say. */
	function remove() {
		const current = swiper;
		swiper = null;
		queue = [];
		isDragging = false;
		cancelAnimationFrame( frame );
		current?.destroy( true, true );
	}

	function move(
		run: ( current: SwiperInstance, speed?: number ) => unknown,
		{ animate = true }: { animate?: boolean } = {}
	) {
		if ( ! swiper ) {
			return;
		}
		const before = pending;
		const wasMoving = isMoving;
		pending++;
		// With loop Swiper first puts the slides in order, and that has an end too.
		// It is none of the move that this one breaks off.
		isMoving = false;
		const from = index;
		isCalling = true;
		try {
			if ( run( swiper, animate ? undefined : 0 ) === false ) {
				pending = before;
			}
		} finally {
			isCalling = false;
			if ( index === from ) {
				isMoving = wasMoving;
			}
		}
		flush();
	}

	return {
		mount( element, given ) {
			Swiper = find();
			stage = element;
			options = given;
			create();
			stage.addEventListener(
				'click',
				( { target, clientX: x, clientY: y, detail, ctrlKey } ) => {
					const pointerType =
						press ?? ( isNear( x, y ) ? start!.pointerType : null );
					if ( pointerType !== null && detail < 2 && ! ctrlKey ) {
						report( 'tap', { target, x, y, pointerType } );
					}
					press = null;
					start = null;
				},
				{ capture: true, signal }
			);
			// Without drag Swiper takes the smallest move of the mouse for the
			// end of a press, and nobody holds a mouse that still.
			stage.addEventListener(
				'pointerdown',
				( event ) => {
					const { target, isPrimary, button } = event;
					pointer = event.pointerType;
					start =
						! canDrag &&
						isPrimary &&
						button === 0 &&
						! ( target as Element ).closest( `.${ NO_DRAG }` )
							? event
							: null;
				},
				{ capture: true, signal }
			);
			// One that went away and came back has moved the zoomed image.
			stage.addEventListener(
				'pointermove',
				( { clientX, clientY } ) => {
					if ( ! isNear( clientX, clientY ) ) {
						start = null;
					}
				},
				{ capture: true, signal }
			);
			// Swiper leaves it alone outside Safari, and would go on following
			// the pointer. A finger also sends an event that it does follow.
			stage.addEventListener(
				'pointercancel',
				( event ) => {
					const { onTouchEnd } = ( swiper ?? {} ) as {
						onTouchEnd?: unknown;
					};
					if ( isDragging && typeof onTouchEnd === 'function' ) {
						onTouchEnd( new PointerEvent( 'pointerup', event ) );
					}
				},
				{ signal }
			);
		},
		destroy() {
			controller.abort();
			remove();
		},
		goTo( next, how ) {
			move( ( current, speed ) => {
				if ( ! options.loop ) {
					return current.slideTo( next, speed );
				}
				turnToOrder( current, next );
				return current.slideToLoop( next, speed );
			}, how );
		},
		next( how ) {
			move( ( current, speed ) => current.slideNext( speed ), how );
		},
		prev( how ) {
			move( ( current, speed ) => current.slidePrev( speed ), how );
		},
		get index() {
			return index;
		},
		get count() {
			return options?.slides.length ?? 0;
		},
		setDragEnabled( enabled ) {
			canDrag = enabled;
			if ( swiper ) {
				swiper.allowTouchMove = enabled;
				if ( isDragging && ! enabled ) {
					cancelDrag( swiper );
				}
			}
		},
		on( type, handler ) {
			handlers[ type ].add( handler );
			return () => void handlers[ type ].delete( handler );
		},
		update( given = {} ) {
			if ( ! given.slides && given.index === undefined ) {
				swiper?.update();
				return;
			}
			options = { ...options, index, ...given };
			remove();
			// In loop mode Swiper has put the old ones back.
			options.track.replaceChildren( ...options.slides );
			create();
		},
		capabilities: Object.freeze( {
			loop: true,
			rtl: true,
			mouseDrag: true,
			touchZoom: false,
		} ),
	};
}
