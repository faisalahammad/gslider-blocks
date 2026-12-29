import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of the frame. */
const corners = box( '16' );

/**
 * One picture turns into the other by degrees, with a track below it. What no
 * setting can say is in `styles/_preset-fade-track.scss`.
 */
const trackStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'fade',
	presetLayout: 'track',

	compareType: 'fade',
	startPosition: { Desktop: 0, Tablet: '', Mobile: '' },
	hintOnView: true,
	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,

	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '13' ),
	labelFontWeight: '600',
};

/**
 * One picture at a time, with a switch on it. What no setting can say is in
 * `styles/_preset-fade-switch.scss`.
 */
const switchStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'fade',
	presetLayout: 'switch',

	compareType: 'switch',
	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,
	showLabels: false,
};

/**
 * Picker thumbnail: the two pictures on top of each other, and the track with its
 * thumb below them.
 *
 * @return SVG.
 */
const FadePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="8" width="104" height="56" rx="3" fill="#a9c7e8" />
		<path
			d="M8 54l30-24 24 18 20-20 30 26v7a3 3 0 0 1-3 3H8z"
			fill="#5f8fc4"
		/>
		<path
			d="M8 46l24-20 30 24 26-14 24 16v9a3 3 0 0 1-3 3H8z"
			fill="#dfe4ea"
			fillOpacity="0.55"
		/>
		<rect x="13" y="13" width="22" height="6" rx="3" fill="#15171a" />
		<rect x="8" y="75" width="104" height="4" rx="2" fill="#b4bcc7" />
		<rect x="8" y="75" width="66" height="4" rx="2" fill="#15171a" />
		<circle cx="74" cy="77" r="6" fill="#15171a" />
		<circle
			cx="74"
			cy="77"
			r="4.75"
			fill="none"
			stroke="#ffffff"
			strokeWidth="1.5"
		/>
	</svg>
);

const presetFade: Preset = {
	value: 'fade',
	label: __( 'Fade', 'gslider-blocks' ),
	description: __(
		'One image turns into the other, without a divider: for two images taken from the same spot.',
		'gslider-blocks'
	),
	preview: <FadePreview />,
	layouts: [
		{
			value: 'track',
			label: __( 'Track', 'gslider-blocks' ),
			styles: trackStyles,
		},
		{
			value: 'switch',
			label: __( 'Switch', 'gslider-blocks' ),
			styles: switchStyles,
		},
	],
	styles: trackStyles,
	attributes: presetAttributes( trackStyles ),
};

export default presetFade;
