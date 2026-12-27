import goToDotAfterDrag from '../dotsAfterDrag';
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';

const setUp = ( params, withDots = true ) => {
	const el = document.createElement( 'div' );
	el.innerHTML = '<span><b></b></span><span></span><span></span>';
	const swiper = {
		params,
		slideToLoop: jest.fn(),
		pagination: withDots ? { el, bullets: [ ...el.children ] } : {},
	};
	goToDotAfterDrag( swiper );
	return { el, swiper, press: ( node ) => node.click() };
};

describe( 'a dot of a slider with a free drag', () => {
	it( 'goes to its own slide', () => {
		const { el, swiper, press } = setUp( { loop: true } );
		press( el.children[ 2 ] );
		expect( swiper.slideToLoop ).toHaveBeenLastCalledWith( 2 );
		press( el.querySelector( 'b' ) );
		expect( swiper.slideToLoop ).toHaveBeenLastCalledWith( 0 );
	} );

	it( 'counts in steps', () => {
		const { el, swiper, press } = setUp( {
			loop: true,
			slidesPerGroup: 2,
		} );
		press( el.children[ 2 ] );
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 4 );
	} );

	it( 'is left to Swiper without a loop, between the dots and at the end', () => {
		const plain = setUp( { loop: false } );
		plain.press( plain.el.children[ 1 ] );
		expect( plain.swiper.slideToLoop ).not.toHaveBeenCalled();

		const { el, swiper, press } = setUp( { loop: true } );
		press( el );
		swiper.destroyed = true;
		press( el.children[ 1 ] );
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();

		expect( () => setUp( { loop: true }, false ) ).not.toThrow();
	} );

	it( 'goes to its own slide in an older Swiper', () => {
		const { el, swiper, press } = setUp( { loop: true } );
		swiper.pagination.bullets = olderSwiperList( [ ...el.children ] );
		press( el.children[ 2 ] );
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 2 );
	} );
} );
