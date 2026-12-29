/**
 * A visitor moves the divider with a mouse, a finger or a pen.
 */
import { comparisonsOf } from '../cases';
import { initComparison } from '../comparison';

/** The frame is 400px wide and starts at the left edge: 4px are 1%. */
const WIDTH = 400;
const HEIGHT = 300;

const markup = ( inside = '' ) => `
	<div class="gslider-before-after-wrapper"><figure class="gslider-before-after">
		<div class="gslider-before-after-frame swiper-no-swiping" style="direction: ltr">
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
	started.set( wrapper, { start } );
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
		startsAt: ( value ) => started.set( wrapper, { start: value } ),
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
						  started.get(
								element.closest(
									'.gslider-before-after-wrapper'
								)
						  ).start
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

	it( 'tells the start, not a place on the way to it', () => {
		const { wrapper, frame, input, stop, startsAt } = add();
		stop();
		startsAt( '30%' );
		// The frame still glides there.
		const { getComputedStyle } = window;
		window.getComputedStyle = ( element ) =>
			element === frame
				? { direction: 'ltr', getPropertyValue: () => '44%' }
				: getComputedStyle( element );
		stops.push( initComparison( wrapper ) );
		window.getComputedStyle = getComputedStyle;
		expect( input.value ).toBe( '30' );
	} );

	it( 'takes the start of another screen until the visitor moved the divider', () => {
		const { picture, frame, startsAt, says, moved, stop } = add( {
			start: '30%',
		} );
		const resize = () =>
			window.dispatchEvent( new window.Event( 'resize' ) );
		startsAt( '70%' );
		resize();
		expect( says() ).toEqual( [ '70', '70% before' ] );
		expect( moved() ).toBe( '' );

		send( picture, 'down', 100, 40 );
		send( frame, 'up', 100, 40 );
		startsAt( '30%' );
		resize();
		expect( says() ).toEqual( [ '25', '25% before' ] );
		expect( moved() ).toBe( '25%' );

		frame.style.removeProperty( '--gslider-ba-position' );
		stop();
		resize();
		expect( says() ).toEqual( [ '25', '25% before' ] );
	} );

	it( 'ends a press that counted along the other direction', () => {
		const { picture, frame, wrapper, moved } = add();
		const resize = () =>
			window.dispatchEvent( new window.Event( 'resize' ) );
		send( picture, 'down', 200, 40 );
		send( frame, 'move', 100, 40 );
		resize();
		send( frame, 'move', 120, 40 );
		expect( moved() ).toBe( '30%' );

		frame.style.setProperty( '--gslider-ba-axis', 'y' );
		resize();
		expect( wrapper.classList.contains( 'is-dragging' ) ).toBe( false );
		send( frame, 'move', 300, 40 );
		send( frame, 'up', 300, 40 );
		expect( moved() ).toBe( '30%' );
	} );

	it( 'does nothing without a frame', () => {
		const wrapper = document.createElement( 'div' );
		expect( () => initComparison( wrapper )() ).not.toThrow();
	} );
} );

describe( 'in a row that scrolls sideways', () => {
	const addInRow = () => {
		const parts = add();
		parts.frame.style.setProperty( '--gslider-ba-drag', 'handle' );
		return parts;
	};

	it.each( [
		[ 'a finger', FINGER ],
		[ 'a pen', PEN ],
	] )( 'leaves the picture to the row: %s', ( _, pointer ) => {
		const { wrapper, picture, frame, handle, moved } = addInRow();
		send( picture, 'down', 300, 40, pointer );
		send( frame, 'move', 200, 42, pointer );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( frame, 'move', 100, 42, pointer );
		send( frame, 'up', 100, 42, pointer );
		expect( moved() ).toBe( '' );

		// A tap and the handle still move the divider.
		send( picture, 'down', 300, 40, pointer );
		send( frame, 'up', 300, 40, pointer );
		expect( moved() ).toBe( '75%' );
		send( handle, 'down', 300, 150, pointer );
		send( frame, 'move', 100, 150, pointer );
		send( frame, 'up', 100, 150, pointer );
		expect( moved() ).not.toBe( '75%' );
	} );

	it( 'lets a mouse drag from the picture', () => {
		const { picture, frame, moved } = addInRow();
		send( picture, 'down', 300, 40 );
		send( frame, 'move', 100, 40 );
		send( frame, 'up', 100, 40 );
		expect( moved() ).toBe( '25%' );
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
	const isOwn = ( [ type ] ) =>
		/pointer|selectstart|^click$|^input$|^key|^blur$/.test( type );
	const all = added.mock.calls.filter( isOwn );
	const own = all.filter( ( [ type ] ) => /pointer/.test( type ) );
	expect( all ).toHaveLength( own.length + 6 );
	expect( own.map( ( [ type ] ) => type ).sort() ).toEqual( [
		'lostpointercapture',
		'pointercancel',
		'pointerdown',
		'pointerleave',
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

describe( 'with the range input', () => {
	/**
	 * Does what a key or the gesture of a screen reader does to the input.
	 *
	 * @param {HTMLInputElement} input The input.
	 * @param {number}           value Its new value.
	 */
	const change = ( input, value ) => {
		input.value = String( value );
		input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	};

	/**
	 * Sends a key.
	 *
	 * @param {HTMLInputElement} input   The input.
	 * @param {string}           type    Type of the event.
	 * @param {boolean}          repeat  Whether the key is held down.
	 * @param {Object}           details The key, when it is not Page Up.
	 * @return {boolean} Whether the browser goes on with the key.
	 */
	const key = ( input, type, repeat = false, details = {} ) =>
		input.dispatchEvent(
			new window.KeyboardEvent( type, {
				key: 'PageUp',
				repeat,
				bubbles: true,
				cancelable: true,
				...details,
			} )
		);

	const arrow = ( input, name, details ) =>
		key( input, 'keydown', false, { key: `Arrow${ name }`, ...details } );

	it.each( [ 'ltr', 'rtl' ] )(
		'moves the divider in a frame that is %s',
		( direction ) => {
			const { input, moved, says } = add( { direction } );
			change( input, 62 );
			// The share of the before image, whatever side it is on.
			expect( moved() ).toBe( '62%' );
			expect( says() ).toEqual( [ '62', '62% before' ] );
			change( input, 0 );
			expect( moved() ).toBe( '0%' );
			change( input, 100 );
			expect( says() ).toEqual( [ '100', '100% before' ] );
		}
	);

	it( 'goes on from where a drag ended', () => {
		const { input, frame, handle, says, moved } = add();
		send( handle, 'down', 200, 150 );
		send( frame, 'move', 121, 150 );
		send( frame, 'up', 121, 150 );
		expect( moved() ).toBe( '30.25%' );
		expect( says() ).toEqual( [ '30', '30% before' ] );
		change( input, Number( input.value ) + 1 );
		expect( moved() ).toBe( '31%' );
	} );

	it( 'marks a key that is held down, until it is let go', () => {
		const { wrapper, input } = add();
		const isHeld = () => wrapper.classList.contains( 'is-key-held' );
		key( input, 'keydown' );
		expect( isHeld() ).toBe( false );
		key( input, 'keydown', true );
		expect( isHeld() ).toBe( true );
		key( input, 'keyup' );
		expect( isHeld() ).toBe( false );

		// The window can take the focus away before the key is let go.
		key( input, 'keydown', true );
		input.dispatchEvent( new window.Event( 'blur' ) );
		expect( isHeld() ).toBe( false );
	} );

	it.each( [
		[ 'ltr', 'Right', '51%' ],
		[ 'ltr', 'Left', '49%' ],
		[ 'rtl', 'Right', '49%' ],
		[ 'rtl', 'Left', '51%' ],
	] )(
		'goes to the side of the key, %s and %s: %s',
		( direction, name, result ) => {
			const { input, moved, says } = add( { direction } );
			const inputs = jest.fn();
			document.body.addEventListener( 'input', inputs, { once: true } );
			expect( arrow( input, name ) ).toBe( false );
			expect( moved() ).toBe( result );
			expect( says()[ 1 ] ).toBe( `${ result } before` );
			// The event of the browser, for a script that listens to it.
			expect( inputs ).toHaveBeenCalledTimes( 1 );
		}
	);

	it( 'reads the direction at each key', () => {
		const { frame, input, moved } = add();
		arrow( input, 'Right' );
		frame.style.direction = 'rtl';
		arrow( input, 'Right' );
		arrow( input, 'Right' );
		expect( moved() ).toBe( '49%' );
	} );

	it( 'stops at the end without a word, and the page does not scroll', () => {
		const { input, moved } = add( { start: '100%' } );
		const inputs = jest.fn();
		input.addEventListener( 'input', inputs );
		expect( arrow( input, 'Right' ) ).toBe( false );
		expect( inputs ).not.toHaveBeenCalled();
		expect( moved() ).toBe( '' );
	} );

	it( 'goes on while the key is held down', () => {
		const { wrapper, input, moved } = add();
		arrow( input, 'Right' );
		arrow( input, 'Right', { repeat: true } );
		arrow( input, 'Right', { repeat: true } );
		expect( moved() ).toBe( '53%' );
		expect( wrapper.classList ).toContain( 'is-key-held' );
	} );

	it.each( [ 'ctrlKey', 'altKey', 'metaKey' ] )(
		'leaves a shortcut with %s to the browser',
		( modifier ) => {
			const { input, moved } = add();
			expect( arrow( input, 'Left', { [ modifier ]: true } ) ).toBe(
				true
			);
			expect( moved() ).toBe( '' );
		}
	);

	it.each( [
		'ArrowUp',
		'ArrowDown',
		'PageUp',
		'PageDown',
		'Home',
		'End',
		'Tab',
	] )( 'leaves %s to the browser', ( name ) => {
		const { input, moved } = add();
		expect( key( input, 'keydown', false, { key: name } ) ).toBe( true );
		expect( key( input, 'keydown', true, { key: name } ) ).toBe( true );
		expect( moved() ).toBe( '' );
	} );

	it( 'does nothing any more once it is stopped', () => {
		const { wrapper, input, moved, stop } = add();
		key( input, 'keydown', true );
		stop();
		expect( wrapper.classList ).not.toContain( 'is-key-held' );
		change( input, 62 );
		arrow( input, 'Right', { repeat: true } );
		expect( moved() ).toBe( '' );
		expect( wrapper.classList ).not.toContain( 'is-key-held' );
	} );
} );

describe( 'the keyboard focus', () => {
	const hasFocus = ( { input } ) => document.activeElement === input;
	const click = ( target ) =>
		target.dispatchEvent(
			new window.MouseEvent( 'click', { bubbles: true } )
		);

	it.each( [
		[ 'a mouse', {} ],
		[ 'a finger', FINGER ],
	] )( 'goes to the input after a press with %s', ( _, pointer ) => {
		const comparison = add();
		const { picture, handle, frame, input } = comparison;
		const focus = jest.spyOn( input, 'focus' );
		// A tap.
		send( picture, 'down', 100, 40, pointer );
		expect( hasFocus( comparison ) ).toBe( false );
		send( picture, 'up', 100, 40, pointer );
		expect( hasFocus( comparison ) ).toBe( true );
		// The page does not jump.
		expect( focus ).toHaveBeenCalledWith( { preventScroll: true } );
		// What the browser sends after a tap takes it away in between.
		input.blur();
		click( frame );
		expect( hasFocus( comparison ) ).toBe( true );

		// A drag of the handle.
		input.blur();
		send( handle, 'down', 100, 150, pointer );
		send( frame, 'move', 140, 150, pointer );
		expect( hasFocus( comparison ) ).toBe( false );
		send( frame, 'up', 140, 150, pointer );
		expect( hasFocus( comparison ) ).toBe( true );
	} );

	it( 'shows no ring after a press, until a key is used', () => {
		const { wrapper, picture, input } = add();
		const isQuiet = () => wrapper.classList.contains( 'is-pointer-focus' );
		const pressPicture = () => {
			send( picture, 'down', 100, 40 );
			send( picture, 'up', 100, 40 );
		};
		pressPicture();
		expect( isQuiet() ).toBe( true );
		input.dispatchEvent(
			new window.KeyboardEvent( 'keydown', { key: 'ArrowRight' } )
		);
		expect( isQuiet() ).toBe( false );
		// The visitor switches to another window and comes back.
		pressPicture();
		input.dispatchEvent( new window.Event( 'blur' ) );
		expect( isQuiet() ).toBe( true );
		// Tab comes back to it later.
		input.blur();
		expect( isQuiet() ).toBe( false );
	} );

	it( 'stays where it is on a page scroll and after a long press', () => {
		const comparison = add();
		const { picture, frame } = comparison;
		send( picture, 'down', 100, 200, FINGER );
		send( picture, 'move', 100, 150, FINGER );
		send( picture, 'cancel', 0, 0, FINGER );
		click( frame );
		send( picture, 'down', 100, 40, FINGER );
		time += 500;
		send( picture, 'up', 100, 40, FINGER );
		click( frame );
		expect( hasFocus( comparison ) ).toBe( false );
	} );

	it( 'is not taken by the click of a press that moved nothing', () => {
		const comparison = add();
		const { picture, frame, input } = comparison;
		// A drag of a finger, which no click follows.
		send( picture, 'down', 100, 40, FINGER );
		send( picture, 'move', 140, 40, FINGER );
		send( picture, 'up', 140, 40, FINGER );
		expect( hasFocus( comparison ) ).toBe( true );
		input.blur();
		send( picture, 'down', 100, 40, FINGER );
		time += 500;
		send( picture, 'up', 100, 40, FINGER );
		click( frame );
		expect( hasFocus( comparison ) ).toBe( false );
	} );

	it( 'is left to a link and a button in the frame', () => {
		const comparison = add( {
			inside: '<a href="#a">Read</a><button>Buy</button>',
		} );
		const { wrapper, picture } = comparison;
		[ 'a', 'button' ].forEach( ( name ) => {
			const target = wrapper.querySelector( name );
			// A drag of a finger is not followed by a click.
			send( picture, 'down', 100, 40, FINGER );
			send( picture, 'up', 100, 40, FINGER );
			target.focus();
			send( target, 'down', 100, 40 );
			send( target, 'up', 100, 40 );
			click( target );
			expect( document.activeElement ).toBe( target );
			// Enter sends a click without a press.
			send( picture, 'down', 100, 40, FINGER );
			send( picture, 'up', 100, 40, FINGER );
			target.focus();
			click( target );
			expect( document.activeElement ).toBe( target );
		} );
	} );
} );

it( 'takes the handle where it is in the middle of a glide', () => {
	const { wrapper, frame, handle, moved, says } = add();
	frame.style.setProperty( '--gslider-ba-position', '80%' );
	// On its way from 50% to 80%. A drag has no glide: its class ends this one.
	window.getComputedStyle.mockImplementation( () => ( {
		direction: 'ltr',
		getPropertyValue: () =>
			wrapper.classList.contains( 'is-dragging' ) ? '80%' : '61.234%',
	} ) );
	send( handle, 'down', 245, 150 );
	expect( moved() ).toBe( '61.23%' );
	expect( says()[ 0 ] ).toBe( '61' );
	send( frame, 'move', 249, 150 );
	expect( moved() ).toBe( '62.23%' );
} );

it( 'takes a press around a small handle as one on the handle', () => {
	const { wrapper, frame, moved } = add();
	const area = wrapper.querySelector( '.gslider-before-after-divider' );
	send( area, 'down', 210, 150, FINGER );
	expect( wrapper.classList ).toContain( 'is-dragging' );
	send( frame, 'move', 214, 150, FINGER );
	expect( moved() ).toBe( '51%' );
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

it( 'keeps the share of the before image when the sides are swapped', () => {
	// The stylesheet turns the frame of a swapped comparison around.
	const { picture, input, moved, says, frame } = add( {
		direction: 'rtl',
		start: '30%',
	} );
	expect( says() ).toEqual( [ '30', '30% before' ] );
	send( picture, 'down', 100, 150 );
	send( frame, 'up', 100, 150 );
	expect( moved() ).toBe( '75%' );
	expect( input.value ).toBe( '75' );
} );

it( 'puts the divider under a pointer in a frame with a border', () => {
	const { picture, frame, moved } = add();
	// The picture is 300px wide and starts after 60px of border.
	Object.entries( {
		offsetWidth: WIDTH,
		clientLeft: 60,
		clientWidth: 300,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( frame, name, { value } )
	);
	send( picture, 'down', 135, 150 );
	send( frame, 'up', 135, 150 );
	expect( moved() ).toBe( '25%' );
} );

describe( 'in a slide', () => {
	/**
	 * Makes an element a slider. Its autoplay pauses and goes on as in Swiper
	 * 14.5.0: a pause waits for the end of a transition, or is over at once.
	 *
	 * @param {HTMLElement} element    The element.
	 * @param {Object}      [autoplay] State of the autoplay.
	 * @param {Object}      [options]  Options of the autoplay.
	 * @return {Object} The slider, and who listens to it.
	 */
	const makeSlider = ( element, autoplay, options ) => {
		const heard = new Set();
		const tell = () => [ ...heard ].forEach( ( listener ) => listener() );
		const swiper = {
			destroyed: false,
			params: { autoplay: { waitForTransition: true, ...options } },
			on: jest.fn( ( _, listener ) => heard.add( listener ) ),
			off: jest.fn( ( _, listener ) => heard.delete( listener ) ),
			autoplay: {
				running: true,
				paused: false,
				pause: jest.fn( () => {
					if ( swiper.destroyed || ! swiper.autoplay.running ) {
						return;
					}
					swiper.autoplay.paused = true;
					if ( ! swiper.params.autoplay.waitForTransition ) {
						swiper.autoplay.resume();
					}
				} ),
				resume: jest.fn( () => {
					if ( swiper.destroyed || ! swiper.autoplay.running ) {
						return;
					}
					swiper.autoplay.paused = false;
					tell();
				} ),
				...autoplay,
			},
		};
		element.classList.add( 'swiper' );
		element.swiper = swiper;
		return { swiper, heard, autoplay: swiper.autoplay };
	};

	/**
	 * Puts a comparison in a slider.
	 *
	 * @param {Object} [settings]
	 * @param {string} [settings.classes]  Classes of the slider.
	 * @param {Object} [settings.autoplay] State of the autoplay.
	 * @param {Object} [settings.options]  Options of the autoplay.
	 * @return {Object} The comparison and the slider.
	 */
	const addToSlider = ( { classes = '', autoplay, options } = {} ) => {
		const comparison = add();
		const element = comparison.wrapper.parentElement;
		element.className = classes;
		return { ...comparison, ...makeSlider( element, autoplay, options ) };
	};

	/**
	 * Puts a slider around another one.
	 *
	 * @param {Object} inner      What `addToSlider()` returned.
	 * @param {Object} [autoplay] State of its autoplay.
	 * @return {Object} The slider around it.
	 */
	const addAround = ( inner, autoplay ) => {
		const outer = document.body.appendChild(
			document.createElement( 'div' )
		);
		outer.append( inner.wrapper.parentElement );
		return makeSlider( outer, autoplay );
	};

	it.each( [
		[ 'up', ( { frame } ) => send( frame, 'up', 100, 20 ) ],
		[ 'cancel', ( { frame } ) => send( frame, 'cancel', 100, 20 ) ],
		[ 'lost', ( { frame } ) => send( frame, 'lost', 100, 20 ) ],
		[ 'stop', ( { stop } ) => stop() ],
	] )( 'holds the autoplay until the press ends with %s', ( _, end ) => {
		const slide = addToSlider();
		send( slide.handle, 'down', 200, 20 );
		send( slide.frame, 'move', 100, 20 );
		expect( slide.autoplay.paused ).toBe( true );
		expect( slide.autoplay.resume ).not.toHaveBeenCalled();
		end( slide );
		expect( slide.autoplay.paused ).toBe( false );
		expect( slide.autoplay.resume ).toHaveBeenCalledTimes( 1 );
		expect( slide.heard.size ).toBe( 0 );
	} );

	it( 'lets a slider wait that waited before the press', () => {
		const { picture, frame, autoplay } = addToSlider( {
			autoplay: { paused: true },
		} );
		send( picture, 'down', 200, 20 );
		send( frame, 'up', 200, 20 );
		expect( autoplay.resume ).not.toHaveBeenCalled();
		expect( autoplay.paused ).toBe( true );
	} );

	it( 'does not touch an autoplay that was stopped', () => {
		const { picture, frame, autoplay, swiper } = addToSlider( {
			autoplay: { running: false },
		} );
		send( picture, 'down', 200, 20 );
		send( frame, 'up', 200, 20 );
		expect( autoplay.pause ).not.toHaveBeenCalled();
		expect( autoplay.resume ).not.toHaveBeenCalled();
		expect( swiper.on ).not.toHaveBeenCalled();
	} );

	it( 'holds an autoplay that goes on by itself during the press', () => {
		// The slide was still moving in at the press.
		const { picture, frame, autoplay } = addToSlider( {
			autoplay: { paused: true },
		} );
		send( picture, 'down', 200, 20 );
		autoplay.resume();
		expect( autoplay.paused ).toBe( true );
		send( frame, 'up', 200, 20 );
		expect( autoplay.paused ).toBe( false );
	} );

	it( 'holds an autoplay that does not wait for a transition', () => {
		const { picture, frame, autoplay, swiper, heard } = addToSlider( {
			options: { waitForTransition: false, delay: 2000 },
		} );
		const { autoplay: options } = swiper.params;
		send( picture, 'down', 200, 20 );
		expect( autoplay.paused ).toBe( true );
		// As when a slide moves.
		autoplay.resume();
		expect( autoplay.paused ).toBe( true );
		expect( swiper.params.autoplay ).toBe( options );
		send( frame, 'up', 200, 20 );
		expect( autoplay.paused ).toBe( false );
		expect( heard.size ).toBe( 0 );
		expect( options ).toEqual( { waitForTransition: false, delay: 2000 } );
	} );

	it( 'holds each slider around it, also when the nearest one stands', () => {
		const slide = addToSlider( { autoplay: { running: false } } );
		const middle = addAround( slide );
		const outer = document.body.appendChild(
			document.createElement( 'div' )
		);
		outer.append( slide.wrapper.parentElement.parentElement );
		const { autoplay } = makeSlider( outer );

		send( slide.picture, 'down', 200, 20 );
		expect( slide.autoplay.pause ).not.toHaveBeenCalled();
		expect( middle.autoplay.paused ).toBe( true );
		expect( autoplay.paused ).toBe( true );
		send( slide.frame, 'up', 200, 20 );
		expect( slide.autoplay.resume ).not.toHaveBeenCalled();
		expect( middle.autoplay.paused ).toBe( false );
		expect( autoplay.paused ).toBe( false );
		expect( middle.heard.size ).toBe( 0 );
	} );

	it.each( [
		[ 'waited before', { paused: true }, () => {} ],
		[ 'was stopped before', { running: false }, () => {} ],
		[
			'is stopped during the press',
			{},
			( { autoplay } ) => ( autoplay.running = false ),
		],
		[
			'is destroyed during the press',
			{},
			( { swiper } ) => ( swiper.destroyed = true ),
		],
	] )(
		'lets the inner slider go on when the outer one %s',
		( _, state, act ) => {
			const slide = addToSlider();
			const outer = addAround( slide, state );
			send( slide.picture, 'down', 200, 20 );
			act( outer );
			const { running, paused } = outer.autoplay;
			send( slide.frame, 'up', 200, 20 );
			expect( slide.autoplay.paused ).toBe( false );
			expect( outer.autoplay ).toMatchObject( { running, paused } );
		}
	);

	it( 'leaves a slider alone that was destroyed during the press', () => {
		const { picture, frame, autoplay, swiper } = addToSlider();
		send( picture, 'down', 200, 20 );
		swiper.destroyed = true;
		send( frame, 'up', 200, 20 );
		expect( swiper.off ).not.toHaveBeenCalled();
		expect( autoplay.resume ).not.toHaveBeenCalled();
	} );

	it( 'does not hold the autoplay for a press that is none for the divider', () => {
		const { frame, picture, autoplay } = addToSlider();
		send( picture, 'down', 200, 20, { button: 2 } );
		send(
			frame.querySelector( '.is-before.gslider-before-after-label' ),
			'down'
		);
		expect( autoplay.pause ).not.toHaveBeenCalled();
	} );

	it.each( [
		[
			'a finger on the picture',
			'swiper-vertical',
			'picture',
			FINGER,
			false,
		],
		[ 'a pen on the picture', 'swiper-vertical', 'picture', PEN, false ],
		[ 'a finger on the handle', 'swiper-vertical', 'handle', FINGER, true ],
		[ 'a mouse on the picture', 'swiper-vertical', 'picture', {}, true ],
		[
			'a finger, sideways slider',
			'swiper-horizontal',
			'picture',
			FINGER,
			true,
		],
	] )(
		'keeps the press from the slider or shares it: %s',
		( _, classes, part, pointer, isKept ) => {
			const slide = addToSlider( { classes } );
			// As the press before left it.
			slide.frame.classList.toggle( 'swiper-no-swiping', ! isKept );
			send( slide[ part ], 'down', 200, 20, pointer );
			expect(
				slide.frame.classList.contains( 'swiper-no-swiping' )
			).toBe( isKept );
		}
	);

	it.each( [
		[ 'sideways slider', 'swiper-horizontal' ],
		[ 'up/down slider', 'swiper-vertical' ],
	] )( 'gives a %s each swipe that moves no divider', ( _, classes ) => {
		const { wrapper, frame, picture, handle } = addToSlider( { classes } );
		const isKept = ( target, pointer ) => {
			send( target, 'down', 200, 20, pointer );
			send( frame, 'up', 200, 20, pointer );
			return frame.classList.contains( 'swiper-no-swiping' );
		};
		// Up and down is the way of the page too: a finger drags the handle only.
		frame.style.setProperty( '--gslider-ba-axis', 'y' );
		expect( isKept( picture, FINGER ) ).toBe( false );
		expect( isKept( handle, FINGER ) ).toBe( true );
		expect( isKept( picture, {} ) ).toBe( true );

		// One that jumps to a click is never dragged, also not by its handle.
		frame.style.removeProperty( '--gslider-ba-axis' );
		wrapper.classList.add( 'is-move-click' );
		expect( isKept( picture, FINGER ) ).toBe( false );
		expect( isKept( handle, FINGER ) ).toBe( false );
		expect( isKept( handle, {} ) ).toBe( true );
	} );

	it( 'keeps the press when a sideways slider is around the other one', () => {
		const { frame, picture, wrapper } = addToSlider( {
			classes: 'swiper-vertical',
		} );
		addAround( { wrapper } );
		wrapper.parentElement.parentElement.classList.add(
			'swiper-horizontal'
		);
		send( picture, 'down', 200, 20, FINGER );
		expect( frame.classList.contains( 'swiper-no-swiping' ) ).toBe( true );
	} );
} );

describe( 'Two cases in one block', () => {
	const addTwo = ( classes = '' ) => {
		const place = document.body.appendChild(
			document.createElement( 'div' )
		);
		const figure = markup().match( /<figure.*<\/figure>/s )[ 0 ];
		place.innerHTML = `<div class="gslider-before-after-wrapper ${ classes }"><div class="gslider-before-after-cases">${ `<div class="gslider-before-after-case">${ figure }</div>`.repeat(
			2
		) }</div></div>`;
		const wrapper = place.firstElementChild;
		started.set( wrapper, { start: '50%' } );
		const cases = comparisonsOf( wrapper ).map( ( element ) => {
			const frame = element.querySelector(
				'.gslider-before-after-frame'
			);
			frame.getBoundingClientRect = () => ( {
				left: 0,
				right: WIDTH,
				top: 0,
				bottom: HEIGHT,
				width: WIDTH,
				height: HEIGHT,
			} );
			frame.setPointerCapture = () => {};
			frame.hasPointerCapture = () => true;
			const stop = initComparison( element );
			stops.push( stop );
			return {
				element,
				frame,
				stop,
				input: element.querySelector( 'input' ),
				moved: () =>
					frame.style.getPropertyValue( '--gslider-ba-position' ),
			};
		} );
		return { wrapper, cases };
	};

	it( 'keep a value, an input and listeners of their own', () => {
		const {
			wrapper,
			cases: [ first, second ],
		} = addTwo();
		send( second.frame, 'down', 200, 20 );
		send( second.frame, 'move', 100, 20 );
		expect( second.element.classList ).toContain( 'is-dragging' );
		expect( first.element.classList ).not.toContain( 'is-dragging' );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( second.frame, 'up', 100, 20 );
		expect( [ first.moved(), second.moved() ] ).toEqual( [ '', '25%' ] );
		expect( [ first.input.value, second.input.value ] ).toEqual( [
			'50',
			'25',
		] );

		second.stop();
		first.input.value = '80';
		first.input.dispatchEvent(
			new window.Event( 'input', { bubbles: true } )
		);
		send( second.frame, 'down', 200, 20 );
		send( second.frame, 'move', 300, 20 );
		expect( [ first.moved(), second.moved() ] ).toEqual( [ '80%', '25%' ] );
	} );

	it( 'read the settings of the block', () => {
		const {
			cases: [ , second ],
		} = addTwo( 'is-move-click' );
		send( second.frame, 'down', 200, 20 );
		send( second.frame, 'move', 100, 20 );
		expect( second.moved() ).toBe( '' );
	} );
} );
