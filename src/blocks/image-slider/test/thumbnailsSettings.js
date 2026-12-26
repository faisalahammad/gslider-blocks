/**
 * The Thumbnails panel, with the strip below the slider and beside it.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import ThumbnailsPanel from '../inspector/general/ThumbnailsPanel';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
const setAttributes = jest.fn();
let root;
let container;

const show = ( settings ) => {
	act( () =>
		root.render(
			createElement( ThumbnailsPanel, {
				attributes: {
					...defaults,
					showThumbnails: {
						Desktop: true,
						Tablet: true,
						Mobile: true,
					},
					...settings,
				},
				setAttributes,
				openPanels: { general: 'thumbnails' },
				togglePanel: () => {},
			} )
		)
	);
	return container.textContent;
};
const options = () => [
	...container.querySelectorAll( '.gslider-alignment-single-btn' ),
];
const chosen = () =>
	options()
		.filter( ( button ) => button.classList.contains( 'active' ) )
		.map( ( button ) => button.textContent );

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

const left = { Desktop: 'left', Tablet: 'below', Mobile: 'left' };

it( 'offers three places, and starts below', () => {
	const text = show( {} );
	// The alignment control uses the old button group of WordPress.
	expect( console ).toHaveWarned();
	expect( options().map( ( { textContent } ) => textContent ) ).toEqual( [
		'Left',
		'Below',
		'Right',
	] );
	expect( chosen() ).toEqual( [ 'Below' ] );
	expect( text ).toContain( 'Thumbnails per View' );
	expect( text ).toContain( 'Height (px)' );
	expect( text ).not.toContain( 'Strip Width' );
	expect( text ).not.toContain( 'On phones' );
} );

it( 'has the settings of a column on the device with a side only', () => {
	const text = show( { thumbnailPosition: left } );
	expect( chosen() ).toEqual( [ 'Left' ] );
	expect( text ).toContain( 'Strip Width (px)' );
	expect( text ).toContain( 'Thumbnails in the Column' );
	expect( text ).not.toContain( 'Height (px)' );

	const tablet = show( { thumbnailPosition: left, deviceType: 'Tablet' } );
	expect( chosen() ).toEqual( [ 'Below' ] );
	expect( tablet ).not.toContain( 'Strip Width' );
	expect( tablet ).toContain( 'Height (px)' );
} );

it( 'offers a phone one place, and says why', () => {
	const text = show( { thumbnailPosition: left, deviceType: 'Mobile' } );
	expect( options() ).toHaveLength( 1 );
	// Also with a side that was stored some other way.
	expect( chosen() ).toEqual( [ 'Below' ] );
	expect( text ).toContain( 'On phones the thumbnails are always below' );
	expect( text ).not.toContain( 'Strip Width' );
	expect( text ).toContain( 'Height (px)' );
} );

it( 'changes the place of one device', () => {
	show( { deviceType: 'Tablet' } );
	act( () => options()[ 2 ].click() );
	// The shared control also sets `alignmentValue`, which no block declares.
	const written = setAttributes.mock.calls
		.map( ( [ { alignmentValue, ...own } ] ) => own )
		.filter( ( own ) => Object.keys( own ).length > 0 );
	expect( written ).toEqual( [
		{
			thumbnailPosition: {
				Desktop: 'below',
				Tablet: 'right',
				Mobile: 'below',
			},
		},
	] );
} );
