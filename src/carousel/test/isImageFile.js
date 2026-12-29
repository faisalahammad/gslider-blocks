/**
 * Internal dependencies
 */
import isImageFile from '../isImageFile';

it.each( [
	[ 'an image of the media library', { type: 'image' }, true ],
	[ 'an image known by its mime type', { mime: 'image/png' }, true ],
	[
		'an uploaded image',
		{ type: 'attachment', media_type: 'image', mime_type: 'image/jpeg' },
		true,
	],
	[ 'an SVG', { type: 'image', mime: 'image/svg+xml' }, true ],
	[ 'a video', { type: 'video', mime: 'video/mp4' }, false ],
	[ 'an uploaded document', { media_type: 'file' }, false ],
	[ 'a file that is still on its way', { url: 'blob:x' }, false ],
	[ 'nothing', undefined, false ],
] )( 'knows %s', ( name, media, expected ) => {
	expect( isImageFile( media ) ).toBe( expected );
} );
