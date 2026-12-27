/**
 * Internal dependencies
 */
import { addToSlides, toSlides } from '../components/fromLibrary';

const url = ( id ) => `https://example.com/${ id }.jpg`;

/**
 * What the server answers for an uploaded file, as the editor passes it on.
 *
 * @param {number} id ID of the file.
 * @return {Object} The file.
 */
const uploaded = ( id ) => ( {
	id,
	url: url( id ),
	type: 'attachment',
	media_type: 'image',
	mime_type: 'image/jpeg',
	alt: '',
	caption: '',
	title: `photo-${ id }`,
} );

const uploading = { url: 'blob:https://example.com/1' };

const ids = ( slides ) => slides.map( ( { id } ) => id );

describe( 'Image Slider: images for the empty block', () => {
	it( 'takes images of the media library and leaves out other files', () => {
		const slides = toSlides( [
			{ id: 1, url: url( 1 ), type: 'image' },
			{ id: 2, url: url( 2 ), mime: 'image/png' },
			{ id: 3, url: url( 3 ), type: 'video', mime: 'video/mp4' },
			{ id: 4, url: url( 4 ), type: 'attachment', media_type: 'file' },
			undefined,
		] );
		expect( ids( slides ) ).toEqual( [ 1, 2 ] );
	} );

	it.each( [
		[
			'Photo by <a href="https://example.com">Ann</a> &amp; <em>Bob</em> ',
			'Photo by Ann & Bob',
		],
		[ 'Fish & chips, 3 < 4', 'Fish & chips, 3 < 4' ],
		[ undefined, '' ],
	] )( 'takes the caption %j as plain text', ( caption, text ) => {
		const [ slide ] = toSlides( {
			id: 1,
			url: url( 1 ),
			type: 'image',
			caption,
		} );
		expect( slide.caption ).toBe( text );
	} );

	it( 'takes images that were uploaded', () => {
		expect( addToSlides( [ uploaded( 1 ), uploaded( 2 ) ], [] ) ).toEqual( [
			expect.objectContaining( { id: 1, url: url( 1 ), link: '' } ),
			expect.objectContaining( { id: 2, url: url( 2 ), link: '' } ),
		] );
	} );

	it( 'waits for the files that are still on their way', () => {
		expect( addToSlides( [ uploading, uploading ], [] ) ).toBeNull();
		expect( addToSlides( [ uploaded( 1 ), uploading ], [] ) ).toBeNull();
	} );

	it( 'adds files that come one by one, each once', () => {
		let slides = [];
		for ( const id of [ 1, 2, 2, 3 ] ) {
			slides = addToSlides( [ uploaded( id ) ], slides ) ?? slides;
		}
		expect( ids( slides ) ).toEqual( [ 1, 2, 3 ] );
	} );

	it( 'changes nothing without an image', () => {
		expect( addToSlides( [], [] ) ).toBeNull();
	} );
} );
