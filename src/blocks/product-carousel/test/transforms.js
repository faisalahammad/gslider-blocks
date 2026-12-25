/**
 * Internal dependencies
 */
import {
	fromProductCollection,
	fromLegacyGrid,
	fromPostCarousel,
	toProductCollection,
	toIds,
} from '../transforms';

jest.mock(
	'@Carousel/attributes/carouselAttributes',
	() => ( {
		carouselPerColumn: {},
		autoplay: {},
		infiniteLoop: {},
	} ),
	{ virtual: true }
);

const mockVariations = [
	{
		name: 'woocommerce/product-collection/on-sale',
		attributes: {
			collection: 'woocommerce/product-collection/on-sale',
			query: {
				perPage: 5,
				woocommerceOnSale: true,
				orderBy: 'title',
				order: 'asc',
				taxQuery: {},
			},
			displayLayout: { type: 'flex', columns: 5 },
		},
		innerBlocks: [ [ 'woocommerce/product-template', {} ] ],
	},
	{
		name: 'woocommerce/product-collection/product-catalog',
		attributes: {
			query: { perPage: 9, orderBy: 'title', order: 'asc', taxQuery: {} },
			displayLayout: { type: 'flex', columns: 3 },
		},
		innerBlocks: [],
	},
	{
		name: 'woocommerce/product-collection/hand-picked',
		attributes: {
			query: { perPage: 9, orderBy: 'post__in', taxQuery: {} },
		},
		innerBlocks: [],
	},
];

jest.mock( '@wordpress/blocks', () => ( {
	createBlock: ( name, attributes, innerBlocks = [] ) => ( {
		name,
		attributes,
		innerBlocks,
	} ),
	createBlocksFromInnerBlocksTemplate: ( template ) =>
		template.map( ( [ name, attributes ] ) => ( { name, attributes } ) ),
	getBlockVariations: () => mockVariations,
} ) );

const all = ( value ) => ( { Desktop: value, Tablet: value, Mobile: value } );

describe( 'Product Carousel transforms', () => {
	it( 'reads IDs from numbers, strings and term objects', () => {
		expect( toIds( [ 3, '4', { id: 5 }, 0, -1, 'x', null ] ) ).toEqual( [
			3, 4, 5,
		] );
	} );

	it( 'maps a Product Collection collection, count, order, terms and layout', () => {
		expect(
			fromProductCollection( {
				collection: 'woocommerce/product-collection/by-category',
				query: {
					perPage: 8,
					offset: 2,
					orderBy: 'title',
					order: 'asc',
					taxQuery: { product_cat: [ 15, 16 ] },
					woocommerceStockStatus: [ 'instock' ],
					timeFrame: { operator: 'in', value: '-7 days' },
				},
				displayLayout: { type: 'flex', columns: 4 },
				anchor: 'shop',
			} )
		).toEqual( {
			productSource: 'category',
			productsPerPage: all( 8 ),
			offset: all( 2 ),
			orderBy: 'title',
			order: 'asc',
			productCategories: [ 15, 16 ],
			hideOutOfStock: true,
			carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
			globalID: 'shop',
		} );
	} );

	it( 'keeps hand-picked products in their order and finds the source of a plain collection', () => {
		expect(
			fromProductCollection( {
				collection: 'woocommerce/product-collection/hand-picked',
				query: {
					perPage: 9,
					woocommerceHandPickedProducts: [ 9, 3, 7 ],
				},
			} )
		).toEqual( { productSource: 'picked', includeProducts: '9,3,7' } );
		expect(
			fromProductCollection( {
				query: { orderBy: 'popularity', perPage: 50 },
			} )
		).toEqual( {
			productSource: 'best_selling',
			productsPerPage: all( 30 ),
		} );
		expect(
			fromProductCollection( {
				query: { orderBy: 'price', order: 'asc' },
			} )
		).toEqual( {
			productSource: 'latest',
			orderBy: 'price',
			order: 'asc',
		} );
		expect(
			fromProductCollection( {
				collection: 'woocommerce/product-collection/by-category',
				query: { orderBy: 'sales', taxQuery: { product_cat: [ 3 ] } },
			} )
		).toMatchObject( { orderBy: 'popularity', order: 'desc' } );
	} );

	it( 'maps the older grid blocks with their count, order, terms and parts', () => {
		expect(
			fromLegacyGrid( 'woocommerce/product-category', {
				columns: 4,
				rows: 2,
				categories: [ 21 ],
				orderby: 'title',
				contentVisibility: {
					image: true,
					title: true,
					price: true,
					rating: false,
					button: false,
				},
			} )
		).toEqual( {
			productSource: 'category',
			productsPerPage: all( 8 ),
			orderBy: 'title',
			order: 'asc',
			productCategories: [ 21 ],
			carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
			showProductRating: all( false ),
			showAddToCart: all( false ),
		} );
		expect(
			fromLegacyGrid( 'woocommerce/handpicked-products', {
				products: [ 4, 2 ],
				columns: 2,
			} )
		).toEqual( {
			productSource: 'picked',
			includeProducts: '4,2',
			carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 1 },
		} );
		const onSale = fromLegacyGrid( 'woocommerce/product-on-sale', {
			categories: [ 21 ],
			orderby: 'price_desc',
		} );
		expect( onSale.productCategories ).toBeUndefined();
		expect( [ onSale.orderBy, onSale.order ] ).toEqual( [
			'price',
			'desc',
		] );
	} );

	it( 'maps a Post Carousel of products with its carousel settings', () => {
		expect(
			fromPostCarousel( {
				postType: 'product',
				postsPerPage: all( 9 ),
				orderBy: 'menu_order',
				taxonomyQuery: { product_cat: [ 5 ], product_tag: [ 6 ] },
				taxonomyFilterTypes: { product_tag: 'exclude' },
				carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
				autoplay: true,
				postTitleColor: '#000',
			} )
		).toEqual( {
			carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
			autoplay: true,
			productSource: 'category',
			productsPerPage: all( 9 ),
			productCategories: [ 5 ],
			orderBy: 'menu_order',
			order: 'asc',
		} );
		expect(
			fromPostCarousel( { postType: 'product', includePosts: '8, 3,x' } )
		).toEqual( { productSource: 'picked', includeProducts: '8,3' } );
	} );

	it( 'builds a Product Collection with the collection of the source and its template', () => {
		const block = toProductCollection( {
			productSource: 'on_sale',
			productsPerPage: all( 7 ),
			carouselPerColumn: { Desktop: 4 },
			hideOutOfStock: true,
		} );
		expect( block.name ).toBe( 'woocommerce/product-collection' );
		expect( block.attributes.collection ).toBe(
			'woocommerce/product-collection/on-sale'
		);
		expect( block.attributes.query ).toMatchObject( {
			perPage: 7,
			woocommerceOnSale: true,
			woocommerceStockStatus: [ 'instock', 'onbackorder' ],
		} );
		expect( block.attributes.displayLayout.columns ).toBe( 4 );
		expect( block.innerBlocks[ 0 ].name ).toBe(
			'woocommerce/product-template'
		);

		const latest = toProductCollection( {} );
		expect( latest.attributes.query ).toMatchObject( {
			orderBy: 'date',
			order: 'desc',
		} );

		const picked = toProductCollection( {
			productSource: 'picked',
			includeProducts: '9, 3',
		} );
		expect( picked.attributes.query ).toMatchObject( {
			woocommerceHandPickedProducts: [ 9, 3 ],
			perPage: 2,
		} );
	} );
} );
