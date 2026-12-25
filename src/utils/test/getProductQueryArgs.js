/**
 * Internal dependencies
 */
import {
	readPrice,
	countTermFilters,
	keepWithImage,
	getProductQueryArgs,
	matchSkus,
	parseProductQueryOptions,
	publishedArgs,
	getProductIdArgs,
	narrowToIds,
	getProductOrderIdArgs,
	orderByIds,
	showsFeaturedFirst,
	getProductExcludeIdArgs,
	excludeIds,
} from '../getProductQueryArgs';

describe( 'getProductQueryArgs', () => {
	it( 'builds the latest products with the PHP defaults', () => {
		expect( getProductQueryArgs( {} ) ).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 6,
			orderby: 'date',
			order: 'desc',
		} );
	} );

	it( 'always hides catalog-hidden products', () => {
		[
			{},
			{ productSource: 'featured' },
			{ productSource: 'on_sale' },
			{ productSource: 'category', productCategories: [ 4 ] },
			{ productSource: 'tag', productTags: [ 9 ] },
			{ productSource: 'picked', includeProducts: '5' },
		].forEach( ( attributes ) => {
			expect( getProductQueryArgs( attributes ).catalog_visibility ).toBe(
				'catalog'
			);
		} );
	} );

	it( 'reads the count like the PHP builder', () => {
		const count = ( productsPerPage ) =>
			getProductQueryArgs( { productsPerPage } ).per_page;

		expect( count( 4 ) ).toBe( 4 );
		expect( count( '8' ) ).toBe( 8 );
		expect( count( 7.9 ) ).toBe( 7 );
		expect( count( { Desktop: 3, Tablet: 2, Mobile: 1 } ) ).toBe( 3 );
		expect( count( { Tablet: 2 } ) ).toBe( 6 );
		expect( count( 'many' ) ).toBe( 6 );
		expect( count( 0 ) ).toBe( 1 );
		expect( count( -5 ) ).toBe( 1 );
		expect( count( 50 ) ).toBe( 30 );
		expect( count( undefined ) ).toBe( 6 );
	} );

	it( 'falls back to the latest source and the default order', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'most_viewed',
				orderBy: 'cheapest',
				order: 'sideways',
			} )
		).toEqual( getProductQueryArgs( {} ) );
	} );

	it( 'sanitizes keys like sanitize_key()', () => {
		const args = getProductQueryArgs( {
			productSource: 'On_Sale',
			orderBy: ' Title ',
			order: 'ASC',
		} );
		expect( args.on_sale ).toBe( true );
		expect( args.orderby ).toBe( 'title' );
		expect( args.order ).toBe( 'asc' );
	} );

	it( 'filters featured and on-sale products', () => {
		expect( getProductQueryArgs( { productSource: 'featured' } ) ).toEqual(
			expect.objectContaining( { featured: true } )
		);
		expect( getProductQueryArgs( { productSource: 'on_sale' } ) ).toEqual(
			expect.objectContaining( { on_sale: true } )
		);
	} );

	it( 'filters by category and tag term IDs', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'category',
				productCategories: [ 3, '5', 3, -1, 0, 'x' ],
			} )
		).toEqual(
			expect.objectContaining( {
				category: '3,5',
				category_operator: 'in',
			} )
		);
		expect(
			getProductQueryArgs( {
				productSource: 'tag',
				productTags: [ 12 ],
				productCategories: [ 3 ],
			} )
		).toEqual(
			expect.not.objectContaining( { category: expect.anything() } )
		);
		expect(
			getProductQueryArgs( { productSource: 'tag', productTags: [ 12 ] } )
		).toEqual(
			expect.objectContaining( { tag: '12', tag_operator: 'in' } )
		);
	} );

	it( 'returns no request when the chosen source has nothing to show', () => {
		expect(
			getProductQueryArgs( { productSource: 'category' } )
		).toBeNull();
		expect(
			getProductQueryArgs( {
				productSource: 'category',
				productCategories: [ 0, -2, 'none' ],
			} )
		).toBeNull();
		expect(
			getProductQueryArgs( { productSource: 'tag', productTags: [] } )
		).toBeNull();
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: ' , abc',
			} )
		).toBeNull();
	} );

	it( 'keeps hand-picked products in the order they were picked', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '12, 7,12,abc, 3',
				productsPerPage: 1,
				offset: 4,
				order: 'asc',
			} )
		).toEqual( {
			catalog_visibility: 'catalog',
			include: [ 12, 7, 3 ],
			per_page: 3,
			orderby: 'include',
		} );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: [ 8, '2' ],
			} ).include
		).toEqual( [ 8, 2 ] );
	} );

	it( 'picks at most 30 products', () => {
		const ids = Array.from( { length: 35 }, ( _, i ) => i + 1 ).join( ',' );
		const args = getProductQueryArgs( {
			productSource: 'picked',
			includeProducts: ids,
		} );
		expect( args.include ).toHaveLength( 30 );
		expect( args.per_page ).toBe( 30 );
	} );

	it( 'applies the offset outside the picked source, at most 100', () => {
		expect( getProductQueryArgs( { offset: 2 } ).offset ).toBe( 2 );
		expect(
			getProductQueryArgs( { offset: { Desktop: 250 } } ).offset
		).toBe( 100 );
		expect( getProductQueryArgs( { offset: 0 } ) ).not.toHaveProperty(
			'offset'
		);
		expect( getProductQueryArgs( { offset: -3 } ) ).not.toHaveProperty(
			'offset'
		);
	} );

	it( 'shows random order as the newest products in the editor', () => {
		expect( getProductQueryArgs( { orderBy: 'rand' } ).orderby ).toBe(
			'date'
		);
		expect( parseProductQueryOptions( { orderBy: 'rand' } ).orderBy ).toBe(
			'rand'
		);
		expect(
			getProductQueryArgs( { orderBy: 'rand', order: 'asc' } )
		).toEqual(
			expect.objectContaining( { orderby: 'date', order: 'desc' } )
		);
	} );

	it( 'hides out-of-stock products only when asked', () => {
		expect( getProductQueryArgs( {} ) ).not.toHaveProperty(
			'stock_status'
		);
		expect(
			getProductQueryArgs( { hideOutOfStock: true } ).stock_status
		).toEqual( [ 'instock', 'onbackorder' ] );
		// PHP's empty() reads the string "0" as empty.
		expect(
			getProductQueryArgs( { hideOutOfStock: '0' } )
		).not.toHaveProperty( 'stock_status' );
	} );

	it( 'orders best selling and top rated products as WooCommerce does', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'best_selling',
				orderBy: 'title',
				order: 'asc',
				offset: 2,
			} )
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 6,
			orderby: 'popularity',
			order: 'desc',
			offset: 2,
		} );
		expect(
			getProductQueryArgs( {
				productSource: 'top_rated',
				productCategories: [ 15, 16 ],
				productTags: [ 9 ],
			} )
		).toEqual(
			expect.objectContaining( {
				orderby: 'rating',
				order: 'desc',
				category: '15,16',
				category_operator: 'in',
				tag: '9',
				tag_operator: 'in',
			} )
		);
	} );

	it( 'relates to the chosen product, or else to the product being edited', () => {
		expect(
			getProductQueryArgs(
				{
					productSource: 'related',
					productsPerPage: { Desktop: 4 },
					offset: { Desktop: 3 },
					orderBy: 'title',
					order: 'asc',
				},
				51
			)
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 4,
			orderby: 'title',
			order: 'asc',
			related: 51,
		} );
		expect(
			getProductQueryArgs(
				{ productSource: 'related', relatedProduct: 70 },
				51
			)
		).toEqual( expect.objectContaining( { related: 70 } ) );
	} );

	it( 'shows the fallback, or nothing, without a product to relate to', () => {
		expect( getProductQueryArgs( { productSource: 'related' } ) ).toBe(
			null
		);
		expect(
			getProductQueryArgs( {
				productSource: 'related',
				relatedFallback: 'best_selling',
				offset: 2,
			} )
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 6,
			orderby: 'popularity',
			order: 'desc',
			offset: 2,
		} );
		expect(
			parseProductQueryOptions( {
				relatedFallback: 'picked',
				relatedProduct: -5,
			} )
		).toEqual(
			expect.objectContaining( {
				relatedFallback: 'none',
				relatedProduct: 0,
			} )
		);
	} );

	it( 'previews upsells and cross-sells with the latest products', () => {
		[ 'upsells', 'cross_sells' ].forEach( ( productSource ) =>
			expect(
				getProductQueryArgs(
					{
						productSource,
						relatedProduct: 51,
						orderBy: 'title',
						order: 'asc',
						offset: 3,
					},
					51
				)
			).toEqual( {
				catalog_visibility: 'catalog',
				per_page: 6,
				orderby: 'date',
				order: 'desc',
			} )
		);
	} );

	it( 'narrows any source by a product attribute', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'featured',
				productAttribute: 'pa_color',
				productAttributeTerms: [ 66, '64', 66 ],
			} )
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 6,
			orderby: 'date',
			order: 'desc',
			featured: true,
			attributes: [
				{ attribute: 'pa_color', term_id: [ 66, 64 ], operator: 'in' },
			],
		} );
		expect(
			getProductQueryArgs( {
				productAttribute: 'pa_size',
				productAttributeTerms: [ 67, 68 ],
				productAttributeMatch: 'all',
			} ).attributes[ 0 ].operator
		).toBe( 'and' );
		expect(
			getProductQueryArgs( { productAttribute: 'pa_color' } )
		).not.toHaveProperty( 'attributes' );
	} );

	it( 'shows or narrows by brands and another taxonomy', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'brand',
				productBrands: [ 89, '94', 89 ],
			} )
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 6,
			orderby: 'date',
			order: 'desc',
			brand: '89,94',
			brand_operator: 'in',
		} );
		expect( getProductQueryArgs( { productSource: 'brand' } ) ).toBe(
			null
		);
		expect(
			getProductQueryArgs( {
				productSource: 'taxonomy',
				productTaxonomy: 'collection',
			} )
		).toBe( null );
		expect(
			getProductQueryArgs( {
				productSource: 'on_sale',
				productTaxonomy: 'collection',
				productTaxonomyTerms: [ 7, 8 ],
			} )
		).toEqual(
			expect.objectContaining( {
				on_sale: true,
				_unstable_tax_collection: '7,8',
				_unstable_tax_collection_operator: 'in',
			} )
		);
	} );

	it( 'drops brands and taxonomies the store does not have', () => {
		const attributes = {
			productBrands: [ 89 ],
			productTaxonomy: 'internal_flag',
			productTaxonomyTerms: [ 3 ],
		};
		const args = getProductQueryArgs( attributes, 0, {
			hasBrands: false,
			others: [ { slug: 'collection', name: 'Collection' } ],
		} );
		expect( args ).not.toHaveProperty( 'brand' );
		expect( args ).not.toHaveProperty( '_unstable_tax_internal_flag' );
		expect(
			getProductQueryArgs( { ...attributes, productSource: 'brand' }, 0, {
				hasBrands: false,
				others: [],
			} )
		).toBe( null );
	} );

	it( 'narrows the products to those on sale, or leaves them out', () => {
		expect( getProductQueryArgs( {} ) ).not.toHaveProperty( 'on_sale' );
		expect( getProductQueryArgs( { saleFilter: 'on_sale' } ).on_sale ).toBe(
			true
		);
		expect(
			getProductQueryArgs( { saleFilter: 'not_on_sale' } ).on_sale
		).toBe( false );
		expect(
			getProductQueryArgs( { saleFilter: 'cheap' } )
		).not.toHaveProperty( 'on_sale' );
		expect(
			getProductQueryArgs( {
				productSource: 'on_sale',
				saleFilter: 'not_on_sale',
			} ).on_sale
		).toBe( true );
	} );
} );

describe( 'Only products with an image', () => {
	it( 'asks for more products and keeps those with an image, never for picks', () => {
		const attributes = {
			productSource: 'latest',
			onlyWithImage: true,
			productsPerPage: { Desktop: 2 },
		};
		expect( getProductQueryArgs( attributes ).per_page ).toBe( 22 );
		const products = [
			{ id: 1, images: [] },
			{ id: 2, images: [ {} ] },
			{ id: 3, images: [ {} ] },
			{ id: 4, images: [ {} ] },
		];
		expect(
			keepWithImage( products, attributes ).map( ( p ) => p.id )
		).toEqual( [ 2, 3 ] );
		expect(
			keepWithImage( products, {
				...attributes,
				productSource: 'picked',
			} )
		).toHaveLength( 4 );
		expect( keepWithImage( products, {} ) ).toHaveLength( 4 );
	} );
} );

describe( 'Featured filter', () => {
	it( 'sends featured true or false with any source but featured and picks', () => {
		expect(
			getProductQueryArgs( {
				productSource: 'on_sale',
				featuredFilter: 'only',
			} ).featured
		).toBe( true );
		expect(
			getProductQueryArgs( {
				productSource: 'latest',
				featuredFilter: 'exclude',
			} ).featured
		).toBe( false );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '3',
				featuredFilter: 'only',
			} ).featured
		).toBeUndefined();
		expect(
			getProductQueryArgs( { featuredFilter: 'maybe' } ).featured
		).toBeUndefined();
	} );

	it( 'searches by keyword, but not among picked products', () => {
		expect( getProductQueryArgs( {} ) ).not.toHaveProperty( 'search' );
		expect(
			getProductQueryArgs( { productKeyword: ' <b>wool</b>  hat ' } )
				.search
		).toBe( 'wool hat' );
		expect(
			getProductQueryArgs( { productKeyword: 'x'.repeat( 300 ) } ).search
		).toHaveLength( 100 );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '3,4',
				productKeyword: 'wool',
			} )
		).not.toHaveProperty( 'search' );
	} );

	it( 'covers whole days of a date range', () => {
		const args = getProductQueryArgs( {
			publishedRange: 'dates',
			publishedAfter: '2026-12-31',
			publishedBefore: '2026-12-01',
		} );
		expect( args.after ).toBe( '2026-11-30T23:59:59' );
		expect( args.before ).toBe( '2027-01-01T00:00:00' );
		expect(
			getProductQueryArgs( {
				publishedRange: 'dates',
				publishedAfter: '2026-02-30',
			} )
		).not.toHaveProperty( 'after' );
		expect(
			getProductQueryArgs( { publishedAfter: '2026-12-01' } )
		).not.toHaveProperty( 'after' );
	} );

	it( 'reaches back the last days in the site timezone', () => {
		const now = Date.UTC( 2026, 11, 14, 12, 0, 0 );
		expect(
			publishedArgs( { range: 'last_days', days: 7 }, now ).after
		).toBe( '2026-12-07T12:00:00' );
		expect( publishedArgs( { range: 'any' }, now ) ).toEqual( {} );
	} );
} );

describe( 'Term filter count', () => {
	it( 'counts the filters the source uses', () => {
		expect( countTermFilters( {} ) ).toBe( 0 );
		expect(
			countTermFilters( {
				productSource: 'category',
				productCategories: [ 1 ],
				productBrands: [ 2 ],
			} )
		).toBe( 2 );
		expect(
			countTermFilters( {
				productSource: 'latest',
				productCategories: [ 1 ],
				productAttribute: 'pa_color',
				productAttributeTerms: [ 3 ],
			} )
		).toBe( 1 );
	} );

	it( 'finds the products of authors and with a custom field first', () => {
		expect( getProductIdArgs( {} ) ).toBeNull();
		expect(
			getProductIdArgs( { productAuthors: [ 3, '7', 'x' ] } )
		).toEqual( { per_page: 100, _fields: 'id', author: [ 3, 7 ] } );
		expect(
			getProductIdArgs( {
				productAuthors: [ 3 ],
				productAuthorFilter: 'exclude',
			} ).author_exclude
		).toEqual( [ 3 ] );
		expect(
			getProductIdArgs( {
				productMetaKey: ' origin ',
				productMetaCompare: 'like',
				productMetaValue: 'Ital',
			} )
		).toMatchObject( {
			meta_key: 'origin',
			meta_compare: 'LIKE',
			meta_value: 'Ital',
		} );
		expect(
			getProductIdArgs( {
				productMetaKey: 'origin',
				productMetaCompare: 'EXISTS',
				productMetaValue: 'x',
			} )
		).not.toHaveProperty( 'meta_value' );
		expect( getProductIdArgs( { productMetaKey: '_price' } ) ).toBeNull();
		expect(
			getProductIdArgs( {
				productSource: 'picked',
				includeProducts: '4',
				productAuthors: [ 3 ],
			} )
		).toBeNull();
	} );

	it( 'asks the Store API for the products found', () => {
		expect( narrowToIds( { per_page: 6 }, [ 5, 9 ] ) ).toEqual( {
			per_page: 6,
			include: [ 5, 9 ],
		} );
		expect( narrowToIds( { include: [ 9, 4, 5 ] }, [ 5, 9 ] ) ).toEqual( {
			include: [ 9, 5 ],
		} );
		expect( narrowToIds( { per_page: 6 }, [] ) ).toBeNull();
	} );

	it( 'previews the WooCommerce orders through the Store API', () => {
		[
			'price',
			'popularity',
			'rating',
			'comment_count',
			'modified',
			'slug',
			'menu_order',
			'id',
		].forEach( ( orderBy ) =>
			expect(
				getProductQueryArgs( { orderBy, order: 'asc' } )
			).toMatchObject( { orderby: orderBy, order: 'asc' } )
		);
		expect(
			getProductQueryArgs( { orderBy: 'meta_value_num' } ).orderby
		).toBe( 'date' );
		expect(
			parseProductQueryOptions( {
				orderBy: 'meta_value_num',
				orderMetaKey: '_price',
			} ).orderBy
		).toBe( 'date' );
	} );

	it( 'orders by a numeric custom field through the core route', () => {
		expect( getProductOrderIdArgs( { orderBy: 'price' } ) ).toBeNull();
		expect( getProductOrderIdArgs( { orderBy: 'comment_count' } ) ).toEqual(
			{
				per_page: 100,
				_fields: 'id',
				orderby: 'comment_count',
				order: 'desc',
			}
		);
		expect(
			getProductOrderIdArgs( {
				orderBy: 'meta_value_num',
				orderMetaKey: 'total_sales',
				order: 'asc',
			} )
		).toEqual( {
			per_page: 100,
			_fields: 'id',
			orderby: 'meta_value_num',
			meta_key: 'total_sales',
			order: 'asc',
		} );
		expect(
			getProductOrderIdArgs( {
				productSource: 'best_selling',
				orderBy: 'meta_value_num',
				orderMetaKey: 'total_sales',
			} )
		).toBeNull();
		expect(
			orderByIds( { per_page: 6, order: 'desc' }, [ 9, 4 ] )
		).toEqual( { per_page: 6, include: [ 9, 4 ], orderby: 'include' } );
		expect(
			orderByIds( { include: [ 4, 7 ] }, [ 9, 4, 7 ] ).include
		).toEqual( [ 4, 7 ] );
		expect( orderByIds( { include: [ 3 ] }, [ 9 ] ) ).toBeNull();
	} );

	it( 'puts featured products first where the page does', () => {
		const on = { featuredFirst: true };
		expect( showsFeaturedFirst( on, getProductQueryArgs( on ) ) ).toBe(
			true
		);
		expect( showsFeaturedFirst( {}, getProductQueryArgs( {} ) ) ).toBe(
			false
		);
		[
			{ productSource: 'featured' },
			{ productSource: 'best_selling' },
			{ featuredFilter: 'only' },
		].forEach( ( attributes ) => {
			const all = { ...attributes, ...on };
			expect(
				showsFeaturedFirst( all, getProductQueryArgs( all ) )
			).toBe( false );
		} );
	} );
} );

describe( 'Stock status and low stock', () => {
	it( 'sends the chosen statuses, and with sold-out hidden keeps only the overlap', () => {
		expect(
			getProductQueryArgs( { stockStatuses: [ 'onbackorder' ] } )
				.stock_status
		).toEqual( [ 'onbackorder' ] );
		expect(
			getProductQueryArgs( {
				stockStatuses: [ 'outofstock', 'instock' ],
				hideOutOfStock: true,
			} ).stock_status
		).toEqual( [ 'instock' ] );
		expect(
			getProductQueryArgs( {
				stockStatuses: [ 'outofstock' ],
				hideOutOfStock: true,
			} )
		).toBeNull();
	} );

	it( 'keeps only products with low stock in the preview', () => {
		const products = [
			{ id: 1, low_stock_remaining: 2 },
			{ id: 2, low_stock_remaining: null },
			{ id: 3 },
			{ id: 4, low_stock_remaining: 0 },
		];
		expect(
			keepWithImage( products, { lowStockOnly: true } ).map(
				( p ) => p.id
			)
		).toEqual( [ 1 ] );
		expect( getProductQueryArgs( { lowStockOnly: true } ).per_page ).toBe(
			26
		);
	} );
} );

describe( 'Price range and free products', () => {
	it( 'reads prices and sends minor units to the Store API', () => {
		expect( readPrice( '12,5' ) ).toBe( 12.5 );
		expect( readPrice( '' ) ).toBeNull();
		expect( readPrice( 'x' ) ).toBeNull();
		const args = getProductQueryArgs( { priceMin: '20', priceMax: '10' } );
		expect( [ args.min_price, args.max_price ] ).toEqual( [ 1000, 2000 ] );
		// The Store API skips a zero filter: one minor unit, and the preview keeps the free ones.
		const free = getProductQueryArgs( { freeProducts: 'only' } );
		expect( [ free.min_price, free.max_price, free.per_page ] ).toEqual( [
			0, 1, 26,
		] );
		expect(
			keepWithImage(
				[
					{ id: 1, prices: { price: '0' } },
					{ id: 2, prices: { price: '1' } },
					{
						id: 3,
						prices: {
							price: '500',
							price_range: { min_amount: '0' },
						},
					},
				],
				{ freeProducts: 'only' }
			).map( ( p ) => p.id )
		).toEqual( [ 1, 3 ] );
		expect(
			getProductQueryArgs( { freeProducts: 'exclude' } ).min_price
		).toBe( 1 );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '3',
				priceMax: '5',
			} ).max_price
		).toBeUndefined();
	} );

	it( 'leaves unchecked product types out, and finds downloadable and virtual products first', () => {
		expect( getProductQueryArgs( {} ) ).not.toHaveProperty(
			'_unstable_tax_product_type'
		);
		expect(
			getProductQueryArgs( {
				hiddenProductTypes: [ 'external', 'grouped', 'external' ],
			} )
		).toMatchObject( {
			_unstable_tax_product_type: 'external,grouped',
			_unstable_tax_product_type_operator: 'not_in',
		} );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '4',
				hiddenProductTypes: [ 'simple' ],
			} )
		).not.toHaveProperty( '_unstable_tax_product_type' );
		expect(
			getProductIdArgs( {
				downloadableFilter: 'only',
				virtualFilter: 'exclude',
			} )
		).toEqual( {
			per_page: 100,
			_fields: 'id',
			downloadable: 'only',
			virtual: 'exclude',
		} );
		expect(
			getProductIdArgs( { downloadableFilter: 'maybe' } )
		).toBeNull();
	} );

	it( 'never shows an excluded product', () => {
		expect( getProductQueryArgs( {} ) ).not.toHaveProperty( 'exclude' );
		expect(
			getProductQueryArgs( { excludeProducts: '7, 8,x' } ).exclude
		).toEqual( [ 7, 8 ] );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '7,9,8',
				excludeProducts: '8,7',
			} )
		).toMatchObject( { include: [ 9 ], per_page: 1 } );
		expect(
			getProductQueryArgs( {
				productSource: 'picked',
				includeProducts: '7',
				excludeProducts: '7',
			} )
		).toBeNull();
	} );

	it( 'finds the products of excluded categories and tags to leave out', () => {
		expect( getProductExcludeIdArgs( {} ) ).toBeNull();
		expect(
			getProductExcludeIdArgs( {
				excludeCategories: [ 5 ],
				excludeTags: [ '9' ],
			} )
		).toEqual( {
			per_page: 100,
			_fields: 'id',
			product_cat: [ 5 ],
			product_tag: [ 9 ],
			tax_relation: 'OR',
		} );
		expect( excludeIds( { exclude: [ 7 ] }, [ 7, 3 ] ).exclude ).toEqual( [
			7, 3,
		] );
		expect( excludeIds( { include: [ 3, 4 ] }, [ 3 ] ) ).toEqual( {
			include: [ 4 ],
		} );
		expect( excludeIds( { include: [ 3 ] }, [ 3 ] ) ).toBeNull();
		expect( excludeIds( { per_page: 6 }, [] ) ).toEqual( { per_page: 6 } );
	} );

	it( 'shows the products of SKUs in their order', () => {
		expect(
			parseProductQueryOptions( {
				productSkus:
					' woo-hoodie-red , ,<b>woo-tshirt</b>,woo-hoodie-red',
			} ).skus
		).toEqual( [ 'woo-hoodie-red', 'woo-tshirt' ] );
		expect(
			getProductQueryArgs(
				{
					productSource: 'sku',
					productSkus: 'a,b',
					offset: 2,
					orderBy: 'title',
				},
				0,
				null,
				[ 462, 464 ]
			)
		).toEqual( {
			catalog_visibility: 'catalog',
			per_page: 2,
			orderby: 'include',
			include: [ 462, 464 ],
		} );
		expect(
			getProductQueryArgs( { productSource: 'sku', productSkus: 'x' } )
		).toBe( null );
	} );
} );

describe( 'matchSkus', () => {
	it( 'gives each SKU its product, a variation its parent, in order', () => {
		const found = [
			{ id: 464, parent: 0, sku: 'woo-tshirt' },
			{ id: 478, parent: 462, sku: 'woo-hoodie-red' },
			{ id: 479, parent: 462, sku: 'woo-hoodie-green' },
		];
		expect(
			matchSkus(
				[ 'WOO-HOODIE-RED', 'nope', 'woo-tshirt', 'woo-hoodie-green' ],
				found
			)
		).toEqual( { ids: [ 462, 464 ], unknown: [ 'nope' ] } );
	} );
} );
