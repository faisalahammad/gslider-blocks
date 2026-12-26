/**
 * Internal dependencies
 */
import { prepareMarquee, initMarquee } from '../marquee';

let mockReduced = false;
jest.mock(
	'@Utils/animation-utils',
	() => ( {
		prefersReducedMotion: () => mockReduced,
		onReducedMotionChange: () => {},
	} ),
	{ virtual: true }
);

/**
 * A slider with a marquee on desktops and autoplay below them.
 *
 * @return {Object} The `.swiper` element and the Swiper.
 */
const createSlider = () => {
	const wrapper = document.createElement( 'div' );
	wrapper.className = 'gslider-marquee-desktop gslider-marquee-pause-desktop';
	const swiperEl = document.createElement( 'div' );
	swiperEl.className = 'swiper';
	wrapper.append( swiperEl );

	const settings = {
		autoplay: { pauseOnMouseEnter: true },
		breakpoints: {
			0: { speed: 800, autoplay: { delay: 1000 } },
			1025: { speed: 5000, autoplay: { delay: 0 } },
		},
	};
	const swiper = {
		currentBreakpoint: '1025',
		params: {},
		originalParams: { autoplay: { waitForTransition: true } },
		on: ( name, listener ) => ( swiper[ name ] = listener ),
		autoplay: {
			start: jest.fn(),
			stop: jest.fn(),
			pause: jest.fn(),
			resume: jest.fn(),
		},
	};

	const marquee = prepareMarquee( wrapper, settings );
	swiperEl.swiper = swiper;
	initMarquee( wrapper, swiper, marquee );
	return { swiperEl, swiper, settings };
};

describe( 'Logo Carousel marquee', () => {
	afterEach( () => ( mockReduced = false ) );

	it( 'follows the screen size', () => {
		const { swiperEl, swiper, settings } = createSlider();
		expect( settings.autoplay.pauseOnMouseEnter ).toBe( false );
		expect( swiper.params.autoplay.delay ).toBe( 0 );

		swiper.currentBreakpoint = '0';
		swiper.breakpoint();
		expect( swiper.params ).toMatchObject( {
			speed: 800,
			autoplay: { delay: 1000, waitForTransition: true },
		} );

		// A normal slider keeps its hover pause.
		const enter = new window.Event( 'pointerenter' );
		enter.pointerType = 'mouse';
		swiperEl.dispatchEvent( enter );
		expect( swiper.autoplay.pause ).toHaveBeenCalled();
	} );

	it( 'does not move under reduced motion', () => {
		mockReduced = true;
		const { swiper } = createSlider();
		expect( swiper.params ).toMatchObject( { speed: 0, autoplay: false } );
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'leaves a slider without a marquee alone', () => {
		const settings = { autoplay: { pauseOnMouseEnter: true } };
		expect(
			prepareMarquee( document.createElement( 'div' ), settings )
		).toBeNull();
		expect( settings.autoplay.pauseOnMouseEnter ).toBe( true );
	} );
} );
