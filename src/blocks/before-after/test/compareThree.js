/**
 * Three images: two dividers, each with a control of its own.
 */
import { initComparison } from '../comparison';

/** The frame is 400px wide and starts at the left edge: 4px are 1%. */
const WIDTH = 400;
const HEIGHT = 300;

const FIRST = '--gslider-ba-position';
const SECOND = '--gslider-ba-position-2';
const STARTS = { [ FIRST ]: '33%', [ SECOND ]: '67%' };

const control = ( value, min, max, text ) => `
	<input type="range" class="gslider-before-after-range" min="${ min }" max="${ max }" step="1" value="${ value }" data-value-text="${ text }">
	<div class="gslider-before-after-divider"><span class="gslider-before-after-handle"></span></div>`;

let time;
let stop;
let wrapper;
let frame;
let inputs;
let handles;
/** Half the way of a handle: its center never gets nearer to an edge. */
let keep;

const valueOf = ( name ) =>
	parseFloat( frame.style.getPropertyValue( name ) || STARTS[ name ] );

/**
 * Puts three images on the page.
 *
 * @param {Object} [options]
 * @param {string} [options.direction] Direction of the frame.
 * @param {string} [options.axis]      `y` or `y-reverse` for up and down.
 * @param {string} [options.classes]   More classes of the wrapper.
 */
const add = ( { direction = 'ltr', axis = '', classes = '' } = {} ) => {
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper is-type-three ${ classes }">
			<div class="gslider-before-after-frame">
				<img class="gslider-before-after-image is-before" alt="">
				${ control( 33, 0, 62, 'Before ends at {value}%' ) }
				${ control( 67, 38, 100, 'After starts at {value}%' ) }
			</div>
		</div>`;
	wrapper = document.body.firstElementChild;
	frame = wrapper.firstElementChild;
	frame.style.direction = direction;
	frame.style.setProperty( '--gslider-ba-axis', axis );
	inputs = [ ...frame.querySelectorAll( 'input' ) ];
	handles = [ ...frame.querySelectorAll( 'span' ) ];
	const box = ( left, top, width, height ) => ( {
		left,
		top,
		width,
		height,
		right: left + width,
		bottom: top + height,
	} );
	frame.getBoundingClientRect = () => box( 0, 0, WIDTH, HEIGHT );
	handles.forEach( ( handle, index ) => {
		// As the stylesheet draws it: 44px, and whole at both ends.
		handle.getBoundingClientRect = () => {
			const size = axis ? HEIGHT : WIDTH;
			const share =
				( valueOf( [ FIRST, SECOND ][ index ] ) / 100 ) * size;
			const isBackward = axis
				? axis === 'y-reverse'
				: direction === 'rtl';
			const place = Math.min(
				Math.max( isBackward ? size - share : share, keep ),
				size - keep
			);
			return axis
				? box( WIDTH / 2 - 22, place - 22, 44, 44 )
				: box( place - 22, HEIGHT / 2 - 22, 44, 44 );
		};
	} );
	frame.setPointerCapture = () => {};
	frame.hasPointerCapture = () => true;
	stop = initComparison( wrapper );
};

const send = ( target, type, x, y, details = {} ) => {
	const event = new window.MouseEvent( `pointer${ type }`, {
		bubbles: true,
		cancelable: true,
		clientX: x,
		clientY: y,
		buttons: type === 'up' ? 0 : 1,
	} );
	Object.entries( {
		pointerType: 'mouse',
		pointerId: 1,
		isPrimary: true,
		timeStamp: time,
		...details,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const FINGER = { pointerType: 'touch' };

const tap = ( x, y = 40, details = {} ) => {
	send( frame.querySelector( 'img' ), 'down', x, y, details );
	send( frame, 'up', x, y, details );
};

const center = ( handle ) => {
	const { left, top } = handle.getBoundingClientRect();
	return [ left + 22, top + 22 ];
};

/**
 * Drags from the middle of a handle.
 *
 * @param {Element} handle  What is under the pointer.
 * @param {number}  x       How far, from the left.
 * @param {number}  y       How far, from the top.
 * @param {Object}  details What differs from a mouse.
 */
const drag = ( handle, x, y = 0, details = {} ) => {
	const [ left, top ] = center( handle );
	send( handle, 'down', left, top, details );
	send( frame, 'move', left + x / 2, top + y / 2, details );
	send( frame, 'move', left + x, top + y, details );
	send( frame, 'up', left + x, top + y, details );
};

const press = ( input, key ) =>
	input.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key,
			bubbles: true,
			cancelable: true,
		} )
	);

const change = ( input, value ) => {
	input.value = value;
	input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
};

/** The value of both controls. */
const values = () => inputs.map( ( { value } ) => Number( value ) );
const limits = () => inputs.map( ( { min, max } ) => [ +min, +max ] );
const drawn = () =>
	[ FIRST, SECOND ].map( ( name ) => frame.style.getPropertyValue( name ) );

beforeEach( () => {
	time = 1000;
	keep = 28;
	// This environment does not hand a custom property down to a child.
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: element.style.direction,
			getPropertyValue: ( name ) =>
				element.style.getPropertyValue( name ) ||
				STARTS[ name ] ||
				getComputedStyle( element ).getPropertyValue( name ),
		} )
	);
} );

afterEach( () => {
	stop();
	jest.restoreAllMocks();
} );

it( 'starts at a third and at two thirds, and writes no place of its own', () => {
	add();
	expect( values() ).toEqual( [ 33, 67 ] );
	expect( limits() ).toEqual( [
		[ 0, 62 ],
		[ 38, 100 ],
	] );
	expect(
		inputs.map( ( input ) => input.getAttribute( 'aria-valuetext' ) )
	).toEqual( [ 'Before ends at 33%', 'After starts at 67%' ] );
	expect( drawn() ).toEqual( [ '', '' ] );
} );

it( 'renews the limit of the other control after each move', () => {
	add();
	change( inputs[ 0 ], 50 );
	expect( limits() ).toEqual( [
		[ 0, 62 ],
		[ 55, 100 ],
	] );
	change( inputs[ 1 ], 60 );
	expect( limits() ).toEqual( [
		[ 0, 55 ],
		[ 55, 100 ],
	] );
	expect( drawn() ).toEqual( [ '50%', '60%' ] );
	expect( inputs[ 1 ].getAttribute( 'aria-valuetext' ) ).toBe(
		'After starts at 60%'
	);
} );

it( 'keeps whole limits that are never less than 5 points away', () => {
	add();
	tap( 141 ); // 35.25%
	expect( drawn() ).toEqual( [ '35.25%', '' ] );
	expect( limits()[ 1 ] ).toEqual( [ 41, 100 ] );
} );

it.each( [
	[ 'the first', 100, [ '25%', '' ] ],
	[ 'the second', 300, [ '', '75%' ] ],
	[ 'the first, between the two', 196, [ '49%', '' ] ],
	[ 'the second, between the two', 204, [ '', '51%' ] ],
	[ 'the first on a tie', 200, [ '50%', '' ] ],
] )( 'moves the nearer divider to a tap: %s', ( name, x, expected ) => {
	for ( const details of [ {}, FINGER ] ) {
		add();
		tap( x, 40, details );
		expect( drawn() ).toEqual( expected );
		// The keys go on with the divider that has moved.
		expect( document.activeElement ).toBe(
			inputs[ expected[ 0 ] ? 0 : 1 ]
		);
		stop();
	}
} );

it( 'stops a drag at the other divider, which stays', () => {
	add();
	drag( handles[ 0 ], 300 );
	expect( drawn() ).toEqual( [ '62%', '' ] );
	drag( handles[ 1 ], -300 );
	expect( drawn() ).toEqual( [ '62%', '67%' ] );
	expect( values() ).toEqual( [ 62, 67 ] );
} );

it( 'takes the nearer of two handles that lie on each other in part', () => {
	add();
	change( inputs[ 0 ], 58 );
	// 36px apart, and each handle is 44px wide. Both can go to the left.
	drag( handles[ 1 ], -12 );
	expect( values() ).toEqual( [ 58, 64 ] );
	drag( handles[ 0 ], 8 );
	expect( values() ).toEqual( [ 59, 64 ] );
} );

it( 'keeps the divider of a drag, also nearer to the other one', () => {
	add();
	const [ x, y ] = center( handles[ 0 ] );
	send( handles[ 0 ], 'down', x, y );
	send( frame, 'move', 390, y );
	send( frame, 'move', 80, y );
	send( frame, 'up', 80, y );
	expect( drawn() ).toEqual( [ '20%', '' ] );
} );

it( 'drags the nearer divider from the picture', () => {
	add();
	send( frame.querySelector( 'img' ), 'down', 290, 40, FINGER );
	send( frame, 'move', 320, 42, FINGER );
	send( frame, 'up', 320, 42, FINGER );
	expect( drawn() ).toEqual( [ '', '80%' ] );
} );

it( 'leaves a finger that goes up or down to the page', () => {
	add();
	send( frame.querySelector( 'img' ), 'down', 290, 40, FINGER );
	send( frame, 'move', 292, 80, FINGER );
	send( frame, 'up', 292, 80, FINGER );
	expect( drawn() ).toEqual( [ '', '' ] );
} );

it( 'puts back the one divider that a cancelled press has moved', () => {
	add();
	tap( 300 );
	const [ x, y ] = center( handles[ 0 ] );
	send( handles[ 0 ], 'down', x, y, FINGER );
	send( frame, 'move', x + 40, y, FINGER );
	expect( values() ).toEqual( [ 43, 75 ] );
	send( frame, 'cancel', x, y, FINGER );
	expect( drawn() ).toEqual( [ '', '75%' ] );
	expect( values() ).toEqual( [ 33, 75 ] );
	expect( limits() ).toEqual( [
		[ 0, 70 ],
		[ 38, 100 ],
	] );
} );

describe.each( [
	[ 'at the end', 100, 95, -120, [ 65, 100 ] ],
	[ 'at the start', 0, 0, 120, [ 0, 35 ] ],
] )( 'two handles on each other, %s', ( name, end, first, back, parted ) => {
	const push = () => {
		add();
		if ( end ) {
			change( inputs[ 1 ], 100 );
			change( inputs[ 0 ], first );
		} else {
			change( inputs[ 0 ], 0 );
			change( inputs[ 1 ], 5 );
		}
	};

	it( 'come apart by the way of the drag, whichever is on top', () => {
		for ( const details of [ {}, FINGER ] ) {
			for ( const top of [ 0, 1 ] ) {
				push();
				expect( center( handles[ 0 ] ) ).toEqual(
					center( handles[ 1 ] )
				);
				drag( handles[ top ], back, 0, details );
				expect( values() ).toEqual( parted );
				stop();
			}
		}
	} );

	it( 'come apart by the keys too', () => {
		push();
		press( inputs[ end ? 0 : 1 ], end ? 'ArrowLeft' : 'ArrowRight' );
		expect( values() ).toEqual( end ? [ 94, 100 ] : [ 0, 6 ] );
	} );
} );

it( 'keeps the arrow keys of each control within its limits', () => {
	add();
	change( inputs[ 0 ], 61 );
	press( inputs[ 0 ], 'ArrowRight' );
	press( inputs[ 0 ], 'ArrowRight' );
	expect( values() ).toEqual( [ 62, 67 ] );
	press( inputs[ 1 ], 'ArrowLeft' );
	expect( values() ).toEqual( [ 62, 67 ] );
	press( inputs[ 1 ], 'ArrowRight' );
	expect( values() ).toEqual( [ 62, 68 ] );
	expect( limits()[ 0 ] ).toEqual( [ 0, 63 ] );
} );

it( 'counts from the right in a frame that is mirrored', () => {
	add( { direction: 'rtl' } );
	tap( 300 );
	expect( drawn() ).toEqual( [ '25%', '' ] );
	tap( 80 );
	expect( drawn() ).toEqual( [ '25%', '80%' ] );
	drag( handles[ 0 ], -390 );
	expect( values() ).toEqual( [ 75, 80 ] );
	press( inputs[ 1 ], 'ArrowLeft' );
	expect( values() ).toEqual( [ 75, 81 ] );

	// Both at the left end, where 100 is.
	change( inputs[ 1 ], 100 );
	change( inputs[ 0 ], 95 );
	drag( handles[ 1 ], 120 );
	expect( values() ).toEqual( [ 65, 100 ] );
} );

it.each( [
	[ 'y', 60, [ '20%', '' ], 30 ],
	[ 'y-reverse', 60, [ '', '80%' ], -30 ],
] )( 'goes up and down: %s', ( axis, y, expected, down ) => {
	add( { axis } );
	expect(
		inputs.map(
			( input ) =>
				input.ariaOrientation ??
				input.getAttribute( 'aria-orientation' )
		)
	).toEqual( [ 'vertical', 'vertical' ] );
	tap( 40, y, FINGER );
	expect( drawn() ).toEqual( expected );
	// Beside a handle a finger scrolls the page.
	send( frame.querySelector( 'img' ), 'down', 40, 100, FINGER );
	send( frame, 'move', 40, 160, FINGER );
	send( frame, 'up', 40, 160, FINGER );
	expect( drawn() ).toEqual( expected );
	const before = values();
	drag( handles[ 0 ], 0, down, FINGER );
	expect( values() ).toEqual( [ before[ 0 ] + 10, before[ 1 ] ] );
} );

it( 'jumps to a click only, also on a handle', () => {
	add( { classes: 'is-move-click' } );
	drag( handles[ 1 ], 60 );
	const [ x, y ] = center( handles[ 1 ] );
	send( handles[ 1 ], 'down', x + 12, y );
	send( frame, 'up', x + 12, y );
	expect( drawn()[ 0 ] ).toBe( '' );
	expect( drawn()[ 1 ] ).not.toBe( '' );
} );

it( 'stops listening to both controls', () => {
	add();
	stop();
	change( inputs[ 0 ], 10 );
	change( inputs[ 1 ], 90 );
	tap( 100 );
	expect( drawn() ).toEqual( [ '', '' ] );
} );
