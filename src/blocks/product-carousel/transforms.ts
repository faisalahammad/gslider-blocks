/**
 * Product Carousel transforms.
 *
 * From WooCommerce's Product Collection block, its older product grid
 * blocks, and a Post Carousel that shows products; back to Product
 * Collection. The query maps onto the carousel's own sources (collection,
 * categories, tags, hand-picked products, count and order); settings with
 * no equivalent here are dropped.
 */

/* eslint-disable import/no-unresolved */
import {
	createBlock,
	createBlocksFromInnerBlocksTemplate,
	getBlockVariations,
} from '@wordpress/blocks';
import carouselAttributes from '@Carousel/attributes/carouselAttributes';
import type {
	CollectionAttributes,
	CollectionQuery,
	LegacyGridAttributes,
	PostCarouselAttributes,
	ProductCarouselAttributes,
	SavedIds,
} from './types';
import type { BlockVariation } from '@wordpress/blocks';

/** Most products the carousel shows, as ProductQueryBuilder::MAX_PRODUCTS. */
const MAX_PRODUCTS = 30;

/** Orders WooCommerce's product blocks and the carousel share; others are dropped to the default. */
const ORDERS = [
	'date',
	'title',
	'rand',
	'price',
	'popularity',
	'rating',
	'menu_order',
];

/** The direction each order takes when the block gives none. */
const ORDER_DIRECTIONS: Record< string, string > = {
	date: 'desc',
	title: 'asc',
	rand: 'desc',
	price: 'asc',
	popularity: 'desc',
	rating: 'desc',
	menu_order: 'asc',
};

const COLLECTION = 'woocommerce/product-collection';

/** Product Collection collections and the carousel source of each. */
const COLLECTION_SOURCES: Record< string, string > = {
	featured: 'featured',
	'on-sale': 'on_sale',
	'best-sellers': 'best_selling',
	'top-rated': 'top_rated',
	'hand-picked': 'picked',
	related: 'related',
	upsells: 'upsells',
	'cross-sells': 'cross_sells',
	'by-category': 'category',
	'by-tag': 'tag',
	'new-arrivals': 'latest',
	'product-catalog': 'latest',
};

/** Older WooCommerce product grid blocks and the carousel source of each. */
const LEGACY_SOURCES: Record< string, string > = {
	'woocommerce/product-new': 'latest',
	'woocommerce/product-on-sale': 'on_sale',
	'woocommerce/product-best-sellers': 'best_selling',
	'woocommerce/product-top-rated': 'top_rated',
	'woocommerce/handpicked-products': 'picked',
	'woocommerce/product-category': 'category',
	'woocommerce/product-tag': 'tag',
};

/**
 * The same value on every device.
 *
 * @param value Value.
 * @return `{ Desktop, Tablet, Mobile }`.
 */
const everyDevice = < Value >( value: Value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

/**
 * Positive whole-number IDs, from numbers, numeric strings or `{ id }` objects.
 *
 * @param list Candidate IDs.
 * @return IDs.
 */
export const toIds = ( list?: SavedIds ) =>
	( Array.isArray( list ) ? list : [] )
		.map( ( item ) =>
			Number( item && typeof item === 'object' ? item.id : item )
		)
		.filter( ( id ) => Number.isInteger( id ) && id > 0 );

/**
 * A product count the carousel can show.
 *
 * @param value Count.
 * @return 1–30, or undefined for nothing usable.
 */
const toCount = ( value: unknown ) => {
	const count = Math.floor( Number( value ) );
	return count > 0 ? Math.min( MAX_PRODUCTS, count ) : undefined;
};

/**
 * Columns per device from a desktop column count: at most two on tablets
 * and one on phones, as the carousel's defaults.
 *
 * @param columns Desktop columns.
 * @return Columns per device.
 */
const toColumns = ( columns: unknown ) => {
	const desktop = Math.floor( Number( columns ) );
	if ( ! ( desktop > 0 ) ) {
		return undefined;
	}
	const capped = Math.min( 6, desktop );
	return { Desktop: capped, Tablet: Math.min( 2, capped ), Mobile: 1 };
};

/**
 * The order attributes for a WooCommerce order: the shared orders keep
 * theirs, the older blocks' price orders become price with their direction,
 * others are dropped.
 *
 * @param orderBy WooCommerce or WordPress order.
 * @param order   `asc` or `desc`.
 * @return `orderBy` and `order`, or nothing.
 */
const toOrder = ( orderBy?: string, order?: string ) => {
	// The older product blocks name the price order with its direction.
	if ( orderBy === 'price_asc' || orderBy === 'price_desc' ) {
		return { orderBy: 'price', order: orderBy.slice( 6 ) };
	}
	// Product Collection also calls the sales order `sales`.
	if ( orderBy === 'sales' ) {
		return toOrder( 'popularity', order );
	}
	if ( ! ORDERS.includes( orderBy! ) ) {
		return {};
	}
	const direction = String( order || '' ).toLowerCase();
	return {
		orderBy,
		order:
			direction === 'asc' || direction === 'desc'
				? direction
				: ORDER_DIRECTIONS[ orderBy! ],
	};
};

/**
 * Drop undefined values.
 *
 * @param attributes Attributes.
 * @return Attributes with values.
 */
const defined = ( attributes: Record< string, unknown > ) =>
	Object.fromEntries(
		Object.entries( attributes ).filter(
			( [ , value ] ) => value !== undefined
		)
	);

/**
 * Carousel attributes from a WooCommerce Product Collection block.
 *
 * @param attributes Product Collection attributes.
 * @return Product Carousel attributes.
 */
export const fromProductCollection = (
	attributes: CollectionAttributes = {}
) => {
	const query = attributes.query || {};
	const taxQuery = query.taxQuery || {};
	const categories = toIds( taxQuery.product_cat );
	const tags = toIds( taxQuery.product_tag );
	const picked = toIds( query.woocommerceHandPickedProducts );
	const collection = String( attributes.collection || '' ).replace(
		`${ COLLECTION }/`,
		''
	);

	let source = COLLECTION_SOURCES[ collection ];
	if ( ! source || source === 'latest' ) {
		if ( picked.length ) {
			source = 'picked';
		} else if ( query.featured ) {
			source = 'featured';
		} else if ( query.woocommerceOnSale ) {
			source = 'on_sale';
		} else if ( query.orderBy === 'popularity' ) {
			source = 'best_selling';
		} else if ( query.orderBy === 'rating' ) {
			source = 'top_rated';
		} else if ( categories.length ) {
			source = 'category';
		} else if ( tags.length ) {
			source = 'tag';
		} else {
			source = 'latest';
		}
	}

	const stock = query.woocommerceStockStatus;
	return defined( {
		productSource: source,
		productsPerPage:
			source === 'picked'
				? undefined
				: toCount( query.perPage ) &&
				  everyDevice( toCount( query.perPage ) ),
		offset:
			Number( query.offset ) > 0
				? everyDevice( Math.floor( Number( query.offset ) ) )
				: undefined,
		...( [ 'latest', 'category', 'tag', 'featured', 'on_sale' ].includes(
			source
		)
			? toOrder( query.orderBy, query.order )
			: {} ),
		productCategories: categories.length ? categories : undefined,
		productTags: tags.length ? tags : undefined,
		includeProducts: picked.length ? picked.join( ',' ) : undefined,
		hideOutOfStock:
			Array.isArray( stock ) && ! stock.includes( 'outofstock' )
				? true
				: undefined,
		carouselPerColumn: toColumns( attributes.displayLayout?.columns ),
		globalID: attributes.anchor || undefined,
	} );
};

/**
 * Carousel attributes from an older WooCommerce product grid block.
 *
 * @param name       Block name.
 * @param attributes Block attributes.
 * @return Product Carousel attributes.
 */
export const fromLegacyGrid = (
	name: string,
	attributes: LegacyGridAttributes = {}
) => {
	const source = LEGACY_SOURCES[ name ] || 'latest';
	const picked = toIds( attributes.products );
	const categories = toIds( attributes.categories );
	const tags = toIds( attributes.tags );
	const columns = Number( attributes.columns ) || 3;
	const rows = Number( attributes.rows ) || 3;
	const shown = attributes.contentVisibility || {};
	const stock = attributes.stockStatus;
	const toggle = ( key: string ) =>
		shown[ key ] === false ? everyDevice( false ) : undefined;

	return defined( {
		productSource: source,
		productsPerPage:
			source === 'picked'
				? undefined
				: everyDevice( toCount( columns * rows ) ),
		// The orders of the best sellers and top rated come with the source.
		...( [ 'latest', 'category', 'tag', 'on_sale' ].includes( source )
			? toOrder( attributes.orderby, undefined )
			: {} ),
		// Categories narrow the best sellers and top rated too; elsewhere they have no equivalent.
		productCategories:
			categories.length &&
			[ 'category', 'best_selling', 'top_rated' ].includes( source )
				? categories
				: undefined,
		productTags: tags.length && source === 'tag' ? tags : undefined,
		includeProducts: picked.length ? picked.join( ',' ) : undefined,
		hideOutOfStock:
			Array.isArray( stock ) && ! stock.includes( 'outofstock' )
				? true
				: undefined,
		carouselPerColumn: toColumns( columns ),
		showProductImage: toggle( 'image' ),
		showProductName: toggle( 'title' ),
		showProductPrice: toggle( 'price' ),
		showProductRating: toggle( 'rating' ),
		showAddToCart: toggle( 'button' ),
	} );
};

/**
 * Carousel attributes from a Post Carousel that shows products: its query
 * and every carousel setting both blocks share.
 *
 * @param attributes Post Carousel attributes.
 * @return Product Carousel attributes.
 */
export const fromPostCarousel = ( attributes: PostCarouselAttributes = {} ) => {
	const shared = Object.fromEntries(
		(
			Object.keys(
				carouselAttributes
			) as ( keyof PostCarouselAttributes )[]
		 )
			.filter( ( key ) => attributes[ key ] !== undefined )
			.map( ( key ) => [ key, attributes[ key ] ] )
	);
	const taxonomies = attributes.taxonomyQuery || {};
	const types = attributes.taxonomyFilterTypes || {};
	const included = ( slug: string ) =>
		types[ slug ] === 'exclude' ? [] : toIds( taxonomies[ slug ] );
	const categories = included( 'product_cat' );
	const tags = included( 'product_tag' );
	const picked = String( attributes.includePosts || '' )
		.split( ',' )
		.map( ( id ) => Number( id.trim() ) )
		.filter( ( id ) => Number.isInteger( id ) && id > 0 );

	let source = 'latest';
	if ( picked.length ) {
		source = 'picked';
	} else if ( categories.length ) {
		source = 'category';
	} else if ( tags.length ) {
		source = 'tag';
	}

	return defined( {
		...shared,
		productSource: source,
		productsPerPage:
			source === 'picked'
				? undefined
				: toCount( attributes.postsPerPage?.Desktop ) &&
				  everyDevice( toCount( attributes.postsPerPage!.Desktop ) ),
		offset:
			source !== 'picked' && Number( attributes.offset?.Desktop ) > 0
				? attributes.offset
				: undefined,
		...( source === 'picked'
			? {}
			: toOrder( attributes.orderBy, attributes.order ) ),
		productCategories: categories.length ? categories : undefined,
		productTags: tags.length ? tags : undefined,
		includeProducts: picked.length ? picked.join( ',' ) : undefined,
		globalID: attributes.globalID || undefined,
		globalClass: attributes.globalClass || undefined,
	} );
};

/** Carousel source and the Product Collection collection of each. */
const SOURCE_COLLECTIONS: Record< string, string > = {
	latest: 'product-catalog',
	featured: 'featured',
	on_sale: 'on-sale',
	best_selling: 'best-sellers',
	top_rated: 'top-rated',
	picked: 'hand-picked',
	related: 'related',
	upsells: 'upsells',
	cross_sells: 'cross-sells',
	category: 'by-category',
	tag: 'by-tag',
};

/**
 * A Product Collection block for the carousel's products: the collection
 * WooCommerce registers for the source, with its product template, then
 * the carousel's count, order, terms and hand-picked products.
 *
 * @param attributes Product Carousel attributes.
 * @return Product Collection block.
 */
export const toProductCollection = (
	attributes = {} as ProductCarouselAttributes
) => {
	const source = attributes.productSource || 'latest';
	const name = `${ COLLECTION }/${
		SOURCE_COLLECTIONS[ source ] || 'product-catalog'
	}`;
	const variation =
		( getBlockVariations( COLLECTION ) || [] ).find(
			( item ) => item.name === name
		) || ( {} as Partial< BlockVariation > );
	const base = variation.attributes || {};
	const query: CollectionQuery = { ...( base.query || {} ) };

	const count = toCount( attributes.productsPerPage?.Desktop );
	const picked = String( attributes.includeProducts || '' )
		.split( ',' )
		.map( ( id ) => Number( id.trim() ) )
		.filter( ( id ) => Number.isInteger( id ) && id > 0 );
	if ( source === 'picked' ) {
		query.woocommerceHandPickedProducts = picked;
		query.perPage = Math.max( 1, picked.length );
	} else if ( count ) {
		query.perPage = count;
	}
	if ( Number( attributes.offset?.Desktop ) > 0 ) {
		query.offset = Math.floor( Number( attributes.offset.Desktop ) );
	}
	if ( [ 'latest', 'category', 'tag' ].includes( source ) ) {
		query.orderBy = ORDERS.includes( attributes.orderBy )
			? attributes.orderBy
			: 'date';
		query.order = attributes.order === 'asc' ? 'asc' : 'desc';
	}
	const taxQuery = { ...( query.taxQuery || {} ) };
	if ( [ 'category', 'best_selling', 'top_rated' ].includes( source ) ) {
		const categories = toIds( attributes.productCategories );
		if ( categories.length ) {
			taxQuery.product_cat = categories;
		}
	}
	if ( source === 'tag' ) {
		const tags = toIds( attributes.productTags );
		if ( tags.length ) {
			taxQuery.product_tag = tags;
		}
	}
	query.taxQuery = taxQuery;
	if ( attributes.hideOutOfStock ) {
		query.woocommerceStockStatus = [ 'instock', 'onbackorder' ];
	}

	const columns = Number( attributes.carouselPerColumn?.Desktop );
	return createBlock(
		COLLECTION,
		{
			...base,
			collection: name,
			query,
			...( columns > 0
				? {
						displayLayout: {
							...( base.displayLayout || { type: 'flex' } ),
							columns,
						},
				  }
				: {} ),
			...( attributes.globalID ? { anchor: attributes.globalID } : {} ),
		},
		createBlocksFromInnerBlocksTemplate(
			( variation.innerBlocks || [] ) as Parameters<
				typeof createBlocksFromInnerBlocksTemplate
			>[ 0 ]
		)
	);
};

const transforms = {
	from: [
		{
			type: 'block',
			blocks: [ COLLECTION ],
			transform: ( attributes: CollectionAttributes ) =>
				createBlock(
					'gslider-blocks/product-carousel',
					fromProductCollection( attributes )
				),
		},
		...Object.keys( LEGACY_SOURCES ).map( ( name ) => ( {
			type: 'block',
			blocks: [ name ],
			transform: ( attributes: LegacyGridAttributes ) =>
				createBlock(
					'gslider-blocks/product-carousel',
					fromLegacyGrid( name, attributes )
				),
		} ) ),
		{
			type: 'block',
			blocks: [ 'gslider-blocks/post-carousel' ],
			isMatch: ( attributes: PostCarouselAttributes ) =>
				attributes?.postType === 'product',
			transform: ( attributes: PostCarouselAttributes ) =>
				createBlock(
					'gslider-blocks/product-carousel',
					fromPostCarousel( attributes )
				),
		},
	],
	to: [
		{
			type: 'block',
			blocks: [ COLLECTION ],
			transform: toProductCollection,
		},
	],
};

export default transforms;
