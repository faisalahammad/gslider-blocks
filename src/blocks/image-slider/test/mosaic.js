/**
 * The wall of the effect Mosaic, with a stand-in for Swiper.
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
import {
	heldWall,
	isAlone,
	isMosaic,
	isUpper,
	mixWalls,
	restingWall,
	smallWidth,
	textShare,
	wallAt,
	wallColumns,
	wallGap,
	withMosaic,
} from '../mosaic';
import { bindMosaic, withRunningMosaic } from '../runMosaic';
import { effectToSave } from '../slideEffect';
import { isVertical } from '../vertical';

const WIDTH = 1180;
const GAP = 12;
const FRONT = 450;
const HEIGHT = 634;
const COUNTS = [ 1, 2, 3, 5, 9, 30 ];

/**
 * The walls of a slider, each with another picture in front.
 *
 * @param {number}  count   Number of pictures.
 * @param {number}  columns Chosen columns.
 * @param {boolean} hasText Whether they have texts.
 * @param {number}  width   Width of the wall.
 */
const wallsOf = ( count, columns = 4, hasText = true, width = WIDTH ) => {
	const used = wallColumns( columns, width, count );
	const wall = {
		count,
		columns: used,
		width,
		height: HEIGHT,
		gap: GAP,
		front: FRONT,
		texts: Array( count ).fill( hasText ),
		foot: 100,
	};
	const small = smallWidth( { ...wall, chosen: columns } );
	return ( index ) => restingWall( wall, small, index );
};

const everyPair = ( count ) =>
	Array.from( { length: count }, ( _, from ) =>
		Array.from( { length: count }, ( __, to ) => [ from, to ] )
	).flat();

const near = ( one, other ) => Math.abs( one - other ) < 1e-6;

/**
 * Check a wall: the same gap everywhere, and the whole width and height in use.
 *
 * @param {Object[]} tiles  Places of the pictures.
 * @param {boolean}  isFull Whether its columns fill the width.
 * @return {string[]} What is wrong.
 */
const faultsOf = ( tiles, isFull = true ) => {
	const faults = [];
	const check = ( isRight, fault ) => isRight || faults.push( fault );
	const columns = [];
	tiles.forEach( ( tile, index ) => {
		( columns[ Math.floor( index / 2 ) ] ??= [] ).push( tile );
		check( tile.width >= 0 && tile.height >= 0, `size of ${ index }` );
	} );
	const ends = columns.map( ( column, place ) => {
		const [ upper, lower ] = [ ...column ].sort(
			( one, other ) => one.y - other.y
		);
		check( near( upper.y, 0 ), `top of ${ place }` );
		check(
			! lower ||
				( near( lower.y - upper.y - upper.height, GAP ) &&
					near( lower.y + lower.height, HEIGHT ) &&
					near( upper.x + upper.width, lower.x + lower.width ) ),
			`column ${ place }`
		);
		return {
			start: Math.min( ...column.map( ( { x } ) => x ) ),
			end: upper.x + upper.width,
		};
	} );
	ends.slice( 1 ).forEach( ( { start }, place ) =>
		check( near( start - ends[ place ].end, GAP ), `gap ${ place }` )
	);
	check(
		! isFull ||
			( ends.some( ( { start } ) => near( start, 0 ) ) &&
				ends.some( ( { end } ) => near( end, WIDTH ) ) ),
		'width'
	);
	return faults;
};

describe( 'The wall', () => {
	it.each( COUNTS )( 'is full and has equal gaps, %s pictures', ( count ) => {
		[ 1, 2, 3, 4, 6 ].forEach( ( columns ) =>
			[ true, false ].forEach( ( hasText ) => {
				const at = wallsOf( count, columns, hasText );
				for ( let index = 0; index < count; index++ ) {
					expect( faultsOf( at( index ) ) ).toEqual( [] );
				}
			} )
		);
	} );

	it.each( COUNTS.slice( 0, 5 ) )(
		'keeps its gaps at every moment of a move, %s pictures',
		( count ) => {
			const at = wallsOf( count );
			everyPair( count ).forEach( ( [ from, to ] ) => {
				for ( let share = 0; share <= 1; share += 0.1 ) {
					expect(
						faultsOf(
							mixWalls( at( from ), at( to ), share, to ),
							false
						)
					).toEqual( [] );
				}
				expect( mixWalls( at( from ), at( to ), 1, to ) ).toEqual(
					at( to )
				);
			} );
		}
	);

	it( 'keeps them under a finger, and when a finger takes it', () => {
		const at = wallsOf( 9 );
		const last = 8;
		for ( let place = -1; place <= 9; place += 0.13 ) {
			expect( faultsOf( wallAt( place, last, at ), false ) ).toEqual(
				[]
			);
		}
		const taken = mixWalls( at( 0 ), at( 5 ), 0.4, 5 );
		const base = wallAt( 2.3, last, at );
		expect( heldWall( base, taken, base, 0 ) ).toEqual(
			taken.map( ( tile ) =>
				Object.fromEntries(
					Object.entries( tile ).map( ( [ side, value ] ) => [
						side,
						expect.closeTo( value ),
					] )
				)
			)
		);
		[ -0.6, -0.3, -0.1, 0.1, 0.25, 0.5, 2 ].forEach( ( away ) => {
			const wall = wallAt( 2.3 + away, last, at );
			const held = heldWall( wall, taken, base, away );
			expect( faultsOf( held, false ) ).toEqual( [] );
			expect( near( held[ 0 ].width, wall[ 0 ].width ) ).toBe(
				Math.abs( away ) >= 0.5
			);
		} );
	} );

	it( 'follows a finger without a jump', () => {
		const at = wallsOf( 9 );
		let before = wallAt( -0.5, 8, at );
		for ( let place = -0.49; place < 8.5; place += 0.01 ) {
			const wall = wallAt( place, 8, at );
			wall.forEach( ( tile, index ) =>
				Object.entries( tile ).forEach( ( [ side, value ] ) =>
					expect(
						Math.abs( value - before[ index ][ side ] )
					).toBeLessThan( 25 )
				)
			);
			before = wall;
		}
	} );

	it( 'gives a little at its ends, and not at all with one picture', () => {
		const at = wallsOf( 9 );
		const pulled = wallAt( -3, 8, at )[ 0 ].height - at( 0 )[ 0 ].height;
		expect( pulled ).toBeGreaterThan( 0 );
		expect( pulled ).toBeLessThan( 40 );
		const one = wallsOf( 1 );
		expect( wallAt( -3, 0, one ) ).toEqual( one( 0 ) );
	} );

	it( 'has the front large, and its text in the corner beside the other one', () => {
		const tiles = wallsOf( 9 )( 2 );
		const [ front, other ] = [ tiles[ 2 ], tiles[ 3 ] ];
		expect( front.height ).toBe( FRONT );
		tiles.forEach( ( { width }, index ) =>
			expect( width <= front.width && index >= 0 ).toBe( true )
		);
		expect( other.width ).toBeLessThan( front.width / 2 );
		expect( other.x + other.width ).toBe( front.x + front.width );
		// Without a text there is no hole.
		expect( wallsOf( 9, 4, false )( 2 )[ 3 ].width ).toBe( front.width );
	} );

	it( 'gives the last one of an odd number a column', () => {
		expect( isAlone( 8, 9 ) ).toBe( true );
		expect( isAlone( 7, 8 ) ).toBe( false );
		expect( wallsOf( 9 )( 0 )[ 8 ].height ).toBe( HEIGHT );
		expect( wallsOf( 9 )( 8 )[ 8 ].height ).toBe( HEIGHT - 100 );
		expect( wallsOf( 9, 4, false )( 8 )[ 8 ].height ).toBe( HEIGHT );
	} );

	it( 'has the next picture always beside the one before', () => {
		expect(
			[ 0, 1, 2, 3, 4, 5, 6 ].map( ( index ) => isUpper( index ) )
		).toEqual( [ true, false, false, true, true, false, false ] );
	} );

	it( 'has as many columns as fit, and as the pictures fill', () => {
		expect( wallColumns( 4, 1180, 9 ) ).toBe( 4 );
		expect( wallColumns( 4, 959, 9 ) ).toBe( 3 );
		expect( wallColumns( 4, 320, 9 ) ).toBe( 2 );
		expect( wallColumns( 4, 1180, 3 ) ).toBe( 2 );
		expect( wallColumns( 12, 1180, 40 ) ).toBe( 6 );
		expect( wallColumns( 1.2, 1180, 9 ) ).toBe( 1 );
		expect( wallColumns( NaN, 1180, 9 ) ).toBe( 1 );
	} );

	it( 'leaves the front its room with a very wide gap', () => {
		expect( wallGap( 12, 1180 ) ).toBe( 12 );
		expect( wallGap( 200, 1000 ) ).toBe( 40 );
	} );

	it( 'never shows two texts at once', () => {
		expect( textShare( 0 ) ).toBe( 1 );
		for ( let place = 0; place <= 1; place += 0.05 ) {
			expect(
				Math.min( textShare( place ), textShare( 1 - place ) )
			).toBe( 0 );
		}
	} );
} );

describe( 'The effect Mosaic', () => {
	it( 'runs as a slider whose row stands still', () => {
		const settings = {
			effect: 'mosaic',
			slidesPerView: 2,
			loop: true,
			breakpoints: {
				0: { slidesPerView: 2, spaceBetween: 8 },
				1025: { slidesPerView: 4, slidesPerGroup: 4 },
			},
		};
		expect( withRunningMosaic( settings ) ).toMatchObject( {
			effect: 'slide',
			loop: false,
			rewind: true,
			centeredSlides: true,
			virtualTranslate: true,
			slideToClickedSlide: true,
			slidesPerGroup: 1,
			mosaicColumns: 2,
			breakpoints: {
				0: { mosaicColumns: 2, spaceBetween: 8 },
				1025: { mosaicColumns: 4, slidesPerGroup: 1 },
			},
		} );
		expect( settings.effect ).toBe( 'mosaic' );
		expect( settings.breakpoints[ 0 ].slidesPerView ).toBe( 2 );
	} );

	it( 'leaves the settings of other sliders alone', () => {
		[ 'slide', 'coverflow', 'lineup', undefined ].forEach( ( effect ) => {
			const other = { effect };
			expect( withRunningMosaic( other ) ).toBe( other );
			const attributes = { carouselEffect: effect, infiniteLoop: true };
			expect( withMosaic( attributes ) ).toBe( attributes );
			expect( isMosaic( attributes ) ).toBe( false );
		} );
	} );

	it( 'rewinds in place of a loop, and moves one picture', () => {
		const attributes = {
			carouselEffect: 'mosaic',
			infiniteLoop: true,
			freeMode: true,
			centerFewSlides: true,
			images: [ {}, {}, {} ],
		};
		expect( withMosaic( attributes ) ).toMatchObject( {
			infiniteLoop: false,
			rewind: true,
			freeMode: false,
			centeredSlides: true,
			centerFewSlides: false,
		} );
		expect( canFillLoop( attributes ) ).toBe( false );
		expect(
			canCenterFewSlides( { ...attributes, infiniteLoop: false } )
		).toBe( false );
		expect(
			withMosaic( { carouselEffect: 'mosaic', infiniteLoop: false } )
				.rewind
		).toBe( false );
	} );

	it( 'is for images of one width, side by side', () => {
		expect( effectToSave( 'mosaic', false ) ).toBe( 'mosaic' );
		expect( effectToSave( 'mosaic', true ) ).toBe( 'slide' );
		const natural = {
			carouselEffect: 'mosaic',
			infiniteLoop: true,
			carouselAutoWidth: { Desktop: true },
		};
		expect( withMosaic( natural ) ).toBe( natural );
		expect(
			isVertical( {
				carouselEffect: 'mosaic',
				carouselDirection: 'vertical',
			} )
		).toBe( false );
	} );
} );

describe( 'The pictures on the page', () => {
	const SIZE = 600;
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
	 * @param {boolean} options.isRtl   Whether it runs from right to left.
	 * @param {boolean} options.isOlder Whether an older Swiper runs it.
	 * @param {string}  options.effect  Class of the wrapper.
	 * @param {number}  options.width   Width of the wall.
	 */
	const build = ( {
		count = 9,
		isRtl = false,
		isOlder = false,
		effect = 'is-effect-mosaic',
		width = WIDTH,
	} = {} ) => {
		document.body.innerHTML = `<div class="gslider-image-slider-wrapper ${ effect }"><div class="swiper"><div class="swiper-wrapper">${ '<div class="swiper-slide"><div class="gslider-image-slider-content-wrapper" style="border-radius: 3px"><div class="gslider-image-item"><img loading="lazy" alt="" /></div><div class="gslider-image-slider-caption">Title</div></div></div>'.repeat(
			count
		) }</div></div></div>`;
		slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		const wrapperEl = document.querySelector( '.swiper-wrapper' );
		const give = ( element, sizes ) =>
			Object.entries( sizes ).forEach( ( [ name, value ] ) =>
				Object.defineProperty( element, name, {
					value,
					configurable: true,
				} )
			);
		give( wrapperEl, { clientWidth: width, clientHeight: HEIGHT } );
		document
			.querySelectorAll( '.gslider-image-item' )
			.forEach( ( item ) => give( item, { offsetHeight: FRONT } ) );
		document
			.querySelectorAll( '.gslider-image-slider-caption' )
			.forEach( ( text ) => give( text, { offsetHeight: 31 } ) );
		const listeners = {};
		swiper = {
			el: document.querySelector( '.swiper' ),
			wrapperEl,
			slides: isOlder ? olderSwiperList( slides ) : slides,
			slidesSizesGrid: slides.map( () => SIZE ),
			params: { spaceBetween: GAP, mosaicColumns: 4, speed: 1000 },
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
		bindMosaic( swiper );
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

	// What shows of each picture, from the corner where the wall starts.
	const shown = () =>
		slides.map( ( slide ) => {
			const item = slide.querySelector( '.gslider-image-item' );
			if ( item.style.visibility === 'hidden' ) {
				return null;
			}
			const [ x, y ] = slide.style.transform
				.match( /-?[\d.]+(?=px)/g )
				.map( Number );
			const scale = Number( item.style.scale );
			const move = item.style.translate.split( ' ' ).map( parseFloat );
			const [ top, right, bottom, left ] = item.style.clipPath
				.match( /-?[\d.]+(?=px)/g )
				.map( Number );
			const isRtl = swiper.rtlTranslate;
			const frontWidth = parseFloat(
				swiper.wrapperEl.style.getPropertyValue(
					'--gslider-mosaic-front'
				)
			);
			const high = parseFloat(
				slide.style.getPropertyValue( '--gslider-mosaic-height' )
			);
			return {
				x:
					( isRtl ? -x - move[ 0 ] : x + move[ 0 ] ) +
					( isRtl ? right : left ) * scale,
				y: y + move[ 1 ] + top * scale,
				width: ( frontWidth - left - right ) * scale,
				height: ( high - top - bottom ) * scale,
			};
		} );

	// The largest difference between two moments, where both show a picture.
	const distance = ( one, other ) =>
		Math.max(
			...one.flatMap( ( tile, index ) =>
				tile && other[ index ]
					? [ 'x', 'y', 'width', 'height' ].map( ( side ) =>
							Math.abs( tile[ side ] - other[ index ][ side ] )
					  )
					: []
			)
		);

	const front = () => {
		const tiles = shown();
		return tiles.reduce(
			( best, tile, index ) =>
				tile && tile.width * tile.height > best.size
					? { index, size: tile.width * tile.height }
					: best,
			{ size: 0 }
		).index;
	};

	const readable = () =>
		slides.flatMap( ( slide, index ) =>
			slide.hasAttribute( BEHIND ) ? [] : [ index ]
		);

	const texts = () =>
		slides.map( ( slide ) =>
			Number(
				slide.querySelector( '.gslider-image-slider-caption' ).style
					.opacity
			)
		);

	// How far a gap in a column is from the right one at most.
	const gapFault = () => {
		const tiles = shown();
		const columns = tiles.flatMap( ( tile, index ) =>
			index % 2 === 0 && tile && tiles[ index + 1 ]
				? [
						[ tile, tiles[ index + 1 ] ].sort(
							( one, other ) => one.y - other.y
						),
				  ]
				: []
		);
		return Math.max(
			...columns.flatMap( ( [ upper, lower ] ) => [
				Math.abs( lower.y - upper.y - upper.height - GAP ),
				Math.abs( lower.x + lower.width - upper.x - upper.width ),
			] )
		);
	};

	beforeEach( () => {
		clock = 5000;
		frames = [];
		jest.spyOn( window.performance, 'now' ).mockImplementation(
			() => clock
		);
		window.requestAnimationFrame = ( callback ) => frames.push( callback );
		window.cancelAnimationFrame = ( id ) => {
			frames[ id - 1 ] = undefined;
		};
	} );

	afterEach( () => {
		delete window.requestAnimationFrame;
		delete window.cancelAnimationFrame;
		jest.restoreAllMocks();
		jest.useRealTimers();
	} );

	it.each( [
		[ 'from left to right', {} ],
		[ 'from right to left', { isRtl: true } ],
		[ 'in an older Swiper', { isOlder: true } ],
	] )( 'hang on the wall %s', ( _, options ) => {
		build( options );
		const at = wallsOf( 9 );
		[ 0, 1, 4, 8 ].forEach( ( place ) => {
			goTo( place );
			shown().forEach( ( tile, index ) => {
				const right = at( place )[ index ];
				expect( ! tile ).toBe(
					right.x > WIDTH + 1 || right.x + right.width < -1
				);
			} );
			expect( distance( shown(), at( place ) ) ).toBeLessThan( 0.5 );
			expect( front() ).toBe( place );
			expect( readable() ).toEqual( [ place ] );
			expect( texts().filter( Boolean ) ).toHaveLength( 1 );
			expect( texts()[ place ] ).toBe( 1 );
		} );
	} );

	it( 'move with the time, and the old text is gone before the new one comes', () => {
		build();
		moveTo( 2 );
		expect( readable() ).toEqual( [ 2 ] );
		expect( front() ).toBe( 0 );
		for ( let part = 0; part < 10; part++ ) {
			passTime( 100 );
			expect( gapFault() ).toBeLessThan( 0.1 );
			expect( texts().filter( Boolean ).length ).toBeLessThan( 2 );
		}
		expect( front() ).toBe( 2 );
		expect( texts()[ 2 ] ).toBe( 1 );
		expect( frames.filter( Boolean ) ).toHaveLength( 0 );
		expect( swiper.wrapperEl.className ).toBe( 'swiper-wrapper' );
	} );

	it( 'are taken by the finger where they are, and go on from there', () => {
		build();
		moveTo( 1 );
		passTime( 400 );
		const before = shown();
		swiper.touchEventsData.isTouched = true;
		const taken = swiper.getTranslate();
		expect( taken ).toBeLessThan( ROOM / 2 );
		expect( taken ).toBeGreaterThan( ROOM / 2 - STEP );
		swiper.emit( 'setTransition', 0 );
		swiper.translate = taken;
		swiper.emit( 'setTranslate' );
		expect( distance( shown(), before ) ).toBeLessThan( 0.5 );
		expect( swiper.getTranslate() ).toBeCloseTo( taken );
		swiper.touchEventsData.isTouched = false;
		moveTo( 1 );
		passTime( 560 );
		expect( front() ).toBe( 1 );
		expect( swiper.getTranslate() ).toBe( swiper.translate );
	} );

	it( 'go on to their places after a touch that moves none', async () => {
		build();
		moveTo( 1 );
		passTime( 300 );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'setTransition', 0 );
		const before = shown();
		passTime( 300 );
		expect( shown() ).toEqual( before );
		swiper.emit( 'touchEnd' );
		swiper.touchEventsData.isTouched = false;
		await Promise.resolve();
		passTime( 560 );
		expect( front() ).toBe( 1 );
		expect( texts()[ 1 ] ).toBe( 1 );
	} );

	it( 'load before they come into view', () => {
		build( { count: 30 } );
		const eager = () =>
			slides.filter(
				( slide ) =>
					slide.querySelector( 'img' ).getAttribute( 'loading' ) ===
					'eager'
			).length;
		const first = eager();
		expect( first ).toBeGreaterThan( 8 );
		expect( first ).toBeLessThan( 20 );
		goTo( 20 );
		expect( eager() ).toBeGreaterThan( first );
	} );

	it.each( [ false, true ] )(
		'tell the end of a move, older Swiper: %s',
		( isOlder ) => {
			jest.useFakeTimers( { doNotFake: [ 'performance' ] } );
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
		moveTo( 3 );
		passTime( 200 );
		swiper.emit( 'destroy' );
		window.dispatchEvent( new window.Event( 'resize' ) );
		expect( frames.filter( Boolean ) ).toHaveLength( 0 );
		[
			swiper.wrapperEl,
			...slides,
			...document.querySelectorAll(
				'.gslider-image-item, .gslider-image-slider-caption'
			),
		].forEach( ( { style } ) => expect( style ).toHaveLength( 0 ) );
		expect( readable() ).toHaveLength( slides.length );
		expect( swiper.wrapperEl.className ).toBe( 'swiper-wrapper' );
	} );

	it.each( [
		[ 'another effect', { effect: 'is-effect-ring' } ],
		[ 'no slides', { count: 0 } ],
		[ 'no width yet', { width: 0 } ],
	] )( 'are left alone with %s', ( _, options ) => {
		build( options );
		expect( swiper.wrapperEl.style ).toHaveLength( 0 );
		slides.forEach( ( { style } ) => expect( style ).toHaveLength( 0 ) );
	} );
} );
