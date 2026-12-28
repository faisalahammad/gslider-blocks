/**
 * Builds the Store API request of the Product Carousel editor preview.
 *
 * Mirrors GSlider\Query\ProductQueryBuilder (PHP), which renders the front
 * end: the same sources, limits and fallbacks, so the preview shows the
 * products the page will show.
 */
import { date as siteDate } from '@wordpress/date';
import { parsePostIds } from './getPostQueryArgs';
import type { ProductTaxonomies, StoreProduct, StoreQueryArgs } from './types';

/** As saved in the post. Each read below checks what it gets. */
type Attributes = Record< string, unknown >;

type ProductQueryOptions = ReturnType< typeof parseProductQueryOptions >;

type PublishedRange = Pick< StoreQueryArgs, 'after' | 'before' >;

/** Arguments of a core REST request that only lists product IDs. */
type ProductIdArgs = {
	per_page: number;
	_fields: string;
	downloadable?: string;
	virtual?: string;
	author?: number[];
	author_exclude?: number[];
	meta_key?: string;
	meta_compare?: string;
	meta_value?: string;
};

/** Product sources, as ProductQueryBuilder::SOURCES. */
export const PRODUCT_SOURCES = [
	'latest',
	'featured',
	'on_sale',
	'best_selling',
	'top_rated',
	'related',
	'upsells',
	'cross_sells',
	'category',
	'tag',
	'brand',
	'taxonomy',
	'picked',
	'sku',
	'recently_viewed',
	'in_cart',
];

/**
 * Sources of products chosen one by one, as ProductQueryBuilder::CHOSEN_SOURCES:
 * every product found shows, in the order given, and the filters leave them
 * as chosen.
 */
export const CHOSEN_SOURCES = [ 'picked', 'sku' ];

/** Sources that show products of one product, as ProductQueryBuilder::PRODUCT_SOURCES. */
export const PRODUCT_LIST_SOURCES = [ 'related', 'upsells', 'cross_sells' ];

/** Fallbacks of those sources, as ProductQueryBuilder::RELATED_FALLBACKS. */
export const RELATED_FALLBACKS = [
	'none',
	'latest',
	'featured',
	'on_sale',
	'best_selling',
	'top_rated',
];

/** Orders, as ProductQueryBuilder::ORDERBY. */
/** Any time, between two dates, or the last days. */
export const PUBLISHED_RANGES = [ 'any', 'dates', 'last_days' ];

/**
 * A price from a field, as ProductQueryBuilder::read_price() reads it.
 *
 * @param raw Field value.
 * @return Zero or above, or null when empty.
 */
export const readPrice = ( raw: unknown ) => {
	const text = String( raw ?? '' )
		.trim()
		.replace( ',', '.' );
	if ( text === '' || ! NUMERIC.test( text ) ) {
		return null;
	}
	return Math.max( 0, Number( text ) );
};

/**
 * The Store API price arguments, in the currency's minor units.
 *
 * @param options Parsed options.
 * @return `min_price` and `max_price` when set.
 */
/**
 * The price range the options ask for, as ProductQueryBuilder::price_ids() reads it.
 *
 * @param options Parsed options.
 * @return Lowest and highest price, each a number or null.
 */
const priceRange = ( options: ProductQueryOptions ) => {
	let { priceMin: min, priceMax: max } = options;
	if ( options.freeProducts === 'only' ) {
		min = 0;
		max = 0;
	}
	if ( min !== null && max !== null && min > max ) {
		[ min, max ] = [ max, min ];
	}
	return [ min, max ];
};

/**
 * Whether the highest price is zero. The Store API skips a zero price
 * filter, so the preview asks for one minor unit and keeps the free ones.
 *
 * @param options Parsed options.
 * @return True for a highest price of zero.
 */
const isZeroMaxPrice = ( options: ProductQueryOptions ) =>
	! CHOSEN_SOURCES.includes( options.source ) &&
	priceRange( options )[ 1 ] === 0;

const priceArgs = ( options: ProductQueryOptions ) => {
	const unit =
		10 **
		( window?.wcSettings?.currency?.minorUnit ??
			window?.wc?.wcSettings?.CURRENCY?.minorUnit ??
			2 );
	let [ min, max ] = priceRange( options );
	const args: Pick< StoreQueryArgs, 'min_price' | 'max_price' > = {};
	if ( options.freeProducts === 'exclude' && ( min === null || min <= 0 ) ) {
		min = 1 / unit;
	}
	if ( min !== null ) {
		args.min_price = Math.round( min * unit );
	}
	if ( max !== null ) {
		args.max_price = Math.max( 1, Math.round( max * unit ) );
	}
	return args;
};

/** Longest keyword read, in characters. */
export const MAX_KEYWORD_LENGTH = 100;

/** Most days "published in the last days" reaches back. */
export const MAX_LAST_DAYS = 3650;

/**
 * The keyword as plain text, at most MAX_KEYWORD_LENGTH characters.
 *
 * @param value Raw attribute.
 * @return Keyword, or an empty string.
 */
export const readKeyword = ( value: unknown ) =>
	typeof value === 'string' || typeof value === 'number'
		? String( value )
				.replace( /<[^>]*>/g, '' )
				.replace( /\s+/g, ' ' )
				.trim()
				.slice( 0, MAX_KEYWORD_LENGTH )
		: '';

/**
 * A valid `Y-m-d` date, or an empty string.
 *
 * @param value Raw date.
 * @return Date.
 */
export const readDate = ( value: unknown ) => {
	const text = typeof value === 'string' ? value.trim() : '';
	if ( ! /^\d{4}-\d{2}-\d{2}$/.test( text ) ) {
		return '';
	}
	const parsed = new Date( `${ text }T00:00:00Z` );
	return ! Number.isNaN( parsed.getTime() ) &&
		parsed.toISOString().slice( 0, 10 ) === text
		? text
		: '';
};

/**
 * A `Y-m-dTH:i:s` time a number of seconds from a date-time, by the
 * calendar alone, so no timezone moves it.
 *
 * @param dateTime `Y-m-dTH:i:s`.
 * @param seconds  Seconds to add.
 * @return `Y-m-dTH:i:s`.
 */
const shiftTime = ( dateTime: string, seconds: number ) =>
	new Date( new Date( `${ dateTime }Z` ).getTime() + seconds * 1000 )
		.toISOString()
		.slice( 0, 19 );

/**
 * The Store API's `after` and `before` for a publish date range. The Store
 * API compares them with the publish date strictly, so whole days run from
 * the second before the first day to midnight after the last; the last days
 * reach back from now in the site's timezone, as the publish date is stored.
 *
 * @param published Range from parseProductQueryOptions().
 * @param now       Current time in milliseconds.
 * @return `after` and `before`, as they apply.
 */
export const publishedArgs = (
	published: ProductQueryOptions[ 'published' ],
	now = Date.now()
): PublishedRange => {
	if ( published.range === 'last_days' ) {
		return {
			after: siteDate( 'Y-m-d\\TH:i:s', now - published.days * 86400000 ),
		};
	}
	if ( published.range !== 'dates' ) {
		return {};
	}
	const args: PublishedRange = {};
	if ( published.after ) {
		args.after = shiftTime( `${ published.after }T00:00:00`, -1 );
	}
	if ( published.before ) {
		args.before = shiftTime( `${ published.before }T23:59:59`, 1 );
	}
	return args;
};

/** WooCommerce's product types, each shown unless unchecked. */
export const PRODUCT_TYPES = [ 'simple', 'variable', 'grouped', 'external' ];

/** Downloadable and virtual filters: every product, only those, or none of them. */
export const FLAG_FILTERS = [ 'all', 'only', 'exclude' ];

/**
 * Unique slugs, as ProductQueryBuilder::read_slugs().
 *
 * @param raw Attribute value.
 * @return Slugs.
 */
const readSlugs = ( raw: unknown ) =>
	Array.isArray( raw )
		? [
				...new Set(
					raw
						.map( ( value ) =>
							typeof value === 'string' ||
							typeof value === 'number'
								? sanitizeKey( String( value ) )
								: ''
						)
						.filter( Boolean )
				),
		  ]
		: [];

/**
 * A downloadable or virtual filter from FLAG_FILTERS.
 *
 * @param raw Attribute value.
 * @return Filter.
 */
const readFlagFilter = ( raw: unknown ) => {
	const filter = sanitizeKey( typeof raw === 'string' ? raw : 'all' );
	return FLAG_FILTERS.includes( filter ) ? filter : 'all';
};

/** Every product, products on sale only, or products not on sale. */
export const SALE_FILTERS = [ 'all', 'on_sale', 'not_on_sale' ];

export const PRODUCT_ORDER_BY = [
	'date',
	'title',
	'rand',
	'price',
	'popularity',
	'rating',
	'comment_count',
	'modified',
	'slug',
	'menu_order',
	'id',
	'meta_value_num',
];

/** Sources whose order is their own: a set list, or WooCommerce's ranking. */
export const OWN_ORDER_SOURCES = [
	'picked',
	'sku',
	'upsells',
	'cross_sells',
	'best_selling',
	'top_rated',
];

/**
 * A custom field key the query may read, as ProductQueryBuilder reads it:
 * not protected (not starting with an underscore), at most 255 characters.
 *
 * @param value Raw key.
 * @return Key, or an empty string.
 */
export const readMetaKey = ( value: unknown ) => {
	const key = typeof value === 'string' ? value.trim() : '';
	return key && ! key.startsWith( '_' ) && key.length <= 255 ? key : '';
};

/** Most products one block shows, as ProductQueryBuilder::MAX_PRODUCTS. */
export const MAX_PRODUCTS = 30;

/** Largest offset, as ProductQueryBuilder::MAX_OFFSET. */
const MAX_OFFSET = 100;

/** Store API route of the product list. */
export const STORE_PRODUCTS_PATH = '/wc/store/v1/products';

/** A decimal number, as PHP's is_numeric() reads a string. */
const NUMERIC = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/;

/**
 * Lower-case a value and keep `a-z`, `0-9`, `_` and `-`, as WordPress's
 * sanitize_key() does.
 *
 * @param value Raw value.
 * @return Key.
 */
const sanitizeKey = ( value: unknown ) =>
	String( value ?? '' )
		.toLowerCase()
		.replace( /[^a-z0-9_\-]/g, '' );

/**
 * Whether a value is set and not empty, as PHP's `! empty()` reads it: the
 * string "0" counts as empty.
 *
 * @param value Raw value.
 * @return True when the value is not empty.
 */
const notEmpty = ( value: unknown ) => Boolean( value ) && value !== '0';

/**
 * Read a whole number that may be stored per device; the desktop value
 * applies, as ProductQueryBuilder::read_desktop_int().
 *
 * @param attributes Block attributes.
 * @param key        Attribute name.
 * @param fallback   Value when the attribute is missing or not a number.
 * @return Whole number.
 */
const readDesktopInt = (
	attributes: Attributes,
	key: string,
	fallback: number
) => {
	let value = attributes[ key ];
	if ( value === undefined || value === null ) {
		return fallback;
	}
	if ( typeof value === 'object' && ! Array.isArray( value ) ) {
		value = ( value as { Desktop?: unknown } ).Desktop ?? fallback;
	}
	const numeric =
		( typeof value === 'number' && Number.isFinite( value ) ) ||
		( typeof value === 'string' && NUMERIC.test( value ) );
	return numeric ? Math.trunc( Number( value ) ) : fallback;
};

/**
 * Read positive term IDs, as ProductQueryBuilder::read_term_ids().
 *
 * @param raw Attribute value.
 * @return Term IDs without duplicates.
 */
const readTermIds = ( raw: unknown ) => {
	if ( ! Array.isArray( raw ) ) {
		return [];
	}
	const ids = raw
		.map( ( value ) => parseInt( value, 10 ) )
		.filter( ( id ) => id > 0 );
	return [ ...new Set( ids ) ];
};

/**
 * Read a comma-separated list of SKUs as ProductQueryBuilder::read_skus()
 * does: markup stripped, trimmed, without empty or repeated entries, at
 * most MAX_PRODUCTS.
 *
 * @param raw Attribute value.
 * @return SKUs in the order given.
 */
export const readSkus = ( raw: unknown ) => {
	if ( typeof raw !== 'string' ) {
		return [];
	}
	const skus: string[] = [];
	raw.split( ',' ).forEach( ( part ) => {
		const sku = part.replace( /<[^>]*>/g, '' ).trim();
		if ( sku && ! skus.includes( sku ) ) {
			skus.push( sku );
		}
	} );
	return skus.slice( 0, MAX_PRODUCTS );
};

/**
 * Read the products and variations the Store API found for the SKUs: each
 * SKU gives its product, a variation its parent, in the order given.
 *
 * @param skus  SKUs.
 * @param found Store API products and variations.
 * @return Product IDs and SKUs not found.
 */
export const matchSkus = ( skus: string[], found: StoreProduct[] ) => {
	const ids: number[] = [];
	const unknown: string[] = [];
	skus.forEach( ( sku ) => {
		const item = found.find(
			( product ) =>
				String( product.sku || '' ).toLowerCase() === sku.toLowerCase()
		);
		const id = item ? Number( item.parent ) || Number( item.id ) : 0;
		if ( ! id ) {
			unknown.push( sku );
		} else if ( ! ids.includes( id ) ) {
			ids.push( id );
		}
	} );
	return { ids, unknown };
};

/**
 * The chosen order, cleaned: an unknown one is the default. The query falls
 * back to the date on its own while a custom field order has no key.
 *
 * @param value Raw order.
 * @return Order.
 */
export const readProductOrderBy = ( value: unknown ) => {
	const orderBy = sanitizeKey( value ?? 'date' );
	return PRODUCT_ORDER_BY.includes( orderBy ) ? orderBy : 'date';
};

/**
 * Parse the query attributes; a missing attribute means its default.
 * Mirrors ProductQueryBuilder::parse_query_options().
 *
 * @param attributes Block attributes.
 * @return Sanitized query options.
 */
export const parseProductQueryOptions = ( attributes: Attributes = {} ) => {
	const source = sanitizeKey( attributes.productSource ?? 'latest' );
	const orderMetaKey = readMetaKey( attributes.orderMetaKey );
	let orderBy = readProductOrderBy( attributes.orderBy );
	// A custom field order needs a key it may read; without one, newest first.
	if ( orderBy === 'meta_value_num' && ! orderMetaKey ) {
		orderBy = 'date';
	}
	const order = sanitizeKey( attributes.order ?? 'desc' );
	const relatedFallback = sanitizeKey( attributes.relatedFallback ?? 'none' );
	const saleFilter = sanitizeKey( attributes.saleFilter ?? 'all' );
	const publishedRange = sanitizeKey( attributes.publishedRange ?? 'any' );
	let publishedAfter = readDate( attributes.publishedAfter );
	let publishedBefore = readDate( attributes.publishedBefore );
	// Dates typed the wrong way round still make a range.
	if (
		publishedAfter &&
		publishedBefore &&
		publishedAfter > publishedBefore
	) {
		[ publishedAfter, publishedBefore ] = [
			publishedBefore,
			publishedAfter,
		];
	}
	const lastDays = parseInt(
		( attributes.publishedLastDays ?? 30 ) as string,
		10
	);

	return {
		source: PRODUCT_SOURCES.includes( source ) ? source : 'latest',
		count: Math.max(
			1,
			Math.min(
				MAX_PRODUCTS,
				readDesktopInt( attributes, 'productsPerPage', 6 )
			)
		),
		offset: Math.max(
			0,
			Math.min( MAX_OFFSET, readDesktopInt( attributes, 'offset', 0 ) )
		),
		orderBy,
		orderMetaKey: orderBy === 'meta_value_num' ? orderMetaKey : '',
		featuredFirst: notEmpty( attributes.featuredFirst ),
		order: [ 'asc', 'desc' ].includes( order ) ? order : 'desc',
		categories: readTermIds( attributes.productCategories ),
		tags: readTermIds( attributes.productTags ),
		includeProducts: parsePostIds( attributes.includeProducts ?? '' ),
		skus: readSkus( attributes.productSkus ),
		hideOutOfStock: notEmpty( attributes.hideOutOfStock ),
		onlyWithImage: notEmpty( attributes.onlyWithImage ),
		stockStatuses: [ 'instock', 'outofstock', 'onbackorder' ].filter(
			( status ) =>
				Array.isArray( attributes.stockStatuses ) &&
				attributes.stockStatuses.includes( status )
		),
		lowStockOnly: notEmpty( attributes.lowStockOnly ),
		saleFilter: SALE_FILTERS.includes( saleFilter ) ? saleFilter : 'all',
		keyword: readKeyword( attributes.productKeyword ),
		hiddenTypes: readSlugs( attributes.hiddenProductTypes ),
		excludeCategories: readTermIds( attributes.excludeCategories ),
		excludeTags: readTermIds( attributes.excludeTags ),
		excludeProducts: parsePostIds( attributes.excludeProducts ?? '' ),
		downloadable: readFlagFilter( attributes.downloadableFilter ),
		virtual: readFlagFilter( attributes.virtualFilter ),
		priceMin: readPrice( attributes.priceMin ),
		priceMax: readPrice( attributes.priceMax ),
		freeProducts: [ 'only', 'exclude' ].includes(
			attributes.freeProducts as string
		)
			? ( attributes.freeProducts as string )
			: 'include',
		published: {
			range: PUBLISHED_RANGES.includes( publishedRange )
				? publishedRange
				: 'any',
			after: publishedAfter,
			before: publishedBefore,
			days: Math.max(
				1,
				Math.min(
					MAX_LAST_DAYS,
					Number.isNaN( lastDays ) ? 30 : lastDays
				)
			),
		},
		featuredFilter: [ 'only', 'exclude' ].includes(
			attributes.featuredFilter as string
		)
			? ( attributes.featuredFilter as string )
			: 'all',
		relatedProduct: Math.max(
			0,
			readDesktopInt( attributes, 'relatedProduct', 0 )
		),
		relatedFallback: RELATED_FALLBACKS.includes( relatedFallback )
			? relatedFallback
			: 'none',
		attribute: sanitizeKey( attributes.productAttribute ?? '' ),
		attributeTerms: readTermIds( attributes.productAttributeTerms ),
		brands: readTermIds( attributes.productBrands ),
		taxonomy: sanitizeKey( attributes.productTaxonomy ?? '' ),
		taxonomyTerms: readTermIds( attributes.productTaxonomyTerms ),
		attributeMatch:
			attributes.productAttributeMatch === 'all' ? 'all' : 'any',
	};
};

/**
 * Build the query arguments of `GET /wc/store/v1/products` for the block's
 * query attributes.
 *
 * - Catalog-hidden and search-only products never show:
 *   `catalog_visibility=catalog` is always sent, because the Store API
 *   returns them otherwise.
 * - A category, tag or picked source with nothing chosen returns `null`:
 *   the block shows no product, never every product.
 * - Random order has no Store API equivalent; the preview shows the newest
 *   products, the front end picks at random when the page is rendered.
 * - The related source relates to the product chosen in the block, or else
 *   to the product being edited. With neither, the fallback source shows,
 *   or nothing, as ProductQueryBuilder::resolve_product_source() does.
 * - Upsells and cross-sells have no Store API parameter: the preview shows
 *   the latest products, and the editor says the page shows the real list.
 * - A product attribute with chosen terms narrows every source; any or all
 *   of the terms must match, as on the front end.
 * - Chosen brands and terms of another product taxonomy narrow every source,
 *   and are the brand and taxonomy sources; those sources with nothing
 *   chosen return `null`.
 *
 * @param attributes       Block attributes.
 * @param currentProductId ID of the product being edited, 0 when it is not a product.
 * @param taxonomies       The store's taxonomies from useProductTaxonomies(), once known:
 *                         brands and another taxonomy count only when the store has them,
 *                         as ProductQueryBuilder reads them.
 * @param skuProductIds    Products of the SKUs, from useSkuLookup(), in their order.
 * @return Query arguments, or null when no product can match.
 */
export const getProductQueryArgs = (
	attributes: Attributes = {},
	currentProductId = 0,
	taxonomies: ProductTaxonomies | null = null,
	skuProductIds: number[] = []
): StoreQueryArgs | null => {
	const options = parseProductQueryOptions( attributes );
	if ( taxonomies ) {
		if ( ! taxonomies.hasBrands ) {
			options.brands = [];
		}
		if (
			! taxonomies.others.some(
				( item ) => item.slug === options.taxonomy
			)
		) {
			options.taxonomy = '';
		}
	}
	const args: StoreQueryArgs = {
		catalog_visibility: 'catalog',
		per_page: options.count,
		// Random order is previewed newest first; a custom field order comes
		// from getProductOrderIdArgs(), with newest first until it arrives.
		orderby: [ 'rand', 'meta_value_num' ].includes( options.orderBy )
			? 'date'
			: options.orderBy,
		order: options.orderBy === 'rand' ? 'desc' : options.order,
	};

	switch ( options.source ) {
		case 'featured':
			args.featured = true;
			break;

		case 'on_sale':
			args.on_sale = true;
			break;

		case 'best_selling':
		case 'top_rated':
			// WooCommerce's catalog orders, as on the front end: most sales, or
			// highest rating and then most reviews.
			args.orderby =
				options.source === 'best_selling' ? 'popularity' : 'rating';
			args.order = 'desc';
			if ( options.categories.length ) {
				args.category = options.categories.join( ',' );
				args.category_operator = 'in';
			}
			if ( options.tags.length ) {
				args.tag = options.tags.join( ',' );
				args.tag_operator = 'in';
			}
			break;

		case 'related': {
			const product = options.relatedProduct || currentProductId;
			if ( ! product ) {
				return options.relatedFallback === 'none'
					? null
					: getProductQueryArgs(
							{
								...attributes,
								productSource: options.relatedFallback,
							},
							0,
							taxonomies
					  );
			}
			// The Store API relates products as wc_get_related_products() does, up to per_page.
			args.related = product;
			break;
		}
		case 'upsells':
		case 'cross_sells':
			args.orderby = 'date';
			args.order = 'desc';
			break;
		case 'recently_viewed':
		case 'in_cart':
			// Each visitor's own products fill it on the page; the editor shows the fallback or the latest.
			return getProductQueryArgs(
				{
					...attributes,
					productSource:
						options.relatedFallback === 'none'
							? 'latest'
							: options.relatedFallback,
				},
				0,
				taxonomies
			);
		case 'category':
			if ( ! options.categories.length ) {
				return null;
			}
			args.category = options.categories.join( ',' );
			args.category_operator = 'in';
			break;

		case 'tag':
			if ( ! options.tags.length ) {
				return null;
			}
			args.tag = options.tags.join( ',' );
			args.tag_operator = 'in';
			break;

		case 'brand':
			if ( ! options.brands.length ) {
				return null;
			}
			break;
		case 'taxonomy':
			if ( ! options.taxonomy || ! options.taxonomyTerms.length ) {
				return null;
			}
			break;
		case 'picked':
			if ( ! options.includeProducts.length ) {
				return null;
			}
			args.include = options.includeProducts;
			args.per_page = options.includeProducts.length;
			args.orderby = 'include';
			delete args.order;
			break;
		case 'sku':
			// The SKUs' products, as ProductQueryBuilder::product_ids_by_sku() finds them.
			if ( ! skuProductIds.length ) {
				return null;
			}
			args.include = skuProductIds;
			args.per_page = skuProductIds.length;
			args.orderby = 'include';
			delete args.order;
			break;
	}

	if ( options.brands.length ) {
		args.brand = options.brands.join( ',' );
		args.brand_operator = 'in';
	}
	if ( options.taxonomy && options.taxonomyTerms.length ) {
		// The Store API reads any product taxonomy under this prefix.
		args[ `_unstable_tax_${ options.taxonomy }` as const ] =
			options.taxonomyTerms.join( ',' );
		args[ `_unstable_tax_${ options.taxonomy }_operator` as const ] = 'in';
	}

	if ( options.attribute && options.attributeTerms.length ) {
		args.attributes = [
			{
				attribute: options.attribute,
				term_id: options.attributeTerms,
				operator: options.attributeMatch === 'all' ? 'and' : 'in',
			},
		];
	}

	// Hand-picked products and a product's own lists are set lists; an offset does not apply.
	if (
		! CHOSEN_SOURCES.includes( options.source ) &&
		! PRODUCT_LIST_SOURCES.includes( options.source ) &&
		options.offset > 0
	) {
		args.offset = options.offset;
	}

	if ( options.hideOutOfStock ) {
		args.stock_status = [ 'instock', 'onbackorder' ];
	}

	// Featured only, or not featured, as on the page.
	if (
		options.featuredFilter !== 'all' &&
		options.source !== 'featured' &&
		! CHOSEN_SOURCES.includes( options.source )
	) {
		args.featured = options.featuredFilter === 'only';
	}

	// Chosen stock statuses; with sold-out products hidden too, both must hold.
	if (
		options.stockStatuses.length &&
		! CHOSEN_SOURCES.includes( options.source )
	) {
		args.stock_status = args.stock_status
			? options.stockStatuses.filter( ( status ) =>
					args.stock_status!.includes( status )
			  )
			: options.stockStatuses;
		if ( ! args.stock_status.length ) {
			return null;
		}
	}

	// The Store API cannot filter by image, low stock or a zero price: ask for more, and the preview keeps the matching ones.
	if (
		( options.onlyWithImage ||
			options.lowStockOnly ||
			isZeroMaxPrice( options ) ) &&
		! CHOSEN_SOURCES.includes( options.source )
	) {
		args.per_page = Math.min( 100, options.count + 20 );
	}

	// A price range or free products narrow every source; the Store API takes minor units.
	if ( ! CHOSEN_SOURCES.includes( options.source ) ) {
		Object.assign( args, priceArgs( options ) );
	}

	// A keyword, a publish date range and the product types narrow every
	// source; picks stay as picked. The Store API's search matches the name
	// and the SKU; it reads any product taxonomy under its `_unstable_tax_` prefix.
	if ( ! CHOSEN_SOURCES.includes( options.source ) ) {
		if ( options.hiddenTypes.length ) {
			// A comma-separated list: the Store API refuses an array here.
			args._unstable_tax_product_type = options.hiddenTypes.join( ',' );
			args._unstable_tax_product_type_operator = 'not_in';
		}
		if ( options.keyword ) {
			args.search = options.keyword;
		}
		Object.assign( args, publishedArgs( options.published ) );
	}

	// An excluded product never shows, in any source; a set list loses it.
	if ( options.excludeProducts.length ) {
		if ( Array.isArray( args.include ) ) {
			args.include = args.include.filter(
				( id ) => ! options.excludeProducts.includes( Number( id ) )
			);
			if ( ! args.include.length ) {
				return null;
			}
			args.per_page = args.include.length;
		} else {
			args.exclude = options.excludeProducts;
		}
	}

	// On sale only, or not on sale: narrows every source but On Sale itself.
	if ( options.saleFilter !== 'all' && options.source !== 'on_sale' ) {
		args.on_sale = options.saleFilter === 'on_sale';
	}

	return args;
};

/** Core REST route of products, which can filter by author and custom field. */
export const CORE_PRODUCTS_PATH = '/wp/v2/product';

/** Comparisons a custom field filter allows (Helper::META_COMPARE_OPERATORS). */
export const META_COMPARE_OPERATORS = [
	'=',
	'!=',
	'>',
	'>=',
	'<',
	'<=',
	'LIKE',
	'NOT LIKE',
	'EXISTS',
	'NOT EXISTS',
];

/**
 * The custom field filter as the page reads it: a protected key (starting
 * with an underscore) is not read.
 *
 * @param attributes Block attributes.
 * @return Filter; an empty key when off.
 */
export const readMetaFilter = ( attributes: Attributes = {} ) => {
	const raw =
		typeof attributes.productMetaKey === 'string'
			? attributes.productMetaKey.trim()
			: '';
	const compare = String( attributes.productMetaCompare ?? '=' )
		.trim()
		.toUpperCase();
	return {
		key: raw && ! raw.startsWith( '_' ) && raw.length <= 255 ? raw : '',
		value:
			typeof attributes.productMetaValue === 'string' ||
			typeof attributes.productMetaValue === 'number'
				? String( attributes.productMetaValue )
				: '',
		compare: META_COMPARE_OPERATORS.includes( compare ) ? compare : '=',
	};
};

/**
 * Arguments of the core REST request that lists the products of the chosen
 * authors or with the custom field, which the Store API cannot filter by.
 * The editor preview then asks the Store API for those products. Null when
 * neither filter applies; picked products stay as picked.
 *
 * GSlider's QueryManager reads the custom field only for users who can edit
 * posts, and never a protected key.
 *
 * @param attributes Block attributes.
 * @return Request arguments.
 */
export const getProductIdArgs = ( attributes: Attributes = {} ) => {
	const { source } = parseProductQueryOptions( attributes );
	if ( CHOSEN_SOURCES.includes( source ) ) {
		return null;
	}
	const authors = readTermIds( attributes.productAuthors );
	const meta = readMetaFilter( attributes );
	const downloadable = readFlagFilter( attributes.downloadableFilter );
	const virtual = readFlagFilter( attributes.virtualFilter );
	if (
		! authors.length &&
		! meta.key &&
		downloadable === 'all' &&
		virtual === 'all'
	) {
		return null;
	}
	const args: ProductIdArgs = { per_page: 100, _fields: 'id' };
	// GSlider's ProductRestQuery reads them as the page does.
	if ( downloadable !== 'all' ) {
		args.downloadable = downloadable;
	}
	if ( virtual !== 'all' ) {
		args.virtual = virtual;
	}
	if ( authors.length ) {
		args[
			attributes.productAuthorFilter === 'exclude'
				? 'author_exclude'
				: 'author'
		] = authors;
	}
	if ( meta.key ) {
		args.meta_key = meta.key;
		args.meta_compare = meta.compare;
		if ( ! [ 'EXISTS', 'NOT EXISTS' ].includes( meta.compare ) ) {
			args.meta_value = meta.value;
		}
	}
	return args;
};

/**
 * Narrow Store API arguments to the products found by getProductIdArgs(): a
 * list of IDs already asked for keeps its order. Null when none is left.
 *
 * @param args Store API arguments.
 * @param ids  Products found.
 * @return Store API arguments.
 */
export const narrowToIds = (
	args: StoreQueryArgs,
	ids: unknown[]
): StoreQueryArgs | null => {
	const found = ids.map( Number ).filter( ( id ) => id > 0 );
	const kept = Array.isArray( args.include )
		? args.include.filter( ( id ) => found.includes( Number( id ) ) )
		: found;
	return kept.length ? { ...args, include: kept } : null;
};

/**
 * The source the editor previews: Recently Viewed and In the Cart show their
 * fallback, or the latest products.
 *
 * @param options Options from parseProductQueryOptions().
 * @return Source.
 */
const previewSource = ( options: ProductQueryOptions ) => {
	if ( ! [ 'recently_viewed', 'in_cart' ].includes( options.source ) ) {
		return options.source;
	}
	return options.relatedFallback === 'none'
		? 'latest'
		: options.relatedFallback;
};

/**
 * Arguments of the core REST request that lists the products in the order of
 * a numeric custom field, which the Store API cannot order by, or by number
 * of reviews with ties broken by product ID as on the page; the preview then
 * asks the Store API for them in that order. As on the page, a product
 * without the custom field does not show. Null for any other order and for
 * sources with their own order.
 *
 * @param attributes Block attributes.
 * @return Request arguments.
 */
export const getProductOrderIdArgs = ( attributes: Attributes = {} ) => {
	const options = parseProductQueryOptions( attributes );
	if (
		! [ 'meta_value_num', 'comment_count' ].includes( options.orderBy ) ||
		OWN_ORDER_SOURCES.includes( previewSource( options ) )
	) {
		return null;
	}
	return {
		per_page: 100,
		_fields: 'id',
		orderby: options.orderBy,
		...( options.orderBy === 'meta_value_num'
			? { meta_key: options.orderMetaKey }
			: {} ),
		order: options.order,
	};
};

/**
 * Store API arguments for products in a given order: those already asked
 * for, if any, in that order. Null when none is left.
 *
 * @param args    Store API arguments.
 * @param ordered Products in order.
 * @return Store API arguments.
 */
export const orderByIds = (
	args: StoreQueryArgs,
	ordered: unknown[]
): StoreQueryArgs | null => {
	const keep = Array.isArray( args.include )
		? new Set( args.include.map( Number ) )
		: null;
	const list = ordered
		.map( Number )
		.filter( ( id ) => id > 0 && ( ! keep || keep.has( id ) ) );
	if ( ! list.length ) {
		return null;
	}
	const { order, ...rest } = args;
	return { ...rest, include: list, orderby: 'include' };
};

/**
 * Whether the preview puts featured products first, as the page does: not
 * for sources with their own order, featured products only, or a featured
 * filter.
 *
 * @param attributes Block attributes.
 * @param args       Store API arguments.
 * @return Whether featured products come first.
 */
export const showsFeaturedFirst = (
	attributes: Attributes,
	args: StoreQueryArgs | null
) => {
	const options = parseProductQueryOptions( attributes );
	return (
		options.featuredFirst &&
		Boolean( args ) &&
		! OWN_ORDER_SOURCES.includes( previewSource( options ) ) &&
		args!.featured === undefined
	);
};

/**
 * Arguments of the core REST request that lists the products in excluded
 * categories or tags. The Store API reads `product_cat` only as its
 * `category` filter, which the inclusions use, so the preview leaves these
 * products out by ID (up to 100). Null without excluded terms.
 *
 * @param attributes Block attributes.
 * @return Request arguments.
 */
export const getProductExcludeIdArgs = ( attributes: Attributes = {} ) => {
	const categories = readTermIds( attributes.excludeCategories );
	const tags = readTermIds( attributes.excludeTags );
	if ( ! categories.length && ! tags.length ) {
		return null;
	}
	return {
		per_page: 100,
		_fields: 'id',
		...( categories.length ? { product_cat: categories } : {} ),
		...( tags.length ? { product_tag: tags } : {} ),
		tax_relation: 'OR',
	};
};

/**
 * Leave products out of Store API arguments: a list of IDs loses them,
 * otherwise they join `exclude`. Null when the list is left empty.
 *
 * @param args Store API arguments.
 * @param ids  Products to leave out.
 * @return Store API arguments.
 */
export const excludeIds = (
	args: StoreQueryArgs,
	ids: unknown[]
): StoreQueryArgs | null => {
	const out = ids.map( Number ).filter( ( id ) => id > 0 );
	if ( ! out.length ) {
		return args;
	}
	if ( Array.isArray( args.include ) ) {
		const include = args.include.filter(
			( id ) => ! out.includes( Number( id ) )
		);
		return include.length ? { ...args, include } : null;
	}
	return {
		...args,
		exclude: [ ...new Set( [ ...( args.exclude || [] ), ...out ] ) ],
	};
};

export default getProductQueryArgs;

/**
 * The preview's products with an image, with low stock and free, when those
 * are chosen, as the page's query keeps them; picked products stay as picked.
 *
 * @param products   Store API products.
 * @param attributes Block attributes.
 * @return Products to preview.
 */
export const keepWithImage = (
	products: StoreProduct[],
	attributes: Attributes = {}
) => {
	const options = parseProductQueryOptions( attributes );
	const freeOnly = isZeroMaxPrice( options );
	if (
		( ! options.onlyWithImage && ! options.lowStockOnly && ! freeOnly ) ||
		CHOSEN_SOURCES.includes( options.source )
	) {
		return products;
	}
	return products
		.filter(
			( product ) =>
				! options.onlyWithImage || ( product.images || [] ).length > 0
		)
		.filter(
			// The Store API names the low stock it shows, 0 included; the page wants stock above zero.
			( product ) =>
				! options.lowStockOnly ||
				Number( product.low_stock_remaining ) > 0
		)
		.filter(
			// A highest price of zero: the lowest price, a variation's included, is zero.
			( product ) =>
				! freeOnly ||
				Number(
					product.prices?.price_range?.min_amount ??
						product.prices?.price
				) === 0
		)
		.slice( 0, options.count );
};

/**
 * How many term filters narrow the products: the categories and tags their
 * sources use, brands, another taxonomy's terms and an attribute's terms.
 * With two or more, they can match all or any.
 *
 * @param attributes Block attributes.
 * @return Number of term filters.
 */
export const countTermFilters = ( attributes: Attributes = {} ) => {
	const options = parseProductQueryOptions( attributes );
	const ranked = [ 'best_selling', 'top_rated' ].includes( options.source );
	return [
		options.categories.length &&
			( ranked || options.source === 'category' ),
		options.tags.length && ( ranked || options.source === 'tag' ),
		options.brands.length,
		options.taxonomy && options.taxonomyTerms.length,
		options.attribute && options.attributeTerms.length,
	].filter( Boolean ).length;
};
