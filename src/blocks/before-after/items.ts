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
				return [
					key,
					Math.max( 0, Math.trunc( Number( value ) ) || 0 ),
				];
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
 * Sets or removes one image of the first comparison, and makes the comparison
 * with the first image. The alt text goes, because it described the image that
 * was there. The other image and every other key stay.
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
): ComparisonItem[] => {
	const [ first, ...others ] = items;
	const item = { ...EMPTY_ITEM, ...first };
	return [
		{
			...item,
			id: item.id || randomId(),
			[ `${ side }Id` ]: id ?? 0,
			[ `${ side }Url` ]: url ?? '',
			[ `${ side }Alt` ]: '',
		},
		...others,
	];
};
