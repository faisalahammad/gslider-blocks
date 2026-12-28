/**
 * The card description in the editor preview, following
 * GSlider\Blocks\ProductCarousel\ProductDescription: plain text of the short
 * description (or the full one), cut to words or characters at a word
 * boundary, with an ellipsis only when text was cut.
 */

/* eslint-disable import/no-unresolved */
import { decodeEntities } from '@wordpress/html-entities';
import type { Product } from '../types';

/** Ellipsis added when text was cut. */
export const ELLIPSIS = '…';

/**
 * Plain text of description HTML: no script or style content, no tags,
 * entities decoded, whitespace collapsed.
 *
 * @param html Description HTML from the Store API.
 * @return Plain text.
 */
const plain = ( html?: string ) =>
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
 * @param product Store API product.
 * @param source  `short` (falls back to the full one) or `full`.
 * @return Plain text.
 */
export const descriptionText = ( product: Product, source = 'short' ) =>
	( source === 'full' ? '' : plain( product.short_description ) ) ||
	plain( product.description );

/**
 * Cut text with the ellipsis, without trailing spaces or punctuation.
 *
 * @param cut Cut text.
 * @return Text.
 */
const finish = ( cut: string ) =>
	cut.replace( /[\s,;:.\-–—]+$/u, '' ) + ELLIPSIS;

/**
 * Cuts text to a number of words or characters.
 *
 * @param text  Plain text.
 * @param type  `words` or `characters`; anything else keeps the text.
 * @param limit Most words or characters, at least 1.
 * @return Text.
 */
export const cutDescription = (
	text: string,
	type: string,
	limit: string | number
) => {
	const most = Math.max( 1, parseInt( limit as string, 10 ) || 1 );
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
