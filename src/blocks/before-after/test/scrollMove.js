/**
 * The page scroll moves the divider. What the browser draws is in tests/e2e.
 */

/**
 * Internal dependencies
 */
import { initComparison } from '../comparison';
import initScrollMove, { scrollPosition } from '../scrollMove';

const POSITION = '--gslider-ba-position';
const SCREEN = 800;

let isReduced;
let changeMotion;
let hasTimeline;
/** Per figure, what its observer calls. */
let observers;
let stops;
/** What the stylesheet gives: the start, or the place of its animation. */
let styled;

const add = ( { height = 400, around = '' } = {} ) => {
	const place = document.body.appendChild( document.createElement( 'div' ) );
	place.style.cssText = around;
	place.innerHTML = `
		<div class="gslider-before-after-wrapper has-scroll-move">
			<figure class="gslider-before-after">
				<div class="gslider-before-after-frame">
					<img class="gslider-before-after-image is-before" alt="">
					<input type="range" class="gslider-before-after-range" value="50" data-value-text="{value}% before">
				</div>
			</figure>
		</div>`;
	const wrapper = place.firstElementChild;
	const figure = wrapper.firstElementChild;
	const frame = figure.firstElementChild;
	const input = wrapper.querySelector( 'input' );
	let top = SCREEN;
	figure.getBoundingClientRect = () => ( { top, height } );
	const { onUse, stop } = initScrollMove( wrapper );
	stops.push( stop, initComparison( wrapper, onUse ) );
	return {
		place,
		wrapper,
		figure,
		frame,
		input,
		stop,
		onUse,
		/**
		 * The class of a press on the handle comes, or goes.
		 *
		 * @param {boolean} isOn Whether the press begins.
		 */
		press: async ( isOn ) => {
			wrapper.classList.toggle( 'is-dragging', isOn );
			await Promise.resolve();
			jest.advanceTimersByTime( 1 );
		},
		taken: () => frame.style.getPropertyValue( POSITION ),
		show: ( isIntersecting = true ) =>
			observers.get( figure )?.( [ { isIntersecting } ] ),
		scroll: ( to ) => {
			top = to;
			window.dispatchEvent( new window.Event( 'scroll' ) );
			jest.advanceTimersByTime( 16 );
		},
		drawn: () => figure.style.getPropertyValue( POSITION ),
		says: () => [ input.value, input.getAttribute( 'aria-valuetext' ) ],
	};
};

const key = ( target, name ) =>
	target.dispatchEvent(
		new window.KeyboardEvent( 'keydown', {
			key: name,
			bubbles: true,
			cancelable: true,
		} )
	);

beforeEach( () => {
	jest.useFakeTimers();
	isReduced = false;
	hasTimeline = false;
	observers = new Map();
	stops = [];
	styled = 50;
	Object.defineProperty( document.documentElement, 'clientHeight', {
		configurable: true,
		value: SCREEN,
	} );
	window.CSS = { supports: () => hasTimeline };
	window.matchMedia = () => ( {
		get matches() {
			return isReduced;
		},
		addEventListener: ( type, listener ) => {
			changeMotion = ( matches ) => {
				isReduced = matches;
				listener( { matches } );
			};
		},
		removeEventListener: () => {
			changeMotion = null;
		},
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
	// jsdom does not hand a custom property down.
	const read = window.getComputedStyle.bind( window );
	jest.spyOn( window, 'getComputedStyle' ).mockImplementation(
		( element ) => {
			const style = read( element );
			return new Proxy( style, {
				get: ( target, name ) => {
					if ( name === 'getPropertyValue' ) {
						return ( property ) => {
							if ( property !== POSITION ) {
								return target.getPropertyValue( property );
							}
							for (
								let from = element;
								from;
								from = from.parentElement
							) {
								const value =
									from.style.getPropertyValue( POSITION );
								if ( value ) {
									return value;
								}
							}
							return `${ styled }%`;
						};
					}
					return target[ name ];
				},
			} );
		}
	);
} );

afterEach( () => {
	stops.forEach( ( stop ) => stop() );
	document.body.innerHTML = '';
	document.body.style.overflowY = '';
	document.documentElement.style.overflowY = '';
	delete window.IntersectionObserver;
	jest.restoreAllMocks();
	jest.useRealTimers();
} );

describe( 'The position', () => {
	it.each( [
		[ 'all in view at the bottom', 400, 400, 100 ],
		[ 'in the middle', 200, 400, 50 ],
		[ 'about to leave at the top', 0, 400, 0 ],
		[ 'not all in view yet', 700, 400, 100 ],
		[ 'leaving', -100, 400, 0 ],
		[ 'taller, its top at the top', 0, 1200, 100 ],
		[ 'taller, in the middle', -200, 1200, 50 ],
		[ 'taller, its bottom at the bottom', -400, 1200, 0 ],
		[ 'taller, before that', 300, 1200, 100 ],
		[ 'as tall as the screen, before', 1, 800, 100 ],
		[ 'as tall as the screen, after', 0, 800, 0 ],
	] )( '%s', ( name, top, height, position ) => {
		expect( scrollPosition( top, height, SCREEN ) ).toBeCloseTo( position );
	} );
} );

describe( 'Where the stylesheet cannot move it', () => {
	it( 'the script does, only in view', () => {
		const move = add();
		move.scroll( 100 );
		expect( move.drawn() ).toBe( '' );
		move.show();
		expect( move.drawn() ).toBe( '25%' );
		move.scroll( 300 );
		expect( move.drawn() ).toBe( '75%' );
		move.show( false );
		move.scroll( 200 );
		expect( move.drawn() ).toBe( '75%' );
	} );

	it( 'reads the place once per frame', () => {
		const move = add();
		move.show();
		move.figure.getBoundingClientRect = jest.fn( () => ( {
			top: 40,
			height: 400,
		} ) );
		for ( let i = 0; i < 5; i++ ) {
			window.dispatchEvent( new window.Event( 'scroll' ) );
		}
		jest.advanceTimersByTime( 16 );
		expect( move.figure.getBoundingClientRect ).toHaveBeenCalledTimes( 1 );
		expect( move.drawn() ).toBe( '10%' );
	} );

	it( 'nothing moves with reduced motion, also when that changes', () => {
		isReduced = true;
		const move = add();
		move.show();
		move.scroll( 100 );
		expect( move.drawn() ).toBe( '' );
		changeMotion( false );
		expect( move.drawn() ).toBe( '25%' );
		changeMotion( true );
		expect( move.drawn() ).toBe( '' );
		expect( move.says() ).toEqual( [ '50', '50% before' ] );
	} );

	it( 'nothing is drawn any more once reduced motion is on', () => {
		const move = add();
		move.show();
		move.figure.getBoundingClientRect = () => ( { top: 40, height: 400 } );
		window.dispatchEvent( new window.Event( 'scroll' ) );
		changeMotion( true );
		jest.advanceTimersByTime( 16 );
		expect( move.drawn() ).toBe( '' );
	} );

	it( 'the start position is printed', () => {
		const move = add();
		move.show();
		move.scroll( 100 );
		window.dispatchEvent( new window.Event( 'beforeprint' ) );
		expect( move.drawn() ).toBe( 'inherit' );
		window.dispatchEvent( new window.Event( 'afterprint' ) );
		expect( move.drawn() ).toBe( '25%' );
	} );

	it( 'ends with the comparison', () => {
		const move = add();
		move.show();
		move.scroll( 100 );
		window.dispatchEvent( new window.Event( 'scroll' ) );
		move.stop();
		expect( jest.getTimerCount() ).toBe( 0 );
		expect( observers.size ).toBe( 0 );
		expect( changeMotion ).toBeNull();
		move.scroll( 300 );
		expect( move.drawn() ).toBe( '25%' );
	} );
} );

describe( 'Where the stylesheet can', () => {
	beforeEach( () => {
		hasTimeline = true;
	} );

	it( 'the script leaves it alone', () => {
		const move = add();
		move.show();
		move.scroll( 100 );
		expect( move.drawn() ).toBe( '' );
		expect( move.figure.style.animation ).toBe( '' );
	} );

	it.each( [ 'hidden', 'auto' ] )(
		'the script does it in an element with overflow %s that does not scroll',
		( overflow ) => {
			const move = add( { around: `overflow-y: ${ overflow }` } );
			move.show();
			move.scroll( 100 );
			expect( move.drawn() ).toBe( '25%' );
			// An animation would win over the position.
			expect( move.figure.style.animation ).toBe( 'none' );
		}
	);

	it( 'the script leaves it alone in an element that scrolls', () => {
		const move = add( { around: 'overflow-y: auto' } );
		Object.defineProperty( move.place, 'scrollHeight', { value: 900 } );
		move.show();
		expect( move.drawn() ).toBe( '' );
	} );

	it( 'the script does it in an element that scrolls by a few pixels', () => {
		// As one with only `overflow-x: hidden` does.
		const move = add( { around: 'overflow-y: auto' } );
		Object.defineProperties( move.place, {
			scrollHeight: { value: 444 },
			clientHeight: { value: 432 },
		} );
		move.show();
		move.scroll( 100 );
		expect( move.drawn() ).toBe( '25%' );
		expect( move.figure.style.animation ).toBe( 'none' );
	} );

	it( 'an overflow of the body counts only beside one of the root', () => {
		document.body.style.overflowY = 'hidden';
		const move = add();
		move.show();
		expect( move.drawn() ).toBe( '' );
		document.documentElement.style.overflowY = 'hidden';
		move.show();
		expect( move.drawn() ).not.toBe( '' );
	} );
} );

describe( 'The range input', () => {
	beforeEach( () => {
		hasTimeline = true;
	} );

	it( 'hears of the position when the scroll comes to rest', () => {
		const move = add();
		move.show();
		styled = 30;
		move.scroll( 1 );
		expect( move.says()[ 0 ] ).toBe( '50' );
		jest.advanceTimersByTime( 200 );
		expect( move.says() ).toEqual( [ '30', '30% before' ] );
	} );

	it( 'says the place of the divider and not the start, also after a resize', () => {
		hasTimeline = false;
		const move = add();
		move.show();
		move.scroll( 100 );
		window.dispatchEvent( new window.Event( 'resize' ) );
		expect( move.says() ).toEqual( [ '25', '25% before' ] );
		// The comparison can start later than the movement.
		move.input.value = 50;
		stops.push( initComparison( move.wrapper ) );
		expect( move.says() ).toEqual( [ '25', '25% before' ] );
	} );

	it( 'hears of it when it takes the focus', () => {
		const move = add();
		styled = 70;
		move.input.focus();
		expect( move.says()[ 0 ] ).toBe( '70' );
	} );

	it( 'goes on from the place of the divider with a key during a scroll', () => {
		const move = add();
		move.show();
		move.input.focus();
		styled = 30;
		key( move.input, 'ArrowRight' );
		expect( move.frame.style.getPropertyValue( POSITION ) ).toBe( '31%' );
		expect( move.says() ).toEqual( [ '31', '31% before' ] );
	} );
} );

describe( 'A visitor who moves the divider', () => {
	it( 'keeps it until the comparison leaves the screen', () => {
		hasTimeline = true;
		const move = add();
		move.show();
		move.input.focus();
		key( move.input, 'ArrowRight' );
		styled = 20;
		move.scroll( 1 );
		jest.advanceTimersByTime( 200 );
		key( move.input, 'ArrowRight' );
		expect( move.says()[ 0 ] ).toBe( '52' );
		move.show( false );
		expect( move.frame.style.getPropertyValue( POSITION ) ).toBe( '' );
		expect( move.says()[ 0 ] ).toBe( '20' );
	} );

	it( 'keeps it during a drag', () => {
		const move = add();
		move.show();
		move.frame.style.setProperty( POSITION, '60%' );
		move.wrapper.classList.add( 'is-dragging' );
		move.show( false );
		expect( move.frame.style.getPropertyValue( POSITION ) ).toBe( '60%' );
	} );

	it( 'gives it back after a drag that ends out of view', async () => {
		const move = add();
		move.show();
		await move.press( true );
		move.onUse();
		move.frame.style.setProperty( POSITION, '60%' );
		move.show( false );
		expect( move.taken() ).toBe( '60%' );
		await move.press( false );
		expect( move.taken() ).toBe( '' );
	} );

	it.each( [ true, false ] )(
		'holds it with a press, and keeps it only after a move, moved by the stylesheet: %s',
		async ( isByStyle ) => {
			hasTimeline = isByStyle;
			const move = add();
			move.show();
			styled = 75;
			move.scroll( 300 );
			await move.press( true );
			styled = 25;
			move.scroll( 100 );
			expect( move.taken() ).toBe( '75%' );
			await move.press( false );
			expect( move.taken() ).toBe( '' );
			expect( move.says()[ 0 ] ).toBe( '25' );

			await move.press( true );
			move.onUse();
			await move.press( false );
			expect( move.taken() ).toBe( '25%' );
		}
	);
} );
