/**
 * Internal dependencies
 */
import {
	COLOR_SCHEME_KEYS,
	COLOR_SCHEME_STYLES,
	COLOR_SCHEMES,
	currentColorScheme,
} from '../presets/colorSchemes';
import { presetStyles } from '../preset';

/**
 * WCAG contrast ratio of two hex colours.
 *
 * @param {string} a First colour, `#rrggbb`.
 * @param {string} b Second colour, `#rrggbb`.
 * @return {number} Ratio.
 */
const ratio = ( a, b ) => {
	const luminance = ( hex ) => {
		const [ r, g, bl ] = [ 1, 3, 5 ].map( ( i ) => {
			const c = parseInt( hex.slice( i, i + 2 ), 16 ) / 255;
			return c <= 0.03928 ? c / 12.92 : ( ( c + 0.055 ) / 1.055 ) ** 2.4;
		} );
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
	};
	const [ hi, lo ] = [ luminance( a ), luminance( b ) ].sort(
		( x, y ) => y - x
	);
	return ( hi + 0.05 ) / ( lo + 0.05 );
};

/** Text on the card colour: 4.5:1. */
const TEXT = [
	'productNameColor',
	'productNameColorHover',
	'productPriceColor',
	'productRegularPriceColor',
	'productDescriptionColor',
	'termLabelColor',
	'termLabelColorHover',
	'readMoreColor',
	'readMoreColorHover',
	'productMetaColor',
	'productMetaLabelColor',
	'productStockColor',
];

const HEX_SCHEMES = Object.entries( COLOR_SCHEME_STYLES ).filter(
	( [ slug ] ) => slug !== 'theme'
);

describe( 'Product Carousel colour schemes', () => {
	it( 'every scheme sets the same keys', () => {
		Object.values( COLOR_SCHEME_STYLES ).forEach( ( styles ) =>
			expect( Object.keys( styles ).sort() ).toEqual(
				[ ...COLOR_SCHEME_KEYS ].sort()
			)
		);
	} );

	it( 'every scheme key is in every preset, so a preset clears a scheme', () => {
		Object.entries( presetStyles ).forEach( ( [ slug, styles ] ) =>
			COLOR_SCHEME_KEYS.forEach( ( key ) =>
				expect( [ slug, key, key in styles ] ).toEqual( [
					slug,
					key,
					true,
				] )
			)
		);
	} );

	it.each( HEX_SCHEMES )(
		'%s: text 4.5:1, controls 3:1, badges 4.5:1',
		( slug, s ) => {
			const card = s.productCardNormalClassicColor;
			const problems = [];
			const need = ( label, a, b, min ) => {
				if ( ratio( a, b ) < min ) {
					problems.push(
						`${ label } ${ a } on ${ b }: ${ ratio( a, b ).toFixed(
							2
						) }`
					);
				}
			};
			TEXT.forEach( ( key ) => need( key, s[ key ], card, 4.5 ) );
			need(
				'button text',
				s.productButtonColor,
				s.productButtonBackgroundColor,
				4.5
			);
			need(
				'button text on hover',
				s.productButtonColorHover,
				s.productButtonBackgroundColorHover,
				4.5
			);
			need( 'button', s.productButtonBackgroundColor, card, 3 );
			need(
				'button on hover',
				s.productButtonBackgroundColorHover,
				card,
				3
			);
			need( 'stars', s.ratingStarColor, card, 3 );
			need(
				'sale badge',
				s.saleBadgeColor,
				s.saleBadgeBackgroundColor,
				4.5
			);
			need(
				'out-of-stock badge',
				s.outOfStockBadgeColor,
				s.outOfStockBadgeBackgroundColor,
				4.5
			);
			need( 'stock bar', s.stockBarColor, s.stockBarTrackColor, 3 );
			need( 'countdown', s.saleCountdownColor, card, 4.5 );
			need(
				'countdown in its box',
				s.saleCountdownColor,
				s.saleCountdownBoxColor,
				4.5
			);
			expect( problems ).toEqual( [] );
		}
	);

	it( 'the theme scheme uses the theme palette pair', () => {
		const s = COLOR_SCHEME_STYLES.theme;
		expect( s.productCardNormalClassicColor ).toMatch(
			/^var\(--wp--preset--color--base, #ffffff\)$/
		);
		expect( s.productNameColor ).toMatch(
			/^var\(--wp--preset--color--contrast, #111111\)$/
		);
		expect( s.productButtonColor ).toBe( s.productCardNormalClassicColor );
	} );

	it( 'finds the scheme the colours match, and none after a change', () => {
		expect( currentColorScheme( { ...COLOR_SCHEME_STYLES.warm } ) ).toBe(
			'warm'
		);
		expect(
			currentColorScheme( {
				...COLOR_SCHEME_STYLES.warm,
				productNameColor: '#123456',
			} )
		).toBe( '' );
		expect( currentColorScheme( presetStyles[ 'classic-card' ] ) ).toBe(
			'light'
		);
	} );

	it( 'lists the picker schemes with Light first', () => {
		expect( COLOR_SCHEMES.map( ( s ) => s.value ) ).toEqual( [
			'light',
			'dark',
			'warm',
			'cool',
			'high-contrast',
			'theme',
		] );
		expect( COLOR_SCHEMES[ 0 ].isDefault ).toBe( true );
	} );
} );
