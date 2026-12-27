import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const corners = box( '14' );
const captionPadding = box( '0' );

/**
 * A ring of pictures that turns, seen from a little above. The front one has
 * its title below it, between the arrows. No color is set: the text and the
 * arrows take the one of the page. What no setting can say is in
 * `styles/_preset-orbit.scss`.
 */
export const orbitStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'orbit',

	carouselEffect: 'ring',
	carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 1.8 },
	carouselPerColumnGap: { Desktop: 34, Tablet: 26, Mobile: 18 },
	centeredSlides: true,
	fillLoop: true,
	autoplay: true,
	showPlayPause: true,
	pauseOnHover: true,
	autoplayDelay: allDevices( 1400 ),
	speed: allDevices( 1200 ),

	imageAspectRatio: allDevices( '3/4' ),
	imageFit: allDevices( 'cover' ),
	imageBorderRadiusDesktop: corners,
	imageBorderRadiusTablet: corners,
	imageBorderRadiusMobile: corners,

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: { Desktop: '24', Tablet: '22', Mobile: '18' },
	imageCaptionFontWeight: '600',
	imageCaptionLineHeight: { Desktop: '30', Tablet: '28', Mobile: '24' },
	imageCaptionColor: '',
	imageCaptionNormalClassicColor: '',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	// At both sides of the title.
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionBottomOffset: allDevices( '8' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowGap: allDevices( '12' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowColor: '',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '',

	showPagination: allDevices( false ),
};

/**
 * Picker thumbnail: a bright picture in front, one turned away at each side, and
 * the faint back of the ring above them.
 *
 * @return SVG.
 */
const OrbitPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path
			d="M27 12l14-2v24l-14 2zM45 9h14v25H45zM63 9h14v25H63zM81 10l14 2v24l-14-2z"
			fill="#dfe4ea"
		/>
		<path d="M12 18l24 7v38l-24-9zM108 18l-24 7v38l24-9z" fill="#a9b3c0" />
		<rect x="41" y="25" width="38" height="42" rx="2.5" fill="#5b626b" />
		<path
			d="M41 61l12-13 9 9 6-5 11 10v2.5a2.5 2.5 0 0 1-2.5 2.5h-33a2.5 2.5 0 0 1-2.5-2.5z"
			fill="#8b929b"
		/>
		<rect x="48" y="75" width="24" height="3" rx="1.5" fill="#15171a" />
		<g stroke="#8b929b">
			<circle cx="35" cy="76.5" r="4" />
			<circle cx="85" cy="76.5" r="4" />
		</g>
	</svg>
);

const presetOrbit: Preset = {
	value: 'orbit',
	label: __( 'Orbit', 'gslider-blocks' ),
	description: __(
		'A ring of pictures that turns in depth, with the title of the front one.',
		'gslider-blocks'
	),
	preview: <OrbitPreview />,
	styles: orbitStyles,
	attributes: presetAttributes( orbitStyles ),
};

export default presetOrbit;
