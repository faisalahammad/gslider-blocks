/**
 * Internal dependencies
 */
import linkRel from '../linkRel';

describe( 'linkRel', () => {
	it.each( [
		[ {}, undefined ],
		[ { newTab: false, nofollow: false, sponsored: false }, undefined ],
		[ { newTab: true }, 'noopener noreferrer' ],
		[ { nofollow: true }, 'nofollow' ],
		[ { sponsored: true }, 'sponsored' ],
		[ { nofollow: true, sponsored: true }, 'nofollow sponsored' ],
		[ { newTab: true, nofollow: true }, 'nofollow noopener noreferrer' ],
		[ { newTab: true, sponsored: true }, 'sponsored noopener noreferrer' ],
		[
			{ newTab: true, nofollow: true, sponsored: true },
			'nofollow sponsored noopener noreferrer',
		],
	] )( 'of %j is %s', ( flags, expected ) => {
		expect( linkRel( flags ) ).toBe( expected );
	} );
} );
