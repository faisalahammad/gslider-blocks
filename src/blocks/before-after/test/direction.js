/**
 * An up/down divider: the way of the pointer, the keys and what a screen reader
 * is told. The stylesheet decides the direction, with a custom property.
 */

/**
 * Internal dependencies
 */
import { initComparison } from '../comparison';

const POSITION = '--gslider-ba-position';

/** The frame: 400px wide, and 200px high from 100px on, so 2px are 1%. */
const RECT = { left: 0, right: 400, top: 100, bottom: 300 };

let rect;
let stop;
let axis;
let parts;

const add = ( { classes = '', direction = 'ltr' } = {} ) => {
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper ${ classes }">
			<div class="gslider-before-after-frame" style="direction: ${ direction }">
				<img class="gslider-before-after-image is-before" alt="">
				<input type="range" class="gslider-before-after-range" value="50" data-value-text="{value}% before">
				<div class="gslider-before-after-divider"><span class="gslider-before-after-handle"></span></div>
			</div>
		</div>`;
	const wrapper = document.querySelector( '.gslider-before-after-wrapper' );
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	frame.getBoundingClientRect = () => rect;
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

const send = ( target, type, x, y, pointerType = 'mouse', buttons = 1 ) => {
	const event = new window.MouseEvent( `pointer${ type }`, {
		bubbles: true,
		clientX: x,
		clientY: y,
		buttons,
	} );
	Object.entries( {
		pointerType,
		pointerId: 1,
		isPrimary: true,
		timeStamp: 1000,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const moved = () => parts.frame.style.getPropertyValue( POSITION );

const press = ( name ) =>
	parts.input.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key: name,
			bubbles: true,
			cancelable: true,
		} )
	);

beforeEach( () => {
	axis = 'y';
	rect = RECT;
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: ( name ) =>
				name === '--gslider-ba-axis'
					? ` ${ axis }`
					: element.style.getPropertyValue( name ) || '50%',
		} )
	);
} );

afterEach( () => {
	stop();
	jest.restoreAllMocks();
} );

it( 'follows a mouse up and down, from the picture and from the handle', () => {
	const { picture, handle, frame } = add();
	send( picture, 'down', 10, 200 );
	send( frame, 'move', 390, 160 );
	expect( moved() ).toBe( '30%' );
	send( frame, 'up', 390, 160 );
	// Held 10px under its center, as with a left/right divider.
	send( handle, 'down', 200, 170 );
	send( frame, 'move', 0, 210 );
	expect( moved() ).toBe( '50%' );
	send( frame, 'move', 0, 900 );
	expect( moved() ).toBe( '100%' );
	send( frame, 'up', 0, 900 );
} );

describe( 'when the page scrolls during a press', () => {
	const scroll = ( by ) => {
		rect = { ...RECT, top: RECT.top - by, bottom: RECT.bottom - by };
	};

	it( 'keeps the handle under the mouse as it was held', () => {
		const { handle, frame } = add();
		// Held 10px under its center.
		send( handle, 'down', 200, 210 );
		scroll( 40 );
		send( frame, 'move', 200, 210 );
		expect( moved() ).toBe( '70%' );
		send( frame, 'move', 200, 190 );
		expect( moved() ).toBe( '60%' );
		// Once more, and the mouse only lets go.
		scroll( 60 );
		send( frame, 'up', 200, 190, 'mouse', 0 );
		expect( moved() ).toBe( '70%' );
	} );

	it( 'moves the divider to the mouse from the picture', () => {
		const { picture, frame } = add();
		send( picture, 'down', 10, 200 );
		scroll( 40 );
		send( frame, 'move', 10, 202 );
		expect( moved() ).toBe( '71%' );
		send( frame, 'up', 10, 202, 'mouse', 0 );
		send( picture, 'down', 10, 200 );
		scroll( 20 );
		send( frame, 'up', 10, 200, 'mouse', 0 );
		expect( moved() ).toBe( '60%' );
	} );

	it( 'writes nothing for a click on the handle without a scroll', () => {
		const { handle, frame } = add();
		send( handle, 'down', 200, 210 );
		send( frame, 'up', 200, 210, 'mouse', 0 );
		expect( moved() ).toBe( '' );
	} );
} );

it.each( [ 'touch', 'pen' ] )(
	'leaves the picture to the page scroll with a %s, but a tap and the handle move it',
	( pointer ) => {
		const { picture, handle, frame } = add();
		for ( const [ x, y ] of [
			[ 200, 160 ],
			[ 100, 200 ],
		] ) {
			send( picture, 'down', 200, 200, pointer );
			send( frame, 'move', x, y, pointer );
			send( frame, 'up', x, y, pointer, 0 );
			expect( moved() ).toBe( '' );
		}
		send( picture, 'down', 200, 150, pointer );
		send( frame, 'up', 200, 150, pointer, 0 );
		expect( moved() ).toBe( '25%' );
		send( handle, 'down', 200, 150, pointer );
		send( frame, 'move', 200, 250, pointer );
		expect( moved() ).toBe( '75%' );
		send( frame, 'up', 200, 250, pointer, 0 );
	}
);

it( 'reads the direction at each press', () => {
	const { picture, frame } = add();
	axis = 'x';
	send( picture, 'down', 100, 280 );
	send( frame, 'up', 100, 280 );
	expect( moved() ).toBe( '25%' );
	axis = 'y';
	send( picture, 'down', 100, 280 );
	send( frame, 'up', 100, 280 );
	expect( moved() ).toBe( '90%' );
} );

it( 'follows the mouse up and down on hover', () => {
	window.matchMedia = () => ( { matches: true } );
	const { picture } = add( { classes: 'is-move-hover' } );
	send( picture, 'move', 10, 140, 'mouse', 0 );
	expect( moved() ).toBe( '20%' );
	delete window.matchMedia;
} );

it.each( [ 'ltr', 'rtl' ] )(
	'goes down with Down and Right, up with Up and Left: %s',
	( direction ) => {
		const { picture, frame } = add( { direction } );
		for ( const [ name, result ] of [
			[ 'ArrowDown', '51%' ],
			[ 'ArrowRight', '52%' ],
			[ 'ArrowUp', '51%' ],
			[ 'ArrowLeft', '50%' ],
		] ) {
			// The browser does nothing with the key itself.
			expect( press( name ) ).toBe( false );
			expect( moved() ).toBe( result );
		}
		for ( const name of [ 'PageUp', 'PageDown', 'Home', 'End' ] ) {
			expect( press( name ) ).toBe( true );
		}
		expect( moved() ).toBe( '50%' );
		send( picture, 'down', 10, 120 );
		send( frame, 'up', 10, 120 );
		expect( moved() ).toBe( '10%' );
	}
);

it( 'counts from the bottom when the after image is on top', () => {
	axis = 'y-reverse';
	const { picture, frame, input } = add();
	expect( input.getAttribute( 'aria-orientation' ) ).toBe( 'vertical' );
	send( picture, 'down', 10, 250 );
	send( frame, 'up', 10, 250 );
	expect( moved() ).toBe( '25%' );
	// The divider goes to the side of the key.
	press( 'ArrowDown' );
	press( 'ArrowRight' );
	expect( moved() ).toBe( '23%' );
	press( 'ArrowUp' );
	press( 'ArrowLeft' );
	press( 'ArrowLeft' );
	expect( moved() ).toBe( '26%' );
} );

it( 'leaves Up and Down to the browser for a left/right divider', () => {
	axis = 'x';
	add();
	expect( press( 'ArrowDown' ) ).toBe( true );
	expect( press( 'ArrowUp' ) ).toBe( true );
	expect( moved() ).toBe( '' );
} );

it( 'tells a screen reader the direction, also after a resize', () => {
	const { input } = add();
	const told = () => input.getAttribute( 'aria-orientation' );
	const resize = () => window.dispatchEvent( new window.Event( 'resize' ) );
	expect( told() ).toBe( 'vertical' );
	axis = 'x';
	resize();
	expect( told() ).toBeNull();
	axis = 'y';
	resize();
	expect( told() ).toBe( 'vertical' );
} );
