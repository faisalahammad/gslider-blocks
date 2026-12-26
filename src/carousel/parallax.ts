/**
 * Internal dependencies
 */
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';

const LAYER_SELECTOR =
	':scope > .swiper-wrapper > .swiper-slide [data-swiper-parallax]';

/**
 * Prepare the saved parallax layers of a slider, before Swiper starts.
 *
 * Layers stay still for reduced motion, and lose their last position on a
 * breakpoint that has parallax off.
 *
 * @param swiperElement Swiper element of this slider.
 * @param settings      Parsed Swiper settings, gets a `breakpoint` handler.
 */
export default function initParallax(
	swiperElement: HTMLElement,
	settings: Record< string, any >
) {
	const layers = Array.from(
		swiperElement.querySelectorAll< HTMLElement >( LAYER_SELECTOR )
	);
	const reset = () =>
		layers.forEach( ( layer ) => {
			layer.style.transform = '';
			layer.style.transitionDuration = '';
		} );
	// Swiper moves nothing without the attribute.
	const stop = () => {
		layers.forEach( ( layer ) =>
			layer.removeAttribute( 'data-swiper-parallax' )
		);
		reset();
	};

	if ( prefersReducedMotion() ) {
		stop();
		return;
	}

	settings.on = {
		...settings.on,
		breakpoint( swiper: any ) {
			if ( ! swiper.params.parallax.enabled ) {
				reset();
			} else if ( swiper.initialized ) {
				// Place the layers for the current position, Swiper only does it on a move.
				// setTranslate() flips the sign again in RTL.
				swiper.setTranslate(
					swiper.rtlTranslate ? -swiper.translate : swiper.translate
				);
			}
		},
	};

	// One way on purpose, parallax comes back on the next page load.
	onReducedMotionChange( ( reduceMotion ) => {
		if ( reduceMotion ) {
			stop();
		}
	} );
}
