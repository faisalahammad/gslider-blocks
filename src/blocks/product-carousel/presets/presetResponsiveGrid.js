import { __ } from '@wordpress/i18n';
import { classicCardStyles } from './presetClassicCard';

/**
 * Responsive Grid: the Classic Card look in a four-column grid on desktops,
 * which becomes a swipeable carousel with bullets on tablets and phones,
 * arrows on tablets as in Post Carousel's Responsive Grid, and part of the
 * next product in view on phones.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes only the layout keys. The grid is the shared
 * "Desktop Grid / Mobile Carousel" mode, which shows the grid from 1025px.
 */
export const responsiveGridStyles = {
	...classicCardStyles,
	presetStyle: 'responsive-grid',
	carouselMode: 'mobile-only',
	desktopGridColumns: 4,
	desktopGridGap: 24,
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
	peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
	showNavigation: { Desktop: true, Tablet: true, Mobile: false },
	showPagination: { Desktop: true, Tablet: true, Mobile: true },
};

/**
 * Picker thumbnail: a row of four white cards over a phone-width carousel
 * with bullets.
 *
 * @return {Element} SVG.
 */
const ResponsiveGridPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ 6, 34, 62, 90 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="6"
					width="24"
					height="40"
					rx="3"
					fill="#ffffff"
					stroke="#cbd5e1"
				/>
				<rect
					x={ x + 3 }
					y="9"
					width="18"
					height="18"
					rx="2"
					fill="#e2e8f0"
				/>
				<rect
					x={ x + 3 }
					y="31"
					width="14"
					height="3"
					rx="1.5"
					fill="#111c2d"
				/>
				<rect
					x={ x + 3 }
					y="38"
					width="18"
					height="4"
					rx="2"
					fill="#111c2d"
				/>
			</g>
		) ) }
		<rect
			x="36"
			y="52"
			width="40"
			height="30"
			rx="3"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<rect
			x="80"
			y="52"
			width="10"
			height="30"
			rx="3"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<circle cx="52" cy="86" r="1.5" fill="#111c2d" />
		<circle cx="57" cy="86" r="1.5" fill="#94a3b8" />
		<circle cx="62" cy="86" r="1.5" fill="#94a3b8" />
	</svg>
);

const presetResponsiveGrid = {
	value: 'responsive-grid',
	label: __( 'Responsive Grid', 'gslider-blocks' ),
	description: __(
		'Classic cards in a grid on desktops that becomes a swipeable carousel with bullets on tablets and phones, and arrows on tablets.',
		'gslider-blocks'
	),
	preview: <ResponsiveGridPreview />,
	styles: responsiveGridStyles,
	attributes: Object.entries( responsiveGridStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetResponsiveGrid;
