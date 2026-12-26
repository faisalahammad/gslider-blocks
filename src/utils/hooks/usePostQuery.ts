/* eslint-disable react-hooks/exhaustive-deps */
import { useSelect } from '@wordpress/data';
import type { PostRecord } from '../postHelpers';
import type { PostQueryArgs } from '../types';

type Query = Record< string, unknown >;

interface CoreSelectors {
	getEntityRecords: (
		kind: string,
		name: string,
		query: Query
	) => PostRecord[] | null;
	isResolving: ( ...args: unknown[] ) => boolean;
}

/**
 * Custom hook to fetch post type records using WP Core entity stores.
 *
 * @param queryArgs Query parameters for the request.
 * @param postType  WordPress post type slug (e.g. 'post', 'page', 'product').
 * @return Returns { posts, isLoading }
 */
export const usePostQuery = (
	queryArgs: Partial< PostQueryArgs > = {},
	postType = 'post'
) => {
	// Sanitize and filter empty parameters to prevent REST query pollution
	const sanitizedQueryArgs = Object.keys( queryArgs ).reduce< Query >(
		( acc, key ) => {
			const val = queryArgs[ key ];
			if ( val !== undefined && val !== null && val !== '' ) {
				if ( Array.isArray( val ) ) {
					if ( val.length > 0 ) {
						acc[ key ] = val;
					}
				} else {
					acc[ key ] = val;
				}
			}
			return acc;
		},
		{}
	);

	return useSelect(
		( select ) => {
			const { getEntityRecords, isResolving } = select(
				'core'
			) as CoreSelectors;

			const query: Query = {
				_embed: true, // Always embed author and media entities
				...sanitizedQueryArgs,
				// Only the products the shop lists, as on the page (PostQueryBuilder::with_product_visibility()).
				...( postType === 'product' ? { gslider_catalog: 1 } : {} ),
			};

			// Format taxonomy and author filter arrays to integer arrays as expected by core store API
			const idArrayKeys = [
				'include',
				'exclude',
				'categories',
				'categories_exclude',
				'tags',
				'tags_exclude',
				'author',
				'author_exclude',
			];

			idArrayKeys.forEach( ( key ) => {
				if ( query[ key ] ) {
					if ( typeof query[ key ] === 'string' ) {
						query[ key ] = query[ key ]
							.split( ',' )
							.map( ( id ) => parseInt( id.trim(), 10 ) )
							.filter( ( id ) => ! isNaN( id ) );
					} else if ( Array.isArray( query[ key ] ) ) {
						query[ key ] = query[ key ]
							.map( ( id ) => parseInt( id as string, 10 ) )
							.filter( ( id ) => ! isNaN( id ) );
					}
				}
			} );

			return {
				posts: getEntityRecords( 'postType', postType, query ),
				isLoading: isResolving( 'core', 'getEntityRecords', [
					'postType',
					postType,
					query,
				] ),
			};
		},
		[ JSON.stringify( sanitizedQueryArgs ), postType ]
	);
};

export default usePostQuery;
