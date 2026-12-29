/**
 * The two panels of the handle show only what the chosen shape uses.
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
import HandlePanel from '../inspector/general/HandlePanel';
import HandleStylePanel from '../inspector/styles/HandleStylePanel';

// It loads the icon library.
jest.mock(
	'@Components/icon-picker',
	() =>
		( { value, setIconHandler } ) =>
			require( 'react' ).createElement(
				'button',
				{ onClick: () => setIconHandler( 'star' ) },
				`Icon: ${ value }`
			)
);
jest.mock(
	'@Components/color-control',
	() =>
		( { label, onChangeColor } ) =>
			require( 'react' ).createElement(
				'button',
				{ onClick: () => onChangeColor( undefined ) },
				label
			)
);
jest.mock(
	'@Components/responsive-range-control',
	() =>
		( { label, rangeValue, onChangeValue } ) =>
			require( 'react' ).createElement(
				'button',
				{
					onClick: () =>
						onChangeValue( { ...rangeValue, Tablet: '9' } ),
				},
				label
			)
);

const defaults = Object.fromEntries(
	Object.entries( definitions ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

let root;
let container;
const setAttributes = jest.fn();

const show = ( panel, settings ) => {
	act( () =>
		root.render(
			createElement( panel, {
				attributes: { ...defaults, ...settings },
				setAttributes,
				openPanel: 'handle',
				onTogglePanel: () => {},
			} )
		)
	);
	return container.textContent;
};

const press = ( name ) =>
	act( () =>
		[ ...container.querySelectorAll( 'button' ) ]
			.find( ( { textContent } ) => textContent === name )
			.click()
	);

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

const HANDLE = [
	'Handle Size',
	'Icon Color',
	'Handle Background',
	'Handle Border Color',
];
const LINE = [ 'Line Width', 'Line Color' ];

it.each( [
	[ 'circle', true, HANDLE ],
	[ 'pill', true, HANDLE ],
	[ 'arrows', true, [ 'Handle Size', 'Icon Color' ] ],
	[
		'bar',
		false,
		[ 'Handle Size', 'Handle Background', 'Handle Border Color' ],
	],
	[ 'none', false, [] ],
] )( 'shows what the shape %s uses', ( handleShape, hasIcon, settings ) => {
	expect( show( HandlePanel, { handleShape } ).includes( 'Icon: ' ) ).toBe(
		hasIcon
	);
	const text = show( HandleStylePanel, { handleShape } );
	expect( HANDLE.filter( ( name ) => text.includes( name ) ) ).toEqual(
		settings
	);
	expect( LINE.filter( ( name ) => text.includes( name ) ) ).toEqual( LINE );
} );

it( 'has no settings for a line that is off', () => {
	const text = show( HandleStylePanel, { showDivider: false } );
	expect( LINE.filter( ( name ) => text.includes( name ) ) ).toEqual( [] );
} );

it( 'writes what is chosen', () => {
	show( HandlePanel, {} );
	press( 'Icon: ' );
	expect( setAttributes ).toHaveBeenLastCalledWith( { handleIcon: 'star' } );
	act( () => container.querySelector( 'input[type=checkbox]' ).click() );
	expect( setAttributes ).toHaveBeenLastCalledWith( { showDivider: false } );

	show( HandleStylePanel, {} );
	press( 'Line Width' );
	expect( setAttributes ).toHaveBeenLastCalledWith( {
		dividerWidth: { Desktop: '', Tablet: '9', Mobile: '' },
	} );
	// A color that is taken away again.
	press( 'Line Color' );
	expect( setAttributes ).toHaveBeenLastCalledWith( { dividerColor: '' } );
} );
