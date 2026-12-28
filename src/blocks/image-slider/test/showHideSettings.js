/**
 * The Show / Hide panel, where a slider cannot have thumbnails.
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
import ShowHidePanel from '../inspector/general/ShowHidePanel';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
let root;
let container;

const show = ( settings ) => {
	act( () =>
		root.render(
			createElement( ShowHidePanel, {
				attributes: { ...defaults, ...settings },
				setAttributes: () => {},
				openPanels: { general: 'show-hide-elements' },
				togglePanel: () => {},
			} )
		)
	);
	return container.textContent;
};
// The shared control writes its label beside the switch, not in a <label>.
const hasSwitch = () =>
	[ ...container.querySelectorAll( 'span, div' ) ].some(
		( { childElementCount, textContent } ) =>
			childElementCount === 0 && textContent === 'Show Thumbnails'
	);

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

const twoRowsOnTablet = { carouselRows: { Desktop: 1, Tablet: 2, Mobile: 1 } };

it( 'says on a device with more rows why it has no thumbnails', () => {
	const text = show( { ...twoRowsOnTablet, deviceType: 'Tablet' } );
	expect( hasSwitch() ).toBe( false );
	expect( text ).toContain( 'Thumbnails need one row on this device.' );
} );

it.each( [
	[ 'the default slider', {} ],
	[ 'a device with one row beside one with two', twoRowsOnTablet ],
	[ 'a vertical slider', { carouselDirection: 'vertical' } ],
] )( 'offers the thumbnails without a note for %s', ( _, settings ) => {
	const text = show( settings );
	expect( hasSwitch() ).toBe( true );
	expect( text ).not.toContain( 'Thumbnails need' );
	expect( text ).not.toContain( 'Thumbnails work' );
} );

it.each( [ 'marquee', 'unfold' ] )(
	'names the mode that has thumbnails in the mode %s',
	( carouselMode ) => {
		const text = show( { ...twoRowsOnTablet, carouselMode } );
		expect( hasSwitch() ).toBe( false );
		expect( text ).toContain(
			'Thumbnails work in the Carousel Mode Standard Slider only.'
		);
	}
);

it( 'says that a marquee has no navigation and no pagination', () => {
	const text = show( { carouselMode: 'marquee' } );
	expect( text ).toContain( 'has no navigation and no pagination' );
	expect( text ).not.toContain( 'Show Navigation' );
	expect( text ).not.toContain( 'Show Pagination' );
} );

it.each( [ 'carousel', 'unfold' ] )(
	'offers navigation and pagination in the mode %s',
	( carouselMode ) => {
		const text = show( { carouselMode } );
		expect( text ).toContain( 'Show Navigation' );
		expect( text ).toContain( 'Show Pagination' );
	}
);
