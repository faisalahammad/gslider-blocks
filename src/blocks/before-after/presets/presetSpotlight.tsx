import { __ } from '@wordpress/i18n';
import { baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of the frame. */
const corners = box( '16' );

/**
 * A round lens on the before image, and a button on it for the whole after image.
 * What no setting can say is in `styles/_preset-spotlight.scss`.
 */
const styles: PresetStyles = {
	...baseStyles,
	presetStyle: 'spotlight',
	presetLayout: 'standard',

	compareType: 'spotlight',
	spotlightSize: { Desktop: 240, Tablet: 200, Mobile: 130 },
	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,
};

/**
 * Picker thumbnail: a gray picture, with a lens that shows it in color.
 *
 * @return SVG.
 */
const SpotlightPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="10" width="104" height="70" rx="3" fill="#dfe4ea" />
		<path
			d="M8 62l30-28 24 21 20-22 30 28v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z"
			fill="#b4bcc7"
		/>
		<circle cx="52" cy="45" r="21" fill="#a9c7e8" />
		<path
			d="M31.5 40L38 34l24 21 9.2-10.1A21 21 0 0 1 31 45z"
			fill="#5f8fc4"
		/>
		<circle
			cx="52"
			cy="45"
			r="21"
			fill="none"
			stroke="#15171a"
			strokeWidth="4"
		/>
		<circle
			cx="52"
			cy="45"
			r="21"
			fill="none"
			stroke="#ffffff"
			strokeWidth="2"
		/>
		<rect x="82" y="67" width="25" height="8" rx="4" fill="#15171a" />
	</svg>
);

const presetSpotlight: Preset = {
	value: 'spotlight',
	label: __( 'Spotlight', 'gslider-blocks' ),
	description: __(
		'A round lens shows the other image at one spot: for details, as in restoration and retouching.',
		'gslider-blocks'
	),
	preview: <SpotlightPreview />,
	layouts: [
		{
			value: 'standard',
			label: __( 'Standard', 'gslider-blocks' ),
			styles,
		},
	],
	styles,
	attributes: presetAttributes( styles ),
};

export default presetSpotlight;
