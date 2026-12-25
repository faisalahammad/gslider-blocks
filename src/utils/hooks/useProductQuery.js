/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';

/**
 * Internal dependencies
 */
import {
	CORE_PRODUCTS_PATH,
	excludeIds,
	getProductExcludeIdArgs,
	getProductIdArgs,
	getProductOrderIdArgs,
	getProductQueryArgs,
	narrowToIds,
	orderByIds,
	showsFeaturedFirst,
	STORE_PRODUCTS_PATH,
} from '../getProductQueryArgs';

/**
 * IDs from a core REST response of `_fields=id` rows.
 *
 * @param {*} rows Response.
 * @return {number[]} IDs.
 */
const idsOf = ( rows ) =>
	( Array.isArray( rows ) ? rows : [] ).map( ( row ) => row?.id );

/**
 * Featured products first, then the others, each in the query's order: the
 * Store API cannot order by featured, so it is asked twice and the lists are
 * joined before the offset and the count apply.
 *
 * @param {Object}      args   Store API arguments.
 * @param {AbortSignal} signal Abort signal.
 * @return {Promise<Array>} Store API products.
 */
const fetchFeaturedFirst = async ( args, signal ) => {
	const { offset = 0, ...rest } = args;
	const count = Number( args.per_page ) || 1;
	const request = ( featured ) =>
		apiFetch( {
			path: addQueryArgs( STORE_PRODUCTS_PATH, {
				...rest,
				per_page: Math.min( 100, count + Number( offset ) ),
				featured,
			} ),
			signal,
		} );
	const [ featured, others ] = await Promise.all( [
		request( true ),
		request( false ),
	] );
	return [
		...( Array.isArray( featured ) ? featured : [] ),
		...( Array.isArray( others ) ? others : [] ),
	].slice( Number( offset ), Number( offset ) + count );
};

/**
 * Fetch the preview's products from the Store API. When they are set, the
 * core REST route first finds the products of the chosen authors or with the
 * custom field, then puts them in the order of a numeric custom field; the
 * Store API can do neither. Featured products come first when asked.
 *
 * Products in excluded categories or tags are found first and left out.
 *
 * @param {Object}      args          Store API arguments.
 * @param {string|null} excludePath   Core REST request of the excluded categories and tags.
 * @param {string|null} idPath        Core REST request of the author and custom field filters.
 * @param {string|null} orderPath     Core REST request of the custom field order.
 * @param {boolean}     featuredFirst Whether featured products come first.
 * @param {AbortSignal} signal        Abort signal.
 * @return {Promise<Array>} Store API products.
 */
const fetchProducts = async (
	args,
	excludePath,
	idPath,
	orderPath,
	featuredFirst,
	signal
) => {
	let next = args;
	if ( excludePath ) {
		next = excludeIds(
			next,
			idsOf( await apiFetch( { path: excludePath, signal } ) )
		);
	}
	if ( next && idPath ) {
		next = narrowToIds(
			next,
			idsOf( await apiFetch( { path: idPath, signal } ) )
		);
	}
	if ( next && orderPath ) {
		next = orderByIds(
			next,
			idsOf( await apiFetch( { path: orderPath, signal } ) )
		);
	}
	if ( ! next ) {
		return [];
	}
	return featuredFirst
		? fetchFeaturedFirst( next, signal )
		: apiFetch( {
				path: addQueryArgs( STORE_PRODUCTS_PATH, next ),
				signal,
		  } );
};

/** Responses kept for the editor session, so a repeated query is instant. */
const cache = new Map();

/** Most responses kept; the oldest goes first. */
const MAX_CACHED = 50;

/**
 * Remember a response for a request path.
 *
 * @param {string} path     Request path with its query string.
 * @param {Array}  products Store API products.
 */
const remember = ( path, products ) => {
	cache.delete( path );
	cache.set( path, products );
	if ( cache.size > MAX_CACHED ) {
		cache.delete( cache.keys().next().value );
	}
};

/**
 * The state for a request path before it is fetched.
 *
 * @param {string|null} path Request path, or null when no product can match.
 * @return {Object} Hook state.
 */
const initialState = ( path ) => {
	if ( ! path ) {
		return { products: [], isLoading: false, error: null };
	}
	if ( cache.has( path ) ) {
		return { products: cache.get( path ), isLoading: false, error: null };
	}
	return { products: [], isLoading: true, error: null };
};

/**
 * Products of the Product Carousel editor preview, read from the public
 * Store API (`GET /wc/store/v1/products`), which returns the price HTML,
 * images, sale state, rating and stock that the core REST record lacks. It
 * needs no WooCommerce capability, so every user who can edit the post sees
 * the preview.
 *
 * The request follows the block's query attributes through
 * getProductQueryArgs(); a source with nothing chosen makes no request and
 * returns no products. Only the query attributes count, so a style change
 * does not fetch again.
 *
 * @param {Object} attributes       Block attributes.
 * @param {number} currentProductId ID of the product being edited, 0 when it is not a product.
 * @param {Object} taxonomies       The store's taxonomies, from useProductTaxonomies().
 * @param {Array}  skuProductIds    Products of the SKUs, from useSkuLookup().
 * @return {{products: Array, isLoading: boolean, error: (Error|null)}} Products, loading state and the request error.
 */
export const useProductQuery = (
	attributes = {},
	currentProductId = 0,
	taxonomies = null,
	skuProductIds = []
) => {
	const args = getProductQueryArgs(
		attributes,
		currentProductId,
		taxonomies,
		skuProductIds
	);
	const excludeArgs = args ? getProductExcludeIdArgs( attributes ) : null;
	const excludePath = excludeArgs
		? addQueryArgs( CORE_PRODUCTS_PATH, excludeArgs )
		: null;
	const idArgs = args ? getProductIdArgs( attributes ) : null;
	const idPath = idArgs ? addQueryArgs( CORE_PRODUCTS_PATH, idArgs ) : null;
	const orderArgs = args ? getProductOrderIdArgs( attributes ) : null;
	const orderPath = orderArgs
		? addQueryArgs( CORE_PRODUCTS_PATH, orderArgs )
		: null;
	const featuredFirst = showsFeaturedFirst( attributes, args );
	// One key for every request, so the cache and the state follow any of them.
	const path = args
		? [
				excludePath,
				idPath,
				orderPath,
				addQueryArgs( STORE_PRODUCTS_PATH, args ),
				featuredFirst ? 'featured first' : '',
		  ]
				.filter( Boolean )
				.join( ' then ' )
		: null;
	// The state remembers the request it belongs to: after a query change it
	// is not shown for the new query, which starts loading at once.
	const [ state, setState ] = useState( () => ( {
		path,
		...initialState( path ),
	} ) );

	useEffect( () => {
		const start = initialState( path );
		setState( { path, ...start } );
		if ( ! start.isLoading ) {
			return;
		}

		let active = true;
		const controller =
			typeof AbortController === 'undefined'
				? null
				: new AbortController();

		fetchProducts(
			args,
			excludePath,
			idPath,
			orderPath,
			featuredFirst,
			controller?.signal
		)
			.then( ( products ) => {
				const list = Array.isArray( products ) ? products : [];
				remember( path, list );
				if ( active ) {
					setState( {
						path,
						products: list,
						isLoading: false,
						error: null,
					} );
				}
			} )
			.catch( ( error ) => {
				if ( active && error?.name !== 'AbortError' ) {
					setState( { path, products: [], isLoading: false, error } );
				}
			} );

		return () => {
			active = false;
			controller?.abort();
		};
		// `path` is built from every request, so it changes whenever one does.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ path ] );

	if ( state.path !== path ) {
		return initialState( path );
	}
	const { products, isLoading, error } = state;
	return { products, isLoading, error };
};

export default useProductQuery;
