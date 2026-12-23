import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices, box } from './presetClassicCard';

/**
 * Product Hero: one product per slide, changing with a fade. A large image
 * with the name, the rating, the price, the short description and a large
 * add to cart button beside it; on phones the text sits below the image.
 * Autoplay stays off, ready to switch on in the carousel settings.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The fade needs one product per view on every device (the
 * carousel keeps it to that case). Colours stay Classic Card's: the name is
 * 17:1 and the description #50575e 7.4:1 on white, the button white on
 * #111c2d 17:1.
 */
export const productHeroStyles = {
	...classicCardStyles,
	presetStyle: 'product-hero',
	carouselEffect: 'fade',
	carouselPerColumn: allDevices( 1 ),
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: allDevices( 24 ),
	contentPosition: { Desktop: 'right', Tablet: 'right', Mobile: 'below' },

	showProductDescription: allDevices( true ),

	productCardPaddingDesktop: box( '24' ),
	productCardPaddingTablet: box( '20' ),
	productCardPaddingMobile: box( '16' ),

	productNameFontSize: { Desktop: '28', Tablet: '24', Mobile: '20' },
	productNameFontWeight: '700',
	productNameLineHeight: { Desktop: '36', Tablet: '32', Mobile: '28' },
	productPriceFontSize: { Desktop: '20', Tablet: '20', Mobile: '18' },
	productDescriptionFontSize: { Desktop: '16', Tablet: '16', Mobile: '15' },
	productDescriptionLineHeight: { Desktop: '24', Tablet: '24', Mobile: '22' },
	productDescriptionColor: '#50575e',

	productButtonFontSize: allDevices( '16' ),
	productButtonPaddingDesktop: {
		top: '14',
		right: '28',
		bottom: '14',
		left: '28',
	},
};

/**
 * Picker thumbnail: one large card with the image on the left, a large name,
 * text lines and a large button on the right, and bullets under it.
 *
 * @return {Element} SVG.
 */
const ProductHeroPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="4"
			y="6"
			width="112"
			height="70"
			rx="4"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<rect x="9" y="11" width="46" height="60" rx="2" fill="#e2e8f0" />
		<rect x="61" y="14" width="48" height="6" rx="3" fill="#111c2d" />
		<rect x="61" y="25" width="22" height="4" rx="2" fill="#111c2d" />
		<rect x="61" y="34" width="48" height="2.5" rx="1.25" fill="#50575e" />
		<rect x="61" y="40" width="40" height="2.5" rx="1.25" fill="#50575e" />
		<rect x="61" y="54" width="36" height="11" rx="3" fill="#111c2d" />
		<circle cx="55" cy="84" r="1.5" fill="#111c2d" />
		<circle cx="60" cy="84" r="1.5" fill="#94a3b8" />
		<circle cx="65" cy="84" r="1.5" fill="#94a3b8" />
	</svg>
);

const presetProductHero = {
	value: 'product-hero',
	label: __( 'Product Hero', 'gslider-blocks' ),
	description: __(
		'One product per slide with a fade: a large image beside the name, price, short description and a large buy button. Autoplay is ready to switch on.',
		'gslider-blocks'
	),
	preview: <ProductHeroPreview />,
	styles: productHeroStyles,
	attributes: Object.entries( productHeroStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetProductHero;
