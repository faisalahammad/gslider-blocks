/**
 * Internal dependencies
 */
import fitNotch from '../notch';

const size = ( element, width, height ) => {
	element.getBoundingClientRect = () => ( { width, height } );
};

const slider = ( layout ) => {
	const wrapper = document.createElement( 'div' );
	wrapper.className = `has-layout-${ layout }`;
	wrapper.innerHTML = `<div class="swiper">
		<p class="gslider-image-slider-caption"></p>
		<p class="gslider-image-slider-caption"></p>
		<div class="gslider-navigation-default-icon-wrapper inside top-right"><i></i><i></i></div>
	</div>`;
	return wrapper.firstElementChild;
};

describe( 'The corners of the layout Notch', () => {
	let report;
	const disconnect = jest.fn();
	const { ResizeObserver } = window;

	beforeAll( () => {
		window.ResizeObserver = class {
			constructor( callback ) {
				report = callback;
			}
			observe() {}
			disconnect = disconnect;
		};
	} );
	afterAll( () => {
		window.ResizeObserver = ResizeObserver;
	} );

	it( 'are as large as the highest text and the arrows', () => {
		const swiperEl = slider( 'notch' );
		const [ first, second ] = swiperEl.querySelectorAll( 'p' );
		const arrows = swiperEl.lastElementChild;
		size( first, 300, 80 );
		size( second, 300, 142.4 );
		size( arrows, 104, 48 );
		[ ...arrows.children ].forEach( ( arrow ) => size( arrow, 48, 48 ) );

		const stop = fitNotch( swiperEl );
		report();
		const read = ( name ) =>
			swiperEl.style.getPropertyValue( `--gslider-notch-${ name }` );
		expect( read( 'text' ) ).toBe( '143px' );
		expect( read( 'nav' ) ).toBe( '104px' );
		expect( read( 'nav-height' ) ).toBe( '48px' );

		// Swiper hides both arrows of a slider with one picture.
		[ ...arrows.children ].forEach( ( arrow ) => size( arrow, 0, 0 ) );
		report();
		expect( read( 'nav' ) ).toBe( '0px' );
		expect( read( 'nav-height' ) ).toBe( '0px' );

		stop();
		expect( disconnect ).toHaveBeenCalled();
		expect( read( 'text' ) ).toBe( '' );
	} );

	it( 'are left alone in another layout', () => {
		expect( fitNotch( slider( 'chapters' ) ) ).toBeUndefined();
	} );
} );
