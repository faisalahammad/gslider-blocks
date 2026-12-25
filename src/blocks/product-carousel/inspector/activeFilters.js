/**
 * Settings in use per group of the Products panel, so a group header can say
 * how many of its settings are in use and a group with one starts open.
 *
 * A setting is in use when it differs from its default and the panel shows it
 * for the chosen source; a setting the source hides does not count.
 */

/**
 * Internal dependencies
 */
import {
	PRODUCT_LIST_SOURCES,
	PRODUCT_TYPES,
	parseProductQueryOptions,
} from '../../../utils/getProductQueryArgs';
import { VARIATION_CARD_SOURCES } from '../components/variationCards';

/**
 * What kind of list a source makes, which decides the controls it shows.
 *
 * @param {string} source Product source.
 * @return {Object} Flags of the source.
 */
export const readSourceKind = ( source ) => {
	const isPicked = source === 'picked';
	// Sources each visitor's browser fills in.
	const isRecent = source === 'recently_viewed' || source === 'in_cart';
	return {
		isPicked,
		// Hand-picked and SKU lists show every product they find, in their order.
		isSetList: isPicked || source === 'sku',
		// Best selling and top rated keep WooCommerce's order; categories and tags only narrow them.
		isRanked: source === 'best_selling' || source === 'top_rated',
		// Related products, upsells and cross-sells are lists of one product.
		isProductList: PRODUCT_LIST_SOURCES.includes( source ),
		// Upsells, cross-sells and the visitor's own lists keep their own order.
		isSetOrder:
			source === 'upsells' || source === 'cross_sells' || isRecent,
		isRecent,
	};
};

/**
 * Whether a text attribute holds more than white space.
 *
 * @param {*} value Attribute value.
 * @return {boolean} Whether it is filled in.
 */
const hasText = ( value ) =>
	typeof value === 'string' ? value.trim() !== '' : Boolean( value );

/**
 * Whether an array attribute holds anything.
 *
 * @param {*} value Attribute value.
 * @return {boolean} Whether it has items.
 */
const hasItems = ( value ) => Array.isArray( value ) && value.length > 0;

/**
 * Number of settings in use in each group of the Products panel.
 *
 * @param {Object} attributes Block attributes.
 * @return {{filters: number, exclude: number, more: number}} Counts per group.
 */
export const countActiveSettings = ( attributes = {} ) => {
	const options = parseProductQueryOptions( attributes );
	const { source } = options;
	const {
		isPicked,
		isSetList,
		isRanked,
		isProductList,
		isSetOrder,
		isRecent,
	} = readSourceKind( source );
	const featuredFilter = attributes.featuredFilter || 'all';
	const hiddenTypes = Array.isArray( attributes.hiddenProductTypes )
		? attributes.hiddenProductTypes
		: [];

	const filters = [
		source !== 'brand' && options.brands.length > 0,
		source !== 'taxonomy' && options.taxonomy !== '',
		options.attribute !== '',
		VARIATION_CARD_SOURCES.includes( source ) &&
			( attributes.variationCards || 'off' ) !== 'off',
		! isPicked && source !== 'featured' && featuredFilter !== 'all',
		! isPicked && ( attributes.freeProducts || 'include' ) !== 'include',
		! isPicked &&
			( attributes.freeProducts || 'include' ) !== 'only' &&
			( hasText( attributes.priceMin ) ||
				hasText( attributes.priceMax ) ),
		! isPicked && hasItems( attributes.stockStatuses ),
		! isPicked && Boolean( attributes.lowStockOnly ),
		! isPicked && Boolean( attributes.onlyWithImage ),
		! isPicked && hasText( attributes.productKeyword ),
		! isPicked && hasItems( attributes.productAuthors ),
		! isPicked && hasText( attributes.productMetaKey ),
		! isPicked &&
			( PRODUCT_TYPES.some( ( type ) => hiddenTypes.includes( type ) ) ||
				( attributes.downloadableFilter || 'all' ) !== 'all' ||
				( attributes.virtualFilter || 'all' ) !== 'all' ),
		! isPicked && ( attributes.publishedRange || 'any' ) !== 'any',
		source !== 'on_sale' && ( attributes.saleFilter || 'all' ) !== 'all',
	];

	const exclude = [
		hasItems( attributes.excludeCategories ),
		hasItems( attributes.excludeTags ),
		options.excludeProducts.length > 0,
		Boolean( attributes.hideOutOfStock ),
	];

	const more = [
		! isSetList && ! isProductList && ! isRecent && options.offset > 0,
		! isSetList &&
			! isRanked &&
			! isSetOrder &&
			source !== 'featured' &&
			featuredFilter === 'all' &&
			Boolean( attributes.featuredFirst ),
		hasText( attributes.carouselLabel ),
	];

	const count = ( list ) => list.filter( Boolean ).length;
	return {
		filters: count( filters ),
		exclude: count( exclude ),
		more: count( more ),
	};
};
