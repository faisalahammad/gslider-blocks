/**
 * The order settings of the Products panel, with the custom field order.
 */

/**
 * External dependencies
 */
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { createReduxStore, register } from '@wordpress/data';

/**
 * Internal dependencies
 */
import blockAttributes from '../attributes';
import ProductsPanel from '../inspector/general/ProductsPanel';

jest.mock( '@wordpress/api-fetch', () => ( {
	__esModule: true,
	default: jest.fn( () => new Promise( () => {} ) ),
} ) );

// A site whose taxonomies, terms and users have not loaded.
register(
	createReduxStore( 'core', {
		reducer: ( state = {} ) => state,
		selectors: {
			getTaxonomies: () => null,
			getEntityRecords: () => null,
			getUsers: () => null,
		},
	} )
);

const defaults = Object.fromEntries(
	Object.entries( blockAttributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
let root;
let container;
let stored;

/**
 * The panel, on attributes that change as the editor changes them.
 *
 * @param {Object} props          Component props.
 * @param {Object} props.settings Attributes at the start.
 * @return {Object} Panel.
 */
const Panel = ( { settings } ) => {
	const [ attributes, setState ] = useState( { ...defaults, ...settings } );
	stored = attributes;
	return createElement( ProductsPanel, {
		attributes,
		setAttributes: ( changes ) =>
			setState( ( current ) => ( { ...current, ...changes } ) ),
		deviceType: 'Desktop',
		isOpen: true,
		onToggle: () => {},
	} );
};

const show = ( settings = {} ) => {
	act( () => root.render( createElement( Panel, { settings } ) ) );
};
const orderList = () =>
	container
		.querySelector( 'select option[value="meta_value_num"]' )
		.closest( 'select' );
const keyField = () =>
	[ ...container.querySelectorAll( '.gslider-setting-label-text' ) ]
		.find( ( field ) => field.textContent.includes( 'Custom Field Key' ) )
		?.querySelector( 'input' );
const change = ( field, value ) =>
	act( () => {
		Object.getOwnPropertyDescriptor(
			Object.getPrototypeOf( field ),
			'value'
		).set.call( field, value );
		field.dispatchEvent(
			new window.Event( field.matches( 'select' ) ? 'change' : 'input', {
				bubbles: true,
			} )
		);
	} );

const NEWEST = 'Until a key is entered, the newest products show first.';
const OLDEST = 'Until a key is entered, the oldest products show first.';
const WITH_KEY = 'Products without the field do not show.';

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'keeps the custom field order when it is chosen, and asks for its key', () => {
	show();
	expect( orderList().value ).toBe( 'date' );
	expect( keyField() ).toBeUndefined();

	change( orderList(), 'meta_value_num' );
	expect( stored.orderBy ).toBe( 'meta_value_num' );
	expect( orderList().value ).toBe( 'meta_value_num' );
	expect( keyField().value ).toBe( '' );
	expect( container.textContent ).toContain( NEWEST );

	change( keyField(), 'total_sales' );
	expect( stored.orderMetaKey ).toBe( 'total_sales' );
	expect( container.textContent ).toContain( WITH_KEY );
	expect( container.textContent ).not.toContain( NEWEST );
} );

it( 'shows the stored key', () => {
	show( { orderBy: 'meta_value_num', orderMetaKey: 'total_sales' } );
	expect( orderList().value ).toBe( 'meta_value_num' );
	expect( keyField().value ).toBe( 'total_sales' );
	expect( container.textContent ).toContain( WITH_KEY );
} );

it( 'treats a protected key as an empty one, and keeps it in its field', () => {
	show( { orderBy: 'meta_value_num', orderMetaKey: '_price' } );
	expect( orderList().value ).toBe( 'meta_value_num' );
	expect( keyField().value ).toBe( '_price' );
	expect( container.textContent ).toContain( NEWEST );
	expect( container.textContent ).toContain(
		'A key that starts with an underscore is not read.'
	);
	expect( container.textContent ).not.toContain( WITH_KEY );
} );

it( 'names the oldest products when the sort order is ascending', () => {
	show( { orderBy: 'meta_value_num', order: 'asc' } );
	expect( container.textContent ).toContain( 'Sort Order' );
	expect( container.textContent ).toContain( OLDEST );
	expect( container.textContent ).not.toContain( NEWEST );
} );

it( 'shows an unknown order as the date', () => {
	show( { orderBy: 'unknown' } );
	expect( orderList().value ).toBe( 'date' );
	expect( keyField() ).toBeUndefined();
} );
