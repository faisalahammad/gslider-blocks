/**
 * Swiper settings of the News Ticker.
 *
 * Mirrors NewsTickerRenderer::build_settings(), which builds the settings of
 * the front end and the REST API; keep the two in step.
 */

const EFFECTS = [ 'slide', 'fade' ];

const STYLES = [ 'step', 'marquee', 'vertical', 'typewriter' ];

const BREAKPOINTS = { 0: 'Mobile', 768: 'Tablet', 1025: 'Desktop' };

/**
 * The effect the ticker changes headlines with; anything unknown slides.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `slide` or `fade`.
 */
export const resolveTickerEffect = ( attributes = {} ) =>
	EFFECTS.includes( attributes.tickerEffect )
		? attributes.tickerEffect
		: 'slide';

/**
 * The ticker style; anything unknown is `step`.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `step`, `marquee`, `vertical` or `typewriter`.
 */
export const resolveTickerStyle = ( attributes = {} ) =>
	STYLES.includes( attributes.tickerStyle ) ? attributes.tickerStyle : 'step';

/**
 * A responsive whole number, clamped, with a fallback for each device.
 *
 * @param {Object} value    Responsive attribute.
 * @param {number} fallback Value for a missing device.
 * @param {number} min      Smallest allowed value.
 * @param {number} max      Largest allowed value.
 * @param {string} device   `Desktop`, `Tablet` or `Mobile`.
 * @return {number} Clamped value.
 */
const responsiveInt = ( value, fallback, min, max, device ) => {
	const raw = parseInt( value?.[ device ], 10 );
	return Math.max(
		min,
		Math.min( max, Number.isNaN( raw ) ? fallback : raw )
	);
};

/**
 * Build the Swiper settings for a set of block attributes.
 *
 * @param {Object} attributes Block attributes.
 * @param {number} postCount  Number of headlines.
 * @return {Object} Swiper settings.
 */
const buildTickerSettings = ( attributes = {}, postCount = 0 ) => {
	const style = resolveTickerStyle( attributes );
	const perDevice = ( value, fallback, min, max ) =>
		Object.fromEntries(
			[ 'Desktop', 'Tablet', 'Mobile' ].map( ( device ) => [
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
	const delay = ( device ) =>
		responsiveInt( attributes.autoplayDelay, 4000, 1000, 30000, device );
	const speed = ( device ) =>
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
