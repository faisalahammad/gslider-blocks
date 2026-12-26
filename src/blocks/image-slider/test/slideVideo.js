/**
 * What the video popover writes to a slide.
 */

/**
 * Internal dependencies
 */
import { withPoster, withVideo } from '../components/slideVideo';

const slide = { id: 1, url: 'https://example.com/1.jpg', alt: 'One' };
const NO_EXTERNAL = { videoExternalUrl: '', videoExternalId: '' };
const YOUTUBE = {
	videoSource: 'youtube',
	videoExternalUrl: 'https://youtu.be/abcdefghijk',
	videoExternalId: 'abcdefghijk',
};
const FILE = {
	videoSource: 'file',
	videoFileUrl: 'https://example.com/film.mp4',
	videoFileId: 28,
};
/** All the popover holds, whatever its source is. */
const typed = { ...YOUTUBE, ...FILE };

describe( 'Image Slider: the video of a slide', () => {
	it.each( [
		[ 'html5', { videoSource: 'html5', ...NO_EXTERNAL } ],
		[ 'youtube', YOUTUBE ],
		[ 'vimeo', { ...YOUTUBE, videoSource: 'vimeo' } ],
		[ 'file', { ...FILE, ...NO_EXTERNAL } ],
	] )( 'writes the keys of %s and removes the others', ( source, keys ) => {
		const video = { ...typed, videoSource: source };
		const afters = [
			slide,
			{ ...slide, ...YOUTUBE },
			{ ...slide, ...FILE, ...NO_EXTERNAL },
		].map( ( before ) => withVideo( before, video ) );
		const names = Object.keys( { ...slide, ...keys } ).sort();
		afters.forEach( ( after ) => {
			expect( after ).toEqual( { ...slide, ...keys } );
			expect( Object.keys( after ).sort() ).toEqual( names );
		} );
	} );

	it( 'keeps the other settings of the slide', () => {
		const set = { caption: 'Text', slideHash: 'one', altDecorative: true };
		expect( withVideo( { ...slide, ...set }, typed ) ).toMatchObject( set );
	} );

	it.each( [
		[ 'file', 'background', true ],
		[ 'file', '', false ],
		[ 'youtube', 'background', false ],
		[ 'vimeo', 'background', false ],
		[ 'html5', 'background', false ],
	] )(
		'with the source %s and the playback "%s" loops: %s',
		( videoSource, videoPlayback, isKept ) => {
			[ {}, { videoPlayback: 'background' } ].forEach( ( before ) => {
				const after = withVideo(
					{ ...slide, ...FILE, ...before },
					{ ...typed, videoSource, videoPlayback }
				);
				expect( after.videoPlayback ).toBe(
					isKept ? 'background' : undefined
				);
				expect( 'videoPlayback' in after ).toBe( isKept );
			} );
		}
	);
} );

describe( 'Image Slider: a new poster of a slide', () => {
	const poster = { id: 5, url: 'https://example.com/5.jpg', alt: 'Five' };
	const images = [ slide, { id: 2, url: 'https://example.com/2.jpg' } ];

	it( 'changes the image and nothing else', () => {
		const video = { ...slide, ...FILE, caption: 'Text' };
		expect( withPoster( video, poster, images ) ).toEqual( {
			...video,
			...poster,
		} );
	} );

	it( 'keeps the slide as it is without a new poster', () => {
		expect( withPoster( slide, null, images ) ).toBe( slide );
	} );

	it( 'keeps the ID when another slide has the one of the poster', () => {
		expect( withPoster( slide, { ...poster, id: 2 }, images ) ).toEqual( {
			...poster,
			id: 1,
		} );
		expect( withPoster( slide, { ...poster, id: 1 }, images ).id ).toBe(
			1
		);
	} );
} );
