/**
 * The sweep: the divider travels between two positions by itself.
 */

/**
 * Internal dependencies
 */
import initAutoSweep from '../autoSweep';
import { initComparison } from '../comparison';

const POSITION = '--gslider-ba-position';
const TIME = '--gslider-ba-sweep-time';
const REST = 4000;

let isReduced;
/** Whether a style around the frame hides it, as in a Fade slider. */
let isCovered;
let changeMotion;
let isHidden;
/** Per frame, what its observer calls. */
let observers;
let stops;
/** Per wrapper, the start position and the time of this screen. */
let screens;

const BUTTON =
	'<button type="button" class="gslider-play-pause" aria-label="Pause movement" data-label-pause="Pause movement" data-label-play="Play movement"></button>';

const add = ( {
	from = 0,
	to = 100,
	start = 50,
	time = '4s',
	button = true,
	classes = '',
	isInputInside = true,
} = {} ) => {
	const range = `<input type="range" class="gslider-before-after-range" value="${ start }" data-value-text="{value}% before">`;
	const place = document.body.appendChild( document.createElement( 'div' ) );
	place.innerHTML = `
		<div class="gslider-before-after-wrapper has-auto-sweep ${ classes }" data-sweep-from="${ from }" data-sweep-to="${ to }">
			<div class="gslider-before-after-frame">
				<img class="gslider-before-after-image is-before" alt="">
				${ isInputInside ? range : '' }
				<div class="gslider-before-after-divider"><span class="gslider-before-after-handle"></span></div>
				${ button ? BUTTON : '' }
			</div>
			${ isInputInside ? '' : range }
			<a href="#more">More</a>
		</div>`;
	const wrapper = place.firstElementChild;
	const find = ( name ) =>
		wrapper.querySelector( `.gslider-before-after-${ name }` );
	const frame = find( 'frame' );
	const input = find( 'range' );
	screens.set( wrapper, { start, time } );
	frame.getBoundingClientRect = () => ( { left: 0, right: 400 } );
	frame.setPointerCapture = () => {};
	frame.hasPointerCapture = () => true;
	// The test page has no mouse.
	[ frame, wrapper ].forEach( ( element ) => {
		let isOver = false;
		element.addEventListener( 'pointerenter', () => ( isOver = true ) );
		element.addEventListener( 'pointerleave', () => ( isOver = false ) );
		const { matches } = element;
		element.matches = ( list ) =>
			list === ':hover' ? isOver : matches.call( element, list );
	} );
	const { onUse, stop } = initAutoSweep( wrapper );
	stops.push( initComparison( wrapper, onUse ), stop );
	const at = () =>
		parseFloat( frame.style.getPropertyValue( POSITION ) || start );
	const watch = ( ms ) => {
		const values = [];
		for ( let passed = 0; passed < ms; passed += 16 ) {
			jest.advanceTimersByTime( 16 );
			values.push( at() );
		}
		return values;
	};
	const sweep = {
		wrapper,
		frame,
		input,
		picture: find( 'image' ),
		handle: find( 'handle' ),
		link: wrapper.querySelector( 'a' ),
		button: wrapper.querySelector( 'button' ),
		stop,
		at,
		/** Lets the time pass and returns the position in each frame. */
		watch,
		/** Whether the divider travels. */
		isMoving: () => new Set( watch( 160 ) ).size > 3,
		says: () => [ input.value, input.getAttribute( 'aria-valuetext' ) ],
		show: ( ratio = 1 ) =>
			observers.get( frame )?.( [
				// A slide beside the visible one touches the slider.
				{ isIntersecting: true, intersectionRatio: ratio },
			] ),
	};
	return sweep;
};

// One that is in view and on its way.
const addMoving = ( options ) => {
	const sweep = add( options );
	sweep.show();
	sweep.watch( 1000 );
	return sweep;
};

const send = (
	target,
	type,
	{ pointerType = 'mouse', x = 0, ...rest } = {}
) => {
	const event = new window.MouseEvent( type, {
		bubbles: ! /enter|leave/.test( type ),
		cancelable: true,
		clientX: x,
		...rest,
	} );
	Object.entries( { pointerType, pointerId: 1, isPrimary: true } ).forEach(
		( [ name, value ] ) => Object.defineProperty( event, name, { value } )
	);
	target.dispatchEvent( event );
};

const key = ( target, name ) =>
	target.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key: name,
			bubbles: true,
			cancelable: true,
		} )
	);

// Focus as a keyboard gives it, or as a mouse does.
const focus = ( target, isKeyboard = true ) => {
	target.matches = ( selector ) =>
		selector === ':focus-visible'
			? isKeyboard
			: window.Element.prototype.matches.call( target, selector );
	target.focus();
};

const hideTab = ( value ) => {
	isHidden = value;
	document.dispatchEvent( new window.Event( 'visibilitychange' ) );
};

const finger = { pointerType: 'touch', buttons: 1 };

const tap = ( { picture }, x ) => {
	send( picture, 'pointerdown', { ...finger, x } );
	send( picture, 'pointerup', { pointerType: 'touch', x } );
	send( picture, 'click', { x } );
};

beforeEach( () => {
	jest.useFakeTimers();
	isReduced = false;
	isHidden = false;
	isCovered = false;
	window.HTMLElement.prototype.checkVisibility = ( options ) =>
		! ( isCovered && options.checkOpacity && options.checkVisibilityCSS );
	observers = new Map();
	stops = [];
	screens = new Map();
	const motionListeners = new Set();
	changeMotion = ( value ) => {
		isReduced = value;
		motionListeners.forEach( ( listener ) =>
			listener( { matches: value } )
		);
	};
	window.matchMedia = ( query ) => ( {
		matches: isReduced && query === '(prefers-reduced-motion: reduce)',
		addEventListener: ( type, listener ) => motionListeners.add( listener ),
		removeEventListener: ( type, listener ) =>
			motionListeners.delete( listener ),
	} );
	Object.defineProperty( document, 'hidden', {
		get: () => isHidden,
		configurable: true,
	} );
	window.IntersectionObserver = class {
		constructor( callback ) {
			this.callback = callback;
		}
		observe( target ) {
			this.target = target;
			observers.set( target, this.callback );
		}
		disconnect() {
			observers.delete( this.target );
		}
	};
	const { getComputedStyle } = window;
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: ( name ) => {
				const { start, time } = screens.get(
					element.closest( '.gslider-before-after-wrapper' )
				);
				return (
					{
						[ POSITION ]:
							element.style.getPropertyValue( POSITION ) ||
							`${ start }%`,
						[ TIME ]: time,
					}[ name ] ?? ''
				);
			},
		} )
	);
} );

afterEach( () => {
	stops.forEach( ( stop ) => stop() );
	document.body.innerHTML = '';
	delete window.matchMedia;
	delete window.IntersectionObserver;
	delete document.hidden;
	delete window.HTMLElement.prototype.checkVisibility;
	jest.restoreAllMocks();
	jest.useRealTimers();
} );

const turnsOf = ( values ) =>
	values.filter(
		( value, n ) =>
			n > 0 &&
			n < values.length - 1 &&
			Math.sign( value - values[ n - 1 ] ) *
				Math.sign( values[ n + 1 ] - value ) <
				0
	);

describe( 'The path', () => {
	it( 'goes from the start to one end, to the other and on', () => {
		const sweep = add( { from: 20, to: 80 } );
		sweep.show();
		const values = sweep.watch( 20000 );
		expect( values[ 1 ] ).toBeCloseTo( 50, 0 );
		expect( Math.min( ...values ) ).toBeCloseTo( 20, 1 );
		expect( Math.max( ...values ) ).toBeCloseTo( 80, 1 );
		expect( Math.min( ...values ) ).toBeGreaterThanOrEqual( 20 );
		expect( Math.max( ...values ) ).toBeLessThanOrEqual( 80 );
		// No jump: the fastest place of a sine is pi / 2 times the average.
		const steps = values
			.slice( 1 )
			.map( ( value, n ) => Math.abs( value - values[ n ] ) );
		expect( Math.max( ...steps ) ).toBeLessThan(
			( ( 60 * 17 ) / 4000 ) * ( Math.PI / 2 ) + 0.02
		);
		// It gets up to its speed first.
		expect( steps[ 3 ] ).toBeLessThan( 0.1 );
	} );

	it.each( [
		[ '2s', 2000 ],
		[ '4s', 4000 ],
		[ '', 4000 ],
	] )( 'takes the time of the settings: "%s"', ( time, expected ) => {
		const sweep = add( { from: 0, to: 100, start: 0, time } );
		sweep.show();
		const values = sweep.watch( 6 * expected );
		const ends = values
			.map( ( value, n ) => [ value, n * 16 ] )
			.filter( ( [ value ] ) => value === 0 || value === 100 );
		const [ , top ] = ends.find( ( [ value ] ) => value === 100 );
		const [ , bottom ] = ends.find(
			( [ value, when ] ) => value === 0 && when > top
		);
		expect( Math.abs( bottom - top - expected ) ).toBeLessThan( 200 );
	} );

	it( 'takes the time of another width at once', () => {
		const sweep = addMoving( { start: 0, time: '20s' } );
		screens.get( sweep.wrapper ).time = '1s';
		window.dispatchEvent( new window.Event( 'resize' ) );
		expect( turnsOf( sweep.watch( 3500 ) ).length ).toBeGreaterThan( 1 );
	} );

	it.each( [
		[ 10, 30 ],
		[ 95, 70 ],
	] )( 'glides from %i to the end at %i first', ( start, end ) => {
		const sweep = add( { from: 30, to: 70, start } );
		sweep.show();
		const values = sweep.watch( 720 );
		const steps = values
			.slice( 1 )
			.map( ( value, n ) => Math.abs( value - values[ n ] ) );
		expect( Math.max( ...steps ) ).toBeLessThan( 2 );
		expect( values.at( -1 ) ).toBeCloseTo( end, 0 );
		const after = sweep.watch( 9000 );
		expect( Math.min( ...after ) ).toBeGreaterThanOrEqual( 30 );
		expect( Math.max( ...after ) ).toBeLessThanOrEqual( 70 );
		expect( new Set( after ).size ).toBeGreaterThan( 100 );
	} );

	it( 'does not jump when the browser skipped frames', () => {
		const sweep = addMoving();
		const before = sweep.at();
		const now = window.performance.now();
		const request = window.requestAnimationFrame;
		// The next frame comes three seconds late.
		window.requestAnimationFrame = ( callback ) =>
			request( () => callback( now + 3000 ) );
		sweep.watch( 48 );
		window.requestAnimationFrame = request;
		expect( Math.abs( sweep.at() - before ) ).toBeLessThan( 6 );
	} );

	it( 'does not tell the range input about each step', () => {
		const sweep = add();
		const change = jest.spyOn( sweep.input, 'setAttribute' );
		sweep.show();
		sweep.watch( 3000 );
		expect( change ).not.toHaveBeenCalled();
		expect( sweep.says() ).toEqual( [ '50', '50% before' ] );
	} );
} );

// How to begin and to end each hold.
const HOLDS = [
	[
		'a mouse over the frame',
		( { frame } ) => send( frame, 'pointerenter' ),
		( { frame } ) => send( frame, 'pointerleave' ),
	],
	[
		'the keyboard focus',
		( { link } ) => focus( link ),
		( { link } ) => link.blur(),
	],
	[
		'a place out of view',
		( { show } ) => show( 0 ),
		( { show } ) => show( 0.2 ),
	],
	[ 'a hidden tab', () => hideTab( true ), () => hideTab( false ) ],
];

describe( 'A hold', () => {
	it.each( HOLDS )(
		'by %s, then goes on from there',
		( name, begin, end ) => {
			const sweep = addMoving();
			const before = sweep.at();
			expect( before ).not.toBe( 50 );
			begin( sweep );
			expect( sweep.wrapper.className ).not.toContain( 'is-sweeping' );
			expect( new Set( sweep.watch( 9000 ) ) ).toEqual(
				new Set( [ before ] )
			);
			const value = String( Math.round( before ) );
			expect( sweep.says() ).toEqual( [ value, `${ value }% before` ] );
			end( sweep );
			const values = sweep.watch( 400 );
			expect( Math.abs( values[ 3 ] - before ) ).toBeLessThan( 0.5 );
			// The same way as before.
			expect( values.at( -1 ) ).toBeGreaterThan( before );
		}
	);

	it.each( HOLDS )(
		'by %s lasts while another one does',
		( name, begin, end ) => {
			const sweep = addMoving();
			const others = HOLDS.filter( ( [ other ] ) => other !== name );
			begin( sweep );
			others.forEach( ( hold ) => hold[ 1 ]( sweep ) );
			end( sweep );
			expect( sweep.isMoving() ).toBe( false );
			others.forEach( ( hold ) => hold[ 2 ]( sweep ) );
			expect( sweep.isMoving() ).toBe( true );
		}
	);

	it( 'keeps the way down too', () => {
		const sweep = add( { start: 90 } );
		sweep.show();
		sweep.watch( 3500 );
		hideTab( true );
		const before = sweep.at();
		hideTab( false );
		sweep.watch( 400 );
		expect( sweep.at() ).toBeLessThan( before );
	} );

	it( 'waits for the first sight', () => {
		const sweep = add();
		expect( sweep.isMoving() ).toBe( false );
		sweep.show( 0 );
		expect( sweep.isMoving() ).toBe( false );
		sweep.show();
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'by a style that hides the slide lasts until it is shown', () => {
		const sweep = addMoving();
		isCovered = true;
		sweep.watch( 450 );
		const before = sweep.at();
		sweep.watch( 5000 );
		expect( sweep.at() ).toBe( before );
		// It looks for the end only while it is in the window.
		expect( jest.getTimerCount() ).toBe( 1 );
		sweep.show( 0 );
		expect( jest.getTimerCount() ).toBe( 0 );
		sweep.show();
		isCovered = false;
		sweep.watch( 450 );
		expect( sweep.isMoving() ).toBe( true );
		isCovered = true;
		sweep.watch( 450 );
		sweep.stop();
		expect( jest.getTimerCount() ).toBe( 0 );
	} );

	it( 'is not made by a finger or by the focus of a click', () => {
		const sweep = addMoving();
		send( sweep.frame, 'pointerenter', { pointerType: 'touch' } );
		focus( sweep.link, false );
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'lasts while the focus goes from one element to the next', () => {
		const sweep = addMoving();
		focus( sweep.input );
		sweep.link.matches = () => true;
		sweep.link.focus();
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'holds one comparison and not the other', () => {
		const [ first, second ] = [ addMoving(), addMoving() ];
		send( first.frame, 'pointerenter' );
		expect( first.isMoving() ).toBe( false );
		expect( second.isMoving() ).toBe( true );
	} );
} );

describe( 'A control under the picture', () => {
	it( 'holds it for a mouse that is over the control', () => {
		const { wrapper, watch } = addMoving( {
			isInputInside: false,
		} );
		send( wrapper, 'pointerenter' );
		expect( new Set( watch( 1000 ) ).size ).toBe( 1 );
		send( wrapper, 'pointerleave' );
		expect( new Set( watch( 1000 ) ).size ).toBeGreaterThan( 10 );
	} );

	it( 'holds it for a finger that rests on the control, as long as that is there', () => {
		const { wrapper, input, watch } = addMoving( {
			isInputInside: false,
		} );
		// The type itself marks a press on its control.
		wrapper.classList.add( 'is-dragging' );
		send( input, 'pointerdown', { pointerType: 'touch' } );
		expect( new Set( watch( 1000 ) ).size ).toBe( 1 );
		wrapper.classList.remove( 'is-dragging' );
		expect( new Set( watch( 1000 ) ).size ).toBeGreaterThan( 10 );
	} );
} );

describe( 'The pause button', () => {
	it( 'stops it until it is pressed again', () => {
		const sweep = addMoving();
		const before = sweep.at();
		const { button, wrapper } = sweep;
		button.click();
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Play movement' );
		expect( wrapper.classList.contains( 'is-paused' ) ).toBe( true );
		expect( sweep.says()[ 0 ] ).toBe( String( Math.round( before ) ) );

		// Nothing else starts it.
		HOLDS.forEach( ( [ , begin, end ] ) => {
			begin( sweep );
			end( sweep );
			expect( sweep.isMoving() ).toBe( false );
		} );
		changeMotion( true );
		changeMotion( false );
		expect( sweep.at() ).toBe( before );
		tap( sweep, 100 );
		sweep.watch( 2 * REST );
		expect( sweep.at() ).toBe( 25 );

		button.click();
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Pause movement' );
		expect( wrapper.classList.contains( 'is-paused' ) ).toBe( false );
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'starts it under the mouse and with the focus on the button', () => {
		const sweep = addMoving();
		send( sweep.frame, 'pointerenter' );
		focus( sweep.button );
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( false );
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( true );
		// The next use of the keyboard holds it again.
		focus( sweep.input );
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'lets a mouse hold it again once that has left the button', () => {
		const sweep = addMoving();
		send( sweep.frame, 'pointerenter' );
		sweep.button.click();
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( true );
		send( sweep.button, 'pointerleave', { pointerType: 'touch' } );
		expect( sweep.isMoving() ).toBe( true );
		send( sweep.button, 'pointerleave' );
		expect( sweep.isMoving() ).toBe( false );
		send( sweep.frame, 'pointerleave' );
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'lets a mouse on the picture hold it again after a drag', () => {
		const sweep = addMoving();
		send( sweep.frame, 'pointerenter' );
		// By key: the mouse was never on the button.
		sweep.button.click();
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( true );
		send( sweep.picture, 'pointerdown', { x: 200, buttons: 1 } );
		send( sweep.picture, 'pointerup', { x: 200 } );
		sweep.watch( REST + 500 );
		expect( sweep.isMoving() ).toBe( false );
		send( sweep.frame, 'pointerleave' );
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'does not start it out of view', () => {
		const sweep = addMoving();
		sweep.button.click();
		sweep.show( 0 );
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'does not move the divider when it is pressed', () => {
		const sweep = addMoving();
		const before = sweep.at();
		send( sweep.button, 'pointerdown', { x: 390, buttons: 1 } );
		send( sweep.button, 'pointerup', { x: 390 } );
		sweep.button.click();
		expect( Math.abs( sweep.at() - before ) ).toBeLessThan( 0.01 );
		expect( document.activeElement ).not.toBe( sweep.input );
	} );

	it( 'stays pressed when the comparison comes back to the page', () => {
		const sweep = addMoving();
		sweep.button.click();
		sweep.stop();
		stops.push( initAutoSweep( sweep.wrapper ).stop );
		sweep.show();
		expect( sweep.isMoving() ).toBe( false );
		sweep.button.click();
		expect( sweep.isMoving() ).toBe( true );
	} );
} );

const USES = [
	[ 'a tap', ( sweep ) => tap( sweep, 100 ), 25 ],
	[
		'a drag of the handle',
		( { handle, picture, at } ) => {
			const x = at() * 4;
			send( handle, 'pointerdown', { ...finger, x } );
			send( picture, 'pointermove', { ...finger, x: 100 } );
			send( picture, 'pointerup', { pointerType: 'touch', x: 100 } );
		},
		25,
	],
	[
		'a screen reader',
		( { input } ) => {
			input.value = '25';
			input.dispatchEvent(
				new window.Event( 'input', { bubbles: true } )
			);
		},
		25,
	],
];

describe( 'A visitor who moves the divider', () => {
	it.each( USES )( 'with %s stops it for 4 seconds', ( name, use, end ) => {
		const sweep = addMoving();
		// A script gives the input this focus after a press.
		focus( sweep.input, false );
		use( sweep );
		expect( Math.abs( sweep.at() - end ) ).toBeLessThan( 0.3 );
		const rested = sweep.at();
		expect( new Set( sweep.watch( REST - 50 ) ) ).toEqual(
			new Set( [ rested ] )
		);
		expect( sweep.input.value ).toBe( String( end ) );
		sweep.watch( 100 );
		expect( sweep.isMoving() ).toBe( true );
		expect( Math.abs( sweep.at() - end ) ).toBeLessThan( 3 );
	} );

	it( 'counts the 4 seconds from the last use', () => {
		const sweep = addMoving();
		tap( sweep, 100 );
		sweep.watch( REST - 500 );
		tap( sweep, 200 );
		sweep.watch( REST - 500 );
		expect( sweep.at() ).toBe( 50 );
	} );

	it.each( HOLDS )( 'keeps the 4 seconds after %s', ( name, begin, end ) => {
		const sweep = addMoving();
		tap( sweep, 100 );
		begin( sweep );
		end( sweep );
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'goes on from the nearest place of the path', () => {
		const sweep = addMoving( { from: 40, to: 60 } );
		tap( sweep, 360 );
		sweep.watch( REST - 50 );
		expect( sweep.at() ).toBe( 90 );
		const values = sweep.watch( 1000 );
		expect( values.at( -1 ) ).toBeLessThanOrEqual( 60 );
		expect( Math.max( ...sweep.watch( 9000 ) ) ).toBeLessThanOrEqual( 60 );
	} );

	it( 'keeps it still as long as a finger holds the handle', () => {
		const sweep = addMoving();
		const x = sweep.at() * 4;
		send( sweep.handle, 'pointerdown', { ...finger, x } );
		expect( sweep.isMoving() ).toBe( false );
		sweep.watch( 3 * REST );
		expect( sweep.isMoving() ).toBe( false );
		send( sweep.picture, 'pointerup', { pointerType: 'touch', x } );
		sweep.watch( REST - 200 );
		expect( sweep.isMoving() ).toBe( false );
		sweep.watch( 200 );
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'does not get it back while another hold lasts', () => {
		const sweep = addMoving();
		focus( sweep.input );
		key( sweep.input, 'ArrowRight' );
		sweep.watch( 3 * REST );
		expect( sweep.isMoving() ).toBe( false );
		sweep.input.blur();
		expect( sweep.isMoving() ).toBe( true );
	} );

	it( 'and goes on with the keyboard after a press holds it', () => {
		const sweep = addMoving();
		tap( sweep, 100 );
		// Some browsers show the ring for the focus of a script.
		focus( sweep.input );
		sweep.watch( REST + 50 );
		expect( sweep.isMoving() ).toBe( true );
		key( sweep.input, 'Shift' );
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'goes on with a key from where the divider is seen', () => {
		const sweep = addMoving();
		send( sweep.picture, 'pointerdown', { x: 200, buttons: 1 } );
		send( sweep.picture, 'pointerup', { x: 200 } );
		expect( document.activeElement ).toBe( sweep.input );
		sweep.watch( REST + 1500 );
		const seen = Math.round( sweep.at() );
		expect( Math.abs( seen - 50 ) ).toBeGreaterThan( 5 );
		key( sweep.input, 'ArrowRight' );
		expect( sweep.at() ).toBe( seen + 1 );
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'who only scrolls the page with a finger does not stop it', () => {
		const sweep = addMoving();
		send( sweep.picture, 'pointerdown', { ...finger, x: 100 } );
		send( sweep.picture, 'pointermove', { ...finger, x: 101, clientY: 9 } );
		send( sweep.picture, 'pointercancel', { pointerType: 'touch' } );
		expect( sweep.isMoving() ).toBe( true );
	} );
} );

describe( 'Reduced motion', () => {
	it( 'has no movement and no button', () => {
		isReduced = true;
		const sweep = add();
		sweep.show();
		expect( sweep.isMoving() ).toBe( false );
		expect( sweep.button.hidden ).toBe( true );
	} );

	it( 'counts also when it changes later', () => {
		const sweep = addMoving();
		expect( sweep.button.hidden ).toBe( false );
		changeMotion( true );
		expect( sweep.isMoving() ).toBe( false );
		expect( sweep.button.hidden ).toBe( true );
		changeMotion( false );
		expect( sweep.isMoving() ).toBe( true );
		expect( sweep.button.hidden ).toBe( false );
	} );
} );

describe( 'Without the button', () => {
	it( 'is back at the start after five seconds, for good', () => {
		const sweep = add( { start: 30, button: false } );
		sweep.show();
		sweep.watch( 4900 );
		expect( sweep.wrapper.className ).toContain( 'is-sweeping' );
		sweep.watch( 150 );
		expect( sweep.frame.style.getPropertyValue( POSITION ) ).toBe( '' );
		expect( sweep.wrapper.className ).not.toContain( 'is-sweeping' );
		expect( sweep.says() ).toEqual( [ '30', '30% before' ] );
		hideTab( true );
		hideTab( false );
		sweep.show();
		expect( sweep.isMoving() ).toBe( false );
	} );

	it( 'counts only the time of the movement, also over a hold', () => {
		const sweep = add( { button: false } );
		sweep.show();
		sweep.watch( 3000 );
		hideTab( true );
		sweep.watch( 9000 );
		hideTab( false );
		sweep.watch( 1900 );
		expect( sweep.wrapper.className ).toContain( 'is-sweeping' );
		sweep.watch( 200 );
		expect( sweep.frame.style.getPropertyValue( POSITION ) ).toBe( '' );
	} );

	it( 'ends for good where a visitor puts the divider', () => {
		const sweep = addMoving( { button: false } );
		tap( sweep, 100 );
		sweep.watch( 3 * REST );
		expect( sweep.at() ).toBe( 25 );
	} );
} );

it( 'leaves no timer behind when it is stopped', () => {
	const sweep = addMoving();
	tap( sweep, 100 );
	sweep.stop();
	expect( jest.getTimerCount() ).toBe( 0 );
	expect( observers.size ).toBe( 0 );
} );

it( 'hears nothing after it was stopped', () => {
	const sweep = addMoving();
	sweep.stop();
	expect( jest.getTimerCount() ).toBe( 0 );
	HOLDS.forEach( ( [ , begin, end ] ) => {
		begin( sweep );
		end( sweep );
		expect( sweep.isMoving() ).toBe( false );
	} );
	changeMotion( true );
	changeMotion( false );
	expect( sweep.isMoving() ).toBe( false );
	sweep.button.click();
	expect( sweep.wrapper.classList.contains( 'is-paused' ) ).toBe( false );
} );

it( 'moves without IntersectionObserver', () => {
	delete window.IntersectionObserver;
	expect( add().isMoving() ).toBe( true );
} );

it( 'stands still in the large view, and goes on after it', () => {
	const { frame, wrapper, input, isMoving, watch } = addMoving();
	const dialog = document.createElement( 'dialog' );
	wrapper.append( dialog );
	dialog.append( frame );
	send( frame, 'pointerenter' );
	wrapper.classList.add( 'is-pointer-focus' );
	input.focus();
	expect( isMoving() ).toBe( false );
	watch( 6000 );
	expect( isMoving() ).toBe( false );
	// No event tells that the picture is not under the mouse any more.
	wrapper.prepend( frame );
	frame.matches = () => false;
	wrapper.classList.add( 'is-pointer-focus' );
	input.focus();
	watch( 1000 );
	expect( isMoving() ).toBe( true );
} );
