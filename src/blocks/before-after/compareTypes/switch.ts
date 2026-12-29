/**
 * The type Switch: the whole image changes, with two buttons or while something
 * is held down. The state is a class of the figure, the stylesheet does the rest.
 */

import { holdAutoplay } from '../slider';

const FIGURE = 'figure';
const FRAME = '.gslider-before-after-frame';
const IMAGE = '.gslider-before-after-image';
const BUTTONS = '.gslider-before-after-switch button';
const HOLD = '.gslider-before-after-hold';
const AFTER = 'is-showing-after';

/** Time in ms after a release in which a click belongs to it. */
const CLICK_AFTER_RELEASE = 500;

type Listener = [
	EventTarget,
	string,
	( event: never ) => void,
	AddEventListenerOptions?,
];

/**
 * Starts one comparison.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops it, with the before image shown again.
 */
export const initSwitch = ( wrapper: HTMLElement ): ( () => void ) => {
	const figure = wrapper.querySelector< HTMLElement >( FIGURE );
	const frame = wrapper.querySelector< HTMLElement >( FRAME );
	if ( ! figure || ! frame ) {
		return () => {};
	}

	const view = frame.ownerDocument.defaultView ?? window;
	const buttons = [ ...wrapper.querySelectorAll< HTMLElement >( BUTTONS ) ];
	const holdButton = wrapper.querySelector< HTMLElement >( HOLD );

	const isAfter = () => figure.classList.contains( AFTER );
	const show = ( after: boolean ) => {
		figure.classList.toggle( AFTER, after );
		buttons.forEach( ( button, index ) =>
			button.setAttribute( 'aria-pressed', String( after === !! index ) )
		);
		holdButton?.setAttribute( 'aria-pressed', String( after ) );
	};

	/**
	 * Not a link or a button that stands in the frame.
	 *
	 * @param target Where an event happened.
	 * @return True for the picture.
	 */
	const isPicture = ( target: Element ) => {
		const control = target.closest( 'a, button' );
		return (
			( target === frame || !! target.closest( IMAGE ) ) &&
			! ( control && frame.contains( control ) )
		);
	};

	/** The pointer or the key that is down. */
	let held: number | string | null = null;
	let released = -Infinity;
	/** Lets a slider around it go on. */
	let letGo = () => {};

	const hold = ( by: number | string ) => {
		held = by;
		letGo = holdAutoplay( frame );
		show( true );
	};
	const release = ( by: number | string | null, time: number ) => {
		if ( held !== null && held === by ) {
			held = null;
			released = time;
			letGo();
			show( false );
		}
	};

	const onDown = ( event: PointerEvent ) => {
		const target = event.target as Element;
		// Some screen readers press with a pointer that has no size. Their
		// click follows at once, and nobody could see the image in between.
		const isTouched = event.width || event.height;
		if (
			isTouched &&
			event.isPrimary &&
			event.button === 0 &&
			held === null &&
			( isPicture( target ) || target.closest( HOLD ) )
		) {
			hold( event.pointerId );
		}
	};
	const onUp = ( { pointerId, timeStamp }: PointerEvent ) =>
		release( pointerId, timeStamp );
	const onKeyDown = ( { key, repeat }: KeyboardEvent ) => {
		if ( ( key === 'Enter' || key === ' ' ) && ! repeat && held === null ) {
			hold( key );
		}
	};
	const onKeyUp = ( { key, timeStamp }: KeyboardEvent ) =>
		release( key, timeStamp );
	const onBlur = ( { timeStamp }: Event ) => release( held, timeStamp );
	// A press on the picture takes the focus from the button, and goes on.
	const onButtonBlur = ( event: Event ) => {
		if ( typeof held === 'string' ) {
			onBlur( event );
		}
	};
	// A click with nothing before it is one of a screen reader.
	const onHoldClick = ( { timeStamp }: MouseEvent ) => {
		if ( held === null && timeStamp - released > CLICK_AFTER_RELEASE ) {
			show( ! isAfter() );
		}
	};
	// The long press of a finger would open it.
	const onMenu = ( event: Event ) => event.preventDefault();
	// The same for Ctrl and a click on a Mac: with the menu open, no release
	// would come. A right click alone opens it.
	const onButtonMenu = ( event: Event ) => {
		if ( held !== null ) {
			event.preventDefault();
		}
	};

	const onPicture = ( event: MouseEvent ) => {
		// A slider around the block prevents the click that ends a swipe.
		if (
			! event.defaultPrevented &&
			isPicture( event.target as Element )
		) {
			show( ! isAfter() );
		}
	};

	const listeners: Listener[] = holdButton
		? [
				[ figure, 'pointerdown', onDown, { passive: true } ],
				[ view, 'pointerup', onUp ],
				[ view, 'pointercancel', onUp ],
				[ view, 'blur', onBlur ],
				[ holdButton, 'keydown', onKeyDown ],
				[ holdButton, 'keyup', onKeyUp ],
				[ holdButton, 'blur', onButtonBlur ],
				[ holdButton, 'click', onHoldClick ],
				[ holdButton, 'contextmenu', onButtonMenu ],
				[ frame, 'contextmenu', onMenu ],
		  ]
		: [
				[ frame, 'click', onPicture ],
				...buttons.map(
					( button, index ): Listener => [
						button,
						'click',
						() => show( !! index ),
					]
				),
		  ];
	listeners.forEach( ( [ target, type, listener, options ] ) =>
		target.addEventListener( type, listener as EventListener, options )
	);

	return () => {
		listeners.forEach( ( [ target, type, listener ] ) =>
			target.removeEventListener( type, listener as EventListener )
		);
		release( held, 0 );
		show( false );
	};
};
