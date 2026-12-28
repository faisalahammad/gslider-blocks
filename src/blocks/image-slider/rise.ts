/**
 * The effect Rise, on the page and in the editor.
 *
 * The slides lie on top of each other and stay where they are. In each one the
 * picture moves up and down inside its frame, so the next picture rises from
 * below and pushes the one before it out. The text changes in its place. Swiper
 * moves the pictures, also with a finger.
 */
import type { Swiper, SwiperOptions } from 'swiper/types';
import announceEnd from './announceEnd';

export const RISE = 'rise';

/** The class that asks for it, on the page and in the editor. */
export const RISE_CLASS = 'is-effect-rise';

/** Swiper reads it: how far a picture moves away from its frame. */
const MOVES = 'data-swiper-parallax-y';

/**
 * The settings of a slider with the effect. They are not saved. Call it after
 * withSlideEffect(), which gives a slider with several columns the effect Slide.
 *
 * @param settings Swiper settings.
 * @return The same object for any other slider.
 */
export const withRunningRise = < Settings extends SwiperOptions >(
	settings: Settings
): Settings =>
	( settings.effect as string | undefined ) === RISE
		? {
				...settings,
				// Without a movement of its own this effect only stacks the slides.
				effect: 'creative',
				creativeEffect: { perspective: false },
				parallax: { enabled: true },
		  }
		: settings;

/**
 * Tell Swiper what moves, or that nothing does any more. Call it before the
 * slider starts.
 *
 * @param swiperEl The `.swiper` element.
 * @param isOn     Whether the slider runs with the effect.
 */
export const prepareRise = ( swiperEl: HTMLElement, isOn: boolean ) =>
	swiperEl
		.querySelectorAll< HTMLElement >(
			isOn
				? '.gslider-image-item > :not(.gslider-image-tooltip)'
				: `[${ MOVES }]`
		)
		.forEach( ( picture ) => {
			if ( isOn ) {
				picture.setAttribute( MOVES, '-100%' );
				return;
			}
			picture.removeAttribute( MOVES );
			picture.style.removeProperty( 'transform' );
			picture.style.removeProperty( 'transition-duration' );
		} );

/**
 * Tell Swiper when a move has ended. It waits for the slides, which stay where
 * they are here, and until then a loop takes no further step. Call it right after
 * the Swiper is created. It ends with the Swiper.
 *
 * @param swiper Swiper with the settings of withRunningRise().
 */
export const bindRise = ( swiper: Swiper ) => {
	if ( ! swiper.el.closest( `.${ RISE_CLASS }` ) ) {
		return;
	}
	let end = () => {};
	// An older Swiper does not pass itself first.
	swiper.on( 'setTransition', ( ...args: unknown[] ) => {
		end();
		end = announceEnd(
			swiper.wrapperEl,
			Number( args.find( ( value ) => typeof value === 'number' ) ?? 0 )
		);
	} );
	swiper.on( 'destroy', () => end() );
};
