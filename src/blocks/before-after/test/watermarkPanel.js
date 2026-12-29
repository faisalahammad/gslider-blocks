/**
 * The settings of the watermark: which ones show, and what each one writes.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import definitions from '../attributes';
import watermarkDefinitions from '../attributes/watermarkAttributes';
import WatermarkPanel from '../inspector/general/WatermarkPanel';

let mockControls = {};
const mockControl = ( props ) => {
	mockControls[ props.label ] = props;
	return null;
};
jest.mock( '@Components/color-control', () => mockControlOf() );
jest.mock( '@Components/input-control', () => mockControlOf() );
jest.mock( '@Components/responsive-range-control', () => mockControlOf() );
jest.mock( '@Components/select-controls', () => mockControlOf() );
jest.mock( '@Components/switcher-control', () => mockControlOf() );
function mockControlOf() {
	return ( props ) => mockControl( props );
}
// The real one is a set of buttons, and the pressed one is gone after a change.
jest.mock( '@Components/image-control', () => ( props ) => {
	mockControl( props );
	return require( 'react' ).createElement(
		'button',
		{ key: props.imageUrl },
		'Choose'
	);
} );
const mockShowError = jest.fn();
jest.mock( '../useChangeImage', () => () => ( {
	showError: mockShowError,
} ) );

const setAttributes = jest.fn();
let root;
let container;

const show = ( settings ) => {
	mockControls = {};
	act( () =>
		root.render(
			createElement( WatermarkPanel, {
				attributes: {
					...Object.fromEntries(
						Object.entries( definitions ).map(
							( [ name, definition ] ) => [
								name,
								definition.default,
							]
						)
					),
					...settings,
				},
				setAttributes,
				openPanel: 'watermark',
				onTogglePanel: () => {},
			} )
		)
	);
	return Object.keys( mockControls ).sort();
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	mockShowError.mockClear();
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete window.wp;
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

const BOTH = [ 'Offset (px)', 'Opacity (%)', 'Position', 'Type' ];

it.each( [
	[ 'none', [ 'Type' ] ],
	[ 'unknown', [ 'Type' ] ],
	[ 'text', [ ...BOTH, 'Text Color', 'Text Size (px)', 'Watermark Text' ] ],
	[ 'image', [ ...BOTH, 'Image Width (%)', 'Watermark Image' ] ],
] )( 'shows what the type %s needs', ( watermarkType, controls ) => {
	expect( show( { watermarkType } ) ).toEqual( [ ...controls ].sort() );
	expect( mockControls.Type.value ).toBe(
		watermarkType === 'unknown' ? 'none' : watermarkType
	);
	expect( mockControls.Type.help ).toContain( 'does not stop anybody' );
} );

const DEVICES = { Desktop: '1', Tablet: '2', Mobile: '3' };
const WIRES = [
	[ 'Type', 'value', 'onChange', 'watermarkType', 'text' ],
	[
		'Watermark Text',
		'value',
		'onChangeValue',
		'watermarkText',
		'A & B',
		'A &amp; B',
	],
	[ 'Position', 'value', 'onChange', 'watermarkPosition', 'top-start' ],
	[
		'Offset (px)',
		'rangeValue',
		'onChangeValue',
		'watermarkOffset',
		DEVICES,
	],
	[
		'Text Size (px)',
		'rangeValue',
		'onChangeValue',
		'watermarkTextSize',
		DEVICES,
	],
	[
		'Opacity (%)',
		'rangeValue',
		'onChangeValue',
		'watermarkOpacity',
		DEVICES,
	],
	[ 'Text Color', 'color', 'onChangeColor', 'watermarkColor', '#123456' ],
	[
		'Image Width (%)',
		'rangeValue',
		'onChangeValue',
		'watermarkImageWidth',
		DEVICES,
	],
];

it.each( WIRES )(
	'%s: %s and %s belong to %s',
	( label, reads, writes, name, value, stored = value ) => {
		show( {
			watermarkType: label === 'Image Width (%)' ? 'image' : 'text',
			[ name ]: stored,
			deviceType: 'Tablet',
		} );
		const control = mockControls[ label ];
		expect( control[ reads ] ).toBe( value );
		control[ writes ]( value );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { [ name ]: value } ],
		] );
		expect( control.deviceType ).toBe(
			reads === 'rangeValue' ? 'Tablet' : undefined
		);
	}
);

it( 'has a control for every attribute', () => {
	expect(
		[
			...WIRES.map( ( wire ) => wire[ 3 ] ),
			'watermarkImageId',
			'watermarkImageUrl',
		].sort()
	).toEqual( Object.keys( watermarkDefinitions ).sort() );
} );

it( 'takes a text and a color that are cleared', () => {
	show( { watermarkType: 'text' } );
	mockControls[ 'Watermark Text' ].onChangeValue( undefined );
	mockControls[ 'Text Color' ].onChangeColor( undefined );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { watermarkText: '' } ],
		[ { watermarkColor: '' } ],
	] );
} );

it( 'has a place for an unknown position', () => {
	show( { watermarkType: 'text', watermarkPosition: 'middle' } );
	const { value, options } = mockControls.Position;
	expect( value ).toBe( 'bottom-end' );
	expect( options ).toHaveLength( 9 );
} );

describe( 'The image', () => {
	const choose = ( url, id, type ) => {
		window.wp = {
			media: {
				attachment: () => ( {
					get: ( key ) => ( key === 'type' ? type : undefined ),
				} ),
			},
		};
		const control = mockControls[ 'Watermark Image' ];
		control.setImageUrl( url );
		control.setImageAlt( null );
		control.setImageID( id );
	};

	it( 'is written at once with its ID, and removed again', () => {
		show( { watermarkType: 'image' } );
		choose( 'https://example.com/logo.png', 7, 'image' );
		expect( setAttributes.mock.calls ).toEqual( [
			[
				{
					watermarkImageId: 7,
					watermarkImageUrl: 'https://example.com/logo.png',
				},
			],
		] );
		choose( null, null );
		expect( setAttributes ).toHaveBeenLastCalledWith( {
			watermarkImageId: 0,
			watermarkImageUrl: '',
		} );
		expect( mockShowError ).not.toHaveBeenCalled();
	} );

	it( 'is no other file', () => {
		show( { watermarkType: 'image' } );
		choose( 'https://example.com/clip.mp4', 8, 'video' );
		expect( setAttributes ).not.toHaveBeenCalled();
		expect( mockShowError ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'keeps the focus at its control', () => {
		show( { watermarkType: 'image' } );
		[ ...container.querySelectorAll( 'button' ) ]
			.find( ( { textContent } ) => textContent === 'Choose' )
			.focus();
		show( {
			watermarkType: 'image',
			watermarkImageUrl: 'https://example.com/logo.png',
		} );
		expect( document.activeElement.textContent ).toBe( 'Choose' );
	} );
} );
