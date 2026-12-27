import { __ } from '@wordpress/i18n';
import { baseStyles, presetAttributes } from './baseStyles';
import { PHONE_SHAPE } from './phoneShape';
import type { Preset, PresetStyles } from './baseStyles';

/** The look of a new slider. */
export const standardStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'standard',
	imageAspectRatio: PHONE_SHAPE,
};

/**
 * Picker thumbnail: one wide picture with an arrow on each side and the dots
 * below.
 *
 * @return SVG.
 */
const StandardPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="10" width="104" height="58" rx="2" fill="#dfe4ea" />
		<path
			d="M8 60l26-22 20 17 22-25 36 32v4a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z"
			fill="#c5ccd5"
		/>
		<circle cx="17" cy="39" r="6" fill="#ffffff" />
		<path
			d="M18.5 36l-3 3 3 3"
			fill="none"
			stroke="#333333"
			strokeWidth="1.5"
		/>
		<circle cx="103" cy="39" r="6" fill="#ffffff" />
		<path
			d="M101.5 36l3 3-3 3"
			fill="none"
			stroke="#333333"
			strokeWidth="1.5"
		/>
		<circle cx="52" cy="79" r="2.5" fill="#15171a" />
		<circle cx="60" cy="79" r="2.5" fill="#a3a9b1" />
		<circle cx="68" cy="79" r="2.5" fill="#a3a9b1" />
	</svg>
);

const presetStandard: Preset = {
	value: 'standard',
	label: __( 'Standard', 'gslider-blocks' ),
	description: __(
		'One picture at a time across the whole width, with arrows on it and dots below: the look of a new slider.',
		'gslider-blocks'
	),
	preview: <StandardPreview />,
	isDefault: true,
	styles: standardStyles,
	attributes: presetAttributes( standardStyles ),
};

export default presetStandard;
