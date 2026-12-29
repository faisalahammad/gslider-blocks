/**
 * The settings of the carousel: when its panels show and what they store.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import Inspector from '../inspector';
import { keepLibrary } from '../../../utils/iconLibrary';

keepLibrary( require( '../../../../assets/icon-library/font-awesome.json' ) );

jest.mock( '@Components/inspector-controls', () => ( props ) => (
	<>
		<div className="general">{ props.generalControls }</div>
		<div className="styles">{ props.styleControls }</div>
	</>
) );
jest.mock( '@Components/color-control', () => () => null );
let mockRanges;
jest.mock( '@Components/responsive-range-control', () => ( props ) => {
	mockRanges[ props.label ] = props;
	return null;
} );
let mockToggles;
jest.mock( '@Components/responsive-toggle-control', () => ( props ) => {
	mockToggles[ props.label ] = props;
	return null;
} );

const defaults = Object.fromEntries(
	Object.entries( attributeDefinitions ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);
const OFF = { Desktop: false, Tablet: false, Mobile: false };

let root;
let container;
let attributes;
const setAttributes = jest.fn( ( changed ) => {
	attributes = { ...attributes, ...changed };
} );

const render = async ( changed = {} ) => {
	attributes = { ...attributes, ...changed };
	mockRanges = {};
	mockToggles = {};
	await act( async () =>
		root.render( createElement( Inspector, { attributes, setAttributes } ) )
	);
};
const buttons = ( tab = '' ) => [
	...container.querySelectorAll( `${ tab } button` ),
];
const NAMES = [ 'Carousel', 'Navigation', 'Pagination' ];
// The panels of the carousel that a tab has.
const panels = ( tab ) =>
	buttons( `.${ tab } h2` )
		.map( ( { textContent } ) => textContent )
		.filter( ( name ) => /Carousel|Navigation|Pagination/.test( name ) );
const press = async ( name ) => {
	await act( async () =>
		buttons()
			.find( ( { textContent } ) => textContent === name )
			.click()
	);
	await render();
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	attributes = {
		...defaults,
		collectionLayout: 'carousel',
		deviceType: 'Desktop',
		items: [ { id: 'a' }, { id: 'b' } ],
	};
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'has the layout, which is a stack until another one is chosen', async () => {
	await render( { collectionLayout: 'unknown' } );
	await press( 'Cases' );
	// The button group is an older component of WordPress.
	expect( console ).toHaveWarned();
	expect( mockRanges ).toHaveProperty( 'Gap (px)' );
	const active = () =>
		container.querySelector(
			'.active.gslider-setting-switcher-panel-btn-switcher'
		);
	expect( active().textContent ).toBe( 'Stack' );
	await press( 'Carousel' );
	expect( attributes.collectionLayout ).toBe( 'carousel' );
	expect( active().textContent ).toBe( 'Carousel' );
	// The carousel has a gap of its own.
	expect( mockRanges ).not.toHaveProperty( 'Gap (px)' );

	mockRanges = {};
	await press( 'Grid' );
	expect( attributes.collectionLayout ).toBe( 'grid' );
	expect( mockRanges ).toHaveProperty( 'Gap (px)' );
	expect( mockRanges.Columns ).toMatchObject( { min: 1, max: 6 } );
	mockRanges.Columns.onChangeValue( { Desktop: '4' } );
	expect( attributes.gridColumns ).toEqual( { Desktop: '4' } );
	mockRanges = {};
	await render( { collectionLayout: 'stack' } );
	expect( mockRanges ).not.toHaveProperty( 'Columns' );

	await render( { collectionLayout: 'grid', items: [ { id: 'a' } ] } );
	expect( active() ).toBeNull();
	expect( mockRanges ).not.toHaveProperty( 'Columns' );
} );

it( 'shows the panels only for several cases in a carousel', async () => {
	await render();
	expect( panels( 'general' ) ).toEqual( NAMES );
	expect( panels( 'styles' ) ).toHaveLength( 2 );
	await render( { collectionLayout: 'stack' } );
	expect( panels( 'general' ) ).toEqual( [] );
	expect( panels( 'styles' ) ).toEqual( [] );
	await render( { collectionLayout: 'carousel', items: [ { id: 'a' } ] } );
	expect( panels( 'general' ) ).toEqual( [] );
	expect( panels( 'styles' ) ).toEqual( [] );
} );

it( 'shows the arrows and the pagination where the previewed device has them', async () => {
	await render( { deviceType: 'Mobile' } );
	expect( panels( 'general' ) ).toEqual( [ 'Carousel', 'Pagination' ] );
	expect( panels( 'styles' ) ).toHaveLength( 1 );
	// Both are off on the phone: the page keeps the pagination there.
	await render( { showPagination: OFF } );
	expect( panels( 'general' ) ).toEqual( [ 'Carousel', 'Pagination' ] );
	await render( { showNavigation: OFF } );
	expect( panels( 'general' ) ).toEqual( [ 'Carousel' ] );
	expect( panels( 'styles' ) ).toEqual( [] );
} );

it( 'stores each setting of the carousel', async () => {
	await render();
	await press( 'Carousel' );
	expect( mockRanges[ 'Cases per View' ] ).toMatchObject( {
		min: 1,
		max: 3,
		rangeValue: defaults.carouselPerColumn,
	} );
	expect( mockRanges[ 'Gap (px)' ] ).toMatchObject( {
		min: 0,
		max: 80,
		rangeValue: defaults.carouselPerColumnGap,
	} );
	const value = { Desktop: 2, Tablet: 1, Mobile: 1 };
	mockRanges[ 'Cases per View' ].onChangeValue( value );
	expect( setAttributes ).toHaveBeenLastCalledWith( {
		carouselPerColumn: value,
	} );
	mockRanges[ 'Gap (px)' ].onChangeValue( value );
	expect( setAttributes ).toHaveBeenLastCalledWith( {
		carouselPerColumnGap: value,
	} );
	mockToggles[ 'Show Arrows' ].setToggleValue( OFF );
	expect( setAttributes ).toHaveBeenLastCalledWith( { showNavigation: OFF } );
	mockToggles[ 'Show Pagination' ].setToggleValue( OFF );
	expect( setAttributes ).toHaveBeenLastCalledWith( { showPagination: OFF } );
	const label = [ ...container.querySelectorAll( 'label' ) ].find(
		( { textContent } ) => textContent === 'Show Case Count'
	);
	expect( label.control.checked ).toBe( false );
	await act( async () => label.control.click() );
	expect( setAttributes ).toHaveBeenLastCalledWith( { showCaseCount: true } );
} );

it( 'has no settings of the dots where the count takes their place', async () => {
	const items = [ 'a', 'b', 'c', 'd', 'e', 'f' ].map( ( id ) => ( { id } ) );
	await render( { items, showCaseCount: true } );
	expect( panels( 'general' ) ).toEqual( [ 'Carousel', 'Navigation' ] );
	await render( { deviceType: 'Mobile' } );
	expect( panels( 'general' ) ).toEqual( [ 'Carousel', 'Pagination' ] );
} );

it( 'has the thumbnails among the settings of the arrows, and names its cases there', async () => {
	// No other block's mode counts.
	await render( { carouselMode: 'marquee' } );
	await press( 'Navigation' );
	const text = () => container.querySelector( '.general' ).textContent;
	expect( text() ).toContain( 'click one to show its case.' );
	expect( text() ).not.toContain( 'Thumbnail Size' );
	await act( async () => toggleOf( 'Thumbnail Strip' ).click() );
	expect( attributes.showThumbsNav ).toBe( true );
	await render();
	expect( text() ).toContain( 'many cases fit in one row.' );
	await press( 'Fill Width' );
	expect( attributes.thumbStripSize ).toBe( 'fill' );
	expect( text() ).toContain( 'Equal thumbnails across the width' );
	expect( text() ).not.toMatch( /\bposts?\b/ );
} );

it( 'stores the markup of the arrow icons for a carousel only', async () => {
	await render( { collectionLayout: 'stack' } );
	expect( attributes.navigationArrowsIconLeftHtml ).toBe( '' );
	await render( { collectionLayout: 'carousel' } );
	expect( attributes.navigationArrowsIconLeftHtml ).toMatch( /^<svg/ );
	expect( attributes.navigationArrowsIconRightHtml ).toMatch( /^<svg/ );
} );

/**
 * The switch with a label.
 *
 * @param {string} name The label.
 */
const toggleOf = ( name ) =>
	[ ...container.querySelectorAll( 'label' ) ].find(
		( { textContent } ) => textContent === name
	)?.control ?? null;

it( 'offers a row on phones only for several cases in a grid', async () => {
	const toggle = () => toggleOf( 'Scroll Sideways on Phones' );
	await render( { collectionLayout: 'grid' } );
	await press( 'Cases' );
	expect( toggle().checked ).toBe( false );
	await act( async () => toggle().click() );
	expect( attributes.gridPhoneRow ).toBe( true );
	await render( { collectionLayout: 'stack' } );
	expect( toggle() ).toBeNull();
	await render( { collectionLayout: 'grid', items: [ { id: 'a' } ] } );
	expect( toggle() ).toBeNull();
} );

it( 'has the category filter only for several cases in a grid', async () => {
	const field = () =>
		container.querySelector(
			'[role="group"][aria-label="Label of the First Button"] input'
		);
	const hasStyles = () =>
		buttons( '.styles h2' ).some(
			( { textContent } ) => textContent === 'Category Filter'
		);
	const toggle = () => toggleOf( 'Filter by Category' );
	await render( { collectionLayout: 'grid' } );
	await press( 'Cases' );
	expect( [ field(), hasStyles() ] ).toEqual( [ null, false ] );
	await act( async () => toggle().click() );
	expect( attributes.showCategoryFilter ).toBe( true );
	await render();
	expect( hasStyles() ).toBe( true );

	await act( async () => {
		Object.getOwnPropertyDescriptor(
			window.HTMLInputElement.prototype,
			'value'
		).set.call( field(), 'All <b>' );
		field().dispatchEvent( new window.Event( 'input', { bubbles: true } ) );
	} );
	expect( attributes.categoryAllLabel ).toBe( 'All &lt;b>' );
	await render();
	expect( field().value ).toBe( 'All <b>' );

	for ( const other of [
		{ collectionLayout: 'stack' },
		{ collectionLayout: 'grid', items: [ { id: 'a' } ] },
	] ) {
		await render( other );
		expect( [ toggle(), field(), hasStyles() ] ).toEqual( [
			null,
			null,
			false,
		] );
	}
} );
