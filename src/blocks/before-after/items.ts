import type { ComparisonItem, Side } from './types';

const EMPTY_ITEM: ComparisonItem = {
	id: '',
	beforeId: 0,
	beforeUrl: '',
	beforeAlt: '',
	afterId: 0,
	afterUrl: '',
	afterAlt: '',
};

/** What is_numeric() of PHP takes for a number: no hexadecimal or binary one. */
const NUMERIC = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*$/i;

/**
 * Reads the ID of an attachment.
 *
 * @param value Stored value.
 * @return A whole number, 0 for anything that names no attachment.
 */
const toId = ( value: unknown ) => {
	const id =
		typeof value === 'number' ||
		( typeof value === 'string' && NUMERIC.test( value ) )
			? Math.trunc( Number( value ) )
			: 0;
	return id > 0 && id < 2 ** 63 ? id : 0;
};

/**
 * Returns an item with every key, its default and its type, as ItemDefaults of
 * PHP does.
 *
 * @param stored Stored item.
 * @return Complete item.
 */
export const completeItem = ( stored?: Partial< ComparisonItem > | null ) =>
	Object.fromEntries(
		Object.entries( EMPTY_ITEM ).map( ( [ key, empty ] ) => {
			const value: unknown = stored?.[ key as keyof ComparisonItem ];
			if ( typeof empty === 'number' ) {
				return [ key, toId( value ) ];
			}
			return [
				key,
				typeof value === 'string' || typeof value === 'number'
					? String( value )
					: empty,
			];
		} )
	) as unknown as ComparisonItem;

const randomId = () => Math.random().toString( 36 ).slice( 2, 10 );

/**
 * Changes keys of the first comparison, and makes the comparison when there is
 * none. Every other key and the other comparisons stay.
 *
 * @param items   The comparisons.
 * @param changes The new values.
 * @return The comparisons with the change.
 */
const changeFirst = (
	items: ComparisonItem[],
	changes: Partial< ComparisonItem >
): ComparisonItem[] => {
	const [ first, ...others ] = items;
	const item = { ...EMPTY_ITEM, ...first };
	return [ { ...item, id: item.id || randomId(), ...changes }, ...others ];
};

/**
 * Sets or removes one image of the first comparison. The alt text goes, because
 * it described the image that was there.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param url   Address of the image, or `null` when it was removed.
 * @param id    Its attachment, or `null`.
 * @return The comparisons with the change.
 */
export const setImage = (
	items: ComparisonItem[],
	side: Side,
	url: string | null,
	id: number | null
) =>
	changeFirst( items, {
		[ `${ side }Id` ]: id ?? 0,
		[ `${ side }Url` ]: url ?? '',
		[ `${ side }Alt` ]: '',
	} );

/**
 * Describes one image of the first comparison.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param alt   Its alt text. Empty shows the text of the media library.
 * @return The comparisons with the change.
 */
export const setAlt = ( items: ComparisonItem[], side: Side, alt: string ) =>
	changeFirst( items, { [ `${ side }Alt` ]: alt } );

/**
 * Exchanges the two images: every key that starts with `before` changes its name
 * with the one that starts with `after`. A key that is added later goes along.
 *
 * @param item A comparison.
 * @return The comparison with its images the other way round.
 */
export const swapItem = ( item: ComparisonItem ) =>
	Object.fromEntries(
		Object.entries( item ).map( ( [ key, value ] ) => [
			key.replace( /^(before|after)(?=[A-Z])/, ( side ) =>
				side === 'before' ? 'after' : 'before'
			),
			value,
		] )
	) as unknown as ComparisonItem;
