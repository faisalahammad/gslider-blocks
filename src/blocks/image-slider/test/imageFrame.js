/**
 * Where the settings of the frame around an image are offered.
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
import { hasImageFrame } from '../imageFrame';
import LayoutContentPanel from '../inspector/general/LayoutContentPanel';
import ImageStylePanel from '../inspector/styles/ImageStylePanel';

// It reads the colors of the theme from the editor's store.
jest.mock( '@Components/color-control', () => () => null );

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
const FRAME = [ 'Max Width', 'Padding', 'Background Color', 'Border Style' ];

const textOf = ( Panel, openPanels, settings ) => {
	const container = document.body.appendChild(
		document.createElement( 'div' )
	);
	const root = createRoot( container );
	act( () =>
		root.render(
			createElement( Panel, {
				attributes: { ...defaults, ...settings },
				setAttributes: () => {},
				openPanels,
				togglePanel: () => {},
			} )
		)
	);
	const labels = [ ...container.querySelectorAll( 'span, div, label' ) ]
		.filter( ( { childElementCount } ) => childElementCount === 0 )
		.map( ( { textContent } ) => textContent.trim() );
	act( () => root.unmount() );
	container.remove();
	return labels;
};
const stylesOf = ( settings ) =>
	textOf( ImageStylePanel, { styles: 'content' }, settings );
const layoutOf = ( settings ) =>
	textOf(
		LayoutContentPanel,
		{ general: 'layout-content-setting' },
		settings
	);

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
} );

afterEach( () => {
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'offers every setting of the frame for a new slider', () => {
	const styles = stylesOf( {} );
	FRAME.forEach( ( label ) => expect( styles ).toContain( label ) );
	// The shared controls use a deprecated part of WordPress, which warns once.
	expect( console ).toHaveWarned();
} );

it.each( [ 'mosaic', 'taper' ] )(
	'keeps the radius and the overlay only with the effect %s',
	( carouselEffect ) => {
		const styles = stylesOf( { carouselEffect } );
		FRAME.forEach( ( label ) => expect( styles ).not.toContain( label ) );
		expect( styles ).not.toContain( 'Box Shadow' );
		expect( styles ).toContain( 'Border Radius' );
		expect( styles ).toContain( 'Image Overlay' );
		expect( layoutOf( { carouselEffect } ) ).not.toContain( 'Image Fit' );
	}
);

it.each( [ 'slide', 'coverflow', 'lineup', 'ring', 'slices' ] )(
	'offers every setting of the frame with the effect %s',
	( carouselEffect ) => {
		const styles = stylesOf( { carouselEffect } );
		FRAME.forEach( ( label ) => expect( styles ).toContain( label ) );
		expect( styles ).toContain( 'Box Shadow' );
		expect( layoutOf( { carouselEffect } ) ).toContain( 'Image Fit' );
	}
);

it.each( [
	[ 'a marquee', { carouselMode: 'marquee' } ],
	[
		'images of natural width',
		{ carouselAutoWidth: { Desktop: true, Tablet: true, Mobile: true } },
	],
	[
		'more than one row',
		{
			carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 },
			carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 2 },
		},
	],
] )( 'keeps the frame of %s, which slides', ( _, settings ) => {
	expect(
		hasImageFrame( { ...defaults, carouselEffect: 'mosaic', ...settings } )
	).toBe( true );
} );
