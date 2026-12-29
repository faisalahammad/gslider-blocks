/**
 * The panel Comparison: how the divider moves.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import ComparisonPanel from '../inspector/general/ComparisonPanel';
import types from './fixtures/compareTypes.json';

let root;
let container;
const setAttributes = jest.fn();

const render = ( attributes ) =>
	act( () =>
		root.render(
			createElement( ComparisonPanel, {
				attributes: {
					deviceType: 'Desktop',
					orientation: {
						Desktop: 'horizontal',
						Tablet: '',
						Mobile: '',
					},
					startPosition: { Desktop: 50, Tablet: '', Mobile: '' },
					moveOn: 'drag',
					hoverReturn: false,
					...attributes,
				},
				setAttributes,
				openPanel: 'comparison',
				onTogglePanel: () => {},
			} )
		)
	);

const active = () =>
	container.querySelector( '.gslider-setting-switcher-panel-btn .active' )
		.textContent;

const toggle = ( name ) =>
	[ ...container.querySelectorAll( 'label' ) ].find(
		( { textContent } ) => textContent === name
	)?.control;

const button = ( name ) =>
	[ ...container.querySelectorAll( 'button' ) ].find(
		( { textContent } ) => textContent === name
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

it( 'sets how the divider moves', () => {
	render();
	// The shared control is built on an older component of WordPress.
	expect( console ).toHaveWarned();
	expect( active() ).toBe( 'Drag' );
	act( () => button( 'Click' ).click() );
	expect( setAttributes ).toHaveBeenCalledWith( { moveOn: 'click' } );
} );

it( 'shows a value that is not known as Drag, as the page does', () => {
	render( { moveOn: 'swipe' } );
	expect( active() ).toBe( 'Drag' );
} );

it( 'has the way back and the note on touch screens only for Hover', () => {
	for ( const moveOn of [ 'drag', 'click' ] ) {
		render( { moveOn } );
		expect( toggle( 'Return to Start' ) ).toBeUndefined();
		expect( container.textContent ).not.toContain( 'touch screens' );
	}
	render( { moveOn: 'hover' } );
	expect( container.textContent ).toContain(
		'On touch screens visitors drag or tap.'
	);
	act( () => toggle( 'Return to Start' ).click() );
	expect( setAttributes ).toHaveBeenCalledWith( { hoverReturn: true } );
} );

it( 'sets the start position of the previewed device', () => {
	render( { deviceType: 'Tablet' } );
	const field = container.querySelector( 'input[type=range]' );
	act( () => {
		// React listens to the setter of the element, not to the one it adds.
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( field, '0' );
		field.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );
	expect( setAttributes ).toHaveBeenCalledWith( {
		startPosition: { Desktop: 50, Tablet: '0', Mobile: '' },
	} );
} );

it( 'sets the direction of the previewed device, and nothing else', () => {
	render( { deviceType: 'Mobile' } );
	act( () => button( 'Up/Down' ).click() );
	expect( setAttributes.mock.calls ).toEqual( [
		[
			{
				orientation: {
					Desktop: 'horizontal',
					Tablet: '',
					Mobile: 'vertical',
				},
			},
		],
	] );
} );

it( 'chooses the type, and takes an unknown one for a wipe', () => {
	render( { compareType: 'later' } );
	const select = container.querySelector( 'select' );
	expect( select.value ).toBe( 'wipe' );
	expect( [ ...select.options ].map( ( { value } ) => value ) ).toEqual(
		Object.keys( types )
	);
	act( () => {
		select.value = 'fade';
		select.dispatchEvent( new window.Event( 'change', { bubbles: true } ) );
	} );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { compareType: 'fade' } ],
	] );
} );

it( 'hides the start and the hover of three images, and keeps what is stored', () => {
	render( { compareType: 'three', moveOn: 'hover', hoverReturn: true } );
	for ( const name of [ 'Divider Direction', 'Swap Sides', 'Move On' ] ) {
		expect( container.textContent ).toContain( name );
	}
	expect( container.textContent ).not.toContain( 'Start Position' );
	expect( button( 'Hover' ) ).toBeUndefined();
	expect( toggle( 'Return to Start' ) ).toBeUndefined();
	expect( active() ).toBe( 'Drag' );
	expect( setAttributes ).not.toHaveBeenCalled();
} );

it( 'hides what a fade does not use', () => {
	const shown = () =>
		[
			'Divider Direction',
			'Swap Sides',
			'Start Position',
			'Move On',
		].filter( ( name ) => container.textContent.includes( name ) );
	render( {} );
	expect( shown() ).toHaveLength( 4 );
	render( { compareType: 'fade', moveOn: 'hover' } );
	expect( shown() ).toEqual( [ 'Start Position', 'Move On' ] );
	expect( toggle( 'Return to Start' ) ).toBeTruthy();
	expect( setAttributes ).not.toHaveBeenCalled();
	render( { compareType: 'sideBySide', moveOn: 'hover', sideGap: {} } );
	expect( shown() ).toEqual( [ 'Swap Sides' ] );
} );

it( 'has the effect and its amount only with a filter', () => {
	const filterAmount = { Desktop: 100, Tablet: '30', Mobile: 100 };
	render( { filterAmount } );
	expect( container.textContent ).not.toContain( 'Effect' );

	render( {
		filterAmount,
		compareType: 'filter',
		filterEffect: 'no-effect',
		deviceType: 'Tablet',
	} );
	const [ , effect ] = container.querySelectorAll( 'select' );
	expect( effect.value ).toBe( 'grayscale' );
	expect( container.querySelector( 'input[type=range]' ).value ).toBe( '30' );
	act( () => {
		effect.value = 'blur';
		effect.dispatchEvent( new window.Event( 'change', { bubbles: true } ) );
	} );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { filterEffect: 'blur' } ],
	] );
} );

it( 'has the gap and the switch for phones only with images side by side', () => {
	const sideGap = { Desktop: 16, Tablet: 12, Mobile: 8 };
	render( { sideGap } );
	expect( toggle( 'Stack on Phones' ) ).toBeUndefined();
	expect( container.textContent ).not.toContain( 'Gap' );

	render( { sideGap, compareType: 'sideBySide', deviceType: 'Tablet' } );
	expect( container.querySelector( 'input[type=range]' ).value ).toBe( '12' );
	expect( toggle( 'Stack on Phones' ).checked ).toBe( true );
	act( () => toggle( 'Stack on Phones' ).click() );
	expect( setAttributes.mock.calls ).toEqual( [ [ { sideStack: false } ] ] );
} );

it( 'has only the way of switching for a switch', () => {
	render( { compareType: 'switch', switchMode: 'later' } );
	expect( active() ).toBe( 'Buttons' );
	for ( const name of [ 'Divider', 'Swap', 'Start Position', 'Move On' ] ) {
		expect( container.textContent ).not.toContain( name );
	}
	act( () => button( 'Press and Hold' ).click() );
	expect( setAttributes.mock.calls ).toEqual( [
		[ { switchMode: 'hold' } ],
	] );
	render( { compareType: 'wipe', switchMode: 'hold' } );
	expect( container.textContent ).not.toContain( 'Switch With' );
} );

it( 'has a slant for a diagonal, and all settings of a wipe', () => {
	render( { compareType: 'diagonal', diagonalAngle: { Desktop: -20 } } );
	for ( const name of [
		'Slant',
		'Divider Direction',
		'Swap Sides',
		'Start Position',
		'Move On',
	] ) {
		expect( container.textContent ).toContain( name );
	}
	const range = container.querySelector( 'input[type="range"]' );
	expect( [ range.min, range.max, range.value ] ).toEqual( [
		'-45',
		'45',
		'-20',
	] );
	render( {} );
	expect( container.textContent ).not.toContain( 'Slant' );
} );

it( 'has a shape for a curve, and all settings of a wipe', () => {
	render( { compareType: 'curve', curveShape: 'zigzag' } );
	for ( const name of [
		'Curve Shape',
		'Divider Direction',
		'Swap Sides',
		'Start Position',
		'Move On',
	] ) {
		expect( container.textContent ).toContain( name );
	}
	expect( button( 'Wave' ).className ).toContain( 'active' );
	act( () => button( 'Arc' ).click() );
	expect( setAttributes ).toHaveBeenCalledWith( { curveShape: 'arc' } );
	render( { curveShape: 'arc' } );
	expect( container.textContent ).not.toContain( 'Curve Shape' );
} );

it( 'has the size of the lens only for a Spotlight, and none of the other settings', () => {
	const spotlightSize = { Desktop: 220, Tablet: 180, Mobile: 140 };
	render( { spotlightSize } );
	expect( container.textContent ).not.toContain( 'Lens Size' );
	render( {
		compareType: 'spotlight',
		deviceType: 'Mobile',
		moveOn: 'hover',
		spotlightSize,
	} );
	for ( const name of [
		'Divider Direction',
		'Swap Sides',
		'Start Position',
		'Move On',
		'Return to Start',
	] ) {
		expect( container.textContent ).not.toContain( name );
	}
	const field = container.querySelector( 'input[type=range]' );
	expect( [ field.min, field.max, field.step, field.value ] ).toEqual( [
		'60',
		'600',
		'10',
		'140',
	] );
	act( () => {
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( field, '200' );
		field.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );
	expect( setAttributes ).toHaveBeenCalledWith( {
		spotlightSize: { Desktop: 220, Tablet: 180, Mobile: '200' },
	} );
} );

it( 'has a switch for the large view in every type that uses it', () => {
	for ( const [ compareType, { uses } ] of Object.entries( types ) ) {
		render( {
			compareType,
			diagonalAngle: {},
			sideGap: {},
			spotlightSize: {},
			filterAmount: {},
		} );
		expect( container.textContent.includes( 'Show Expand Button' ) ).toBe(
			uses.includes( 'expand' )
		);
	}
	render( {} );
	expect( toggle( 'Show Expand Button' ).checked ).toBe( false );
	act( () => toggle( 'Show Expand Button' ).click() );
	expect( setAttributes ).toHaveBeenCalledWith( { showExpandButton: true } );
} );
