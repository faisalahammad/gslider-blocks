/**
 * The panel Labels of the Style tab: each control reads and writes the attribute
 * that has its name.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import labelAttributes from '../attributes/labelAttributes';
import LabelsStylePanel from '../inspector/styles/LabelsStylePanel';

const mockControls = {};
jest.mock( '@Components/color-control', () => ( props ) => {
	mockControls[ props.label ] = props;
	return null;
} );
jest.mock( '@Components/responsive-typography-control', () => ( props ) => {
	mockControls.Typography = props;
	return null;
} );

const setAttributes = jest.fn();
let root;

/** Each attribute holds its own name, so a control shows which one it reads. */
const attributes = Object.fromEntries(
	Object.keys( labelAttributes ).map( ( name ) => [ name, name ] )
);

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	root = createRoot( document.createElement( 'div' ) );
	act( () =>
		root.render(
			createElement( LabelsStylePanel, {
				attributes,
				setAttributes,
				deviceType: 'Tablet',
				openPanel: 'labels',
				onTogglePanel: () => {},
			} )
		)
	);
} );

afterEach( () => {
	act( () => root.unmount() );
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

const WIRES = [
	[ 'Text Color', 'color', 'onChangeColor', 'labelColor' ],
	[ 'Background Color', 'color', 'onChangeColor', 'labelBackgroundColor' ],
	...[
		[ 'fontFamily', 'onChangeFontFamily', 'labelFontFamily' ],
		[ 'fontSize', 'onChangeFontSize', 'labelFontSize' ],
		[ 'fontSizeUnits', 'onChangeFontSizeUnit', 'labelFontSizeUnits' ],
		[ 'fontWeight', 'onChangeFontWeight', 'labelFontWeight' ],
		[ 'fontStyle', 'onChangeFontStyle', 'labelFontStyle' ],
		[ 'textTransform', 'onChangeTextTransform', 'labelTextTransform' ],
		[ 'textDecoration', 'onChangeTextDecoration', 'labelTextDecoration' ],
		[ 'lineHeight', 'onChangeLineHeight', 'labelLineHeight' ],
		[ 'lineHeightUnits', 'onChangeLineHeightUnit', 'labelLineHeightUnits' ],
		[ 'letterSpacing', 'onChangeLetterSpacing', 'labelLetterSpacing' ],
		[
			'letterSpacingUnits',
			'onChangeLetterSpacingUnit',
			'labelLetterSpacingUnits',
		],
		[ 'wordSpacing', 'onChangeWordSpacing', 'labelWordSpacing' ],
		[
			'wordSpacingUnits',
			'onChangeWordSpacingUnit',
			'labelWordSpacingUnits',
		],
	].map( ( wire ) => [ 'Typography', ...wire ] ),
];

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

it( 'has a control for every attribute of the look', () => {
	// These are in the General tab.
	const general = [
		'showLabels',
		'beforeLabel',
		'middleLabel',
		'afterLabel',
		'labelVisibility',
		'labelPosition',
	];
	expect(
		[ ...general, ...WIRES.map( ( wire ) => wire[ 3 ] ) ].sort()
	).toEqual( Object.keys( labelAttributes ).sort() );
} );

it( 'sets the device that the editor shows', () => {
	expect( mockControls.Typography.deviceType ).toBe( 'Tablet' );
} );
