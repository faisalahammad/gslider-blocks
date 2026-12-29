/**
 * The panel of the case: what its controls show and store, and where the focus
 * goes when a row of the details comes or goes.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import CasePanel from '../inspector/general/CasePanel';
import { titleTag } from '../caseLayout';
import { completeItem } from '../items';
import types from './fixtures/compareTypes.json';

let mockLink;
jest.mock( '@Components/url-control', () => ( props ) => {
	mockLink = props;
	return null;
} );

// It asks for the editor of a post, which is not here.
jest.mock(
	'@Components/color-control',
	() =>
		( { label } ) =>
			label
);

const ITEM = completeItem( {
	id: 'k3v9x2pq',
	eyebrow: 'Skin &amp; Hair',
	title: 'Whitening',
	details: [
		{ label: 'Duration', value: '2 weeks' },
		{ label: 'Visits', value: '2' },
	],
	buttonText: 'Book',
	buttonUrl: '/a?b=1&amp;c=2',
	buttonNofollow: true,
} );
const SECOND = { id: 'second' };

let root;
let container;
let attributes;
const setAttributes = jest.fn( ( changed ) => {
	attributes = { ...attributes, ...changed };
} );

const render = () =>
	act( () =>
		root.render(
			createElement( CasePanel, {
				attributes,
				setAttributes,
				openPanel: 'case',
				onTogglePanel: () => {},
			} )
		)
	);

const input = ( label ) =>
	container.querySelector( `[role="group"][aria-label="${ label }"] input` );

const button = ( text ) =>
	[ ...container.querySelectorAll( 'button' ) ].find(
		( { textContent } ) => textContent === text
	);

const press = ( text ) => {
	act( () => button( text ).click() );
	render();
};

const type = ( field, text ) =>
	act( () => {
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( field, text );
		field.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	attributes = {
		items: [ ITEM, SECOND ],
		contentLayout: 'plain',
		caseTitleTag: 'h3',
		deviceType: 'Desktop',
		splitMediaWidth: { Desktop: '', Tablet: '', Mobile: '' },
		splitGap: { Desktop: '', Tablet: '', Mobile: '' },
		heroContentPosition: 'bottom-start',
		heroOverlay: 'gradient',
		heroContentWidth: { Desktop: '', Tablet: '', Mobile: '' },
		heroContentPaddingUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
		heroContentPaddingDesktop: {},
		heroContentPaddingTablet: {},
		heroContentPaddingMobile: {},
		heroContentPaddingLink: true,
	};
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'names every field', () => {
	expect(
		[ ...container.querySelectorAll( '[role="group"]' ) ]
			.map( ( group ) => group.getAttribute( 'aria-label' ) )
			.filter( Boolean )
	).toEqual( [
		'Eyebrow',
		'Details',
		'Detail 1 Label',
		'Detail 1 Value',
		'Detail 2 Label',
		'Detail 2 Value',
		'Button Text',
		'Button Link',
	] );
	// The button group of the controls is deprecated since WordPress 6.8.
	expect( console ).toHaveWarned();
} );

it.each( [
	[ 'Eyebrow', 'Skin & Hair', { eyebrow: 'New' } ],
	[ 'Button Text', 'Book', { buttonText: 'New' } ],
	[
		'Detail 2 Value',
		'2',
		{ details: [ ITEM.details[ 0 ], { label: 'Visits', value: 'New' } ] },
	],
	[
		'Detail 1 Label',
		'Duration',
		{ details: [ { label: 'New', value: '2 weeks' }, ITEM.details[ 1 ] ] },
	],
] )( '%s shows its text and writes nothing else', ( label, text, change ) => {
	const field = input( label );
	expect( field.value ).toBe( text );
	type( field, 'New' );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { items: [ { ...ITEM, ...change }, SECOND ] } ],
	] );
} );

it.each( [
	[ 'Eyebrow', ( text ) => ( { eyebrow: text } ) ],
	[ 'Button Text', ( text ) => ( { buttonText: text } ) ],
	[
		'Detail 1 Label',
		( text ) => ( { details: [ { label: text, value: 'a' } ] } ),
	],
	[
		'Detail 1 Value',
		( text ) => ( { details: [ { label: 'a', value: text } ] } ),
	],
] )( '%s keeps a text with signs when an author saves', ( label, change ) => {
	const typed = '1 <= 2 and 3 >= 2, R&D &amp; more';
	const stored = '1 &lt;= 2 and 3 >= 2, R&D &amp;amp; more';
	attributes.items = [ { ...ITEM, ...change( '' ) } ];
	render();
	type( input( label ), typed );
	expect( attributes.items ).toEqual( [ { ...ITEM, ...change( stored ) } ] );
	render();
	expect( input( label ).value ).toBe( typed );
} );

it.each( [
	[ 'onChangeUrl', ' /new ', { buttonUrl: '/new' } ],
	// An address has no signs of a tag, and stays as it is.
	[ 'onChangeUrl', '/a?b=1&lt;=2', { buttonUrl: '/a?b=1&lt;=2' } ],
	[ 'onChangeOpenInNewTab', true, { buttonNewTab: true } ],
	[ 'onChangeNofollow', false, { buttonNofollow: false } ],
	[ 'onChangeSponsored', true, { buttonSponsored: true } ],
] )( 'the link writes with %s', ( name, value, change ) => {
	expect( mockLink ).toMatchObject( {
		url: '/a?b=1&c=2',
		openInNewTab: false,
		nofollow: true,
		sponsored: false,
	} );
	act( () => mockLink[ name ]( value ) );
	expect( attributes.items ).toEqual( [ { ...ITEM, ...change }, SECOND ] );
} );

it( 'adds a row and removes one, and never loses the focus', () => {
	press( 'Add Detail' );
	expect( attributes.items[ 0 ].details ).toEqual( [
		...ITEM.details,
		{ label: '', value: '' },
	] );
	expect( document.activeElement ).toBe( input( 'Detail 3 Label' ) );

	press( 'Remove Detail 1' );
	expect( attributes.items[ 0 ].details ).toEqual( [
		ITEM.details[ 1 ],
		{ label: '', value: '' },
	] );
	expect( document.activeElement ).toBe( button( 'Add Detail' ) );
} );

it( 'sets the layout and the tag of the title', () => {
	press( 'Card' );
	press( 'H2' );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { contentLayout: 'card' } ],
		[ { caseTitleTag: 'h2' } ],
	] );
	expect( button( 'Card' ).className ).toContain( 'active' );
	expect( button( 'H2' ).className ).toContain( 'active' );
} );

it( 'has the controls of the split layout in that layout only', () => {
	const labels = [ 'Content First', 'Comparison Width', 'Gap', 'Bottom' ];
	const shown = () =>
		labels.filter( ( label ) => container.textContent.includes( label ) );
	expect( shown() ).toEqual( [] );
	press( 'Split' );
	expect( shown() ).toEqual( labels );
	press( 'Bottom' );
	act( () => container.querySelector( 'input[type="checkbox"]' ).click() );
	expect( attributes ).toMatchObject( {
		contentLayout: 'split',
		splitVerticalAlign: 'bottom',
		splitReverse: true,
	} );
} );

it( 'has the controls of the hero layout in that layout only', () => {
	const labels = [
		'Content Position',
		'Content Width',
		'Overlay',
		'Overlay Color',
		'Content Padding',
	];
	const shown = () =>
		labels.filter( ( label ) => container.textContent.includes( label ) );
	expect( shown() ).toEqual( [] );
	press( 'Hero' );
	expect( shown() ).toEqual( labels );
	expect( container.textContent ).not.toContain( 'Content First' );
	expect( container.textContent ).not.toContain( 'can be read' );
	press( 'None' );
	expect( container.textContent ).toContain( 'can be read' );
	expect( container.textContent ).not.toContain( 'Overlay Color' );
	const corner = [ ...container.querySelectorAll( 'select' ) ].find(
		( { options } ) => options.length === 4
	);
	act( () => {
		corner.value = 'top-end';
		corner.dispatchEvent( new window.Event( 'change', { bubbles: true } ) );
	} );
	expect( attributes ).toMatchObject( {
		contentLayout: 'hero',
		heroContentPosition: 'top-end',
		heroOverlay: 'none',
	} );
} );

it( 'offers the hero layout only for a type that has it, and keeps the stored one', () => {
	const isChosen = ( name ) => button( name ).className.endsWith( ' active' );
	attributes = { ...attributes, contentLayout: 'hero' };
	for ( const [ compareType, { uses } ] of Object.entries( types ) ) {
		attributes = { ...attributes, compareType };
		render();
		const has = uses.includes( 'hero' );
		expect( !! button( 'Hero' ) ).toBe( has );
		expect( isChosen( has ? 'Hero' : 'Plain' ) ).toBe( true );
		expect( container.textContent.includes( 'Content Position' ) ).toBe(
			has
		);
	}
	expect( attributes.contentLayout ).toBe( 'hero' );
} );

it( 'has only the layout before there is a comparison to tell about', () => {
	attributes = { ...attributes, items: [] };
	render();
	expect( button( 'Card' ) ).toBeDefined();
	expect( input( 'Eyebrow' ) ).toBeNull();
} );

it.each( [
	[ 'h1', 'h1' ],
	[ ' H2', 'h2' ],
	[ 'div', 'div' ],
	[ 'script', 'h3' ],
	[ '', 'h3' ],
	[ undefined, 'h3' ],
	[ [ 'h2' ], 'h3' ],
] )( 'reads the tag %j as %s', ( stored, tag ) => {
	expect( titleTag( stored ) ).toBe( tag );
} );

it.each( [
	[ { details: 'x' }, [] ],
	[ { details: { label: 'a', value: 'b' } }, [] ],
	[
		{ details: [ 'x', null, { label: 7, value: [ 'x' ], more: 1 } ] },
		[ { label: '7', value: '' } ],
	],
] )( 'reads the details of %j', ( stored, details ) => {
	expect( completeItem( stored ).details ).toEqual( details );
} );
