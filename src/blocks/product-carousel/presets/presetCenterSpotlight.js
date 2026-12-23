import { __ } from '@wordpress/i18n';
import { classicCardStyles, allDevices } from './presetClassicCard';

/**
 * Center Spotlight: the Classic Card look in a centred coverflow. The
 * product in the middle faces the visitor at full size; the products beside
 * it turn away and step back, so they look smaller.
 *
 * It starts from the Classic Card values, so it sets every key of the shared
 * preset key set, and changes only the layout keys. It uses the shared
 * coverflow effect with centred slides. Phones show one product at a time,
 * which turns away as the next one comes in: at that width the turned
 * neighbours would be too narrow to see.
 */
export const centerSpotlightStyles = {
	...classicCardStyles,
	presetStyle: 'center-spotlight',
	carouselEffect: 'coverflow',
	centeredSlides: true,
	carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 1 },
	peekNextProduct: allDevices( false ),
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
};

/**
 * Picker thumbnail: a large card in the middle between two smaller cards
 * that turn away from it.
 *
 * @return {Element} SVG.
 */
const CenterSpotlightPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M6 22 L30 16 L30 70 L6 64 Z" fill="#ffffff" stroke="#cbd5e1" />
		<path d="M10 26 L26 22 L26 40 L10 42 Z" fill="#e2e8f0" />
		<path
			d="M114 22 L90 16 L90 70 L114 64 Z"
			fill="#ffffff"
			stroke="#cbd5e1"
		/>
		<path d="M110 26 L94 22 L94 40 L110 42 Z" fill="#e2e8f0" />
		<rect
			x="36"
			y="8"
			width="48"
			height="70"
			rx="4"
			fill="#ffffff"
			stroke="#94a3b8"
		/>
		<rect x="40" y="12" width="40" height="34" rx="2" fill="#e2e8f0" />
		<rect x="40" y="50" width="30" height="4" rx="2" fill="#111c2d" />
		<rect x="40" y="58" width="16" height="3" rx="1.5" fill="#50575e" />
		<rect x="40" y="66" width="24" height="7" rx="3" fill="#111c2d" />
		<circle cx="55" cy="85" r="1.5" fill="#111c2d" />
		<circle cx="60" cy="85" r="1.5" fill="#94a3b8" />
		<circle cx="65" cy="85" r="1.5" fill="#94a3b8" />
	</svg>
);

const presetCenterSpotlight = {
	value: 'center-spotlight',
	label: __( 'Center Spotlight', 'gslider-blocks' ),
	description: __(
		'Classic cards in a centred coverflow: the product in the middle faces you at full size and the ones beside it turn away and step back.',
		'gslider-blocks'
	),
	preview: <CenterSpotlightPreview />,
	styles: centerSpotlightStyles,
	attributes: Object.entries( centerSpotlightStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetCenterSpotlight;
