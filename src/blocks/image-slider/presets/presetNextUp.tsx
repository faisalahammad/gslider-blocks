import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const corners = box( '28' );

/**
 * One big picture, and the next one small in its corner. The transition
 * "corner" shows that one, with its ring. What no setting can say is in
 * `styles/_preset-next-up.scss`.
 */
export const nextUpStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'next-up',

	carouselEffect: 'creative',
	textEntrance: 'rise',
	creativeTransitionStyle: 'corner',
	speed: allDevices( 850 ),

	layoutHeight: { Desktop: '640', Tablet: '540', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '2/3' },
	imageFit: allDevices( 'cover' ),
	imageBorderRadiusDesktop: corners,
	imageBorderRadiusTablet: corners,
	imageBorderRadiusMobile: box( '22' ),
	// Seen where the text is below or beside the picture.
	imageNormalClassicColor: '#080a0c',

	// Big capitals at the top. The room below them is that of the fade.
	showCaption: allDevices( true ),
	imageCaptionColor: '#ffffff',
	imageCaptionNormalBackgroundType: 'gradient',
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionNormalGradientColor:
		'linear-gradient(180deg, #080a0ccc 0%, #080a0c94 55%, #080a0c00 100%)',
	imageCaptionFontSize: { Desktop: '48', Tablet: '40', Mobile: '30' },
	imageCaptionFontWeight: '800',
	imageCaptionTextTransform: 'uppercase',
	imageCaptionLineHeight: { Desktop: '50', Tablet: '42', Mobile: '32' },
	imageCaptionLetterSpacing: {
		Desktop: '-1.2',
		Tablet: '-1',
		Mobile: '-0.6',
	},
	imageCaptionPaddingDesktop: {
		top: '46',
		bottom: '190',
		left: '48',
		right: '48',
	},
	imageCaptionPaddingTablet: {
		top: '34',
		bottom: '160',
		left: '34',
		right: '34',
	},
	imageCaptionPaddingMobile: {
		top: '24',
		bottom: '150',
		left: '22',
		right: '22',
	},

	imageButtonFontSize: allDevices( '16' ),
	imageButtonFontWeight: '700',
	imageButtonLineHeight: allDevices( '24' ),
	imageButtonLetterSpacing: allDevices( '0' ),

	navigationArrowPosition: 'bottom-left',
	navigationArrowPositionLeftOffset: {
		Desktop: '44',
		Tablet: '32',
		Mobile: '18',
	},
	navigationArrowPositionLeftOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionBottomOffset: {
		Desktop: '40',
		Tablet: '30',
		Mobile: '20',
	},
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	// Room for them, if somebody puts them outside.
	navigationArrowPositionOutsidePadding: {
		Desktop: '120',
		Tablet: '110',
		Mobile: '92',
	},
	navigationArrowGap: { Desktop: '10', Tablet: '10', Mobile: '8' },
	navigationArrowWidth: { Desktop: '56', Tablet: '56', Mobile: '48' },
	navigationArrowHeight: { Desktop: '56', Tablet: '56', Mobile: '48' },
	navigationArrowColor: '#111111',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#ffdf4f',

	showPagination: { Desktop: true, Tablet: true, Mobile: false },
	paginationType: 'fraction',
	paginationPositionType: 'inside',
	paginationNormalDotsBgColor: '#111111',
	paginationActiveDotsBgColor: '#111111',
	paginationFractionColor: '#111111',
	paginationFractionFontSize: allDevices( '16' ),
	paginationFractionFontWeight: '700',
};

/**
 * Picker thumbnail: a dark picture with two thick lines of text, the arrows, and
 * a small light picture with a ring.
 *
 * @return SVG.
 */
const NextUpPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="12" width="104" height="66" rx="6" fill="#3a4048" />
		<g fill="#fff">
			<rect x="15" y="19" width="50" height="8" rx="1.5" />
			<rect x="15" y="30" width="34" height="8" rx="1.5" />
			<circle cx="19" cy="69" r="4" />
			<circle cx="29.5" cy="69" r="4" />
		</g>
		<rect
			x="76"
			y="53"
			width="30"
			height="19"
			rx="3.5"
			fill="#c5ccd5"
			stroke="#fff"
			strokeWidth="2"
		/>
	</svg>
);

const presetNextUp: Preset = {
	value: 'next-up',
	label: __( 'Next Up', 'gslider-blocks' ),
	description: __(
		'A big poster with the next picture waiting in the corner. Press it and it grows.',
		'gslider-blocks'
	),
	preview: <NextUpPreview />,
	styles: nextUpStyles,
	attributes: presetAttributes( nextUpStyles ),
};

export default presetNextUp;
