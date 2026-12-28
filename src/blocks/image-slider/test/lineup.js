/**
 * The line of the effect Lineup, with a stand-in for Swiper.
 */

/**
 * External dependencies
 */
import { BEHIND } from '@Carousel/focusHold';

/**
 * Internal dependencies
 */
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';
import { canFillLoop } from '../fillLoop';
import {
	isLineup,
	LINEUP_SLIDES,
	lineupFront,
	lineupPlace,
	nearestPlace,
} from '../lineup';
import { columnsToFill } from '../ring';
import { bindLineup, withRunningLineup } from '../runLineup';
import { effectToSave } from '../slideEffect';
import { isVertical } from '../vertical';

const SIZE = 600;
const GAP = 10;
const STEP = SIZE + GAP;
const ROOM = 500;

describe( 'The line', () => {
	it.each( [ 0, 0.5, 0.25, 0.99 ] )(
		'keeps the slides a gap apart, %s of a place on',
		( moved ) => {
			for ( let at = -6; at < 6; at++ ) {
				const one = lineupPlace( at + moved, SIZE, GAP );
				const next = lineupPlace( at + 1 + moved, SIZE, GAP );
				expect( next.start - one.start - one.width * SIZE ).toBeCloseTo(
					GAP
				);
			}
		}
	);

	it( 'has the front slide whole, and the others lower to both sides', () => {
		expect( lineupPlace( 0, SIZE, GAP ) ).toEqual( {
			width: 1,
			height: 1,
			start: 0,
		} );
		[ 1, -1 ].forEach( ( side ) => {
			const places = [ 0, 1, 2, 3 ].map( ( step ) =>
				lineupPlace( side * step, SIZE, GAP )
			);
			places.slice( 1 ).forEach( ( { width, height }, index ) => {
				expect( width ).toBeLessThan( places[ index ].width );
				expect( height ).toBeLessThan( places[ index ].height );
			} );
			// Any further one is like the last.
			const { width, height } = lineupPlace( side * 9, SIZE, GAP );
			expect( { width, height } ).toEqual( {
				width: places[ 3 ].width,
				height: places[ 3 ].height,
			} );
		} );
	} );

	it( 'has the front at one place in a loop', () => {
		const [ first, ...others ] = [ 0, 2.5, 6 ].map( ( active ) =>
			lineupFront( active, 7, true )
		);
		expect( first ).toBeGreaterThan( 0 );
		expect( first ).toBeLessThan( 1 );
		expect( others ).toEqual( [ first, first ] );
	} );

	it( 'puts a single slide in the middle', () => {
		expect( lineupFront( 0, 1, false ) ).toBe( 0.5 );
	} );

	it.each( [ 2, 3, 6 ] )(
		'goes from near the start to near the end without a loop, %s slides',
		( count ) => {
			const last = count - 1;
			const front = ( active ) => lineupFront( active, count, false );
			expect( front( 0 ) ).toBeLessThan( 0.2 );
			expect( front( last ) ).toBeCloseTo( 1 - front( 0 ) );
			// It never jumps or goes back, and stays there past the ends.
			for ( let at = 0; at < last; at += 0.1 ) {
				const step = front( at + 0.1 ) - front( at );
				expect( step ).toBeGreaterThanOrEqual( -1e-9 );
				expect( step ).toBeLessThan( 0.1 );
			}
			expect( front( -0.4 ) ).toBe( front( 0 ) );
			expect( front( last + 0.4 ) ).toBe( front( last ) );
		}
	);

	it( 'stands in the middle of a row as in a loop', () => {
		[ 1, 2, 4 ].forEach( ( active ) =>
			expect( lineupFront( active, 6, false ) ).toBeCloseTo(
				lineupFront( active, 6, true )
			)
		);
		expect( lineupFront( 1, 3, false ) ).toBeCloseTo(
			lineupFront( 1, 3, true )
		);
	} );

	it( 'takes the near way around a loop', () => {
		const around = ( count ) =>
			Array.from( { length: count }, ( _, at ) =>
				nearestPlace( at, count )
			);
		expect( around( 7 ) ).toEqual( [ 0, 1, 2, 3, -3, -2, -1 ] );
		// The odd one is after the front.
		expect( around( 8 ) ).toEqual( [ 0, 1, 2, 3, 4, -3, -2, -1 ] );
		expect( nearestPlace( -7, 7 ) ).toBeCloseTo( 0 );
		expect( nearestPlace( 15, 7 ) ).toBe( 1 );
	} );
} );

describe( 'The effect Lineup', () => {
	it( 'runs as a slider whose row stands still', () => {
		const settings = { effect: 'lineup', slidesPerView: 1.9, speed: 900 };
		expect( withRunningLineup( settings ) ).toEqual( {
			effect: 'slide',
			slidesPerView: 1.9,
			speed: 900,
			centeredSlides: true,
			virtualTranslate: true,
			slideToClickedSlide: true,
			maxBackfaceHiddenSlides: 0,
		} );
		expect( settings.effect ).toBe( 'lineup' );
	} );

	it( 'leaves the settings of other sliders alone', () => {
		[ 'slide', 'coverflow', 'ring', undefined ].forEach( ( effect ) => {
			const other = { effect };
			expect( withRunningLineup( other ) ).toBe( other );
			expect( isLineup( { carouselEffect: effect } ) ).toBe( false );
		} );
		expect( isLineup( { carouselEffect: 'lineup' } ) ).toBe( true );
	} );

	it( 'asks for enough slides to go past both edges', () => {
		expect( columnsToFill( 'lineup', [ 1.5, 1.9 ] ) ).toEqual( [
			LINEUP_SLIDES,
		] );
		const attributes = {
			carouselEffect: 'lineup',
			infiniteLoop: true,
			images: [ { id: 1 }, { id: 2 } ],
		};
		expect( canFillLoop( attributes ) ).toBe( true );
		expect( canFillLoop( { ...attributes, infiniteLoop: false } ) ).toBe(
			false
		);
	} );

	it( 'is for slides of one width, side by side', () => {
		expect( effectToSave( 'lineup', false ) ).toBe( 'lineup' );
		expect( effectToSave( 'lineup', true ) ).toBe( 'slide' );
		expect(
			isVertical( {
				carouselEffect: 'lineup',
				carouselDirection: 'vertical',
			} )
		).toBe( false );
	} );
} );

describe( 'The slides on the page', () => {
	let swiper;
	let slides;

	/**
	 * A slider with its first slide in front.
	 *
	 * @param {Object}  options
	 * @param {number}  options.count   Number of slides.
	 * @param {boolean} options.loop    Whether it has no end.
	 * @param {boolean} options.isRtl   Whether it runs from right to left.
	 * @param {boolean} options.isOlder Whether an older Swiper runs it.
	 * @param {string}  options.effect  Class of the wrapper.
	 * @param {number}  options.size    Width of a slide.
	 */
	const build = ( {
		count = 5,
		loop = false,
		isRtl = false,
		isOlder = false,
		effect = 'is-effect-lineup',
		size = SIZE,
	} = {} ) => {
		document.body.innerHTML = `<div class="gslider-image-slider-wrapper ${ effect }"><div class="swiper"><div class="swiper-wrapper">${ '<div class="swiper-slide"><div class="gslider-image-slider-content-wrapper" style="border-radius: 14px"></div></div>'.repeat(
			count
		) }</div></div></div>`;
		slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		const wrapperEl = document.querySelector( '.swiper-wrapper' );
		Object.defineProperty( wrapperEl, 'clientWidth', {
			value: SIZE + ROOM,
		} );
		const listeners = {};
		swiper = {
			el: document.querySelector( '.swiper' ),
			wrapperEl,
			slides: isOlder ? olderSwiperList( slides ) : slides,
			slidesSizesGrid: slides.map( () => size ),
			params: { spaceBetween: GAP, loop },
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
		bindLineup( swiper );
	};

	// Swiper has the front of its own row in the middle.
	const goTo = ( place ) => {
		const translate = ROOM / 2 - place * STEP;
		swiper.translate = swiper.rtlTranslate ? -translate : translate;
		swiper.emit( 'setTranslate' );
	};

	// What shows of each slide, from the side where the row starts.
	const shown = () =>
		slides.map( ( slide, index ) => {
			const x = parseFloat( slide.style.transform.split( '(' )[ 1 ] );
			const [ top, side ] = slide.style
				.getPropertyValue( '--gslider-lineup-cut' )
				.match( /[\d.]+(?=%)/g )
				.map( ( part ) => parseFloat( part ) / 100 );
			const start =
				index * STEP + ( swiper.rtlTranslate ? -x : x ) + side * SIZE;
			return {
				start,
				end: start + ( 1 - 2 * side ) * SIZE,
				height: 1 - top,
			};
		} );

	const fronts = () =>
		slides.flatMap( ( slide, index ) =>
			slide.hasAttribute( BEHIND ) ? [] : [ index ]
		);

	const expectNoGaps = () => {
		const row = shown().sort( ( one, other ) => one.start - other.start );
		row.slice( 1 ).forEach( ( { start }, index ) =>
			expect( start - row[ index ].end ).toBeCloseTo( GAP, 0 )
		);
	};

	afterEach( () => jest.useRealTimers() );

	it.each( [
		[ 'from left to right', {} ],
		[ 'from right to left', { isRtl: true } ],
		[ 'in an older Swiper', { isOlder: true } ],
	] )( 'stand beside each other %s', ( _, options ) => {
		build( options );
		[ 0, 1, 2.5, 4 ].forEach( ( place ) => {
			goTo( place );
			expectNoGaps();
		} );
		expect( shown()[ 4 ].height ).toBe( 1 );
		expect( shown()[ 4 ].start ).toBeCloseTo(
			ROOM * lineupFront( 4, 5, false ),
			0
		);
	} );

	it( 'keep the rounded corners of the settings', () => {
		build();
		expect(
			slides[ 1 ].style.getPropertyValue( '--gslider-lineup-cut' )
		).toMatch( / round 14px\)$/ );
	} );

	it( 'leave the front one alone to the keyboard and to readers', () => {
		build();
		expect( fronts() ).toEqual( [ 0 ] );
		goTo( 2 );
		expect( fronts() ).toEqual( [ 2 ] );
		expect( slides[ 1 ].getAttribute( BEHIND ) ).toBe( 'near' );
	} );

	it( 'go on at the other end of a loop without a flight across the others', () => {
		build( { count: 7, loop: true } );
		expectNoGaps();
		const before = shown();
		expect( before[ 6 ].end ).toBeLessThan( before[ 0 ].start );
		// What the browser is shown before the move starts.
		let first = [];
		swiper.wrapperEl.getBoundingClientRect = () => {
			first = shown().filter( ( place, index ) =>
				slides[ index ].classList.contains( 'is-lineup-moved' )
			);
			return {};
		};
		swiper.emit( 'setTransition', 1000 );
		goTo( 1 );
		expectNoGaps();
		expect( fronts() ).toEqual( [ 1 ] );
		// The one that was the last before the front comes in after the others.
		expect( first ).toHaveLength( 1 );
		expect( first[ 0 ].start ).toBeGreaterThan( before[ 3 ].end );
		expect( shown()[ 4 ].start ).toBeGreaterThan( shown()[ 3 ].end );
		expect( document.querySelector( '.is-lineup-moved' ) ).toBeNull();
	} );

	it( 'are taken by the finger where they are', () => {
		build( { count: 7, loop: true } );
		const start = swiper.getTranslate();
		expect( start ).toBe( swiper.translate );
		swiper.emit( 'setTransition', 1000 );
		goTo( 1 );
		slides[ 0 ].getAnimations = () => [
			{
				transitionProperty: 'transform',
				effect: { getComputedTiming: () => ( { progress: 0.25 } ) },
			},
		];
		expect( swiper.getTranslate() ).toBeCloseTo( start - 0.25 * STEP, 5 );
		// Swiper sorts the slides of a loop: they stay where they are.
		swiper.emit( 'beforeLoopFix' );
		goTo( 1 );
		swiper.emit( 'loopFix' );
		expect( shown()[ 1 ].height ).toBeCloseTo( 0.85, 2 );
		const taken = swiper.getTranslate();
		expect( taken ).toBeCloseTo( start - 0.25 * STEP, 5 );
		swiper.emit( 'setTransition', 0 );
		swiper.translate = taken;
		swiper.emit( 'setTranslate' );
		expect( shown()[ 1 ].height ).toBeCloseTo( 0.85, 2 );
		expect( swiper.getTranslate() ).toBe( taken );
	} );

	it( 'go on to their places after a touch that moves none', async () => {
		build( { count: 7 } );
		swiper.touchEventsData = { isTouched: false };
		swiper.emit( 'setTransition', 1000 );
		goTo( 1 );
		slides[ 0 ].getAnimations = () => [
			{
				transitionProperty: 'transform',
				effect: { getComputedTiming: () => ( { progress: 0.25 } ) },
			},
		];
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		expect( shown()[ 1 ].height ).toBeCloseTo( 0.85, 2 );
		swiper.emit( 'touchEnd' );
		swiper.touchEventsData.isTouched = false;
		await Promise.resolve();
		expect( shown()[ 1 ].height ).toBe( 1 );
		expect( shown()[ 0 ].height ).toBeLessThan( 0.9 );
	} );

	it( 'give the text the room up to the edge', () => {
		build();
		expect(
			swiper.el.style.getPropertyValue( '--gslider-lineup-text' )
		).toBe(
			`${ Math.floor(
				SIZE + ROOM - ROOM * lineupFront( 0, 5, false )
			) }px`
		);
	} );

	it.each( [ false, true ] )(
		'take the time of the move and tell its end, older Swiper: %s',
		( isOlder ) => {
			jest.useFakeTimers();
			build( { isOlder } );
			const ended = jest.fn();
			swiper.wrapperEl.addEventListener( 'transitionend', ended );
			swiper.emit( 'setTransition', 750 );
			expect(
				swiper.wrapperEl.style.getPropertyValue(
					'--gslider-lineup-time'
				)
			).toBe( '750ms' );
			jest.advanceTimersByTime( 749 );
			expect( ended ).not.toHaveBeenCalled();
			jest.advanceTimersByTime( 1 );
			expect( ended ).toHaveBeenCalledTimes( 1 );
		}
	);

	it( 'are as they were when the slider ends', () => {
		jest.useFakeTimers();
		build();
		const ended = jest.fn();
		swiper.wrapperEl.addEventListener( 'transitionend', ended );
		swiper.emit( 'setTransition', 750 );
		swiper.emit( 'destroy' );
		window.dispatchEvent( new window.Event( 'resize' ) );
		jest.runAllTimers();
		expect( ended ).not.toHaveBeenCalled();
		[ swiper.el, swiper.wrapperEl, ...slides ].forEach( ( { style } ) =>
			expect( style ).toHaveLength( 0 )
		);
		expect( fronts() ).toHaveLength( slides.length );
	} );

	it.each( [
		[ 'another effect', { effect: 'is-effect-ring' } ],
		[ 'no slides', { count: 0 } ],
		[ 'no width yet', { size: 0 } ],
	] )( 'are left alone with %s', ( _, options ) => {
		build( options );
		expect( swiper.el.style ).toHaveLength( 0 );
		slides.forEach( ( { style } ) => expect( style ).toHaveLength( 0 ) );
	} );
} );
