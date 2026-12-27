/**
 * The settings of an Image Slider that is a marquee, and of any other one.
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
import CarouselSettingsPanel from '../inspector/general/CarouselSettingsPanel';
import LayoutContentPanel from '../inspector/general/LayoutContentPanel';
import ShowHidePanel from '../inspector/general/ShowHidePanel';
import { fillsMarquee, marqueeCopies } from '../marquee';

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
	[ LayoutContentPanel, 'layout-content-setting' ],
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

// The switch of a label.
const switchOf = ( text ) =>
	[ ...container.querySelectorAll( 'label' ) ].find(
		( label ) => label.textContent === text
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

const ONLY_STANDARD = [
	'Center the Active Slide',
	'Stop Autoplay at Last Slide',
	'Free Drag',
	'Hash Navigation',
	'Autoplay Delay (ms)',
	'Autoplay Progress Line',
];
const ONLY_MARQUEE = [ 'Marquee Speed (ms)', 'reduced motion turned on' ];
const BOTH = [
	'Natural Image Width',
	'Number of Columns',
	'Column Gap (px)',
	'Random Order',
	'Pause on Hover',
	'Reverse Autoplay Direction',
	'Play/Pause Button',
	'Mousewheel Navigation',
	'Touch Swipe Control',
	'Transition Speed (ms)',
];

describe( 'the panel Carousel Settings', () => {
	it.each( [
		[ 'carousel', [ ...BOTH, ...ONLY_STANDARD ], ONLY_MARQUEE ],
		[ 'marquee', [ ...BOTH, ...ONLY_MARQUEE ], ONLY_STANDARD ],
	] )( 'shows what a %s uses, once', ( carouselMode, used, unused ) => {
		const text = show( CarouselSettingsPanel, {
			carouselMode,
			autoplay: true,
			carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 2 },
		} );
		used.forEach( ( label ) =>
			expect( [ label, text.split( label ).length ] ).toEqual( [
				label,
				2,
			] )
		);
		unused.forEach( ( label ) => expect( text ).not.toContain( label ) );
	} );

	it( 'has no columns on a device of a marquee with natural width', () => {
		const settings = {
			carouselMode: 'marquee',
			carouselEffect: 'fade',
			carouselAutoWidth: { Desktop: true, Tablet: false, Mobile: false },
			carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
		};
		const text = show( CarouselSettingsPanel, settings );
		expect( text ).not.toContain( 'Number of Columns' );
		expect( text ).toContain( 'Column Gap (px)' );
		expect( text ).toContain( 'a slide of average width' );
		const tablet = show( CarouselSettingsPanel, {
			...settings,
			deviceType: 'Tablet',
		} );
		expect( tablet ).toContain( 'Number of Columns' );
		expect( tablet ).toContain( 'The time one slide takes' );
	} );

	const choose = ( value ) => {
		const select = container.querySelector( 'select' );
		act( () => {
			select.value = value;
			select.dispatchEvent( new Event( 'change', { bubbles: true } ) );
		} );
	};

	it.each( [
		[ undefined, { carouselMode: 'marquee', showPlayPause: true } ],
		[ true, { carouselMode: 'marquee', showPlayPause: true } ],
		[ false, { carouselMode: 'marquee' } ],
	] )( 'turns the button on unless it was %s', ( showPlayPause, saved ) => {
		show( CarouselSettingsPanel, { showPlayPause } );
		choose( 'marquee' );
		expect( setAttributes.mock.calls ).toEqual( [ [ saved ] ] );
	} );

	it( 'changes nothing else on the way back', () => {
		show( CarouselSettingsPanel, { carouselMode: 'marquee' } );
		choose( 'carousel' );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { carouselMode: 'carousel' } ],
		] );
	} );

	it( 'keeps the stored autoplay when a marquee is reversed', () => {
		show( CarouselSettingsPanel, { carouselMode: 'marquee' } );
		act( () => switchOf( 'Reverse Autoplay Direction' ).click() );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { reverseDirection: true } ],
		] );
	} );
} );

it( 'offers thumbnails only outside a marquee', () => {
	expect( show( ShowHidePanel, {} ) ).toContain( 'Show Thumbnails' );
	expect( show( ShowHidePanel, { carouselMode: 'marquee' } ) ).not.toContain(
		'Show Thumbnails'
	);
} );

it( 'offers a direction and its height only outside a marquee', () => {
	const vertical = { carouselDirection: 'vertical' };
	const text = show( LayoutContentPanel, vertical );
	expect( text ).toContain( 'Slide Direction' );
	expect( text ).toContain( 'Slider Height' );

	const marquee = show( LayoutContentPanel, {
		...vertical,
		carouselMode: 'marquee',
	} );
	expect( marquee ).not.toContain( 'Slide Direction' );
	expect( marquee ).not.toContain( 'stays horizontal' );
	expect( marquee ).not.toContain( 'Slider Height' );
	expect( marquee ).toContain( 'Aspect Ratio' );
	// The old button group of the direction control.
	expect( console ).toHaveWarned();
} );

it( 'repeats too few slides, for the device with the most columns', () => {
	expect( marqueeCopies( [ 1, 2, 4 ], 5 ) ).toBe( 0 );
	expect( marqueeCopies( [ 1, 2, '4' ], 4 ) ).toBe( 1 );
	expect( marqueeCopies( [ 5, 2, 1 ], 2 ) ).toBe( 2 );
	expect( fillsMarquee( [ 1, 2, 4 ], 1 ) ).toBe( true );
	expect( fillsMarquee( [ 12, 12, 12 ], 1 ) ).toBe( true );
	expect( fillsMarquee( [ 1, 1, 1 ], 0 ) ).toBe( false );
	// More than the settings offer.
	expect( fillsMarquee( [ 40, 1, 1 ], 1 ) ).toBe( false );
} );

it( 'goes by the width too where the slides have their natural one', () => {
	const size = { row: 900, slider: 1000 };
	expect( marqueeCopies( [ 1, 2, 'auto' ], 6, size ) ).toBe( 2 );
	expect( fillsMarquee( [ 1, 2, 'auto' ], 6, size ) ).toBe( true );
	// Another device needs more.
	expect( marqueeCopies( [ 1, 12, 'auto' ], 2, size ) ).toBe( 6 );
	// One slide that is as wide as the slider.
	expect( marqueeCopies( [ 'auto' ], 1, { row: 1000, slider: 1000 } ) ).toBe(
		1
	);
	expect( fillsMarquee( [ 'auto' ], 1, { row: 5, slider: 1000 } ) ).toBe(
		false
	);
} );

describe( 'the panels of the Unfold layout', () => {
	const unfold = {
		carouselMode: 'unfold',
		autoplay: true,
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 2 },
	};

	it( 'show its settings and none it leaves out', () => {
		const text = show( CarouselSettingsPanel, unfold );
		[
			'Doors in View',
			'Closed Door Size (px)',
			'Column Gap (px)',
			'Rewind',
			'Touch Swipe Control',
			'Stop Autoplay at Last Slide',
			'Autoplay Progress Line',
			'Transition Speed (ms)',
		].forEach( ( label ) => expect( text ).toContain( label ) );
		[
			'Natural Image Width',
			'Number of Columns',
			'Rows',
			'Slides per Step',
			'Center the Active Slide',
			'Center Few Slides',
			'Infinite Loop',
			'Free Drag',
			'Marquee Speed',
		].forEach( ( label ) => expect( text ).not.toContain( label ) );
		expect( show( CarouselSettingsPanel ) ).not.toContain( 'Door' );
	} );

	it( 'show Rewind for a loop, and off turns both off', () => {
		show( CarouselSettingsPanel, { ...unfold, infiniteLoop: true } );
		expect( switchOf( 'Rewind' ).checked ).toBe( true );
		act( () => switchOf( 'Rewind' ).click() );
		expect( setAttributes.mock.calls ).toEqual( [
			[ { infiniteLoop: false, rewind: false } ],
		] );
	} );

	it( 'have no direction, ratio, thumbnails or text beside the image', () => {
		const showCaption = { Desktop: true, Tablet: true, Mobile: true };
		const text = show( LayoutContentPanel, {
			...unfold,
			showCaption,
			carouselDirection: 'vertical',
			imageCaptionPosition: 'below',
			imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		} );
		[ 'Height', 'Image Fit', 'Image Position', 'Overlay on hover' ].forEach(
			( label ) => expect( text ).toContain( label )
		);
		[
			'Slide Direction',
			'Vertical on This Device',
			'Aspect Ratio',
			'Below image',
			'Beside image',
		].forEach( ( label ) => expect( text ).not.toContain( label ) );
		expect( show( ShowHidePanel, unfold ) ).not.toContain(
			'Show Thumbnails'
		);
	} );

	it( 'save the image fit of the changed device only', () => {
		show( LayoutContentPanel, {
			...unfold,
			deviceType: 'Tablet',
			imageFit: { Desktop: '', Tablet: '', Mobile: '' },
		} );
		const contain = [ ...container.querySelectorAll( 'button' ) ].find(
			( button ) => button.textContent === 'Contain'
		);
		act( () => contain.click() );
		expect( setAttributes ).toHaveBeenCalledWith( {
			imageFit: { Desktop: '', Tablet: 'contain', Mobile: '' },
		} );
	} );
} );
