/**
 * The page is printed by PHP, so a post holds only the comment of the block.
 * WordPress leaves out each attribute the block does not define, both when it
 * saves a post and when it opens one.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import deprecated from '../deprecated';
import save from '../save';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const NAME = 'gslider-blocks/before-after';

const ITEMS = [
	{
		id: 'k3v9x2pq',
		beforeId: 12,
		beforeUrl: 'https://example.com/before.jpg',
		beforeAlt: '',
		afterId: 13,
		afterUrl: 'https://example.com/after.jpg',
		afterAlt: '',
	},
];

describe( 'A saved Before/After block', () => {
	beforeEach( () =>
		registerForTest( { metadata, attributes, save, deprecated } )
	);

	it( 'is one comment without markup and keeps its two images', () => {
		const content = serializedBlock( NAME, { items: ITEMS } );
		expect( content ).toBe(
			`<!-- wp:${ NAME } ${ JSON.stringify( { items: ITEMS } ) } /-->`
		);
		const opened = openSavedContent( content );
		expect( opened.isValid ).toBe( true );
		expect( opened.attributes.items ).toEqual( ITEMS );
		expect( opened.resaved ).toBe( content );
	} );

	it( 'opens without any attribute', () => {
		const content = `<!-- wp:${ NAME } /-->`;
		const opened = openSavedContent( content );
		expect( opened.isValid ).toBe( true );
		expect( opened.attributes.items ).toEqual( [] );
		expect( opened.resaved ).toBe( content );
	} );

	it( 'is in the inserter and names no slider library', () => {
		expect( metadata.supports ).not.toHaveProperty( 'inserter' );
		expect( JSON.stringify( metadata ) ).not.toContain( 'swiper' );
	} );
} );
