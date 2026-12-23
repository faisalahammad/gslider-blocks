import { __ } from '@wordpress/i18n';

/**
 * Colour schemes: one click sets the colours of the card, its text, the
 * button, the stars and the badges, over any preset. Every scheme sets the
 * same keys, so a scheme applied after another leaves nothing of the first;
 * the keys are part of the shared preset key set, so a preset applied after
 * a scheme leaves nothing of the scheme either. Single colours can still be
 * changed afterwards. test/colorSchemes.js checks every hex scheme for 4.5:1
 * text and 3:1 controls on the card colour, which is also the colour of the
 * panel under content placed over the image.
 */

/**
 * A scheme's values.
 *
 * @param {Object} c                 Colours.
 * @param {string} c.card            Card background.
 * @param {string} c.border          Card border.
 * @param {string} c.borderHover     Card border on hover.
 * @param {string} c.text            Name, price and details.
 * @param {string} c.textHover       Name and links on hover.
 * @param {string} c.muted           Crossed-out price, description, labels, stock.
 * @param {string} c.link            "Read more" link.
 * @param {string} c.button          Button background.
 * @param {string} c.buttonHover     Button background on hover.
 * @param {string} c.buttonText      Button text.
 * @param {string} c.buttonTextHover Button text on hover.
 * @param {string} c.stars           Rating stars.
 * @param {string} c.sale            Sale badge background.
 * @param {string} c.saleText        Sale badge text.
 * @param {string} c.soldOut         Out-of-stock badge background.
 * @param {string} c.soldOutText     Out-of-stock badge text.
 * @param {string} c.bar             Stock bar.
 * @param {string} c.track           Stock bar track.
 * @param {string} c.countdown       Sale countdown text.
 * @param {string} c.countdownBox    Sale countdown boxes.
 * @return {Object} Attribute values.
 */
const scheme = ( c ) => ( {
	productCardNormalBackgroundType: 'classic',
	productCardNormalClassicColor: c.card,
	productCardHoverBackgroundType: 'classic',
	productCardHoverClassicColor: '',
	productCardBorderColor: c.border,
	productCardBorderHoverColor: c.borderHover,
	productNameColor: c.text,
	productNameColorHover: c.textHover,
	productPriceColor: c.text,
	productRegularPriceColor: c.muted,
	productDescriptionColor: c.muted,
	termLabelColor: c.muted,
	termLabelColorHover: c.textHover,
	readMoreColor: c.link,
	readMoreColorHover: c.textHover,
	productMetaColor: c.text,
	productMetaLabelColor: c.muted,
	productStockColor: c.muted,
	productButtonColor: c.buttonText,
	productButtonColorHover: c.buttonTextHover,
	productButtonBackgroundColor: c.button,
	productButtonBackgroundColorHover: c.buttonHover,
	ratingStarColor: c.stars,
	saleBadgeColor: c.saleText,
	saleBadgeBackgroundColor: c.sale,
	outOfStockBadgeColor: c.soldOutText,
	outOfStockBadgeBackgroundColor: c.soldOut,
	stockBarColor: c.bar,
	stockBarTrackColor: c.track,
	saleCountdownColor: c.countdown,
	saleCountdownBoxColor: c.countdownBox,
} );

/** The theme's palette, with fallbacks for themes without one. */
const base = 'var(--wp--preset--color--base, #ffffff)';
const contrast = 'var(--wp--preset--color--contrast, #111111)';

export const COLOR_SCHEME_STYLES = {
	light: scheme( {
		card: '#ffffff',
		border: '#e2e8f0',
		borderHover: '#cbd5e1',
		text: '#111c2d',
		textHover: '#0a4b78',
		muted: '#50575e',
		link: '#0a4b78',
		button: '#111c2d',
		buttonHover: '#0a4b78',
		buttonText: '#ffffff',
		buttonTextHover: '#ffffff',
		stars: '#b45309',
		sale: '#b32d2e',
		saleText: '#ffffff',
		soldOut: '#1e1e1e',
		soldOutText: '#ffffff',
		bar: '#b32d2e',
		track: '#dcdcde',
		countdown: '#b32d2e',
		countdownBox: '#fdf2f2',
	} ),
	dark: scheme( {
		card: '#111c2d',
		border: '#2b3a52',
		borderHover: '#475569',
		text: '#f8fafc',
		textHover: '#bfdbfe',
		muted: '#cbd5e1',
		link: '#93c5fd',
		button: '#f8fafc',
		buttonHover: '#bfdbfe',
		buttonText: '#111c2d',
		buttonTextHover: '#111c2d',
		stars: '#fbbf24',
		sale: '#b32d2e',
		saleText: '#ffffff',
		soldOut: '#f8fafc',
		soldOutText: '#111c2d',
		bar: '#f87171',
		track: '#2b3a52',
		countdown: '#fca5a5',
		countdownBox: '#1f2d44',
	} ),
	warm: scheme( {
		card: '#fffaf3',
		border: '#f1dfc6',
		borderHover: '#e5c9a5',
		text: '#3b2412',
		textHover: '#9a3412',
		muted: '#6b4a2f',
		link: '#9a3412',
		button: '#9a3412',
		buttonHover: '#7c2d12',
		buttonText: '#ffffff',
		buttonTextHover: '#ffffff',
		stars: '#b45309',
		sale: '#b91c1c',
		saleText: '#ffffff',
		soldOut: '#3b2412',
		soldOutText: '#ffffff',
		bar: '#b91c1c',
		track: '#f1dfc6',
		countdown: '#9a3412',
		countdownBox: '#fbe9d7',
	} ),
	cool: scheme( {
		card: '#f5f9ff',
		border: '#d6e4f5',
		borderHover: '#b6cdea',
		text: '#0b2545',
		textHover: '#1d4ed8',
		muted: '#475569',
		link: '#1d4ed8',
		button: '#1d4ed8',
		buttonHover: '#1e3a8a',
		buttonText: '#ffffff',
		buttonTextHover: '#ffffff',
		stars: '#b45309',
		sale: '#b32d2e',
		saleText: '#ffffff',
		soldOut: '#0b2545',
		soldOutText: '#ffffff',
		bar: '#1d4ed8',
		track: '#d6e4f5',
		countdown: '#1e3a8a',
		countdownBox: '#e3edfb',
	} ),
	'high-contrast': scheme( {
		card: '#ffffff',
		border: '#000000',
		borderHover: '#000000',
		text: '#000000',
		textHover: '#000000',
		muted: '#000000',
		link: '#000000',
		button: '#000000',
		buttonHover: '#333333',
		buttonText: '#ffffff',
		buttonTextHover: '#ffffff',
		stars: '#000000',
		sale: '#000000',
		saleText: '#ffffff',
		soldOut: '#000000',
		soldOutText: '#ffffff',
		bar: '#000000',
		track: '#767676',
		countdown: '#000000',
		countdownBox: '#ffffff',
	} ),
	theme: scheme( {
		card: base,
		border: '',
		borderHover: '',
		text: contrast,
		textHover: contrast,
		muted: contrast,
		link: contrast,
		button: contrast,
		buttonHover: contrast,
		buttonText: base,
		buttonTextHover: base,
		stars: contrast,
		sale: contrast,
		saleText: base,
		soldOut: contrast,
		soldOutText: base,
		bar: contrast,
		track: '#dcdcde',
		countdown: contrast,
		countdownBox: '',
	} ),
};

/** The keys every scheme sets. */
export const COLOR_SCHEME_KEYS = Object.keys( COLOR_SCHEME_STYLES.light );

/**
 * Picker swatch: the card colour with lines in the text colours and the
 * button colour.
 *
 * @param {Object} props        Component properties.
 * @param {Object} props.colors Scheme values.
 * @return {Element} SVG.
 */
const Swatch = ( { colors } ) => (
	<svg
		viewBox="0 0 60 40"
		width="60"
		height="40"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="1"
			y="1"
			width="58"
			height="38"
			rx="4"
			fill={ colors.productCardNormalClassicColor }
			stroke={ colors.productCardBorderColor || '#cbd5e1' }
		/>
		<rect
			x="7"
			y="8"
			width="30"
			height="5"
			rx="2.5"
			fill={ colors.productNameColor }
		/>
		<rect
			x="7"
			y="17"
			width="20"
			height="4"
			rx="2"
			fill={ colors.productRegularPriceColor }
		/>
		<rect
			x="7"
			y="26"
			width="24"
			height="8"
			rx="3"
			fill={ colors.productButtonBackgroundColor }
		/>
		<rect
			x="41"
			y="7"
			width="13"
			height="7"
			rx="2"
			fill={ colors.saleBadgeBackgroundColor }
		/>
	</svg>
);

const SCHEME_TEXT = {
	light: [
		__( 'Light', 'gslider-blocks' ),
		__( 'White cards with dark text and a dark button.', 'gslider-blocks' ),
	],
	dark: [
		__( 'Dark', 'gslider-blocks' ),
		__(
			'Dark navy cards with light text and a light button.',
			'gslider-blocks'
		),
	],
	warm: [
		__( 'Warm', 'gslider-blocks' ),
		__(
			'Cream cards with brown text and a rust button.',
			'gslider-blocks'
		),
	],
	cool: [
		__( 'Cool', 'gslider-blocks' ),
		__(
			'Pale blue cards with navy text and a blue button.',
			'gslider-blocks'
		),
	],
	'high-contrast': [
		__( 'High Contrast', 'gslider-blocks' ),
		__(
			'Black on white with black borders, for the strongest contrast.',
			'gslider-blocks'
		),
	],
	theme: [
		__( 'Theme Palette', 'gslider-blocks' ),
		__(
			"The theme's base and contrast colours, so the cards follow the theme and its style variations.",
			'gslider-blocks'
		),
	],
};

/** The schemes for the picker, Light first. */
export const COLOR_SCHEMES = Object.entries( COLOR_SCHEME_STYLES ).map(
	( [ value, styles ] ) => ( {
		value,
		label: SCHEME_TEXT[ value ][ 0 ],
		description: SCHEME_TEXT[ value ][ 1 ],
		isDefault: value === 'light',
		preview: (
			<Swatch
				colors={
					value === 'theme'
						? {
								...styles,
								productCardNormalClassicColor: '#ffffff',
								productNameColor: '#111111',
								productRegularPriceColor: '#111111',
								productButtonBackgroundColor: '#111111',
								saleBadgeBackgroundColor: '#111111',
								productCardBorderColor: '#cbd5e1',
						  }
						: styles
				}
			/>
		),
		attributes: Object.entries( styles ).map( ( [ label, val ] ) => ( {
			label,
			value: val,
		} ) ),
	} )
);

/**
 * The scheme the block's colours match, or an empty string after a colour
 * was changed by hand.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} Scheme slug or ''.
 */
export const currentColorScheme = ( attributes ) =>
	Object.keys( COLOR_SCHEME_STYLES ).find( ( slug ) =>
		COLOR_SCHEME_KEYS.every(
			( key ) =>
				( attributes[ key ] ?? '' ) ===
				COLOR_SCHEME_STYLES[ slug ][ key ]
		)
	) || '';
