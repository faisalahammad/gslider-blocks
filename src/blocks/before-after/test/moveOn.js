/**
 * The two other ways to move the divider: it follows the mouse, or it jumps to
 * a click only.
 */

/**
 * Internal dependencies
 */
import { initComparison } from '../comparison';

/** The frame is 400px wide and starts at the left edge: 4px are 1%. */
const WIDTH = 400;

let stop;
let isReduced;
let parts;
/** What the stylesheet would give the frame during a glide. */
let onScreen;

const POSITION = '--gslider-ba-position';

const add = ( classes, { direction = 'ltr', inside = '' } = {} ) => {
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper ${ classes }">
			<div class="gslider-before-after-frame" style="direction: ${ direction }">
				<img class="gslider-before-after-image is-before" alt="">
				<input type="range" class="gslider-before-after-range" value="50" data-value-text="{value}% before">
				<div class="gslider-before-after-divider"><span class="gslider-before-after-handle"></span></div>
				${ inside }
			</div>
		</div>`;
	const wrapper = document.querySelector( '.gslider-before-after-wrapper' );
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	frame.getBoundingClientRect = () => ( { left: 0, right: WIDTH } );
	frame.setPointerCapture = () => {};
	frame.hasPointerCapture = () => true;
	stop = initComparison( wrapper );
	parts = {
		wrapper,
		frame,
		input: find( 'range' ),
		picture: find( 'image' ),
		handle: find( 'handle' ),
	};
	return parts;
};

const send = ( target, type, x = 0, details = {} ) => {
	const {
		pointerType = 'mouse',
		buttons = 0,
		y = 0,
		bubbles = true,
	} = details;
	const event = new window.MouseEvent( `pointer${ type }`, {
		bubbles,
		cancelable: true,
		clientX: x,
		clientY: y,
		buttons,
	} );
	Object.entries( {
		pointerType,
		pointerId: 1,
		isPrimary: true,
		timeStamp: Date.now(),
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const PRESSED = { buttons: 1 };
const FINGER = { pointerType: 'touch', buttons: 1 };

const leave = () => send( parts.frame, 'leave', -10, { bubbles: false } );

const written = () => parts.frame.style.getPropertyValue( POSITION );
const position = () => parseFloat( written() );
const wait = ( time ) => jest.advanceTimersByTime( time );
const has = ( name ) => parts.wrapper.classList.contains( name );

beforeEach( () => {
	jest.useFakeTimers();
	isReduced = false;
	onScreen = null;
	window.matchMedia = ( query ) => ( {
		matches: isReduced && query === '(prefers-reduced-motion: reduce)',
	} );
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: () =>
				( element === parts?.frame && onScreen ) ||
				element.style.getPropertyValue( POSITION ) ||
				'50%',
		} )
	);
} );

afterEach( () => {
	stop();
	parts = null;
	delete window.matchMedia;
	jest.restoreAllMocks();
	jest.useRealTimers();
} );

describe( 'Hover', () => {
	it( 'follows a mouse without a press, softly', () => {
		const { picture, input } = add( 'is-move-hover' );
		send( picture, 'move', 300 );
		expect( written() ).toBe( '' );
		expect( has( 'is-following' ) ).toBe( true );

		// It closes about 1 - 1/e of the way in the slow time constant.
		wait( 140 );
		expect( position() ).toBeGreaterThan( 63 );
		expect( position() ).toBeLessThan( 68 );
		wait( 1000 );
		expect( written() ).toBe( '75%' );
		expect( input.value ).toBe( '75' );
		expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '75% before' );

		// Later it is faster, and it never waits to be there.
		send( picture, 'move', 100 );
		wait( 70 );
		expect( position() ).toBeGreaterThan( 40 );
		expect( position() ).toBeLessThan( 48 );
		send( picture, 'move', 400 );
		wait( 1000 );
		expect( written() ).toBe( '100%' );
		expect( jest.getTimerCount() ).toBe( 0 );
	} );

	it( 'never goes the wrong way when a frame began before the mouse moved', () => {
		const { requestAnimationFrame } = window;
		jest.spyOn( window, 'requestAnimationFrame' ).mockImplementation(
			( callback ) =>
				requestAnimationFrame( ( now ) => callback( now - 25 ) )
		);
		send( add( 'is-move-hover' ).picture, 'move', 300 );
		let before = 50;
		for ( let i = 0; i < 60; i++ ) {
			wait( 16 );
			expect( position() ).toBeGreaterThanOrEqual( before );
			expect( position() ).toBeLessThanOrEqual( 75 );
			before = position();
		}
		expect( before ).toBe( 75 );
	} );

	it( 'does not follow a mouse that comes in with a button down', () => {
		send( add( 'is-move-hover' ).picture, 'move', 300, PRESSED );
		wait( 1000 );
		expect( written() ).toBe( '' );
	} );

	it( 'does not follow in the other modes, nor a finger or a pen', () => {
		for ( const mode of [ '', 'is-move-click' ] ) {
			send( add( mode ).picture, 'move', 300 );
			wait( 1000 );
			expect( written() ).toBe( '' );
			stop();
		}
		const { picture } = add( 'is-move-hover' );
		for ( const pointerType of [ 'touch', 'pen' ] ) {
			send( picture, 'move', 300, { pointerType } );
			wait( 1000 );
		}
		expect( written() ).toBe( '' );
	} );

	it( 'still drags and taps with a finger', () => {
		const { picture, handle, frame } = add( 'is-move-hover' );
		send( picture, 'down', 100, FINGER );
		send( frame, 'up', 100, FINGER );
		expect( written() ).toBe( '25%' );
		send( handle, 'down', 100, FINGER );
		send( frame, 'move', 200, FINGER );
		expect( written() ).toBe( '50%' );
		send( frame, 'up', 200, FINGER );
	} );

	it( 'is at the mouse at once under reduced motion', () => {
		isReduced = true;
		send( add( 'is-move-hover' ).picture, 'move', 300 );
		expect( written() ).toBe( '75%' );
	} );

	it( 'follows in a right-to-left frame', () => {
		const { picture } = add( 'is-move-hover', { direction: 'rtl' } );
		send( picture, 'move', 300 );
		wait( 1000 );
		expect( written() ).toBe( '25%' );
	} );

	it( 'stops over a link, and goes on after it', () => {
		const { wrapper, picture } = add( 'is-move-hover is-hover-return', {
			inside: '<a href="#x">More</a>',
		} );
		send( picture, 'move', 300 );
		wait( 100 );
		const before = written();
		send( wrapper.querySelector( 'a' ), 'move', 390 );
		wait( 3000 );
		expect( written() ).toBe( before );
		send( picture, 'move', 300 );
		wait( 1000 );
		expect( written() ).toBe( '75%' );
	} );

	it( 'stays where the mouse left it', () => {
		const { picture } = add( 'is-move-hover' );
		send( picture, 'move', 300 );
		wait( 1000 );
		leave();
		wait( 3000 );
		expect( written() ).toBe( '75%' );
		expect( has( 'is-following' ) ).toBe( false );
	} );

	it( 'moves with the keys', () => {
		const { picture, input } = add( 'is-move-hover' );
		send( picture, 'move', 300 );
		wait( 100 );
		input.value = '20';
		input.dispatchEvent( new window.Event( 'input' ) );
		wait( 1000 );
		expect( written() ).toBe( '20%' );
		expect( has( 'is-following' ) ).toBe( false );
	} );
} );

describe( 'Return to Start', () => {
	const comeAndLeave = () => {
		add( 'is-move-hover is-hover-return' );
		send( parts.picture, 'move', 300 );
		wait( 1000 );
		leave();
	};

	it( 'waits half a second and gives the divider back', () => {
		comeAndLeave();
		wait( 499 );
		expect( written() ).toBe( '75%' );
		onScreen = '75%';
		wait( 1 );
		expect( written() ).toBe( '' );
		expect( has( 'is-returning' ) ).toBe( true );
		// Not the value of the frame, which is still on its way.
		expect( parts.input.value ).toBe( '50' );
		wait( 700 );
		expect( has( 'is-returning' ) ).toBe( false );
	} );

	it( 'does not go back when the mouse comes back in time', () => {
		comeAndLeave();
		wait( 400 );
		send( parts.picture, 'move', 300 );
		wait( 3000 );
		expect( written() ).toBe( '75%' );
	} );

	it( 'goes on from where it is when the mouse comes back on the way', () => {
		comeAndLeave();
		wait( 600 );
		onScreen = '60%';
		send( parts.picture, 'move', 300 );
		expect( written() ).toBe( '60%' );
		expect( has( 'is-returning' ) ).toBe( false );
		onScreen = null;
		wait( 1000 );
		expect( written() ).toBe( '75%' );
	} );

	it( 'does not go back while the keyboard uses the input', () => {
		comeAndLeave();
		jest.spyOn( parts.input, 'matches' ).mockImplementation(
			( selector ) => selector === ':focus-visible'
		);
		wait( 3000 );
		expect( written() ).toBe( '75%' );
	} );

	it.each( [
		[ 'before the wait is over', 100, '75%' ],
		[ 'on the way back', 600, '60%' ],
	] )(
		'goes back later when a finger only scrolled the page, %s',
		( name, time, seen ) => {
			comeAndLeave();
			wait( time );
			onScreen = seen;
			send( parts.picture, 'down', 100, FINGER );
			wait( 3000 );
			expect( written() ).toBe( seen );
			send( parts.frame, 'move', 100, { ...FINGER, y: 40 } );
			send( parts.frame, 'cancel', 100, FINGER );
			wait( 499 );
			expect( written() ).toBe( seen );
			wait( 1 );
			expect( written() ).toBe( '' );
			wait( 3000 );
			expect( jest.getTimerCount() ).toBe( 0 );
		}
	);

	it( 'goes back later when a drag was taken back, or a handle only held', () => {
		comeAndLeave();
		send( parts.handle, 'down', 300, FINGER );
		send( parts.frame, 'move', 200, FINGER );
		expect( written() ).toBe( '50%' );
		send( parts.frame, 'cancel', 200, FINGER );
		expect( written() ).toBe( '75%' );
		wait( 400 );
		send( parts.handle, 'down', 300, FINGER );
		wait( 1000 );
		send( parts.frame, 'up', 300, FINGER );
		expect( written() ).toBe( '75%' );
		wait( 500 );
		expect( written() ).toBe( '' );
	} );

	const scrollWithFinger = () => {
		send( parts.picture, 'down', 100, FINGER );
		send( parts.frame, 'move', 100, { ...FINGER, y: 40 } );
		send( parts.frame, 'cancel', 100, FINGER );
	};

	it( 'does not go back after a finger dragged the handle', () => {
		comeAndLeave();
		send( parts.handle, 'down', 300, FINGER );
		send( parts.frame, 'move', 200, FINGER );
		send( parts.frame, 'up', 200, FINGER );
		wait( 5000 );
		expect( written() ).toBe( '50%' );
	} );

	it( 'does not go back when a page scroll follows the tap of a finger', () => {
		comeAndLeave();
		send( parts.picture, 'down', 100, FINGER );
		send( parts.frame, 'up', 100, FINGER );
		scrollWithFinger();
		wait( 5000 );
		expect( written() ).toBe( '25%' );
	} );

	it( 'does not go back after a page scroll while the mouse is on the picture', () => {
		comeAndLeave();
		send( parts.picture, 'move', 200 );
		wait( 1000 );
		scrollWithFinger();
		wait( 5000 );
		expect( written() ).toBe( '50%' );
	} );

	it( 'does not go back under a finger when the mouse leaves meanwhile', () => {
		add( 'is-move-hover is-hover-return' );
		send( parts.picture, 'move', 300 );
		wait( 1000 );
		send( parts.handle, 'down', 300, FINGER );
		leave();
		wait( 3000 );
		expect( written() ).toBe( '75%' );
		expect( has( 'is-returning' ) ).toBe( false );
		send( parts.frame, 'move', 200, FINGER );
		send( parts.frame, 'up', 200, FINGER );
		wait( 5000 );
		expect( written() ).toBe( '50%' );
	} );

	it( 'goes back when the mouse left while a finger scrolled the page', () => {
		add( 'is-move-hover is-hover-return' );
		send( parts.picture, 'move', 300 );
		wait( 1000 );
		send( parts.picture, 'down', 100, FINGER );
		leave();
		send( parts.frame, 'cancel', 100, FINGER );
		wait( 500 );
		expect( written() ).toBe( '' );
	} );

	it( 'leaves no timer when it is stopped during the press of a finger', () => {
		comeAndLeave();
		send( parts.picture, 'down', 100, FINGER );
		stop();
		expect( jest.getTimerCount() ).toBe( 0 );
	} );

	it( 'does not start the wait when a finger leaves', () => {
		add( 'is-move-hover is-hover-return' );
		send( parts.picture, 'move', 300 );
		wait( 1000 );
		send( parts.frame, 'leave', 300, {
			pointerType: 'touch',
			bubbles: false,
		} );
		wait( 3000 );
		expect( written() ).toBe( '75%' );
		expect( has( 'is-following' ) ).toBe( true );
	} );

	it( 'goes back after a click, which gives the input the focus', () => {
		add( 'is-move-hover is-hover-return' );
		send( parts.picture, 'move', 300 );
		wait( 1000 );
		send( parts.picture, 'down', 300, PRESSED );
		send( parts.frame, 'up', 300 );
		expect( document.activeElement ).toBe( parts.input );
		jest.spyOn( parts.input, 'matches' ).mockReturnValue( true );
		leave();
		wait( 3000 );
		expect( written() ).toBe( '' );
	} );

	it( 'does not go back after a finger, or a key, was the last to move it', () => {
		comeAndLeave();
		wait( 100 );
		send( parts.picture, 'down', 100, FINGER );
		send( parts.frame, 'up', 100, FINGER );
		leave();
		wait( 3000 );
		expect( written() ).toBe( '25%' );

		send( parts.picture, 'move', 300 );
		parts.input.value = '10';
		parts.input.dispatchEvent( new window.Event( 'input' ) );
		leave();
		wait( 3000 );
		expect( written() ).toBe( '10%' );
	} );

	it( 'leaves nothing behind when the comparison is stopped', () => {
		comeAndLeave();
		stop();
		expect( jest.getTimerCount() ).toBe( 0 );
		send( parts.picture, 'move', 100 );
		wait( 1000 );
		expect( written() ).toBe( '75%' );
	} );
} );

describe( 'Click', () => {
	it( 'moves on a click and on a tap', () => {
		const { picture, frame } = add( 'is-move-click' );
		send( picture, 'down', 100, PRESSED );
		send( frame, 'up', 100 );
		expect( written() ).toBe( '25%' );
		send( picture, 'down', 300, FINGER );
		send( frame, 'up', 302, FINGER );
		expect( written() ).toBe( '75.5%' );
	} );

	it.each( [
		[ 'the picture, with a mouse', 'picture', PRESSED ],
		[ 'the handle, with a mouse', 'handle', PRESSED ],
		[ 'the picture, with a finger', 'picture', FINGER ],
		[ 'the handle, with a finger', 'handle', FINGER ],
	] )( 'changes nothing on a press that moves: %s', ( name, part, how ) => {
		const { frame, ...others } = add( 'is-move-click' );
		send( others[ part ], 'down', 200, how );
		send( frame, 'move', 300, how );
		expect( has( 'is-dragging' ) ).toBe( false );
		// Also when it ends where it began.
		send( frame, 'move', 200, how );
		send( frame, 'up', 200, how );
		expect( written() ).toBe( '' );
	} );

	it( 'moves with the keys', () => {
		const { input } = add( 'is-move-click' );
		input.value = '80';
		input.dispatchEvent( new window.Event( 'input' ) );
		expect( written() ).toBe( '80%' );
	} );
} );
