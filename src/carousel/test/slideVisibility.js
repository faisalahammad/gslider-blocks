/**
 * Internal dependencies
 */
import initSlideVisibility from '../slideVisibility';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

let wrapper;
let changeMotion;

/**
 * A Swiper on the slides of the page, each 100 wide in a frame of 100.
 *
 * @param {string} effect Effect.
 * @return {Object} Swiper, with `moveTo()`.
 */
const createSwiper = ( effect = 'slide' ) => {
	const el = wrapper.querySelector( '.swiper' );
	const slides = [ ...el.querySelectorAll( '.swiper-slide' ) ];
	const listeners = {};
	const swiper = {
		el,
		slides,
		params: { effect },
		isHorizontal: () => true,
		on: jest.fn( ( events, listener ) =>
			events.split( ' ' ).forEach( ( event ) => {
				listeners[ event ] = listener;
			} )
		),
		moveTo: ( active, event ) => {
			slides.forEach( ( slide, index ) => {
				const left = ( index - active ) * 100;
				slide.getBoundingClientRect = () => ( {
					left,
					right: left + 100,
				} );
				slide.classList.toggle(
					'swiper-slide-active',
					index === active
				);
			} );
			listeners[ event ]?.();
		},
	};
	el.getBoundingClientRect = () => ( { left: 0, right: 100 } );
	el.swiper = swiper;
	swiper.moveTo( 0 );
	return swiper;
};

/** Which slides are hidden, such as `-xx`. */
const hidden = () =>
	[ ...wrapper.querySelectorAll( '.swiper-slide' ) ]
		.map( ( slide ) =>
			slide.getAttribute( 'aria-hidden' ) === 'true' ? 'x' : '-'
		)
		.join( '' );

beforeEach( () => {
	document.body.innerHTML = `<div class="wrapper"><div class="swiper">
		<div class="swiper-slide"><a href="#1">1</a></div>
		<div class="swiper-slide"><a href="#2">2</a></div>
		<div class="swiper-slide"><a href="#3">3</a></div>
	</div></div><button>Outside</button>`;
	wrapper = document.querySelector( '.wrapper' );
	const listeners = [];
	window.matchMedia = () => ( {
		matches: false,
		addEventListener: ( type, listener ) => listeners.push( listener ),
	} );
	changeMotion = ( matches ) =>
		listeners.forEach( ( listener ) => listener( { matches } ) );
} );

afterEach( () => {
	delete window.matchMedia;
} );

describe( 'initSlideVisibility', () => {
	it.each( [ 'transitionEnd', 'resize', 'slidesLengthChange' ] )(
		'hides the slides out of view, again on %s',
		( event ) => {
			const swiper = createSwiper();
			initSlideVisibility( swiper, wrapper );
			expect( hidden() ).toBe( '-xx' );
			swiper.moveTo( 1, event );
			expect( hidden() ).toBe( 'x-x' );
			expect( wrapper.querySelectorAll( '[inert]' ) ).toHaveLength( 0 );
		}
	);

	it( 'leaves what something else has set', () => {
		const swiper = createSwiper();
		swiper.slides[ 0 ].setAttribute( 'aria-hidden', 'true' );
		swiper.slides[ 1 ].setAttribute( 'aria-hidden', 'false' );
		initSlideVisibility( swiper, wrapper );
		swiper.moveTo( 2, 'transitionEnd' );
		swiper.moveTo( 0, 'transitionEnd' );
		expect(
			swiper.slides.map( ( slide ) =>
				slide.getAttribute( 'aria-hidden' )
			)
		).toEqual( [ 'true', 'false', 'true' ] );
	} );

	it( 'never hides the slide with the focus', () => {
		const swiper = createSwiper();
		initSlideVisibility( swiper, wrapper );
		const [ first, second ] = wrapper.querySelectorAll( 'a' );
		first.focus();
		swiper.moveTo( 2, 'transitionEnd' );
		expect( hidden() ).toBe( '-x-' );
		second.focus();
		expect( hidden() ).toBe( 'x--' );
		document.querySelector( 'button' ).focus();
		expect( hidden() ).toBe( 'xx-' );
	} );

	it( 'leaves no link of a hidden slide to Tab when the focus moves during a transition', () => {
		const swiper = createSwiper();
		initSlideVisibility( swiper, wrapper );
		const [ first, second ] = wrapper.querySelectorAll( 'a' );
		// No transitionEnd yet.
		swiper.moveTo( 1 );
		second.focus();
		expect( hidden() ).toBe( 'x-x' );
		expect( first.tabIndex ).toBe( -1 );
		expect( second.tabIndex ).toBe( 0 );
	} );

	it.each( [ 'fade', 'creative' ] )(
		'goes by the active slide when %s stacks them',
		( effect ) => {
			const swiper = createSwiper( effect );
			swiper.slides.forEach( ( slide ) => {
				slide.getBoundingClientRect = () => ( { left: 0, right: 100 } );
			} );
			initSlideVisibility( swiper, wrapper );
			expect( hidden() ).toBe( '-xx' );
		}
	);

	it( 'goes on with a Swiper that was created again', () => {
		const first = createSwiper();
		initSlideVisibility( first, wrapper );
		changeMotion( true );
		expect( first.on ).toHaveBeenCalledTimes( 1 );
		const second = createSwiper();
		first.destroyed = true;
		changeMotion( false );
		second.moveTo( 1, 'transitionEnd' );
		expect( hidden() ).toBe( 'x-x' );
	} );

	it( 'hides no slide while the option says so', () => {
		const swiper = createSwiper();
		let all = true;
		initSlideVisibility( swiper, wrapper, { reachAll: () => all } );
		expect( hidden() ).not.toContain( 'x' );

		all = false;
		swiper.moveTo( 0, 'resize' );
		expect( hidden() ).toContain( 'x' );
		all = true;
		swiper.moveTo( 0, 'resize' );
		expect( hidden() ).not.toContain( 'x' );
	} );

	it( 'hides them with the list of slides of an older Swiper', () => {
		const swiper = createSwiper();
		swiper.slides = olderSwiperList( swiper.slides );
		initSlideVisibility( swiper, wrapper );
		expect( hidden() ).toBe( '-xx' );
	} );
} );
