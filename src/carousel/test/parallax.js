/**
 * Internal dependencies
 */
import initParallax from '../parallax';

let mockReducedMotion = false;
let mockReducedMotionListeners = [];
jest.mock(
	'@Utils/animation-utils',
	() => ( {
		prefersReducedMotion: () => mockReducedMotion,
		onReducedMotionChange: ( listener ) =>
			mockReducedMotionListeners.push( listener ),
	} ),
	{ virtual: true }
);

const createSwiper = () => {
	const element = document.createElement( 'div' );
	element.innerHTML = `<div class="swiper-wrapper"><div class="swiper-slide">
		<div data-swiper-parallax="20%" style="transform: translate3d(1px, 0, 0)"></div>
	</div></div>`;
	return { element, layer: element.querySelector( '[style]' ) };
};

describe( 'initParallax', () => {
	beforeEach( () => {
		mockReducedMotion = false;
		mockReducedMotionListeners = [];
	} );

	it( 'leaves the layers unmarked for reduced motion', () => {
		mockReducedMotion = true;
		const { element, layer } = createSwiper();

		initParallax( element, {} );

		expect( layer.hasAttribute( 'data-swiper-parallax' ) ).toBe( false );
		expect( layer.style.transform ).toBe( '' );
	} );

	it( 'stops the layers when reduced motion turns on later', () => {
		const { element, layer } = createSwiper();
		initParallax( element, {} );

		mockReducedMotionListeners.forEach( ( listener ) => listener( true ) );

		expect( layer.hasAttribute( 'data-swiper-parallax' ) ).toBe( false );
		expect( layer.style.transform ).toBe( '' );
	} );

	it( 'clears the position on a breakpoint without parallax', () => {
		const { element, layer } = createSwiper();
		const settings = {};
		initParallax( element, settings );

		settings.on.breakpoint( { params: { parallax: { enabled: false } } } );

		expect( layer.style.transform ).toBe( '' );
		expect( layer.getAttribute( 'data-swiper-parallax' ) ).toBe( '20%' );
	} );

	it.each( [
		[ false, -500 ],
		[ true, 500 ],
	] )( 'keeps the position with rtl %s', ( rtlTranslate, translate ) => {
		const settings = {};
		initParallax( createSwiper().element, settings );
		const setTranslate = jest.fn();

		settings.on.breakpoint( {
			params: { parallax: { enabled: true } },
			initialized: true,
			rtlTranslate,
			translate,
			setTranslate,
		} );

		expect( setTranslate ).toHaveBeenCalledWith( -500 );
	} );
} );
