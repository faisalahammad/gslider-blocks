import { toPlainText } from '@Carousel/coreImageBlocks';
import type { Media } from '@wordpress/block-editor';
import type { SliderImage } from '../types';

/**
 * Whether a file is an image. The media library and the server, which answers an
 * upload, do not call its type the same.
 *
 * @param media What the editor hands over for the file.
 * @return True for an image.
 */
const isImage = ( media?: Media ) =>
	media?.type === 'image' ||
	media?.media_type === 'image' ||
	!! ( media?.mime || media?.mime_type )?.startsWith( 'image/' );

const toSlide = ( media: Media ): SliderImage => ( {
	id: media.id,
	url: media.sizes?.full?.url || media.url,
	alt: media.alt || media.title || '',
	// The media library allows links and markup, a caption of the slider is text.
	caption: toPlainText( media.caption ).trim(),
	link: '',
	tooltipText: '',
	videoSource: 'html5',
	videoExternalUrl: '',
	videoExternalId: '',
} );

/**
 * The images of a choice, as slides with nothing set.
 *
 * @param selection What the media library or an upload hands over.
 * @return One slide for each image.
 */
export const toSlides = ( selection: Media | Media[] ) =>
	( Array.isArray( selection ) ? selection : [ selection ] )
		.filter( isImage )
		.map( toSlide );

/**
 * The slides after the empty block got images. For an upload WordPress calls
 * again and again: first with files that have no ID yet, and then, depending on
 * the browser, with all files or with only the one that is ready.
 *
 * @param selection What the media library or the upload hands over.
 * @param images    The slides there are now.
 * @return The new slides, or null while there is nothing to add.
 */
export const addToSlides = (
	selection: Media | Media[],
	images: SliderImage[]
) => {
	const list = Array.isArray( selection ) ? selection : [ selection ];
	if ( list.some( ( media ) => ! media?.id ) ) {
		return null;
	}
	const added = toSlides( list ).filter(
		( { id } ) => ! images.some( ( image ) => image.id === id )
	);
	return added.length ? [ ...images, ...added ] : null;
};
