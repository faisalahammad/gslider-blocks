/**
 * Adaptive height (see SwiperSettingsBuilder::adaptive_height()): the carousel
 * follows the height of the slides in view, through Swiper's `autoHeight`.
 * Only when it is turned on, Equal Heights is off and the carousel moves
 * sideways; a marquee never gets it.
 */

/**
 * Whether a carousel's attributes ask for adaptive height.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} direction  Resolved carousel direction.
 * @param {string} mode       Carousel mode.
 * @return {boolean} Whether Swiper should follow the slide height.
 */
export const usesAdaptiveHeight = ( attributes, direction, mode ) =>
	Boolean( attributes?.adaptiveHeight ) &&
	attributes?.equalHeight === false &&
	direction !== 'vertical' &&
	mode !== 'marquee';

/**
 * With reduced motion the carousel keeps one height, so the content below it
 * never moves as the slides change.
 *
 * @param {Object}  settings     Swiper settings, changed in place.
 * @param {boolean} reduceMotion Whether reduced motion is set.
 * @return {Object} The settings.
 */
export const applyAdaptiveHeight = ( settings, reduceMotion ) => {
	if ( settings?.autoHeight && reduceMotion ) {
		settings.autoHeight = false;
	}
	return settings;
};

/**
 * Reduced motion turned on while the page is open: the carousel stops
 * following the slides and keeps one height. Turning it off again rebuilds
 * the carousel from its saved settings, adaptive height included.
 *
 * @param {Object} swiper Swiper instance.
 */
export const keepOneHeight = ( swiper ) => {
	if ( ! swiper || swiper.destroyed || ! swiper.params?.autoHeight ) {
		return;
	}
	swiper.params.autoHeight = false;
	swiper.el?.classList.remove( 'swiper-autoheight' );
	if ( swiper.wrapperEl ) {
		swiper.wrapperEl.style.height = '';
	}
	swiper.update();
};
