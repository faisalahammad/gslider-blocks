/**
 * Internal dependencies
 */
import { fitNaturalWidth, keepNaturalWidthFitted } from '../naturalWidth';

// The test window is 1024 pixels wide, which is a tablet.
const breakpoints = ( ...perView ) =>
	Object.fromEntries(
		[ 0, 768, 1025 ].map( ( width, index ) => [
			width,
			{ slidesPerView: perView[ index ], loop: true, rewind: false },
		] )
	);

/**
 * A slider 1000px wide. jsdom has no layout, so the sizes are set.
 *
 * @param {number[]} widths Widths of the slides. They can be changed.
 * @return {HTMLElement} The `.swiper` element.
 */
const makeSlider = ( widths ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = `<div class="swiper-wrapper">${ '<div class="swiper-slide" style="width: 900px"><img></div>'.repeat(
		widths.length
	) }</div>`;
	Object.defineProperty( element, 'clientWidth', { value: 1000 } );
	[ ...element.firstChild.children ].forEach( ( slide, index ) => {
		Object.defineProperties( slide, {
			offsetLeft: {
				get: () =>
					widths
						.slice( 0, index )
						.reduce( ( sum, width ) => sum + width, 0 ),
			},
			offsetWidth: { get: () => widths[ index ] },
		} );
	} );
	return element;
};

const modes = ( settings ) =>
	Object.values( settings.breakpoints ).map( ( { loop, rewind } ) => {
		expect( rewind ).toBe( ! loop );
		return loop ? 'loop' : 'rewind';
	} );
const LOOP = [ 'loop', 'loop', 'loop' ];

describe( 'fitNaturalWidth', () => {
	const fit = ( perView, widths, change ) => {
		const settings = { breakpoints: breakpoints( ...perView ), ...change };
		const hasChanged = fitNaturalWidth( makeSlider( widths ), settings );
		expect( hasChanged ).toBe( modes( settings ).includes( 'rewind' ) );
		return modes( settings );
	};

	it( 'loops a row of twice the width', () => {
		expect( fit( [ 'auto', 'auto', 'auto' ], [ 900, 600, 500 ] ) ).toEqual(
			LOOP
		);
	} );

	it( 'rewinds a shorter one, on the devices of natural width', () => {
		expect( fit( [ 1, 'auto', 'auto' ], [ 900, 600, 499 ] ) ).toEqual( [
			'loop',
			'rewind',
			'rewind',
		] );
	} );

	it( 'does not measure columns', () => {
		expect( fit( [ 'auto', 2, 'auto' ], [ 300 ] ) ).toEqual( LOOP );
	} );

	it( 'rewinds a centred row', () => {
		expect(
			fit( [ 1, 'auto', 1 ], [ 900, 900, 900, 900 ], {
				centeredSlides: true,
			} )
		).toEqual( [ 'loop', 'rewind', 'loop' ] );
	} );

	it( 'leaves a slider without a loop as it is', () => {
		const settings = { breakpoints: { 0: { slidesPerView: 'auto' } } };
		expect( fitNaturalWidth( makeSlider( [ 300 ] ), settings ) ).toBe(
			false
		);
		expect( settings.breakpoints[ 0 ] ).toEqual( {
			slidesPerView: 'auto',
		} );
		expect( fitNaturalWidth( makeSlider( [ 300 ] ), {} ) ).toBe( false );
	} );
} );

describe( 'keepNaturalWidthFitted', () => {
	const start = ( perView, widths, current ) => {
		const el = makeSlider( widths );
		const swiper = {
			el,
			slides: [ ...el.firstChild.children ],
			params: {
				slidesPerView: current,
				breakpoints: breakpoints( ...perView ),
			},
			currentBreakpoint: '768',
			on: jest.fn(),
			loopDestroy: jest.fn(),
			setBreakpoint: jest.fn(),
		};
		keepNaturalWidthFitted( swiper );
		return swiper;
	};
	const resize = ( { on } ) => {
		expect( on.mock.calls[ 0 ][ 0 ] ).toBe( 'beforeResize' );
		on.mock.calls[ 0 ][ 1 ]();
	};

	it( 'measures the images and not the columns before', () => {
		const swiper = start( [ 1, 'auto', 1 ], [ 400, 400 ], 1 );
		resize( swiper );
		expect( swiper.slides.map( ( { style } ) => style.width ) ).toEqual( [
			'',
			'',
		] );
		expect( modes( swiper.params ) ).toEqual( [
			'loop',
			'rewind',
			'loop',
		] );
		expect( swiper.currentBreakpoint ).toBeUndefined();
	} );

	it( 'measures with the gap of the new screen', () => {
		const swiper = start( [ 1, 'auto', 1 ], [ 1000, 1000 ], 'auto' );
		swiper.params.breakpoints[ 768 ].spaceBetween = 10;
		swiper.slides[ 0 ].style.marginRight = '200px';
		swiper.slides[ 1 ].style.marginLeft = '200px';
		resize( swiper );
		expect(
			swiper.slides.map( ( { style } ) => [
				style.marginLeft,
				style.marginRight,
			] )
		).toEqual( [
			[ '', '10px' ],
			[ '10px', '' ],
		] );
	} );

	it( 'does not loop again', () => {
		const widths = [ 400, 400 ];
		const swiper = start( [ 1, 'auto', 1 ], widths, 'auto' );
		resize( swiper );
		widths.fill( 1000 );
		resize( swiper );
		expect( modes( swiper.params )[ 1 ] ).toBe( 'rewind' );
	} );

	it( 'changes nothing while there is room', () => {
		const swiper = start( [ 1, 'auto', 1 ], [ 1000, 1000 ], 'auto' );
		resize( swiper );
		expect( modes( swiper.params ) ).toEqual( LOOP );
		expect( swiper.currentBreakpoint ).toBe( '768' );
		expect( swiper.slides[ 0 ].style.width ).toBe( '900px' );
	} );

	it( 'measures again when an image has loaded', () => {
		const widths = [ 1000, 1000 ];
		const swiper = start( [ 1, 'auto', 1 ], widths, 'auto' );
		const load = () =>
			swiper.el
				.querySelector( 'img' )
				.dispatchEvent( new window.Event( 'load' ) );
		load();
		expect( swiper.setBreakpoint ).not.toHaveBeenCalled();
		widths[ 0 ] = 500;
		load();
		load();
		expect( swiper.loopDestroy ).toHaveBeenCalledTimes( 1 );
		expect( swiper.setBreakpoint ).toHaveBeenCalledTimes( 1 );
		expect( modes( swiper.params )[ 1 ] ).toBe( 'rewind' );
	} );

	it( 'leaves a destroyed slider alone', () => {
		const swiper = start( [ 1, 'auto', 1 ], [ 400 ], 'auto' );
		swiper.destroyed = true;
		swiper.el
			.querySelector( 'img' )
			.dispatchEvent( new window.Event( 'load' ) );
		expect( modes( swiper.params ) ).toEqual( LOOP );
	} );

	it( 'does nothing for columns, and for a row that rewinds', () => {
		expect( start( [ 1, 2, 3 ], [ 400 ], 1 ).on ).not.toHaveBeenCalled();
		const swiper = start( [ 1, 2, 'auto' ], [ 400 ], 1 );
		expect( swiper.on ).toHaveBeenCalledTimes( 1 );
		swiper.on.mockClear();
		swiper.params.breakpoints[ 1025 ].loop = false;
		keepNaturalWidthFitted( swiper );
		expect( swiper.on ).not.toHaveBeenCalled();
	} );
} );
