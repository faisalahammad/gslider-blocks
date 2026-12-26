/**
 * Internal dependencies
 */
import initVisibilityHold from '../visibilityHold';
import getMotionControl from '../motionControl';

let wrapper;
let swiperEl;
let motion;
let scroll;
let changeMotion;
let isReduced;
let observe;

/** A Swiper with autoplay, on the same element. */
const createSwiper = () => {
	const autoplay = {
		running: true,
		start: jest.fn( () => {
			autoplay.running = true;
		} ),
		stop: jest.fn( () => {
			autoplay.running = false;
		} ),
	};
	swiperEl.swiper = { params: { autoplay: { delay: 1000 } }, autoplay };
	return autoplay;
};

beforeEach( () => {
	document.body.innerHTML =
		'<div class="wrapper"><div class="swiper"></div></div>';
	wrapper = document.querySelector( '.wrapper' );
	swiperEl = wrapper.firstElementChild;
	motion = getMotionControl( swiperEl, false );
	isReduced = false;
	observe = jest.fn();
	const listeners = [];
	window.matchMedia = () => ( {
		get matches() {
			return isReduced;
		},
		addEventListener: ( type, listener ) => listeners.push( listener ),
	} );
	changeMotion = ( matches ) => {
		isReduced = matches;
		listeners.forEach( ( listener ) => listener( { matches } ) );
	};
	window.IntersectionObserver = function ( callback ) {
		scroll = ( ...states ) =>
			callback(
				states.map( ( isIntersecting ) => ( { isIntersecting } ) )
			);
		this.observe = observe;
	};
} );

afterEach( () => {
	delete window.matchMedia;
	delete window.IntersectionObserver;
} );

describe( 'initVisibilityHold', () => {
	it( 'holds the autoplay out of view and starts it in view', () => {
		const autoplay = createSwiper();
		initVisibilityHold( wrapper, swiperEl );
		expect( observe.mock.calls ).toEqual( [ [ swiperEl ] ] );
		scroll( true );
		expect( autoplay.stop ).not.toHaveBeenCalled();
		scroll( false );
		expect( autoplay.running ).toBe( false );
		scroll( true );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'goes by the last of several changes', () => {
		const autoplay = createSwiper();
		initVisibilityHold( wrapper, swiperEl );
		scroll( true, false );
		expect( autoplay.running ).toBe( false );
	} );

	it( 'never starts a slider that stood still', () => {
		const autoplay = createSwiper();
		autoplay.running = false;
		initVisibilityHold( wrapper, swiperEl );
		scroll( false );
		scroll( true );
		expect( autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'leaves the other holds alone', () => {
		const autoplay = createSwiper();
		initVisibilityHold( wrapper, swiperEl );
		scroll( false );
		motion.hold( 'focus' );
		scroll( true );
		expect( autoplay.running ).toBe( false );
		motion.release( 'focus' );
		expect( autoplay.running ).toBe( true );

		motion.hold( 'focus' );
		scroll( false );
		motion.release( 'focus' );
		expect( autoplay.running ).toBe( false );
		scroll( true );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'does not start a slider that comes into view under reduced motion', () => {
		const autoplay = createSwiper();
		initVisibilityHold( wrapper, swiperEl );
		scroll( false );
		changeMotion( true );
		scroll( true );
		expect( autoplay.start ).not.toHaveBeenCalled();
		changeMotion( false );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'holds a slider that is created again out of view', () => {
		createSwiper().running = false;
		isReduced = true;
		initVisibilityHold( wrapper, swiperEl );
		scroll( false );
		const autoplay = createSwiper();
		changeMotion( false );
		expect( autoplay.running ).toBe( false );
		scroll( true );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'does nothing in a browser that cannot tell', () => {
		const autoplay = createSwiper();
		delete window.IntersectionObserver;
		initVisibilityHold( wrapper, swiperEl );
		expect( autoplay.stop ).not.toHaveBeenCalled();
	} );
} );
