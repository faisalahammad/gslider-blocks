/**
 * The panel Frame: each control writes the attributes with its name.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import frameAttributes from '../attributes/frameAttributes';
import FrameStylePanel from '../inspector/styles/FrameStylePanel';

const mockControls = {};
const mockControl = ( props ) => {
	mockControls[ props.label ] = props;
	return null;
};
jest.mock(
	'@Components/box-shadow-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/color-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/responsive-range-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/responsive-spacing-control',
	() => ( props ) => mockControl( props )
);
jest.mock(
	'@Components/select2-control',
	() => ( props ) => mockControl( props )
);

const setAttributes = jest.fn();
let root;

/** Each attribute holds its own name, so a control shows which one it reads. */
const attributes = {
	deviceType: 'Tablet',
	...Object.fromEntries(
		Object.keys( frameAttributes ).map( ( name ) => [ name, name ] )
	),
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	root = createRoot( document.createElement( 'div' ) );
	act( () =>
		root.render(
			createElement( FrameStylePanel, {
				attributes,
				setAttributes,
				openPanel: 'frame',
				onTogglePanel: () => {},
			} )
		)
	);
} );

afterEach( () => {
	act( () => root.unmount() );
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

const spacing = ( label, name ) => [
	[ label, 'units', 'onChangeUnits', `${ name }Units` ],
	...[ 'Desktop', 'Tablet', 'Mobile' ].flatMap( ( device ) => {
		const prop = `${ device.toLowerCase() }Spacing`;
		return [
			[ label, prop, `onChange${ device }Spacing`, name + device ],
			[ label, null, `${ prop }Style`, `${ name }${ device }CssStyle` ],
		];
	} ),
	[ label, 'isLinked', 'onChangeLink', `${ name }Link` ],
];

const WIRES = [
	[ 'Max Width', 'rangeValue', 'onChangeValue', 'frameMaxWidth' ],
	[ 'Max Width', 'units', 'onUnitChange', 'frameMaxWidthUnits' ],
	...spacing( 'Border Radius', 'frameBorderRadius' ),
	[ 'Border Style', 'value', 'onChange', 'frameBorder' ],
	...spacing( 'Border Width', 'frameBorder' ),
	[ 'Border Color', 'color', 'onChangeColor', 'frameBorderColor' ],
	[
		'Shadow',
		'initialShadowValue',
		'onBoxShadowChange',
		'frameBoxShadowValues',
	],
	[ 'Shadow', null, 'onBoxShadowStyleChange', 'frameBoxShadowCssValue' ],
];

it.each( WIRES )(
	'%s: %s and %s belong to %s',
	( label, reads, writes, name ) => {
		const control = mockControls[ label ];
		expect( reads ? control[ reads ] : name ).toBe( name );
		control[ writes ]( 'new' );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { [ name ]: 'new' } ],
		] );
	}
);

it( 'has a control for every attribute of the frame', () => {
	expect( WIRES.map( ( wire ) => wire[ 3 ] ).sort() ).toEqual(
		Object.keys( frameAttributes ).sort()
	);
} );

it( 'sets the device that the editor shows', () => {
	for ( const label of [ 'Max Width', 'Border Radius', 'Border Width' ] ) {
		expect( mockControls[ label ].deviceType ).toBe( 'Tablet' );
	}
} );
