/**
 * The card description in the editor preview, following
 * GSlider\Blocks\ProductCarousel\ProductDescription: plain text of the short
 * description (or the full one), cut to words or characters at a word
 * boundary, with an ellipsis only when text was cut.
 */

/* eslint-disable import/no-unresolved */
import { decodeEntities } from '@wordpress/html-entities';

/** Ellipsis added when text was cut. */
export const ELLIPSIS = '…';

/**
 * Plain text of description HTML: no script or style content, no tags,
 * entities decoded, whitespace collapsed.
 *
 * @param {string} html Description HTML from the Store API.
 * @return {string} Plain text.
 */
const plain = ( html ) =>
	decodeEntities(
		String( html || '' )
			.replace( /<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '' )
			.replace( /<[^>]*>/g, ' ' )
	)
		.replace( /\s+/g, ' ' )
		.trim();

/**
 * The plain description of a product.
 *
 * @param {Object} product Store API product.
 * @param {string} source  `short` (falls back to the full one) or `full`.
 * @return {string} Plain text.
 */
export const descriptionText = ( product, source = 'short' ) =>
	( source === 'full' ? '' : plain( product.short_description ) ) ||
	plain( product.description );

/**
 * Cut text with the ellipsis, without trailing spaces or punctuation.
 *
 * @param {string} cut Cut text.
 * @return {string} Text.
 */
const finish = ( cut ) => cut.replace( /[\s,;:.\-–—]+$/u, '' ) + ELLIPSIS;

/**
 * Cuts text to a number of words or characters.
 *
 * @param {string} text  Plain text.
 * @param {string} type  `words` or `characters`; anything else keeps the text.
 * @param {number} limit Most words or characters, at least 1.
 * @return {string} Text.
 */
export const cutDescription = ( text, type, limit ) => {
	const most = Math.max( 1, parseInt( limit, 10 ) || 1 );
	if ( type === 'words' ) {
		const words = text.split( /\s+/u ).filter( Boolean );
		return words.length <= most
			? text
			: finish( words.slice( 0, most ).join( ' ' ) );
	}
	if ( type === 'characters' ) {
		const chars = Array.from( text );
		if ( chars.length <= most ) {
			return text;
		}
		let cut = chars.slice( 0, most ).join( '' );
		if ( ! /\s/u.test( chars[ most ] ) ) {
			const space = cut.lastIndexOf( ' ' );
			if ( space > 0 ) {
				cut = cut.slice( 0, space );
			}
		}
		return finish( cut );
	}
	return text;
};
