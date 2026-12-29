/**
 * The type Switch: two buttons or a press and hold change the whole image.
 */

/**
 * Internal dependencies
 */
import { initSwitch } from '../compareTypes/switch';

let stop;
let parts;

const add = ( mode ) => {
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper is-type-switch">
			<figure>
				${
					mode === 'buttons'
						? '<div class="gslider-before-after-switch"><button type="button" aria-pressed="true">Before</button><button type="button" aria-pressed="false">After</button></div>'
						: ''
				}
				<div class="gslider-before-after-frame">
					<img class="gslider-before-after-image is-before" alt="">
					<img class="gslider-before-after-image is-after" alt="">
					<a href="#there"><b>Link</b></a>
				</div>
				${
					mode === 'hold'
						? '<button type="button" class="gslider-before-after-hold" aria-pressed="false">Hold to see after</button>'
						: ''
				}
			</figure>
		</div>`;
	const wrapper = document.querySelector( '.gslider-before-after-wrapper' );
	stop = initSwitch( wrapper );
	parts = {
		figure: wrapper.querySelector( 'figure' ),
		frame: wrapper.querySelector( '.gslider-before-after-frame' ),
		picture: wrapper.querySelector( 'img' ),
		link: wrapper.querySelector( 'b' ),
		buttons: [ ...wrapper.querySelectorAll( 'button' ) ],
	};
	return parts;
};

/** What shows, and what each button says. */
const look = () => [
	parts.figure.classList.contains( 'is-showing-after' ) ? 'after' : 'before',
	...parts.buttons.map( ( button ) => button.getAttribute( 'aria-pressed' ) ),
];

const send = ( target, type, init = {} ) => {
	const { time, ...rest } = init;
	const event = new window.MouseEvent( type, {
		bubbles: true,
		cancelable: true,
		button: 0,
	} );
	Object.entries( {
		pointerId: 1,
		isPrimary: true,
		width: 1,
		height: 1,
		...rest,
		...( time !== undefined && { timeStamp: time } ),
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
	return event;
};

const key = ( type, name, init = {} ) => {
	const { time, ...rest } = init;
	const event = new window.KeyboardEvent( type, {
		key: name,
		bubbles: true,
		cancelable: true,
		...rest,
	} );
	if ( time !== undefined ) {
		Object.defineProperty( event, 'timeStamp', { value: time } );
	}
	parts.buttons[ 0 ].dispatchEvent( event );
};

const BEFORE = [ 'before', 'true', 'false' ];
const AFTER = [ 'after', 'false', 'true' ];

afterEach( () => stop() );

describe( 'with buttons', () => {
	beforeEach( () => add( 'buttons' ) );

	it( 'shows the image of the pressed button', () => {
		const [ before, after ] = parts.buttons;
		after.click();
		expect( look() ).toEqual( AFTER );
		after.click();
		expect( look() ).toEqual( AFTER );
		before.click();
		expect( look() ).toEqual( BEFORE );
	} );

	it( 'shows the other image after a click on the picture', () => {
		parts.picture.click();
		expect( look() ).toEqual( AFTER );
		parts.picture.click();
		expect( look() ).toEqual( BEFORE );
	} );

	it( 'leaves a link in the frame alone, and a click that ended a swipe', () => {
		parts.link.click();
		expect( look() ).toEqual( BEFORE );
		const stopIt = ( event ) => event.preventDefault();
		document.addEventListener( 'click', stopIt, true );
		parts.picture.click();
		document.removeEventListener( 'click', stopIt, true );
		expect( look() ).toEqual( BEFORE );
	} );

	it( 'changes nothing for a press alone, and leaves the menu of the image', () => {
		send( parts.picture, 'pointerdown' );
		expect( look() ).toEqual( BEFORE );
		expect( send( parts.picture, 'contextmenu' ).defaultPrevented ).toBe(
			false
		);
	} );

	it( 'stops with the before image', () => {
		parts.picture.click();
		stop();
		expect( look() ).toEqual( BEFORE );
		parts.picture.click();
		parts.buttons[ 1 ].click();
		expect( look() ).toEqual( BEFORE );
	} );
} );

describe( 'with press and hold', () => {
	const UP = [ 'before', 'false' ];
	const HELD = [ 'after', 'true' ];

	beforeEach( () => add( 'hold' ) );

	it.each( [ 'picture', 'button' ] )(
		'shows the after image while a pointer is held on the %s',
		( place ) => {
			const target =
				place === 'button' ? parts.buttons[ 0 ] : parts.picture;
			send( target, 'pointerdown' );
			expect( look() ).toEqual( HELD );
			// Another finger does not end it, the release anywhere does.
			send( document.body, 'pointerup', { pointerId: 2 } );
			expect( look() ).toEqual( HELD );
			send( document.body, 'pointerup', { time: 5000 } );
			expect( look() ).toEqual( UP );
			// The browser sends it after the release.
			send( target, 'click', { time: 5010 } );
			expect( look() ).toEqual( UP );
		}
	);

	it( 'goes back when the page scrolls or the window loses the focus', () => {
		send( parts.picture, 'pointerdown' );
		send( parts.picture, 'pointercancel' );
		expect( look() ).toEqual( UP );
		send( parts.picture, 'pointerdown' );
		window.dispatchEvent( new window.Event( 'blur' ) );
		expect( look() ).toEqual( UP );
	} );

	it( 'takes the main button and the first finger only, and no link', () => {
		send( parts.picture, 'pointerdown', { button: 2 } );
		send( parts.picture, 'pointerdown', { isPrimary: false } );
		send( parts.link, 'pointerdown' );
		expect( look() ).toEqual( UP );
	} );

	it.each( [ 'Enter', ' ' ] )( 'holds with the key "%s"', ( name ) => {
		key( 'keydown', name );
		expect( look() ).toEqual( HELD );
		// Enter clicks at once and again with each repeat.
		send( parts.buttons[ 0 ], 'click' );
		key( 'keydown', name, { repeat: true } );
		send( parts.buttons[ 0 ], 'click' );
		expect( look() ).toEqual( HELD );
		key( 'keyup', 'a' );
		expect( look() ).toEqual( HELD );
		key( 'keyup', name, { time: 5000 } );
		expect( look() ).toEqual( UP );
		// Space clicks after the release.
		send( parts.buttons[ 0 ], 'click', { time: 5000 } );
		expect( look() ).toEqual( UP );
		// A key that was held down somewhere else.
		key( 'keydown', name, { repeat: true } );
		expect( look() ).toEqual( UP );
	} );

	it( 'goes back when the button loses the focus with the key down', () => {
		key( 'keydown', ' ' );
		parts.buttons[ 0 ].dispatchEvent( new window.FocusEvent( 'blur' ) );
		expect( look() ).toEqual( UP );
	} );

	it( 'holds with the pointer when that takes the focus from the button', () => {
		send( parts.picture, 'pointerdown' );
		parts.buttons[ 0 ].dispatchEvent( new window.FocusEvent( 'blur' ) );
		expect( look() ).toEqual( HELD );
		send( window, 'pointerup' );
		expect( look() ).toEqual( UP );
	} );

	it( 'changes with each click that nothing went before', () => {
		const [ button ] = parts.buttons;
		send( button, 'click', { time: 1 } );
		expect( look() ).toEqual( HELD );
		send( button, 'click', { time: 2 } );
		expect( look() ).toEqual( UP );
		// Also long after a hold.
		send( button, 'pointerdown' );
		send( button, 'pointerup', { time: 5000 } );
		send( button, 'click', { time: 9000 } );
		expect( look() ).toEqual( HELD );
	} );

	it( 'takes a press without a size, of a screen reader, for a click', () => {
		const [ button ] = parts.buttons;
		send( button, 'pointerdown', { width: 0, height: 0 } );
		send( button, 'pointerup', { width: 0, height: 0, time: 5000 } );
		send( button, 'click', { time: 5001 } );
		expect( look() ).toEqual( HELD );
	} );

	it( 'keeps the slide of a slider with autoplay while it is held', () => {
		const autoplay = {
			running: true,
			paused: false,
			pause: () => ( autoplay.paused = true ),
			resume: () => ( autoplay.paused = false ),
		};
		document.body.classList.add( 'swiper' );
		document.body.swiper = {
			params: { autoplay: {} },
			on: () => {},
			off: () => {},
			autoplay,
		};
		send( parts.picture, 'pointerdown' );
		expect( autoplay.paused ).toBe( true );
		send( window, 'pointerup' );
		expect( autoplay.paused ).toBe( false );
		key( 'keydown', ' ' );
		expect( autoplay.paused ).toBe( true );
		// The block is taken away with the key down.
		stop();
		expect( autoplay.paused ).toBe( false );
		document.body.classList.remove( 'swiper' );
		delete document.body.swiper;
	} );

	it( 'keeps the menu of the image away', () => {
		expect( send( parts.picture, 'contextmenu' ).defaultPrevented ).toBe(
			true
		);
		expect( send( parts.figure, 'contextmenu' ).defaultPrevented ).toBe(
			false
		);
		// Ctrl and a click on a Mac: with the menu open, no release would come.
		const [ button ] = parts.buttons;
		expect( send( button, 'contextmenu' ).defaultPrevented ).toBe( false );
		send( button, 'pointerdown' );
		expect( send( button, 'contextmenu' ).defaultPrevented ).toBe( true );
		expect( look() ).toEqual( HELD );
	} );

	it( 'stops with the before image', () => {
		send( parts.picture, 'pointerdown' );
		stop();
		expect( look() ).toEqual( UP );
		send( parts.picture, 'pointerdown' );
		expect( look() ).toEqual( UP );
	} );
} );

it( 'needs a frame', () => {
	stop = initSwitch( document.createElement( 'div' ) );
	expect( stop ).not.toThrow();
} );
