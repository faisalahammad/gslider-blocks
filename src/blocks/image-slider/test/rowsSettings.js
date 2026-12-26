/**
 * The settings of an Image Slider with rows, and of any other one.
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
import CarouselEffectPanel from '../inspector/general/CarouselEffectPanel';
import CarouselSettingsPanel from '../inspector/general/CarouselSettingsPanel';
import ShowHidePanel from '../inspector/general/ShowHidePanel';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

let root;
let container;
const setAttributes = jest.fn();

const PANELS = new Map( [
	[ CarouselSettingsPanel, 'carousel-settings' ],
	[ CarouselEffectPanel, 'carousel-effect' ],
	[ ShowHidePanel, 'show-hide-elements' ],
] );

const show = ( Panel, settings ) => {
	act( () =>
		root.render(
			createElement( Panel, {
				attributes: { ...defaults, images: [], ...settings },
				setAttributes,
				openPanels: {
					general: PANELS.get( Panel ),
				},
				togglePanel: () => {},
			} )
		)
	);
	return container.textContent;
};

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

const devices = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	Desktop,
	Tablet,
	Mobile,
} );
const NOTE = 'Rows slide together';

it( 'offers the rows, and changes nothing else with one row', () => {
	const text = show( CarouselSettingsPanel, {} );
	expect( text ).toContain( NOTE );
	expect( text ).toContain( 'Center the Active Slide' );
	expect( text ).not.toContain( 'rewinds instead' );
	expect( show( CarouselEffectPanel, {} ) ).not.toContain( 'Rows' );
	expect( show( ShowHidePanel, {} ) ).toContain( 'Show Thumbnails' );
	// The old button group of the device switch.
	expect( console ).toHaveWarned();
} );

it.each( [
	[ 'a marquee', { carouselMode: 'marquee' } ],
	[ 'a vertical slider', { carouselDirection: 'vertical' } ],
	[ 'centers the active slide', { centeredSlides: true } ],
	[ 'Natural Image Width', { carouselAutoWidth: devices( true, false ) } ],
	// The first one counts, as on the page.
	[
		'a marquee',
		{
			carouselMode: 'marquee',
			carouselDirection: 'vertical',
			centeredSlides: true,
		},
	],
] )( 'says that %s has one row', ( name, settings ) => {
	const text = show( CarouselSettingsPanel, {
		carouselRows: devices( 2 ),
		...settings,
	} );
	expect( text ).not.toContain( NOTE );
	expect( text.split( 'Rows: ' ) ).toHaveLength( 2 );
	expect( text.split( 'Rows: ' )[ 1 ] ).toMatch(
		new RegExp( `^[^.]*${ name }` )
	);
} );

it( 'offers the rows of a device without natural width', () => {
	const text = show( CarouselSettingsPanel, {
		deviceType: 'Mobile',
		carouselAutoWidth: devices( true, true, false ),
	} );
	expect( text ).toContain( NOTE );
} );

it( 'leaves the switch that holds the rows back, also with an effect', () => {
	const fade = {
		carouselEffect: 'fade',
		carouselPerColumn: devices( 1 ),
		carouselRows: devices( 2 ),
	};
	const label = 'Center the Active Slide';
	expect(
		show( CarouselSettingsPanel, { ...fade, centeredSlides: true } )
	).toContain( label );
	expect( show( CarouselSettingsPanel, fade ) ).not.toContain( label );
	expect(
		show( CarouselSettingsPanel, { ...fade, carouselRows: devices( 1 ) } )
	).not.toContain( label );
} );

it( 'shows the settings of a slider that slides, whatever effect is stored', () => {
	const text = show( CarouselSettingsPanel, {
		carouselEffect: 'fade',
		carouselPerColumn: devices( 1 ),
		carouselRows: devices( 1, 1, 2 ),
	} );
	expect( text ).toContain( 'Column Gap (px)' );
	expect( text ).toContain( 'Slides per Step' );
	expect( text ).toContain( 'Free Drag' );
	expect( text ).toContain( 'rewinds instead' );
} );

it.each( [ 'fade', 'cards', 'creative', 'coverflow' ] )(
	'says that the effect %s is Slide with rows',
	( carouselEffect ) => {
		const text = show( CarouselEffectPanel, {
			carouselEffect,
			carouselRows: devices( 2, 1 ),
		} );
		expect( text ).toContain( 'uses Slide while Rows' );
		expect( text ).not.toContain( 'one slide at a time' );
		expect( text ).not.toContain( 'Card Shadows' );
		expect( text ).not.toContain( 'Transition Style' );
	}
);

it( 'offers the slow zoom and the thumbnails where a device has one row', () => {
	const settings = {
		carouselPerColumn: devices( 1 ),
		kenBurnsEffect: 'in',
		showThumbnails: devices( true ),
	};
	const shows = ( carouselRows, deviceType ) => [
		show( CarouselEffectPanel, {
			...settings,
			carouselRows,
			deviceType,
		} ).includes( 'Slow Zoom' ),
		container.textContent.includes( 'shows two or more' ),
		show( ShowHidePanel, {
			...settings,
			carouselRows,
			deviceType,
		} ).includes( 'Show Thumbnails' ),
	];
	expect( shows( devices( 2 ), 'Desktop' ) ).toEqual( [
		false,
		false,
		false,
	] );
	expect( shows( devices( 2, 1 ), 'Desktop' ) ).toEqual( [
		true,
		true,
		false,
	] );
	expect( shows( devices( 2, 1 ), 'Mobile' ) ).toEqual( [
		true,
		false,
		true,
	] );
} );
