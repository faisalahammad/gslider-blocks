import {
	DISMISS_FLICK_DISTANCE,
	DISMISS_FLICK_SPEED,
	DISMISS_PART,
	DISMISS_SLOP,
} from './constants.js';

/** The time in ms that tells the speed at the release. */
const SAMPLE_TIME = 100;

const OFFSET = '--zenlightbox-dismiss-offset';
const PROGRESS = '--zenlightbox-dismiss-progress';

/** What has a use for the finger itself. */
const OTHERS =
	'button, a, input, select, textarea, video, audio, iframe, .zenlightbox-element, .zenlightbox-no-drag';

/**
 * Whose drag it is, from the way so far. Null while that is too short to say.
 * The engine draws the line at the same angle.
 */
export function latchDirection(
	dx: number,
	dy: number
): 'down' | 'engine' | null {
	if ( ! ( Math.hypot( dx, dy ) >= DISMISS_SLOP ) ) {
		return null;
	}
	return dy > Math.abs( dx ) ? 'down' : 'engine';
}

/** Whether a release closes. In CSS pixels, and pixels for each ms. */
export const shouldDismiss = (
	distance: number,
	stageHeight: number,
	velocity: number
) =>
	Number.isFinite( distance ) &&
	stageHeight > 0 &&
	( distance > stageHeight * DISMISS_PART ||
		( distance >= DISMISS_FLICK_DISTANCE &&
			velocity > DISMISS_FLICK_SPEED ) );

/**
 * One finger pulls the item down, and the lightbox closes when it lets go far
 * enough or fast enough. Has to be made before the engine is mounted and before
 * the modules start: it hears of a pointer first, and gives the drag back before
 * a pinch takes it.
 */
export function createDismissGesture( {
	dialog,
	stage,
	signal,
	canTake,
	holdDrag,
	close,
}: {
	dialog: HTMLElement;
	stage: HTMLElement;
	signal: AbortSignal;
	/** Whether the item is fitted, at rest, and the lightbox open. */
	canTake: () => boolean;
	/** True keeps the track from following the pointer. */
	holdDrag: ( isHeld: boolean ) => void;
	/** Returns false when the lightbox stays open. */
	close: () => boolean;
} ) {
	/** The finger that may pull, from its press to its release. */
	let finger: { id: number; x: number; y: number } | null = null;
	/** It pulls. */
	let isTaken = false;
	/** The press of that finger must not count as a tap as well. */
	let isSpent = false;
	let samples: { y: number; time: number }[] = [];

	function write( offset: number ) {
		const { style } = dialog;
		if ( offset ) {
			style.setProperty( OFFSET, `${ offset }px` );
			style.setProperty(
				PROGRESS,
				`${ Math.min( 1, offset / ( stage.clientHeight || 1 ) ) }`
			);
		} else {
			style.removeProperty( OFFSET );
			style.removeProperty( PROGRESS );
		}
	}

	/** Ends the drag. The item stays where it is only when that closes. */
	function end( canClose = false ) {
		finger = null;
		if ( ! isTaken ) {
			return;
		}
		isTaken = false;
		holdDrag( false );
		// First: the way back has a transition, and the hand has none.
		dialog.classList.remove( 'is-dismissing' );
		if ( ! ( canClose && close() ) ) {
			write( 0 );
		}
	}

	function press( event: PointerEvent ) {
		const { pointerId: id, pointerType, isPrimary, button } = event;
		isSpent = false;
		// Also for a second finger, which begins a pinch.
		end();
		if (
			isPrimary &&
			button === 0 &&
			( pointerType === 'touch' || pointerType === 'pen' ) &&
			! ( event.target as Element ).closest( OTHERS )
		) {
			finger = { id, x: event.clientX, y: event.clientY };
			samples = [];
		}
	}

	function move( { pointerId, clientX, clientY, timeStamp }: PointerEvent ) {
		if ( finger?.id !== pointerId ) {
			return;
		}
		const dy = clientY - finger.y;
		if ( ! isTaken ) {
			const direction = latchDirection( clientX - finger.x, dy );
			if ( ! direction ) {
				return;
			}
			// Now, and not again for this finger.
			if ( direction === 'engine' || ! canTake() ) {
				finger = null;
				return;
			}
			isTaken = true;
			isSpent = true;
			holdDrag( true );
			dialog.classList.add( 'is-dismissing' );
			try {
				stage.setPointerCapture( pointerId );
			} catch {
				// The pointer is up already.
			}
		}
		samples = samples.filter(
			( { time } ) => timeStamp - time <= SAMPLE_TIME
		);
		samples.push( { y: clientY, time: timeStamp } );
		write( Math.max( 0, dy ) );
	}

	function release( { pointerId, clientY, timeStamp }: PointerEvent ) {
		if ( finger?.id !== pointerId ) {
			return;
		}
		const first = samples.find(
			( { time } ) => timeStamp - time <= SAMPLE_TIME
		);
		end(
			canTake() &&
				shouldDismiss(
					clientY - finger.y,
					stage.clientHeight,
					// No number when no time has passed, which is no flick.
					first
						? ( clientY - first.y ) / ( timeStamp - first.time )
						: 0
				)
		);
	}

	const listen = < K extends keyof HTMLElementEventMap >(
		type: K,
		handler: ( event: HTMLElementEventMap[ K ] ) => void
	) =>
		stage.addEventListener( type, handler as EventListener, {
			capture: true,
			signal,
		} );
	listen( 'pointerdown', press );
	listen( 'pointermove', move );
	listen( 'pointerup', release );
	listen( 'pointercancel', ( { pointerId } ) => {
		if ( finger?.id === pointerId ) {
			end();
		}
	} );
	listen( 'click', ( event ) => {
		if ( isSpent ) {
			isSpent = false;
			event.stopImmediatePropagation();
		}
	} );

	return {
		/** Another item is shown, or the list is new. */
		cancel: () => end(),
	};
}
