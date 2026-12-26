/**
 * The Image Size setting: its choices, and the saved markup, which must not
 * depend on it.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import imageSizeOptions from '../inspector/general/imageSizeOptions';
import save from '../save';
import { savedCases } from './fixtures/cases';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const FULL = { label: 'Full Size', value: 'full' };

describe( 'Image Size', () => {
	it( 'offers Full Size first, then the other sizes of the editor', () => {
		expect(
			imageSizeOptions( [
				{ slug: 'thumbnail', name: 'Thumbnail' },
				{ slug: 'full', name: 'Original' },
				{ slug: 'card', name: '' },
			] )
		).toEqual( [
			FULL,
			{ label: 'Thumbnail', value: 'thumbnail' },
			{ label: 'card', value: 'card' },
		] );
		expect( imageSizeOptions( undefined ) ).toEqual( [ FULL ] );
	} );

	it( 'is Full Size for a slider without the attribute', () => {
		expect( attributes.imageSize.default ).toBe( 'full' );
	} );

	describe( 'does not change the saved markup', () => {
		beforeAll( () => registerForTest( { metadata, attributes, save } ) );

		// The markup without the comment, which holds the attribute.
		const htmlOf = ( item, imageSize ) =>
			serializedBlock( metadata.name, {
				...item.attributes,
				imageSize,
			} ).replace( /<!--.*?-->/gs, '' );

		it.each( savedCases )( '$name', ( item ) => {
			const html = htmlOf( item, 'full' );
			expect( html ).toContain( 'gslider-image-slider-wrapper' );
			expect( htmlOf( item, 'medium' ) ).toBe( html );
			expect( htmlOf( item, 'no-such-size' ) ).toBe( html );
			expect( htmlOf( item, undefined ) ).toBe( html );
		} );
	} );
} );
