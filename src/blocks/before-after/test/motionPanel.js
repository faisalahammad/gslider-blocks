/**
 * The panel Motion: how the divider moves by itself.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import motionAttributes from '../attributes/motionAttributes';
import MotionPanel from '../inspector/general/MotionPanel';

const defaults = Object.fromEntries(
	Object.entries( motionAttributes ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

let root;
let container;
const setAttributes = jest.fn();

const render = ( attributes ) =>
	act( () =>
		root.render(
			createElement( MotionPanel, {
				attributes: {
					...defaults,
					deviceType: 'Tablet',
					...attributes,
				},
				setAttributes,
				openPanel: 'motion',
				onTogglePanel: () => {},
			} )
		)
	);

const toggle = ( name ) =>
	[ ...container.querySelectorAll( 'label' ) ].find(
		( { textContent } ) => textContent === name
	)?.control;

/** The three number fields, in their order. */
const numbers = () => [
	...container.querySelectorAll( 'input[type="number"]' ),
];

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

it.each( [
	[ 'Hint Movement', 'hintOnView', {} ],
	[ 'Automatic Sweep', 'autoSweep', {} ],
	[ 'Pause Button', 'showPauseButton', { autoSweep: true } ],
] )( 'turns "%s" on and off', ( label, name, others ) => {
	for ( const value of [ true, false ] ) {
		render( { ...others, [ name ]: ! value } );
		expect( toggle( label ).checked ).toBe( ! value );
		act( () => toggle( label ).click() );
		expect( setAttributes ).toHaveBeenLastCalledWith( { [ name ]: value } );
	}
} );

it( 'shows a value of another type as off, as the page does', () => {
	render( { hintOnView: 'yes', autoSweep: 'yes' } );
	expect( toggle( 'Hint Movement' ).checked ).toBe( false );
	expect( toggle( 'Automatic Sweep' ).checked ).toBe( false );
} );

it( 'shows the settings of the sweep only with it, and the hint only without', () => {
	render( {} );
	expect( numbers() ).toHaveLength( 0 );
	expect( toggle( 'Pause Button' ) ).toBeUndefined();
	render( { autoSweep: true } );
	expect( numbers().map( ( { value } ) => value ) ).toEqual( [
		'0',
		'100',
		'4',
	] );
	expect( toggle( 'Hint Movement' ) ).toBeUndefined();
} );

it( 'stores one number for an end, and the time for the device', () => {
	render( { autoSweep: true } );
	const type = ( field, value ) =>
		act( () => {
			Object.getOwnPropertyDescriptor(
				window.HTMLInputElement.prototype,
				'value'
			).set.call( field, value );
			field.dispatchEvent(
				new window.Event( 'input', { bubbles: true } )
			);
		} );
	type( numbers()[ 0 ], '20' );
	expect( setAttributes ).toHaveBeenLastCalledWith( { autoSweepFrom: 20 } );
	type( numbers()[ 1 ], '70' );
	expect( setAttributes ).toHaveBeenLastCalledWith( { autoSweepTo: 70 } );
	type( numbers()[ 2 ], '6' );
	expect( setAttributes ).toHaveBeenLastCalledWith( {
		autoSweepSpeed: { Desktop: 4, Tablet: '6', Mobile: 4 },
	} );
} );

it( 'says why a path that is too short does nothing', () => {
	render( { autoSweep: true, autoSweepFrom: 50, autoSweepTo: 54 } );
	expect( container.textContent ).toContain( 'less than 5 points apart' );
	render( { autoSweep: true, autoSweepFrom: 50, autoSweepTo: 55 } );
	expect( container.textContent ).not.toContain( 'less than 5 points' );
} );

it( 'shows no other movement while the divider moves with the scroll', () => {
	render( { moveWithScroll: true, autoSweep: true } );
	expect( toggle( 'Move With Scroll' ).checked ).toBe( true );
	[ 'Hint Movement', 'Automatic Sweep', 'Pause Button' ].forEach( ( name ) =>
		expect( toggle( name ) ).toBeUndefined()
	);
	expect( numbers() ).toHaveLength( 0 );
	act( () => toggle( 'Move With Scroll' ).click() );
	expect( setAttributes ).toHaveBeenCalledWith( { moveWithScroll: false } );
} );
