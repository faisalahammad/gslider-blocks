/**
 * Internal dependencies
 */
import initFocusHold, { syncReachableSlides } from '../focusHold';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

/** Frame of the slider, and slides of 100 next to each other. */
const FRAME = { left: 0, right: 100, top: 0, bottom: 100 };

let wrapper;
let swiper;

const setPosition = ( translate ) =>
	swiper.slides.forEach( ( slide, index ) => {
		const left = index * 100 + translate;
		slide.getBoundingClientRect = () => ( {
			left,
			right: left + 100,
			top: 0,
			bottom: 100,
		} );
	} );

const focus = ( type, target, relatedTarget = null ) =>
	target.dispatchEvent(
		new window.FocusEvent( type, { bubbles: true, relatedTarget } )
	);

beforeEach( () => {
	document.body.innerHTML = `<div class="wrapper"><div class="swiper">
		<div class="swiper-slide"><a href="#1">1</a></div>
		<div class="swiper-slide"><a href="#2" tabindex="0">2</a></div>
		<div class="swiper-slide"><a href="#3" tabindex="-1">3</a></div>
	</div><button>Next</button></div><button id="outside">Outside</button>`;
	wrapper = document.querySelector( '.wrapper' );
	const el = wrapper.querySelector( '.swiper' );
	el.getBoundingClientRect = () => FRAME;
	const listeners = {};
	swiper = {
		el,
		slides: [ ...el.querySelectorAll( '.swiper-slide' ) ],
		params: { effect: 'slide', autoplay: { delay: 1000 } },
		isHorizontal: () => true,
		on: ( events, listener ) =>
			events.split( ' ' ).forEach( ( event ) => {
				listeners[ event ] = listener;
			} ),
		emit: ( event ) => listeners[ event ](),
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
	el.swiper = swiper;
	setPosition( 0 );
	window.matchMedia = () => ( {
		matches: false,
		addEventListener: () => {},
	} );
} );

afterEach( () => {
	delete window.matchMedia;
} );

// Makes the browser say whether focus is keyboard focus.
const setFocusVisible = ( element, isVisible ) => {
	// What the browser says about keyboard focus.
	element.matches = ( selector ) =>
		selector === ':focus-visible' && isVisible;
};

describe( 'focusHold', () => {
	it( 'holds a running autoplay while keyboard focus is inside', () => {
		initFocusHold( wrapper, swiper.el );
		const button = wrapper.querySelector( 'button' );
		const link = wrapper.querySelector( 'a' );
		setFocusVisible( button, true );

		focus( 'focusin', button );
		expect( swiper.autoplay.running ).toBe( false );
		focus( 'focusout', button, link );
		expect( swiper.autoplay.running ).toBe( false );
		focus( 'focusout', link, document.getElementById( 'outside' ) );
		expect( swiper.autoplay.running ).toBe( true );
	} );

	it( 'does not hold it for the focus of a mouse click', () => {
		initFocusHold( wrapper, swiper.el );
		const button = wrapper.querySelector( 'button' );
		setFocusVisible( button, false );
		focus( 'focusin', button );
		expect( swiper.autoplay.stop ).not.toHaveBeenCalled();
	} );

	it( 'never starts a slider that stood still', () => {
		swiper.autoplay.running = false;
		initFocusHold( wrapper, swiper.el );
		const button = wrapper.querySelector( 'button' );
		setFocusVisible( button, true );
		focus( 'focusin', button );
		focus( 'focusout', button );
		expect( swiper.autoplay.stop ).not.toHaveBeenCalled();
		expect( swiper.autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'keeps Tab off the slides out of view', () => {
		const tabs = () =>
			swiper.slides.map( ( slide ) =>
				slide.firstElementChild.getAttribute( 'tabindex' )
			);
		initFocusHold( wrapper, swiper.el );
		expect( tabs() ).toEqual( [ null, '-1', '-1' ] );

		setPosition( -100 );
		swiper.emit( 'transitionEnd' );
		expect( tabs() ).toEqual( [ '-1', '0', '-1' ] );

		// The third link was not in the tab order before.
		setPosition( -200 );
		swiper.emit( 'resize' );
		expect( tabs() ).toEqual( [ '-1', '-1', '-1' ] );

		setPosition( 0 );
		syncReachableSlides( swiper );
		expect( tabs() ).toEqual( [ null, '-1', '-1' ] );
	} );

	it( 'counts a slide that is half in view', () => {
		setPosition( -50 );
		syncReachableSlides( swiper );
		const [ first, second ] = swiper.slides.map(
			( slide ) => slide.firstElementChild
		);
		expect( first.hasAttribute( 'tabindex' ) ).toBe( false );
		expect( second.getAttribute( 'tabindex' ) ).toBe( '0' );
	} );

	it( 'lets Tab reach every slide while the option says so', () => {
		const count = () =>
			swiper.el.querySelectorAll( '[data-gslider-tabindex]' ).length;
		let all = true;
		initFocusHold( wrapper, swiper.el, { reachAll: () => all } );
		expect( count() ).toBe( 0 );

		// Such as arrows that show on the new width of the window.
		all = false;
		swiper.emit( 'resize' );
		expect( count() ).toBe( 1 );
		all = true;
		swiper.emit( 'resize' );
		expect( count() ).toBe( 0 );
		expect(
			swiper.slides[ 1 ].querySelector( 'a' ).getAttribute( 'tabindex' )
		).toBe( '0' );
	} );

	it( 'does so with the list of slides of an older Swiper', () => {
		swiper.slides = olderSwiperList( swiper.slides );
		initFocusHold( wrapper, swiper.el );
		expect(
			[ ...wrapper.querySelectorAll( 'a' ) ].map( ( link ) =>
				link.getAttribute( 'tabindex' )
			)
		).toEqual( [ null, '-1', '-1' ] );
	} );
} );
