/**
 * Internal dependencies
 */
import { keepsPagination } from '../components/wayToMove';

describe( 'Product Carousel way to move without dragging', () => {
	it( 'keeps the pagination where both are off but another device has one', () => {
		const attributes = {
			showNavigation: { Desktop: true, Tablet: true, Mobile: false },
			showPagination: { Desktop: true, Tablet: false, Mobile: false },
		};
		expect( keepsPagination( attributes, 'Mobile' ) ).toBe( true );
		expect( keepsPagination( attributes, 'Tablet' ) ).toBe( false );
		expect( keepsPagination( attributes, 'Desktop' ) ).toBe( false );
	} );

	it( 'leaves both off when they are off on every device', () => {
		const off = { Desktop: false, Tablet: false, Mobile: false };
		expect(
			keepsPagination(
				{ showNavigation: off, showPagination: off },
				'Mobile'
			)
		).toBe( false );
		expect( keepsPagination( {}, 'Mobile' ) ).toBe( false );
	} );
} );
