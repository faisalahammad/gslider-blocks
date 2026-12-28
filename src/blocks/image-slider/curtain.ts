/**
 * The effect Curtain, on the page and in the editor.
 *
 * The slides stand in a row as for the effect Slide, and the content of each one
 * moves the other way by a part of its width. So the next picture seems to be
 * drawn over the one before it. Swiper moves the content, also with a finger.
 */
import type { SwiperOptions } from 'swiper/types';

export const CURTAIN = 'curtain';

/** The class that asks for it, on the page and in the editor. */
export const CURTAIN_CLASS = 'is-effect-curtain';

/** The part of a slide by which its content stays behind. */
const STAYS_BEHIND = '72%';

/** Attribute of the content of a slide. Swiper reads it. */
export const curtainContent = { 'data-swiper-parallax': STAYS_BEHIND };

/**
 * The settings of a slider with the curtain. They are not saved. Call it after
 * withSlideEffect(), which gives a slider with several columns the effect Slide.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningCurtain = < Settings extends SwiperOptions >(
	settings: Settings
): Settings =>
	( settings.effect as string | undefined ) === CURTAIN
		? { ...settings, effect: 'slide', parallax: { enabled: true } }
		: settings;

/**
 * Tell Swiper what moves. Call it before the slider starts.
 *
 * @param swiperEl The `.swiper` element.
 */
export const prepareCurtain = ( swiperEl: HTMLElement ) =>
	swiperEl
		.querySelectorAll( '.gslider-image-slider-content-wrapper' )
		.forEach( ( content ) =>
			Object.entries( curtainContent ).forEach( ( [ name, value ] ) =>
				content.setAttribute( name, value )
			)
		);

/**
 * Put the content back in its place. Swiper leaves it moved when the slider ends,
 * and the editor keeps the elements for the next slider. Call it before that one
 * starts.
 *
 * @param swiperEl The `.swiper` element.
 */
export const clearCurtain = ( swiperEl: HTMLElement ) =>
	swiperEl
		.querySelectorAll< HTMLElement >(
			'.gslider-image-slider-content-wrapper'
		)
		.forEach( ( { style } ) => {
			style.removeProperty( 'transform' );
			style.removeProperty( 'transition-duration' );
		} );
