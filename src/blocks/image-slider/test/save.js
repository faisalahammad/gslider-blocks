/**
 * The markup a slider leaves in the post. The editor calls a block invalid when
 * save() prints something else for the same attributes, so the markup of
 * settings that exist must not change.
 *
 * The files in fixtures/save are never edited. Before save() changes on
 * purpose, they are copied to the old content the block has to open, and then
 * deleted, so that this test writes them again.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import iconLibrary from '../../../../assets/icon-library/font-awesome.json';
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import { savedCases } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const ALL_DEVICES = { Desktop: true, Tablet: true, Mobile: true };

/**
 * The HTML of a slider with one image, as an element.
 *
 * @param {Object} image    The image.
 * @param {Object} settings Attributes of the block.
 * @return {Element} The wrapper.
 */
const wrapperWith = ( image, settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		images: [ { id: 1, url: 'https://example.com/1.jpg', ...image } ],
		...settings,
	} );
	return element.firstElementChild;
};

describe( 'Image Slider save', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	afterEach( () => {
		delete window.gsliderSavedIcons;
	} );

	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( savedCases )( 'prints the frozen markup: $name', ( item ) => {
		// Where save() looks for the icons.
		window.gsliderSavedIcons = {
			library: item.hasIconLibrary === false ? null : iconLibrary,
			hasRequested: true,
		};
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'save', `${ item.name }.html` ),
			serializedBlock( metadata.name, item.attributes )
		);
	} );

	it.each( [
		[ 'a custom link', { enableimageLinks: true } ],
		[ 'the lightbox', { enableLightbox: ALL_DEVICES } ],
	] )(
		'ignores the decorative flag of an image in %s',
		( name, settings ) => {
			const image = { alt: 'Name', link: 'https://example.com/page' };
			const linked = wrapperWith(
				{ ...image, altDecorative: true },
				settings
			);
			expect( linked.querySelector( 'a img' ).alt ).toBe( 'Name' );
			expect( linked.outerHTML ).toBe(
				wrapperWith( image, settings ).outerHTML
			);
		}
	);

	it.each( [ '"', "'", '&', '<b>bold</b>', '-->', '😀' ] )(
		'keeps %s in a caption and in an alt text',
		( characters ) => {
			const text = `a ${ characters } b`;
			const image = {
				id: 1,
				url: 'https://example.com/1.jpg',
				alt: text,
				caption: text,
			};
			const content = serializedBlock( metadata.name, {
				images: [ image ],
				showCaption: ALL_DEVICES,
				enableLightbox: ALL_DEVICES,
			} );
			const opened = openSavedContent( content );
			expect( opened.issues ).toEqual( [] );
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.images ).toEqual( [ image ] );
			expect( opened.resaved ).toBe( content );

			const element = document.createElement( 'div' );
			element.innerHTML = content;
			const caption = element.querySelector(
				'.gslider-image-slider-caption'
			);
			expect( caption.children ).toHaveLength( 0 );
			expect( caption.textContent ).toBe( text );
			expect( element.querySelector( 'a' ).dataset.caption ).toBe( text );
			expect( element.querySelector( 'a img' ).alt ).toBe( text );
		}
	);
} );
