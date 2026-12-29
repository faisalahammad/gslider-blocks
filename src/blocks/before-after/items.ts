import { storedHtml, storedText } from './typedText';
import type { ComparisonItem, Detail, Focus, ImageSide, Side } from './types';

/** The middle of an image. */
export const CENTER: Focus = { x: 50, y: 50 };

const EMPTY_ITEM: ComparisonItem = {
	id: '',
	beforeId: 0,
	beforeUrl: '',
	beforeAlt: '',
	beforeFocus: CENTER,
	beforeCredit: '',
	beforeVideoUrl: '',
	middleId: 0,
	middleUrl: '',
	middleAlt: '',
	middleFocus: CENTER,
	middleCredit: '',
	afterId: 0,
	afterUrl: '',
	afterAlt: '',
	afterFocus: CENTER,
	afterCredit: '',
	afterVideoUrl: '',
	captionHtml: '',
	eyebrow: '',
	title: '',
	textHtml: '',
	details: [],
	buttonText: '',
	buttonUrl: '',
	buttonNewTab: false,
	buttonNofollow: false,
	buttonSponsored: false,
	categories: [],
};

/**
 * Reads a focus point.
 *
 * @param value Stored value.
 * @return Whole numbers from 0 to 100; the middle for anything but two numbers.
 */
const toFocus = ( value: unknown ): Focus => {
	const { x, y } = ( value ?? {} ) as Partial< Focus >;
	const isNumber = ( place: unknown ) =>
		typeof place === 'number' ||
		( typeof place === 'string' && NUMERIC.test( place ) );
	const toPercent = ( place: unknown ) =>
		Math.round( Math.min( 100, Math.max( 0, Number( place ) ) ) );
	return isNumber( x ) && isNumber( y )
		? { x: toPercent( x ), y: toPercent( y ) }
		: CENTER;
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
 * Reads a text.
 *
 * @param value Stored value.
 * @return The text, empty for anything but a text or a number.
 */
const toText = ( value: unknown ) =>
	typeof value === 'string' || typeof value === 'number'
		? String( value )
		: '';

/**
 * Reads the details of a case.
 *
 * @param value Stored value.
 * @return The rows, also one that is still empty.
 */
const toDetails = ( value: unknown ): Detail[] =>
	Array.isArray( value )
		? value
				.filter( ( row ) => row && typeof row === 'object' )
				.map( ( row ) => ( {
					label: toText( row.label ),
					value: toText( row.value ),
				} ) )
		: [];

/**
 * Reads the categories of a case.
 *
 * @param value Stored value.
 * @return The names, without empty ones.
 */
const toCategories = ( value: unknown ): string[] =>
	Array.isArray( value )
		? value.map( toText ).filter( ( name ) => name.trim() )
		: [];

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
			if ( typeof empty === 'boolean' ) {
				return [ key, value === true ];
			}
			if ( key === 'categories' ) {
				return [ key, toCategories( value ) ];
			}
			if ( Array.isArray( empty ) ) {
				return [ key, toDetails( value ) ];
			}
			if ( typeof empty === 'object' ) {
				return [ key, toFocus( value ) ];
			}
			return [ key, toText( value ) ];
		} )
	) as unknown as ComparisonItem;

const randomId = () => Math.random().toString( 36 ).slice( 2, 10 );

/**
 * Changes keys of one comparison, and makes the comparison when there is none.
 * Every other key and the other comparisons stay.
 *
 * @param items   The comparisons.
 * @param changes The new values.
 * @param index   Which comparison, from 0.
 * @return The comparisons with the change.
 */
const changeItem = (
	items: ComparisonItem[],
	changes: Partial< ComparisonItem >,
	index: number
): ComparisonItem[] => {
	const item = { ...EMPTY_ITEM, ...items[ index ] };
	const changed = [ ...items ];
	changed[ index ] = { ...item, id: item.id || randomId(), ...changes };
	return changed;
};

/**
 * Adds a comparison without images at the end. A block without one starts with
 * a comparison that is not stored, which comes before the new one.
 *
 * @param items The comparisons.
 * @return The comparisons with the new one.
 */
export const addItem = ( items: ComparisonItem[] ): ComparisonItem[] => [
	...( items.length ? items : changeItem( items, {}, 0 ) ),
	{ ...EMPTY_ITEM, id: randomId() },
];

/**
 * Puts a copy of a comparison after it.
 *
 * @param items The comparisons.
 * @param index Which comparison, from 0.
 * @return The comparisons with the copy, which has an ID of its own.
 */
export const duplicateItem = (
	items: ComparisonItem[],
	index: number
): ComparisonItem[] =>
	items.flatMap( ( item, place ) =>
		place === index ? [ item, { ...item, id: randomId() } ] : [ item ]
	);

/**
 * Takes a comparison out. The last one stays.
 *
 * @param items The comparisons.
 * @param index Which comparison, from 0.
 * @return The other comparisons, or the list that came in.
 */
export const removeItem = (
	items: ComparisonItem[],
	index: number
): ComparisonItem[] =>
	items.length > 1 && items[ index ] !== undefined
		? items.filter( ( _item, place ) => place !== index )
		: items;

/**
 * Moves a comparison to another place.
 *
 * @param items The comparisons.
 * @param from  Its place, from 0.
 * @param to    The new one.
 * @return The comparisons in the new order, or the list that came in when there
 *         is no such place.
 */
export const moveItem = (
	items: ComparisonItem[],
	from: number,
	to: number
): ComparisonItem[] => {
	if ( from === to || ! ( from in items ) || ! ( to in items ) ) {
		return items;
	}
	const others = items.filter( ( _item, place ) => place !== from );
	return [ ...others.slice( 0, to ), items[ from ], ...others.slice( to ) ];
};

/**
 * Puts the comparisons in the order of a list of their places.
 *
 * @param items The comparisons.
 * @param order Their places as text, from `"1"`, in the new order.
 * @return The comparisons in the new order, or the list that came in when the
 *         order does not hold each place once.
 */
export const reorderItems = (
	items: ComparisonItem[],
	order: string[]
): ComparisonItem[] =>
	order.length === items.length &&
	items.every( ( _item, index ) => order.includes( String( index + 1 ) ) )
		? order.map( ( place ) => items[ Number( place ) - 1 ] )
		: items;

/** The texts of a comparison: under its picture, and in its content. */
export type TextKey =
	| 'captionHtml'
	| `${ ImageSide }Credit`
	| 'eyebrow'
	| 'title'
	| 'textHtml'
	| 'buttonText'
	| 'buttonUrl';

/** How a text is stored that is no plain one. */
const STORED: Partial< Record< TextKey, ( text: string ) => string > > = {
	captionHtml: storedHtml,
	// The field of the canvas gives HTML, with a typed `<` as an entity.
	textHtml: ( html ) => html,
	buttonUrl: ( address ) => address,
};

/** What the link of the button does. */
export type SwitchKey = 'buttonNewTab' | 'buttonNofollow' | 'buttonSponsored';

/**
 * Sets one text of one comparison.
 *
 * @param items The comparisons.
 * @param key   Which text.
 * @param text  The text as it was typed.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setText = (
	items: ComparisonItem[],
	key: TextKey,
	text: string,
	index = 0
) =>
	changeItem(
		items,
		{ [ key ]: STORED[ key ]?.( text ) ?? storedText( text ) },
		index
	);

/**
 * Turns a switch of the button on or off.
 *
 * @param items The comparisons.
 * @param key   Which switch.
 * @param isOn  Whether it is on.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setSwitch = (
	items: ComparisonItem[],
	key: SwitchKey,
	isOn: boolean,
	index = 0
) => changeItem( items, { [ key ]: isOn }, index );

/**
 * Changes the details of one comparison.
 *
 * @param items  The comparisons.
 * @param change Gets the rows and returns the new ones.
 * @param index  Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const changeDetails = (
	items: ComparisonItem[],
	change: ( details: Detail[] ) => Detail[],
	index = 0
) =>
	changeItem(
		items,
		{ details: change( completeItem( items[ index ] ).details ) },
		index
	);

/**
 * Stores the categories of one comparison.
 *
 * @param items The comparisons.
 * @param names The names as they were typed.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setCategories = (
	items: ComparisonItem[],
	names: string[],
	index = 0
) => changeItem( items, { categories: names.map( storedText ) }, index );

/**
 * Sets or removes one image of one comparison. The alt text, the
 * credit and the focus point go, because they belonged to the image that was there.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param url   Address of the image, or `null` when it was removed.
 * @param id    Its attachment, or `null`.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setImage = (
	items: ComparisonItem[],
	side: ImageSide,
	url: string | null,
	id: number | null,
	index = 0
) =>
	changeItem(
		items,
		{
			[ `${ side }Id` ]: id ?? 0,
			[ `${ side }Url` ]: url ?? '',
			[ `${ side }Alt` ]: '',
			[ `${ side }Focus` ]: CENTER,
			[ `${ side }Credit` ]: '',
		},
		index
	);

/**
 * Sets or removes the video file of one side of one comparison. The image
 * stays: it is the poster.
 *
 * @param items The comparisons.
 * @param side  Which side.
 * @param url   Address of the file, empty to remove it.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setVideo = (
	items: ComparisonItem[],
	side: Side,
	url: string,
	index = 0
) => changeItem( items, { [ `${ side }VideoUrl` ]: url }, index );

/**
 * Describes one image of one comparison.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param alt   Its alt text as it was typed. Empty shows the text of the media library.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setAlt = (
	items: ComparisonItem[],
	side: ImageSide,
	alt: string,
	index = 0
) => changeItem( items, { [ `${ side }Alt` ]: storedText( alt ) }, index );

/**
 * Chooses the part of one image that stays in view.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param focus Its focus point.
 * @param index Which comparison, from 0.
 * @return The comparisons with the change.
 */
export const setFocus = (
	items: ComparisonItem[],
	side: ImageSide,
	focus: Focus,
	index = 0
) => changeItem( items, { [ `${ side }Focus` ]: focus }, index );

/**
 * Exchanges the two images: every key that starts with `before` changes its name
 * with the one that starts with `after`. A key that is added later goes along,
 * and the middle image stays in the middle.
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
