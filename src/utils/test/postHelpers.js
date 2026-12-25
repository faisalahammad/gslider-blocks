/**
 * Internal dependencies
 */
import { areAvatarsEnabled, getAuthorAvatarUrl } from '../postHelpers';

const postBy = ( author ) => ( { _embedded: { author: [ author ] } } );

describe( 'areAvatarsEnabled', () => {
	it( 'is true when the REST API gives avatar addresses', () => {
		const post = postBy( {
			name: 'Alex',
			avatar_urls: { 96: 'https://example.org/a.png' },
		} );
		expect( areAvatarsEnabled( post ) ).toBe( true );
		expect( getAuthorAvatarUrl( post ) ).toBe(
			'https://example.org/a.png'
		);
	} );

	it( 'is true for an author without a picture, who gets the placeholder', () => {
		const post = postBy( {
			name: 'Alex',
			avatar_urls: { 24: false, 48: false, 96: false },
		} );
		expect( areAvatarsEnabled( post ) ).toBe( true );
		expect( getAuthorAvatarUrl( post ) ).toBe( '' );
	} );

	it( 'is false when the site has avatars turned off', () => {
		expect( areAvatarsEnabled( postBy( { name: 'Alex' } ) ) ).toBe( false );
	} );

	it( 'is true while the author is not known', () => {
		expect( areAvatarsEnabled( undefined ) ).toBe( true );
		expect( areAvatarsEnabled( {} ) ).toBe( true );
	} );
} );
