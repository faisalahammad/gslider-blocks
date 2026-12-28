/**
 * The Carousel Settings panel of Post Carousel, which shares its code with
 * another block: a control for that block must not show here.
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
import GeneralTab from '../inspector/general/GeneralTab';

// It reads the site's post types from the editor's data.
jest.mock( '@Components/query-settings-panel', () => () => null );
// Its buttons warn that they are deprecated.
jest.mock( '@Components/switcher-control', () => () => null );

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

let root;
let container;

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

it.each( [
	[
		'carousel',
		[
			'Adaptive Height',
			'Infinite Loop',
			'Touch Swipe Control',
			'Mousewheel Navigation',
			'Keyboard Navigation',
			'Center the Active Slide',
			'Free Scroll',
			'Autoplay',
		],
	],
	[ 'marquee', [ 'Pause on Hover', 'Play/Pause Button' ] ],
	[
		'mobile-only',
		[ 'Adaptive Height', 'Infinite Loop', 'Touch Swipe Control' ],
	],
] )( 'has only its own switches in the mode %s', ( carouselMode, expected ) => {
	act( () =>
		root.render(
			createElement( GeneralTab, {
				attributes: { ...defaults, carouselMode },
				setAttributes: () => {},
				deviceType: 'Desktop',
				normalizedContentOrder: [],
				openPanel: 'carousel-settings',
				onTogglePanel: () => {},
			} )
		)
	);
	const switches = [
		...container.querySelectorAll( 'input[type="checkbox"]' ),
	].map( ( input ) => input.labels[ 0 ]?.textContent );
	expect( switches ).toEqual( expected );
} );
