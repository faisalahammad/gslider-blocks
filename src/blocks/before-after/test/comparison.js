/**
 * A visitor moves the divider with a mouse, a finger or a pen.
 */
import { initComparison } from '../comparison';

/** The frame is 400px wide and starts at the left edge: 4px are 1%. */
const WIDTH = 400;
const HEIGHT = 300;

const markup = ( inside = '' ) => `
	<div class="gslider-before-after-wrapper"><figure class="gslider-before-after">
		<div class="gslider-before-after-frame" style="direction: ltr">
			<img class="gslider-before-after-image is-after" alt="">
			<img class="gslider-before-after-image is-before" alt="">
			<span class="gslider-before-after-label is-before">Before</span>
			<input type="range" class="gslider-before-after-range" min="0" max="100" step="1" value="50" aria-valuetext="50% before" data-value-text="{value}% before">
			<div class="gslider-before-after-divider" aria-hidden="true"><span class="gslider-before-after-handle"></span></div>
			${ inside }
		</div>
	</figure></div>`;

let time;
let stops;
let started;

/**
 * Puts a comparison on the page and starts it.
 *
 * @param {Object} [options]
 * @param {string} [options.inside]    More markup in the frame.
 * @param {string} [options.direction] Direction of the frame.
 * @param {string} [options.start]     Start position of this screen.
 * @return {Object} The parts of the comparison, and what they say.
 */
const add = ( { inside, direction = 'ltr', start = '50%' } = {} ) => {
	const place = document.body.appendChild( document.createElement( 'div' ) );
	place.innerHTML = markup( inside );
	const wrapper = place.firstElementChild;
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	frame.style.direction = direction;
	frame.getBoundingClientRect = jest.fn( () => ( {
		left: 0,
		right: WIDTH,
		top: 0,
		bottom: HEIGHT,
		width: WIDTH,
		height: HEIGHT,
	} ) );
	let captured = null;
	frame.setPointerCapture = jest.fn( ( id ) => ( captured = id ) );
	frame.hasPointerCapture = ( id ) => captured === id;
	started.set( frame, { start } );
	const stop = initComparison( wrapper );
	stops.push( stop );
	const input = find( 'range' );
	return {
		wrapper,
		frame,
		input,
		picture: find( 'image' ),
		handle: find( 'handle' ),
		stop,
		/** What the script wrote, or an empty string. */
		moved: () => frame.style.getPropertyValue( '--gslider-ba-position' ),
		says: () => [ input.value, input.getAttribute( 'aria-valuetext' ) ],
		/** What the browser does when the comparison leaves the page. */
		takeOut: () => {
			captured = null;
			wrapper.remove();
		},
		startsAt: ( value ) => started.set( frame, { start: value } ),
	};
};

/**
 * Sends one pointer event.
 *
 * @param {Element} target  Where it happens.
 * @param {string}  type    Such as `down`.
 * @param {number}  x       Place from the left.
 * @param {number}  y       Place from the top.
 * @param {Object}  details What differs from the main button of a mouse.
 * @return {Event} The event.
 */
const send = ( target, type, x = 0, y = 0, details = {} ) => {
	const event = new window.MouseEvent(
		type === 'lost' ? 'lostpointercapture' : `pointer${ type }`,
		{
			bubbles: true,
			cancelable: true,
			clientX: x,
			clientY: y,
			button: details.button ?? 0,
			buttons: details.buttons ?? ( type === 'up' ? 0 : 1 ),
		}
	);
	const { pointerType = 'mouse', pointerId = 1, isPrimary = true } = details;
	Object.entries( {
		pointerType,
		pointerId,
		isPrimary,
		timeStamp: time,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
	return event;
};

const FINGER = { pointerType: 'touch', pointerId: 7 };
const PEN = { pointerType: 'pen', pointerId: 8 };

beforeEach( () => {
	time = 1000;
	stops = [];
	started = new Map();
	document.body.innerHTML = '';
	// This environment does not hand a custom property down to a child.
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => {
			const style = getComputedStyle( element );
			return {
				direction: style.direction,
				getPropertyValue: ( name ) =>
					name === '--gslider-ba-position'
						? element.style.getPropertyValue( name ) ||
						  started.get( element ).start
						: style.getPropertyValue( name ),
			};
		}
	);
} );

afterEach( () => {
	stops.forEach( ( stop ) => stop() );
	jest.restoreAllMocks();
} );

describe( 'at start', () => {
	it( 'sets the input from the start position of this screen', () => {
		const { says, moved } = add( { start: '30%' } );
		expect( says() ).toEqual( [ '30', '30% before' ] );
		// The start values stay in charge until the visitor moves the divider.
		expect( moved() ).toBe( '' );
	} );

	it( 'does nothing without a frame', () => {
		const wrapper = document.createElement( 'div' );
		expect( () => initComparison( wrapper )() ).not.toThrow();
	} );
} );

describe( 'with a mouse', () => {
	it( 'drags the handle at once, also outside the picture', () => {
		const { wrapper, frame, handle, moved, says } = add();
		send( handle, 'down', 210, 150 );
		expect( wrapper.classList ).toContain( 'is-dragging' );
		expect( frame.setPointerCapture ).toHaveBeenCalledWith( 1 );
		// Pressed 10px beside its center: the press itself moves nothing.
		expect( moved() ).toBe( '' );
		send( frame, 'move', 211, 150 );
		expect( moved() ).toBe( '50.25%' );
		send( frame, 'move', 110, 150 );
		expect( moved() ).toBe( '25%' );
		expect( says() ).toEqual( [ '25', '25% before' ] );
		send( frame, 'move', -500, 900 );
		expect( moved() ).toBe( '0%' );
		send( frame, 'move', 900, 150 );
		expect( says() ).toEqual( [ '100', '100% before' ] );
		send( frame, 'up', 900, 150 );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( frame, 'move', 40, 150, { buttons: 0 } );
		expect( moved() ).toBe( '100%' );
	} );

	it( 'jumps to a click on release, however long it took', () => {
		const { wrapper, picture, moved, says } = add();
		send( picture, 'down', 100, 40 );
		expect( moved() ).toBe( '' );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		time += 2000;
		send( picture, 'up', 100, 40 );
		expect( moved() ).toBe( '25%' );
		expect( says() ).toEqual( [ '25', '25% before' ] );
	} );

	it( 'follows a press on the picture that moves', () => {
		const { wrapper, picture, moved } = add();
		send( picture, 'down', 100, 40 );
		send( picture, 'move', 102, 40 );
		expect( moved() ).toBe( '25.5%' );
		expect( wrapper.classList ).toContain( 'is-dragging' );
		send( picture, 'move', 300, 200 );
		send( picture, 'up', 300, 200 );
		expect( moved() ).toBe( '75%' );
	} );

	it( 'leaves the other buttons alone', () => {
		const { wrapper, picture, handle, moved } = add();
		[ 1, 2 ].forEach( ( button ) => {
			send( picture, 'down', 100, 40, { button } );
			send( picture, 'up', 100, 40, { button } );
			send( handle, 'down', 200, 150, { button } );
			expect( wrapper.classList ).not.toContain( 'is-dragging' );
			send( handle, 'move', 100, 150 );
		} );
		expect( moved() ).toBe( '' );
	} );

	it( 'lets go when the release was never told, as after a context menu', () => {
		const { wrapper, frame, handle, moved } = add();
		send( handle, 'down', 200, 150 );
		send( frame, 'move', 100, 150, { buttons: 0 } );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( frame, 'move', 60, 150 );
		expect( moved() ).toBe( '' );
	} );

	it( 'ends a drag when the pointer is taken away, and keeps its place', () => {
		const { wrapper, frame, handle, moved } = add();
		send( handle, 'down', 200, 150 );
		send( frame, 'move', 100, 150 );
		send( frame, 'lost' );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( frame, 'move', 300, 150 );
		expect( moved() ).toBe( '25%' );
	} );
} );

describe.each( [
	[ 'a finger', FINGER ],
	[ 'a pen', PEN ],
] )( 'with %s', ( _, pointer ) => {
	/**
	 * Presses, moves in small steps and stops there.
	 *
	 * @param {Element}  target Where the press starts.
	 * @param {number[]} from   Start.
	 * @param {number[]} to     End.
	 */
	const swipe = ( target, from, to ) => {
		send( target, 'down', ...from, pointer );
		for ( let step = 1; step <= 20; step++ ) {
			time += 16;
			send(
				target,
				'move',
				...from.map(
					( start, axis ) =>
						start + ( ( to[ axis ] - start ) * step ) / 20
				),
				pointer
			);
		}
	};

	it( 'moves nothing on a page scroll that starts on the picture', () => {
		const { wrapper, picture, moved, says } = add();
		const writes = new window.MutationObserver( () => {} );
		writes.observe( wrapper, { attributes: true, subtree: true } );
		swipe( picture, [ 320, 260 ], [ 320, 40 ] );
		send( picture, 'cancel', 0, 0, pointer );
		// Also not the class of a drag that never was.
		expect( writes.takeRecords() ).toEqual( [] );
		expect( moved() ).toBe( '' );
		expect( says() ).toEqual( [ '50', '50% before' ] );
	} );

	it( 'moves nothing on a swipe up where the page cannot scroll', () => {
		const { picture, moved } = add();
		// No cancel: the browser had nothing to scroll. Then it turns sideways.
		swipe( picture, [ 320, 260 ], [ 320, 40 ] );
		send( picture, 'move', 40, 40, pointer );
		send( picture, 'up', 40, 40, pointer );
		expect( moved() ).toBe( '' );
	} );

	it( 'puts everything back when the browser scrolls after a drag began', () => {
		const { wrapper, picture, moved, says } = add( { start: '30%' } );
		swipe( picture, [ 320, 260 ], [ 332, 255 ] );
		expect( moved() ).toBe( '83%' );
		send( picture, 'cancel', 0, 0, pointer );
		// Not 30%: nothing is written, so the start values are in charge again.
		expect( moved() ).toBe( '' );
		expect( says() ).toEqual( [ '30', '30% before' ] );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
	} );

	it( 'puts an earlier position back after a cancelled drag of the handle', () => {
		const { picture, handle, moved, says } = add();
		send( picture, 'down', 100, 40, pointer );
		send( picture, 'up', 100, 40, pointer );
		expect( moved() ).toBe( '25%' );
		send( handle, 'down', 100, 150, pointer );
		send( handle, 'move', 108, 140, pointer );
		expect( moved() ).toBe( '27%' );
		send( handle, 'cancel', 0, 0, pointer );
		expect( moved() ).toBe( '25%' );
		expect( says() ).toEqual( [ '25', '25% before' ] );
	} );

	it( 'starts a drag after 8px sideways', () => {
		const { wrapper, picture, moved } = add();
		send( picture, 'down', 300, 40, pointer );
		send( picture, 'move', 293, 40, pointer );
		expect( moved() ).toBe( '' );
		send( picture, 'move', 292, 41, pointer );
		expect( moved() ).toBe( '73%' );
		expect( wrapper.classList ).toContain( 'is-dragging' );
		// Once it is a drag, it may go anywhere.
		send( picture, 'move', 100, 280, pointer );
		time += 5000;
		send( picture, 'up', 100, 280, pointer );
		expect( moved() ).toBe( '25%' );
	} );

	it( 'drags the handle at once', () => {
		const { wrapper, handle, moved } = add();
		send( handle, 'down', 200, 150, pointer );
		expect( wrapper.classList ).toContain( 'is-dragging' );
		send( handle, 'move', 204, 150, pointer );
		expect( moved() ).toBe( '51%' );
	} );

	it.each( [
		[ 'under 8px and 300ms', 7, 299, '25%' ],
		[ '300ms', 0, 300, '' ],
	] )( 'decides on a tap on release: %s', ( name, travel, wait, result ) => {
		const { picture, moved } = add();
		send( picture, 'down', 100, 40 + travel, pointer );
		expect( moved() ).toBe( '' );
		time += wait;
		send( picture, 'move', 100, 40, pointer );
		expect( moved() ).toBe( '' );
		send( picture, 'up', 100, 40, pointer );
		expect( moved() ).toBe( result );
	} );

	it( 'takes no tap whose release is 8px away', () => {
		const { picture, moved } = add();
		send( picture, 'down', 100, 40, pointer );
		send( picture, 'up', 108, 40, pointer );
		expect( moved() ).toBe( '' );
	} );
} );

it( 'ignores a second finger', () => {
	const { frame, picture, handle, moved } = add();
	const second = { pointerType: 'touch', pointerId: 9, isPrimary: false };
	// The first one is somewhere else on the page.
	send( picture, 'down', 40, 40, second );
	send( picture, 'up', 40, 40, second );
	expect( moved() ).toBe( '' );

	send( handle, 'down', 200, 150, FINGER );
	send( picture, 'down', 40, 40, second );
	send( picture, 'move', 300, 40, second );
	send( picture, 'up', 300, 40, second );
	send( picture, 'cancel', 300, 40, second );
	expect( moved() ).toBe( '' );
	send( frame, 'move', 100, 150, FINGER );
	expect( moved() ).toBe( '25%' );
} );

it( 'leaves the picture to a second finger, which zooms the page', () => {
	const { picture, moved } = add();
	const second = { pointerType: 'touch', pointerId: 9, isPrimary: false };
	send( picture, 'down', 200, 100, FINGER );
	time += 100;
	send( picture, 'down', 240, 100, second );
	// Both go sideways, before the browser takes them.
	send( picture, 'move', 150, 100, FINGER );
	send( picture, 'move', 290, 100, second );
	expect( moved() ).toBe( '' );
	send( picture, 'up', 150, 100, FINGER );
	send( picture, 'up', 290, 100, second );
	expect( moved() ).toBe( '' );
} );

it( 'works again after it was taken out of the page during a drag', () => {
	const { wrapper, picture, handle, moved, takeOut } = add();
	send( handle, 'down', 200, 150, FINGER );
	send( handle, 'move', 160, 150, FINGER );
	takeOut();
	// The finger is lifted somewhere else, and the comparison comes back.
	document.body.append( wrapper );
	send( picture, 'down', 100, 40, { ...FINGER, pointerId: 11 } );
	expect( wrapper.classList ).not.toContain( 'is-dragging' );
	send( picture, 'up', 100, 40, { ...FINGER, pointerId: 11 } );
	expect( moved() ).toBe( '25%' );
} );

it( 'stays with the finger that holds the handle when a mouse is pressed', () => {
	const { frame, picture, handle, moved } = add();
	send( handle, 'down', 200, 150, FINGER );
	send( picture, 'down', 300, 40 );
	send( picture, 'move', 320, 40 );
	send( picture, 'up', 320, 40 );
	expect( moved() ).toBe( '' );
	send( frame, 'move', 160, 150, FINGER );
	expect( moved() ).toBe( '40%' );
} );

it( 'takes a press on the frame itself, where no image is under it', () => {
	const { frame, moved } = add();
	send( frame, 'down', 100, 40 );
	send( frame, 'up', 100, 40 );
	expect( moved() ).toBe( '25%' );
} );

it( 'jumps exactly to a tap near an edge', () => {
	const { picture, moved } = add();
	send( picture, 'down', 20, 40, FINGER );
	send( picture, 'up', 20, 40, FINGER );
	expect( moved() ).toBe( '5%' );
} );

it( 'reaches both ends in one drag of the handle', () => {
	const { frame, handle, moved } = add( { start: '0%' } );
	send( handle, 'down', 40, 150, FINGER );
	send( frame, 'move', 393, 150, FINGER );
	expect( moved() ).toBe( '100%' );
	send( frame, 'move', 7, 150, FINGER );
	expect( moved() ).toBe( '0%' );
} );

it( 'keeps a drag when the browser moves the finger from the image to the frame', () => {
	const { picture, handle, frame, moved } = add();
	send( handle, 'down', 200, 150, FINGER );
	// Taking the pointer for the frame takes it from the element under the finger.
	send( picture, 'lost', 0, 0, FINGER );
	send( frame, 'move', 100, 150, FINGER );
	expect( moved() ).toBe( '25%' );
} );

it.each( [
	[ 'a link', '<a href="#a"><b class="press">Read</b></a>' ],
	[ 'a button', '<button class="press">Buy</button>' ],
	[ 'a text', '<p class="press">One street</p>' ],
] )( 'leaves a press on %s in the frame alone', ( _, inside ) => {
	const { frame, wrapper, moved } = add( { inside } );
	const target = wrapper.querySelector( '.press' );
	[ {}, FINGER ].forEach( ( pointer ) => {
		send( target, 'down', 100, 40, pointer );
		send( target, 'move', 40, 40, pointer );
		send( target, 'up', 40, 40, pointer );
	} );
	expect( moved() ).toBe( '' );
	expect( frame.setPointerCapture ).not.toHaveBeenCalled();
} );

it( 'measures the frame and its direction at each press', () => {
	const { frame, picture, moved } = add();
	expect( frame.getBoundingClientRect ).not.toHaveBeenCalled();
	frame.getBoundingClientRect = () => ( { left: 100, right: 300 } );
	send( picture, 'down', 150, 40 );
	send( picture, 'up', 150, 40 );
	expect( moved() ).toBe( '25%' );
	frame.style.direction = 'rtl';
	send( picture, 'down', 150, 40 );
	send( picture, 'up', 150, 40 );
	expect( moved() ).toBe( '75%' );
} );

it( 'follows the pointer in a right-to-left frame', () => {
	const { frame, handle, moved, says } = add( {
		direction: 'rtl',
		start: '30%',
	} );
	// 30% of the before image, counted from the right edge.
	send( handle, 'down', 280, 150 );
	send( frame, 'move', 200, 150 );
	expect( moved() ).toBe( '50%' );
	send( frame, 'move', 100, 150 );
	expect( says() ).toEqual( [ '75', '75% before' ] );
} );

it( 'drags from the start position the screen has now', () => {
	const { frame, handle, moved, startsAt } = add( { start: '50%' } );
	// The window got narrow, and this device starts elsewhere.
	startsAt( '20%' );
	send( handle, 'down', 80, 150 );
	send( frame, 'move', 120, 150 );
	expect( moved() ).toBe( '30%' );
} );

it( 'moves two comparisons independently', () => {
	const one = add();
	const two = add( { start: '40%' } );
	send( one.handle, 'down', 200, 150, FINGER );
	send( two.picture, 'down', 300, 40 );
	send( two.picture, 'up', 300, 40 );
	send( one.frame, 'move', 100, 150, FINGER );
	expect( [ one.moved(), two.moved() ] ).toEqual( [ '25%', '75%' ] );
	expect( [ one.says()[ 0 ], two.says()[ 0 ] ] ).toEqual( [ '25', '75' ] );
} );

it( 'never stops what the browser does with a touch', () => {
	const { picture, handle } = add();
	[ picture, handle ].forEach( ( target ) =>
		[ 'down', 'move', 'up' ].forEach( ( type ) =>
			expect(
				send( target, type, 100, 40, FINGER ).defaultPrevented
			).toBe( false )
		)
	);
} );

it( 'lets no text be marked while a mouse drags, and only then', () => {
	const { handle, frame, stop } = add();
	const isRefused = () =>
		! handle.dispatchEvent(
			new window.Event( 'selectstart', {
				bubbles: true,
				cancelable: true,
			} )
		);
	expect( isRefused() ).toBe( false );
	send( handle, 'down', 200, 150 );
	expect( isRefused() ).toBe( true );
	send( frame, 'up', 200, 150 );
	expect( isRefused() ).toBe( false );
	send( handle, 'down', 200, 150, FINGER );
	expect( isRefused() ).toBe( false );
	send( frame, 'up', 200, 150, FINGER );
	send( handle, 'down', 200, 150 );
	stop();
	expect( isRefused() ).toBe( false );
} );

it( 'only adds passive pointer listeners, and takes them all away', () => {
	const added = jest.spyOn(
		window.EventTarget.prototype,
		'addEventListener'
	);
	const removed = jest.spyOn(
		window.EventTarget.prototype,
		'removeEventListener'
	);
	const { wrapper, frame, picture, handle, moved, stop } = add();
	const isOwn = ( [ type ] ) => /pointer|selectstart/.test( type );
	const all = added.mock.calls.filter( isOwn );
	const own = all.filter( ( [ type ] ) => type !== 'selectstart' );
	expect( all ).toHaveLength( own.length + 1 );
	expect( own.map( ( [ type ] ) => type ).sort() ).toEqual( [
		'lostpointercapture',
		'pointercancel',
		'pointerdown',
		'pointermove',
		'pointerup',
	] );
	own.forEach( ( [ , , options ] ) =>
		expect( options ).toMatchObject( { passive: true } )
	);

	// Stopped in the middle of a drag, as when the block is deselected.
	send( handle, 'down', 200, 150 );
	stop();
	const pairs = ( { mock } ) =>
		mock.calls
			.filter( isOwn )
			.map( ( [ type, listener ] ) => [ type, listener ] );
	expect( pairs( removed ) ).toEqual( pairs( added ) );
	expect( wrapper.classList ).not.toContain( 'is-dragging' );
	send( frame, 'move', 100, 150 );
	send( picture, 'down', 100, 40 );
	send( picture, 'up', 100, 40 );
	expect( moved() ).toBe( '' );
} );

it( 'writes a pattern with markup in it as text', () => {
	const { input, picture } = add();
	input.setAttribute( 'data-value-text', '<b>{value}</b> $& "vorher"' );
	send( picture, 'down', 100, 40 );
	send( picture, 'up', 100, 40 );
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe(
		'<b>25</b> $& "vorher"'
	);
	expect( input.children ).toHaveLength( 0 );
} );
