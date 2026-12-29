/**
 * Internal dependencies
 */
import imageOf from '../imageOf';
import { completeItem } from '../items';

const addressOf = ( beforeUrl ) =>
	imageOf( completeItem( { beforeUrl } ), 'before', {} ).src;

it( 'decodes an address before it is checked', () => {
	expect( addressOf( 'javascript&#58;alert(1)' ) ).toBe( '' );
	expect( addressOf( 'https&#58;//example.com/a.jpg?w=1&amp;h=2' ) ).toBe(
		'https://example.com/a.jpg?w=1&h=2'
	);
} );
