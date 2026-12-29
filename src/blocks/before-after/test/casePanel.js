/**
 * The panel of the case: what its controls show and store, and where the focus
 * goes when a row of the details comes or goes. Then the three panels of its
 * look in the Styles tab.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { speak } from '@wordpress/a11y';

/**
 * Internal dependencies
 */
import allAttributes from '../attributes';
import caseButtonAttributes from '../attributes/caseButtonAttributes';
import categoryFilterAttributes from '../attributes/categoryFilterAttributes';
import caseCardAttributes from '../attributes/caseCardAttributes';
import caseTextAttributes from '../attributes/caseTextAttributes';
import Inspector from '../inspector';
import CaseButtonStylePanel from '../inspector/styles/CaseButtonStylePanel';
import CategoryFilterStylePanel from '../inspector/styles/CategoryFilterStylePanel';
import CaseCardStylePanel from '../inspector/styles/CaseCardStylePanel';
import CaseTextStylePanel from '../inspector/styles/CaseTextStylePanel';
import CasePanel from '../inspector/general/CasePanel';
import CasesPanel from '../inspector/general/CasesPanel';
import { titleTag } from '../caseLayout';
import { completeItem } from '../items';
import types from './fixtures/compareTypes.json';

let mockOrder;
jest.mock( '@Components/content-order-control', () => ( props ) => {
	mockOrder = props;
	return null;
} );
jest.mock( '@wordpress/a11y', () => ( { speak: jest.fn() } ) );
let mockLink;
jest.mock( '@Components/url-control', () => ( props ) => {
	mockLink = props;
	return null;
} );

/** The controls of a panel in their order. */
let mockControls = [];
const mockControl = ( props ) => {
	mockControls.push( props );
	return props.label;
};
jest.mock(
	'@Components/color-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/responsive-alignment-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/responsive-spacing-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/responsive-typography-control',
	() => ( props ) => mockControl( { label: 'Typography', ...props } )
);
jest.mock( '@Components/inspector-controls', () => ( props ) => (
	<>{ props.styleControls }</>
) );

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
		'Categories',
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

it( 'leaves the field of the categories as it is typed', () => {
	const steps = [
		[ 'Coast', [ 'Coast' ] ],
		[ 'Coast,', [ 'Coast' ] ],
		[ 'Coast,R', [ 'Coast', 'R' ] ],
		[ 'Coast, ', [ 'Coast' ] ],
		[ 'Coast, R&D <', [ 'Coast', 'R&D &lt;' ] ],
	];
	steps.forEach( ( [ text, categories ] ) => {
		type( input( 'Categories' ), text );
		render();
		expect( input( 'Categories' ).value ).toBe( text );
		expect( attributes.items ).toEqual( [
			{ ...ITEM, categories },
			SECOND,
		] );
	} );
	// Undo, or another case: what is stored counts.
	attributes.items = [ { ...ITEM, categories: [ 'City', 'Hill' ] }, SECOND ];
	render();
	expect( input( 'Categories' ).value ).toBe( 'City, Hill' );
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

it( 'shows the fields of the selected case, and which one it is', () => {
	act( () =>
		root.render(
			createElement( CasePanel, {
				attributes,
				setAttributes,
				selectedCase: 1,
				openPanel: 'case',
				onTogglePanel: () => {},
			} )
		)
	);
	expect( input( 'Eyebrow' ).value ).toBe( '' );
	expect( container.textContent ).toContain( 'Case 2 of 2.' );
	type( input( 'Eyebrow' ), 'New' );
	expect( attributes.items[ 0 ] ).toBe( ITEM );
	expect( attributes.items[ 1 ] ).toMatchObject( {
		id: 'second',
		eyebrow: 'New',
	} );
} );

it( 'lists the cases, and tells the canvas where the selected one is after a change of the order', () => {
	const onSelectCase = jest.fn();
	const renderCases = () =>
		act( () =>
			root.render(
				createElement( CasesPanel, {
					attributes,
					setAttributes,
					selectedCase: 0,
					onSelectCase,
					openPanel: 'cases',
					onTogglePanel: () => {},
				} )
			)
		);
	attributes = { ...attributes, casesGap: {} };
	renderCases();
	expect( mockOrder.items.map( ( { label } ) => label ) ).toEqual( [
		'Whitening',
		'Case 2',
	] );
	expect( container.textContent ).toContain( 'Gap (px)' );
	act( () => mockOrder.onChange( [ '2', '1' ] ) );
	expect( attributes.items ).toEqual( [ SECOND, ITEM ] );
	expect( onSelectCase ).toHaveBeenCalledWith( 1, [ SECOND, ITEM ] );
	expect( speak ).toHaveBeenCalledTimes( 1 );

	attributes = { ...attributes, items: [ ITEM ] };
	renderCases();
	expect( container.textContent ).not.toContain( 'Gap (px)' );
} );

describe( 'the look of a case', () => {
	/** Each attribute holds its own name, so a control shows which one it reads. */
	const named = Object.fromEntries(
		Object.keys( {
			...caseCardAttributes,
			...caseTextAttributes,
			...caseButtonAttributes,
			...categoryFilterAttributes,
		} ).map( ( name ) => [ name, name ] )
	);
	const show = ( Panel, openPanel, changes ) => {
		mockControls = [];
		act( () =>
			root.render(
				createElement( Panel, {
					attributes: { deviceType: 'Tablet', ...named, ...changes },
					setAttributes,
					openPanel,
					onTogglePanel: () => {},
				} )
			)
		);
	};

	/** What a control reads, what it writes, and the end of the attribute. */
	const COLOR = [ [ 'color', 'onChangeColor', '' ] ];
	const ALIGN = [ [ 'alignmentValue', 'setAlignmentValue', '' ] ];
	const PADDING = [
		[ 'units', 'onChangeUnits', 'Units' ],
		[ 'desktopSpacing', 'onChangeDesktopSpacing', 'Desktop' ],
		[ null, 'desktopSpacingStyle', 'DesktopCssStyle' ],
		[ 'tabletSpacing', 'onChangeTabletSpacing', 'Tablet' ],
		[ null, 'tabletSpacingStyle', 'TabletCssStyle' ],
		[ 'mobileSpacing', 'onChangeMobileSpacing', 'Mobile' ],
		[ null, 'mobileSpacingStyle', 'MobileCssStyle' ],
		[ 'isLinked', 'onChangeLink', 'Link' ],
	];
	const FONT = [
		[ 'fontFamily', 'onChangeFontFamily', 'FontFamily' ],
		[ 'fontSize', 'onChangeFontSize', 'FontSize' ],
		[ 'fontSizeUnits', 'onChangeFontSizeUnit', 'FontSizeUnits' ],
		[ 'fontWeight', 'onChangeFontWeight', 'FontWeight' ],
		[ 'fontStyle', 'onChangeFontStyle', 'FontStyle' ],
		[ 'textTransform', 'onChangeTextTransform', 'TextTransform' ],
		[ 'textDecoration', 'onChangeTextDecoration', 'TextDecoration' ],
		[ 'lineHeight', 'onChangeLineHeight', 'LineHeight' ],
		[ 'lineHeightUnits', 'onChangeLineHeightUnit', 'LineHeightUnits' ],
		[ 'letterSpacing', 'onChangeLetterSpacing', 'LetterSpacing' ],
		[
			'letterSpacingUnits',
			'onChangeLetterSpacingUnit',
			'LetterSpacingUnits',
		],
		[ 'wordSpacing', 'onChangeWordSpacing', 'WordSpacing' ],
		[ 'wordSpacingUnits', 'onChangeWordSpacingUnit', 'WordSpacingUnits' ],
	];

	/**
	 * What the controls read and write, next to what they should.
	 *
	 * @param {Array[]} controls The label, the kind and the attribute of each
	 *                           control, in their order.
	 * @return {Object} Both lists, and the names of the attributes.
	 */
	const wires = ( controls ) => {
		const wanted = [];
		const found = [];
		controls.forEach( ( [ label, kind, start ], index ) => {
			const control = mockControls[ index ];
			for ( const [ reads, writes, end ] of kind ) {
				const name = start + end;
				wanted.push( [ label, name, { [ name ]: 'new' } ] );
				setAttributes.mockClear();
				control[ writes ]( 'new' );
				found.push( [
					control.label,
					reads ? control[ reads ] : name,
					...setAttributes.mock.calls.flat(),
				] );
			}
		} );
		return {
			wanted,
			found,
			count: mockControls.length,
			names: wanted.map( ( [ , name ] ) => name ).sort(),
		};
	};

	it( 'Case Card has a control for every attribute', () => {
		show( CaseCardStylePanel, 'caseCard' );
		const card = wires( [
			[ 'Background Color', COLOR, 'caseCardBackgroundColor' ],
			[ 'Padding', PADDING, 'caseCardPadding' ],
		] );
		expect( card.found ).toEqual( card.wanted );
		expect( card.count ).toBe( 2 );
		expect( card.names ).toEqual(
			Object.keys( caseCardAttributes ).sort()
		);
		expect( mockControls[ 1 ].deviceType ).toBe( 'Tablet' );
	} );

	it( 'Case Text has a control for every attribute, in a group for each part', () => {
		show( CaseTextStylePanel, 'caseText' );
		const text = wires( [
			[ 'Text Alignment', ALIGN, 'caseContentAlign' ],
			[ 'Title Color', COLOR, 'caseTitleColor' ],
			[ 'Typography', FONT, 'caseTitle' ],
			[ 'Text Color', COLOR, 'caseTextColor' ],
			[ 'Typography', FONT, 'caseText' ],
			[ 'Details Color', COLOR, 'caseDetailsColor' ],
			[ 'Typography', FONT, 'caseDetails' ],
		] );
		expect( text.found ).toEqual( text.wanted );
		expect( text.count ).toBe( 7 );
		expect( text.names ).toEqual(
			Object.keys( caseTextAttributes ).sort()
		);
		expect(
			[ ...container.querySelectorAll( '[role="group"]' ) ].map(
				( group ) => group.getAttribute( 'aria-label' )
			)
		).toEqual( [ 'Title', 'Text', 'Details' ] );
	} );

	it.each( [
		[ 'wipe', [ 'Title', 'Text' ] ],
		[ 'switch', [ 'Title', 'Text', 'Details' ] ],
	] )( 'Case Text in a stored hero with %s', ( compareType, groups ) => {
		show( CaseTextStylePanel, 'caseText', {
			contentLayout: 'hero',
			compareType,
		} );
		expect(
			[ ...container.querySelectorAll( '[role="group"]' ) ].map(
				( group ) => group.getAttribute( 'aria-label' )
			)
		).toEqual( groups );
	} );

	it( 'Case Button has a control for every attribute, and the colors of the mouse behind a switch', () => {
		show( CaseButtonStylePanel, 'caseButton' );
		const normal = wires( [
			[ 'Text Color', COLOR, 'caseButtonColor' ],
			[ 'Background Color', COLOR, 'caseButtonBackgroundColor' ],
			[ 'Typography', FONT, 'caseButton' ],
			[ 'Padding', PADDING, 'caseButtonPadding' ],
		] );
		expect( normal.found ).toEqual( normal.wanted );
		expect( normal.count ).toBe( 4 );

		setAttributes.mockClear();
		act( () => button( 'Hover' ).click() );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { caseButtonColorSwitcher: 'hover' } ],
		] );
		show( CaseButtonStylePanel, 'caseButton', {
			caseButtonColorSwitcher: 'hover',
		} );
		const hover = wires( [
			[ 'Text Hover Color', COLOR, 'caseButtonColorHover' ],
			[
				'Background Hover Color',
				COLOR,
				'caseButtonBackgroundColorHover',
			],
		] );
		expect( hover.found ).toEqual( hover.wanted );
		expect( hover.count ).toBe( 4 );
		expect(
			[
				...normal.names,
				...hover.names,
				'caseButtonColorSwitcher',
			].sort()
		).toEqual( Object.keys( caseButtonAttributes ).sort() );
	} );

	it( 'the buttons over a grid', () => {
		show( CategoryFilterStylePanel, 'categoryFilter' );
		const { found, wanted, names } = wires( [
			[ 'Alignment', ALIGN, 'filterAlign' ],
			[ 'Text Color', COLOR, 'filterButtonColor' ],
			[ 'Background Color', COLOR, 'filterButtonBackgroundColor' ],
			[ 'Active Text Color', COLOR, 'filterButtonActiveColor' ],
			[
				'Active Background Color',
				COLOR,
				'filterButtonActiveBackgroundColor',
			],
			[ 'Typography', FONT, 'filterButton' ],
		] );
		expect( found ).toEqual( wanted );
		// The other two are in the General tab.
		expect(
			[ ...names, 'showCategoryFilter', 'categoryAllLabel' ].sort()
		).toEqual( Object.keys( categoryFilterAttributes ).sort() );
	} );

	it.each( [
		[ 'without content', {}, {}, [] ],
		[ 'with a title', { title: 'Whitening' }, {}, [ 'Case Text' ] ],
		[ 'with a button that has no link', { buttonText: 'Book' }, {}, [] ],
		[
			'with a button alone',
			{ buttonText: 'Book', buttonUrl: '/book' },
			{},
			[ 'Case Text', 'Case Button' ],
		],
		[
			'in a card without content',
			{},
			{ contentLayout: 'card' },
			[ 'Case Card', 'Case Text' ],
		],
		[
			'in a split case without content',
			{},
			{ contentLayout: 'split' },
			[ 'Case Text' ],
		],
		[
			'in a hero',
			{ title: 'Whitening', buttonText: 'Book', buttonUrl: '/book' },
			{ contentLayout: 'hero' },
			[ 'Case Text', 'Case Button' ],
		],
		[
			'in a stored hero without content, with a type that has none',
			{},
			{ contentLayout: 'hero', compareType: 'switch' },
			[],
		],
		[
			'with content and a button in the second case alone',
			{},
			{
				items: [
					{ id: 'k3v9x2pq' },
					{ id: 'second', buttonText: 'Book', buttonUrl: '/book' },
				],
			},
			[ 'Case Text', 'Case Button' ],
		],
	] )( 'the panels that show %s', ( name, item, changes, panels ) => {
		show( Inspector, null, {
			...Object.fromEntries(
				Object.entries( allAttributes ).map(
					( [ key, { default: value } ] ) => [ key, value ]
				)
			),
			items: [ { id: 'k3v9x2pq', ...item } ],
			...changes,
		} );
		expect(
			[ ...container.querySelectorAll( 'button' ) ]
				.map( ( { textContent } ) => textContent )
				.filter( ( text ) => text.startsWith( 'Case' ) )
		).toEqual( panels );
	} );
} );
