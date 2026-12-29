import type { Media } from '@wordpress/block-editor';

/**
 * Whether a file is an image. The media library and the server, which answers an
 * upload, do not call its type the same.
 *
 * @param media What the editor hands over for the file.
 * @return True for an image.
 */
const isImageFile = (
	media?: Pick< Media, 'type' | 'mime' | 'media_type' | 'mime_type' >
) =>
	media?.type === 'image' ||
	media?.media_type === 'image' ||
	!! ( media?.mime || media?.mime_type )?.startsWith( 'image/' );

export default isImageFile;
