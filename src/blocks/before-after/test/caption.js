/**
 * The caption and the credits: their fields, what they store, and the canvas.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import captionAttributes from '../attributes/captionAttributes';
import Caption from '../components/Caption';
import ImagesPanel from '../inspector/general/ImagesPanel';
import CaptionStylePanel from '../inspector/styles/CaptionStylePanel';
import { completeItem, setImage, setText } from '../items';

const mockControls = {};
const mockControl = ( props, name = props.label ) => {
	mockControls[ name ] = props;
	return null;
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
	'@Components/responsive-typography-control',
	() => ( props ) => mockControl( props, 'Typography' )
);
jest.mock( '@Components/image-control', () => () => null );

const setAttributes = jest.fn();
let root;
let container;

const render = ( component, props ) =>
	act( () => root.render( createElement( component, props ) ) );

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

const ITEM = completeItem( {
	id: 'k3v9x2pq',
	beforeUrl: 'https://example.com/before.jpg',
	beforeCredit: 'City &amp; Sons',
	afterUrl: 'https://example.com/after.jpg',
	afterCredit: 'Ann',
	captionHtml: 'One <b>street</b> &amp; &lt;b&gt;',
} );

describe( 'The fields', () => {
	const fields = () =>
		Object.fromEntries(
			[ ...container.querySelectorAll( '[role="group"]' ) ]
				.map( ( group ) => [
					group.getAttribute( 'aria-label' ),
					group.querySelector( 'input' ),
				] )
				.filter( ( [ label ] ) => /Credit|Caption/.test( label ) )
		);
	const show = ( items ) =>
		render( ImagesPanel, {
			attributes: { items, deviceType: 'Desktop' },
			setAttributes,
			openPanel: 'images',
			onTogglePanel: () => {},
		} );

	it( 'show the stored texts, the caption with its tags', () => {
		show( [ ITEM ] );
		expect(
			Object.entries( fields() ).map( ( [ label, { value } ] ) => [
				label,
				value,
			] )
		).toEqual( [
			[ 'Before Credit', 'City & Sons' ],
			[ 'After Credit', 'Ann' ],
			[ 'Caption', 'One <b>street</b> &amp; &lt;b&gt;' ],
		] );
	} );

	it( 'are there once there is an image to describe', () => {
		show( [] );
		expect( fields() ).toEqual( {} );
		show( [ { afterId: 3 } ] );
		expect( Object.keys( fields() ) ).toEqual( [
			'After Credit',
			'Caption',
		] );
	} );

	it.each( [
		[ 'Before Credit', 'beforeCredit' ],
		[ 'After Credit', 'afterCredit' ],
		[ 'Caption', 'captionHtml' ],
	] )( '%s writes %s and nothing else', ( label, key ) => {
		const second = { id: 'second' };
		show( [ ITEM, second ] );
		act( () => {
			const input = fields()[ label ];
			Object.getOwnPropertyDescriptor(
				window.HTMLInputElement.prototype,
				'value'
			).set.call( input, 'New' );
			input.dispatchEvent(
				new window.Event( 'input', { bubbles: true } )
			);
		} );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { items: [ { ...ITEM, [ key ]: 'New' }, second ] } ],
		] );
	} );
} );

it( 'drops the credit of a replaced image, and keeps the other and the caption', () => {
	expect( setImage( [ ITEM ], 'before', 'b.jpg', null )[ 0 ] ).toMatchObject(
		{
			beforeCredit: '',
			afterCredit: 'Ann',
			captionHtml: ITEM.captionHtml,
		}
	);
	expect( setText( [], 'captionHtml', 'x' )[ 0 ].id ).not.toBe( '' );
} );

describe( 'The canvas', () => {
	const show = ( item, typedLabels = { before: '', after: '' } ) =>
		render( Caption, { item: completeItem( item ), typedLabels } );

	it( 'prints the cleaned caption, as test/captionHtml.js describes it', () => {
		show( {
			captionHtml:
				'<i>a</i><iframe src="javascript:parent.x()"></iframe><style>* { display: none }',
		} );
		expect(
			container.querySelector( '.gslider-before-after-caption-text' )
				.innerHTML
		).toBe( '<i>a</i>' );
	} );

	it( 'puts the typed label of an image before its credit', () => {
		show(
			{ beforeCredit: 'Ann', afterCredit: 'Bob' },
			{ before: '2019 & 2020', after: '' }
		);
		expect( container.textContent ).toBe( '2019 & 2020: AnnAfter: Bob' );
	} );

	it( 'does not follow a link, and leaves other clicks alone', () => {
		show( {
			captionHtml:
				'<a href="https://example.com/"><b>City</b></a> <i>x</i>',
		} );
		const isStopped = ( name ) => {
			const event = new window.MouseEvent( 'click', {
				bubbles: true,
				cancelable: true,
			} );
			act( () => {
				container.querySelector( name ).dispatchEvent( event );
			} );
			return event.defaultPrevented;
		};
		expect( isStopped( 'a b' ) ).toBe( true );
		expect( isStopped( 'i' ) ).toBe( false );
	} );
} );

const TYPOGRAPHY = {
	FontFamily: 'FontFamily',
	FontSize: 'FontSize',
	FontSizeUnits: 'FontSizeUnit',
	FontWeight: 'FontWeight',
	FontStyle: 'FontStyle',
	TextTransform: 'TextTransform',
	TextDecoration: 'TextDecoration',
	LineHeight: 'LineHeight',
	LineHeightUnits: 'LineHeightUnit',
	LetterSpacing: 'LetterSpacing',
	LetterSpacingUnits: 'LetterSpacingUnit',
	WordSpacing: 'WordSpacing',
	WordSpacingUnits: 'WordSpacingUnit',
};

describe( 'The style panel', () => {
	const WIRES = [
		[ 'Caption Color', 'color', 'onChangeColor', 'captionColor' ],
		[ 'Credit Color', 'color', 'onChangeColor', 'creditColor' ],
		[
			'Text Alignment',
			'alignmentValue',
			'setAlignmentValue',
			'captionAlign',
		],
		...Object.entries( TYPOGRAPHY ).map( ( [ key, change ] ) => [
			'Typography',
			key[ 0 ].toLowerCase() + key.slice( 1 ),
			`onChange${ change }`,
			`caption${ key }`,
		] ),
	];

	beforeEach( () =>
		render( CaptionStylePanel, {
			// Each attribute holds its own name, so a control shows which one it reads.
			attributes: {
				deviceType: 'Tablet',
				...Object.fromEntries(
					Object.keys( captionAttributes ).map( ( name ) => [
						name,
						name,
					] )
				),
			},
			setAttributes,
			openPanel: 'caption',
			onTogglePanel: () => {},
		} )
	);

	it.each( WIRES )(
		'%s: %s and %s belong to %s',
		( label, reads, writes, name ) => {
			const control = mockControls[ label ];
			expect( control[ reads ] ).toBe( name );
			control[ writes ]( 'new' );
			expect( setAttributes.mock.calls ).toEqual( [
				[ { [ name ]: 'new' } ],
			] );
		}
	);

	it( 'has a control for every attribute, for the device that the editor shows', () => {
		expect( WIRES.map( ( wire ) => wire[ 3 ] ).sort() ).toEqual(
			Object.keys( captionAttributes ).sort()
		);
		expect( mockControls.Typography.deviceType ).toBe( 'Tablet' );
		expect( mockControls[ 'Text Alignment' ].deviceType ).toBe( 'Tablet' );
	} );
} );
