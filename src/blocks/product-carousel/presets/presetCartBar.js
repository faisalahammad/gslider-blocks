import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices, box } from './presetClassicCard';

/**
 * Cart Bar: clean cards that show the image, the name and the price. On
 * hover and keyboard focus a full-width add to cart bar slides up over the
 * bottom of the image and the stars take the place of the price. Touch
 * screens always show the bar, the price and the stars.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The bar is white on #111c2d (17:1), #0a4b78 on hover
 * (8.6:1); it sits on its own colour, so any photo keeps it readable.
 */
export const cartBarStyles = {
	...classicCardStyles,
	presetStyle: 'cart-bar',
	actionsOverImage: allDevices( true ),
	actionsOverImageMotion: 'slide',
	actionsFullWidth: allDevices( true ),
	swapPriceWithRating: true,

	/* A borderless card on a soft shadow. */
	productCardBorder: 'none',
	productCardBorderDesktop: box( '' ),
	productCardBorderRadiusDesktop: box( '16' ),
	productCardPaddingDesktop: box( '12' ),
	productCardBoxShadowCssValue:
		'0 1px 2px rgba(15, 23, 42, 0.06), 0 12px 28px -18px rgba(15, 23, 42, 0.35)',
	productCardBoxShadowHoverCssValue:
		'0 1px 2px rgba(15, 23, 42, 0.06), 0 18px 36px -18px rgba(15, 23, 42, 0.45)',

	/* The bar: square, with room to tap. */
	productButtonPaddingDesktop: {
		top: '12',
		right: '16',
		bottom: '12',
		left: '16',
	},
	productButtonBorderRadiusDesktop: box( '0' ),
};

/**
 * Picker thumbnail: two clean cards; the first is hovered, with the bar over
 * the bottom of its image and the stars in place of the price.
 *
 * @return {Element} SVG.
 */
const CartBarPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ 8, 64 ].map( ( x, index ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="8"
					width="48"
					height="74"
					rx="6"
					fill="#ffffff"
					stroke="#e2e8f0"
				/>
				<rect
					x={ x + 4 }
					y="12"
					width="40"
					height="44"
					rx="2"
					fill="#e2e8f0"
				/>
				<rect
					x={ x + 4 }
					y="61"
					width="30"
					height="4"
					rx="2"
					fill="#111c2d"
				/>
				<rect
					x={ x + 4 }
					y="70"
					width={ index ? 16 : 22 }
					height="4"
					rx="2"
					fill={ index ? '#111c2d' : '#b45309' }
				/>
			</g>
		) ) }
		<rect x="12" y="46" width="40" height="10" fill="#111c2d" />
		<rect x="24" y="50" width="16" height="2" rx="1" fill="#ffffff" />
	</svg>
);

const presetCartBar = {
	value: 'cart-bar',
	label: __( 'Cart Bar', 'gslider-blocks' ),
	description: __(
		'Clean cards with the image, the name and the price. On hover or keyboard focus a full-width add to cart bar slides up over the image and the stars take the place of the price; touch screens always show the bar, the price and the stars.',
		'gslider-blocks'
	),
	preview: <CartBarPreview />,
	styles: cartBarStyles,
	attributes: Object.entries( cartBarStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetCartBar;
