/**
 * Which addresses the block saves as a video file. The block has a test of its
 * own, because what save() prints is frozen in posts. The player on the page
 * uses the shared one: the two have to agree.
 */

/**
 * Internal dependencies
 */
import { parseVideo } from '../../../carousel/embedVideo';
import { isFileVideo, isFileVideoUrl } from '../videoFile';

const FILES = [
	...[ 'mp4', 'm4v', 'webm', 'ogv', 'ogg', 'mov', 'MP4' ].map(
		( type ) =>
			`https://example.com/wp-content/uploads/2026/01/film.${ type }`
	),
	'http://localhost:8080/film.mp4',
	'HTTPS://example.com/film.mp4',
	'https://example.com/film.mp4?ver=2&amp;x=1#t=10',
	'https://example.com/my%20film.mp4',
	'https://example.com/\u099b\u09ac\u09bf.mp4',
];

const OTHERS = [
	'',
	'film.mp4',
	'/uploads/film.mp4',
	'//example.com/film.mp4',
	'https://',
	'https://example.com/',
	'https://example.com/film',
	'https://example.com/film.avi',
	'https://example.com/film.mp4.jpg',
	'https://example.com/film.mp4/',
	'https://example.com/film.mp4/../photo',
	'https://example.com/?file=film.mp4',
	'https://example.com/#film.mp4',
	"https://example.com/film's.mp4",
	'ftp://example.com/film.mp4',
	'javascript:alert(1)//film.mp4',
	'data:video/mp4;base64,AAAA.mp4',
	'blob:https://example.com/film.mp4',
	'https://www.youtube.com/watch?v=abcdefghijk',
	'https://vimeo.com/123456789',
	undefined,
	null,
	28,
	[ 'film.mp4' ],
];

describe( 'Image Slider: the address of a video file', () => {
	it.each( FILES )( 'takes %p, as the player does', ( url ) => {
		expect( isFileVideoUrl( url ) ).toBe( true );
		expect( parseVideo( url )?.type ).toBe( 'file' );
	} );

	it.each( OTHERS )( 'refuses %p, as the player does', ( url ) => {
		expect( isFileVideoUrl( url ) ).toBe( false );
		expect( parseVideo( url )?.type ).not.toBe( 'file' );
	} );

	// The parser encodes them first. The address is saved as it is, and the
	// player refuses it then.
	it.each( [
		'https://example.com/my film.mp4',
		'https://example.com/"film.mp4',
		'https://example.com/<film>.mp4',
	] )( 'refuses the characters of %p', ( url ) => {
		expect( isFileVideoUrl( url ) ).toBe( false );
	} );

	it( 'needs the source "file" too', () => {
		const videoFileUrl = FILES[ 0 ];
		expect( isFileVideo( { videoSource: 'file', videoFileUrl } ) ).toBe(
			true
		);
		expect( isFileVideo( { videoSource: 'html5', videoFileUrl } ) ).toBe(
			false
		);
		expect( isFileVideo( { videoFileUrl } ) ).toBe( false );
		expect( isFileVideo( { videoSource: 'file' } ) ).toBe( false );
	} );
} );
