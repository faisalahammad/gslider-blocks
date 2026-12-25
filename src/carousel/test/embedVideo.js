/**
 * Internal dependencies
 */
import { parseVideo } from '../embedVideo';

/*
 * The same links as tests/phpunit/Carousel/EmbedVideoBuilderTest.php, so
 * the editor preview and the server read a video field the same way.
 */
describe( 'Shared video facade: parseVideo', () => {
	it.each( [
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42',
		'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
		'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://youtu.be/dQw4w9WgXcQ?si=abc',
		'https://www.youtube.com/shorts/dQw4w9WgXcQ',
		'https://www.youtube.com/embed/dQw4w9WgXcQ',
		'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
		'  https://www.youtube.com/live/dQw4w9WgXcQ  ',
	] )( 'YouTube: %s', ( link ) => {
		expect( parseVideo( link ) ).toEqual( {
			type: 'youtube',
			id: 'dQw4w9WgXcQ',
		} );
	} );

	it( 'reads Vimeo links with the hash of an unlisted video', () => {
		expect( parseVideo( 'https://vimeo.com/76979871' ) ).toEqual( {
			type: 'vimeo',
			id: '76979871',
		} );
		expect( parseVideo( 'https://vimeo.com/76979871/a1b2c3d4e5' ) ).toEqual(
			{ type: 'vimeo', id: '76979871/a1b2c3d4e5' }
		);
		expect(
			parseVideo(
				'https://player.vimeo.com/video/76979871?h=a1b2c3&badge=0'
			)
		).toEqual( { type: 'vimeo', id: '76979871/a1b2c3' } );
		expect( parseVideo( 'https://vimeo.com/channels/staffpicks' ) ).toBe(
			null
		);
	} );

	it( 'reads video files', () => {
		expect(
			parseVideo( 'https://example.org/wp-content/uploads/demo.mp4' )
		).toEqual( {
			type: 'file',
			id: 'https://example.org/wp-content/uploads/demo.mp4',
		} );
		expect( parseVideo( 'http://example.org/clip.WEBM?v=2' )?.type ).toBe(
			'file'
		);
		expect( parseVideo( 'https://example.org/photo.jpg' ) ).toBe( null );
	} );

	it.each( [
		'',
		'not a link',
		'/clip.mp4',
		'javascript:alert(1)//x.mp4',
		'ftp://example.org/clip.mp4',
		'https://example.org/page',
		'https://www.youtube.com/watch?v=short',
	] )( 'gives nothing for "%s"', ( link ) => {
		expect( parseVideo( link ) ).toBe( null );
	} );
} );
