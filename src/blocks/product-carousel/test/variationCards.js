/**
 * Internal dependencies
 */
import {
	expandVariations,
	showsVariationCards,
	variationMode,
} from '../components/variationCards';

const tee = {
	id: 1,
	type: 'variable',
	name: 'Tee',
	variations: [ { id: 11 }, { id: 12 } ],
};
const mug = { id: 2, type: 'simple', name: 'Mug' };
const variations = [
	{ id: 11, parent: 1, variation: 'Red', on_sale: true, is_in_stock: true },
	{
		id: 12,
		parent: 1,
		variation: 'Blue',
		on_sale: false,
		is_in_stock: false,
	},
];
const names = ( list ) => list.map( ( item ) => item.name ).join( ',' );

describe( 'Product Carousel variations as cards (preview)', () => {
	it( 'reads the mode and the sources it applies to', () => {
		expect( variationMode( {} ) ).toBe( 'off' );
		expect( variationMode( { variationCards: 'both' } ) ).toBe( 'both' );
		expect(
			showsVariationCards( {
				variationCards: 'variations',
				productSource: 'category',
			} )
		).toBe( true );
		expect(
			showsVariationCards( {
				variationCards: 'variations',
				productSource: 'best_selling',
			} )
		).toBe( false );
	} );

	it( 'shows the variations of variable products, named after them', () => {
		const attributes = {
			variationCards: 'variations',
			productSource: 'category',
		};
		expect(
			names(
				expandVariations( [ mug, tee ], variations, attributes, 10 )
			)
		).toBe( 'Mug,Tee – Red,Tee – Blue' );
		expect(
			names(
				expandVariations(
					[ tee ],
					variations,
					{ ...attributes, variationCards: 'both' },
					10
				)
			)
		).toBe( 'Tee,Tee – Red,Tee – Blue' );
		expect(
			names( expandVariations( [ mug, tee ], variations, attributes, 2 ) )
		).toBe( 'Mug,Tee – Red' );
	} );

	it( 'keeps a name WooCommerce gave the variation', () => {
		expect(
			names(
				expandVariations(
					[ tee ],
					[ { id: 11, parent: 1, name: 'Tee - Red, Large' } ],
					{ variationCards: 'variations', productSource: 'tag' },
					10
				)
			)
		).toBe( 'Tee - Red, Large' );
	} );

	it( 'follows the on-sale source, the sold-out setting and keeps a product without variations', () => {
		expect(
			names(
				expandVariations(
					[ tee ],
					variations,
					{ variationCards: 'variations', productSource: 'on_sale' },
					10
				)
			)
		).toBe( 'Tee – Red' );
		expect(
			names(
				expandVariations(
					[ tee ],
					variations,
					{
						variationCards: 'variations',
						productSource: 'category',
						hideOutOfStock: true,
					},
					10
				)
			)
		).toBe( 'Tee – Red' );
		expect(
			names(
				expandVariations(
					[ tee ],
					[],
					{ variationCards: 'variations', productSource: 'category' },
					10
				)
			)
		).toBe( 'Tee' );
	} );
} );
