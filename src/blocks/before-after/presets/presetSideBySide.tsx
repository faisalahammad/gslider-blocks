import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of each picture. */
const corners = box( '16' );

/**
 * Two whole pictures next to each other, with an arrow from one to the other.
 * What no setting can say is in `styles/_preset-side-by-side.scss`.
 */
const styles: PresetStyles = {
	...baseStyles,
	presetStyle: 'side-by-side',
	presetLayout: 'standard',

	compareType: 'sideBySide',
	sideGap: { Desktop: 56, Tablet: 40, Mobile: 12 },
	sideStack: false,
	aspectRatio: { Desktop: '4/3', Tablet: '4/3', Mobile: '3/4' },
	showExpandButton: true,
	labelFontSize: allDevices( '13' ),
	labelFontWeight: '700',
	labelTextTransform: 'uppercase',
	labelLetterSpacing: allDevices( '1' ),
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,
};

/**
 * Picker thumbnail: a gray and a blue picture, each below its label.
 *
 * @return SVG.
 */
const SideBySidePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="20" width="22" height="4" rx="2" fill="#15171a" />
		<rect x="71" y="20" width="22" height="4" rx="2" fill="#15171a" />
		<rect x="6" y="30" width="43" height="38" rx="4" fill="#dfe4ea" />
		<path
			d="M6 57l13-13 10 9 9-9 11 12v8a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z"
			fill="#b4bcc7"
		/>
		<rect x="71" y="30" width="43" height="38" rx="4" fill="#a9c7e8" />
		<path
			d="M71 57l13-13 10 9 9-9 11 12v8a4 4 0 0 1-4 4H75a4 4 0 0 1-4-4z"
			fill="#5f8fc4"
		/>
		<path
			d="M54 49h12M61.5 44.5l4.5 4.5-4.5 4.5"
			stroke="#15171a"
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const presetSideBySide: Preset = {
	value: 'side-by-side',
	label: __( 'Side by Side', 'gslider-blocks' ),
	description: __(
		'Both images stand whole next to each other: for medical and legal cases, where nothing may be hidden.',
		'gslider-blocks'
	),
	preview: <SideBySidePreview />,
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

export default presetSideBySide;
