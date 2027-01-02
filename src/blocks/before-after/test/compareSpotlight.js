/**
 * The type Spotlight: where the lens goes for a mouse, a finger, a key and the
 * button. What the browser draws is in tests/e2e.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import { initSpotlight } from '../compareTypes/spotlight';
import Inspector from '../inspector';

jest.mock( '@Components/inspector-controls', () => ( props ) => (
	<>
		{ props.generalControls }
		{ props.styleControls }
	</>
) );
jest.mock( '@Carousel/inspector/AdvancedTab', () => () => null );
jest.mock( '../inspector/general/CasePanel', () => () => null );
jest.mock( '../inspector/general/ComparisonPanel', () => () => null );
jest.mock( '../inspector/general/HandlePanel', () => () => null );
jest.mock( '../inspector/general/ImageSettingsPanel', () => () => null );
jest.mock( '../inspector/general/ImagesPanel', () => () => null );
jest.mock( '../inspector/general/MotionPanel', () => () => null );
jest.mock( '../inspector/general/PresetPanel', () => () => null );
jest.mock( '../inspector/general/TextsPanel', () => () => null );
jest.mock( '../inspector/general/WatermarkPanel', () => () => null );
jest.mock( '../inspector/styles/CaptionStylePanel', () => () => null );
jest.mock( '../inspector/styles/FrameStylePanel', () => () => null );
jest.mock( '../inspector/styles/HandleStylePanel', () => () => null );
jest.mock( '../inspector/general/LabelsPanel', () => () => 'texts ' );
jest.mock( '../inspector/styles/LabelsStylePanel', () => () => 'look' );

const X = '--gslider-ba-x';
const Y = '--gslider-ba-y';

let stop;
let parts;
let frames;
let now;
let shown;
let isReduced;

/**
 * Starts a comparison. The picture is 200px wide and 100px high.
 *
 * @param {string} dir Direction of the text around it.
 */
const add = ( dir = 'ltr' ) => {
	document.body.innerHTML = `
		<div dir="${ dir }"><div class="gslider-before-after-wrapper is-type-spotlight">
			<figure class="gslider-before-after">
				<div class="gslider-before-after-frame">
					<img class="gslider-before-after-image is-after" alt="">
					<div class="gslider-before-after-lens">
						<input type="range" class="gslider-before-after-lens-range is-x" dir="ltr" value="50">
						<input type="range" class="gslider-before-after-lens-range is-y" dir="ltr" value="50">
					</div>
				</div>
				<button type="button" class="gslider-before-after-reveal" aria-pressed="false"></button>
			</figure>
		</div></div>`;
	const find = ( name ) =>
		document.querySelector( `.gslider-before-after${ name }` );
	const frame = find( '-frame' );
	Object.defineProperties( frame, {
		getBoundingClientRect: {
			value: () => ( { left: 0, right: 200, top: 0, bottom: 100 } ),
		},
		offsetWidth: { value: 200 },
		clientWidth: { value: 200 },
		offsetHeight: { value: 100 },
		clientHeight: { value: 100 },
	} );
	frame.setPointerCapture = jest.fn();
	parts = {
		wrapper: find( '-wrapper' ),
		figure: find( '' ),
		frame,
		picture: find( '-image' ),
		lens: find( '-lens' ),
		x: find( '-lens-range.is-x' ),
		y: find( '-lens-range.is-y' ),
		button: find( '-reveal' ),
	};
	stop = initSpotlight( parts.wrapper );
};

const send = ( target, type, x, y, more = {} ) => {
	const event = new window.MouseEvent( `pointer${ type }`, {
		bubbles: true,
		clientX: x,
		clientY: y,
	} );
	Object.entries( {
		pointerType: 'touch',
		buttons: /down|move/.test( type ) ? 1 : 0,
		button: 0,
		pointerId: 1,
		isPrimary: true,
		timeStamp: now,
		...more,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const mouse = ( type, x, y ) =>
	send( parts.frame, type, x, y, { pointerType: 'mouse' } );

/**
 * Draws the frames of a time.
 *
 * @param {number} time Time in ms.
 */
const pass = ( time ) => {
	now += time;
	const due = frames;
	frames = [];
	due.forEach( ( callback ) => callback( now ) );
};

const arrive = () => {
	for ( let i = 0; i < 100 && frames.length; i++ ) {
		pass( 50 );
	}
};

const place = () => [
	parts.frame.style.getPropertyValue( X ),
	parts.frame.style.getPropertyValue( Y ),
];

const slide = ( input, value ) => {
	input.value = String( value );
	input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
};

beforeEach( () => {
	jest.useFakeTimers();
	frames = [];
	now = 1000;
	shown = null;
	isReduced = false;
	window.matchMedia = () => ( { matches: isReduced } );
	jest.spyOn( window.performance, 'now' ).mockImplementation( () => now );
	jest.spyOn( window, 'requestAnimationFrame' ).mockImplementation(
		( callback ) => frames.push( callback )
	);
	jest.spyOn( window, 'cancelAnimationFrame' ).mockImplementation(
		() => ( frames = [] )
	);
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			getPropertyValue: ( name ) =>
				shown?.[ name ] ??
				( element.style.getPropertyValue( name ) || '50%' ),
		} )
	);
	add();
} );

afterEach( () => {
	stop();
	jest.restoreAllMocks();
	jest.useRealTimers();
} );

it( 'writes nothing before somebody moves the lens', () => {
	expect( place() ).toEqual( [ '', '' ] );
	mouse( 'leave', 0, 0 );
	expect( parts.wrapper.className ).not.toContain( 'returning' );
} );

it.each( [ 'ltr', 'rtl' ] )(
	'follows the mouse in both directions, and stays on the picture: %s',
	( dir ) => {
		stop();
		add( dir );
		mouse( 'move', 50, 30 );
		arrive();
		expect( place() ).toEqual( [ '25%', '30%' ] );
		// The second input counts from the bottom.
		expect( [ parts.x.value, parts.y.value ] ).toEqual( [ '25', '70' ] );
		mouse( 'move', 230, -9 );
		arrive();
		expect( place() ).toEqual( [ '100%', '0%' ] );
	}
);

it( 'is there after 35 ms for a mouse as far as after 70 ms for a finger', () => {
	mouse( 'move', 200, 50 );
	pass( 35 );
	// The part of the way that a time constant stands for: 1 - 1/e.
	expect( parseFloat( place()[ 0 ] ) ).toBeCloseTo( 81.61, 1 );
	stop();
	add();
	frames = [];
	send( parts.picture, 'down', 200, 50 );
	send( parts.picture, 'up', 200, 50 );
	pass( 70 );
	expect( parseFloat( place()[ 0 ] ) ).toBeCloseTo( 81.61, 1 );
} );

it( 'jumps with reduced motion', () => {
	isReduced = true;
	mouse( 'move', 20, 20 );
	expect( place() ).toEqual( [ '10%', '20%' ] );
	expect( frames ).toHaveLength( 0 );
} );

it( 'goes back to the center when the mouse leaves', () => {
	mouse( 'move', 20, 20 );
	arrive();
	mouse( 'leave', -5, 20 );
	expect( place() ).toEqual( [ '', '' ] );
	expect( [ parts.x.value, parts.y.value ] ).toEqual( [ '50', '50' ] );
	expect( parts.wrapper.classList ).toContain( 'is-lens-returning' );
	jest.advanceTimersByTime( 200 );
	expect( parts.wrapper.classList ).not.toContain( 'is-lens-returning' );
} );

it( 'goes on from where it is when the mouse comes back on the way', () => {
	mouse( 'move', 20, 20 );
	arrive();
	mouse( 'leave', -5, 20 );
	shown = { [ X ]: '30%', [ Y ]: '35%' };
	mouse( 'move', 100, 50 );
	expect( place() ).toEqual( [ '30%', '35%' ] );
	expect( parts.wrapper.classList ).not.toContain( 'is-lens-returning' );
	jest.advanceTimersByTime( 1000 );
	shown = null;
	arrive();
	expect( place() ).toEqual( [ '50%', '50%' ] );
} );

it( 'stays when the mouse leaves while the keys have it', () => {
	mouse( 'move', 20, 20 );
	arrive();
	parts.lens.querySelector = ( selector ) =>
		selector === ':focus-visible' ? parts.x : null;
	mouse( 'leave', -5, 20 );
	expect( place() ).toEqual( [ '10%', '20%' ] );
} );

it( 'goes to a tap, and stays after the finger', () => {
	send( parts.picture, 'down', 40, 80 );
	expect( frames ).toHaveLength( 0 );
	now += 100;
	send( parts.picture, 'up', 40, 80 );
	send( parts.frame, 'leave', 40, 80 );
	arrive();
	expect( place() ).toEqual( [ '20%', '80%' ] );
} );

it( 'takes a long press for no tap', () => {
	send( parts.picture, 'down', 40, 80 );
	now += 400;
	send( parts.picture, 'up', 40, 80 );
	arrive();
	expect( place() ).toEqual( [ '', '' ] );
} );

it( 'stands 72 px above a finger that moves sideways', () => {
	send( parts.picture, 'down', 40, 90 );
	send( parts.picture, 'move', 45, 90 );
	expect( frames ).toHaveLength( 0 );
	send( parts.picture, 'move', 60, 92 );
	arrive();
	expect( place() ).toEqual( [ '30%', '20%' ] );
	send( parts.frame, 'move', 80, 30 );
	send( parts.frame, 'up', 80, 30 );
	arrive();
	expect( place() ).toEqual( [ '40%', '0%' ] );
} );

it( 'leaves a finger beside the lens to a row that scrolls sideways', () => {
	parts.frame.style.setProperty( '--gslider-ba-drag', 'handle' );
	send( parts.picture, 'down', 40, 90 );
	send( parts.picture, 'move', 60, 92 );
	send( parts.picture, 'move', 90, 92 );
	send( parts.picture, 'up', 90, 92 );
	arrive();
	expect( place() ).toEqual( [ '', '' ] );
	expect( parts.frame.setPointerCapture ).not.toHaveBeenCalled();
	// A tap still places it.
	send( parts.picture, 'down', 40, 80 );
	send( parts.picture, 'up', 40, 80 );
	arrive();
	expect( place() ).toEqual( [ '20%', '80%' ] );
} );

it( 'leaves a finger that moves up to the page', () => {
	send( parts.picture, 'down', 40, 90 );
	send( parts.picture, 'move', 42, 70 );
	send( parts.picture, 'move', 90, 70 );
	send( parts.picture, 'up', 90, 70 );
	arrive();
	expect( place() ).toEqual( [ '', '' ] );
	expect( parts.frame.setPointerCapture ).not.toHaveBeenCalled();
} );

it( 'goes with a finger that holds the lens, in both directions', () => {
	// 10% right of the center and 10% below it.
	send( parts.lens, 'down', 120, 60 );
	send( parts.lens, 'move', 120, 30 );
	arrive();
	expect( place() ).toEqual( [ '50%', '20%' ] );
	send( parts.frame, 'move', 220, 20 );
	arrive();
	expect( place() ).toEqual( [ '100%', '10%' ] );
} );

it( 'forgets the first finger when a second one comes', () => {
	send( parts.picture, 'down', 40, 90 );
	send( parts.picture, 'down', 90, 90, { pointerId: 2, isPrimary: false } );
	send( parts.picture, 'move', 90, 90 );
	send( parts.picture, 'up', 90, 90 );
	arrive();
	expect( place() ).toEqual( [ '', '' ] );
} );

it( 'is where it was when the browser takes the press', () => {
	slide( parts.x, 20 );
	send( parts.picture, 'down', 40, 90 );
	send( parts.picture, 'move', 90, 90 );
	pass( 50 );
	send( parts.frame, 'cancel', 90, 90 );
	arrive();
	expect( place() ).toEqual( [ '20%', '50%' ] );
} );

it( 'moves with each input, the second one upward', () => {
	slide( parts.x, 20 );
	expect( place() ).toEqual( [ '20%', '50%' ] );
	slide( parts.y, 90 );
	expect( place() ).toEqual( [ '20%', '10%' ] );
} );

it( 'keeps the other direction exactly, and stops on the way to the mouse', () => {
	mouse( 'move', 67, 40 );
	arrive();
	mouse( 'move', 190, 90 );
	slide( parts.y, 80 );
	expect( place() ).toEqual( [ '33.5%', '20%' ] );
	expect( frames ).toHaveLength( 0 );
} );

it( 'shows the whole after image, and the lens again', () => {
	slide( parts.x, 20 );
	parts.button.click();
	expect( parts.figure.classList ).toContain( 'is-revealed' );
	expect( parts.button.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
	// There is no lens to move or to bring back.
	mouse( 'move', 90, 90 );
	mouse( 'leave', -5, 90 );
	send( parts.picture, 'down', 90, 90 );
	send( parts.picture, 'up', 90, 90 );
	arrive();
	expect( place() ).toEqual( [ '20%', '50%' ] );

	parts.button.click();
	expect( parts.figure.classList ).not.toContain( 'is-revealed' );
	expect( parts.button.getAttribute( 'aria-pressed' ) ).toBe( 'false' );
} );

describe( 'in a slider', () => {
	let autoplay;

	const isShared = () =>
		! parts.frame.classList.contains( 'swiper-no-swiping' );

	/**
	 * Makes the page a slider that goes on by itself.
	 *
	 * @param {string} classes Direction of the slider.
	 */
	const addSlider = ( classes = 'swiper-horizontal' ) => {
		autoplay = {
			running: true,
			paused: false,
			pause: jest.fn( () => ( autoplay.paused = true ) ),
			resume: jest.fn( () => ( autoplay.paused = false ) ),
		};
		document.body.className = `swiper ${ classes }`;
		document.body.swiper = {
			params: { autoplay: {} },
			on: jest.fn(),
			off: jest.fn(),
			autoplay,
		};
	};

	afterEach( () => {
		document.body.className = '';
		delete document.body.swiper;
	} );

	it.each( [
		[ 'mouse', () => parts.frame, 'up', () => document.body ],
		[ 'mouse', () => parts.lens, 'move', () => parts.frame ],
		[ 'touch', () => parts.lens, 'up', () => parts.frame ],
		[ 'touch', () => parts.lens, 'cancel', () => parts.frame ],
		[ 'touch', () => parts.picture, 'up', () => parts.frame ],
	] )( 'waits from a press by %s until its end', ( type, on, end, at ) => {
		addSlider();
		send( on(), 'down', 40, 50, { pointerType: type } );
		send( parts.frame, 'move', 90, 50, { pointerType: type } );
		expect( autoplay.paused ).toBe( true );
		expect( isShared() ).toBe( false );
		// Another pointer does not end it.
		send( document.body, 'up', 1, 1, { pointerId: 7, isPrimary: false } );
		expect( autoplay.paused ).toBe( true );
		send( at(), end, 90, 50, { pointerType: type, buttons: 0 } );
		expect( autoplay.paused ).toBe( false );
		expect( autoplay.pause ).toHaveBeenCalledTimes( 1 );
		expect( autoplay.resume ).toHaveBeenCalledTimes( 1 );
	} );

	it.each( [
		[ 'swiper-vertical', true ],
		[ 'swiper-horizontal', false ],
	] )(
		'has a finger that goes up beside the lens: %s',
		( name, expected ) => {
			addSlider( name );
			send( parts.picture, 'down', 40, 90 );
			expect( isShared() ).toBe( expected );
			send( parts.picture, 'move', 41, 60 );
			expect( autoplay.paused ).toBe( false );
			// On the lens it never has it, and a mouse has the lens under it.
			send( parts.picture, 'down', 9, 50, { pointerType: 'mouse' } );
			expect( isShared() ).toBe( false );
			send( parts.picture, 'up', 41, 60 );
			send( parts.lens, 'down', 100, 50 );
			send( parts.lens, 'move', 100, 20 );
			expect( isShared() ).toBe( false );
			expect( autoplay.paused ).toBe( true );
		}
	);

	it.each( [ 'mouse', 'touch' ] )(
		'has every swipe by %s while the whole picture shows',
		( pointerType ) => {
			addSlider();
			parts.button.click();
			send( parts.picture, 'down', 40, 50, { pointerType } );
			expect( isShared() ).toBe( true );
			expect( autoplay.pause ).not.toHaveBeenCalled();
			parts.button.click();
			send( parts.lens, 'down', 40, 50, { pointerType } );
			expect( isShared() ).toBe( false );
		}
	);

	it( 'goes on after a second finger, and when the comparison stops', () => {
		addSlider();
		send( parts.picture, 'down', 40, 50 );
		send( parts.picture, 'down', 60, 50, {
			pointerId: 2,
			isPrimary: false,
		} );
		expect( autoplay.paused ).toBe( false );
		send( parts.lens, 'down', 100, 50 );
		expect( autoplay.paused ).toBe( true );
		stop();
		expect( autoplay.paused ).toBe( false );
	} );
} );

it( 'stops completely', () => {
	parts.button.click();
	stop();
	expect( parts.figure.classList ).not.toContain( 'is-revealed' );
	expect( parts.button.getAttribute( 'aria-pressed' ) ).toBe( 'false' );
	mouse( 'move', 20, 20 );
	slide( parts.x, 10 );
	parts.button.click();
	arrive();
	expect( place() ).toEqual( [ '', '' ] );
	expect( parts.figure.classList ).not.toContain( 'is-revealed' );
} );

it( 'does nothing without its parts', () => {
	const wrapper = document.createElement( 'div' );
	expect( () => initSpotlight( wrapper )() ).not.toThrow();
} );

it.each( [
	[ 'wipe', 'texts look' ],
	[ 'fade', 'texts look' ],
	[ 'spotlight', '' ],
] )(
	'has the label panels only where labels show, %s: "%s"',
	( compareType, text ) => {
		global.IS_REACT_ACT_ENVIRONMENT = true;
		const container = document.createElement( 'div' );
		const root = createRoot( container );
		act( () =>
			root.render(
				createElement( Inspector, {
					attributes: {
						compareType,
						deviceType: 'Desktop',
						items: [],
					},
					setAttributes: () => {},
				} )
			)
		);
		expect( container.textContent ).toBe( text );
		act( () => root.unmount() );
		delete global.IS_REACT_ACT_ENVIRONMENT;
	}
);
