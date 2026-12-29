import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of the frame. */
const corners = box( '16' );

/** The space in the button. */
const buttonPadding = { top: '8', right: '22', bottom: '8', left: '22' };

/** The look of the labels, which both layouts have. */
const labels = {
	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '13' ),
	labelFontWeight: '600',
};

/**
 * The comparison beside its text, its figures and its button. What no setting
 * can say is in `styles/_preset-case-split.scss`.
 */
const splitStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'case',
	presetLayout: 'split',

	contentLayout: 'split',
	splitMediaWidth: allDevices( '51' ),
	splitGap: { Desktop: '48', Tablet: '32', Mobile: '24' },
	hintOnView: true,

	aspectRatio: { Desktop: '4/3', Tablet: '3/2', Mobile: '4/3' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,

	handleSize: allDevices( '44' ),
	...labels,

	caseTitleFontSize: { Desktop: '36', Tablet: '30', Mobile: '28' },
	caseTitleFontWeight: '700',
	caseTextFontSize: { Desktop: '17', Tablet: '16', Mobile: '16' },
	caseDetailsFontSize: allDevices( '24' ),
	caseDetailsFontWeight: '700',

	caseButtonColor: '#ffffff',
	caseButtonColorHover: '#ffffff',
	caseButtonBackgroundColor: '#2f5cf0',
	caseButtonBackgroundColorHover: '#2047c8',
	caseButtonPaddingDesktop: buttonPadding,
	caseButtonPaddingTablet: buttonPadding,
	caseButtonPaddingMobile: buttonPadding,
};

/**
 * The text over the picture, in a dark layer, and beside it a divider that
 * travels by itself. What no setting can say is in
 * `styles/_preset-case-hero.scss`.
 */
const heroStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'case',
	presetLayout: 'hero',

	contentLayout: 'hero',
	heroContentWidth: { Desktop: '40', Tablet: '60', Mobile: '100' },
	heroOverlayColor: '#06090cbd',
	heroContentPaddingDesktop: box( '36' ),
	heroContentPaddingTablet: box( '28' ),
	heroContentPaddingMobile: box( '20' ),

	startPosition: { Desktop: 73, Tablet: '', Mobile: '' },
	autoSweep: true,
	autoSweepFrom: 56,
	autoSweepTo: 90,
	autoSweepSpeed: allDevices( 6 ),

	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '4/3' },
	handleSize: allDevices( '44' ),
	...labels,

	caseTitleFontSize: { Desktop: '40', Tablet: '36', Mobile: '30' },
	caseTitleFontWeight: '700',
	caseTextFontSize: { Desktop: '17', Tablet: '16', Mobile: '16' },
	caseButtonColor: '#0e1216',
	caseButtonBackgroundColor: '#ffffff',
};

/**
 * Picker thumbnail: a comparison, and beside it a title, two lines of text and
 * a button.
 *
 * @return SVG.
 */
const CasePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="22" width="56" height="46" rx="4" fill="#dfe4ea" />
		<path d="M6 58l18-16 10 9v17H10a4 4 0 0 1-4-4z" fill="#b4bcc7" />
		<path d="M34 22h24a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H34z" fill="#a9c7e8" />
		<path d="M34 54l12-14 16 16v8a4 4 0 0 1-4 4H34z" fill="#5f8fc4" />
		<path d="M34 22v46" stroke="#ffffff" strokeWidth="2" />
		<circle cx="34" cy="45" r="6" fill="#ffffff" />
		<rect x="72" y="26" width="42" height="6" rx="3" fill="#15171a" />
		<rect x="72" y="38" width="38" height="4" rx="2" fill="#b4bcc7" />
		<rect x="72" y="45" width="30" height="4" rx="2" fill="#b4bcc7" />
		<rect x="72" y="55" width="28" height="11" rx="3" fill="#2f5cf0" />
	</svg>
);

const presetCase: Preset = {
	value: 'case',
	label: __( 'Case', 'gslider-blocks' ),
	description: __(
		'One comparison with a title, a text and a button: for a landing page that tells the story of one result.',
		'gslider-blocks'
	),
	preview: <CasePreview />,
	layouts: [
		{
			value: 'split',
			label: __( 'Split', 'gslider-blocks' ),
			styles: splitStyles,
		},
		{
			value: 'hero',
			label: __( 'Hero', 'gslider-blocks' ),
			styles: heroStyles,
		},
	],
	styles: splitStyles,
	attributes: presetAttributes( splitStyles ),
};

export default presetCase;
