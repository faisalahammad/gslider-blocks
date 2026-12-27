/**
 * Internal dependencies
 */
import { syncThumbStrip } from '../thumbStrip';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

const makeStrip = () =>
	Array.from( { length: 5 }, () => document.createElement( 'div' ) );

const active = ( slides ) =>
	slides.flatMap( ( slide, index ) =>
		slide.classList.contains( 'swiper-slide-thumb-active' ) ? [ index ] : []
	);

describe( 'syncThumbStrip', () => {
	it.each( [
		[ 'our Swiper', ( slides ) => slides ],
		[ 'an older Swiper', olderSwiperList ],
	] )(
		'marks the posts in view, also around the end, with %s',
		( _, list ) => {
			const slides = makeStrip();
			const main = { params: { slidesPerView: 2 }, realIndex: 4 };
			syncThumbStrip( main, { slides: list( slides ) } );
			expect( active( slides ) ).toEqual( [ 0, 4 ] );
			main.realIndex = 1;
			syncThumbStrip( main, { slides: list( slides ) } );
			expect( active( slides ) ).toEqual( [ 1, 2 ] );
		}
	);
} );
