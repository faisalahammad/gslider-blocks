/**
 * Before/After Block - One comparison.
 * Moves the divider with a mouse, a finger or a pen, and with the range input
 * for a keyboard or a screen reader. A comparison of three images has two
 * dividers, each with a range input, and one cannot pass the other. The page
 * keeps scrolling: nothing here prevents the default of a touch or measures an
 * image.
 */

import { settingsOf } from './cases';
import isHandleOnly from './dragArea';
import followMouse from './hover';
import {
	directionOfTravel,
	dragToValue,
	pictureEdges,
	pointToValue,
	POSITION,
	SECOND_POSITION,
	START_POSITION,
} from './position';
import type { Edges, Hold } from './position';
import { holdAutoplay, shareSwipe } from './slider';
import type { SpareSwipe } from './slider';

/** What the script writes on the frame, for the first divider and the second. */
const POSITIONS = [ POSITION, SECOND_POSITION ];

/** Two dividers never get closer than this, in percent. */
const GAP = 5;

/** `y` or `y-reverse` while the divider goes up and down. */
const AXIS = '--gslider-ba-axis';

/** Time in ms after which a press of a finger is no tap any more. */
const TAP_TIME = 300;

/** What starts a press. A link, a button or a text in the frame does not. */
const PICTURE = '.gslider-before-after-image';

/** The handle and an area around it, in case the handle is drawn small. */
export const HANDLE = '.gslider-before-after-divider';

/** The drawn part of it, for the places where two lie on each other. */
const GRIP = '.gslider-before-after-handle';

/**
 * From the center of a handle, in px: this much takes a press at least. Two
 * handles whose centers are nearer to each other cannot be told apart.
 */
const GRIP_REACH = 12;

/** One divider: its control, and the property that holds its position. */
interface Divider {
	input: HTMLInputElement;
	property: string;
}

interface Press {
	divider: Divider;
	/** Two handles lie here: the way of the drag tells which one is meant. */
	isOpen: boolean;
	pointerId: number;
	x: number;
	y: number;
	time: number;
	isMouse: boolean;
	/** The way of the divider and its direction. */
	edges: Edges;
	direction: string;
	isVertical: boolean;
	/** The row of the cases scrolls sideways under a finger on the picture. */
	isInRow: boolean;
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
 * @param element    The frame, or the wrapper for the start alone.
 * @param [property] The property of the divider, that of the first one without it.
 * @return Number from 0 to 100.
 */
export const positionOf = ( element: HTMLElement, property = POSITION ) => {
	// The canvas of the editor is a page of its own.
	const view = element.ownerDocument.defaultView ?? window;
	const value = parseFloat(
		view.getComputedStyle( element ).getPropertyValue( property )
	);
	return Number.isNaN( value ) ? START_POSITION : value;
};

/**
 * Moves the picture only. The range input does not know of it.
 *
 * @param frame      The frame.
 * @param value      Number from 0 to 100.
 * @param [property] The property of the divider, that of the first one without it.
 */
export const drawAt = (
	frame: HTMLElement,
	value: number,
	property = POSITION
) => frame.style.setProperty( property, `${ +value.toFixed( 2 ) }%` );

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
 * @param wrapper    Wrapper of the block, or one case of several.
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
	const dividers = [
		...wrapper.querySelectorAll< HTMLInputElement >(
			'.gslider-before-after-range'
		),
	].map(
		( input, index ): Divider => ( { input, property: POSITIONS[ index ] } )
	);
	const [ first ] = dividers;
	if ( ! frame || ! first ) {
		return () => {};
	}
	const last = dividers[ dividers.length - 1 ];

	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let press: Press | null = null;
	/** The divider that the last press was for, if it was for one. */
	let used: Divider | null = null;

	const currentValue = ( { property }: Divider ) =>
		positionOf( frame, property );

	/**
	 * What a visitor has moved. Not by the hint: it gives the divider back to
	 * the start.
	 *
	 * @param divider          Which divider.
	 * @param divider.property
	 * @return The position that is written on the frame, or an empty string.
	 */
	const writtenFor = ( { property }: Divider ) =>
		wrapper.classList.contains( 'is-hinting' )
			? ''
			: frame.style.getPropertyValue( property );

	/**
	 * Where a divider stands once it has arrived: where the visitor left it, or
	 * at the start position of the screen, or where the page scroll puts it. The
	 * element around the frame has that at once, the frame can be on its way.
	 *
	 * @param divider Which divider.
	 */
	const restingValue = ( divider: Divider ) => {
		const written = parseFloat( writtenFor( divider ) );
		return Number.isNaN( written )
			? positionOf( frame.parentElement ?? wrapper, divider.property )
			: written;
	};

	/**
	 * How far a divider can go: up to the other one, if there is one.
	 *
	 * @param divider Which divider.
	 * @return The lowest and the highest position, whole numbers.
	 */
	const limitsOf = ( divider: Divider ) => [
		divider === first ? 0 : Math.ceil( restingValue( first ) ) + GAP,
		divider === last ? 100 : Math.floor( restingValue( last ) ) - GAP,
	];

	/** The keys and a screen reader go by the limits of the input. */
	const tellLimits = () => {
		if ( first !== last ) {
			dividers.forEach( ( divider ) => {
				const [ min, max ] = limitsOf( divider );
				divider.input.min = String( min );
				divider.input.max = String( max );
			} );
		}
	};

	const moveTo = ( divider: Divider, wanted: number ) => {
		const [ min, max ] = limitsOf( divider );
		const value = Math.max( min, Math.min( max, wanted ) );
		beforeMove();
		drawAt( frame, value, divider.property );
		tellInput( divider.input, value );
		tellLimits();
	};

	/**
	 * The divider that is nearer to a position, the first one of two that are
	 * equally near.
	 *
	 * @param value Number from 0 to 100.
	 */
	const nearestTo = ( value: number ) =>
		Math.abs( currentValue( last ) - value ) <
		Math.abs( currentValue( first ) - value )
			? last
			: first;

	/**
	 * The dividers whose handle is at a place, the nearest first. Two handles can
	 * lie on each other, and only one of them is on top.
	 *
	 * @param event         A press.
	 * @param event.clientX
	 * @param event.clientY
	 * @return The dividers, with how far the center of the handle is, in px.
	 */
	const heldAt = ( { clientX, clientY }: MouseEvent ) => {
		const grips = frame.querySelectorAll( GRIP );
		return dividers
			.flatMap( ( divider, index ) => {
				const grip = grips[ index ]?.getBoundingClientRect();
				// A divider can be without a handle.
				if ( ! grip ) {
					return [];
				}
				const x = clientX - ( grip.left + grip.right ) / 2;
				const y = clientY - ( grip.top + grip.bottom ) / 2;
				const isNear =
					Math.abs( x ) <= Math.max( GRIP_REACH, grip.width / 2 ) &&
					Math.abs( y ) <= Math.max( GRIP_REACH, grip.height / 2 );
				return isNear ? [ { divider, x, y } ] : [];
			} )
			.sort(
				( a, b ) => Math.hypot( a.x, a.y ) - Math.hypot( b.x, b.y )
			);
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
			isInRow: isHandleOnly( style ),
		};
	};

	const way = () => {
		const { isVertical, direction, isInRow } = lay();
		return {
			isVertical,
			direction,
			isInRow,
			edges: pictureEdges( frame, isVertical ),
		};
	};

	const placeOf = (
		{ clientX, clientY }: MouseEvent,
		{ isVertical }: Pick< Press, 'isVertical' >
	) => ( isVertical ? clientY : clientX );

	const mouse = followMouse( {
		wrapper,
		input: first.input,
		view,
		currentValue: () => currentValue( first ),
		moveTo: ( value ) => moveTo( first, value ),
		goToStart: () => {
			frame.style.removeProperty( first.property );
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

	/**
	 * Holds a divider by its handle, from the place of the press.
	 *
	 * @param from    The press.
	 * @param divider Which divider.
	 */
	const hold = ( from: Press, divider: Divider ) => {
		const value = currentValue( divider );
		from.divider = divider;
		from.written = writtenFor( divider );
		// The page can have scrolled since the press.
		const x = from.hold?.x ?? ( from.isVertical ? from.y : from.x );
		from.hold = { x, value };
		// In the middle of a glide the divider stops under the finger.
		if ( from.written ) {
			moveTo( divider, value );
		}
	};

	const dragTo = ( event: PointerEvent, from: Press ) => {
		if ( from.isOpen && from.hold ) {
			const travel = placeOf( event, from ) - from.hold.x;
			if ( ! travel ) {
				return;
			}
			from.isOpen = false;
			hold(
				from,
				travel > 0 === ( from.direction !== 'rtl' ) ? last : first
			);
		}
		from.hasMoved = true;
		moveTo(
			from.divider,
			dragToValue(
				placeOf( event, from ),
				from.edges,
				from.direction,
				from.hold
			)
		);
	};

	/** Tells each input where its divider stands. */
	const tellAll = () => {
		tellLimits();
		dividers.forEach( ( divider ) =>
			tellInput( divider.input, restingValue( divider ) )
		);
	};

	/** The start can change until the visitor moves a divider. */
	const tellStart = () => {
		tellLimits();
		dividers
			.filter( ( divider ) => ! writtenFor( divider ) )
			.forEach( ( divider ) =>
				tellInput( divider.input, restingValue( divider ) )
			);
	};

	const tellDirection = () => {
		const { isVertical } = lay();
		dividers.forEach( ( { input } ) => {
			if ( isVertical ) {
				input.setAttribute( 'aria-orientation', 'vertical' );
			} else {
				input.removeAttribute( 'aria-orientation' );
			}
		} );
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
	const takeFocus = ( { input }: Divider ) => {
		input.focus( { preventScroll: true } );
		wrapper.classList.add( 'is-pointer-focus' );
	};

	const onDown = ( event: PointerEvent ) => {
		const target = event.target as Element;
		const isHandle = !! target.closest( HANDLE );
		const isMouse = event.pointerType === 'mouse';
		const isClickOnly =
			settingsOf( wrapper ).classList.contains( 'is-move-click' );
		used = null;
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
		const now = way();
		const held = isHandle && ! isClickOnly ? heldAt( event ) : [];
		const divider =
			held[ 0 ]?.divider ??
			nearestTo(
				pointToValue( placeOf( event, now ), now.edges, now.direction )
			);
		press = {
			divider,
			isOpen:
				held.length > 1 &&
				Math.hypot(
					held[ 0 ].x - held[ 1 ].x,
					held[ 0 ].y - held[ 1 ].y
				) < GRIP_REACH,
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			time: event.timeStamp,
			isMouse,
			...now,
			written: writtenFor( divider ),
			isDragging: false,
			hasMoved: false,
			isClickOnly,
			release: holdAutoplay( frame ),
		};
		if ( isHandle && ! isClickOnly ) {
			// First, as a drag ends the glide.
			hold( press, divider );
			startDrag( press );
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
			// Up and down is the way of the page scroll too, and in a row sideways
			// is the way of the row: there a finger or a pen drags the handle only.
			if (
				press.isClickOnly ||
				( ( press.isVertical || press.isInRow ) && ! press.isMouse )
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
				ended.divider,
				pointToValue(
					placeOf( event, ended ),
					ended.edges,
					ended.direction
				)
			);
		}
		used = ended.divider;
		takeFocus( used );
	};

	// After a tap the browser sends the events of a mouse too, and its press
	// takes the focus away again.
	const onClick = ( event: MouseEvent ) => {
		if ( used && isPicture( event.target as Element ) ) {
			takeFocus( used );
		}
		used = null;
	};

	// The browser took the press for a page scroll, maybe after a drag had
	// begun. All is as before: without a position of its own, the frame follows
	// the start position of the device again.
	const onCancel = ( event: PointerEvent ) => {
		if ( ! press || event.pointerId !== press.pointerId ) {
			return;
		}
		if ( press.isDragging ) {
			// An empty one takes the position away.
			frame.style.setProperty( press.divider.property, press.written );
			tellAll();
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
	const onInput = ( divider: Divider ) => {
		const value = Number( divider.input.value );
		mouse.stop();
		moveTo( divider, value );
	};

	// The glide of one key press is too slow for a key that is held down.
	const onKeyDown = ( event: KeyboardEvent, { input }: Divider ) => {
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
	const onBlur = ( { input }: Divider ) => {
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
	const ignoreInputs = dividers.map( ( divider ) => {
		const { input } = divider;
		const change = () => onInput( divider );
		const keyDown = ( event: KeyboardEvent ) => onKeyDown( event, divider );
		const blur = () => onBlur( divider );
		input.addEventListener( 'input', change );
		input.addEventListener( 'keydown', keyDown );
		input.addEventListener( 'keyup', onKeyUp );
		input.addEventListener( 'blur', blur );
		return () => {
			input.removeEventListener( 'input', change );
			input.removeEventListener( 'keydown', keyDown );
			input.removeEventListener( 'keyup', onKeyUp );
			input.removeEventListener( 'blur', blur );
		};
	} );

	view.addEventListener( 'resize', onResize, { passive: true } );

	tellAll();
	tellDirection();

	return () => {
		types.forEach( ( type ) =>
			frame.removeEventListener( type, listeners[ type ] )
		);
		frame.removeEventListener( 'selectstart', onSelect );
		frame.removeEventListener( 'click', onClick );
		ignoreInputs.forEach( ( ignore ) => ignore() );
		wrapper.classList.remove( 'is-key-held', 'is-pointer-focus' );
		view.removeEventListener( 'resize', onResize );
		forget();
		mouse.stop();
	};
};
