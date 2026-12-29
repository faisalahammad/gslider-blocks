import savedText from '@Carousel/savedText';
import type { ComparisonItem, Side } from './types';

/** What the media library knows about an image. */
export interface LibraryImage {
	url: string;
	alt: string;
	width: number;
	height: number;
}

/** Per attachment ID. An attachment that is not in it shows its stored address. */
export type LibraryImages = Partial< Record< number, LibraryImage > >;

/** An address with a scheme, other than those an image on a page can have. */
const REFUSED = /^(?!(?:https?|ftps?):)[a-z][a-z\d+.-]*:/i;

/**
 * Cleans an address as esc_url() does, as far as it decides whether there is an image.
 *
 * @param url Stored address.
 * @return The address, empty when WordPress refuses it.
 */
const cleanUrl = ( url: string ) => {
	const address = url.trim();
	return REFUSED.test( address ) ? '' : address;
};

/**
 * Takes the tags out of a text as wp_strip_all_tags() does. A `<` before a
 * space is no tag.
 *
 * @param text Text of the media library.
 * @return Text without tags, trimmed.
 */
const stripTags = ( text: string ) =>
	text
		.replace( /<(script|style)[^>]*>.*?<\/\1>/gis, '' )
		.replace( /<(?!\s)(?:"[^"]*"|'[^']*'|[^>"'])*(?:>|$)/g, '' )
		.trim();

/**
 * The image of one side, as BeforeAfterRenderer::image_of() decides it.
 *
 * @param item  The comparison, with every key.
 * @param side  Which image.
 * @param media What the media library knows.
 * @return Attributes of the image; the address is empty without an image.
 */
const imageOf = ( item: ComparisonItem, side: Side, media: LibraryImages ) => {
	const alt = savedText( item[ `${ side }Alt` ] );
	const library = media[ item[ `${ side }Id` ] ];
	return library
		? {
				src: library.url,
				alt: alt || savedText( stripTags( library.alt ) ),
				// An SVG has no stored size: 0 would hide it.
				width: library.width || undefined,
				height: library.height || undefined,
		  }
		: { src: cleanUrl( savedText( item[ `${ side }Url` ] ) ), alt };
};

export default imageOf;
