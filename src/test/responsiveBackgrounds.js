/**
 * Backgrounds on tablets and phones, in the style code of every block.
 */
jest.mock(
	'@Carousel/attributes/carouselAttributes',
	() => jest.requireActual( '../carousel/attributes/carouselAttributes' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/attributes/globalAttributes',
	() => jest.requireActual( '../carousel/attributes/globalAttributes' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/carouselEffect',
	() => jest.requireActual( '../carousel/carouselEffect' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/styling/buildCardHoverStyles',
	() => jest.requireActual( '../carousel/styling/buildCardHoverStyles' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/styling/buildNavPaginationStyles',
	() => jest.requireActual( '../carousel/styling/buildNavPaginationStyles' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/styling/styleHelpers',
	() => jest.requireActual( '../carousel/styling/styleHelpers' ),
	{ virtual: true }
);
jest.mock(
	'@Carousel/styling/verticalHeight',
	() => jest.requireActual( '../carousel/styling/verticalHeight' ),
	{ virtual: true }
);
jest.mock(
	'@Components/animation-control/animation-attributes',
	() =>
		jest.requireActual(
			'../components/animation-control/animation-attributes'
		),
	{ virtual: true }
);
jest.mock(
	'@Components/query-settings-panel/query-attributes',
	() =>
		jest.requireActual(
			'../components/query-settings-panel/query-attributes'
		),
	{ virtual: true }
);

/** The attribute prefix of each block's background. */
const BLOCKS = {
	base: 'global',
	'before-after': 'global',
	'flexi-content': 'global',
	'flexi-content-item': 'sliderItem',
	'image-slider': 'global',
	'logo-carousel': 'global',
	'news-ticker': 'global',
	'post-carousel': 'global',
	'product-carousel': 'global',
	testimonial: 'global',
};

const load = ( block ) => {
	const attributes = require( `../blocks/${ block }/attributes` ).default;
	const generate = require( `../blocks/${ block }/styling` ).default;
	const defaults = Object.fromEntries(
		Object.entries( attributes ).map( ( [ key, value ] ) => [
			key,
			value.default,
		] )
	);
	return ( changes ) =>
		generate( { ...defaults, blockId: 'gslider-test', ...changes } );
};

const count = ( css, text ) => css.split( text ).length - 1;

/** These two write a hover background for desktop only. */
const DESKTOP_HOVER = [ 'news-ticker', 'product-carousel' ];

const cases = Object.entries( BLOCKS ).flatMap( ( [ block, prefix ] ) =>
	[ 'Normal', 'Hover' ]
		.filter(
			( state ) => state === 'Normal' || ! DESKTOP_HOVER.includes( block )
		)
		.map( ( state ) => [ block, state, prefix ] )
);

describe.each( cases )(
	'%s %s background on small screens',
	( block, state, prefix ) => {
		const css = load( block );
		const color = { [ `${ prefix }${ state }ClassicColor` ]: '#abcdef' };
		const images = ( value ) => ( {
			[ `${ prefix }${ state }BackgroundImageUrl` ]: {
				Desktop: '',
				Tablet: '',
				Mobile: '',
				...value,
			},
		} );

		// `background` also sets the image, `background-color` leaves it alone.
		it.each( [
			[ 'the desktop image', { Desktop: 'desktop.jpg' }, 1, 2 ],
			[ 'the tablet image on phones', { Tablet: 'tablet.jpg' }, 2, 1 ],
			[ 'the plain color without an image', {}, 3, 0 ],
		] )( 'keeps %s', ( name, image, all, colorOnly ) => {
			const result = css( { ...color, ...images( image ) } );
			expect( count( result, 'background: #abcdef;' ) ).toBe( all );
			expect( count( result, 'background-color: #abcdef;' ) ).toBe(
				colorOnly
			);
			for ( const url of Object.values( image ) ) {
				expect(
					count( result, `background-image: url(${ url });` )
				).toBe( 1 );
			}

			// The image comes with the last color that resets the background.
			const last = result.lastIndexOf( 'background: #abcdef;' );
			expect(
				result.slice( last ).includes( 'background-image: url(' )
			).toBe( Object.keys( image ).length > 0 );
		} );
	}
);

describe.each( [ 'base', 'testimonial' ] )(
	'%s slide gradient on small screens',
	( block ) => {
		it( 'uses the custom gradient at every width', () => {
			const { sliderItems } = require(
				`../blocks/${ block }/attributes`
			).default;
			const all = load( block )( {
				sliderItems: [
					{
						...sliderItems.default[ 0 ],
						normalItemBackgroundType: 'gradient',
						normalItemGradientColor: 'linear-gradient(red, blue)',
						normalItemCustomGradientSwitcher: true,
						normalItemCustomGradientInputValue:
							'linear-gradient(green, white)',
					},
				],
			} );
			expect(
				count( all, 'background: linear-gradient(green, white);' )
			).toBe( 3 );
			expect( all ).not.toContain( 'linear-gradient(red, blue)' );
		} );
	}
);
