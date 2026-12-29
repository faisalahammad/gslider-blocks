/**
 * Internal dependencies
 */
import {
	createItemIds,
	hasBindings,
	isImageCover,
	isUploading,
	toPlainText,
} from '../coreImageBlocks';

const NOW = 1700000000000;

describe( 'Shared carousel: core image blocks', () => {
	it.each( [
		[ undefined, '' ],
		[ '', '' ],
		[ 'A <em>red</em> <a href="#">door</a>', 'A red door' ],
		[ 'Salt &amp; pepper &lt;3', 'Salt & pepper <3' ],
		[ 'The end is not trimmed ', 'The end is not trimmed ' ],
		[ { toString: () => '<b>Rich</b> text' }, 'Rich text' ],
	] )( 'reads %p as plain text', ( value, text ) => {
		expect( toPlainText( value ) ).toBe( text );
	} );

	describe( 'item IDs', () => {
		beforeEach( () => {
			jest.spyOn( Date, 'now' ).mockReturnValue( NOW );
		} );
		afterEach( () => {
			jest.restoreAllMocks();
		} );

		it( 'keeps an ID the first time only', () => {
			const nextId = createItemIds();
			expect( [ 5, 9, 5, 5 ].map( nextId ) ).toEqual( [
				5,
				9,
				NOW,
				NOW + 1,
			] );
		} );

		it.each( [ 0, -3, 1.5, '7', null, undefined ] )(
			'makes one up for %p',
			( id ) => {
				expect( createItemIds()( id ) ).toBe( NOW );
			}
		);

		it( 'makes up none that an item has', () => {
			const nextId = createItemIds();
			expect( [ NOW, 0, NOW + 2, 0 ].map( nextId ) ).toEqual( [
				NOW,
				NOW + 1,
				NOW + 2,
				NOW + 3,
			] );
		} );

		it( 'starts again for every list', () => {
			createItemIds()( 5 );
			expect( createItemIds()( 5 ) ).toBe( 5 );
		} );
	} );

	it.each( [
		[ undefined, false ],
		[ {}, false ],
		[ { metadata: {} }, false ],
		[ { metadata: { bindings: {} } }, false ],
		[ { metadata: { bindings: 'url' } }, false ],
		[ { metadata: { bindings: { url: { source: 'x' } } } }, true ],
	] )( 'finds the bindings of %j', ( attributes, expected ) => {
		expect( hasBindings( attributes ) ).toBe( expected );
	} );

	const url = 'https://example.com/a.jpg';

	it.each( [
		[ { url }, true ],
		[ { url, backgroundType: 'image' }, true ],
		[ { url, backgroundType: 'video' }, false ],
		[ { url, backgroundType: 'embed-video' }, false ],
		[ { backgroundType: 'image' }, false ],
		[ { url: '' }, false ],
		[ undefined, false ],
	] )( 'tells whether a cover has an image: %j', ( attributes, expected ) => {
		expect( isImageCover( attributes ) ).toBe( expected );
	} );

	it.each( [
		[ 'blob:https://example.com/1234', true ],
		[ url, false ],
		[ 'https://example.com/blob:a.jpg', false ],
		[ '', false ],
		[ undefined, false ],
	] )( 'tells whether a file is uploading: %j', ( address, expected ) => {
		expect( isUploading( address ) ).toBe( expected );
	} );
} );
