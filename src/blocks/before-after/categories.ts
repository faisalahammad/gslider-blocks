/* eslint-disable import/no-unresolved */
import savedText from '@Carousel/savedText';
import { isGrid } from './casesGrid';
import type { BeforeAfterAttributes, ComparisonItem } from './types';

/**
 * Reads the field of the categories.
 *
 * @param typed Names with commas between them.
 * @return The names, each once.
 */
export const typedCategories = ( typed: string ) => [
	...new Set(
		typed
			.split( ',' )
			.map( ( name ) => name.trim() )
			.filter( Boolean )
	),
];

/**
 * What makes two spellings one category. The page has the slug of WordPress for
 * it, which the canvas does not need to print.
 *
 * @param name Name of a category.
 */
const keyOf = ( name: string ) =>
	name
		.normalize( 'NFD' )
		.replace( /[\u0300-\u036f]/g, '' )
		.toLowerCase()
		.replace( /[^\p{L}\p{M}\p{N}_]+/gu, '-' )
		.replace( /^-|-$/g, '' );

/**
 * Whether a block can have the row of buttons.
 *
 * @param attributes Block attributes.
 */
export const hasCategoryFilter = (
	attributes: Partial<
		Pick<
			BeforeAfterAttributes,
			'collectionLayout' | 'items' | 'showCategoryFilter'
		>
	>
) =>
	attributes.showCategoryFilter === true &&
	isGrid( attributes ) &&
	( attributes.items?.length ?? 0 ) > 1;

/**
 * The categories of the cases, as CategoryFilter::render() counts them.
 *
 * @param items The printed cases, with every key.
 * @return Per category its first spelling and how many cases it has, in the
 *         order of first use.
 */
export const categoriesOf = ( items: ComparisonItem[] ) => {
	const found = new Map< string, { name: string; count: number } >();
	items.forEach( ( { categories } ) => {
		const own = new Set< string >();
		categories.forEach( ( stored ) => {
			const name = savedText( stored ).trim();
			const key = keyOf( name );
			// Two spellings in one case count once.
			if ( ! key || own.has( key ) ) {
				return;
			}
			own.add( key );
			const category = found.get( key ) ?? { name, count: 0 };
			found.set( key, { ...category, count: category.count + 1 } );
		} );
	} );
	return [ ...found.values() ];
};
