/**
 * Before/After Block - One comparison.
 * Moves the divider with a mouse, a finger or a pen. The page keeps scrolling:
 * nothing here prevents the default of a touch or measures an image.
 */

import {
	directionOfTravel,
	dragToValue,
	pointToValue,
	START_POSITION,
} from './position';
import type { Hold } from './position';

/** The share of the before image. The stylesheet draws everything from it. */
const POSITION = '--gslider-ba-position';

/** Time in ms after which a press of a finger is no tap any more. */
const TAP_TIME = 300;

/** What starts a press. A link, a button or a text in the frame does not. */
const PICTURE = '.gslider-before-after-image';
const HANDLE = '.gslider-before-after-handle';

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

	/** The position on the screen: where a visitor left it, or the start of this device. */
	const currentValue = () => {
		const value = parseFloat(
			view.getComputedStyle( frame ).getPropertyValue( POSITION )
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

	const startDrag = ( from: Press ) => {
		from.isDragging = true;
		wrapper.classList.add( 'is-dragging' );
	};

	const forget = () => {
		if ( press?.isDragging ) {
			wrapper.classList.remove( 'is-dragging' );
		}
		press = null;
	};

	const onDown = ( event: PointerEvent ) => {
		const target = event.target as Element;
		const isHandle = !! target.closest( HANDLE );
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
			! ( isHandle || target === frame || target.closest( PICTURE ) )
		) {
			return;
		}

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
		};
		if ( isHandle ) {
			press.hold = { x: event.clientX, value: currentValue() };
			startDrag( press );
		}
		frame.setPointerCapture( event.pointerId );
	};

	const onMove = ( event: PointerEvent ) => {
		if ( ! press || event.pointerId !== press.pointerId ) {
			return;
		}
		// The release can get lost, for example to a context menu.
		if ( ! event.buttons ) {
			forget();
			return;
		}
		if ( ! press.isDragging ) {
			const travel = press.isMouse
				? 'along'
				: directionOfTravel(
						event.clientX - press.x,
						event.clientY - press.y
				  );
			if ( travel === 'across' ) {
				forget();
			}
			if ( travel !== 'along' ) {
				return;
			}
			startDrag( press );
		}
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
		if ( ! press.isDragging && ( press.isMouse || isTap ) ) {
			moveTo(
				pointToValue( event.clientX, press.frame, press.direction )
			);
		}
		forget();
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

	const listeners = {
		pointerdown: onDown,
		pointermove: onMove,
		pointerup: onUp,
		pointercancel: onCancel,
		lostpointercapture: onLost,
	};
	const types = Object.keys( listeners ) as ( keyof typeof listeners )[];
	types.forEach( ( type ) =>
		frame.addEventListener( type, listeners[ type ], { passive: true } )
	);
	frame.addEventListener( 'selectstart', onSelect );

	tellInput( currentValue() );

	return () => {
		types.forEach( ( type ) =>
			frame.removeEventListener( type, listeners[ type ] )
		);
		frame.removeEventListener( 'selectstart', onSelect );
		forget();
	};
};
