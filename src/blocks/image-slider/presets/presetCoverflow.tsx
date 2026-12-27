import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const white = '#ffffff';
const flat = box( '0' );
const captionPadding = { ...flat, top: '92' };
const roomPadding = { ...flat, top: '46', bottom: '26' };

/**
 * Square covers turned in depth, mirrored in a dark floor. Only the middle one
 * has its title, above a progress line between two arrows. What no setting can
 * say is in `styles/_preset-coverflow.scss`.
 */
export const coverflowStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'coverflow',

	carouselEffect: 'coverflow',
	carouselPerColumn: { Desktop: 3.6, Tablet: 2.7, Mobile: 1.8 },
	centeredSlides: true,
	fillLoop: true,
	speed: allDevices( 600 ),
	autoplayProgressColor: white,

	imageAspectRatio: allDevices( '1/1' ),
	imageFit: allDevices( 'cover' ),

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: { Desktop: '22', Tablet: '22', Mobile: '19' },
	imageCaptionFontWeight: '600',
	imageCaptionLineHeight: { Desktop: '29', Tablet: '29', Mobile: '25' },
	imageCaptionColor: white,
	// None on the floor; on the picture it is the dark one of the block.
	imageCaptionNormalClassicColor: '',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: { ...flat, top: '70' },

	// At both sides of the progress line.
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionBottomOffset: allDevices( '0' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowGap: { Desktop: '250', Tablet: '250', Mobile: '190' },
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: white,
	navigationArrowNormalClassicColor: '',
	navigationArrowColorHover: '#b9c0ff',
	navigationArrowHoverClassicColor: '',

	paginationType: 'progressbar',
	paginationOutsideOffset: allDevices( '0' ),
	paginationProgressbarHeight: allDevices( '3' ),
	paginationProgressbarBGColor: '#ffffff40',
	paginationProgressbarBGActiveColor: white,
	// For somebody who chooses another type.
	paginationFractionColor: white,
	paginationNormalDotsBgColor: white,
	paginationActiveDotsBgColor: white,

	globalNormalBackgroundType: 'gradient',
	globalNormalGradientColor:
		'radial-gradient(ellipse at 50% 38%, #353a63 0%, #14162b 58%, #0b0c18 100%)',
	globalPaddingDesktop: roomPadding,
	globalPaddingTablet: roomPadding,
	globalPaddingMobile: { ...flat, top: '34', bottom: '26' },
};

/**
 * Picker thumbnail: a bright square between two slanted ones at each side, a
 * faint mirror below them, and a thin line at the bottom.
 *
 * @return SVG.
 */
const CoverflowPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#14162b" />
		<path d="M8 27l12 3v20L8 53zM112 27l-12 3v20l12 3z" fill="#5d64a0" />
		<path d="M22 23l18 4v26l-18 4zM98 23l-18 4v26l18 4z" fill="#8790d6" />
		<path d="M43 20h34v36H43z" fill="#e4e7ff" />
		<path d="M43 56V44l10-9 9 9 6-5 9 8v9z" fill="#aab2ee" />
		<path
			d="M43 58h34v8H43zM22 59l18-4v6l-18 4zM98 59l-18-4v6l18 4z"
			fill="#8790d6"
			opacity="0.3"
		/>
		<path d="M46 76h28" stroke="#fff" strokeWidth="1.5" opacity="0.35" />
		<path d="M46 76h10" stroke="#fff" strokeWidth="1.5" />
	</svg>
);

const presetCoverflow: Preset = {
	value: 'coverflow',
	label: __( 'Coverflow', 'gslider-blocks' ),
	description: __(
		'Square covers turned in depth above a shiny floor.',
		'gslider-blocks'
	),
	preview: <CoverflowPreview />,
	styles: coverflowStyles,
	attributes: presetAttributes( coverflowStyles ),
};

export default presetCoverflow;
