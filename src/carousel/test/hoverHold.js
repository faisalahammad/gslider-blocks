/**
 * Internal dependencies
 */
import initHoverHold, { dropSwiperHoverPause } from '../hoverHold';
import getMotionControl from '../motionControl';

let mockReducedMotionListeners = [];
jest.mock(
	'@Utils/animation-utils',
	() => ( {
		onReducedMotionChange: ( listener ) =>
			mockReducedMotionListeners.push( listener ),
	} ),
	{ virtual: true }
);

/**
 * A carousel on the page with a Swiper that moves on its own.
 *
 * @param {Object}  options              Options.
 * @param {string}  options.mode         Carousel mode.
 * @param {boolean} options.pauseOnHover Whether the pointer pauses it.
 * @return {Object} The wrapper, the `.swiper` element and the Swiper.
 */
const createCarousel = ( { mode = 'marquee', pauseOnHover = true } = {} ) => {
	const wrapper = document.createElement( 'div' );
	wrapper.className = `is-mode-${ mode }`;
	wrapper.dataset.swiperSettings = JSON.stringify( {
		autoplay: { delay: 0, pauseOnMouseEnter: pauseOnHover },
	} );
	const swiperEl = document.createElement( 'div' );
	swiperEl.className = 'swiper';
	const wrapperEl = document.createElement( 'div' );
	swiperEl.append( wrapperEl );
	wrapper.append( swiperEl );

	const swiper = {
		wrapperEl,
		translate: -300,
		slidesGrid: [ 0, 300 ],
		params: { speed: 6000, autoplay: { delay: 0 } },
		isHorizontal: () => true,
		setTransition: jest.fn(),
		setTranslate: jest.fn( ( value ) => {
			swiper.translate = value;
		} ),
		autoplay: {
			running: true,
			start: jest.fn( () => {
				swiper.autoplay.running = true;
			} ),
			stop: jest.fn( () => {
				swiper.autoplay.running = false;
			} ),
		},
	};
	swiperEl.swiper = swiper;
	return { wrapper, swiperEl, swiper };
};

/**
 * Move a pointer onto or off an element.
 *
 * @param {HTMLElement} element     Element.
 * @param {string}      type        `pointerenter` or `pointerleave`.
 * @param {string}      pointerType Kind of pointer.
 */
const point = ( element, type, pointerType = 'mouse' ) => {
	const event = new window.Event( type );
	event.pointerType = pointerType;
	element.dispatchEvent( event );
};

describe( 'hover pause of a marquee', () => {
	beforeEach( () => {
		mockReducedMotionListeners = [];
		// The browser reports the wrapper halfway to the next slide.
		window.DOMMatrix = class {
			m41 = -150;
			m42 = 0;
		};
	} );

	it( 'stops where it is and finishes the move when the pointer leaves', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );

		point( swiperEl, 'pointerenter' );
		expect( swiper.autoplay.stop ).toHaveBeenCalledTimes( 1 );
		expect( swiper.setTransition ).toHaveBeenLastCalledWith( 0 );
		expect( swiper.setTranslate ).toHaveBeenLastCalledWith( -150 );

		point( swiperEl, 'pointerleave' );
		// Half the way is left, so half the time.
		expect( swiper.setTransition ).toHaveBeenLastCalledWith( 3000 );
		expect( swiper.setTranslate ).toHaveBeenLastCalledWith( -300 );
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
		swiper.wrapperEl.dispatchEvent( new window.Event( 'transitionend' ) );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'finishes a step of its own length and time at the same speed', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );
		// The first slide is narrower, and `speed` is that of an average one.
		swiper.marqueeStep = { size: 600, time: 8000 };
		point( swiperEl, 'pointerenter' );
		point( swiperEl, 'pointerleave' );
		// 150 of 600 pixels are left.
		expect( swiper.setTransition ).toHaveBeenLastCalledWith( 2000 );
	} );

	it( 'stops again while it finishes the move', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );
		point( swiperEl, 'pointerenter' );
		point( swiperEl, 'pointerleave' );
		point( swiperEl, 'pointerenter' );
		expect( swiper.setTransition ).toHaveBeenLastCalledWith( 0 );
		expect( swiper.setTranslate ).toHaveBeenLastCalledWith( -150 );
	} );

	it( 'starts from the slide Swiper went to meanwhile', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );
		point( swiperEl, 'pointerenter' );
		// A link in another slide gets keyboard focus.
		swiper.translate = -600;
		swiper.setTransition.mockClear();
		point( swiperEl, 'pointerleave' );
		expect( swiper.setTransition ).not.toHaveBeenCalled();
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'does not restart what the visitor paused', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );
		point( swiperEl, 'pointerenter' );
		getMotionControl( swiperEl, true ).hold( 'visitor' );
		swiper.setTransition.mockClear();
		point( swiperEl, 'pointerleave' );
		expect( swiper.setTransition ).not.toHaveBeenCalled();
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'leaves the marquee alone under a finger and under reduced motion', () => {
		const { wrapper, swiperEl, swiper } = createCarousel();
		initHoverHold( wrapper );
		point( swiperEl, 'pointerenter', 'touch' );
		expect( swiper.autoplay.stop ).not.toHaveBeenCalled();

		point( swiperEl, 'pointerenter' );
		mockReducedMotionListeners.forEach( ( listener ) => listener( true ) );
		swiper.setTransition.mockClear();
		point( swiperEl, 'pointerleave' );
		point( swiperEl, 'pointerenter' );
		expect( swiper.setTransition ).not.toHaveBeenCalled();
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'binds nothing with the setting off or in another mode', () => {
		[ { pauseOnHover: false }, { mode: 'carousel' } ].forEach(
			( options ) => {
				const { wrapper, swiperEl, swiper } = createCarousel( options );
				initHoverHold( wrapper );
				point( swiperEl, 'pointerenter' );
				expect( swiper.autoplay.stop ).not.toHaveBeenCalled();
			}
		);
	} );

	it( "turns off Swiper's own hover pause for a marquee only", () => {
		const settings = () => ( { autoplay: { pauseOnMouseEnter: true } } );
		const marquee = settings();
		dropSwiperHoverPause( marquee, createCarousel().wrapper );
		expect( marquee.autoplay.pauseOnMouseEnter ).toBe( false );

		const carousel = settings();
		dropSwiperHoverPause(
			carousel,
			createCarousel( { mode: 'carousel' } ).wrapper
		);
		expect( carousel ).toEqual( settings() );

		const still = { autoplay: false };
		dropSwiperHoverPause( still, createCarousel().wrapper );
		expect( still ).toEqual( { autoplay: false } );
	} );
} );
