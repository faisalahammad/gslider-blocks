import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const dark = '#16181d';
const white = '#ffffff';
const round = box( '22' );
const room = { top: '10', right: '0', bottom: '10', left: '0' };
const captionPadding = { top: '8', right: '12', bottom: '8', left: '12' };

/**
 * A row of upright pictures that never stops, lower in the middle than at its
 * ends, with one button in the dip. The curve is in
 * `styles/_preset-panorama.scss`. The arrows are for visitors who ask for
 * reduced motion: they get the same row standing still.
 */
export const panoramaStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'panorama',

	carouselMode: 'marquee',
	// A picture is narrower on a phone. With one time it would crawl there.
	marqueeSpeed: { Desktop: 6000, Tablet: 5000, Mobile: 4000 },
	carouselPerColumn: { Desktop: 5.5, Tablet: 4.5, Mobile: 3 },
	carouselPerColumnGap: { Desktop: 6, Tablet: 4, Mobile: 3 },
	showPlayPause: true,

	imageAspectRatio: allDevices( '9/16' ),
	imageFit: allDevices( 'cover' ),

	// For somebody who shows them.
	imageCaptionFontSize: { Desktop: '15', Tablet: '14', Mobile: '13' },
	imageCaptionFontWeight: '600',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	globalPaddingDesktop: room,
	globalPaddingTablet: room,
	globalPaddingMobile: room,

	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionOutsidePadding: allDevices( '56' ),
	navigationArrowGap: allDevices( '10' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: dark,
	navigationArrowNormalClassicColor: white,
	navigationArrowHoverClassicColor: '#eceef1',
	navigationArrowDesktopBorderRadius: round,
	navigationArrowTabletBorderRadius: round,
	navigationArrowMobileBorderRadius: round,

	showPagination: allDevices( false ),
	// For somebody who shows them.
	paginationNormalDotsBgColor: dark,
	paginationActiveDotsBgColor: dark,
	paginationFractionColor: dark,
	paginationProgressbarBGActiveColor: dark,
};

/**
 * Picker thumbnail: a row of upright pictures that is lower in the middle, and
 * a round button with two bars in the dip.
 *
 * @return SVG.
 */
const PanoramaPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M4 8q7 3 14 5v50q-7 2-14 5z" fill="#c9ced6" />
		<path d="M20 13.6q9 2.6 19 3.7v41.4q-10 1.1-19 3.7z" fill="#8f99a8" />
		<path d="M41 17.5q19 2 38 0v41q-19-2-38 0z" fill="#b8c0cc" />
		<path d="m41 49 11-11 9 9 6-5 12 12v4.5q-19-2-38 0z" fill="#6f7a8b" />
		<path d="M81 17.3q10-1.1 19-3.7v48.8q-9-2.6-19-3.7z" fill="#8f99a8" />
		<path d="M102 13q7-2 14-5v60q-7-3-14-5z" fill="#c9ced6" />
		<circle cx="60" cy="72" r="8" fill="#fff" stroke="#c9ced6" />
		<path d="M58 69.5v5M62 69.5v5" stroke="#16181d" strokeWidth="1.5" />
	</svg>
);

const presetPanorama: Preset = {
	value: 'panorama',
	label: __( 'Panorama', 'gslider-blocks' ),
	description: __(
		'A curved row of pictures that never stops, with a button to pause it.',
		'gslider-blocks'
	),
	preview: <PanoramaPreview />,
	styles: panoramaStyles,
	attributes: presetAttributes( panoramaStyles ),
};

export default presetPanorama;
