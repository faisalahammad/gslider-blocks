/**
 * Editor preview of variations as cards: loads the variations of the
 * previewed variable products from the Store API and turns the products
 * into the cards the page shows.
 */

import { useEffect, useMemo, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import { expandVariations, showsVariationCards } from './variationCards';
import type {
	LoadedVariations,
	Product,
	ProductCarouselAttributes,
} from '../types';

/**
 * The products for the preview cards.
 *
 * @param products   Previewed Store API products.
 * @param attributes Block attributes.
 * @param limit      Most cards.
 * @return Products, with variations where they show as cards.
 */
export const useVariationCards = (
	products: Product[],
	attributes: ProductCarouselAttributes,
	limit: number
) => {
	const on = showsVariationCards( attributes );
	const parents = useMemo(
		() =>
			on
				? products
						.filter( ( product ) => product.type === 'variable' )
						.map( ( product ) => product.id )
				: [],
		[ on, products ]
	);
	const key = parents.join( ',' );
	const [ variations, setVariations ] = useState< LoadedVariations >( {
		key: '',
		list: [],
	} );

	useEffect( () => {
		if ( ! key ) {
			return undefined;
		}
		let active = true;
		apiFetch< Product[] >( {
			path: addQueryArgs( '/wc/store/v1/products', {
				type: 'variation',
				parent: key.split( ',' ).map( Number ),
				per_page: 100,
			} ),
		} )
			.then( ( list ) => {
				if ( active ) {
					setVariations( {
						key,
						list: Array.isArray( list ) ? list : [],
					} );
				}
			} )
			.catch( () => {
				if ( active ) {
					setVariations( { key, list: [] } );
				}
			} );
		return () => {
			active = false;
		};
	}, [ key ] );

	if ( ! on ) {
		return products;
	}
	return expandVariations(
		products,
		variations.key === key ? variations.list : [],
		attributes,
		limit
	);
};
