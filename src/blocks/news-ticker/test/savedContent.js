/**
 * The page is printed by PHP, so a post holds only the comment of the ticker.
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

const NAME = 'gslider-blocks/news-ticker';

describe( 'A saved News Ticker', () => {
	beforeEach( () =>
		registerForTest( { metadata, attributes, save, deprecated } )
	);

	it.each( [ 'post_tag', 'both' ] )(
		'keeps the related posts settings: %s',
		( relatedPostsTaxonomy ) => {
			const settings = {
				useRelatedPostsQuery: true,
				relatedPostsTaxonomy,
			};
			const content = serializedBlock( NAME, settings );
			expect( content ).toBe(
				`<!-- wp:${ NAME } ${ JSON.stringify( settings ) } /-->`
			);
			const opened = openSavedContent( content );
			expect( opened.attributes ).toMatchObject( settings );
			expect( opened.resaved ).toBe( content );
		}
	);

	it( 'keeps the switch when the taxonomy is the default one', () => {
		const content = `<!-- wp:${ NAME } {"useRelatedPostsQuery":true} /-->`;
		const opened = openSavedContent( content );
		expect( opened.attributes ).toMatchObject( {
			useRelatedPostsQuery: true,
			relatedPostsTaxonomy: 'category',
		} );
		expect( opened.resaved ).toBe( content );
	} );

	it( 'stays the same when it was saved without the settings', () => {
		const content = `<!-- wp:${ NAME } {"blockId":"gslider-news-ticker-1a2b3c4d","labelText":"Live","categories":[3]} /-->`;
		const opened = openSavedContent( content );
		expect( opened.isValid ).toBe( true );
		expect( opened.attributes.useRelatedPostsQuery ).toBe( false );
		expect( opened.resaved ).toBe( content );
	} );
} );
