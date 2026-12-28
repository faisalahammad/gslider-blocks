/**
 * External dependencies
 */
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import { pageFillProperties } from '../pageFill';
import { DEFAULT_PRESET, IMAGE_SLIDER_PRESETS, presetStyles } from '../preset';
import presetClass from '../presetClass';
import { firstPicturesPreset } from '../presets/phoneShape';
import save from '../save';
import styling from '../styling';
import applyPreset, { applyStyles } from './fixtures/applyPreset';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const STYLES = resolve( __dirname, '../styles' );

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const onDevices = ( value ) =>
	Object.fromEntries( DEVICES.map( ( device ) => [ device, value ] ) );

const defaultOf = ( name ) => attributes[ name ].default;

// Without a default a preset can also leave the attribute empty.
const typesOf = ( name ) =>
	defaultOf( name ) === undefined
		? [ 'undefined', attributes[ name ].type ]
		: [ typeof defaultOf( name ) ];

const defaults = Object.fromEntries(
	Object.keys( attributes ).map( ( name ) => [ name, defaultOf( name ) ] )
);

const slugs = Object.keys( presetStyles );
const keySet = Object.keys( presetStyles[ DEFAULT_PRESET ] ).sort();

const withLayouts = IMAGE_SLIDER_PRESETS.filter( ( { layouts } ) => layouts );

describe( 'The layouts of a preset', () => {
	it( 'has them for Hero, Coverflow, Gallery Grid and Unfold', () => {
		expect( withLayouts.map( ( { value } ) => value ).sort() ).toEqual( [
			'coverflow',
			'gallery-grid',
			'hero',
			'unfold',
		] );
	} );

	it.each( withLayouts.map( ( preset ) => [ preset.value, preset ] ) )(
		'names each one and starts with the first: %s',
		( slug, { layouts, styles } ) => {
			expect( layouts.length ).toBeGreaterThan( 1 );
			expect( layouts[ 0 ].styles ).toBe( styles );
			expect(
				new Set( layouts.map( ( { value } ) => value ) ).size
			).toBe( layouts.length );
			layouts.forEach( ( layout ) => {
				expect( layout.label ).toBeTruthy();
				expect( layout.styles ).toMatchObject( {
					presetStyle: slug,
					presetLayout: layout.value,
				} );
			} );
		}
	);

	const each = withLayouts.flatMap( ( { value, layouts } ) =>
		layouts.map( ( layout ) => [ `${ value } ${ layout.value }`, layout ] )
	);

	it.each( each )(
		'sets the one key set, of attributes: %s',
		( _, { styles } ) => {
			expect( Object.keys( styles ).sort() ).toEqual( keySet );
			keySet.forEach( ( name ) =>
				expect( typesOf( name ) ).toContain( typeof styles[ name ] )
			);
			expect( ! styles.autoplay || styles.showPlayPause ).toBe( true );
		}
	);

	it.each( each )(
		'gives the same result whatever came before: %s',
		( _, { styles } ) => {
			const alone = applyStyles( defaults, styles );
			[
				...each.map( ( [ , layout ] ) => layout.styles ),
				...Object.values( presetStyles ),
			].forEach( ( before ) =>
				expect(
					applyStyles( applyStyles( defaults, before ), styles )
				).toEqual( alone )
			);
		}
	);

	it( 'leaves nothing of a layout for the next preset', () => {
		each.forEach( ( [ , { styles } ] ) =>
			expect(
				applyPreset( applyStyles( defaults, styles ), 'orbit' )
			).toEqual( applyPreset( defaults, 'orbit' ) )
		);
	} );

	it( 'prints its class before the one of the preset', () => {
		expect(
			presetClass( { presetStyle: 'hero', presetLayout: 'notch' } )
		).toBe( ' has-layout-notch is-preset-hero' );
		[ undefined, '', 'a b', '"x' ].forEach( ( presetLayout ) =>
			expect( presetClass( { presetStyle: 'hero', presetLayout } ) ).toBe(
				' is-preset-hero'
			)
		);
		expect(
			presetClass( { presetStyle: '', presetLayout: 'notch' } )
		).toBe( '' );
	} );
} );

describe( 'Image Slider presets', () => {
	it( 'lists the default preset first and marks it', () => {
		expect( IMAGE_SLIDER_PRESETS[ 0 ].value ).toBe( DEFAULT_PRESET );
		expect(
			IMAGE_SLIDER_PRESETS.filter( ( preset ) => preset.isDefault )
		).toEqual( [ IMAGE_SLIDER_PRESETS[ 0 ] ] );
	} );

	it( 'shows every preset once, with a name, a description and a thumbnail', () => {
		expect(
			IMAGE_SLIDER_PRESETS.map( ( { value } ) => value ).sort()
		).toEqual( [ ...slugs ].sort() );
		IMAGE_SLIDER_PRESETS.forEach( ( preset ) => {
			expect( preset.label ).toBeTruthy();
			expect( preset.description ).toBeTruthy();
			expect( preset.preview ).toBeTruthy();
			expect( preset.styles ).toBe( presetStyles[ preset.value ] );
			expect( preset.styles.presetStyle ).toBe( preset.value );
			expect(
				Object.fromEntries(
					preset.attributes.map( ( { label, value } ) => [
						label,
						value,
					] )
				)
			).toEqual( preset.styles );
		} );
	} );

	it.each( slugs )( 'sets the one key set, of attributes: %s', ( slug ) => {
		const styles = presetStyles[ slug ];
		expect( Object.keys( styles ).sort() ).toEqual( keySet );
		keySet.forEach( ( name ) => {
			expect( attributes ).toHaveProperty( name );
			expect( typesOf( name ) ).toContain( typeof styles[ name ] );
			// The picker writes these, except for a shadow.
			expect( name ).not.toMatch( /CssStyle$/ );
		} );
	} );

	it.each( slugs )(
		'leaves out what a preset must not change: %s',
		( slug ) => {
			[
				'blockId',
				'blockStyle',
				'images',
				'enableimageLinks',
				'globalID',
				'globalClass',
			].forEach( ( name ) =>
				expect( presetStyles[ slug ] ).not.toHaveProperty( name )
			);
		}
	);

	it.each( slugs )( 'has a button to stop its autoplay: %s', ( slug ) => {
		const { autoplay, showPlayPause } = presetStyles[ slug ];
		expect( ! autoplay || showPlayPause === true ).toBe( true );
	} );

	it( 'gives the same result whatever preset came before', () => {
		slugs.forEach( ( first ) => {
			const alone = applyPreset( defaults, first );
			slugs.forEach( ( second ) => {
				expect(
					applyPreset( applyPreset( alone, second ), first )
				).toEqual( alone );
			} );
		} );
	} );

	// A new attribute belongs to one of the two: to the look, which a preset
	// sets, or to what stays.
	it( 'sets every attribute of the look', () => {
		const stays = [
			// The slides, and what they do.
			/^(images|imageSize|imagePosition|enableimageLinks|imageLink(Target|Rel))$/,
			/^(showTooltip|lightbox[A-Z]\w+|enableBackgroundVideo|backgroundVideoSaveData)$/,
			/^(enable(LazyLoad|RandomOrder|HashNavigation)|mousewheelControl)$/,
			// The block on the page.
			/^(blockId|blockStyle|deviceType|global(ID|Class|ZIndex|Margin\w+))$/,
			/^(paginationDots(\w*Margin\w*)|imageTooltipPadding\w+)$/,
			// Written by the picker, or the state of a control.
			/(CssStyle|Switcher|Link)$/,
			// Without a use as long as a switch of the preset is off.
			/Gradient(Color|InputValue)$/,
			/BackgroundImage(Position|Attachment|Repeat|Size)$/,
			/Border(Units|Desktop|Tablet|Mobile)$/,
			/(Desktop|Tablet|Mobile)Border$/,
			/^(imageOverlayColor|imageLinkHover(Opacity|Lift|LiftUnits))$/,
			/^navigationArrowsIcon(Left|Right)Image(Url|Alt|ID)$/,
			// No code reads it.
			/^paginationNormalDotsBorderRadius$/,
		];
		expect(
			Object.keys( attributes ).filter(
				( name ) =>
					! keySet.includes( name ) &&
					! stays.some( ( pattern ) => pattern.test( name ) )
			)
		).toEqual( [] );
	} );

	it.each( [ 'notch', 'gradient' ] )(
		'leaves nothing of an old look, background under the pointer %s',
		( type ) => {
			const red = '#ff0000';
			const shadow = `0 0 9px ${ red }`;
			const gradient = `linear-gradient(${ red }, blue)`;
			const old = {
				...defaults,
				imageHoverBackgroundType: type,
				imageHoverClassicColor: red,
				imageHoverGradientColor: gradient,
				imageBoxShadowHoverCssValue: shadow,
				imageCaptionFontFamily: 'Lora',
				imageCaptionColorHover: red,
				imageCaptionHoverBackgroundType: type,
				imageCaptionHoverClassicColor: red,
				imageCaptionHoverGradientColor: gradient,
				imageCaptionBorderRadiusDesktopCssStyle: '9px 9px 9px 9px',
				imageTooltipBgColor: red,
				navigationArrowBoxShadowCssValue: shadow,
				paginationNormalDotsBorder: 'solid',
				paginationActiveDotsWidth: onDevices( '30' ),
				paginationActiveDotsDesktopBorderRadiusCssStyle:
					'9px 9px 9px 9px',
				paginationFractionColorHover: red,
				globalHoverBackgroundType: type,
				globalHoverClassicColor: red,
				globalHoverGradientColor: gradient,
				globalHoverBackgroundImageUrl: onDevices( '/old.jpg' ),
				globalBoxShadowCssValue: shadow,
				globalBoxShadowHoverCssValue: shadow,
			};
			slugs.forEach( ( slug ) =>
				expect( styling( applyPreset( old, slug ) ) ).toBe(
					styling( applyPreset( defaults, slug ) )
				)
			);
		}
	);
} );

describe( 'The Standard preset', () => {
	const { presetStyle, ...values } = presetStyles.standard;

	// The default of these strings is empty, but the style panel writes
	// them as soon as a new slider is there.
	const newSlider = {
		...defaults,
		...firstPicturesPreset( defaults ),
		...Object.fromEntries(
			DEVICES.flatMap( ( device ) =>
				[ 'navigationArrow', 'paginationNormalDots' ].map( ( part ) => [
					`${ part }${ device }BorderRadiusCssStyle`,
					'50px 50px 50px 50px',
				] )
			)
		),
	};

	it( 'gives the pictures the shape of a photo on a phone alone', () => {
		expect( values.imageAspectRatio ).toEqual( {
			Desktop: '',
			Tablet: '',
			Mobile: '4/3',
		} );
	} );

	it( 'is what a slider gets with its first pictures', () => {
		const { imageAspectRatio } = values;
		const first = ( settings ) =>
			firstPicturesPreset( { ...defaults, ...settings } );
		expect( first() ).toEqual( { presetStyle, imageAspectRatio } );
		// A size that is set stays.
		[
			{ layoutHeight: { Desktop: '400', Tablet: '', Mobile: '' } },
			{ imageAspectRatio: { Desktop: '1/1', Tablet: '', Mobile: '' } },
		].forEach( ( size ) =>
			expect( first( size ) ).toEqual( { presetStyle } )
		);
		// An older slider without a preset stays without one.
		[ { images: [ { id: 1 } ] }, { presetStyle: 'hero' } ].forEach(
			( settings ) => expect( first( settings ) ).toEqual( {} )
		);
	} );

	// A post leaves out a value that reads the same as the default, in the same
	// order.
	it.each(
		Object.keys( values ).filter( ( name ) => name !== 'imageAspectRatio' )
	)( 'sets %s to its default', ( name ) => {
		expect( JSON.stringify( values[ name ] ) ).toBe(
			JSON.stringify( defaultOf( name ) )
		);
	} );

	it( 'has the default string of each spacing box', () => {
		expect( applyPreset( defaults, 'standard' ) ).toEqual( {
			...newSlider,
			presetStyle,
		} );
	} );

	describe( 'after other settings', () => {
		beforeAll( () => registerForTest( { metadata, attributes, save } ) );

		const content = {
			blockId: 'gslider-image-slider-preset01',
			images: [ 1, 2, 3 ].map( ( id ) => ( {
				id,
				url: `https://example.com/${ id }.jpg`,
				alt: `Image ${ id }`,
				caption: `Caption ${ id }`,
				link: 'https://example.com/',
				buttonText: 'More',
				buttonLink: 'https://example.com/more',
			} ) ),
		};

		const surfaces = {
			imageNormalBackgroundType: 'gradient',
			imageNormalGradientColor: 'linear-gradient(red, blue)',
			imageCaptionNormalBackgroundType: 'gradient',
			imageCaptionNormalGradientColor: 'linear-gradient(red, blue)',
			globalNormalBackgroundType: 'gradient',
			globalNormalGradientColor: 'linear-gradient(red, blue)',
			navigationArrowNormalBackgroundType: 'gradient',
			navigationArrowNormalGradientColor: 'linear-gradient(red, blue)',
			navigationArrowHoverBackgroundType: 'gradient',
			navigationArrowHoverGradientColor: 'linear-gradient(red, blue)',
		};

		// Each with the settings that only show while its switch is on.
		it.each( [
			[ 'rows', { carouselRows: onDevices( 3 ) } ],
			[
				'a marquee',
				{
					carouselMode: 'marquee',
					marqueeSpeed: onDevices( 2000 ),
					marqueePauseOnHover: false,
				},
			],
			[
				'a vertical slider',
				{
					carouselDirection: 'vertical',
					carouselVerticalDevices: {
						Desktop: true,
						Tablet: true,
						Mobile: false,
					},
					carouselVerticalHeight: onDevices( '700' ),
				},
			],
			[
				'natural width and free drag',
				{ carouselAutoWidth: onDevices( true ), freeMode: true },
			],
			[
				'several columns',
				{
					carouselPerColumn: onDevices( 4 ),
					centeredSlides: true,
					slidesPerStep: onDevices( 2 ),
				},
			],
			[
				'thumbnails at the side',
				{
					showThumbnails: onDevices( true ),
					thumbnailPosition: onDevices( 'left' ),
					thumbnailSideWidth: onDevices( 150 ),
					thumbnailActiveBorderColor: '#ff0000',
				},
			],
			[
				'text beside the image',
				{
					showCaption: onDevices( true ),
					imageCaptionPosition: 'split',
					imageCaptionSplitImageSide: 'end',
					imageCaptionSplitWidth: onDevices( 30 ),
					imageCaptionSplitStack: 'tablet',
				},
			],
			[
				'slide buttons in a caption with a gradient',
				{
					showCaption: onDevices( true ),
					imageCaptionGradient: true,
					enableSlideButtons: true,
				},
			],
			[
				'an overlay',
				{
					showImageOverlay: onDevices( true ),
					imageOverlayColor: '#ff0000aa',
				},
			],
			[
				'the lightbox',
				{
					enableLightbox: onDevices( true ),
					lightboxCaption: onDevices( 'caption' ),
					lightboxCounter: onDevices( false ),
					lightboxThumbnails: onDevices( false ),
					lightboxZoom: onDevices( false ),
				},
			],
			[
				'the slow zoom with a progress line',
				{
					kenBurnsEffect: 'out',
					kenBurnsScale: onDevices( 1.4 ),
					autoplay: true,
					showAutoplayProgress: true,
					autoplayProgressHeight: onDevices( 9 ),
					showPlayPause: true,
				},
			],
			[
				'an effect',
				{ carouselEffect: 'creative', creativeTransitionStyle: 'zoom' },
			],
			[
				'a ratio',
				{
					imageAspectRatio: onDevices( '4/3' ),
					imageFit: onDevices( 'cover' ),
					imagePosition: onDevices( 'left top' ),
				},
			],
			[ 'moving dots', { dynamicBullets: true } ],
			[
				'square arrows',
				{
					navigationArrowDesktopBorderRadius: {
						top: '0',
						bottom: '0',
						left: '0',
						right: '0',
					},
					navigationArrowDesktopBorderRadiusCssStyle:
						'0px 0px 0px 0px',
				},
			],
			[ 'gradients', surfaces ],
			[
				'a picture behind the slider',
				{
					globalNormalBackgroundImageUrl: onDevices(
						'https://example.com/back.jpg'
					),
				},
			],
		] )( 'gives the look of a new slider: %s', ( name, settings ) => {
			const looksOf = ( chosen ) => ( {
				style: styling( chosen ),
				markup: serializedBlock( metadata.name, chosen ).replace(
					/^<!--[^]*?-->/,
					''
				),
			} );
			const fresh = { ...newSlider, ...content };
			const before = { ...fresh, ...settings };
			expect( looksOf( before ) ).not.toEqual( looksOf( fresh ) );

			const after = looksOf( applyPreset( before, 'standard' ) );
			expect( after.style ).toBe( styling( fresh ) );
			expect( after.markup ).toBe( looksOf( fresh ).markup );
		} );
	} );
} );

it( 'prints a shadow of the arrows for the looks that draw a line there', () => {
	const shadow = '0 4px 12px 0 #cc0000';
	const printed = ( styles ) =>
		styling( {
			...applyStyles( defaults, styles ),
			navigationArrowBoxShadowCssValue: shadow,
		} ).includes( `--gslider-arrow-shadow: ${ shadow };` );
	const withLine = readdirSync( STYLES )
		.filter( ( file ) =>
			/include arrow-line\(/.test(
				readFileSync( join( STYLES, file ), 'utf8' )
			)
		)
		.map( ( file ) => file.replace( /^_(preset-)?|\.scss$/g, '' ) );
	expect( withLine ).toHaveLength( 6 );
	// Two layouts in one file.
	withLine.push( 'unfold-steps' );
	// The file of a layout has the name of its preset and its own.
	const looks = [
		...Object.entries( presetStyles ),
		...withLayouts.flatMap( ( { value, layouts } ) =>
			layouts.map( ( layout ) => [
				`${ value }-${ layout.value }`,
				layout.styles,
			] )
		),
	];
	expect(
		looks
			.filter( ( [ , styles ] ) => printed( styles ) )
			.map( ( [ name ] ) => name )
			.sort()
	).toEqual( withLine.sort() );
	expect( printed( presetStyles[ DEFAULT_PRESET ] ) ).toBe( false );
} );

describe( 'The Orbit preset', () => {
	const { orbit } = presetStyles;

	it( 'turns on its own only with a button that stops it', () => {
		expect( orbit.carouselEffect ).toBe( 'ring' );
		expect( [ orbit.autoplay, orbit.showPlayPause ] ).toEqual( [
			true,
			true,
		] );
	} );

	it( 'leaves the colors to the theme', () => {
		const style = styling( applyPreset( defaults, 'orbit' ) );
		const { imageCaptionColor, navigationArrowColor } = presetStyles.orbit;
		expect( [ imageCaptionColor, navigationArrowColor ] ).toEqual( [
			'',
			'',
		] );
		expect( style ).not.toMatch( /swiper-button-next \{[^}]*[ ;]color:/ );
		expect( style ).not.toMatch(
			/gslider-image-slider-caption \{[^}]*[ ;]color:/
		);
	} );
} );

describe( 'The Hero preset', () => {
	it( 'plays on its own only with a button that stops it', () => {
		const { autoplay, showPlayPause, pauseOnHover } = presetStyles.hero;
		expect( [ autoplay, showPlayPause, pauseOnHover ] ).toEqual( [
			true,
			true,
			true,
		] );
		expect(
			serializedBlock( metadata.name, {
				...applyPreset( defaults, 'hero' ),
				images: [
					{ id: 1, url: 'a.jpg' },
					{ id: 2, url: 'b.jpg' },
				],
			} )
		).toContain( 'gslider-play-pause' );
	} );
} );

describe( 'The Thumbnails preset', () => {
	it( 'has the pictures beside the large one, and below it on a phone', () => {
		const markup = serializedBlock( metadata.name, {
			...applyPreset( defaults, 'thumbnails' ),
			images: [
				{ id: 1, url: 'a.jpg' },
				{ id: 2, url: 'b.jpg' },
			],
		} );
		expect( markup ).toContain(
			' is-thumbs-left-desktop is-thumbs-left-tablet'
		);
		expect( markup ).not.toContain( 'is-thumbs-left-mobile' );
	} );
} );

describe( 'The layouts of the Unfold preset', () => {
	const [ doors, taper, steps ] = IMAGE_SLIDER_PRESETS.find(
		( { value } ) => value === 'unfold'
	).layouts.map( ( { styles } ) => styles );

	it( 'has its doors in the first layout alone', () => {
		// From one to the others and back.
		const there = applyStyles( applyStyles( defaults, doors ), taper );
		expect( there ).toMatchObject( {
			carouselMode: 'carousel',
			carouselEffect: 'taper',
			infiniteLoop: true,
			imageCaptionGradient: false,
		} );
		expect( applyStyles( applyStyles( there, steps ), doors ) ).toEqual(
			applyStyles( defaults, doors )
		);
	} );

	it.each( [
		[ 'Taper', taper ],
		[ 'Steps', steps ],
	] )( 'leaves the colors of the layout %s to the theme', ( _, styles ) => {
		const style = styling( applyStyles( defaults, styles ) );
		expect( style ).not.toMatch( /swiper-button-next \{[^}]*[ ;]color:/ );
		expect( style ).not.toMatch(
			/gslider-image-slider-caption \{[^}]*[ ;]color:/
		);
	} );
} );

describe( 'The Gallery Grid preset', () => {
	it( 'has the lightbox, the rows and the gray in the layout Grid alone', () => {
		const [ grid, mosaic ] = IMAGE_SLIDER_PRESETS.find(
			( { value } ) => value === 'gallery-grid'
		).layouts.map( ( { styles } ) => styles );
		// From one to the other and back.
		const there = applyStyles( applyStyles( defaults, grid ), mosaic );
		expect( there ).toMatchObject( {
			carouselEffect: 'mosaic',
			carouselRows: { Desktop: 1, Tablet: 1, Mobile: 1 },
			enableLightbox: { Desktop: false, Tablet: false, Mobile: false },
			imageLinkHoverEffect: 'scale',
			imageCaptionPosition: 'below',
		} );
		expect( applyStyles( there, grid ) ).toEqual(
			applyStyles( defaults, grid )
		);
	} );

	it( 'leaves the colors of the layout Mosaic to the theme', () => {
		const { styles } = IMAGE_SLIDER_PRESETS.find(
			( { value } ) => value === 'gallery-grid'
		).layouts.find( ( { value } ) => value === 'mosaic' );
		const style = styling( applyStyles( defaults, styles ) );
		expect( style ).not.toMatch( /swiper-button-next \{[^}]*[ ;]color:/ );
		expect( style ).not.toMatch(
			/gslider-image-slider-caption \{[^}]*[ ;]color:/
		);
	} );

	const fill = ( count, values = {} ) =>
		DEVICES.map( ( device ) => {
			const properties = pageFillProperties(
				{ ...applyPreset( defaults, 'gallery-grid' ), ...values },
				device,
				count
			);
			return [
				properties[ '--gslider-fill-width' ],
				properties[ '--gslider-fill-height' ],
				properties[ '--gslider-fill-last' ],
			].join( ' ' );
		} );
	const none = '0px 0px 0px';
	const oddLast = '0px 0px 100%';
	const whole = 'calc((100% - 0px) / 1) 100% 100%';
	const halves = 'calc((100% - 4px) / 2)';
	const thirds = 'calc((100% - 8px) / 3)';

	it.each( [
		[ 1, [ whole, whole, whole ] ],
		[
			2,
			[
				`${ halves } 100% 100%`,
				`${ halves } 100% 100%`,
				'0px 100% 100%',
			],
		],
		[ 3, [ `${ halves } 0px 100%`, `${ halves } 0px 100%`, oddLast ] ],
		[ 4, [ `${ halves } 0px 0px`, `${ halves } 0px 0px`, none ] ],
		[ 5, [ `${ thirds } 0px 100%`, oddLast, oddLast ] ],
		[ 6, [ `${ thirds } 0px 0px`, none, none ] ],
		[ 7, [ oddLast, oddLast, oddLast ] ],
		[ 8, [ none, none, none ] ],
	] )( 'leaves no hole with %d pictures', ( count, expected ) => {
		expect( fill( count ) ).toEqual( expected );
	} );

	it( 'follows the columns and the rows of the settings', () => {
		expect( fill( 6, { carouselPerColumn: onDevices( 3 ) } ) ).toEqual( [
			none,
			none,
			none,
		] );
		expect( fill( 2, { carouselPerColumn: onDevices( 1 ) } ) ).toEqual( [
			none,
			none,
			none,
		] );
		expect( fill( 5, { carouselRows: onDevices( 3 ) } ) ).toEqual( [
			none,
			none,
			none,
		] );
	} );

	it( 'counts the slides a visitor gets', () => {
		const images = [ {}, {}, {}, { hidden: true } ];
		expect(
			styling( { ...applyPreset( defaults, 'gallery-grid' ), images } )
		).toContain( '--gslider-fill-last: 100%' );
		expect(
			styling( { ...applyPreset( defaults, 'standard' ), images } )
		).not.toContain( '--gslider-fill' );
	} );
} );

describe( 'The Arches preset', () => {
	const { arches } = presetStyles;

	it( 'has one picture in the middle and its neighbors beside it', () => {
		expect( arches.centeredSlides ).toBe( true );
		// Neighbors at both sides on every device.
		Object.values( arches.carouselPerColumn ).forEach( ( columns ) =>
			expect( columns ).toBeGreaterThan( 1 )
		);
	} );

	it( 'has arches with a flat foot', () => {
		DEVICES.forEach( ( device ) => {
			const { top, right, bottom, left } =
				arches[ `imageBorderRadius${ device }` ];
			expect( [ bottom, left ] ).toEqual( [ '0', '0' ] );
			expect( Number( top ) ).toBeGreaterThan( 500 );
			expect( right ).toBe( top );
		} );
	} );
} );

describe( 'The Framed preset', () => {
	const { framed } = presetStyles;

	it( 'shows whole pictures, each as wide as it is', () => {
		DEVICES.forEach( ( device ) => {
			expect( framed.carouselAutoWidth[ device ] ).toBe( true );
			expect( framed.imageAspectRatio[ device ] ).toBe( '' );
			expect( Number( framed.layoutHeight[ device ] ) ).toBeGreaterThan(
				0
			);
		} );
	} );

	it( 'does not loop, as that would change the three heights', () => {
		expect( framed.infiniteLoop ).toBe( false );
		expect( framed.rewind ).toBe( true );
		expect( framed.centerFewSlides ).toBe( true );
	} );
} );

describe( 'The Stack preset', () => {
	it( 'is a pile of cards that starts again at the end', () => {
		expect( presetStyles.stack ).toMatchObject( {
			carouselEffect: 'cards',
			cardsSlideShadows: false,
			infiniteLoop: false,
			rewind: true,
			carouselPerColumn: onDevices( 1 ),
			imageCaptionPosition: 'below',
			imageCaptionFontStyle: 'italic',
		} );
	} );
} );

describe( 'The Coverflow preset', () => {
	const { coverflow } = presetStyles;

	it( 'has one cover in the middle and turned ones at both sides', () => {
		expect( coverflow.carouselEffect ).toBe( 'coverflow' );
		expect( coverflow.centeredSlides ).toBe( true );
		Object.values( coverflow.carouselPerColumn ).forEach( ( columns ) =>
			expect( columns ).toBeGreaterThan( 1 )
		);
	} );

	it( 'has its own gradient behind the covers', () => {
		expect( coverflow.globalNormalBackgroundType ).toBe( 'gradient' );
		expect( coverflow.globalNormalGradientColor ).toMatch(
			/^radial-gradient\(/
		);
	} );

	it( 'leaves the colors of the layout Lineup to the theme', () => {
		const { styles } = IMAGE_SLIDER_PRESETS.find(
			( { value } ) => value === 'coverflow'
		).layouts.find( ( { value } ) => value === 'lineup' );
		expect( styles.carouselEffect ).toBe( 'lineup' );
		const style = styling( applyStyles( defaults, styles ) );
		expect( style ).not.toMatch( /swiper-button-next \{[^}]*[ ;]color:/ );
		expect( style ).not.toMatch(
			/gslider-image-slider-caption \{[^}]*[ ;]color:/
		);
	} );
} );

describe( 'The Filmstrip preset', () => {
	const { filmstrip } = presetStyles;

	it( 'is a strip of whole pictures that is pushed along', () => {
		expect( filmstrip.freeMode ).toBe( true );
		DEVICES.forEach( ( device ) =>
			expect( filmstrip.carouselAutoWidth[ device ] ).toBe( true )
		);
	} );

	it( 'does not loop, as the frame numbers would jump', () => {
		expect( filmstrip.infiniteLoop ).toBe( false );
	} );
} );

describe( 'The Panorama preset', () => {
	const { panorama } = presetStyles;

	it( 'never stops, but has a button that stops it', () => {
		expect( panorama.carouselMode ).toBe( 'marquee' );
		expect( panorama.showPlayPause ).toBe( true );
	} );

	it( 'keeps the arrows for visitors who ask for reduced motion', () => {
		DEVICES.forEach( ( device ) =>
			expect( panorama.showNavigation[ device ] ).toBe( true )
		);
	} );
} );

describe( 'The Next Up preset', () => {
	it( 'keeps the next picture in the corner, away from the arrows', () => {
		const { 'next-up': nextUp } = presetStyles;
		expect( nextUp ).toMatchObject( {
			carouselEffect: 'creative',
			creativeTransitionStyle: 'corner',
			carouselPerColumn: onDevices( 1 ),
			infiniteLoop: true,
			navigationArrowPosition: 'bottom-left',
		} );
		expect(
			serializedBlock(
				metadata.name,
				applyPreset(
					{
						...defaults,
						images: [ { id: 1, url: 'https://example.com/1.jpg' } ],
					},
					'next-up'
				)
			)
		).toContain( 'data-transition-style="corner"' );
	} );
} );

describe( 'The Unfold preset', () => {
	const markupOf = ( slug ) =>
		serializedBlock(
			metadata.name,
			applyPreset(
				{
					...defaults,
					images: [
						{
							id: 1,
							url: 'https://example.com/1.jpg',
							caption: 'Harbor',
						},
					],
				},
				slug
			)
		);

	it( 'has a name on each door, and the doors are its controls', () => {
		const { unfold } = presetStyles;
		expect( unfold ).toMatchObject( {
			carouselMode: 'unfold',
			showCaption: onDevices( true ),
			showNavigation: onDevices( false ),
			showPagination: onDevices( false ),
			keyboardNavigation: true,
			infiniteLoop: false,
			rewind: true,
		} );
		expect( markupOf( 'unfold' ) ).toContain(
			'<span class="gslider-image-slider-door-name" aria-hidden="true">Harbor</span>'
		);
	} );

	it( 'takes the doors away with the next preset', () => {
		Object.entries( presetStyles )
			.filter( ( [ slug ] ) => slug !== 'unfold' )
			.forEach( ( [ slug, styles ] ) => {
				expect( styles.carouselMode ).not.toBe( 'unfold' );
				expect( markupOf( slug ) ).not.toMatch( /unfold|door/ );
			} );
	} );
} );

describe( 'presetClass', () => {
	it.each( [
		[ '', '' ],
		[ undefined, '' ],
		[ 'big-sale2', ' is-preset-big-sale2' ],
		[ 'a b', '' ],
		[ 'x" onload="y', '' ],
	] )( 'of %j is %j', ( presetStyle, expected ) => {
		expect( presetClass( { presetStyle } ) ).toBe( expected );
	} );
} );
