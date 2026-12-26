/**
 * WordPress dependencies
 */
import { useBlockProps } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from './helpers/savedContent';

const NAME = 'made-up/note';

const note = {
	metadata: { name: NAME, title: 'Note', category: 'made-up', apiVersion: 3 },
	attributes: { text: { type: 'string', default: 'Hello' } },
	save: ( { attributes } ) => (
		<p { ...useBlockProps.save() }>{ attributes.text }</p>
	),
};

describe( 'serializedBlock', () => {
	beforeEach( () => registerForTest( note ) );

	it( 'leaves a default out of the comment', () => {
		expect( serializedBlock( NAME, { text: 'Hello' } ) ).toBe(
			'<!-- wp:made-up/note -->\n<p class="wp-block-made-up-note">Hello</p>\n<!-- /wp:made-up/note -->'
		);
	} );

	it( 'writes what is set, and the class of the user', () => {
		expect(
			serializedBlock( NAME, { text: 'A & B', className: 'wide' } )
		).toBe(
			'<!-- wp:made-up/note {"text":"A \\u0026 B","className":"wide"} -->\n<p class="wp-block-made-up-note wide">A &amp; B</p>\n<!-- /wp:made-up/note -->'
		);
	} );

	it( 'uses the last registration of a name', () => {
		registerForTest( { ...note, save: () => <hr /> } );
		expect( serializedBlock( NAME, {} ) ).toBe(
			'<!-- wp:made-up/note -->\n<hr/>\n<!-- /wp:made-up/note -->'
		);
	} );
} );

describe( 'openSavedContent', () => {
	// The text was called `words`, and stood in a <div>.
	const older = {
		attributes: { words: { type: 'string', default: '' } },
		save: ( { attributes } ) => (
			<div { ...useBlockProps.save() }>{ attributes.words }</div>
		),
		migrate: ( { words } ) => ( { text: words } ),
	};
	const OLD =
		'<!-- wp:made-up/note {"words":"Hi"} -->\n<div class="wp-block-made-up-note">Hi</div>\n<!-- /wp:made-up/note -->';
	const NOW =
		'<!-- wp:made-up/note {"text":"Hi"} -->\n<p class="wp-block-made-up-note">Hi</p>\n<!-- /wp:made-up/note -->';

	it( 'opens what the block saves now', () => {
		registerForTest( note );
		expect( openSavedContent( NOW ) ).toEqual( {
			isValid: true,
			issues: [],
			attributes: { text: 'Hi' },
			resaved: NOW,
		} );
	} );

	it( 'migrates what an older version saved', () => {
		registerForTest( { ...note, deprecated: [ older ] } );
		const { isValid, attributes, resaved } = openSavedContent( OLD );
		expect( { isValid, attributes, resaved } ).toEqual( {
			isValid: true,
			attributes: { text: 'Hi' },
			resaved: NOW,
		} );
	} );

	it( 'names what is wrong when no version fits, and keeps the console', () => {
		registerForTest( note );
		const { error } = console; // eslint-disable-line no-console
		const { isValid, issues } = openSavedContent( OLD );
		expect( isValid ).toBe( false );
		expect( issues.join( ' ' ) ).toContain( 'Expected tag name' );
		expect( console.error ).toBe( error ); // eslint-disable-line no-console
	} );
} );
