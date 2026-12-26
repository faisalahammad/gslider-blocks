/**
 * Internal dependencies
 */
import { resolveAlt } from '../imageAlt';

describe( 'Shared carousel: alternative text', () => {
	const image = { alt: 'A cat', linked: false, fallback: 'image 3' };

	it( 'prints the text of the image', () => {
		expect( resolveAlt( image ) ).toBe( 'A cat' );
		expect( resolveAlt( { ...image, decorative: false } ) ).toBe( 'A cat' );
	} );

	it.each( [ '', undefined ] )( 'falls back without a text: %p', ( alt ) => {
		expect( resolveAlt( { ...image, alt } ) ).toBe( 'image 3' );
	} );

	it( 'does not trim', () => {
		expect( resolveAlt( { ...image, alt: '  ' } ) ).toBe( '  ' );
	} );

	it( 'is empty for a decorative image, with a text or without', () => {
		expect( resolveAlt( { ...image, decorative: true } ) ).toBe( '' );
		expect( resolveAlt( { ...image, alt: '', decorative: true } ) ).toBe(
			''
		);
	} );

	it( 'gives a link a name, also with a decorative image', () => {
		const linked = { ...image, decorative: true, linked: true };
		expect( resolveAlt( linked ) ).toBe( 'A cat' );
		expect( resolveAlt( { ...linked, alt: '' } ) ).toBe( 'image 3' );
	} );
} );
