/**
 * Internal dependencies
 */
import {
	buildCardDeviceStyles,
	buildCardStyles,
} from '../styling/buildCardStyles';
import { baseStyles } from '../presets/baseStyles';
import { presetStyles } from '../preset';

jest.mock(
	'@Carousel/styling/styleHelpers',
	() => ( {
		buildBackgroundStyles: () => '',
		buildTypographyCss: () => '',
	} ),
	{ virtual: true }
);

const W = '.gslider-x.gslider-product-carousel-wrapper';
const CARD = `${ W } .gslider-product-carousel-card`;

describe( 'Product Carousel per-device card parts', () => {
	it( 'hides a part only on the devices that turn it off, over the preset layout', () => {
		const css = buildCardStyles(
			{
				showAddToCart: { Desktop: true, Tablet: true, Mobile: false },
				showBuyNow: { Desktop: false, Tablet: true, Mobile: false },
			},
			W
		);

		expect( css ).toContain(
			`@media only screen and (min-width: 1025px) { ${ CARD } .gslider-product-carousel-buy-now { display: none !important; }  }`
		);
		expect( css ).toContain(
			`@media only screen and (max-width: 767px) { ${ CARD } .gslider-product-carousel-actions, ${ CARD } .gslider-product-carousel-buy-now { display: none !important; } ${ CARD } { --gslider-pc-no-button: block; } }`
		);
		expect( css ).not.toContain( '(min-width: 768px)' );
		// No display where the part shows: the preset decides.
		expect( css.match( /display:/g ) ).toHaveLength( 2 );
	} );

	it( 'hides parts in the cards only, so the quick view dialog keeps its buttons', () => {
		const off = { Desktop: false, Tablet: false, Mobile: false };
		const css = buildCardStyles(
			{ showAddToCart: off, showProductPrice: off },
			W
		);
		css.match( /[^{},]+(?=[,{][^{}]*display: none)/g ).forEach(
			( selector ) => expect( selector ).toContain( CARD )
		);
		expect( css.match( /display: none/g ) ).toHaveLength( 3 );
	} );

	it( 'gives a lone icon button its text where the quantity is off', () => {
		const attributes = {
			addToCartStyle: 'icon',
			showQuantity: { Desktop: true, Tablet: true, Mobile: false },
		};
		const desktop = buildCardDeviceStyles( attributes, 'Desktop', W );
		const mobile = buildCardDeviceStyles( attributes, 'Mobile', W );

		expect( desktop ).toContain( '--gslider-pc-lone-text: initial;' );
		expect( mobile ).toContain( '--gslider-pc-lone-text: 14px;' );

		const always = {
			...attributes,
			showQuantity: { Desktop: true, Tablet: true, Mobile: true },
		};
		expect( buildCardDeviceStyles( always, 'Mobile', W ) ).not.toContain(
			'--gslider-pc-lone'
		);
	} );

	it( 'shows the text quick view button where the image with the icon is off', () => {
		const attributes = {
			quickViewStyle: 'icon',
			showProductImage: { Desktop: true, Tablet: true, Mobile: false },
		};
		const TEXT_BUTTON =
			'-actions > .gslider-product-carousel-quick-view-button';
		const css = buildCardStyles( attributes, W );
		const [ desktop, tablet, mobile ] = [
			'(min-width: 1025px)',
			'(min-width: 768px)',
			'(max-width: 767px)',
		].map( ( media ) => css.split( media )[ 1 ].split( '@media' )[ 0 ] );

		expect( desktop ).toContain( TEXT_BUTTON );
		expect( tablet ).toContain( TEXT_BUTTON );
		expect( mobile ).not.toContain( TEXT_BUTTON );
		expect(
			buildCardStyles( { ...attributes, quickViewStyle: 'text' }, W )
		).not.toContain( TEXT_BUTTON );
		// With the image on everywhere no rule is needed.
		expect(
			buildCardStyles( { quickViewStyle: 'icon' }, W )
		).not.toContain( TEXT_BUTTON );
	} );

	it( 'adds no rule for a part shown on every device', () => {
		const css = buildCardStyles(
			{ showQuickView: { Desktop: true, Tablet: true, Mobile: true } },
			W
		);
		expect( css ).not.toContain( 'quick-view-button' );
		expect( css ).not.toContain( '@media' );
	} );

	it( 'gives the buttons row the colour of the card text in every preset', () => {
		const ACTIONS = `${ W } .gslider-product-carousel-card .gslider-product-carousel-actions`;
		Object.values( presetStyles ).forEach( ( styles ) => {
			expect( buildCardStyles( styles, W ) ).toContain(
				`${ ACTIONS } { color: ${ styles.productMetaColor }; }`
			);
		} );
		// No colour set: no rule, so the theme decides.
		expect( buildCardStyles( { productMetaColor: '' }, W ) ).not.toContain(
			ACTIONS
		);
	} );

	it( 'gives the dots of a shortened name the colour of the name', () => {
		const NAME = `${ W } .gslider-product-carousel-name.is-clamped`;
		expect(
			buildCardStyles( { productNameColor: '#f1ece0' }, W )
		).toContain( `${ NAME } { color: #f1ece0; }` );
		// The theme's heading colour stays.
		[ 'inherit', '' ].forEach( ( productNameColor ) =>
			expect( buildCardStyles( { productNameColor }, W ) ).not.toContain(
				NAME
			)
		);
	} );

	it( 'gives the cards their own colours in turn only when asked', () => {
		const colors = {
			productCardNormalClassicColor: '#ffffff',
			productCardHoverClassicColor: '#eeeeee',
			cardColorOne: '#ffd9d2',
			cardColorTwo: '',
			cardColorThree: '#ffe9a8',
		};
		const card = `${ W } .gslider-product-carousel-card`;
		const css = buildCardStyles( { ...colors, cardColors: true }, W );
		expect( css ).toContain(
			`${ card }.is-color-1 { background: #ffd9d2; }`
		);
		expect( css ).toContain(
			`${ card }.is-color-3 { background: #ffe9a8; }`
		);
		expect( css ).not.toContain( 'is-color-2' );
		// A hover background still wins.
		expect( css.indexOf( 'is-color-3' ) ).toBeLessThan(
			css.indexOf( '#eeeeee' )
		);
		expect( buildCardStyles( colors, W ) ).not.toContain( 'is-color' );
	} );

	it( 'gives the sale price its own colour only when asked', () => {
		const css = buildCardStyles( { productSalePriceColor: '#c92420' }, W );
		expect( css ).toContain(
			`${ W } .gslider-product-carousel-price ins { color: #c92420; }`
		);
		expect( buildCardStyles( { ...baseStyles }, W ) ).not.toContain(
			'-price ins'
		);
	} );
} );
