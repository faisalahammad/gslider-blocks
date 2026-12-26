/**
 * WordPress dependencies
 */
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';

/**
 * Internal dependencies
 */
import type { Taxonomy } from '../types';

interface CoreSelectors {
	getTaxonomies: ( query: {
		type: string;
		per_page: number;
	} ) => Taxonomy[] | null;
}

/** Product taxonomies with their own control, never offered as another taxonomy. */
const OWN_TAXONOMIES = [ 'product_cat', 'product_tag', 'product_brand' ];

/**
 * The store's brand taxonomy and its other public product taxonomies, as
 * ProductQueryBuilder::other_taxonomies() lists them: categories, tags,
 * brands and attributes (`pa_*`) have their own controls.
 *
 * @return {{isResolved: boolean, hasBrands: boolean, others: Array<{slug: string, name: string}>}} Taxonomies; isResolved is false while they load.
 */
export const useProductTaxonomies = () => {
	const taxonomies = useSelect(
		( select ) =>
			( select( 'core' ) as CoreSelectors ).getTaxonomies( {
				type: 'product',
				per_page: -1,
			} ),
		[]
	);
	return useMemo( () => {
		const list = taxonomies || [];
		return {
			isResolved: Array.isArray( taxonomies ),
			hasBrands: list.some( ( item ) => item.slug === 'product_brand' ),
			others: list.filter(
				( item ) =>
					item.visibility?.public &&
					! OWN_TAXONOMIES.includes( item.slug ) &&
					! item.slug.startsWith( 'pa_' )
			),
		};
	}, [ taxonomies ] );
};

export default useProductTaxonomies;
