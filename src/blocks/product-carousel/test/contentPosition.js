/**
 * Internal dependencies
 */
import {
	buildContentPositionStyles,
	contentPanelColor,
	showsPlayPause,
} from '../styling/buildContentPositionStyles';
import { allDevices, baseStyles } from '../presets/baseStyles';

const WRAPPER = '.gslider-test.gslider-product-carousel-wrapper';
const CARD = `${ WRAPPER } .gslider-product-carousel-card`;
const at = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	contentPosition: { Desktop, Tablet, Mobile },
} );

describe( 'Product Carousel content position', () => {
	it( 'adds nothing while the content stays below the image', () => {
		expect( buildContentPositionStyles( {}, 'Desktop', WRAPPER ) ).toBe(
			''
		);
		expect(
			buildContentPositionStyles( at( 'below' ), 'Mobile', WRAPPER )
		).toBe( '' );
		expect(
			buildContentPositionStyles( at( 'nowhere' ), 'Tablet', WRAPPER )
		).toBe( '' );
	} );

	it( 'sets the card direction for each position', () => {
		const direction = ( position ) =>
			buildContentPositionStyles(
				at( position ),
				'Desktop',
				WRAPPER
			).match( /flex-direction: ([a-z-]+);/ )[ 1 ];

		expect( direction( 'above' ) ).toBe( 'column-reverse' );
		expect( direction( 'left' ) ).toBe( 'row-reverse' );
		expect( direction( 'right' ) ).toBe( 'row' );
	} );

	it( 'gives the image part of the row beside the content', () => {
		const css = buildContentPositionStyles(
			at( 'right' ),
			'Desktop',
			WRAPPER
		);

		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-image { grid-area: auto; align-self: center; flex: 0 0 40%; width: 40%; }`
		);
		expect( css ).toContain( 'column-gap: clamp(16px, 4%, 40px);' );
	} );

	it( 'keeps the button with the text beside the image only', () => {
		const attributes = at( 'right', 'left', 'below' );
		const actions = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;
		const build = ( device ) =>
			buildContentPositionStyles( attributes, device, WRAPPER );

		[ 'Desktop', 'Tablet' ].forEach( ( device ) => {
			expect( build( device ) ).toContain( 'justify-content: center;' );
			expect( build( device ) ).toContain(
				`${ actions } { margin-top: 0; }`
			);
			expect( build( device ) ).toContain(
				`${ WRAPPER } .swiper-slide { container: gslider-pc-side / inline-size; }`
			);
		} );
		expect( build( 'Mobile' ) ).toContain( 'justify-content: normal;' );
		expect( build( 'Mobile' ) ).toContain(
			`${ actions }:last-child { margin-top: auto; }`
		);
		expect( build( 'Mobile' ) ).toContain(
			`${ WRAPPER } .swiper-slide { container: none; }`
		);
	} );

	it( 'floats the content over the image on a caption in the card colour', () => {
		const css = buildContentPositionStyles(
			{
				...at( 'over' ),
				productCardNormalBackgroundType: 'classic',
				productCardNormalClassicColor: '#111c2d',
			},
			'Desktop',
			WRAPPER
		);

		expect( css ).toContain( 'display: grid;' );
		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-image { grid-area: 1 / 1;`
		);
		expect( css ).toContain(
			`${ CARD } > .gslider-product-carousel-body { display: flex; grid-area: 1 / 1; align-self: end;`
		);
		expect( css ).toContain(
			'margin: 44px 10px 10px; padding: 12px 14px; border-radius: 12px;'
		);
		expect( css ).toContain(
			'background: #111c2d; background: color-mix(in srgb, #111c2d 88%, transparent);'
		);
		expect( css ).toContain( 'backdrop-filter: blur(12px) saturate(1.4);' );
		expect( css ).toContain( '--gslider-pc-body-start: 0;' );
	} );

	it( 'can fade the card colour into the photo behind the content', () => {
		const fade = {
			...at( 'over', 'over', 'below' ),
			contentOverStyle: 'fade',
			productCardNormalClassicColor: '#0e1b18',
		};
		const css = buildContentPositionStyles( fade, 'Desktop', WRAPPER );
		expect( css ).toContain(
			'color-mix(in srgb, #0e1b18 80%, transparent) 96px'
		);
		expect( css ).toContain( '-webkit-backdrop-filter: none;' );
		expect( css ).not.toContain( 'blur(' );
		// The photo's link stays clickable between the texts.
		const body = `${ CARD } > .gslider-product-carousel-body`;
		expect( css ).toContain( `${ body } { pointer-events: none; }` );
		expect( css ).toContain( `${ body } > * { pointer-events: auto; }` );
		expect(
			buildContentPositionStyles( fade, 'Mobile', WRAPPER )
		).toContain( `${ body } { pointer-events: auto; }` );
	} );

	it( 'resets every rule on a device that keeps the content below', () => {
		const css = buildContentPositionStyles(
			at( 'over', 'over', 'below' ),
			'Mobile',
			WRAPPER
		);

		expect( css ).toContain(
			`${ CARD } { display: flex; grid-template: none; flex-direction: column; column-gap: normal; overflow: visible; }`
		);
		expect( css ).toContain(
			'grid-area: auto; align-self: auto; position: static; z-index: auto; margin: 0; padding: 0; border-radius: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; --gslider-pc-body-start: initial;'
		);
	} );

	it( 'keeps the content in the flow where the image is hidden', () => {
		const css = buildContentPositionStyles(
			{
				...at( 'over' ),
				showProductImage: {
					Desktop: true,
					Tablet: true,
					Mobile: false,
				},
			},
			'Mobile',
			WRAPPER
		);

		expect( css ).not.toContain( 'align-self: end;' );
		expect( css ).toContain( 'display: flex;' );
	} );

	it( 'uses no sibling combinators, which the style generator drops', () => {
		[ 'above', 'left', 'right', 'over' ].forEach( ( position ) =>
			expect(
				buildContentPositionStyles( at( position ), 'Desktop', WRAPPER )
					.match( /[^{}]+(?=\{)/g )
					.join( ' ' )
			).not.toMatch( /[+~]/ )
		);
	} );

	it( 'keeps the name clear of the play/pause button', () => {
		const autoplay = {
			...at( 'right', 'right', 'below' ),
			autoplay: true,
		};

		expect(
			buildContentPositionStyles( autoplay, 'Desktop', WRAPPER )
		).toContain(
			`${ CARD } .gslider-product-carousel-name { padding-inline-end: 40px; }`
		);
		expect(
			buildContentPositionStyles( autoplay, 'Mobile', WRAPPER )
		).toContain( 'padding-inline-end: 0;' );
		expect(
			buildContentPositionStyles( at( 'right' ), 'Desktop', WRAPPER )
		).not.toContain( 'padding-inline-end' );
		expect(
			buildContentPositionStyles(
				{
					...at( 'above' ),
					carouselMode: 'marquee',
					showPlayPause: false,
				},
				'Desktop',
				WRAPPER
			)
		).not.toContain( 'padding-inline-end' );
		expect(
			showsPlayPause( { carouselMode: 'marquee' } ) &&
				! showsPlayPause( {} )
		).toBe( true );
	} );

	it( 'puts the buttons over the image on devices that ask for it', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: true, Mobile: false },
			productCardNormalBackgroundType: 'classic',
			productCardNormalClassicColor: '#ffffff',
		};
		const desktop = buildContentPositionStyles(
			attributes,
			'Desktop',
			WRAPPER
		);
		const mobile = buildContentPositionStyles(
			attributes,
			'Mobile',
			WRAPPER
		);
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;

		expect( desktop ).toContain(
			`${ CARD } { display: grid; grid-template: none / minmax(0, 1fr);`
		);
		expect( desktop ).toContain(
			`${ CARD } > .gslider-product-carousel-body { display: contents;`
		);
		expect( desktop ).toContain(
			`${ ACTIONS } { grid-area: 1 / 1; align-self: end;`
		);
		expect( desktop ).toContain( 'opacity: 0;' );
		expect( desktop ).toContain(
			`${ CARD }:hover > .gslider-product-carousel-body > .gslider-product-carousel-actions, ${ CARD }:focus-within > .gslider-product-carousel-body > .gslider-product-carousel-actions { opacity: 1; }`
		);
		expect( desktop ).toContain(
			'color-mix(in srgb, #ffffff 92%, transparent) 24px'
		);
		// A device without the option gets every rule back.
		expect( mobile ).toContain(
			`${ CARD } { display: flex; grid-template: none;`
		);
		expect( mobile ).toContain(
			`${ ACTIONS } { grid-area: auto; align-self: auto; position: static; z-index: auto; display: block;`
		);
		expect( mobile ).toContain(
			'padding: 12px 0 0; background: none; opacity: 1;'
		);
	} );

	it( 'keeps the buttons in the card where the content is not below the image', () => {
		const css = ( position ) =>
			buildContentPositionStyles(
				{
					contentPosition: {
						Desktop: position,
						Tablet: position,
						Mobile: position,
					},
					actionsOverImage: {
						Desktop: true,
						Tablet: true,
						Mobile: true,
					},
				},
				'Desktop',
				WRAPPER
			);

		[ 'above', 'left', 'right', 'over' ].forEach( ( position ) =>
			expect( css( position ) ).not.toContain( 'display: contents;' )
		);
		expect(
			buildContentPositionStyles(
				{
					actionsOverImage: {
						Desktop: true,
						Tablet: true,
						Mobile: true,
					},
					showProductImage: {
						Desktop: false,
						Tablet: false,
						Mobile: false,
					},
				},
				'Desktop',
				WRAPPER
			)
		).toBe( '' );
	} );

	it( 'leaves the styles as they were with the default motion and width', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: true, Mobile: false },
		};
		[ 'Desktop', 'Tablet', 'Mobile' ].forEach( ( device ) =>
			expect(
				buildContentPositionStyles(
					{
						...attributes,
						actionsOverImageMotion: 'fade',
						actionsFullWidth: {
							Desktop: false,
							Tablet: false,
							Mobile: false,
						},
					},
					device,
					WRAPPER
				)
			).toBe( buildContentPositionStyles( attributes, device, WRAPPER ) )
		);
	} );

	it( 'slides the buttons up as one full-width bar when asked', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: true, Mobile: false },
			actionsOverImageMotion: 'slide',
			actionsFullWidth: { Desktop: true, Tablet: true, Mobile: false },
		};
		const desktop = buildContentPositionStyles(
			attributes,
			'Desktop',
			WRAPPER
		);
		const mobile = buildContentPositionStyles(
			attributes,
			'Mobile',
			WRAPPER
		);
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;

		expect( desktop ).toContain(
			'gap: 0; padding: 0; background: var(--wp--preset--color--base, #ffffff);'
		);
		expect( desktop ).toContain(
			'transform: translateY(100%); clip-path: inset(0 0 100% 0);'
		);
		expect( desktop ).not.toContain( 'opacity: 0;' );
		expect( desktop ).toContain(
			`${ CARD }:focus-within > .gslider-product-carousel-body > .gslider-product-carousel-actions { opacity: 1; transform: none; clip-path: inset(0); }`
		);
		expect( desktop ).toContain(
			`${ ACTIONS } > * { flex: 1 1 100%; text-align: center; }`
		);
		// A device without buttons over the image gets them back in the card.
		expect( mobile ).toContain( 'transform: none; clip-path: none;' );
		expect( mobile ).toContain(
			`${ ACTIONS } > * { flex: 0 1 auto; text-align: inherit; }`
		);
	} );

	it( 'makes the buttons full width in the card on the devices that ask for it', () => {
		const attributes = {
			actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
		};
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;
		const MOVED = `${ ACTIONS } > .gslider-product-carousel-buy-now, ${ ACTIONS } > .gslider-product-carousel-quick-view-button, ${ ACTIONS } > .added_to_cart`;
		const mobile = buildContentPositionStyles(
			attributes,
			'Mobile',
			WRAPPER
		);
		const desktop = buildContentPositionStyles(
			attributes,
			'Desktop',
			WRAPPER
		);

		expect( mobile ).toBe(
			[
				`${ ACTIONS } { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 0 0; }`,
				`${ ACTIONS } > * { flex: 1 1 100%; text-align: center; }`,
				`${ MOVED } { margin-inline-start: 0; }`,
				`${ ACTIONS } > .gslider-product-carousel-quick-view-button:first-child { margin-inline-start: 0; }`,
				'',
			].join( ' ' )
		);
		// The other devices get every declaration back, as the stylesheet has them.
		expect( desktop ).toBe(
			[
				`${ ACTIONS } { display: block; flex-wrap: nowrap; gap: normal; padding: 12px 0 0; }`,
				`${ ACTIONS } > * { flex: 0 1 auto; text-align: inherit; }`,
				`${ MOVED } { margin-inline-start: 8px; }`,
				`${ ACTIONS } > .gslider-product-carousel-quick-view-button:first-child { margin-inline-start: 0; }`,
				'',
			].join( ' ' )
		);
		// The card's layout is left to the stylesheet.
		expect( mobile ).not.toContain( `${ CARD } {` );
		expect(
			buildContentPositionStyles(
				{
					actionsFullWidth: {
						Desktop: false,
						Tablet: false,
						Mobile: false,
					},
				},
				'Mobile',
				WRAPPER
			)
		).toBe( '' );
	} );

	it( 'keeps full width in the card beside buttons over the image', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: false, Mobile: false },
			actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
		};
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;
		const mobile = buildContentPositionStyles(
			attributes,
			'Mobile',
			WRAPPER
		);
		const tablet = buildContentPositionStyles(
			attributes,
			'Tablet',
			WRAPPER
		);
		const desktop = buildContentPositionStyles(
			attributes,
			'Desktop',
			WRAPPER
		);

		expect( mobile ).toContain(
			'display: flex; flex-wrap: wrap; justify-content: normal; gap: 8px; padding: 12px 0 0;'
		);
		expect( mobile ).toContain(
			`${ ACTIONS } > * { flex: 1 1 100%; text-align: center; }`
		);
		expect( tablet ).toContain(
			'display: block; flex-wrap: nowrap; justify-content: normal; gap: normal; padding: 12px 0 0;'
		);
		// Over the image without full width: buttons side by side, as before.
		expect( desktop ).toContain( 'gap: 8px; padding: 28px 12px 12px;' );
		expect( desktop ).toContain(
			`${ ACTIONS } > * { flex: 0 1 auto; text-align: inherit; }`
		);
	} );

	it( 'lays out full-width and side-by-side buttons over the image', () => {
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;
		[ 'Desktop', 'Tablet', 'Mobile' ].forEach( ( device ) => {
			const fullWidth = buildContentPositionStyles(
				{
					...baseStyles,
					actionsOverImage: allDevices( true ),
					actionsFullWidth: allDevices( true ),
				},
				device,
				WRAPPER
			);
			const sideBySide = buildContentPositionStyles(
				{
					...baseStyles,
					actionsOverImage: allDevices( true ),
					actionsFullWidth: allDevices( false ),
				},
				device,
				WRAPPER
			);
			expect( fullWidth ).toContain(
				'gap: 0; padding: 0; background: #ffffff;'
			);
			expect( fullWidth ).toContain(
				`${ ACTIONS } > * { flex: 1 1 100%; text-align: center; }`
			);
			expect( sideBySide ).toContain(
				'gap: 8px; padding: 28px 12px 12px;'
			);
			[ fullWidth, sideBySide ].forEach( ( css ) =>
				expect( css ).not.toContain( 'margin-inline-start' )
			);
		} );
	} );

	it( 'keeps the image row as tall as the image under equally tall cards', () => {
		const css = ( device ) =>
			buildContentPositionStyles(
				{ actionsOverImage: { Desktop: true, Mobile: false } },
				device,
				WRAPPER
			);
		expect( css( 'Desktop' ) ).toContain(
			`${ CARD } { align-content: start; }`
		);
		expect( css( 'Mobile' ) ).toContain(
			`${ CARD } { align-content: normal; }`
		);
	} );

	it( 'gives a panel in the theme colour the theme text colour', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: true, Mobile: false },
		};
		const css = ( device, extra = {} ) =>
			buildContentPositionStyles(
				{ ...attributes, ...extra },
				device,
				WRAPPER
			);
		const contrast = 'color: var(--wp--preset--color--contrast, #1e1e1e);';

		expect( css( 'Desktop' ) ).toContain( contrast );
		expect( css( 'Mobile' ) ).toContain( 'color: inherit;' );
		// On a card colour the text keeps the card's own.
		const card = { productCardNormalClassicColor: '#111c2d' };
		expect( css( 'Desktop', card ) ).not.toContain( contrast );
		expect( css( 'Mobile', card ) ).not.toContain( 'color: inherit;' );
	} );

	it( 'floats the buttons on the photo without a panel when asked', () => {
		const attributes = {
			actionsOverImage: { Desktop: true, Tablet: true, Mobile: false },
			actionsFullWidth: { Desktop: true, Tablet: true, Mobile: true },
			actionsOverImageStyle: 'floating',
		};
		const ACTIONS = `${ CARD } > .gslider-product-carousel-body > .gslider-product-carousel-actions`;
		const css = ( device, extra = {} ) =>
			buildContentPositionStyles(
				{ ...attributes, ...extra },
				device,
				WRAPPER
			);

		expect( css( 'Desktop' ) ).toContain(
			'gap: 8px; padding: 12px; background: none;'
		);
		expect( css( 'Desktop' ) ).not.toContain( 'linear-gradient' );
		// What follows an added product has a surface of its own on the photo.
		expect( css( 'Desktop' ) ).toMatch(
			/> \.added_to_cart, .*background-color: var\(--wp--preset--color--base, #ffffff\); border-radius: 8px; color: var\(--wp--preset--color--contrast, #1e1e1e\);/
		);
		expect(
			css( 'Desktop', { productCardNormalClassicColor: '#111c2d' } )
		).toContain( 'background-color: #111c2d; border-radius: 8px; }' );
		// The gap alone separates the parts, so a full-width one is centred.
		expect( css( 'Desktop' ) ).toContain(
			`${ ACTIONS } > .added_to_cart { margin-inline-start: 0; }`
		);
		// A failed add keeps its error colour, over the photo and in the card.
		for ( const device of [ 'Desktop', 'Mobile' ] ) {
			expect( css( device ) ).toContain(
				`${ ACTIONS } > .gslider-product-carousel-cart-message.is-error { color: #b32d2e; }`
			);
		}
		// A device that keeps the buttons in the card takes it back.
		expect( css( 'Mobile' ) ).toContain(
			'background-color: transparent; color: inherit; }'
		);
		// The panel stays the default.
		expect( css( 'Desktop', { actionsOverImageStyle: 'panel' } ) ).toBe(
			css( 'Desktop', { actionsOverImageStyle: undefined } )
		);
		expect(
			css( 'Desktop', { actionsOverImageStyle: 'panel' } )
		).not.toContain( `${ ACTIONS } > .gslider-product-carousel-share` );
	} );

	it( 'falls back to the theme colour without a card colour', () => {
		expect( contentPanelColor( {} ) ).toBe(
			'var(--wp--preset--color--base, #ffffff)'
		);
		expect(
			contentPanelColor( {
				productCardNormalBackgroundType: 'gradient',
				productCardNormalClassicColor: '#ffffff',
			} )
		).toBe( 'var(--wp--preset--color--base, #ffffff)' );
	} );
} );
