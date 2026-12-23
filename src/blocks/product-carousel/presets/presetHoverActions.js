import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Hover Actions: Classic cards whose image swaps to the second gallery image
 * on hover and keyboard focus, with the add to cart and quick view buttons
 * over the bottom of the image. On touch screens the buttons always show.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set. The buttons sit on a panel in the card colour that fades
 * in from the photo, so they keep their contrast on any photo: the button is
 * white on #111c2d (17:1), the quick view outline #111c2d on white (17:1).
 */
export const hoverActionsStyles = {
	...classicCardStyles,
	presetStyle: 'hover-actions',
	actionsOverImage: allDevices( true ),
	actionsFullWidth: allDevices( false ),
	imageHoverEffect: 'fade',
	showQuickView: allDevices( true ),
};

/**
 * Picker thumbnail: two cards; the first is hovered, with its second image
 * showing and two buttons over the bottom of the image.
 *
 * @return {Element} SVG.
 */
const HoverActionsPreview = () => (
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
					y="6"
					width="48"
					height="78"
					rx="4"
					fill="#ffffff"
					stroke={ index ? '#cbd5e1' : '#94a3b8' }
				/>
				<rect
					x={ x + 4 }
					y="10"
					width="40"
					height="44"
					rx="2"
					fill={ index ? '#e2e8f0' : '#cbd5e1' }
				/>
				<rect
					x={ x + 4 }
					y="60"
					width="32"
					height="4"
					rx="2"
					fill="#111c2d"
				/>
				<rect
					x={ x + 4 }
					y="68"
					width="18"
					height="3"
					rx="1.5"
					fill="#50575e"
				/>
			</g>
		) ) }
		<rect
			x="12"
			y="42"
			width="40"
			height="12"
			fill="#ffffff"
			opacity="0.92"
		/>
		<rect x="14" y="44" width="18" height="8" rx="2" fill="#111c2d" />
		<rect
			x="34"
			y="44"
			width="16"
			height="8"
			rx="2"
			fill="#ffffff"
			stroke="#111c2d"
			strokeWidth="0.8"
		/>
	</svg>
);

const presetHoverActions = {
	value: 'hover-actions',
	label: __( 'Hover Actions', 'gslider-blocks' ),
	description: __(
		'On hover or keyboard focus the image swaps to the second gallery image and the add to cart and quick view buttons appear over it; touch screens always show them.',
		'gslider-blocks'
	),
	preview: <HoverActionsPreview />,
	styles: hoverActionsStyles,
	attributes: Object.entries( hoverActionsStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetHoverActions;
