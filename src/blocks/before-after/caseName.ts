import { __, sprintf } from '@wordpress/i18n';
// eslint-disable-next-line import/no-unresolved
import savedText from '@Carousel/savedText';
import type { ComparisonItem } from './types';

/**
 * What tells a case from the others of its block, for the names of its controls.
 * BeforeAfterRenderer::case_name() decides the same.
 *
 * @param item  The comparison, with every key.
 * @param place Its place among the cases, from 1.
 * @param count How many there are.
 * @return Its title, or its place.
 */
export const caseName = (
	item: ComparisonItem,
	place: number,
	count: number
) =>
	savedText( item.title ).trim() ||
	sprintf(
		/* translators: 1: the place of a comparison in a list. 2: how many there are. */
		__( 'case %1$d of %2$d', 'gslider-blocks' ),
		place,
		count
	);

/**
 * The name of a control of a comparison.
 *
 * @param name   What it does.
 * @param ofCase What `caseName()` gives, or nothing for the only case.
 * @return The name for a screen reader.
 */
export const controlName = ( name: string, ofCase?: string ) =>
	ofCase
		? sprintf(
				/* translators: 1: what a control does, such as Compare before and after. 2: the title of its comparison, or "case 2 of 5". */
				__( '%1$s, %2$s', 'gslider-blocks' ),
				name,
				ofCase
		  )
		: name;
