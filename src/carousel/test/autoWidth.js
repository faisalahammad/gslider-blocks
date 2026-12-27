/**
 * Internal dependencies
 */
import {
	autoWidthClasses,
	autoWidthOf,
	hasRoomToLoop,
	keepLoopFilled,
	makeRoomForSlide,
	mostSlidesInView,
	perViewFor,
} from '../autoWidth';

describe( 'Shared carousel: slides of natural width', () => {
	it.each( [
		undefined,
		null,
		{},
		'Desktop',
		{ Desktop: false, Tablet: false, Mobile: false },
		{ Desktop: 'true', Tablet: 1 },
	] )( 'is off for %j', ( value ) => {
		expect( autoWidthOf( value ) ).toBe( null );
	} );

	it( 'reads a switch per device', () => {
		expect( autoWidthOf( { Desktop: true, Mobile: 'yes' } ) ).toEqual( {
			Desktop: true,
			Tablet: false,
			Mobile: false,
		} );
	} );

	it( 'keeps the columns of a device that is off as they are', () => {
		const autoWidth = autoWidthOf( { Tablet: true } );
		expect( perViewFor( autoWidth, 'Tablet', 2 ) ).toBe( 'auto' );
		expect( perViewFor( autoWidth, 'Desktop', '3' ) ).toBe( '3' );
		expect( perViewFor( autoWidth, 'Mobile', 1.2 ) ).toBe( 1.2 );
		expect( perViewFor( null, 'Desktop', 3 ) ).toBe( 3 );
	} );

	it( 'gives a class for each device that is on', () => {
		expect( autoWidthClasses( null ) ).toBe( '' );
		expect(
			autoWidthClasses( autoWidthOf( { Desktop: true, Mobile: true } ) )
		).toBe( ' is-auto-width-desktop is-auto-width-mobile' );
	} );
} );

describe( 'hasRoomToLoop', () => {
	/**
	 * A slider 1000px wide. jsdom has no layout, so the sizes are set.
	 *
	 * @param {number[]} widths Widths of the slides.
	 * @param {number}   gap    Gap between them.
	 * @param {boolean}  isRtl  Whether the slides start at the right.
	 * @return {HTMLElement} The `.swiper` element.
	 */
	const makeSlider = ( widths, gap = 0, isRtl = false ) => {
		const element = document.createElement( 'div' );
		element.innerHTML = '<div class="swiper-wrapper"></div>';
		Object.defineProperty( element, 'clientWidth', { value: 1000 } );
		let left = 0;
		widths.forEach( ( offsetWidth ) => {
			const slide = document.createElement( 'div' );
			slide.className = 'swiper-slide';
			Object.defineProperties( slide, {
				offsetWidth: { value: offsetWidth },
				offsetLeft: {
					value: isRtl ? 1000 - left - offsetWidth : left,
				},
			} );
			left += offsetWidth + gap;
			element.firstChild.append( slide );
		} );
		return element;
	};

	it.each( [
		[ 'shorter', [ 700, 600, 600 ], 0, false ],
		[ 'as long', [ 700, 600, 700 ], 0, true ],
		[ 'longer', [ 900, 600, 700 ], 0, true ],
		[ 'long enough with its gaps', [ 700, 600, 660 ], 20, true ],
		[ 'too short with its gaps', [ 700, 600, 659 ], 20, false ],
	] )( 'in a row that is %s', ( name, widths, gap, expected ) => {
		expect( hasRoomToLoop( makeSlider( widths, gap ) ) ).toBe( expected );
		expect( hasRoomToLoop( makeSlider( widths, gap, true ) ) ).toBe(
			expected
		);
	} );

	it( 'is false for a centred row of any length', () => {
		const slider = makeSlider( [ 900, 800, 900, 800 ] );
		expect( hasRoomToLoop( slider, { centeredSlides: true } ) ).toBe(
			false
		);
		expect( hasRoomToLoop( slider, { centeredSlides: false } ) ).toBe(
			true
		);
	} );

	it( 'is false without slides', () => {
		expect( hasRoomToLoop( makeSlider( [] ) ) ).toBe( false );
	} );
} );

describe( 'mostSlidesInView', () => {
	it.each( [
		[ 'one wide slide', [ 1000, 1000, 1000 ], 0, 1 ],
		[ 'narrow slides after a wide one', [ 1000, 300, 300, 1000 ], 0, 3 ],
		[ 'the gaps', [ 480, 480, 480, 480 ], 40, 2 ],
		[ 'no slide behind a gap at the edge', [ 980, 980 ], 40, 1 ],
		[ 'slides around the end', [ 200, 1000, 1000, 400, 300 ], 0, 4 ],
		[ 'a row that is too short', [ 100, 100 ], 0, 2 ],
		[ 'no slides', [], 0, 1 ],
	] )( 'counts %s', ( _, widths, gap, expected ) => {
		expect( mostSlidesInView( widths, gap, 1000 ) ).toBe( expected );
	} );
} );

describe( 'keepLoopFilled', () => {
	class FakeSwiper {
		params = { slidesPerView: 'auto', spaceBetween: 20 };
		slidesSizesGrid = [ 1000, 300, 300, 300, 1000 ];
		size = 1000;
		slidesPerViewDynamic() {
			return 1;
		}
	}

	it( 'gives the largest number to the loop, and only once', () => {
		const swiper = new FakeSwiper();
		keepLoopFilled( swiper );
		expect( swiper.slidesPerViewDynamic() ).toBe( 4 );
		expect( swiper.slidesPerViewDynamic() ).toBe( 1 );
	} );

	it( 'leaves columns alone', () => {
		const swiper = new FakeSwiper();
		swiper.params.slidesPerView = 2;
		keepLoopFilled( swiper );
		expect( swiper.slidesPerViewDynamic() ).toBe( 1 );
	} );
} );

describe( 'makeRoomForSlide', () => {
	const makeSwiper = ( change ) => {
		const slideToLoop = jest.fn( () => 'gone' );
		const swiper = {
			params: { loop: true, slidesPerView: 'auto', spaceBetween: 20 },
			// Up to three of them are in view.
			slidesSizesGrid: [ 900, 300, 300, 300, 900, 900 ],
			size: 1000,
			slides: Array( 6 ).fill( {} ),
			realIndex: 1,
			// The row has turned by one.
			getSlideIndexByData: ( index ) => ( index + 5 ) % 6,
			loopFix: jest.fn(),
			slideToLoop,
			...change,
		};
		makeRoomForSlide( swiper );
		return { swiper, slideToLoop };
	};

	it( 'moves slides behind a slide that too few follow', () => {
		const { swiper, slideToLoop } = makeSwiper();
		expect( swiper.slideToLoop( '0', 300, false ) ).toBe( 'gone' );
		expect( swiper.loopFix.mock.calls ).toEqual( [
			[ { direction: 'next', activeSlideIndex: 6, slideRealIndex: 1 } ],
		] );
		expect( slideToLoop.mock.calls ).toEqual( [ [ '0', 300, false ] ] );
		expect( slideToLoop.mock.contexts ).toEqual( [ swiper ] );
	} );

	it.each( [
		[ 'enough slides after it', 3, {} ],
		[ 'columns', 0, { params: { loop: true, slidesPerView: 3 } } ],
		[ 'no loop', 0, { params: { loop: false, slidesPerView: 'auto' } } ],
		[ 'a slider that is gone', 0, { destroyed: true } ],
	] )( 'leaves the row as it is with %s', ( _, index, change ) => {
		const { swiper, slideToLoop } = makeSwiper( change );
		swiper.slideToLoop( index );
		expect( swiper.loopFix ).not.toHaveBeenCalled();
		expect( slideToLoop ).toHaveBeenCalledWith( index );
	} );

	it( 'leaves an older Swiper alone, which moves no slides', () => {
		const { swiper, slideToLoop } = makeSwiper( {
			getSlideIndexByData: undefined,
		} );
		swiper.slideToLoop( 0 );
		expect( slideToLoop ).toHaveBeenCalledWith( 0 );
		// It calls the listener without itself.
		expect( () => keepLoopFilled() ).not.toThrow();
	} );
} );
