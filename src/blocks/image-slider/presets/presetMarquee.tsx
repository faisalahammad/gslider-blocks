import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const green = '#16302c';
const room = { top: '20', right: '0', bottom: '20', left: '0' };

/**
 * A tilted ribbon of pictures that never stops, with one button below it. What
 * no setting can say is in `styles/_preset-marquee.scss`. The arrows are for
 * visitors who ask for reduced motion: they get a still, straight row.
 */
export const marqueeStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'marquee',

	carouselMode: 'marquee',
	carouselAutoWidth: allDevices( true ),
	carouselPerColumnGap: allDevices( 18 ),
	showPlayPause: true,

	layoutHeight: { Desktop: '230', Tablet: '230', Mobile: '160' },
	imageBorderRadiusDesktop: box( '28' ),
	imageBorderRadiusTablet: box( '28' ),
	imageBorderRadiusMobile: box( '20' ),
	globalPaddingDesktop: room,
	globalPaddingTablet: room,
	globalPaddingMobile: room,

	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionOutsidePadding: allDevices( '70' ),
	navigationArrowGap: allDevices( '10' ),
	navigationArrowWidth: allDevices( '64' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: '#ffffff',
	navigationArrowNormalClassicColor: green,
	navigationArrowHoverClassicColor: '#2c564f',
	navigationArrowDesktopBorderRadius: box( '22' ),
	navigationArrowTabletBorderRadius: box( '22' ),
	navigationArrowMobileBorderRadius: box( '22' ),

	showPagination: allDevices( false ),
	// For somebody who shows them.
	paginationNormalDotsBgColor: green,
	paginationActiveDotsBgColor: green,
	paginationFractionColor: green,
	paginationProgressbarBGActiveColor: green,
};

/**
 * Picker thumbnail: a slightly tilted row of rounded pictures that fades out at
 * both ends, and a dark button with two bars below it.
 *
 * @return SVG.
 */
const MarqueePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<g transform="rotate(-4 60 36)">
			<rect x="4" y="19" width="8" height="34" rx="4" fill="#eef1f5" />
			<rect x="16" y="19" width="16" height="34" rx="5" fill="#d9dee6" />
			<rect x="36" y="19" width="42" height="34" rx="5" fill="#b8c0cc" />
			<path
				d="m36 46 11-11 9 9 6-5 16 11a5 5 0 0 1-5 3H41a5 5 0 0 1-5-5z"
				fill="#8f99a8"
			/>
			<rect x="82" y="19" width="20" height="34" rx="5" fill="#d9dee6" />
			<rect x="106" y="19" width="10" height="34" rx="4" fill="#eef1f5" />
		</g>
		<rect x="50" y="66" width="20" height="13" rx="6.5" fill="#16302c" />
		<path d="M58 70v5M62 70v5" stroke="#fff" strokeWidth="1.5" />
	</svg>
);

const presetMarquee: Preset = {
	value: 'marquee',
	label: __( 'Marquee', 'gslider-blocks' ),
	description: __(
		'A tilted ribbon of pictures that never stops, with a button to pause it.',
		'gslider-blocks'
	),
	preview: <MarqueePreview />,
	styles: marqueeStyles,
	attributes: presetAttributes( marqueeStyles ),
};

export default presetMarquee;
