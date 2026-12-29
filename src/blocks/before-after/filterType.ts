/**
 * The type Filter: a wipe of one image. The before side is the after image with
 * a CSS filter, as FilterType of PHP decides it.
 */

import { compareTypeOf } from './compareTypes/features';
import imageOf from './imageOf';
import type { LibraryImages } from './imageOf';
import type { ComparisonItem, ImageSide } from './types';

/** From an amount of 0 to 100 to the filter. */
const FILTERS = {
	grayscale: ( amount: number ) => `grayscale(${ amount }%)`,
	sepia: ( amount: number ) => `sepia(${ amount }%)`,
	blur: ( amount: number ) => `blur(${ blurRadius( amount ) }px)`,
	saturate: ( amount: number ) => `saturate(${ 100 + amount * 2 }%)`,
	brightness: ( amount: number ) => `brightness(${ 100 + amount }%)`,
};

export type FilterEffect = keyof typeof FILTERS;

/**
 * 100 is 20px. Without the tail of a sum such as 0.1 + 0.2.
 * @param amount
 */
const blurRadius = ( amount: number ) => Math.round( amount * 20 ) / 100;

/**
 * Reads the effect.
 *
 * @param stored Stored value.
 * @return The effect, black and white for any value that is none.
 */
export const filterEffectOf = ( stored: unknown ): FilterEffect =>
	( Object.keys( FILTERS ) as FilterEffect[] ).find(
		( effect ) => effect === stored
	) ?? 'grayscale';

/**
 * Reads an amount. The range control writes it as a text.
 *
 * @param stored Stored value.
 * @return 0 to 100, or `null` for a value that is no number.
 */
const toAmount = ( stored: unknown ) => {
	const amount = parseFloat( String( stored ) );
	return Number.isFinite( amount )
		? Math.min( 100, Math.max( 0, amount ) )
		: null;
};

/**
 * The CSS filter of the before side.
 *
 * @param effect Stored effect.
 * @param stored Stored amount of one device.
 * @return CSS value, empty without an amount: the larger device counts then.
 */
export const filterValue = ( effect: unknown, stored: unknown ) => {
	const amount = toAmount( stored );
	if ( amount === null ) {
		return '';
	}
	return amount ? FILTERS[ filterEffectOf( effect ) ]( amount ) : 'none';
};

/**
 * How far the before image reaches over the frame. A blur fades at the edges of
 * the image, and the after image would show through there.
 *
 * @param effect Stored effect.
 * @param stored Stored amount of one device.
 * @return CSS length, empty for the other effects.
 */
export const filterReach = ( effect: unknown, stored: unknown ) => {
	const amount = toAmount( stored );
	return filterEffectOf( effect ) === 'blur' && amount !== null
		? `${ blurRadius( amount * 2 ) }px`
		: '';
};

/**
 * The sides the author chooses an image for.
 *
 * @param compareType Stored type of the comparison.
 * @return The sides in their order: of a filter the after side alone.
 */
export const chosenSides = ( compareType: unknown ): ImageSide[] => {
	switch ( compareTypeOf( compareType ) ) {
		case 'filter':
			return [ 'after' ];
		case 'three':
			return [ 'before', 'middle', 'after' ];
		default:
			return [ 'before', 'after' ];
	}
};

/**
 * The item as its type shows it. The stored before image stays in the block, for
 * a change back to another type.
 *
 * @param item        The comparison, with every key.
 * @param compareType Stored type of the comparison.
 * @return The item, for any other type as it is.
 */
export const shownItem = (
	item: ComparisonItem,
	compareType: unknown
): ComparisonItem =>
	compareTypeOf( compareType ) === 'filter'
		? {
				...item,
				beforeId: item.afterId,
				beforeUrl: item.afterUrl,
				beforeAlt: '',
				beforeFocus: item.afterFocus,
				// It names who made the image that does not show.
				beforeCredit: '',
		  }
		: item;

/**
 * The images of a comparison.
 *
 * @param item        What `shownItem()` gives.
 * @param compareType Stored type of the comparison.
 * @param media       What the media library knows.
 * @param size        Image size.
 * @return The image of each side; the address is empty without one.
 */
export const imagesOf = (
	item: ComparisonItem,
	compareType: unknown,
	media: LibraryImages,
	size?: string
) => {
	const before = imageOf( item, 'before', media, size );
	return {
		// The filtered copy is the same picture: one text is enough.
		before:
			compareTypeOf( compareType ) === 'filter'
				? { ...before, alt: '' }
				: before,
		middle: imageOf( item, 'middle', media, size ),
		after: imageOf( item, 'after', media, size ),
	};
};
