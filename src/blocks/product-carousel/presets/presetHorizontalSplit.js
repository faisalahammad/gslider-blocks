import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Horizontal Split: wide white cards with the image on the left and the
 * name, rating, price, short description and add to cart button on the
 * right; on phones the content sits below the image. The sides mirror on
 * right-to-left sites.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. It uses the content position "right" on desktops and
 * tablets and turns the short description on: #50575e on white is 7.4:1.
 * One card per view: two side by side leave the image and the text too
 * narrow in a theme's content column; a shop with a wide layout can raise
 * the columns.
 */
export const horizontalSplitStyles = {
	...classicCardStyles,
	presetStyle: 'horizontal-split',
	contentPosition: { Desktop: 'right', Tablet: 'right', Mobile: 'below' },
	carouselPerColumn: allDevices( 1 ),
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },

	showProductDescription: allDevices( true ),
	productDescriptionFontSize: allDevices( '14' ),
	productDescriptionLineHeight: allDevices( '21' ),
	productDescriptionColor: '#50575e',
};

/**
 * Picker thumbnail: a wide card with the image on the left and text lines
 * and a button on the right.
 *
 * @return {Element} SVG.
 */
const HorizontalSplitPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="6"
			y="14"
			width="108"
			height="62"
			rx="4"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<rect x="11" y="19" width="40" height="52" rx="2" fill="#e2e8f0" />
		<rect x="57" y="22" width="44" height="4" rx="2" fill="#111c2d" />
		<rect x="57" y="30" width="20" height="3" rx="1.5" fill="#b45309" />
		<rect x="57" y="37" width="18" height="3" rx="1.5" fill="#111c2d" />
		<rect x="57" y="44" width="50" height="2" rx="1" fill="#50575e" />
		<rect x="57" y="49" width="42" height="2" rx="1" fill="#50575e" />
		<rect x="57" y="60" width="26" height="8" rx="3" fill="#111c2d" />
	</svg>
);

const presetHorizontalSplit = {
	value: 'horizontal-split',
	label: __( 'Horizontal Split', 'gslider-blocks' ),
	description: __(
		'Wide cards with the image on one side and the name, rating, price, short description and button on the other; on phones the text sits below the image.',
		'gslider-blocks'
	),
	preview: <HorizontalSplitPreview />,
	styles: horizontalSplitStyles,
	attributes: Object.entries( horizontalSplitStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetHorizontalSplit;
