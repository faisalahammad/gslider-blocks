/**
 * The type Fade: "Before" is at the start of the picture and of the track, a
 * drag snaps to the ends, the words go there, and a text tells the blend.
 */

/**
 * Internal dependencies
 */
import { followFade, initFade } from '../compareTypes/fade';

const POSITION = '--gslider-ba-position';

let stops;
let parts;
let frames;
let shown;
let isGliding;

const settle = () => new Promise( ( resolve ) => setTimeout( resolve ) );

/**
 * A comparison. The frame is 200px wide.
 *
 * @param {string}  flow      Direction the stylesheet gives the frame: `rtl` where
 *                            people read from the left, as the value 100 is there.
 * @param {boolean} hasLabels Whether the words are printed.
 */
const add = ( flow = 'rtl', hasLabels = true ) => {
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper is-type-fade">
			<figure>
				<div class="gslider-before-after-frame" style="direction: ${ flow }">
					<img class="gslider-before-after-image is-before" alt="">
					${
						hasLabels
							? '<span class="gslider-before-after-readout">50% before</span>'
							: ''
					}
				</div>
				${
					hasLabels
						? '<div class="gslider-before-after-ends"><button type="button" class="gslider-before-after-end is-before">2019</button><button type="button" class="gslider-before-after-end is-after">2024</button></div>'
						: ''
				}
				<input type="range" class="gslider-before-after-range" value="50" data-value-text="{value}% 2019">
			</figure>
		</div>`;
	const wrapper = document.querySelector( '.gslider-before-after-wrapper' );
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	Object.defineProperties( frame, {
		getBoundingClientRect: {
			value: () => ( {
				left: 0,
				right: 200,
				top: 0,
				bottom: 100,
				width: 200,
				height: 100,
			} ),
		},
		offsetWidth: { value: 200 },
		clientWidth: { value: 200 },
		offsetHeight: { value: 100 },
		clientHeight: { value: 100 },
	} );
	frame.setPointerCapture = () => {};
	frame.hasPointerCapture = () => true;
	frame.getAnimations = () =>
		isGliding
			? [ { transitionProperty: POSITION, playState: 'running' } ]
			: [];
	stops = [ initFade( wrapper ), followFade( wrapper ) ];
	parts = {
		wrapper,
		frame,
		input: find( 'range' ),
		picture: find( 'image' ),
		readout: find( 'readout' ),
		before: find( 'end.is-before' ),
		after: find( 'end.is-after' ),
	};
	return parts;
};

const send = (
	target,
	type,
	x,
	buttons = 1,
	pointerType = 'mouse',
	more = {}
) => {
	const event = new window.MouseEvent( `pointer${ type }`, {
		bubbles: true,
		clientX: x,
		clientY: 50,
		buttons,
	} );
	Object.entries( {
		pointerType,
		pointerId: 1,
		isPrimary: true,
		...more,
	} ).forEach( ( [ name, value ] ) =>
		Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const press = ( x ) => {
	send( parts.picture, 'down', x );
	send( parts.frame, 'up', x, 0 );
};

const drag = ( ...places ) => {
	send( parts.picture, 'down', 100 );
	places.forEach( ( x ) => send( parts.frame, 'move', x ) );
	send( parts.frame, 'up', places.at( -1 ), 0 );
};

const slide = ( value ) => {
	parts.input.value = String( value );
	parts.input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
};
const change = () =>
	parts.input.dispatchEvent(
		new window.Event( 'change', { bubbles: true } )
	);

const written = ( element = parts.frame ) =>
	element.style.getPropertyValue( POSITION );

beforeEach( () => {
	frames = [];
	shown = null;
	isGliding = false;
	jest.spyOn( window, 'requestAnimationFrame' ).mockImplementation(
		( callback ) => frames.push( callback )
	);
	jest.spyOn( window, 'cancelAnimationFrame' ).mockImplementation(
		() => ( frames = [] )
	);
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: ( name ) =>
				name === POSITION
					? shown ?? ( written( element ) || '50%' )
					: element.style.getPropertyValue( name ),
		} )
	);
} );

afterEach( () => {
	stops.forEach( ( stop ) => stop() );
	jest.restoreAllMocks();
} );

it.each( [
	[ 'left', 'rtl', 20, 90 ],
	[ 'right', 'ltr', 20, 10 ],
] )( 'has the before image alone at the %s end', ( side, flow, x, value ) => {
	const { input } = add( flow );
	press( 100 );
	expect( written() ).toBe( '50%' );
	press( x );
	expect( written() ).toBe( `${ value }%` );
	expect( input.value ).toBe( String( value ) );
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe( `${ value }% 2019` );
} );

it( 'moves the thumb to the side of the arrow key', () => {
	const { input } = add();
	const key = ( name ) =>
		input.dispatchEvent(
			new window.KeyboardEvent( 'keydown', {
				key: name,
				bubbles: true,
				cancelable: true,
			} )
		);
	key( 'ArrowRight' );
	expect( written() ).toBe( '49%' );
	key( 'ArrowLeft' );
	key( 'ArrowLeft' );
	expect( written() ).toBe( '51%' );
} );

it( 'goes to the end of a word, and drops the press on the picture before', () => {
	const { before, after, input } = add();
	before.click();
	expect( [ written(), input.value ] ).toEqual( [ '100%', '100' ] );
	after.click();
	expect( [ written(), input.value ] ).toEqual( [ '0%', '0' ] );
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '0% 2019' );
} );

it( 'snaps to an end after a drag on the picture that stops near it', () => {
	add();
	// A drag goes on to the end by itself in the last few px.
	drag( 60, 22 );
	expect( written() ).toBe( '91.6%' );
	drag( 150, 181 );
	expect( parseFloat( written() ) ).toBeGreaterThan( 4 );
	drag( 150, 191 );
	expect( written() ).toBe( '0%' );
	drag( 60, 9 );
	expect( written() ).toBe( '100%' );
} );

it( 'does not snap while the drag goes on, nor after a press', () => {
	add();
	send( parts.picture, 'down', 100 );
	send( parts.frame, 'move', 190 );
	const near = parseFloat( written() );
	expect( near ).toBeGreaterThan( 0 );
	expect( near ).toBeLessThanOrEqual( 4 );
	send( parts.frame, 'up', 190, 0 );
	expect( written() ).toBe( '0%' );
	press( 194 );
	expect( written() ).toBe( '3%' );
} );

it( 'snaps after a drag on the track, and never after a key', () => {
	const { input, wrapper } = add();
	send( input, 'down', 0 );
	// The picture stays with the thumb, without a glide.
	expect( wrapper.classList ).toContain( 'is-dragging' );
	slide( 97 );
	expect( written() ).toBe( '97%' );
	send( input, 'up', 0, 0 );
	change();
	expect( written() ).toBe( '100%' );
	expect( wrapper.classList ).not.toContain( 'is-dragging' );

	slide( 97 );
	change();
	expect( written() ).toBe( '97%' );
	slide( 4 );
	change();
	expect( written() ).toBe( '4%' );
} );

describe( 'a press on the track in a slider', () => {
	const addToSlider = () => {
		add();
		const swiper = {
			params: { autoplay: {} },
			on: jest.fn(),
			off: jest.fn(),
			autoplay: {
				running: true,
				paused: false,
				pause: jest.fn( () => ( swiper.autoplay.paused = true ) ),
				resume: jest.fn( () => ( swiper.autoplay.paused = false ) ),
			},
		};
		document.body.classList.add( 'swiper' );
		document.body.swiper = swiper;
		return { ...parts, autoplay: swiper.autoplay };
	};

	afterEach( () => {
		document.body.classList.remove( 'swiper' );
		delete document.body.swiper;
	} );

	it.each( [ 'up', 'cancel' ] )(
		'holds the autoplay until the pointer%s',
		( end ) => {
			const { input, autoplay } = addToSlider();
			send( input, 'down', 100 );
			slide( 60 );
			expect( autoplay.paused ).toBe( true );
			// Another finger does not end it.
			send( window, end, 100, 0, 'touch', { pointerId: 2 } );
			expect( autoplay.paused ).toBe( true );
			send( window, end, 100, 0 );
			expect( autoplay.paused ).toBe( false );
			expect( autoplay.pause ).toHaveBeenCalledTimes( 1 );
		}
	);

	it( 'goes on after a release that got lost, and when it stops', () => {
		const { input, wrapper, autoplay } = addToSlider();
		send( input, 'down', 100 );
		send( input, 'move', 100, 0 );
		expect( autoplay.paused ).toBe( false );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );
		send( input, 'down', 100 );
		stops[ 0 ]();
		expect( autoplay.paused ).toBe( false );
	} );
} );

describe( 'a finger that scrolls the page from the track', () => {
	it( 'leaves the value of before, and the start of the device', async () => {
		const { input, frame, wrapper } = add();
		send( input, 'down', 40, 1, 'touch' );
		slide( 77 );
		expect( written() ).toBe( '77%' );
		send( input, 'cancel', 40, 0, 'touch' );
		// The browser says so once more at the end.
		change();
		expect( input.value ).toBe( '50' );
		expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '50% 2019' );
		expect( written() ).toBe( '' );
		expect( wrapper.classList ).not.toContain( 'is-dragging' );

		// With a value of its own, the frame has exactly that one again.
		frame.style.setProperty( POSITION, '33.4%' );
		input.value = '33';
		send( input, 'down', 40, 1, 'touch' );
		slide( 2 );
		send( input, 'cancel', 40, 0, 'touch' );
		change();
		expect( input.value ).toBe( '33' );
		expect( written() ).toBe( '33.4%' );
	} );

	it( 'does not keep the place where it met the hint', () => {
		const { input, frame, wrapper } = add();
		wrapper.classList.add( 'is-hinting' );
		frame.style.setProperty( POSITION, '58%' );
		send( input, 'down', 40, 1, 'touch' );
		// The hint ends with the first movement.
		wrapper.classList.remove( 'is-hinting' );
		slide( 77 );
		send( input, 'cancel', 40, 0, 'touch' );
		expect( written() ).toBe( '' );
	} );

	it( 'does not touch a drag, a key or a cancel of another press', () => {
		const { input, picture } = add();
		send( input, 'down', 40, 1, 'touch' );
		slide( 77 );
		send( input, 'up', 40, 0, 'touch' );
		change();
		send( picture, 'cancel', 40, 0, 'touch' );
		expect( written() ).toBe( '77%' );
		slide( 78 );
		send( window, 'cancel', 40, 0, 'touch' );
		expect( written() ).toBe( '78%' );
	} );
} );

it( 'has the thumb at the start of the device where only the texts are kept', async () => {
	const { input, frame } = add();
	// In the canvas a block that is not selected has no control that runs.
	stops[ 0 ]();
	shown = '70%';
	window.dispatchEvent( new window.Event( 'resize' ) );
	expect( input.value ).toBe( '70' );
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '70% 2019' );
	// What the author left stays.
	input.value = '20';
	frame.style.setProperty( POSITION, '20%' );
	await settle();
	window.dispatchEvent( new window.Event( 'resize' ) );
	expect( input.value ).toBe( '20' );
} );

it( 'has the moved value on the input too, for the filled part of the track', async () => {
	const { input, frame } = add();
	press( 50 );
	await settle();
	expect( written( input ) ).toBe( '75%' );
	// Back to the start of the device, which the stylesheet has.
	frame.style.removeProperty( POSITION );
	await settle();
	expect( written( input ) ).toBe( '' );
} );

it( 'keeps the thumb and its track still during the hint, which moves the picture only', async () => {
	const { wrapper, frame, input, readout } = add();
	wrapper.classList.add( 'is-hinting' );
	frame.style.setProperty( POSITION, '60%' );
	await settle();
	expect( readout.textContent ).toBe( '60% 2019' );
	expect( input.style.getPropertyValue( POSITION ) ).toBe( '' );
	expect( input.value ).toBe( '50' );

	// A press stopped it here.
	wrapper.classList.remove( 'is-hinting' );
	await settle();
	expect( input.style.getPropertyValue( POSITION ) ).toBe( '60%' );
} );

it( 'takes the thumb along in the sweep, and what the control says stays', async () => {
	add();
	stops.push( followFade( parts.wrapper ) );
	parts.input.setAttribute( 'aria-valuetext', '50% 2019' );
	parts.wrapper.classList.add( 'is-sweeping' );
	parts.frame.style.setProperty( POSITION, '30.4%' );
	await settle();
	expect( parts.input.value ).toBe( '30' );
	expect( written( parts.input ) ).toBe( '30.4%' );
	expect( parts.readout.textContent ).toBe( '30% 2019' );
	expect( parts.input.getAttribute( 'aria-valuetext' ) ).toBe( '50% 2019' );
} );

it( 'goes along with the page scroll, until a visitor moves it', async () => {
	add();
	const { wrapper, frame, input, readout } = parts;
	wrapper.classList.add( 'has-scroll-move' );
	input.setAttribute( 'aria-valuetext', '50% 2019' );
	stops.push( followFade( wrapper ) );
	// Where the stylesheet moves it, no attribute changes.
	shown = 70;
	window.dispatchEvent( new window.Event( 'scroll' ) );
	frames.splice( 0 ).forEach( ( draw ) => draw() );
	expect( input.value ).toBe( '70' );
	expect( readout.textContent ).toBe( '70% 2019' );
	// The scroll script tells it when the page rests.
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '50% 2019' );

	shown = null;
	input.value = '20';
	frame.style.setProperty( POSITION, '20%' );
	await settle();
	window.dispatchEvent( new window.Event( 'scroll' ) );
	frames.splice( 0 ).forEach( ( draw ) => draw() );
	expect( input.value ).toBe( '20' );
} );

it( 'tells the blend that is drawn, also on the way', async () => {
	const { readout } = add();
	expect( readout.textContent ).toBe( '50% 2019' );
	isGliding = true;
	shown = '50%';
	parts.after.click();
	await settle();
	expect( readout.textContent ).toBe( '50% 2019' );
	shown = '20.4%';
	frames.at( -1 )();
	expect( readout.textContent ).toBe( '20% 2019' );
	shown = '0%';
	isGliding = false;
	frames.at( -1 )();
	expect( readout.textContent ).toBe( '2024' );
	shown = '100%';
	parts.before.click();
	await settle();
	expect( readout.textContent ).toBe( '2019' );
	// Nothing goes on after it stands still.
	expect( frames ).toHaveLength( 0 );
} );

it( 'tells another start position after a resize', () => {
	const { readout } = add();
	shown = '30%';
	window.dispatchEvent( new window.Event( 'resize' ) );
	expect( readout.textContent ).toBe( '30% 2019' );
} );

it( 'works without the words and the text', async () => {
	add( 'rtl', false );
	press( 20 );
	await settle();
	expect( written() ).toBe( '90%' );
	expect( written( parts.input ) ).toBe( '90%' );
} );

it( 'stops', async () => {
	const { after, input, wrapper } = add();
	send( input, 'down', 0 );
	stops.forEach( ( stop ) => stop() );
	expect( wrapper.classList ).not.toContain( 'is-dragging' );
	after.click();
	press( 20 );
	parts.frame.style.setProperty( POSITION, '7%' );
	await settle();
	expect( written() ).toBe( '7%' );
	expect( written( input ) ).toBe( '' );
} );

it( 'needs a frame and an input', () => {
	const wrapper = document.createElement( 'div' );
	stops = [];
	expect( () => {
		initFade( wrapper )();
		followFade( wrapper )();
	} ).not.toThrow();
} );
