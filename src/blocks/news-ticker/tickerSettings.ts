/**
 * Swiper settings of the News Ticker.
 *
 * Mirrors NewsTickerRenderer::build_settings(), which builds the settings of
 * the front end and the REST API; keep the two in step.
 */

import type { Device, PerDevice } from '@Carousel/types';
import type { NewsTickerAttributes } from './types';

const EFFECTS: Array< string | undefined > = [ 'slide', 'fade' ];

const STYLES: Array< string | undefined > = [
	'step',
	'marquee',
	'vertical',
	'typewriter',
];

const BREAKPOINTS: Record< number, Device > = {
	0: 'Mobile',
	768: 'Tablet',
	1025: 'Desktop',
};

/**
 * The effect the ticker changes headlines with; anything unknown slides.
 *
 * @param attributes Block attributes.
 * @return `slide` or `fade`.
 */
export const resolveTickerEffect = (
	attributes: Partial< NewsTickerAttributes > = {}
) =>
	EFFECTS.includes( attributes.tickerEffect )
		? attributes.tickerEffect
		: 'slide';

/**
 * The ticker style; anything unknown is `step`.
 *
 * @param attributes Block attributes.
 * @return `step`, `marquee`, `vertical` or `typewriter`.
 */
export const resolveTickerStyle = (
	attributes: Partial< NewsTickerAttributes > = {}
) =>
	STYLES.includes( attributes.tickerStyle ) ? attributes.tickerStyle : 'step';

/**
 * A responsive whole number, clamped, with a fallback for each device.
 *
 * @param value    Responsive attribute.
 * @param fallback Value for a missing device.
 * @param min      Smallest allowed value.
 * @param max      Largest allowed value.
 * @param device   `Desktop`, `Tablet` or `Mobile`.
 * @return Clamped value.
 */
const responsiveInt = (
	value: PerDevice | undefined,
	fallback: number,
	min: number,
	max: number,
	device: Device
) => {
	const raw = parseInt( value?.[ device ] as string, 10 );
	return Math.max(
		min,
		Math.min( max, Number.isNaN( raw ) ? fallback : raw )
	);
};

/**
 * Build the Swiper settings for a set of block attributes.
 *
 * @param attributes Block attributes.
 * @param postCount  Number of headlines.
 * @return Swiper settings.
 */
const buildTickerSettings = (
	attributes: Partial< NewsTickerAttributes > = {},
	postCount = 0
) => {
	const style = resolveTickerStyle( attributes );
	const perDevice = (
		value: PerDevice | undefined,
		fallback: number,
		min: number,
		max: number
	) =>
		Object.fromEntries(
			( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).map( ( device ) => [
				device,
				responsiveInt( value, fallback, min, max, device ),
			] )
		);
	if ( style === 'typewriter' ) {
		return {
			typeSpeed: perDevice( attributes.typeSpeed, 50, 10, 300 ),
			delay: perDevice( attributes.autoplayDelay, 4000, 1000, 30000 ),
			pauseOnHover: attributes.pauseOnHover !== false,
		};
	}
	if ( style === 'marquee' ) {
		return {
			marqueeSpeed: perDevice( attributes.marqueeSpeed, 60, 10, 400 ),
			pauseOnHover: attributes.pauseOnHover !== false,
		};
	}

	const effect =
		style === 'vertical' ? 'slide' : resolveTickerEffect( attributes );
	const autoplay = attributes.autoplay !== false && postCount > 1;
	const delay = ( device: Device ) =>
		responsiveInt( attributes.autoplayDelay, 4000, 1000, 30000, device );
	const speed = ( device: Device ) =>
		responsiveInt( attributes.speed, 600, 0, 5000, device );

	return {
		effect,
		slidesPerView: 1,
		spaceBetween: 0,
		loop: postCount > 1,
		speed: speed( 'Desktop' ),
		allowTouchMove: attributes.allowTouchMove !== false,
		autoplay: autoplay
			? {
					delay: delay( 'Desktop' ),
					disableOnInteraction: false,
					pauseOnMouseEnter: attributes.pauseOnHover !== false,
			  }
			: false,
		breakpoints: Object.fromEntries(
			Object.entries( BREAKPOINTS ).map( ( [ width, device ] ) => [
				width,
				{
					speed: speed( device ),
					autoplay: autoplay ? { delay: delay( device ) } : false,
				},
			] )
		),
		...( effect === 'fade' ? { fadeEffect: { crossFade: true } } : {} ),
		...( style === 'vertical' ? { direction: 'vertical' } : {} ),
	};
};

export default buildTickerSettings;
