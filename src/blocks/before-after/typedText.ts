/**
 * How a typed text is stored. For a user without the capability
 * `unfiltered_html`, WordPress takes the signs from a `<` to the next `>` for a
 * tag when it saves, and drops them: "1 <= 2 and 3 >= 2" comes back as "1 = 2".
 * An entity stays. `savedText()` and PHP read it as the sign.
 */

import { decodeEntities } from '@wordpress/html-entities';

/** What `savedText()` reads as an entity. */
const ENTITY = '(?:#\\d+|#x[\\da-f]+|[a-z][a-z\\d]*);';

/**
 * Stores a plain text: an alt text, a credit, a label or the watermark. `savedText()` gives it
 * back as it was typed, also an entity.
 *
 * @param typed The text of the field.
 * @return The text for the attribute, without a `<`.
 */
export const storedText = ( typed: string ) =>
	typed
		.replace( new RegExp( `&(?=${ ENTITY })`, 'gi' ), '&amp;' )
		.replace( /</g, '&lt;' );

/**
 * Signs of a caption that are text and no part of a tag. As numbers, in the
 * form that WordPress writes, they differ from an entity that was typed.
 */
const NUMBERS: Record< string, string > = {
	'&': '&#038;',
	'<': '&#060;',
	'>': '&#062;',
};
const SIGNS: Record< string, string > = { 38: '&', 60: '<', 62: '>' };
const NAMES: Record< string, string > = {
	38: '&amp;',
	60: '&lt;',
	62: '&gt;',
};

/** A comment, a whole tag or a sign alone. A `<` before no letter starts no tag. */
const PARTS = /<!--[\s\S]*?-->|<[a-z/!?](?:"[^"]*"|'[^']*'|[^"'<>])*>|[<>]/gi;

const toNumber = ( sign: string ) => NUMBERS[ sign ];

/**
 * Stores a caption, which can hold tags. It is not cleaned here: the canvas and
 * the page do that with whatever is stored.
 *
 * @param typed The text of the field.
 * @return The HTML for the attribute.
 */
export const storedHtml = ( typed: string ) =>
	typed
		.replace( /&#0*(38|60|62);/g, ( _, code ) => NAMES[ code ] )
		.replace( new RegExp( `&(${ ENTITY })?`, 'gi' ), ( found, name ) =>
			name && decodeEntities( found ) !== found
				? found
				: NUMBERS[ '&' ] + ( name ?? '' )
		)
		.replace( PARTS, ( part ) => {
			if ( part.length === 1 ) {
				return toNumber( part );
			}
			return part.startsWith( '<!--' )
				? part
				: `<${ part.slice( 1, -1 ).replace( /[<>]/g, toNumber ) }>`;
		} );

/**
 * The caption for its field, as it was typed.
 *
 * @param stored The stored HTML.
 * @return The text for the field. One that would be stored in another way, and
 *         could become a tag, stays as it is.
 */
export const typedHtml = ( stored: string ) => {
	const typed = stored.replace(
		/&#0(38|60|62);/g,
		( _, code ) => SIGNS[ code ]
	);
	return storedHtml( typed ) === stored ? typed : stored;
};
