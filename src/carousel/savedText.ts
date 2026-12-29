import { decodeEntities } from '@wordpress/html-entities';

/**
 * A text or an address as its author wrote it. For a user without the
 * capability `unfiltered_html`, WordPress stores `&` as `&amp;` in the
 * attributes of a block. PHP prints that as `&`, a script has to decode it.
 *
 * An entity counts only with its semicolon: `&copy=1` is a part of an address.
 *
 * @param text The stored text.
 * @return The text to show.
 */
const savedText = ( text: string ) =>
	text.replace( /&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi, ( entity ) =>
		decodeEntities( entity )
	);

export default savedText;
