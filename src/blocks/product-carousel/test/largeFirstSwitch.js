/**
 * The Large First Product switch: the grid of the mobile carousel mode is the
 * only place with a large card, and Mosaic the only preset that has one.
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
import Inspector from '../inspector';

// The tabs need the block editor around them; the panels do not.
jest.mock(
	'@Components/inspector-controls',
	() =>
		( { generalControls } ) =>
			generalControls
);
// It reads the shop's categories from the editor's data.
jest.mock( '../inspector/general/ProductsPanel', () => () => null );
// It fetches the icon list.
jest.mock( '@Carousel/inspector/useIconMarkup', () => () => {} );
// Its buttons warn that they are deprecated.
jest.mock( '@Components/switcher-control', () => () => null );

const LABEL = 'Large First Product';
const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

let root;
let container;
const setAttributes = jest.fn();

const show = ( settings ) => {
	act( () =>
		root.render(
			createElement( Inspector, {
				attributes: { ...defaults, ...settings },
				setAttributes,
			} )
		)
	);
	const title = [ ...container.querySelectorAll( 'button' ) ].find(
		( button ) => button.textContent === 'Carousel Settings'
	);
	if ( title.getAttribute( 'aria-expanded' ) === 'false' ) {
		act( () => title.click() );
	}
	// The panel is open: every mode has this control.
	expect( container.textContent ).toContain( 'Carousel Mode' );
};

const findSwitch = () =>
	[ ...container.querySelectorAll( 'label' ) ].find(
		( label ) => label.textContent === LABEL
	)?.control;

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

it.each( [ true, false ] )(
	'changes largeFirstProduct of Mosaic when it is %s',
	( largeFirstProduct ) => {
		show( {
			presetStyle: 'mosaic',
			carouselMode: 'mobile-only',
			largeFirstProduct,
		} );
		expect( findSwitch().checked ).toBe( largeFirstProduct );
		act( () => findSwitch().click() );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { largeFirstProduct: ! largeFirstProduct } ],
		] );
	}
);

it.each( [ 'carousel', 'marquee' ] )(
	'hides the switch in the mode %s',
	( carouselMode ) => {
		show( { presetStyle: 'mosaic', carouselMode } );
		expect( findSwitch() ).toBeUndefined();
	}
);

it( 'hides the switch for another preset', () => {
	show( { presetStyle: 'runway', carouselMode: 'mobile-only' } );
	expect( findSwitch() ).toBeUndefined();
} );
