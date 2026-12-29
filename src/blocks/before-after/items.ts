import { storedHtml, storedText } from './typedText';
import type { ComparisonItem, Detail, Focus, ImageSide } from './types';

/** The middle of an image. */
export const CENTER: Focus = { x: 50, y: 50 };

const EMPTY_ITEM: ComparisonItem = {
	id: '',
	beforeId: 0,
	beforeUrl: '',
	beforeAlt: '',
	beforeFocus: CENTER,
	beforeCredit: '',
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
 * Sets one text of the first comparison.
 *
 * @param items The comparisons.
 * @param key   Which text.
 * @param text  The text as it was typed.
 * @return The comparisons with the change.
 */
export const setText = (
	items: ComparisonItem[],
	key: TextKey,
	text: string
) =>
	changeFirst( items, {
		[ key ]: STORED[ key ]?.( text ) ?? storedText( text ),
	} );

/**
 * Turns a switch of the button on or off.
 *
 * @param items The comparisons.
 * @param key   Which switch.
 * @param isOn  Whether it is on.
 * @return The comparisons with the change.
 */
export const setSwitch = (
	items: ComparisonItem[],
	key: SwitchKey,
	isOn: boolean
) => changeFirst( items, { [ key ]: isOn } );

/**
 * Changes the details of the first comparison.
 *
 * @param items  The comparisons.
 * @param change Gets the rows and returns the new ones.
 * @return The comparisons with the change.
 */
export const changeDetails = (
	items: ComparisonItem[],
	change: ( details: Detail[] ) => Detail[]
) =>
	changeFirst( items, {
		details: change( completeItem( items[ 0 ] ).details ),
	} );

/**
 * Sets or removes one image of the first comparison. The alt text, the
 * credit and the focus point go, because they belonged to the image that was there.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param url   Address of the image, or `null` when it was removed.
 * @param id    Its attachment, or `null`.
 * @return The comparisons with the change.
 */
export const setImage = (
	items: ComparisonItem[],
	side: ImageSide,
	url: string | null,
	id: number | null
) =>
	changeFirst( items, {
		[ `${ side }Id` ]: id ?? 0,
		[ `${ side }Url` ]: url ?? '',
		[ `${ side }Alt` ]: '',
		[ `${ side }Focus` ]: CENTER,
		[ `${ side }Credit` ]: '',
	} );

/**
 * Describes one image of the first comparison.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param alt   Its alt text as it was typed. Empty shows the text of the media library.
 * @return The comparisons with the change.
 */
export const setAlt = (
	items: ComparisonItem[],
	side: ImageSide,
	alt: string
) => changeFirst( items, { [ `${ side }Alt` ]: storedText( alt ) } );

/**
 * Chooses the part of one image that stays in view.
 *
 * @param items The comparisons.
 * @param side  Which image.
 * @param focus Its focus point.
 * @return The comparisons with the change.
 */
export const setFocus = (
	items: ComparisonItem[],
	side: ImageSide,
	focus: Focus
) => changeFirst( items, { [ `${ side }Focus` ]: focus } );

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
