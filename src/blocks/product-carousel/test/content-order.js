/**
 * Internal dependencies
 */
import {
	DEFAULT_PRODUCT_ELEMENT_ORDER,
	normalizeElementOrder,
} from '../content-order';

describe( 'Product Carousel card element order', () => {
	it( 'matches the PHP default order', () => {
		expect( DEFAULT_PRODUCT_ELEMENT_ORDER ).toEqual( [
			'terms',
			'name',
			'description',
			'rating',
			'price',
			'meta',
			'stock',
			'button',
		] );
	} );

	it( 'gives the default order without a stored one', () => {
		expect( normalizeElementOrder( undefined ) ).toEqual(
			DEFAULT_PRODUCT_ELEMENT_ORDER
		);
		expect( normalizeElementOrder( 'name,price' ) ).toEqual(
			DEFAULT_PRODUCT_ELEMENT_ORDER
		);
	} );

	it( 'drops unknown and repeated keys and adds the missing ones', () => {
		expect(
			normalizeElementOrder( [ 'button', 'price', 'button', 'nope', 7 ] )
		).toEqual( [
			'button',
			'price',
			'terms',
			'name',
			'description',
			'rating',
			'meta',
			'stock',
		] );
	} );

	it( 'does not change the stored array', () => {
		const stored = [ 'price', 'name' ];
		normalizeElementOrder( stored );
		expect( stored ).toEqual( [ 'price', 'name' ] );
	} );
} );
