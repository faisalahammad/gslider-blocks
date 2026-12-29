import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of the frame. */
const corners = box( '16' );

/**
 * The look of a new block. What no setting can say is in
 * `styles/_preset-slider-classic.scss`.
 */
const classicStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'slider',
	presetLayout: 'classic',

	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,

	handleSize: allDevices( '44' ),
	dividerWidth: allDevices( '2' ),
	hintOnView: true,

	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '13' ),
	labelFontWeight: '600',
};

/**
 * A figure as in print: only a line on the picture, and the words below it.
 * What no setting can say is in `styles/_preset-slider-editorial.scss`.
 */
const editorialStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'slider',
	presetLayout: 'editorial',

	moveOn: 'hover',
	hoverReturn: true,
	startPosition: { Desktop: 54, Tablet: '', Mobile: '' },
	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },

	handleShape: 'bar',
	handleSize: allDevices( '40' ),
	dividerWidth: allDevices( '1' ),
	dividerColor: '#ffffff',

	labelFontSize: allDevices( '12' ),
	labelFontWeight: '700',
	labelTextTransform: 'uppercase',
	labelLetterSpacing: allDevices( '1.4' ),
	captionFontSize: allDevices( '15' ),
};

/**
 * Picker thumbnail: one picture in two tones, with the divider and its handle in
 * the middle and a label in each lower corner.
 *
 * @return SVG.
 */
const SliderPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="12" width="104" height="66" rx="3" fill="#dfe4ea" />
		<path d="M8 66l30-26 22 18v20H11a3 3 0 0 1-3-3z" fill="#b4bcc7" />
		<path d="M60 12h49a3 3 0 0 1 3 3v60a3 3 0 0 1-3 3H60z" fill="#a9c7e8" />
		<path d="M60 58l20-24 32 30v11a3 3 0 0 1-3 3H60z" fill="#5f8fc4" />
		<path d="M60 12v66" stroke="#ffffff" strokeWidth="2" />
		<circle cx="60" cy="45" r="9" fill="#ffffff" />
		<path
			d="M57 41.5L53.5 45l3.5 3.5M63 41.5l3.5 3.5-3.5 3.5"
			stroke="#333333"
			strokeWidth="1.5"
		/>
		<rect x="13" y="67" width="18" height="6" rx="3" fill="#15171a" />
		<rect x="89" y="67" width="18" height="6" rx="3" fill="#15171a" />
	</svg>
);

const presetSlider: Preset = {
	value: 'slider',
	label: __( 'Slider', 'gslider-blocks' ),
	description: __(
		'The two images on top of each other, with a divider the visitor moves: the look of a new block.',
		'gslider-blocks'
	),
	preview: <SliderPreview />,
	isDefault: true,
	layouts: [
		{
			value: 'classic',
			label: __( 'Classic', 'gslider-blocks' ),
			styles: classicStyles,
		},
		{
			value: 'editorial',
			label: __( 'Editorial', 'gslider-blocks' ),
			styles: editorialStyles,
		},
	],
	styles: classicStyles,
	attributes: presetAttributes( classicStyles ),
};

export default presetSlider;
