/**
 * Before/After Block - One comparison.
 * Moves the divider with a mouse, a finger or a pen, and with the range input
 * for a keyboard or a screen reader. The page keeps scrolling: nothing here
 * prevents the default of a touch or measures an image.
 */

import followMouse from './hover';
import {
	directionOfTravel,
	dragToValue,
	pointToValue,
	START_POSITION,
} from './position';
import type { Hold } from './position';

/** The share of the before image. The stylesheet draws everything from it. */
export const POSITION = '--gslider-ba-position';

/** Time in ms after which a press of a finger is no tap any more. */
const TAP_TIME = 300;

/** What starts a press. A link, a button or a text in the frame does not. */
const PICTURE = '.gslider-before-after-image';

/** The handle and an area around it, in case the handle is drawn small. */
const HANDLE = '.gslider-before-after-divider';

interface Press {
	pointerId: number;
	x: number;
	y: number;
	time: number;
	isMouse: boolean;
	/** The frame and its direction as they were at the press. */
	frame: DOMRect;
	direction: string;
	/** The position the script had written before, or an empty string. */
	written: string;
	isDragging: boolean;
	/** Whether the divider stays where this press has moved it. */
	hasMoved: boolean;
	/** The divider only jumps to a click. A press that moves is none. */
	isClickOnly: boolean;
	/** Only for a press on the handle. */
	hold?: Hold;
}

/**
 * Starts one comparison.
 *
 * @param wrapper Wrapper of the block.
 * @return Function that removes the listeners.
 */
export const initComparison = ( wrapper: HTMLElement ): ( () => void ) => {
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	const input = wrapper.querySelector< HTMLInputElement >(
		'.gslider-before-after-range'
	);
	if ( ! frame || ! input ) {
		return () => {};
	}

	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let press: Press | null = null;
	/** Whether the last press was one for the divider. */
	let wasUsed = false;

	/**
	 * The position on the screen: where a visitor left it, or the start of this device.
	 *
	 * @param element The frame, or the wrapper for the start alone.
	 * @return Number from 0 to 100.
	 */
	const currentValue = ( element = frame ) => {
		const value = parseFloat(
			view.getComputedStyle( element ).getPropertyValue( POSITION )
		);
		return Number.isNaN( value ) ? START_POSITION : value;
	};

	const tellInput = ( value: number ) => {
		const rounded = String( Math.round( value ) );
		input.value = rounded;
		input.setAttribute(
			'aria-valuetext',
			( input.dataset.valueText ?? '{value}%' )
				.split( '{value}' )
				.join( rounded )
		);
	};

	const moveTo = ( value: number ) => {
		frame.style.setProperty( POSITION, `${ +value.toFixed( 2 ) }%` );
		tellInput( value );
	};

	/**
	 * Not a link, a button or a text that stands in the frame.
	 *
	 * @param target Where an event happened.
	 * @return True for the picture and the handle.
	 */
	const isPicture = ( target: Element ) =>
		target === frame ||
		!! target.closest( PICTURE ) ||
		!! target.closest( HANDLE );

	const mouse = followMouse( {
		wrapper,
		frame,
		input,
		view,
		currentValue,
		moveTo,
		goToStart: () => {
			frame.style.removeProperty( POSITION );
			tellStart();
		},
		isPicture,
	} );

	const isMoved = () => !! frame.style.getPropertyValue( POSITION );

	/**
	 * Until the visitor moves the divider, it stands at the start position of
	 * the screen. The wrapper has it at once, the frame can be on its way.
	 */
	const tellStart = () => {
		if ( ! isMoved() ) {
			tellInput( currentValue( wrapper ) );
		}
	};

	const startDrag = ( from: Press ) => {
		from.isDragging = true;
		wrapper.classList.add( 'is-dragging' );
	};

	const forget = () => {
		if ( press?.isDragging ) {
			wrapper.classList.remove( 'is-dragging' );
		}
		if ( press?.hasMoved ) {
			mouse.stop( press.isMouse );
		} else if ( press ) {
			mouse.resume();
		}
		press = null;
	};

	// The arrow keys go on from where a press left the divider. A browser shows
	// the ring for a focus that a script gives, so a class hides it until a key
	// is used.
	const takeFocus = () => {
		input.focus( { preventScroll: true } );
		wrapper.classList.add( 'is-pointer-focus' );
	};

	const onDown = ( event: PointerEvent ) => {
		const target = event.target as Element;
		wasUsed = false;
		// A comparison that was taken out of the page during a press never heard
		// of its end.
		if ( press && ! frame.hasPointerCapture( press.pointerId ) ) {
			forget();
		}
		// Two fingers zoom the page. The first one is no tap and no drag then.
		if ( press && ! press.isDragging && ! event.isPrimary ) {
			forget();
			return;
		}
		if (
			press ||
			! event.isPrimary ||
			event.button !== 0 ||
			! isPicture( target )
		) {
			return;
		}

		mouse.pause();
		press = {
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			time: event.timeStamp,
			isMouse: event.pointerType === 'mouse',
			frame: frame.getBoundingClientRect(),
			direction: view.getComputedStyle( frame ).direction,
			written: frame.style.getPropertyValue( POSITION ),
			isDragging: false,
			hasMoved: false,
			isClickOnly: wrapper.classList.contains( 'is-move-click' ),
		};
		if ( ! press.isClickOnly && target.closest( HANDLE ) ) {
			const value = currentValue();
			press.hold = { x: event.clientX, value };
			startDrag( press );
			// In the middle of a glide the divider stops under the finger.
			if ( press.written ) {
				moveTo( value );
			}
		}
		frame.setPointerCapture( event.pointerId );
	};

	const onMove = ( event: PointerEvent ) => {
		if ( ! press ) {
			mouse.follow( event );
			return;
		}
		if ( event.pointerId !== press.pointerId ) {
			return;
		}
		// The release can get lost, for example to a context menu.
		if ( ! event.buttons ) {
			forget();
			return;
		}
		if ( ! press.isDragging ) {
			let travel = directionOfTravel(
				event.clientX - press.x,
				event.clientY - press.y
			);
			if ( press.isClickOnly ) {
				if ( travel ) {
					forget();
				}
				return;
			}
			if ( press.isMouse ) {
				travel = 'along';
			}
			if ( travel === 'across' ) {
				forget();
			}
			if ( travel !== 'along' ) {
				return;
			}
			startDrag( press );
		}
		press.hasMoved = true;
		moveTo(
			dragToValue(
				event.clientX,
				press.frame,
				press.direction,
				press.hold
			)
		);
	};

	const onUp = ( event: PointerEvent ) => {
		if ( ! press || event.pointerId !== press.pointerId ) {
			return;
		}
		const isTap =
			! directionOfTravel(
				event.clientX - press.x,
				event.clientY - press.y
			) && event.timeStamp - press.time < TAP_TIME;
		const { isDragging, isMouse, frame: rect, direction } = press;
		press.hasMoved ||= ! isDragging && ( isMouse || isTap );
		forget();
		if ( ! isDragging && ! isMouse && ! isTap ) {
			return;
		}
		if ( ! isDragging ) {
			moveTo( pointToValue( event.clientX, rect, direction ) );
		}
		wasUsed = true;
		takeFocus();
	};

	// After a tap the browser sends the events of a mouse too, and its press
	// takes the focus away again.
	const onClick = ( event: MouseEvent ) => {
		if ( wasUsed && isPicture( event.target as Element ) ) {
			takeFocus();
		}
		wasUsed = false;
	};

	// The browser took the press for a page scroll, maybe after a drag had
	// begun. All is as before: without a position of its own, the frame follows
	// the start position of the device again.
	const onCancel = ( event: PointerEvent ) => {
		if ( ! press || event.pointerId !== press.pointerId ) {
			return;
		}
		if ( press.isDragging ) {
			if ( press.written ) {
				frame.style.setProperty( POSITION, press.written );
			} else {
				frame.style.removeProperty( POSITION );
			}
			tellInput( currentValue() );
		}
		press.hasMoved = false;
		forget();
	};

	// The frame takes a finger from the image under it, which tells this too.
	const onLost = ( event: PointerEvent ) => {
		if ( event.target === frame && event.pointerId === press?.pointerId ) {
			forget();
		}
	};

	// Safari marks the text of the page while a mouse drags the handle out of the
	// frame, whatever `user-select` says.
	const onSelect = ( event: Event ) => {
		if ( press?.isMouse ) {
			event.preventDefault();
		}
	};

	// The other keys and the gesture of a screen reader change the input by
	// themselves.
	const onInput = () => {
		const value = Number( input.value );
		mouse.stop();
		moveTo( value );
	};

	// The glide of one key press is too slow for a key that is held down.
	const onKeyDown = ( event: KeyboardEvent ) => {
		wrapper.classList.toggle( 'is-key-held', event.repeat );
		wrapper.classList.remove( 'is-pointer-focus' );

		// Safari does not turn these two around in a right-to-left frame. Here
		// the divider goes to the side of the key in every browser.
		const isRight = event.key === 'ArrowRight';
		if (
			( ! isRight && event.key !== 'ArrowLeft' ) ||
			event.ctrlKey ||
			event.altKey ||
			event.metaKey
		) {
			return;
		}
		event.preventDefault();
		const before = input.value;
		if (
			isRight ===
			( view.getComputedStyle( frame ).direction !== 'rtl' )
		) {
			input.stepUp();
		} else {
			input.stepDown();
		}
		if ( input.value !== before ) {
			input.dispatchEvent(
				new view.Event( 'input', { bubbles: true, composed: true } )
			);
		}
	};
	const onKeyUp = () => wrapper.classList.remove( 'is-key-held' );
	const onBlur = () => {
		onKeyUp();
		// Another window has the focus now: the input gets it back later, still
		// without a key.
		if ( frame.ownerDocument.activeElement !== input ) {
			wrapper.classList.remove( 'is-pointer-focus' );
		}
	};

	const listeners = {
		pointerdown: onDown,
		pointermove: onMove,
		pointerup: onUp,
		pointercancel: onCancel,
		pointerleave: ( event: PointerEvent ) => mouse.leave( event, !! press ),
		lostpointercapture: onLost,
	};
	const types = Object.keys( listeners ) as ( keyof typeof listeners )[];
	types.forEach( ( type ) =>
		frame.addEventListener( type, listeners[ type ], { passive: true } )
	);
	frame.addEventListener( 'selectstart', onSelect );
	frame.addEventListener( 'click', onClick );
	input.addEventListener( 'input', onInput );
	input.addEventListener( 'keydown', onKeyDown );
	input.addEventListener( 'keyup', onKeyUp );
	input.addEventListener( 'blur', onBlur );

	// Another width can have another start position.
	view.addEventListener( 'resize', tellStart, { passive: true } );

	tellInput( currentValue( isMoved() ? frame : wrapper ) );

	return () => {
		types.forEach( ( type ) =>
			frame.removeEventListener( type, listeners[ type ] )
		);
		frame.removeEventListener( 'selectstart', onSelect );
		frame.removeEventListener( 'click', onClick );
		input.removeEventListener( 'input', onInput );
		input.removeEventListener( 'keydown', onKeyDown );
		input.removeEventListener( 'keyup', onKeyUp );
		input.removeEventListener( 'blur', onBlur );
		wrapper.classList.remove( 'is-key-held', 'is-pointer-focus' );
		view.removeEventListener( 'resize', tellStart );
		forget();
		mouse.stop();
	};
};
