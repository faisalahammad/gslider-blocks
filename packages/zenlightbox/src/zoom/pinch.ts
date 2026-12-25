import {
	DOUBLE_TAP_DISTANCE,
	DOUBLE_TAP_MS,
	GLIDE_FRICTION,
	GLIDE_MIN_SPEED,
	PAN_SLOP,
	PINCH_MIN_DISTANCE,
	TAP_MAX_MS,
	TAP_SLOP,
} from '../core/constants.js';
import { prefersReducedMotion } from '../core/preferences.js';
import type { Point, ZoomController } from '../engines/engine.js';
import { type Direction, FITTED, glideStep } from './math.js';

/** What a pointer on the stage did, in viewport pixels. */
export interface GestureInput extends Point {
	/** `cancel` when the browser has taken the pointer away. */
	readonly type: 'down' | 'move' | 'up' | 'cancel';
	readonly id: number;
	readonly pointerType: string;
	/** True for the first finger of those on the screen, and for a mouse. */
	readonly isPrimary: boolean;
	/** Whether the current item can zoom. */
	readonly canZoom: boolean;
	/** Whether it is zoomed, so that a press here can move it. */
	readonly canPan: boolean;
	/** Whether two taps here zoom. */
	readonly canTap: boolean;
	/** In ms, from any start. */
	readonly time: number;
	/** Whether a move that way belongs to the track. */
	readonly isAtEdge: ( direction: Direction ) => boolean;
}

interface Finger extends Point {
	readonly id: number;
	readonly pointerType: string;
}

export interface GestureState {
	/** The first two on the stage, or one mouse or pen. No other one counts. */
	readonly fingers: readonly Finger[];
	/**
	 * `press` may become a pan. `rest` is nobody's here: the track follows it, or
	 * nothing does.
	 */
	readonly mode: 'rest' | 'press' | 'pan' | 'pinch';
	/** Where the first finger came down, and when. */
	readonly origin: Point;
	readonly time: number;
	/** Whether that is a tap if it ends now. */
	readonly isTap: boolean;
	/** The tap before, which waits for a second one. No clock runs. */
	readonly tap: ( Point & { readonly time: number } ) | null;
	/** How far apart the two were when the pinch began. */
	readonly distance: number;
}

/** What is to be done. The point is the middle between the two fingers. */
export type GestureEffect =
	| ( Point & { readonly type: 'pinch' } )
	/** `factor` is counted from the start of the pinch. */
	| ( Point & { readonly type: 'zoom'; readonly factor: number } )
	/** By how much the pointer moved, `isFirst` when that made it a pan. */
	| ( Point & { readonly type: 'pan'; readonly isFirst: boolean } )
	/** The rest of the gesture belongs to the track. */
	| { readonly type: 'leave' }
	/** The second of two taps. */
	| ( Point & { readonly type: 'toggle' } )
	| { readonly type: 'end'; readonly canGlide: boolean };

export const START: GestureState = {
	fingers: [],
	mode: 'rest',
	origin: { x: 0, y: 0 },
	time: 0,
	isTap: false,
	tap: null,
	distance: 0,
};

const measure = ( a: Point, b: Point ) => Math.hypot( a.x - b.x, a.y - b.y );
const middle = ( a: Point, b: Point ): Point => ( {
	x: ( a.x + b.x ) / 2,
	y: ( a.y + b.y ) / 2,
} );

/** Decides what a gesture is. It keeps nothing and touches nothing. */
export function reduceGesture(
	state: GestureState,
	input: GestureInput
): { state: GestureState; effect: GestureEffect | null } {
	const { type, id, x, y, pointerType, isPrimary, canPan, time } = input;
	const { fingers, mode, origin, distance, tap } = state;
	const [ first ] = fingers;
	const finger = { id, x, y, pointerType };
	const same = { state, effect: null };
	const isKnown = fingers.some( ( other ) => other.id === id );
	const end = ( canGlide = false ) =>
		mode === 'pan' || mode === 'pinch'
			? ( { type: 'end', canGlide } as const )
			: null;
	if (
		( type === 'down' || type === 'move' ) &&
		! ( Number.isFinite( x ) && Number.isFinite( y ) )
	) {
		return same;
	}
	if ( type === 'down' ) {
		if (
			! first ||
			isKnown ||
			// The end of the others was not told.
			( isPrimary && pointerType === first.pointerType )
		) {
			return {
				state: {
					...START,
					fingers: [ finger ],
					mode: canPan ? 'press' : 'rest',
					origin: { x, y },
					time,
					isTap: pointerType === 'touch',
					tap,
				},
				effect: end(),
			};
		}
		if (
			fingers.length > 1 ||
			pointerType !== 'touch' ||
			first.pointerType !== 'touch'
		) {
			return same;
		}
		const next = {
			...state,
			fingers: [ first, finger ],
			isTap: false,
			tap: null,
		};
		const apart = measure( first, finger );
		return input.canZoom && apart >= PINCH_MIN_DISTANCE
			? {
					state: { ...next, mode: 'pinch', distance: apart },
					effect: { type: 'pinch', ...middle( first, finger ) },
			  }
			: { state: next, effect: null };
	}
	if ( ! first || ! isKnown ) {
		return same;
	}
	if ( type === 'move' ) {
		const [ a = first, b = first ] = fingers.map( ( other ) =>
			other.id === id ? finger : other
		);
		const next = {
			...state,
			fingers: fingers.length > 1 ? [ a, b ] : [ a ],
			isTap: state.isTap && measure( finger, origin ) < TAP_SLOP,
		};
		if ( mode === 'pinch' ) {
			return {
				state: next,
				effect: {
					type: 'zoom',
					factor: measure( a, b ) / distance,
					...middle( a, b ),
				},
			};
		}
		if ( mode === 'rest' || id !== first.id ) {
			return { state: next, effect: null };
		}
		if ( mode === 'pan' ) {
			return {
				state: next,
				effect: {
					type: 'pan',
					isFirst: false,
					x: x - first.x,
					y: y - first.y,
				},
			};
		}
		if ( measure( finger, origin ) < PAN_SLOP ) {
			return { state: next, effect: null };
		}
		// Now, and not again in this gesture.
		const dx = x - origin.x;
		const dy = y - origin.y;
		const isLeaving =
			Math.abs( dx ) > Math.abs( dy ) &&
			input.isAtEdge( dx < 0 ? 'left' : 'right' );
		if ( ! canPan || isLeaving ) {
			return {
				state: { ...next, mode: 'rest', isTap: false },
				effect: canPan ? { type: 'leave' } : null,
			};
		}
		return {
			state: { ...next, mode: 'pan', isTap: false },
			effect: { type: 'pan', isFirst: true, x: dx, y: dy },
		};
	}
	const left =
		type === 'up' ? fingers.filter( ( other ) => other.id !== id ) : [];
	if (
		type === 'up' &&
		state.isTap &&
		input.canTap &&
		time - state.time <= TAP_MAX_MS
	) {
		// A third tap begins a new pair.
		return tap &&
			state.time - tap.time <= DOUBLE_TAP_MS &&
			measure( finger, tap ) <= DOUBLE_TAP_DISTANCE
			? { state: START, effect: { type: 'toggle', x, y } }
			: { state: { ...START, tap: { x, y, time } }, effect: null };
	}
	if ( ! left.length ) {
		return { state: START, effect: end( type === 'up' ) };
	}
	// One of two. After a pinch the other one goes on, from where it is.
	const goesOn =
		mode === 'pinch' ? canPan : mode === 'pan' && id !== first.id;
	return {
		state: { ...START, fingers: left, mode: goesOn ? 'pan' : 'rest' },
		effect: goesOn ? null : end(),
	};
}

const TYPES: Record< string, GestureInput[ 'type' ] > = {
	pointerdown: 'down',
	pointermove: 'move',
	pointerup: 'up',
	pointercancel: 'cancel',
	lostpointercapture: 'cancel',
};

/** The time in ms that tells the speed of a pan at its end. */
const SAMPLE_TIME = 100;
/** The length of a frame for which the friction is given, in ms. */
const FRAME_TIME = 1000 / 60;

/**
 * Zooms with two fingers on the stage and moves a zoomed image with one, or
 * with a mouse or a pen. It writes once in each frame.
 */
export function createPinchRecognizer( {
	stage,
	controller,
	signal,
	canLeave,
	canTap,
	onStart,
	onEnd,
	onLeave,
	onRelease,
}: {
	stage: HTMLElement;
	controller: ZoomController;
	signal: AbortSignal;
	/** Whether there is another item to go to. */
	canLeave: () => boolean;
	/** Whether two taps on this element zoom. */
	canTap: ( target: Element ) => boolean;
	onStart: () => void;
	/** The image stays as it is. `isCut` when it was not the hand. */
	onEnd: ( isCut: boolean ) => void;
	/** The track has to follow the pointer from now on. */
	onLeave: () => void;
	/** After one of these no pointer is on the stage any more. */
	onRelease: () => void;
} ) {
	let state = START;
	let image = FITTED;
	/** The image and the point between the fingers when the pinch began. */
	let from = { image, point: START.origin };
	/** The hand zooms or moves the image. */
	let isActive = false;
	/** From the start of that until the last pointer is up. */
	let isHeld = false;
	let isGliding = false;
	let write: ( () => void ) | null = null;
	let frame = 0;
	/** How far a pan has moved and is not written. */
	let way = START.origin;
	/** The moves of a pan: when, and by how much. */
	let samples: ( Point & { time: number } )[] = [];

	controller.on( 'change', ( next ) => ( image = next ) );

	function flush() {
		const run = write;
		if ( run ) {
			cancelAnimationFrame( frame );
			write = null;
			run();
		}
	}

	function plan( run: () => void ) {
		if ( ! write ) {
			frame = requestAnimationFrame( flush );
		}
		write = run;
	}

	/**
	 * What was between the fingers at the start goes where their middle is now.
	 * It is counted from the start and not from the last frame: near the fitted
	 * size the image is held in the centre, and it has to come back from there.
	 */
	function zoom( factor: number, point: Point ) {
		const { ratio } = from.image;
		// Two fingers on one place have the factor 0.
		controller.zoomTo( Math.max( 1, ratio * factor ), point );
		const { left, top, width, height } = stage.getBoundingClientRect();
		const scale = controller.ratio / ratio;
		const place = ( now: number, then: number, was: number, at: number ) =>
			now - at - ( then - at - was ) * scale;
		controller.pan(
			place( point.x, from.point.x, from.image.x, left + width / 2 ) -
				image.x,
			place( point.y, from.point.y, from.image.y, top + height / 2 ) -
				image.y
		);
	}

	/** Ends all of it, and the pointers do nothing until the next gesture. */
	function stop( isCut = true ) {
		// The next tap may be on another image.
		state = { ...state, tap: null };
		if ( isActive || isGliding ) {
			isActive = false;
			isGliding = false;
			cancelAnimationFrame( frame );
			write = null;
			way = START.origin;
			onEnd( isCut );
		}
	}

	/**
	 * Goes on after a quick release, slower and slower. False when the release
	 * was not quick.
	 */
	function glide( now: number ) {
		const recent = samples.filter(
			( { time } ) => now - time <= SAMPLE_TIME
		);
		// The way of the first sample was made before its time.
		const time = now - ( recent.shift()?.time ?? now );
		const sum = ( key: 'x' | 'y' ) =>
			recent.reduce( ( all, sample ) => all + sample[ key ], 0 );
		let speed = Math.hypot( sum( 'x' ), sum( 'y' ) ) / time;
		// Also when there is no time, and the speed is no number.
		if ( ! ( speed > GLIDE_MIN_SPEED ) || prefersReducedMotion() ) {
			return false;
		}
		const angle = Math.atan2( sum( 'y' ), sum( 'x' ) );
		isGliding = true;
		let last = performance.now();
		const step = () => {
			const next = performance.now();
			const passed = next - last;
			last = next;
			const before = image;
			controller.pan(
				Math.cos( angle ) * speed * passed,
				Math.sin( angle ) * speed * passed
			);
			speed = glideStep(
				speed,
				GLIDE_FRICTION ** ( passed / FRAME_TIME )
			);
			// At its bounds the image does not change any more.
			if ( ! speed || ( passed && image === before ) ) {
				stop( false );
			} else if ( isGliding ) {
				frame = requestAnimationFrame( step );
			}
		};
		frame = requestAnimationFrame( step );
		return true;
	}

	/** `ids` are the pointers that the stage takes. */
	function begin( ids: readonly Finger[] ) {
		for ( const { id } of ids ) {
			try {
				// Not before: a tap would hit the stage and not the image.
				stage.setPointerCapture( id );
			} catch {
				// The pointer is up already.
			}
		}
		if ( ! isActive ) {
			isHeld = true;
			onStart();
			isActive = true;
		}
	}

	function handle( event: PointerEvent ) {
		const { pointerId: id, pointerType, isPrimary, timeStamp } = event;
		const target = event.target as Element;
		let type = TYPES[ event.type ]!;
		if (
			// The element under a finger holds it, and loses it when the stage
			// takes it.
			( event.type === 'lostpointercapture' && target !== stage ) ||
			( type === 'down' && event.button > 0 )
		) {
			return;
		}
		if (
			type === 'move' &&
			state.fingers.length &&
			pointerType === 'mouse' &&
			! event.buttons
		) {
			// The button came up outside the window.
			type = 'cancel';
		}
		if ( type !== 'move' ) {
			flush();
		}
		if ( type === 'down' && isGliding ) {
			stop( false );
		}
		const { effect, state: next } = reduceGesture( state, {
			type,
			id,
			pointerType,
			isPrimary,
			x: event.clientX,
			y: event.clientY,
			canZoom: controller.maxRatio > 1,
			canPan:
				controller.ratio > 1 &&
				! target.closest( '.zenlightbox-no-drag' ),
			canTap: canTap( target ),
			time: timeStamp,
			isAtEdge: ( direction ) =>
				canLeave() && controller.isAtEdge( direction ),
		} );
		state = next;
		if ( effect?.type === 'pinch' ) {
			begin( state.fingers );
			samples = [];
			from = { image, point: effect };
		} else if ( effect?.type === 'zoom' && isActive ) {
			plan( () => zoom( effect.factor, effect ) );
		} else if ( effect?.type === 'pan' ) {
			if ( effect.isFirst ) {
				samples = [];
				begin( state.fingers );
			}
			if ( isActive ) {
				const { x, y } = effect;
				samples.push( { x, y, time: timeStamp } );
				way = { x: way.x + x, y: way.y + y };
				plan( () => {
					const { x: dx, y: dy } = way;
					way = START.origin;
					controller.pan( dx, dy );
				} );
			}
		} else if ( effect?.type === 'leave' ) {
			isHeld = true;
			onLeave();
		} else if ( effect?.type === 'toggle' ) {
			controller.toggle( effect );
		} else if ( effect?.type === 'end' && isActive ) {
			if ( effect.canGlide && glide( timeStamp ) ) {
				isActive = false;
			} else {
				stop( false );
			}
		}
		if ( isHeld && ! state.fingers.length ) {
			isHeld = false;
			onRelease();
		}
	}

	for ( const type of Object.keys( TYPES ) ) {
		stage.addEventListener( type, handle as EventListener, {
			capture: true,
			signal,
		} );
	}

	return {
		stop,
		get isActive() {
			return isActive;
		},
		get isHeld() {
			return isHeld;
		},
	};
}
