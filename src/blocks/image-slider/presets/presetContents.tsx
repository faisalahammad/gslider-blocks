import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

// One line along the top, in the color of the text, and room below it.
const topLine = { ...box( '0' ), top: '1' };
const topRoom = { ...box( '0' ), top: '20' };

/**
 * A large list of names, and the picture beside it follows. On a phone the
 * picture stands above the list and moves sideways, so that a finger scrolls the
 * page. What no setting can say is in `styles/_preset-contents.scss`.
 */
export const contentsStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'contents',

	carouselDirection: 'vertical',
	carouselVerticalDevices: { Desktop: true, Tablet: true, Mobile: false },
	carouselVerticalHeight: { Desktop: '580', Tablet: '460', Mobile: '' },
	infiniteLoop: false,
	speed: allDevices( 650 ),

	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '1/1' },
	imageFit: allDevices( 'cover' ),

	// The names are read from the captions.
	showCaption: allDevices( true ),

	showNavigation: allDevices( false ),
	paginationType: 'names',
	paginationOutsideOffset: allDevices( '0' ),
	paginationFractionFontSize: { Desktop: '50', Tablet: '34', Mobile: '27' },
	paginationFractionFontWeight: '500',
	paginationFractionLineHeight: { Desktop: '54', Tablet: '37', Mobile: '31' },
	paginationFractionLetterSpacing: {
		Desktop: '-1.8',
		Tablet: '-1.2',
		Mobile: '-0.7',
	},

	globalBorder: 'solid',
	globalBorderDesktop: topLine,
	globalBorderTablet: topLine,
	globalBorderMobile: topLine,
	globalPaddingDesktop: topRoom,
	globalPaddingTablet: topRoom,
	globalPaddingMobile: topRoom,
};

/**
 * Picker thumbnail: five short lines of text, the second one dark and moved in,
 * beside a tall picture.
 *
 * @return SVG.
 */
const ContentsPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M8 11.5h104" stroke="#1e1e1e" />
		<g fill="#b4b9c0">
			<path d="M8 21h2v2H8zM8 45h2v2H8zM8 57h2v2H8zM8 69h2v2H8z" />
			<rect x="14" y="19" width="36" height="6" rx="1" />
			<rect x="14" y="43" width="30" height="6" rx="1" />
			<rect x="14" y="55" width="40" height="6" rx="1" />
			<rect x="14" y="67" width="26" height="6" rx="1" />
		</g>
		<path d="M13 33h2v2h-2z" fill="#1e1e1e" />
		<rect x="19" y="31" width="36" height="6" rx="1" fill="#1e1e1e" />
		<path d="M68 18h44v60H68z" fill="#c5ccd5" />
		<path d="M68 78V60l14-16 12 14 7-8 11 12v16z" fill="#98a2af" />
	</svg>
);

const presetContents: Preset = {
	value: 'contents',
	label: __( 'Contents', 'gslider-blocks' ),
	description: __(
		'A large list of names. The picture beside it follows.',
		'gslider-blocks'
	),
	preview: <ContentsPreview />,
	styles: contentsStyles,
	attributes: presetAttributes( contentsStyles ),
};

export default presetContents;
