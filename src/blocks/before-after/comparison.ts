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
	pictureEdges,
	pointToValue,
	START_POSITION,
} from './position';
import type { Edges, Hold } from './position';
import { holdAutoplay, shareSwipe } from './slider';
import type { SpareSwipe } from './slider';

/** The share of the before image. The stylesheet draws everything from it. */
export const POSITION = '--gslider-ba-position';

/** `y` or `y-reverse` while the divider goes up and down. */
const AXIS = '--gslider-ba-axis';

/** Time in ms after which a press of a finger is no tap any more. */
const TAP_TIME = 300;

/** What starts a press. A link, a button or a text in the frame does not. */
const PICTURE = '.gslider-before-after-image';

/** The handle and an area around it, in case the handle is drawn small. */
export const HANDLE = '.gslider-before-after-divider';

interface Press {
	pointerId: number;
	x: number;
	y: number;
	time: number;
	isMouse: boolean;
	/** The way of the divider and its direction. */
	edges: Edges;
	direction: string;
	isVertical: boolean;
	/** The position the script had written before, or an empty string. */
	written: string;
	isDragging: boolean;
	/** Whether the divider stays where this press has moved it. */
	hasMoved: boolean;
	/** The divider only jumps to a click. A press that moves is none. */
	isClickOnly: boolean;
	/** Only for a press on the handle. */
	hold?: Hold;
	/** Lets the slider around it go on. */
	release: () => void;
}

/**
 * The position on the screen: where a visitor left it, or the start of this device.
 *
 * @param element The frame, or the wrapper for the start alone.
 * @return Number from 0 to 100.
 */
export const positionOf = ( element: HTMLElement ) => {
	// The canvas of the editor is a page of its own.
	const view = element.ownerDocument.defaultView ?? window;
	const value = parseFloat(
		view.getComputedStyle( element ).getPropertyValue( POSITION )
	);
	return Number.isNaN( value ) ? START_POSITION : value;
};

/**
 * Moves the picture only. The range input does not know of it.
 *
 * @param frame The frame.
 * @param value Number from 0 to 100.
 */
export const drawAt = ( frame: HTMLElement, value: number ) =>
	frame.style.setProperty( POSITION, `${ +value.toFixed( 2 ) }%` );

/**
 * Writes a position into the range input, as a number and as a text.
 *
 * @param input The range input.
 * @param value Number from 0 to 100.
 */
export const tellInput = ( input: HTMLInputElement, value: number ) => {
	const rounded = String( Math.round( value ) );
	input.value = rounded;
	input.setAttribute(
		'aria-valuetext',
		( input.dataset.valueText ?? '{value}%' )
			.split( '{value}' )
			.join( rounded )
	);
};

/**
 * Starts one comparison.
 *
 * @param wrapper    Wrapper of the block.
 * @param beforeMove Called each time before the visitor moves the divider: a
 *                   movement of its own ends here.
 * @return Function that removes the listeners.
 */
export const initComparison = (
	wrapper: HTMLElement,
	beforeMove: () => void = () => {}
): ( () => void ) => {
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

	const currentValue = () => positionOf( frame );

	const moveTo = ( value: number ) => {
		beforeMove();
		drawAt( frame, value );
		tellInput( input, value );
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

	/**
	 * How the divider goes on this screen. The stylesheet knows it: `y` counts
	 * from the top, `y-reverse` from the bottom. Up and down do not depend on
	 * the direction of the text.
	 */
	const lay = () => {
		const style = view.getComputedStyle( frame );
		const axis = style.getPropertyValue( AXIS ).trim();
		const isVertical = axis.startsWith( 'y' );
		const upright = axis === 'y' ? 'ltr' : 'rtl';
		return {
			isVertical,
			direction: isVertical ? upright : style.direction,
		};
	};

	const way = () => {
		const { isVertical, direction } = lay();
		return {
			isVertical,
			direction,
			edges: pictureEdges( frame, isVertical ),
		};
	};

	const placeOf = (
		{ clientX, clientY }: MouseEvent,
		{ isVertical }: Pick< Press, 'isVertical' >
	) => ( isVertical ? clientY : clientX );

	const mouse = followMouse( {
		wrapper,
		input,
		view,
		currentValue,
		moveTo,
		goToStart: () => {
			frame.style.removeProperty( POSITION );
			tellStart();
		},
		valueAt: ( event ) => {
			const now = way();
			return pointToValue(
				placeOf( event, now ),
				now.edges,
				now.direction
			);
		},
		isPicture,
	} );

	/**
	 * The page can scroll during a press, with the wheel of the mouse. That takes
	 * an up/down divider away from the pointer, so its way is measured again.
	 *
	 * @param from The press.
	 * @return Whether the frame stands in another place than before.
	 */
	const measureAgain = ( from: Press ) => {
		if ( ! from.isVertical ) {
			return false;
		}
		const edges = pictureEdges( frame, true );
		const shift = edges.left - from.edges.left;
		from.edges = edges;
		if ( from.hold ) {
			from.hold.x += shift;
		}
		return shift !== 0;
	};

	const dragTo = ( event: PointerEvent, from: Press ) => {
		from.hasMoved = true;
		moveTo(
			dragToValue(
				placeOf( event, from ),
				from.edges,
				from.direction,
				from.hold
			)
		);
	};

	/** Not by the hint: it gives the divider back to the start. */
	const isMoved = () =>
		!! frame.style.getPropertyValue( POSITION ) &&
		! wrapper.classList.contains( 'is-hinting' );

	/**
	 * Until the visitor moves the divider, it stands at the start position of
	 * the screen, or where the page scroll puts it. The element around the frame
	 * has that at once, the frame can be on its way.
	 */
	const tellStart = () => {
		if ( ! isMoved() ) {
			tellInput( input, positionOf( frame.parentElement ?? wrapper ) );
		}
	};

	const tellDirection = () => {
		if ( lay().isVertical ) {
			input.setAttribute( 'aria-orientation', 'vertical' );
		} else {
			input.removeAttribute( 'aria-orientation' );
		}
	};

	/** Another width can have another start position and another direction. */
	const onResize = () => {
		// A press that counted along the old direction ends where it is.
		if ( press && press.isVertical !== lay().isVertical ) {
			forget();
		}
		tellStart();
		tellDirection();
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
		press?.release();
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
		const isHandle = !! target.closest( HANDLE );
		const isMouse = event.pointerType === 'mouse';
		const isClickOnly = wrapper.classList.contains( 'is-move-click' );
		wasUsed = false;
		let spare: SpareSwipe = 'none';
		if (
			! isMouse &&
			isPicture( target ) &&
			( isClickOnly || ! isHandle )
		) {
			// Here a swipe moves nothing with a divider that goes up and down, or
			// one that only jumps to a click.
			spare = isClickOnly || lay().isVertical ? 'any' : 'up-down';
		}
		shareSwipe( frame, spare );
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
			isMouse,
			...way(),
			written: isMoved() ? frame.style.getPropertyValue( POSITION ) : '',
			isDragging: false,
			hasMoved: false,
			isClickOnly,
			release: holdAutoplay( frame ),
		};
		if ( isHandle && ! isClickOnly ) {
			const value = currentValue();
			press.hold = { x: placeOf( event, press ), value };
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
			// Up and down is the way of the page scroll too: there a finger or a
			// pen drags the handle only.
			if (
				press.isClickOnly ||
				( press.isVertical && ! press.isMouse )
			) {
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
		measureAgain( press );
		dragTo( event, press );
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
		const ended = press;
		const { isDragging, isMouse } = ended;
		if ( measureAgain( ended ) && isDragging ) {
			dragTo( event, ended );
		}
		ended.hasMoved ||= ! isDragging && ( isMouse || isTap );
		forget();
		if ( ! isDragging && ! isMouse && ! isTap ) {
			return;
		}
		if ( ! isDragging ) {
			moveTo(
				pointToValue(
					placeOf( event, ended ),
					ended.edges,
					ended.direction
				)
			);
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
			tellInput( input, currentValue() );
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

		// Browsers do not agree on these keys, neither in a right-to-left frame
		// nor in an upright input. Here the divider goes to the side of the key.
		const { isVertical, direction } = lay();
		const isForward = {
			ArrowRight: true,
			ArrowLeft: false,
			ArrowDown: true,
			ArrowUp: false,
		}[ event.key ];
		if (
			isForward === undefined ||
			( ! isVertical && /Up|Down/.test( event.key ) ) ||
			event.ctrlKey ||
			event.altKey ||
			event.metaKey
		) {
			return;
		}
		event.preventDefault();
		const before = input.value;
		if ( isForward === ( direction !== 'rtl' ) ) {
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

	view.addEventListener( 'resize', onResize, { passive: true } );

	tellInput(
		input,
		positionOf( isMoved() ? frame : frame.parentElement ?? wrapper )
	);
	tellDirection();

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
		view.removeEventListener( 'resize', onResize );
		forget();
		mouse.stop();
	};
};
