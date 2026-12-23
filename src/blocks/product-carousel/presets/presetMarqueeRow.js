import { __ } from '@wordpress/i18n';
import {
	classicCardStyles,
	allDevices,
	box,
	emptyBox,
} from './presetClassicCard';

/**
 * Marquee Row: compact white cards with the image, the name and the price,
 * moving in a continuous row. The marquee prints its pause button, as every
 * carousel that moves on its own does (WCAG 2.2.2), and pauses on hover.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes the layout keys, the card parts and the card
 * size. Text colours stay Classic Card's: the name is 17:1 on white.
 */
export const marqueeRowStyles = {
	...classicCardStyles,
	presetStyle: 'marquee-row',
	carouselMode: 'marquee',
	marqueeSpeed: 7000,
	carouselPerColumn: { Desktop: 5, Tablet: 3, Mobile: 2 },
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 16, Tablet: 12, Mobile: 12 },

	showSaleBadge: allDevices( false ),
	showAddToCart: allDevices( false ),
	showProductRating: allDevices( false ),

	productCardPaddingDesktop: box( '10' ),
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: box( '8' ),
	productCardBorderRadiusDesktop: box( '8' ),
	productCardBoxShadowHoverCssValue: '',

	productNameFontSize: { Desktop: '14', Tablet: '14', Mobile: '13' },
	productPriceFontSize: { Desktop: '14', Tablet: '14', Mobile: '13' },
};

/**
 * Picker thumbnail: a row of small cards running out of both edges, with
 * the pause button under it.
 *
 * @return {Element} SVG.
 */
const MarqueeRowPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ -10, 16, 42, 68, 94 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="18"
					width="22"
					height="40"
					rx="3"
					fill="#ffffff"
					stroke="#cbd5e1"
				/>
				<rect
					x={ x + 3 }
					y="21"
					width="16"
					height="20"
					rx="2"
					fill="#e2e8f0"
				/>
				<rect
					x={ x + 3 }
					y="45"
					width="14"
					height="3"
					rx="1.5"
					fill="#111c2d"
				/>
				<rect
					x={ x + 3 }
					y="51"
					width="9"
					height="3"
					rx="1.5"
					fill="#50575e"
				/>
			</g>
		) ) }
		<circle cx="60" cy="72" r="6" fill="#111c2d" />
		<rect x="57.5" y="69" width="1.8" height="6" fill="#ffffff" />
		<rect x="60.7" y="69" width="1.8" height="6" fill="#ffffff" />
	</svg>
);

const presetMarqueeRow = {
	value: 'marquee-row',
	label: __( 'Marquee Row', 'gslider-blocks' ),
	description: __(
		'Compact cards with the image, the name and the price in a continuous moving row, with a pause button.',
		'gslider-blocks'
	),
	preview: <MarqueeRowPreview />,
	styles: marqueeRowStyles,
	attributes: Object.entries( marqueeRowStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetMarqueeRow;
