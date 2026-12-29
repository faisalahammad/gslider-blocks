/**
 * The settings of the labels.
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
import LabelsPanel from '../inspector/general/LabelsPanel';

let root;
let container;
let attributes;
const setAttributes = jest.fn( ( changed ) => {
	attributes = { ...attributes, ...changed };
} );

const render = () =>
	act( () =>
		root.render(
			createElement( LabelsPanel, {
				attributes,
				setAttributes,
				openPanel: 'labels',
				onTogglePanel: () => {},
			} )
		)
	);

const button = ( text ) =>
	[ ...container.querySelectorAll( 'button' ) ].find(
		( { textContent } ) => textContent === text
	);

const press = ( element ) => {
	act( () => element.click() );
	render();
};

const type = ( input, text ) => {
	act( () => {
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( input, text );
		input.dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );
	render();
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	attributes = Object.fromEntries(
		Object.entries( definitions ).map( ( [ name, definition ] ) => [
			name,
			definition.default,
		] )
	);
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'stores what the author types and picks', () => {
	const [ before, after ] = container.querySelectorAll(
		'input:not([type=checkbox])'
	);
	type( before, '2019' );
	type( after, '2024' );
	press( button( 'On hover' ) );
	press( button( 'Center' ) );
	expect( attributes ).toMatchObject( {
		beforeLabel: '2019',
		afterLabel: '2024',
		labelVisibility: 'hover',
		labelPosition: 'center',
	} );
	type( before, '' );
	expect( attributes.beforeLabel ).toBe( '' );
	// The shared switcher uses a button group that WordPress will replace.
	expect( console ).toHaveWarned();
} );

it( 'hides the other settings with the labels', () => {
	press( container.querySelector( 'input[type=checkbox]' ) );
	expect( attributes.showLabels ).toBe( false );
	expect(
		container.querySelectorAll( 'input:not([type=checkbox])' )
	).toHaveLength( 0 );
	expect( button( 'Center' ) ).toBeUndefined();
} );

it( 'marks the default for a value it does not know', () => {
	attributes.labelVisibility = 'never';
	attributes.labelPosition = 'middle';
	render();
	expect(
		[ ...container.querySelectorAll( '.active' ) ].map(
			( { textContent } ) => textContent
		)
	).toEqual( [ 'Always', 'End' ] );
} );

it( 'shows a label as its author wrote it', () => {
	attributes.beforeLabel = 'Salt &amp; pepper';
	render();
	expect(
		container.querySelector( 'input:not([type=checkbox])' ).value
	).toBe( 'Salt & pepper' );
} );

it( 'keeps only the words for a type without labels on the picture', () => {
	expect( container.textContent ).toContain( 'Visibility' );
	attributes.compareType = 'fade';
	render();
	expect( container.textContent ).not.toContain( 'Visibility' );
	expect( container.textContent ).not.toContain( 'Position' );
	expect(
		container.querySelectorAll( 'input:not([type="checkbox"])' )
	).toHaveLength( 2 );
} );

it( 'has the label of the middle image for three images only', () => {
	expect( container.textContent ).not.toContain( 'Middle Label' );
	attributes.compareType = 'three';
	render();
	const fields = container.querySelectorAll( 'input:not([type=checkbox])' );
	expect( fields ).toHaveLength( 3 );
	type( fields[ 1 ], '2021' );
	expect( attributes ).toMatchObject( {
		beforeLabel: '',
		middleLabel: '2021',
		afterLabel: '',
	} );
	expect( container.textContent ).toContain( 'Visibility' );
} );
