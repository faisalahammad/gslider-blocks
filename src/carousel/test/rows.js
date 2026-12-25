/**
 * Internal dependencies
 */
import { carouselRowsOf, gridFor, rowsOf } from '../rows';
import { fitRowsHeight } from '../fitColumns';

describe( 'Shared carousel: rows', () => {
	it( 'reads rows per device, one to three', () => {
		expect( rowsOf( undefined ) ).toBeNull();
		expect( rowsOf( { Desktop: 1, Tablet: 1, Mobile: 1 } ) ).toBeNull();
		expect( rowsOf( { Desktop: 2, Tablet: '9', Mobile: 0 } ) ).toEqual( {
			Desktop: 2,
			Tablet: 3,
			Mobile: 1,
		} );
	} );

	it( 'keeps one row where a carousel cannot have more', () => {
		const attributes = {
			carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 },
		};
		expect( carouselRowsOf( attributes, {} ) ).not.toBeNull();
		[
			{ direction: 'vertical' },
			{ mode: 'marquee' },
			{ centered: true },
			{ layoutMode: 'grid' },
			{ layoutMode: 'newsroom' },
		].forEach( ( carousel ) =>
			expect( carouselRowsOf( attributes, carousel ) ).toBeNull()
		);
	} );

	it( 'fills column by column', () => {
		expect( gridFor( null, 'Desktop' ) ).toEqual( {} );
		expect(
			gridFor( { Desktop: 2, Tablet: 1, Mobile: 1 }, 'Desktop' )
		).toEqual( { grid: { rows: 2, fill: 'column' } } );
	} );

	it( 'sizes the container for its rows of the tallest card', () => {
		document.body.innerHTML =
			'<div class="swiper"><div class="swiper-wrapper"><div class="swiper-slide"></div><div class="swiper-slide"></div></div></div>';
		const element = document.querySelector( '.swiper' );
		const heights = [ 300, 340 ];
		element.querySelectorAll( '.swiper-slide' ).forEach( ( slide, index ) =>
			Object.defineProperty( slide, 'offsetHeight', {
				value: heights[ index ],
			} )
		);
		const swiper = { params: { grid: { rows: 2 }, spaceBetween: 20 } };

		expect( fitRowsHeight( element, swiper ) ).toBe( true );
		expect( element.style.height ).toBe( '700px' );
		expect( fitRowsHeight( element, swiper ) ).toBe( false );

		swiper.params.grid.rows = 1;
		expect( fitRowsHeight( element, swiper ) ).toBe( true );
		expect( element.style.height ).toBe( '' );
	} );
} );
