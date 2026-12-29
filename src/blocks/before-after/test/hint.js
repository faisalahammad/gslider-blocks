/**
 * The hint: a short movement of the divider when the comparison comes into view.
 */

/**
 * Internal dependencies
 */
import { initComparison } from '../comparison';
import initHint from '../hint';

const POSITION = '--gslider-ba-position';
const WAIT = 400;
const TIME = 1200;
const DIP_TIME = 1400;

/** Height of the screen in px. */
const SCREEN = 800;

let isReduced;
/** Whether a style around the frame hides it, as in a Fade slider. */
let isHidden;
/** Per frame, what its observer calls. */
let observers;
let stops;
/** Per wrapper, the start position of this screen. */
let starts;

const add = ( {
	classes = 'has-hint',
	start = 50,
	height = 400,
	direction = 'ltr',
	moved = '',
} = {} ) => {
	const place = document.body.appendChild( document.createElement( 'div' ) );
	place.dir = direction;
	place.innerHTML = `
		<div class="gslider-before-after-wrapper ${ classes }">
			<div class="gslider-before-after-frame">
				<img class="gslider-before-after-image is-before" alt="">
				<input type="range" class="gslider-before-after-range" value="${ start }" data-value-text="{value}% before">
				<div class="gslider-before-after-divider"><span class="gslider-before-after-handle"></span></div>
				<a href="#more">More</a>
			</div>
		</div>`;
	const wrapper = place.firstElementChild;
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	const input = find( 'range' );
	starts.set( wrapper, start );
	frame.style.direction = direction;
	frame.getBoundingClientRect = () => ( { left: 0, right: 400 } );
	frame.setPointerCapture = () => {};
	frame.hasPointerCapture = () => true;
	if ( moved ) {
		frame.style.setProperty( POSITION, moved );
	}
	const stop = initHint( wrapper );
	stops.push( initComparison( wrapper, stop ), stop );
	const written = () => frame.style.getPropertyValue( POSITION );
	return {
		wrapper,
		frame,
		input,
		picture: find( 'image' ),
		handle: find( 'handle' ),
		link: wrapper.querySelector( 'a' ),
		stop,
		written,
		/** Whether the hint is moving the divider now. */
		isHinting: () => wrapper.classList.contains( 'is-hinting' ),
		says: () => [ input.value, input.getAttribute( 'aria-valuetext' ) ],
		/**
		 * Tells the observer how much of the frame can be seen.
		 *
		 * @param {number} seen  Height in px.
		 * @param {number} width Width in px.
		 */
		show: ( seen = height, width = 400 ) =>
			observers.get( frame )?.( [
				{
					target: frame,
					boundingClientRect: { width, height },
					intersectionRect: { width: seen && width, height: seen },
					rootBounds: { width: 1000, height: SCREEN },
				},
			] ),
		/**
		 * Lets the time pass.
		 *
		 * @param {number} time Time in ms.
		 * @return {number[]} Each position that was written meanwhile.
		 */
		watch: ( time ) => {
			const values = [];
			for ( let passed = 0; passed < time; passed += 16 ) {
				jest.advanceTimersByTime( 16 );
				if ( written() ) {
					values.push( parseFloat( written() ) );
				}
			}
			return values;
		},
	};
};

const send = (
	target,
	type,
	{ pointerType = 'mouse', x = 0, ...rest } = {}
) => {
	const event = new window.MouseEvent( type, {
		bubbles: true,
		cancelable: true,
		clientX: x,
		...rest,
	} );
	Object.entries( { pointerType, pointerId: 1, isPrimary: true } ).forEach(
		( [ name, value ] ) => Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const press = ( target, key ) =>
	target.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key,
			bubbles: true,
			cancelable: true,
		} )
	);

beforeEach( () => {
	jest.useFakeTimers();
	isReduced = false;
	isHidden = false;
	window.HTMLElement.prototype.checkVisibility = ( options ) =>
		! ( isHidden && options.checkOpacity && options.checkVisibilityCSS );
	observers = new Map();
	stops = [];
	starts = new Map();
	window.matchMedia = ( query ) => ( {
		matches: isReduced && query === '(prefers-reduced-motion: reduce)',
	} );
	window.IntersectionObserver = class {
		constructor( callback ) {
			this.callback = callback;
			this.targets = [];
		}
		observe( target ) {
			this.targets.push( target );
			observers.set( target, this.callback );
		}
		disconnect() {
			this.targets.forEach( ( target ) => observers.delete( target ) );
		}
	};
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: ( name ) =>
				name === POSITION
					? element.style.getPropertyValue( POSITION ) ||
					  `${ starts.get(
							element.closest( '.gslider-before-after-wrapper' )
					  ) }%`
					: '',
		} )
	);
} );

afterEach( () => {
	stops.forEach( ( stop ) => stop() );
	document.body.innerHTML = '';
	delete window.matchMedia;
	delete window.IntersectionObserver;
	delete window.HTMLElement.prototype.checkVisibility;
	jest.restoreAllMocks();
	jest.useRealTimers();
} );

describe( 'The movement', () => {
	it( 'goes 10 points to each side and ends where it started', () => {
		const hint = add( { start: 40 } );
		hint.show();
		expect( hint.watch( WAIT - 16 ) ).toEqual( [] );
		expect( hint.isHinting() ).toBe( false );

		const values = hint.watch( TIME / 2 );
		expect( hint.isHinting() ).toBe( true );
		values.push( ...hint.watch( TIME / 2 - 50 ) );
		expect( hint.isHinting() ).toBe( true );
		expect( Math.max( ...values ) ).toBeCloseTo( 50, 0 );
		expect( Math.min( ...values ) ).toBeCloseTo( 30, 0 );
		expect( values[ 0 ] ).toBeCloseTo( 40, 0 );
		expect( values.at( -1 ) ).toBeCloseTo( 40, 0 );

		hint.watch( 100 );
		expect( hint.written() ).toBe( '' );
		expect( hint.isHinting() ).toBe( false );
	} );

	it.each( [
		[ 0, 65 ],
		[ 9, 74 ],
		[ 91, 26 ],
		[ 100, 35 ],
	] )( 'is one dip from %i to %i', ( start, turn ) => {
		const hint = add( { start } );
		hint.show();
		const values = hint.watch( WAIT + DIP_TIME - 50 );
		expect( hint.isHinting() ).toBe( true );
		const far = turn > start ? Math.max : Math.min;
		expect( far( ...values ) ).toBeCloseTo( turn, 0 );
		// Out and back once, never past the start.
		const turned = values.indexOf( far( ...values ) );
		const way = values.map( ( value ) => Math.abs( value - start ) );
		const isRising = ( list ) =>
			list.every( ( value, n ) => ! n || value >= list[ n - 1 ] );
		expect( isRising( way.slice( 0, turned + 1 ) ) ).toBe( true );
		expect( isRising( way.slice( turned ).reverse() ) ).toBe( true );
		hint.watch( 100 );
		expect( hint.written() ).toBe( '' );
	} );

	it( 'stays between 0 and 100 from every start', () => {
		for ( let start = 0; start <= 100; start++ ) {
			const hint = add( { start } );
			hint.show();
			const values = hint.watch( WAIT + DIP_TIME );
			expect( values.length ).toBeGreaterThan( 50 );
			expect( Math.min( ...values ) ).toBeGreaterThanOrEqual( 0 );
			expect( Math.max( ...values ) ).toBeLessThanOrEqual( 100 );
		}
	} );

	it( 'does not touch the range input', () => {
		const hint = add( { start: 40 } );
		const change = jest.spyOn( hint.input, 'setAttribute' );
		hint.show();
		for ( let n = 0; n < 20; n++ ) {
			hint.watch( 100 );
			expect( hint.says() ).toEqual( [ '40', '40% before' ] );
		}
		expect( change ).not.toHaveBeenCalled();
	} );

	it( 'writes the same values on a right-to-left page', () => {
		const play = ( direction ) => {
			const hint = add( { direction, start: 40 } );
			hint.show();
			return hint.watch( WAIT + TIME );
		};
		const values = play( 'ltr' );
		expect( values.length ).toBeGreaterThan( 50 );
		expect( play( 'rtl' ) ).toEqual( values );
	} );

	it( 'gives the input the start position of another device', () => {
		const hint = add( { start: 40 } );
		hint.show();
		hint.watch( WAIT + 300 );
		starts.set( hint.wrapper, 20 );
		window.dispatchEvent( new window.Event( 'resize' ) );
		hint.watch( TIME );
		expect( hint.written() ).toBe( '' );
		expect( hint.says() ).toEqual( [ '20', '20% before' ] );
	} );
} );

describe( 'When it plays', () => {
	it( 'plays once', () => {
		const hint = add();
		hint.show();
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
		hint.show( 0 );
		hint.show();
		expect( hint.watch( 3000 ) ).toEqual( [] );
	} );

	it( 'waits until half of the frame is seen', () => {
		const hint = add( { height: 400 } );
		hint.show( 190 );
		expect( hint.watch( 3000 ) ).toEqual( [] );
		hint.show( 200 );
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
	} );

	it( 'counts a frame taller than the screen when it fills half of it', () => {
		const hint = add( { height: 3 * SCREEN } );
		hint.show( SCREEN / 2 - 10 );
		expect( hint.watch( 3000 ) ).toEqual( [] );
		hint.show( SCREEN / 2 );
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
	} );

	it( 'waits for a frame in a closed tab', () => {
		const hint = add();
		hint.show( 0, 0 );
		expect( hint.watch( 3000 ) ).toEqual( [] );
		hint.show();
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
	} );

	it( 'is kept for later when the visitor scrolls past', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT / 2 );
		hint.show( 0 );
		expect( hint.watch( 3000 ) ).toEqual( [] );
		hint.show();
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
	} );

	it( 'waits in a slide that is hidden by its style until it can be seen', () => {
		isHidden = true;
		const hint = add();
		hint.show();
		expect( hint.watch( 5000 ) ).toEqual( [] );
		isHidden = false;
		expect( hint.watch( WAIT - 50 ) ).toEqual( [] );
		expect( hint.watch( 2 * WAIT + TIME ).length ).toBeGreaterThan( 50 );
		expect( hint.watch( 3000 ) ).toEqual( [] );
	} );

	it( 'is kept when a style hides the frame again before it plays', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT / 2 );
		isHidden = true;
		expect( hint.watch( 5000 ) ).toEqual( [] );
		isHidden = false;
		expect( hint.watch( 3000 ).length ).toBeGreaterThan( 50 );
	} );

	it( 'looks for a hidden frame only while it is in the window', () => {
		isHidden = true;
		const hint = add();
		hint.show();
		hint.watch( 1000 );
		expect( jest.getTimerCount() ).toBe( 1 );
		hint.show( 0 );
		expect( jest.getTimerCount() ).toBe( 0 );
		hint.show();
		expect( jest.getTimerCount() ).toBe( 1 );
		hint.stop();
		expect( jest.getTimerCount() ).toBe( 0 );
	} );

	it( 'plays in a browser that cannot tell whether it is hidden', () => {
		delete window.HTMLElement.prototype.checkVisibility;
		const hint = add();
		hint.show();
		expect( hint.watch( 3000 ) ).not.toEqual( [] );
	} );

	it( 'is not disturbed by a page that scrolls during it', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 100 );
		hint.show( 0 );
		hint.show();
		const values = hint.watch( WAIT + 100 );
		expect( new Set( values ).size ).toBeGreaterThan( 20 );
		hint.watch( TIME );
		expect( hint.written() ).toBe( '' );
	} );

	it( 'does not play again when the comparison comes back to the page', () => {
		const hint = add();
		hint.show();
		hint.watch( 3000 );
		hint.stop();
		expect( hint.wrapper.classList.contains( 'has-hint' ) ).toBe( false );
	} );

	it( 'is kept when the comparison leaves the page before it', () => {
		const hint = add();
		hint.stop();
		expect( hint.wrapper.classList.contains( 'has-hint' ) ).toBe( true );
	} );

	it( 'waits once while more of the frame comes into view', () => {
		const hint = add();
		hint.show( 220 );
		hint.watch( WAIT / 2 );
		hint.show( 300 );
		expect( hint.watch( WAIT / 2 + 50 ) ).not.toEqual( [] );
	} );

	it( 'plays in two comparisons on their own', () => {
		const [ first, second ] = [ add(), add( { start: 0 } ) ];
		first.show();
		second.show();
		first.watch( WAIT + 300 );
		press( first.input, 'Shift' );
		expect( first.isHinting() ).toBe( false );
		expect( second.isHinting() ).toBe( true );
		second.watch( DIP_TIME );
		expect( first.written() ).not.toBe( '' );
		expect( second.written() ).toBe( '' );
	} );

	it( 'does not play under reduced motion', () => {
		isReduced = true;
		const hint = add();
		hint.show();
		expect( hint.watch( 3000 ) ).toEqual( [] );
	} );

	it( 'ends when reduced motion is turned on', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		expect( hint.written() ).not.toBe( '' );
		isReduced = true;
		hint.watch( 32 );
		expect( hint.written() ).toBe( '' );
		expect( hint.isHinting() ).toBe( false );
	} );

	it( 'does not play in a comparison that was moved', () => {
		const hint = add( { moved: '70%' } );
		hint.show();
		expect( new Set( hint.watch( 3000 ) ) ).toEqual( new Set( [ 70 ] ) );
	} );

	it( 'does not play without IntersectionObserver', () => {
		delete window.IntersectionObserver;
		const hint = add();
		expect( hint.watch( 3000 ) ).toEqual( [] );
	} );
} );

// What a visitor can do, and where.
const INPUTS = [
	[
		'a press on the picture',
		( hint ) => send( hint.picture, 'pointerdown' ),
	],
	[
		'a finger on the handle',
		( hint ) =>
			send( hint.handle, 'pointerdown', { pointerType: 'touch' } ),
	],
	[ 'a press on a link', ( hint ) => send( hint.link, 'pointerdown' ) ],
	[ 'a key', ( hint ) => press( hint.input, 'Shift' ) ],
	[ 'the focus', ( hint ) => hint.input.focus() ],
];

describe( 'A visitor', () => {
	it.each( INPUTS )( 'stops it with %s, where it is', ( name, act ) => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		const place = hint.written();
		expect( Math.abs( parseFloat( place ) - 50 ) ).toBeGreaterThan( 3 );
		act( hint );
		expect( hint.isHinting() ).toBe( false );
		expect( new Set( hint.watch( 3000 ) ) ).toEqual(
			new Set( [ parseFloat( place ) ] )
		);
		// The divider rests there now, so the control says so.
		const value = String( Math.round( parseFloat( place ) ) );
		expect( hint.says() ).toEqual( [ value, `${ value }% before` ] );
	} );

	it.each( INPUTS )(
		'who was there before with %s gets none',
		( name, act ) => {
			const hint = add();
			act( hint );
			hint.show();
			expect( hint.watch( 3000 ) ).toEqual( [] );
			expect( hint.wrapper.classList.contains( 'has-hint' ) ).toBe(
				false
			);
			expect( hint.says() ).toEqual( [ '50', '50% before' ] );
		}
	);

	// What a finger does on the picture before the browser scrolls the page.
	const scroll = ( hint ) => {
		const finger = { pointerType: 'touch', buttons: 1 };
		send( hint.picture, 'pointerdown', { ...finger, x: 200 } );
		send( hint.picture, 'pointermove', { ...finger, x: 201, clientY: 6 } );
		send( hint.picture, 'pointercancel', { pointerType: 'touch' } );
	};

	it( 'who scrolls the page with a finger on the picture does not stop it', () => {
		const undisturbed = add();
		const hint = add();
		undisturbed.show();
		hint.show();
		hint.watch( WAIT + 300 );
		scroll( hint );
		expect( hint.isHinting() ).toBe( true );
		expect( hint.watch( 300 ) ).not.toEqual( [] );
		expect( hint.written() ).toBe( undisturbed.written() );
		hint.watch( TIME );
		expect( hint.written() ).toBe( '' );
		expect( hint.says() ).toEqual( [ '50', '50% before' ] );
	} );

	it( 'who scrolled the page with a finger on the picture still gets it', () => {
		const hint = add();
		scroll( hint );
		hint.show();
		hint.watch( WAIT / 2 );
		scroll( hint );
		expect( hint.watch( 3000 ).length ).toBeGreaterThan( 50 );
	} );

	it.each( [
		[ 'tap', [], 200 ],
		[ 'drag', [ 230, 260 ], 260 ],
	] )( 'takes over with a %s of a finger', ( name, way, end ) => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		const finger = { pointerType: 'touch', buttons: 1 };
		send( hint.picture, 'pointerdown', { ...finger, x: 200 } );
		expect( hint.isHinting() ).toBe( true );
		way.forEach( ( x ) =>
			send( hint.picture, 'pointermove', { ...finger, x } )
		);
		expect( hint.isHinting() ).toBe( ! way.length );
		send( hint.picture, 'pointerup', { ...finger, buttons: 0, x: end } );
		expect( hint.isHinting() ).toBe( false );
		hint.watch( 3000 );
		expect( hint.written() ).toBe( `${ end / 4 }%` );
		expect( hint.input.value ).toBe( String( end / 4 ) );
	} );

	it( 'gets the start position back when the browser takes a drag for a scroll', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		const finger = { pointerType: 'touch', buttons: 1 };
		send( hint.picture, 'pointerdown', { ...finger, x: 200 } );
		send( hint.picture, 'pointermove', { ...finger, x: 260 } );
		send( hint.picture, 'pointercancel', { pointerType: 'touch' } );
		expect( hint.written() ).toBe( '' );
		expect( hint.says() ).toEqual( [ '50', '50% before' ] );
	} );

	it( 'goes on with an arrow key from where the divider stopped', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		const value = Math.round( parseFloat( hint.written() ) );
		press( hint.input, 'ArrowRight' );
		expect( hint.written() ).toBe( `${ value + 1 }%` );
	} );

	it( 'moves the divider with a screen reader, and the hint does not take it back', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		hint.input.value = '80';
		hint.input.dispatchEvent(
			new window.Event( 'input', { bubbles: true } )
		);
		expect( hint.written() ).toBe( '80%' );
		hint.watch( 3000 );
		expect( hint.written() ).toBe( '80%' );
		expect( hint.says() ).toEqual( [ '80', '80% before' ] );
	} );

	it( 'takes over with the mouse where the divider follows it', () => {
		const hint = add( { classes: 'has-hint is-move-hover' } );
		hint.show();
		hint.watch( WAIT + 300 );
		send( hint.picture, 'pointermove', { x: 80 } );
		hint.watch( 16 );
		expect( hint.isHinting() ).toBe( false );
		hint.watch( 3000 );
		expect( hint.written() ).toBe( '20%' );
	} );

	it( 'does not stop it with a mouse that only passes over', () => {
		const hint = add();
		hint.show();
		hint.watch( WAIT + 300 );
		send( hint.picture, 'pointermove', { x: 80 } );
		expect( hint.isHinting() ).toBe( true );
	} );
} );

it( 'can be stopped by a script', () => {
	const hint = add();
	hint.show();
	hint.watch( WAIT + 300 );
	const place = hint.written();
	hint.stop();
	hint.watch( 3000 );
	expect( hint.written() ).toBe( place );
	expect( hint.isHinting() ).toBe( false );
} );
