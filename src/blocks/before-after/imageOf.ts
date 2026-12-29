import savedText from '@Carousel/savedText';
import type { ComparisonItem, ImageSide } from './types';

/** One file of an image. */
interface ImageFile {
	url: string;
	width: number;
	height: number;
}

/** What the media library knows about an image. */
export interface LibraryImage extends ImageFile {
	alt: string;
	/** The smaller files, by the name of their size. */
	sizes?: Partial< Record< string, ImageFile > >;
}

/** Per attachment ID. An attachment that is not in it shows its stored address. */
export type LibraryImages = Partial< Record< number, LibraryImage > >;

/** A colon, also as the number of its sign. */
const COLON = /:|&#(?:0*58|x0*3a);/i;

/**
 * Cleans an address as esc_url() does. The page prints it that way, so the
 * canvas shows the same image, or none.
 *
 * @param url       Stored or typed address.
 * @param protocols Schemes the address can have. Without others, those of an image.
 * @return The address, empty when WordPress refuses it.
 */
export const cleanAddress = (
	url: string,
	protocols: string[] = [ 'http', 'https' ]
) => {
	let address = url
		.replace( /^[ \t\n\r\v]+/, '' )
		.replace( / /g, '%20' )
		// The signs that WordPress leaves in an address.
		.replace( /[^a-z\d\-~+_.?#=!&;,/:%@$|*'()[\]\u0080-\uffff]/gi, '' );
	// Encoded line breaks, also one that appears when another is gone.
	// WordPress keeps them in the text of a mail.
	while ( ! /^mailto:/i.test( address ) && /%0[ad]/i.test( address ) ) {
		address = address.replace( /%0[ad]/gi, '' );
	}
	address = address.replace( /;\/\//g, '://' );
	if ( ! address || address.startsWith( '/' ) ) {
		return address;
	}
	// WordPress takes a name without a colon for one of a site.
	if (
		! address.includes( ':' ) &&
		! /^(?:[#?]|[a-z\d-]+\.php)/i.test( address )
	) {
		return `http://${ address }`;
	}
	// A colon ends the scheme, unless a query has begun before it.
	const colon = address.search( COLON );
	const scheme = address.slice( 0, colon );
	return colon < 0 ||
		scheme.includes( '/?' ) ||
		( address[ colon ] === ':' &&
			protocols.includes( scheme.toLowerCase() ) )
		? address
		: '';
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
		.replace( /<!--.*?(?:-->|$)/gs, '' )
		.replace( /<(?!\s)(?:"[^"]*(?:"|$)|'[^']*(?:'|$)|[^>"'])*(?:>|$)/g, '' )
		.trim();

/**
 * The image of one side, as BeforeAfterRenderer::image_of() decides it.
 *
 * @param item  The comparison, with every key.
 * @param side  Which image.
 * @param media What the media library knows.
 * @param size  Image size. An image without a file of it shows the full one.
 * @return Attributes of the image; the address is empty without an image.
 */
const imageOf = (
	item: ComparisonItem,
	side: ImageSide,
	media: LibraryImages,
	size = 'full'
) => {
	const alt = savedText( item[ `${ side }Alt` ] );
	const library = media[ item[ `${ side }Id` ] ];
	const file = library?.sizes?.[ size ] ?? library;
	return library && file
		? {
				src: file.url,
				alt: alt || savedText( stripTags( library.alt ) ),
				// An SVG has no stored size: 0 would hide it.
				width: file.width || undefined,
				height: file.height || undefined,
		  }
		: { src: savedText( cleanAddress( item[ `${ side }Url` ] ) ), alt };
};

export default imageOf;
