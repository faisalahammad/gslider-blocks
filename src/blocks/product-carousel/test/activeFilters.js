/**
 * Internal dependencies
 */
import {
	countActiveSettings,
	readSourceKind,
} from '../inspector/general/activeFilters';

const none = { filters: 0, exclude: 0, more: 0 };

describe( 'Product Carousel settings in use per Products panel group', () => {
	it( 'counts nothing for a new block', () => {
		expect( countActiveSettings( {} ) ).toEqual( none );
		expect( countActiveSettings() ).toEqual( none );
	} );

	it( 'counts nothing for settings left at their defaults', () => {
		expect(
			countActiveSettings( {
				productSource: 'latest',
				productBrands: [],
				productTaxonomy: '',
				productAttribute: '',
				featuredFilter: 'all',
				freeProducts: 'include',
				priceMin: '',
				priceMax: '',
				stockStatuses: [],
				lowStockOnly: false,
				onlyWithImage: false,
				productKeyword: '  ',
				productAuthors: [],
				productMetaKey: '',
				hiddenProductTypes: [],
				downloadableFilter: 'all',
				virtualFilter: 'all',
				publishedRange: 'any',
				saleFilter: 'all',
				excludeCategories: [],
				excludeTags: [],
				excludeProducts: '',
				hideOutOfStock: false,
				offset: { Desktop: 0, Tablet: 0, Mobile: 0 },
				featuredFirst: false,
				variationCards: 'off',
				carouselLabel: '',
			} )
		).toEqual( none );
	} );

	it( 'counts each filter in use once', () => {
		expect(
			countActiveSettings( {
				productBrands: [ 3 ],
				productTaxonomy: 'pwb-brand',
				productAttribute: 'pa_color',
				featuredFilter: 'only',
				freeProducts: 'exclude',
				priceMin: '10',
				priceMax: '50',
				stockStatuses: [ 'instock' ],
				lowStockOnly: true,
				onlyWithImage: true,
				productKeyword: 'shirt',
				productAuthors: [ 1 ],
				productMetaKey: 'color',
				hiddenProductTypes: [ 'grouped' ],
				virtualFilter: 'exclude',
				publishedRange: 'last_days',
				saleFilter: 'on_sale',
			} ).filters
		).toBe( 15 );
	} );

	it( 'counts the variation cards among the filters for the sources that show them', () => {
		expect(
			countActiveSettings( {
				productSource: 'category',
				variationCards: 'variations',
			} )
		).toEqual( { ...none, filters: 1 } );
		expect(
			countActiveSettings( {
				productSource: 'latest',
				variationCards: 'variations',
			} )
		).toEqual( none );
	} );

	it( 'counts the exclusions', () => {
		expect(
			countActiveSettings( {
				excludeCategories: [ 4 ],
				excludeTags: [ 5 ],
				excludeProducts: '12,14',
				hideOutOfStock: true,
			} )
		).toEqual( { ...none, exclude: 4 } );
	} );

	it( 'counts the other settings under More', () => {
		expect(
			countActiveSettings( {
				offset: { Desktop: 2, Tablet: 2, Mobile: 2 },
				featuredFirst: true,
				carouselLabel: 'New arrivals',
			} )
		).toEqual( { ...none, more: 3 } );
	} );

	it( 'leaves out the settings the source does not show', () => {
		// Hand-picked products show neither the filters nor the offset.
		expect(
			countActiveSettings( {
				productSource: 'picked',
				featuredFilter: 'only',
				priceMin: '10',
				productKeyword: 'shirt',
				offset: { Desktop: 2, Tablet: 2, Mobile: 2 },
				featuredFirst: true,
			} )
		).toEqual( none );
		// The source's own brands and taxonomy are not filters.
		expect(
			countActiveSettings( {
				productSource: 'brand',
				productBrands: [ 3 ],
			} ).filters
		).toBe( 0 );
		expect(
			countActiveSettings( {
				productSource: 'taxonomy',
				productTaxonomy: 'pwb-brand',
			} ).filters
		).toBe( 0 );
		// The on sale source has no sale filter, featured no featured filter.
		expect(
			countActiveSettings( {
				productSource: 'on_sale',
				saleFilter: 'not_on_sale',
			} ).filters
		).toBe( 0 );
		expect(
			countActiveSettings( {
				productSource: 'featured',
				featuredFilter: 'exclude',
				featuredFirst: true,
			} )
		).toEqual( none );
		// Only free products have no price range.
		expect(
			countActiveSettings( {
				freeProducts: 'only',
				priceMax: '50',
			} ).filters
		).toBe( 1 );
		// Featured first applies only while every product may show.
		expect(
			countActiveSettings( {
				featuredFilter: 'exclude',
				featuredFirst: true,
			} )
		).toEqual( { ...none, filters: 1 } );
		// Ranked sources keep their order, so featured first does not apply.
		expect(
			countActiveSettings( {
				productSource: 'best_selling',
				featuredFirst: true,
			} ).more
		).toBe( 0 );
	} );

	it( 'counts exclusions for every source', () => {
		expect(
			countActiveSettings( {
				productSource: 'picked',
				excludeTags: [ 5 ],
			} ).exclude
		).toBe( 1 );
	} );

	it( 'reads what kind of list a source makes', () => {
		expect( readSourceKind( 'picked' ) ).toEqual( {
			isPicked: true,
			isSetList: true,
			isRanked: false,
			isProductList: false,
			isSetOrder: false,
			isRecent: false,
		} );
		expect( readSourceKind( 'in_cart' ) ).toMatchObject( {
			isSetOrder: true,
			isRecent: true,
		} );
		expect( readSourceKind( 'upsells' ) ).toMatchObject( {
			isProductList: true,
			isSetOrder: true,
			isRecent: false,
		} );
		expect( readSourceKind( 'top_rated' ).isRanked ).toBe( true );
		expect( readSourceKind( 'sku' ).isSetList ).toBe( true );
	} );
} );
