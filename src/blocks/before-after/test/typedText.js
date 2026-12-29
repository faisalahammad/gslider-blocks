/**
 * What an author types comes back from WordPress as it was typed. For a user
 * without `unfiltered_html` WordPress takes `<= 2 and 3 >` for a tag and drops it.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import savedText from '@Carousel/savedText';
import definitions from '../attributes';
import captionHtml from '../captionHtml';
import Inspector from '../inspector';
import LabelsPanel from '../inspector/general/LabelsPanel';
import WatermarkPanel from '../inspector/general/WatermarkPanel';
import { storedHtml, storedText, typedHtml } from '../typedText';
import cases from './fixtures/markup/cases.json';

jest.mock(
	'@Components/inspector-controls',
	() =>
		( { generalControls } ) =>
			generalControls
);

// It asks the editor for the colors of the theme.
jest.mock( '@Components/color-control', () => () => null );

const SIGNS = '1 <= 2 and 3 >= 2, "salt" & pepper';

/**
 * What the filter of WordPress does to a text with no tag in it: it keeps only
 * entities, writes every other sign as one, and drops what looks like a tag.
 *
 * @param {string} text Stored text.
 * @return {string} The text after saving.
 */
const filtered = ( text ) =>
	text
		.replace( /&(?!(?:#\d+|#x[\da-f]+|lt|gt|amp|quot|nbsp);)/gi, '&amp;' )
		.replace( /<[^>]*>/g, '' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );

it( 'the model of the filter loses the text as WordPress does', () => {
	expect( filtered( '1 <= 2 and 3 >= 2' ) ).toBe( '1 = 2' );
} );

const TEXTS = [
	SIGNS,
	'<',
	'a < b',
	'a <b',
	'a > b',
	'R&D',
	"it's",
	'<b>bold</b>',
	'&lt; is less, &amp; is and',
	'&#060; &foo; &copy=1 &',
	'&<b>',
	'',
];

describe( 'A plain text', () => {
	it.each( TEXTS )( '%s', ( typed ) => {
		const stored = storedText( typed );
		expect( stored ).not.toContain( '<' );
		expect( savedText( stored ) ).toBe( typed );
		const saved = filtered( stored );
		expect( savedText( saved ) ).toBe( typed );
		// Saved a second time, and typed on.
		expect( filtered( saved ) ).toBe( saved );
		expect( storedText( savedText( saved ) ) ).toBe( stored );
	} );

	it( 'without a sign to save stays as it is', () => {
		expect( storedText( 'Salt & "pepper", 3 > 2' ) ).toBe(
			'Salt & "pepper", 3 > 2'
		);
	} );
} );

// The text as a browser shows it.
const shown = ( html ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = captionHtml( html );
	return element.textContent;
};

describe( 'A caption', () => {
	it.each( [
		SIGNS,
		'<',
		'a < b',
		'a > b & c',
		'5 &lt; 6 &amp; &quot;',
		'&lt;b&gt;',
		'&foo; &copy=1',
		'a <b',
	] )( '%s, without a tag', ( typed ) => {
		const stored = storedHtml( typed );
		expect( stored ).not.toMatch( /[<>]/ );
		expect( typedHtml( stored ) ).toBe( typed );
		const saved = filtered( stored );
		expect( saved ).toBe( stored );
		expect( shown( saved ) ).toBe( savedText( typed ) );
	} );

	it.each( [
		[
			'1 <= 2 <b>and</b> 3 >= 2',
			'1 &#060;= 2 <b>and</b> 3 &#062;= 2',
			'1 <= 2 and 3 >= 2',
		],
		[
			'<a href="https://example.com/?a=1&b=2" title="1 < 2 > 0">x</a>',
			'<a href="https://example.com/?a=1&#038;b=2" title="1 &#060; 2 &#062; 0">x</a>',
			'x',
		],
		[
			'One <!-- <b>two</b> -> --><i>street</i>',
			'One <!-- <b>two</b> -> --><i>street</i>',
			'One street',
		],
		[
			'a<script>if ( a<b && b>c ) x()</script>b',
			'a<script>if ( a<b &#038;&#038; b>c ) x()</script>b',
			'ab',
		],
	] )( 'keeps its tags: %s', ( typed, stored, text ) => {
		expect( storedHtml( typed ) ).toBe( stored );
		expect( typedHtml( stored ) ).toBe( typed );
		expect( shown( stored ) ).toBe( text );
	} );

	it( 'never becomes a tag that was not typed as one', () => {
		// The signs as numbers, typed by hand or stored by another tool.
		expect( storedHtml( '&#60;b&#062;x &#38;lt;' ) ).toBe(
			'&lt;b&gt;x &amp;lt;'
		);
		expect( typedHtml( '&#060;b&#062;' ) ).toBe( '&#060;b&#062;' );
	} );

	it( 'is typed letter by letter', () => {
		const typed = 'a < b, <b>c</b> &lt;i&gt; <a href="?x=1&y=2">d</a> >';
		let field = '';
		for ( const letter of typed ) {
			field = typedHtml( storedHtml( field + letter ) );
		}
		expect( field ).toBe( typed );
	} );
} );

it( 'every text stored before shows and reads the same', () => {
	[ 'One <b>street</b> &amp; &lt;b&gt;', SIGNS, 'a &amp; b' ].forEach(
		( stored ) => expect( typedHtml( stored ) ).toBe( stored )
	);
} );

describe( 'Every field for text', () => {
	const { attributes: stored } = cases.find(
		( { name } ) => name === 'texts-with-signs-of-an-author'
	);
	const setAttributes = jest.fn();
	let container;
	let root;
	let opened = 0;
	const show = ( component, attributes, openPanel = 'labels' ) =>
		act( () =>
			root.render(
				createElement( component, {
					// Opened again: a field keeps its own text while it is used.
					key: opened++,
					attributes: {
						...Object.fromEntries(
							Object.entries( definitions ).map(
								( [ name, definition ] ) => [
									name,
									definition.default,
								]
							)
						),
						...attributes,
					},
					setAttributes,
					openPanel,
					onTogglePanel: () => {},
				} )
			)
		);
	const type = ( input, text ) =>
		act( () => {
			Object.getOwnPropertyDescriptor(
				window.HTMLInputElement.prototype,
				'value'
			).set.call( input, text );
			input.dispatchEvent(
				new window.Event( 'input', { bubbles: true } )
			);
		} );

	beforeEach( () => {
		global.IS_REACT_ACT_ENVIRONMENT = true;
		setAttributes.mockClear();
		container = document.body.appendChild(
			document.createElement( 'div' )
		);
		root = createRoot( container );
	} );

	afterEach( () => {
		act( () => root.unmount() );
		container.remove();
		delete global.IS_REACT_ACT_ENVIRONMENT;
	} );

	it.each( [
		[ 'Before Alt Text', 'beforeAlt' ],
		[ 'After Alt Text', 'afterAlt' ],
		[ 'Before Credit', 'beforeCredit' ],
		[ 'After Credit', 'afterCredit' ],
		[ 'Caption', 'captionHtml' ],
	] )( '%s stores what the markup case has', ( label, key ) => {
		const items = [ { ...stored.items[ 0 ], [ key ]: '' } ];
		const field = () =>
			container.querySelector( `[aria-label="${ label }"] input` );
		show( Inspector, { items } );
		type( field(), SIGNS );
		const written = setAttributes.mock.calls[ 0 ][ 0 ].items[ 0 ];
		expect( written[ key ] ).toBe( stored.items[ 0 ][ key ] );
		show( Inspector, { items: [ written ] } );
		expect( field().value ).toBe( SIGNS );
	} );

	it( 'the labels too', () => {
		const field = ( index ) =>
			container.querySelectorAll( 'input:not([type=checkbox])' )[ index ];
		[ 'beforeLabel', 'afterLabel' ].forEach( ( name, index ) => {
			show( LabelsPanel, {} );
			type( field( index ), SIGNS );
			expect( setAttributes ).toHaveBeenLastCalledWith( {
				[ name ]: stored[ name ],
			} );
			show( LabelsPanel, { [ name ]: stored[ name ] } );
			expect( field( index ).value ).toBe( SIGNS );
		} );
		// The shared switcher uses a button group that WordPress will replace.
		expect( console ).toHaveWarned();
	} );

	it( 'the watermark too', () => {
		const { watermarkText } = cases.find(
			( { name } ) => name === 'watermark-text'
		).attributes;
		const field = () =>
			container.querySelector( '.gslider-setting-label-text input' );
		const open = ( text ) =>
			show(
				WatermarkPanel,
				{ watermarkType: 'text', watermarkText: text },
				'watermark'
			);
		open( '' );
		type( field(), SIGNS );
		expect( setAttributes ).toHaveBeenLastCalledWith( { watermarkText } );
		open( watermarkText );
		expect( field().value ).toBe( SIGNS );
	} );
} );
