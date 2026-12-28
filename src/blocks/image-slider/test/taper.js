/**
 * The row of the effect Taper, with a stand-in for Swiper.
 */

/**
 * External dependencies
 */
import { BEHIND } from '@Carousel/focusHold';

/**
 * Internal dependencies
 */
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';
import { canCenterFewSlides } from '../fewSlides';
import { canFillLoop } from '../fillLoop';
import { bindTaper, withRunningTaper } from '../runTaper';
import { effectToSave } from '../slideEffect';
import {
	heldPlace,
	isTaper,
	nextPlace,
	taperPlace,
	taperRow,
	textShare,
	textShift,
	withTaper,
} from '../taper';
import { isVertical } from '../vertical';

const WIDTH = 1232;
const GAP = 12;

/**
 * The pictures of a row that has moved by a number of places.
 *
 * @param {Object} row   The row.
 * @param {number} moved Places it has moved.
 */
const seen = ( row, moved = 0 ) =>
	Array.from( { length: row.count + 2 }, ( _, index ) =>
		taperPlace( row, index - moved )
	).filter( Boolean );

describe( 'The row', () => {
	it.each( [
		[ 1232, 5, 9, 5 ],
		[ 1232, 5, 3, 3 ],
		[ 1232, 5, 2, 2 ],
		[ 1232, 12, 30, 7 ],
		[ 776, 4, 9, 4 ],
		[ 776, 7, 9, 5 ],
		[ 358, 3, 9, 3 ],
		[ 320, 5, 9, 3 ],
	] )(
		'%ipx wide with %i columns fills its box at every moment, %i pictures',
		( width, columns, slides, count ) => {
			const row = taperRow( columns, slides, width, GAP );
			expect( row.count ).toBe( count );
			for ( let moved = 0; moved < 1; moved += 0.05 ) {
				const places = seen( row, moved );
				places.slice( 1 ).forEach( ( { start }, index ) => {
					const before = places[ index ];
					expect( start - before.start - before.width ).toBeCloseTo(
						row.gap
					);
				} );
				// The gap of a picture that is gone, or not there yet.
				expect( places[ 0 ].start ).toBeLessThanOrEqual( row.gap );
				const last = places[ places.length - 1 ];
				expect( last.start + last.width ).toBeLessThanOrEqual(
					width + 0.001
				);
				expect( last.start + last.width ).toBeGreaterThanOrEqual(
					width - row.gap - 0.001
				);
			}
		}
	);

	it.each( [ 1232, 776, 358 ] )(
		'has each picture lower and narrower, and none wider than its image, %ipx',
		( width ) => {
			[ 2, 3, 4, 5, 7 ].forEach( ( columns ) => {
				const row = taperRow( columns, 9, width, GAP );
				for ( let moved = 0; moved < 1; moved += 0.1 ) {
					seen( row, moved ).forEach( ( one ) =>
						expect( one.width / one.height ).toBeLessThanOrEqual(
							row.front + 0.001
						)
					);
				}
				seen( row )
					.slice( 1 )
					.forEach( ( one, index ) => {
						const before = seen( row )[ index ];
						expect( one.width ).toBeLessThan( before.width );
						expect( one.height ).toBeLessThan( before.height );
					} );
			} );
		}
	);

	it( 'leaves two arrows their room on a phone', () => {
		const { front } = taperRow( 3, 9, 320, 8 );
		expect( 320 - front ).toBeGreaterThanOrEqual( 104 );
	} );

	it( 'leaves the pictures their room with a very wide gap', () => {
		expect( taperRow( 5, 9, 1000, 200 ).gap ).toBe( 30 );
	} );

	it( 'takes the text along with the edge of its picture', () => {
		const row = taperRow( 5, 9, WIDTH, GAP );
		expect( textShift( row, 0 ) ).toBe( 0 );
		for ( let at = -0.9; at < 1; at += 0.1 ) {
			const { start } = taperPlace( row, at );
			expect(
				start + row.starts[ 1 ] + textShift( row, at )
			).toBeCloseTo( taperPlace( row, at + 1 ).start );
		}
	} );

	it( 'never shows two texts at once', () => {
		expect( textShare( 0 ) ).toBe( 1 );
		for ( let moved = 0; moved <= 1; moved += 0.02 ) {
			expect(
				Math.min( textShare( -moved ), textShare( 1 - moved ) )
			).toBe( 0 );
		}
	} );

	it( 'has a slide that left at its end', () => {
		expect( [ 0, 3, -0.5, -1, -2, 5 ].map( ( at ) => nextPlace( at, 5 ) ) )
			// Six places on is the first one again.
			.toEqual( [ 0, 3, -0.5, -1, 3, 0 ] );
	} );

	it( 'gives a little at its ends', () => {
		expect( heldPlace( 1.4, 4 ) ).toBe( 1.4 );
		expect( heldPlace( -1, 4 ) ).toBeCloseTo( -0.12 );
		expect( heldPlace( 5, 4 ) ).toBeCloseTo( 4.12 );
	} );
} );

describe( 'The effect Taper', () => {
	it( 'runs as a slider whose row stands still', () => {
		const settings = {
			effect: 'taper',
			slidesPerView: 3,
			loop: true,
			breakpoints: {
				0: { slidesPerView: 2, spaceBetween: 8 },
				1025: { slidesPerView: 5, slidesPerGroup: 5 },
			},
		};
		expect( withRunningTaper( settings ) ).toMatchObject( {
			effect: 'slide',
			loop: true,
			centeredSlides: true,
			virtualTranslate: true,
			slideToClickedSlide: true,
			slidesPerView: 1.7,
			taperColumns: 3,
			breakpoints: {
				0: { taperColumns: 2, slidesPerView: 1, spaceBetween: 8 },
				1025: { taperColumns: 5, slidesPerGroup: 1 },
			},
		} );
		expect( settings.effect ).toBe( 'taper' );
		expect( settings.breakpoints[ 0 ].slidesPerView ).toBe( 2 );
	} );

	it( 'leaves the settings of other sliders alone', () => {
		[ 'slide', 'coverflow', 'mosaic', undefined ].forEach( ( effect ) => {
			const other = { effect };
			expect( withRunningTaper( other ) ).toBe( other );
			const attributes = { carouselEffect: effect, freeMode: true };
			expect( withTaper( attributes ) ).toBe( attributes );
			expect( isTaper( attributes ) ).toBe( false );
		} );
	} );

	it( 'moves one picture, and has the front one at the start', () => {
		const attributes = {
			carouselEffect: 'taper',
			infiniteLoop: true,
			freeMode: true,
			centeredSlides: true,
			centerFewSlides: true,
			slidesPerStep: { Desktop: 3, Tablet: 2, Mobile: 1 },
			images: [ {}, {}, {} ],
		};
		const used = withTaper( attributes );
		expect( used ).toMatchObject( {
			infiniteLoop: true,
			freeMode: false,
			centeredSlides: false,
			centerFewSlides: false,
			slidesPerStep: { Desktop: 1, Tablet: 1, Mobile: 1 },
		} );
		// The editor starts the slider again for a new object.
		expect( withTaper( attributes ).slidesPerStep ).toBe(
			used.slidesPerStep
		);
		expect( canFillLoop( used ) ).toBe( true );
	} );

	it( 'has a place for few pictures already', () => {
		const few = {
			carouselEffect: 'taper',
			infiniteLoop: false,
			carouselPerColumn: { Desktop: 5, Tablet: 4, Mobile: 3 },
		};
		expect( canCenterFewSlides( few ) ).toBe( false );
		// Images of natural width slide in a common row.
		expect(
			canCenterFewSlides( {
				...few,
				carouselAutoWidth: { Desktop: true },
			} )
		).toBe( true );
		// In a row that is not centered the setting would show.
		expect(
			withTaper( {
				carouselEffect: 'taper',
				centerFewSlides: true,
			} ).centerFewSlides
		).toBe( false );
	} );

	it( 'is for images of one width, side by side', () => {
		expect( effectToSave( 'taper', false ) ).toBe( 'taper' );
		expect( effectToSave( 'taper', true ) ).toBe( 'slide' );
		const natural = {
			carouselEffect: 'taper',
			carouselAutoWidth: { Desktop: true },
		};
		expect( withTaper( natural ) ).toBe( natural );
		expect(
			isVertical( {
				carouselEffect: 'taper',
				carouselDirection: 'vertical',
			} )
		).toBe( false );
	} );
} );

describe( 'The pictures on the page', () => {
	const SIZE = 700;
	const STEP = SIZE + GAP;
	const ROOM = WIDTH - SIZE;
	let swiper;
	let slides;
	let clock;
	let frames;

	/**
	 * A slider with its first picture in front.
	 *
	 * @param {Object}  options
	 * @param {number}  options.count   Number of slides.
	 * @param {boolean} options.loop    Whether it has no end.
	 * @param {boolean} options.isRtl   Whether it runs from right to left.
	 * @param {boolean} options.isOlder Whether an older Swiper runs it.
	 * @param {string}  options.effect  Class of the wrapper.
	 */
	const build = ( {
		count = 9,
		loop = false,
		isRtl = false,
		isOlder = false,
		effect = 'is-effect-taper',
	} = {} ) => {
		document.body.innerHTML = `<div class="gslider-image-slider-wrapper is-caption-below ${ effect }"><div class="swiper"><div class="swiper-wrapper">${ '<div class="swiper-slide"><div class="gslider-image-slider-content-wrapper" style="border-top-left-radius: 4px"><div class="gslider-image-item"><img loading="lazy" alt="" /></div><div class="gslider-image-slider-caption">Title</div></div></div>'.repeat(
			count
		) }</div></div></div>`;
		slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		const wrapperEl = document.querySelector( '.swiper-wrapper' );
		const give = ( element, name, value ) =>
			Object.defineProperty( element, name, { value } );
		give( wrapperEl, 'clientWidth', WIDTH );
		document
			.querySelectorAll( '.gslider-image-item' )
			.forEach( ( item ) => give( item, 'offsetHeight', 525 ) );
		const listeners = {};
		swiper = {
			el: document.querySelector( '.swiper' ),
			wrapperEl,
			slides: isOlder ? olderSwiperList( slides ) : slides,
			slidesSizesGrid: slides.map( () => SIZE ),
			params: { spaceBetween: GAP, taperColumns: 5, speed: 1000, loop },
			rtlTranslate: isRtl,
			touchEventsData: { isTouched: false },
			getTranslate: () => swiper.translate,
			on: ( name, listener ) =>
				( listeners[ name ] ??= [] ).push( listener ),
			emit: ( name, ...args ) =>
				( listeners[ name ] ?? [] ).forEach( ( listener ) =>
					listener( ...( isOlder ? [] : [ swiper ] ), ...args )
				),
		};
		goTo( 0 );
		bindTaper( swiper );
	};

	const goTo = ( place ) => {
		const translate = ROOM / 2 - place * STEP;
		swiper.translate = swiper.rtlTranslate ? -translate : translate;
		swiper.emit( 'setTranslate' );
	};

	// Swiper tells the time before the place.
	const moveTo = ( place, time = 1000 ) => {
		swiper.emit( 'setTransition', time );
		goTo( place );
	};

	const passTime = ( milliseconds ) => {
		clock += milliseconds;
		const due = frames;
		frames = [];
		due.forEach( ( callback ) => callback?.() );
	};

	// Swiper takes the first slide to the end, or the last one to the start.
	const sort = ( by ) => {
		swiper.emit( 'beforeLoopFix' );
		const order = [ ...swiper.slides ];
		swiper.slides = [ ...order.slice( by ), ...order.slice( 0, by ) ];
		swiper.translate += by * STEP * ( by > 4 ? 0 : 1 );
		if ( by > 4 ) {
			swiper.translate -= ( order.length - by ) * STEP;
		}
		swiper.emit( 'setTranslate' );
		swiper.emit( 'loopFix' );
	};

	const item = ( slide ) => slide.querySelector( '.gslider-image-item' );

	/** Number and place of each picture that shows, from the start of the row. */
	const shown = () =>
		slides
			.map( ( slide, index ) => {
				const { clipPath, scale, translate, visibility } =
					item( slide ).style;
				const side = parseFloat( clipPath.split( ' ' )[ 1 ] );
				const width =
					( taperRow( 5, 9, WIDTH, GAP ).front - 2 * side ) * scale;
				const x = parseFloat( slide.style.transform.split( '(' )[ 1 ] );
				return {
					index,
					isSeen: visibility !== 'hidden',
					start: Math.abs( x ),
					end: Math.abs( x ) + width,
					height: Number( scale ),
					shift: parseFloat( translate ),
				};
			} )
			.filter( ( { isSeen } ) => isSeen )
			.sort( ( one, other ) => one.start - other.start );

	const order = () => shown().map( ( { index } ) => index );

	const expectNoGaps = () => {
		const row = shown();
		row.slice( 1 ).forEach( ( { start }, index ) =>
			expect( start - row[ index ].end ).toBeCloseTo( GAP, 0 )
		);
	};

	const fronts = () =>
		slides.flatMap( ( slide, index ) =>
			slide.hasAttribute( BEHIND ) ? [] : [ index ]
		);

	const titles = () =>
		slides.flatMap( ( slide, index ) =>
			slide.querySelector( '.gslider-image-slider-caption' ).style
				.visibility === 'visible'
				? [ index ]
				: []
		);

	beforeEach( () => {
		clock = 0;
		frames = [];
		window.requestAnimationFrame = ( callback ) => frames.push( callback );
		window.cancelAnimationFrame = ( frame ) => delete frames[ frame - 1 ];
		jest.spyOn( window.performance, 'now' ).mockImplementation(
			() => clock
		);
	} );

	afterEach( () => {
		jest.restoreAllMocks();
		jest.useRealTimers();
		delete window.requestAnimationFrame;
		delete window.cancelAnimationFrame;
	} );

	it.each( [
		[ 'from left to right', {} ],
		[ 'from right to left', { isRtl: true } ],
		[ 'in an older Swiper', { isOlder: true } ],
	] )( 'stand beside each other %s', ( _, options ) => {
		build( options );
		expect( order() ).toEqual( [ 0, 1, 2, 3, 4 ] );
		expectNoGaps();
		moveTo( 2 );
		for ( let step = 0; step < 9; step++ ) {
			passTime( 100 );
			expectNoGaps();
		}
		passTime( 200 );
		expect( order() ).toEqual( [ 2, 3, 4, 5, 6 ] );
		expect( shown()[ 0 ].height ).toBe( 1 );
		expect( swiper.wrapperEl.classList ).not.toContain( 'is-taper-moving' );
	} );

	it( 'keep the rounded corners of the settings at each size', () => {
		build();
		expect( item( slides[ 1 ] ).style.clipPath ).toMatch(
			/ round calc\(4px \/ 0\.6200\)/
		);
	} );

	it( 'leave the front one alone to the keyboard and to readers', () => {
		build();
		expect( [ fronts(), titles() ] ).toEqual( [ [ 0 ], [ 0 ] ] );
		moveTo( 3 );
		expect( fronts() ).toEqual( [ 3 ] );
		passTime( 1000 );
		expect( titles() ).toEqual( [ 3 ] );
	} );

	it( 'load before they come in', () => {
		build();
		expect(
			slides.map( ( slide ) =>
				slide.querySelector( 'img' ).getAttribute( 'loading' )
			)
		).toEqual( [
			...Array( 7 ).fill( 'eager' ),
			...Array( 2 ).fill( 'lazy' ),
		] );
	} );

	it( 'come back at the end of a loop', () => {
		build( { count: 7, loop: true } );
		expect( order() ).toEqual( [ 0, 1, 2, 3, 4 ] );
		moveTo( 6 );
		passTime( 1000 );
		expect( order() ).toEqual( [ 6, 0, 1, 2, 3 ] );
	} );

	it( 'stay where they are while a loop sorts them', () => {
		build( { count: 7, loop: true } );
		moveTo( 1 );
		passTime( 1000 );
		const before = shown();
		sort( 1 );
		expect( shown() ).toEqual( before );
		expect( fronts() ).toEqual( [ 1 ] );
		// The first in the row of Swiper is the second one now.
		moveTo( 1 );
		passTime( 1000 );
		expect( order() ).toEqual( [ 2, 3, 4, 5, 6 ] );
	} );

	it( 'can change places with their copies', () => {
		build( { count: 9, loop: true } );
		const [ first, ...others ] = swiper.slides;
		swiper.slides = [
			others[ 2 ],
			...others.slice( 0, 2 ),
			first,
			...others.slice( 3 ),
		];
		swiper.emit( 'setTranslate' );
		expect( order() ).toEqual( [ 3, 1, 2, 0, 4 ] );
	} );

	it( 'come forward from the end of the row after a press', () => {
		build( { count: 7, loop: true } );
		item( slides[ 2 ] ).click();
		// Swiper has it five places before the front one.
		moveTo( -5 );
		expect( shown()[ 0 ].index ).toBe( 0 );
		passTime( 500 );
		// On its way it is the third or the second one, never the last one.
		expect( order().indexOf( 2 ) ).toBeLessThan( 3 );
		expectNoGaps();
		passTime( 500 );
		expect( order()[ 0 ] ).toBe( 2 );
	} );

	it( 'follow a finger, and are taken where they are', () => {
		build( { count: 7, loop: true } );
		const start = swiper.getTranslate();
		moveTo( 1 );
		passTime( 300 );
		const before = shown();
		const taken = swiper.getTranslate();
		expect( taken ).toBeLessThan( start );
		expect( taken ).toBeGreaterThan( swiper.translate );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		swiper.translate = taken;
		swiper.emit( 'setTranslate' );
		shown().forEach( ( { start: place }, index ) =>
			expect( place ).toBeCloseTo( before[ index ].start, 0 )
		);
		expectNoGaps();
	} );

	it( 'go on to their places after a touch that moves none', async () => {
		build();
		moveTo( 1 );
		passTime( 300 );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		swiper.emit( 'touchEnd' );
		swiper.touchEventsData.isTouched = false;
		await Promise.resolve();
		passTime( 550 );
		expect( order()[ 0 ] ).toBe( 1 );
		expect( shown()[ 0 ].height ).toBe( 1 );
	} );

	it.each( [ false, true ] )(
		'tell the end of a move, older Swiper: %s',
		( isOlder ) => {
			jest.useFakeTimers();
			build( { isOlder } );
			const ended = jest.fn();
			swiper.wrapperEl.addEventListener( 'transitionend', ended );
			swiper.emit( 'setTransition', 750 );
			jest.advanceTimersByTime( 749 );
			expect( ended ).not.toHaveBeenCalled();
			jest.advanceTimersByTime( 1 );
			expect( ended ).toHaveBeenCalledTimes( 1 );
		}
	);

	it( 'are as they were when the slider ends', () => {
		build();
		moveTo( 1 );
		swiper.emit( 'destroy' );
		passTime( 100 );
		expect(
			document.querySelectorAll( `[${ BEHIND }], [data-taper]` )
		).toHaveLength( 0 );
		expect( document.body.innerHTML ).not.toMatch(
			/--gslider-taper|clip-path|translate/
		);
	} );

	it( 'are left alone in any other slider', () => {
		build( { effect: 'is-effect-mosaic' } );
		expect( fronts() ).toHaveLength( 9 );
		expect( slides[ 0 ].style.transform ).toBe( '' );
	} );
} );
