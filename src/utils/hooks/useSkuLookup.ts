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
	MAX_PRODUCTS,
	STORE_PRODUCTS_PATH,
	matchSkus,
} from '../getProductQueryArgs';
import type { StoreProduct } from '../types';

/** Waiting time before typed SKUs are looked up. */
const LOOKUP_DELAY = 300;

/** Lookups kept for the editor session, keyed by the SKU list. */
const cache = new Map< string, ReturnType< typeof matchSkus > >();

/**
 * Products of a list of SKUs, for the editor preview and the Products
 * panel, as ProductQueryBuilder::product_ids_by_sku() finds them on the
 * page. The Store API finds published products and variations by SKU; a
 * draft or deleted product's SKU counts as not found, and it does not show
 * on the page either.
 *
 * @param skus SKUs; an empty list looks nothing up.
 * @return Product IDs in order, SKUs not found, and whether the lookup runs.
 */
export const useSkuLookup = ( skus: string[] ) => {
	const key = skus.join( ',' );
	const [ state, setState ] = useState( () => ( {
		key,
		...( cache.get( key ) || { ids: [], unknown: [] } ),
	} ) );

	useEffect( () => {
		if ( ! key ) {
			setState( { key, ids: [], unknown: [] } );
			return;
		}
		if ( cache.has( key ) ) {
			setState( { key, ...cache.get( key )! } );
			return;
		}
		let active = true;
		const timer = setTimeout( () => {
			apiFetch< StoreProduct[] >( {
				path: addQueryArgs( STORE_PRODUCTS_PATH, {
					sku: key,
					per_page: MAX_PRODUCTS * 2,
				} ),
			} )
				.then( ( found ) => {
					const result = matchSkus(
						key.split( ',' ),
						Array.isArray( found ) ? found : []
					);
					cache.set( key, result );
					if ( active ) {
						setState( { key, ...result } );
					}
				} )
				.catch( () => {
					if ( active ) {
						setState( { key, ids: [], unknown: key.split( ',' ) } );
					}
				} );
		}, LOOKUP_DELAY );
		return () => {
			active = false;
			clearTimeout( timer );
		};
	}, [ key ] );

	// A result for other SKUs is never shown for these ones.
	const isCurrent = state.key === key;
	return {
		ids: isCurrent ? state.ids : [],
		unknown: isCurrent ? state.unknown : [],
		isLoading: Boolean( key ) && ! isCurrent,
	};
};

export default useSkuLookup;
