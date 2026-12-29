/**
 * The type Spotlight: a round lens shows the after image at the place the
 * visitor looks at. The mouse takes it along, a finger places or drags it, two
 * range inputs move it by key, and a button shows the whole after image.
 */

import isHandleOnly from '../dragArea';
import { directionOfTravel, pictureEdges } from '../position';
import type { Edges } from '../position';
import { holdAutoplay, shareSwipe } from '../slider';
import type { SpareSwipe } from '../slider';

/** Center of the lens, in percent from the left and the top of the picture. */
interface Place {
	x: number;
	y: number;
}

const X = '--gslider-ba-x';
const Y = '--gslider-ba-y';
const CENTER: Place = { x: 50, y: 50 };

const RETURNING = 'is-lens-returning';
const REVEALED = 'is-revealed';

/** Hides the ring of a focus that a press gave, until a key is used. */
const POINTER_FOCUS = 'is-pointer-focus';

/** Time constants of the way to a mouse and to a finger, in ms. */
const MOUSE_PACE = 35;
const FINGER_PACE = 70;

/** Time in ms of the way back to the center. The stylesheet has the same. */
const RETURN_TIME = 200;

/** Time in ms after which a press of a finger is no tap any more. */
const TAP_TIME = 300;

/** So far above a finger, in px, the hand does not hide the lens. */
const LIFT = 72;

/** This near, in percent, the lens is there. */
const NEAR = 0.05;

interface Press {
	pointerId: number;
	clientX: number;
	clientY: number;
	time: number;
	/** Where the lens was. */
	start: Place;
	isDragging: boolean;
	/** From the finger to the center of a lens that is held, in percent. */
	grip?: Place;
}

const clamp = ( value: number ) => Math.min( Math.max( value, 0 ), 100 );

const toPercent = ( at: number, { left, right }: Edges ) =>
	( ( at - left ) / ( right - left ) ) * 100;

/**
 * Starts one comparison.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops it.
 */
export const initSpotlight = ( wrapper: HTMLElement ): ( () => void ) => {
	const find = < Found extends HTMLElement >( name: string ) =>
		wrapper.querySelector< Found >( `.gslider-before-after${ name }` );
	const figure = find( '' );
	const frame = find( '-frame' );
	const lens = find( '-lens' );
	const inputX = find< HTMLInputElement >( '-lens-range.is-x' );
	const inputY = find< HTMLInputElement >( '-lens-range.is-y' );
	const button = find( '-reveal' );
	if ( ! figure || ! frame || ! lens || ! inputX || ! inputY || ! button ) {
		return () => {};
	}

	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let press: Press | null = null;
	/** The pointer that keeps the sliders around the frame waiting. */
	let held: { pointerId: number; release: () => void } | null = null;
	let request = 0;
	let timer = 0;
	let target = CENTER;
	let value = CENTER;
	let pace = MOUSE_PACE;
	let last = 0;

	const isRevealed = () => figure.classList.contains( REVEALED );

	/** The place that is seen now, also on the way back to the center. */
	const currentPlace = (): Place => {
		const style = view.getComputedStyle( frame );
		const read = ( name: string ) => {
			const place = parseFloat( style.getPropertyValue( name ) );
			return Number.isNaN( place ) ? 50 : place;
		};
		return { x: read( X ), y: read( Y ) };
	};

	// The keys go on from where the pointer left the lens.
	const tellInputs = ( { x, y }: Place ) => {
		inputX.value = String( Math.round( x ) );
		inputY.value = String( Math.round( 100 - y ) );
	};

	const put = ( place: Place ) => {
		frame.style.setProperty( X, `${ +place.x.toFixed( 2 ) }%` );
		frame.style.setProperty( Y, `${ +place.y.toFixed( 2 ) }%` );
		tellInputs( place );
	};

	/** The lens stays where it is seen now. */
	const rest = () => {
		view.cancelAnimationFrame( request );
		view.clearTimeout( timer );
		request = 0;
		if ( wrapper.classList.contains( RETURNING ) ) {
			put( currentPlace() );
			wrapper.classList.remove( RETURNING );
		}
	};

	const step = ( now: number ) => {
		// A frame has the time of its start, which can be before the event that
		// asked for it.
		const part = 1 - Math.exp( -Math.max( 0, now - last ) / pace );
		last = now;
		value = {
			x: value.x + ( target.x - value.x ) * part,
			y: value.y + ( target.y - value.y ) * part,
		};
		const isThere =
			Math.hypot( target.x - value.x, target.y - value.y ) < NEAR;
		put( isThere ? target : value );
		request = isThere ? 0 : view.requestAnimationFrame( step );
	};

	const goTo = ( { x, y }: Place, newPace: number ) => {
		target = { x: clamp( x ), y: clamp( y ) };
		pace = newPace;
		if ( view.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
			rest();
			put( target );
		} else if ( ! request ) {
			rest();
			value = currentPlace();
			last = view.performance.now();
			request = view.requestAnimationFrame( step );
		}
	};

	const goBack = () => {
		// Nothing is written on a page where no pointer has moved the lens.
		if ( ! frame.style.getPropertyValue( X ) ) {
			return;
		}
		rest();
		wrapper.classList.add( RETURNING );
		frame.style.removeProperty( X );
		frame.style.removeProperty( Y );
		tellInputs( CENTER );
		timer = view.setTimeout(
			() => wrapper.classList.remove( RETURNING ),
			RETURN_TIME
		);
	};

	/**
	 * Not limited to the picture: a finger can leave it during a drag.
	 *
	 * @param event         The event.
	 * @param event.clientX
	 * @param event.clientY
	 * @return Place of the pointer.
	 */
	const placeOf = ( { clientX, clientY }: MouseEvent ): Place => ( {
		x: toPercent( clientX, pictureEdges( frame ) ),
		y: toPercent( clientY, pictureEdges( frame, true ) ),
	} );

	const travelOf = ( { clientX, clientY }: PointerEvent, from: Press ) =>
		directionOfTravel( clientX - from.clientX, clientY - from.clientY );

	const letGo = () => {
		held?.release();
		held = null;
	};

	const isOther = ( { pointerId }: PointerEvent ) =>
		pointerId !== press?.pointerId;

	const isOnButton = ( { target: element }: Event ) =>
		!! ( element as Element ).closest( 'button' );

	const onDown = ( event: PointerEvent ) => {
		// A tap on a button in the frame is none on the picture.
		if ( isOnButton( event ) ) {
			return;
		}
		if ( ! event.isPrimary ) {
			// Two fingers zoom the page. The first one is no tap and no drag then.
			if ( ! press?.isDragging ) {
				press = null;
				letGo();
			}
			return;
		}
		// The release of the last press can get lost.
		letGo();
		press = null;
		const isMouse = event.pointerType === 'mouse';
		const isOnLens = lens.contains( event.target as Node );
		// A mouse always has the lens under it. A finger beside the lens takes it
		// along sideways only, and the whole picture has no lens.
		let spare: SpareSwipe = isMouse || isOnLens ? 'none' : 'up-down';
		if ( isRevealed() ) {
			spare = 'any';
		}
		shareSwipe( frame, spare );
		if ( isRevealed() || event.button !== 0 ) {
			return;
		}
		const { pointerId, clientX, clientY, timeStamp } = event;
		held = { pointerId, release: holdAutoplay( frame ) };
		if ( isMouse ) {
			return;
		}
		const start = currentPlace();
		press = {
			pointerId,
			clientX,
			clientY,
			time: timeStamp,
			start,
			isDragging: false,
		};
		if ( isOnLens ) {
			rest();
			const { x, y } = placeOf( event );
			press.grip = { x: start.x - x, y: start.y - y };
		}
	};

	const onLeave = ( { pointerType }: PointerEvent ) => {
		// The keys go on from where the lens is.
		if (
			pointerType === 'mouse' &&
			! isRevealed() &&
			( wrapper.classList.contains( POINTER_FOCUS ) ||
				! lens.querySelector( ':focus-visible' ) )
		) {
			goBack();
		}
	};

	const onMove = ( event: PointerEvent ) => {
		if ( event.pointerType === 'mouse' ) {
			// The release can get lost, for example to a context menu.
			if ( ! event.buttons ) {
				letGo();
			}
			if ( isOnButton( event ) ) {
				onLeave( event );
			} else if ( ! isRevealed() ) {
				goTo( placeOf( event ), MOUSE_PACE );
			}
			return;
		}
		if ( ! press || isOther( event ) ) {
			return;
		}
		if ( ! press.isDragging ) {
			const travel = travelOf( event, press );
			// A finger that goes up or down beside the lens scrolls the page, and
			// one that goes sideways scrolls the row of the cases, if they are one.
			if (
				travel &&
				! press.grip &&
				( travel === 'across' ||
					isHandleOnly( view.getComputedStyle( frame ) ) )
			) {
				press = null;
				letGo();
			}
			if ( ! travel || ! press ) {
				return;
			}
			press.isDragging = true;
			frame.setPointerCapture( event.pointerId );
		}
		const { x, y } = placeOf( event );
		if ( press.grip ) {
			goTo( { x: x + press.grip.x, y: y + press.grip.y }, FINGER_PACE );
			return;
		}
		const { clientX, clientY } = event;
		goTo(
			placeOf( { clientX, clientY: clientY - LIFT } as MouseEvent ),
			FINGER_PACE
		);
	};

	const onUp = ( event: PointerEvent ) => {
		if ( ! press || isOther( event ) ) {
			return;
		}
		if (
			! press.isDragging &&
			! travelOf( event, press ) &&
			event.timeStamp - press.time < TAP_TIME
		) {
			goTo( placeOf( event ), FINGER_PACE );
		}
		press = null;
	};

	// The browser took the press for a page scroll: all is as before.
	const onCancel = ( event: PointerEvent ) => {
		if ( press && ! isOther( event ) ) {
			if ( press.isDragging ) {
				rest();
				put( press.start );
			}
			press = null;
		}
	};

	// Also outside of the frame: a mouse can leave it with the button down.
	const onEnd = ( { pointerId }: PointerEvent ) => {
		if ( pointerId === held?.pointerId ) {
			letGo();
		}
	};

	// The large view gives the focus first, and then the class.
	const showFocus = () => wrapper.classList.remove( POINTER_FOCUS );

	const onInput = ( { target: input }: Event ) => {
		rest();
		const { x, y } = currentPlace();
		put(
			input === inputX
				? { x: Number( inputX.value ), y }
				: { x, y: 100 - Number( inputY.value ) }
		);
	};

	const reveal = ( isOn: boolean ) => {
		figure.classList.toggle( REVEALED, isOn );
		button.setAttribute( 'aria-pressed', String( isOn ) );
	};
	const onPress = () => {
		press = null;
		letGo();
		rest();
		reveal( ! isRevealed() );
	};

	const listeners = {
		pointerdown: onDown,
		pointermove: onMove,
		pointerup: onUp,
		pointercancel: onCancel,
		pointerleave: onLeave,
	};
	const types = Object.keys( listeners ) as ( keyof typeof listeners )[];
	types.forEach( ( type ) =>
		frame.addEventListener( type, listeners[ type ], { passive: true } )
	);
	view.addEventListener( 'pointerup', onEnd, true );
	view.addEventListener( 'pointercancel', onEnd, true );
	lens.addEventListener( 'input', onInput );
	lens.addEventListener( 'keydown', showFocus );
	lens.addEventListener( 'focusin', showFocus );
	button.addEventListener( 'click', onPress );

	return () => {
		types.forEach( ( type ) =>
			frame.removeEventListener( type, listeners[ type ] )
		);
		view.removeEventListener( 'pointerup', onEnd, true );
		view.removeEventListener( 'pointercancel', onEnd, true );
		lens.removeEventListener( 'input', onInput );
		lens.removeEventListener( 'keydown', showFocus );
		lens.removeEventListener( 'focusin', showFocus );
		button.removeEventListener( 'click', onPress );
		letGo();
		rest();
		reveal( false );
	};
};
