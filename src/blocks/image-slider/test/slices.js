/**
 * The panels of the effect Slices, with a stand-in for Swiper.
 */

/**
 * External dependencies
 */
import { BEHIND } from '@Carousel/focusHold';

/**
 * Internal dependencies
 */
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';
import { bindSlices, withRunningSlices } from '../runSlices';
import { sliceMoved, slicePanels, slicePath } from '../slices';
import { isVertical } from '../vertical';

const WIDTH = 1200;
const HEIGHT = 600;
const GAP = 8;

/**
 * The parts of a path, as [ left, top, width, height ].
 *
 * @param {string} path A value for `clip-path`.
 */
const partsOf = ( path ) =>
	( path.match( /M[^Z]*Z/g ) ?? [] ).map( ( part ) => {
		const [ x, top, inner, rx, , , , , , , high ] = part
			.match( /-?[\d.]+/g )
			.map( Number );
		return [ x - rx, top, inner + 2 * rx, high + 2 * rx ];
	} );

describe( 'The panels', () => {
	it.each( [
		[ 1200, 4 ],
		[ 800, 4 ],
		[ 390, 3 ],
	] )( 'fill %spx, each narrower than the one before', ( width, count ) => {
		const { gap, places } = slicePanels( width );
		expect( places ).toHaveLength( count );
		places.slice( 1 ).forEach( ( [ start, size ], index ) => {
			const [ before, room ] = places[ index ];
			expect( start - before - room ).toBeCloseTo( gap );
			expect( size ).toBeLessThan( room );
		} );
		const [ start, size ] = places[ count - 1 ];
		expect( start + size ).toBeCloseTo( width );
	} );

	it( 'move one after another, and all of them the whole way', () => {
		const at = ( moved ) =>
			[ 0, 1, 2, 3 ].map( ( index ) => sliceMoved( moved, index, 4 ) );
		expect( at( 0 ) ).toEqual( [ 0, 0, 0, 0 ] );
		at( 1 ).forEach( ( moved ) => expect( moved ).toBeCloseTo( 1 ) );
		const middle = at( 0.5 );
		middle
			.slice( 1 )
			.forEach( ( moved, index ) =>
				expect( moved ).toBeLessThan( middle[ index ] )
			);
	} );

	it.each( [ false, true ] )(
		'keep the two pictures a gap apart, wide panel at the right: %s',
		( isRight ) => {
			const panels = slicePanels( WIDTH );
			const shown = ( isNext ) =>
				partsOf(
					slicePath( panels, WIDTH, HEIGHT, 0.5, isNext, isRight )
				);
			const next = shown( true );
			shown( false ).forEach( ( [ x, top, width, height ], index ) => {
				expect( top ).toBe( 0 );
				expect( next[ index ][ 0 ] ).toBeCloseTo( x );
				expect( next[ index ][ 2 ] ).toBeCloseTo( width );
				expect( next[ index ][ 1 ] - height ).toBeCloseTo( GAP, 1 );
			} );
			expect( next[ 0 ][ 0 ] ).toBeCloseTo(
				isRight ? WIDTH - next[ 0 ][ 2 ] : 0,
				1
			);
		}
	);
} );

describe( 'The effect Slices', () => {
	it( 'runs as a slider whose row stands still', () => {
		expect( withRunningSlices( { effect: 'slices', speed: 9 } ) ).toEqual( {
			effect: 'slide',
			speed: 9,
			virtualTranslate: true,
		} );
		const other = { effect: 'fade' };
		expect( withRunningSlices( other ) ).toBe( other );
	} );

	it( 'does not go up and down', () => {
		const one = { Desktop: 1, Tablet: 1, Mobile: 1 };
		expect(
			isVertical( {
				carouselDirection: 'vertical',
				carouselEffect: 'slices',
				carouselPerColumn: one,
			} )
		).toBe( false );
	} );
} );

describe( 'The slides on the page', () => {
	let swiper;
	let slides;
	let frames;
	let now;
	let before;

	const build = ( {
		count = 5,
		isRtl = false,
		isOlder = false,
		effect = 'is-effect-slices',
		size = WIDTH,
	} = {} ) => {
		document.body.innerHTML = `<div class="gslider-image-slider-wrapper ${ effect }"><div class="swiper"><div class="swiper-wrapper">${ '<div class="swiper-slide"><div class="gslider-image-item"></div></div>'.repeat(
			count
		) }</div></div></div>`;
		slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		document
			.querySelectorAll( '.swiper-slide, .gslider-image-item' )
			.forEach( ( box ) =>
				Object.defineProperties( box, {
					offsetWidth: { value: size },
					offsetHeight: { value: HEIGHT },
				} )
			);
		const listeners = {};
		swiper = {
			el: document.querySelector( '.swiper' ),
			wrapperEl: document.querySelector( '.swiper-wrapper' ),
			slides: isOlder ? olderSwiperList( slides ) : slides,
			slidesSizesGrid: slides.map( () => size ),
			params: { speed: 1000 },
			touchEventsData: { isTouched: false },
			rtl: isRtl,
			rtlTranslate: isRtl,
			getTranslate: () => swiper.translate,
			on: ( name, listener ) =>
				( listeners[ name ] ??= [] ).push( listener ),
			emit: ( name, ...args ) =>
				( listeners[ name ] ?? [] ).forEach( ( listener ) =>
					listener( ...( isOlder ? [] : [ swiper ] ), ...args )
				),
		};
		goTo( 0 );
		bindSlices( swiper );
	};

	const goTo = ( place ) => {
		swiper.translate = place * WIDTH * ( swiper.rtlTranslate ? 1 : -1 );
		swiper.emit( 'setTranslate' );
	};

	const move = ( place, time = 1000 ) => {
		swiper.emit( 'setTransition', time );
		goTo( place );
	};

	/**
	 * Draw the next frame.
	 *
	 * @param {number} time When it comes, in milliseconds from now.
	 */
	const wait = ( time ) => {
		now += time;
		const waiting = [ ...frames.values() ];
		frames.clear();
		waiting.forEach( ( step ) => step( now ) );
	};

	const shown = () =>
		slides.flatMap( ( { style }, index ) =>
			style.visibility === 'hidden' ? [] : [ index ]
		);
	const topOf = ( index ) =>
		partsOf( slides[ index ].style.clipPath )[ 0 ][ 1 ];

	beforeEach( () => {
		before = {
			ResizeObserver: window.ResizeObserver,
			requestAnimationFrame: window.requestAnimationFrame,
			cancelAnimationFrame: window.cancelAnimationFrame,
		};
		frames = new Map();
		now = 0;
		let id = 0;
		window.requestAnimationFrame = ( step ) => {
			frames.set( ++id, step );
			return id;
		};
		window.cancelAnimationFrame = ( key ) => frames.delete( key );
		jest.spyOn( window.performance, 'now' ).mockImplementation( () => now );
		window.ResizeObserver = class {
			observe() {}
			disconnect() {}
		};
	} );

	afterEach( () => {
		Object.assign( window, before );
		jest.restoreAllMocks();
		jest.useRealTimers();
	} );

	it.each( [
		[ 'from left to right', {} ],
		[ 'from right to left', { isRtl: true } ],
		[ 'in an older Swiper', { isOlder: true } ],
	] )( 'change from one to the next %s', ( _, options ) => {
		build( options );
		expect( shown() ).toEqual( [ 0 ] );
		move( 1 );
		wait( 300 );
		expect( shown() ).toEqual( [ 0, 1 ] );
		const top = topOf( 1 );
		expect( top ).toBeGreaterThan( 0 );
		wait( 200 );
		expect( topOf( 1 ) ).toBeLessThan( top );
		wait( 500 );
		expect( shown() ).toEqual( [ 1 ] );
		expect( topOf( 1 ) ).toBe( 0 );
		expect( frames.size ).toBe( 0 );
	} );

	it( 'leave the active one alone to the keyboard and to readers', () => {
		build();
		move( 2, 0 );
		expect(
			slides.map( ( slide ) => slide.hasAttribute( BEHIND ) )
		).toEqual( [ true, true, false, true, true ] );
	} );

	it( 'come next to each other after a jump over several', () => {
		build();
		move( 4 );
		wait( 300 );
		expect( shown() ).toEqual( [ 0, 4 ] );
		wait( 700 );
		expect( shown() ).toEqual( [ 4 ] );
		move( 1 );
		wait( 300 );
		// Backward the new one comes from above.
		expect( shown() ).toEqual( [ 1, 4 ] );
		expect( topOf( 4 ) ).toBeGreaterThan( 0 );
		wait( 700 );
		expect( shown() ).toEqual( [ 1 ] );
	} );

	it( 'are taken by the finger where they are, also in a loop', () => {
		build();
		move( 1 );
		wait( 300 );
		const top = topOf( 1 );
		const taken = swiper.getTranslate();
		expect( taken ).toBeLessThan( 0 );
		expect( taken ).toBeGreaterThan( -WIDTH );
		// Swiper sorts the slides of a loop before it reads the place.
		swiper.emit( 'beforeLoopFix' );
		goTo( 1 );
		swiper.emit( 'loopFix' );
		expect( topOf( 1 ) ).toBe( top );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		expect( topOf( 1 ) ).toBe( top );
		swiper.translate = taken;
		swiper.emit( 'setTranslate' );
		expect( topOf( 1 ) ).toBeCloseTo( top, 1 );
		expect( swiper.getTranslate() ).toBeCloseTo( taken );
	} );

	it( 'go on to their places after a touch that moves none', async () => {
		build();
		move( 1 );
		wait( 300 );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		expect( shown() ).toEqual( [ 0, 1 ] );
		swiper.emit( 'touchEnd' );
		swiper.touchEventsData.isTouched = false;
		await Promise.resolve();
		wait( 1000 );
		expect( shown() ).toEqual( [ 1 ] );
	} );

	it( 'cut the picture alone where the text stands below it', () => {
		build( { effect: 'is-effect-slices is-caption-below' } );
		expect( slides[ 0 ].style.clipPath ).toBeFalsy();
		expect( slides[ 0 ].firstElementChild.style.clipPath ).toMatch(
			/^path\(/
		);
	} );

	it( 'tell the end of the move', () => {
		jest.useFakeTimers();
		build();
		const ended = jest.fn();
		swiper.wrapperEl.addEventListener( 'transitionend', ended );
		swiper.emit( 'setTransition', 750 );
		jest.advanceTimersByTime( 749 );
		expect( ended ).not.toHaveBeenCalled();
		jest.advanceTimersByTime( 1 );
		expect( ended ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'are as they were when the slider ends', () => {
		build();
		move( 1 );
		wait( 300 );
		swiper.emit( 'destroy' );
		expect( frames.size ).toBe( 0 );
		slides.forEach( ( slide ) => {
			expect( slide.style ).toHaveLength( 0 );
			expect( slide.hasAttribute( BEHIND ) ).toBe( false );
		} );
	} );

	it.each( [
		[ 'another effect', { effect: 'is-effect-rise' } ],
		[ 'no slides', { count: 0 } ],
		[ 'no width yet', { size: 0 } ],
	] )( 'are left alone with %s', ( _, options ) => {
		build( options );
		goTo( 0 );
		slides.forEach( ( { style } ) => expect( style ).toHaveLength( 0 ) );
	} );
} );
