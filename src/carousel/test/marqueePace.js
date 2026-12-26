/**
 * Internal dependencies
 */
import { keepMarqueePace } from '../marqueePace';

/**
 * A Swiper of a marquee.
 *
 * @param {number[]} sizes  Widths of the slides.
 * @param {Object}   change Properties to replace.
 * @return {Object} The Swiper, and `moves`, what its own slideTo() got.
 */
const createSwiper = ( sizes, change = {} ) => {
	const moves = [];
	let end = 0;
	const swiper = {
		params: { spaceBetween: 0 },
		slidesSizesGrid: sizes,
		snapGrid: sizes.map( ( size ) => ( end += size ) - size ),
		translate: 0,
		slideTo( index, speed, ...rest ) {
			moves.push( [ index, speed, ...rest ] );
			swiper.translate =
				swiper.snapGrid[ index ] * ( swiper.rtlTranslate ? 1 : -1 );
			return true;
		},
		...change,
	};
	keepMarqueePace( swiper );
	return { swiper, moves };
};
const step = ( swiper, index, speed = 6000 ) =>
	swiper.slideTo( index, speed, true, true );

it( 'keeps the time of slides with one width', () => {
	const { swiper, moves } = createSwiper( [ 333.33, 333.33, 333.33, 0.01 ], {
		slidesSizesGrid: [ 333.33, 333.33, 333.33, 333.33 ],
		params: { spaceBetween: 20 },
		snapGrid: [ 0, 353.33, 706.66, 1059.99 ],
	} );
	[ 1, 2, 3 ].forEach( ( index ) => step( swiper, index ) );
	expect( moves.map( ( [ , speed ] ) => speed ) ).toEqual( [
		6000, 6000, 6000,
	] );
} );

it.each( [ false, true ] )(
	'gives each step the time of its length (right to left: %s)',
	( rtlTranslate ) => {
		const { swiper, moves } = createSwiper( [ 300, 600, 900, 600 ], {
			rtlTranslate,
		} );
		const steps = [ 1, 2, 3 ].map( ( index ) => {
			expect( step( swiper, index ) ).toBe( true );
			return swiper.marqueeStep;
		} );
		expect( steps ).toEqual( [
			{ size: 300, time: 3000 },
			{ size: 600, time: 6000 },
			{ size: 900, time: 9000 },
		] );
		expect( moves[ 2 ] ).toEqual( [ 3, 9000, true, true ] );
	}
);

it( 'goes by where the row is and what it measures then', () => {
	const { swiper, moves } = createSwiper( [ 600, 600, 600 ] );
	// Stopped halfway, and on to the slide after the next one.
	swiper.translate = -300;
	step( swiper, 2 );
	expect( moves.pop()[ 1 ] ).toBe( 9000 );
	// Smaller slides after a resize, and the speed of another device.
	swiper.slidesSizesGrid = [ 200, 100, 300 ];
	swiper.snapGrid = [ 0, 200, 300 ];
	swiper.translate = -200;
	step( swiper, 2, 4000 );
	expect( moves.pop()[ 1 ] ).toBe( 2000 );
} );

it( 'leaves every other move alone', () => {
	const { swiper, moves } = createSwiper( [ 300, 600, 900 ] );
	// The loop moves the slides, a link gets the focus, and there is no way.
	swiper.slideTo( 1, 0, false, true );
	swiper.slideTo( 2, 800 );
	swiper.slideTo( 2, 6000, true, true );
	swiper.destroyed = true;
	swiper.slideTo( 0, 6000, true, true );
	expect( moves.map( ( [ , speed ] ) => speed ) ).toEqual( [
		0, 800, 6000, 6000,
	] );
	expect( swiper.marqueeStep ).toBeUndefined();
} );
