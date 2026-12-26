import { isMarquee } from './marquee';
import type { ImageSliderAttributes } from './types';
import { hasBackgroundVideo } from './videoFile';

/**
 * Whether the slider has a play/pause button: it moves on its own, and the
 * button is on. With a looping video it always has one, because visitors have
 * to be able to stop it. The only place of this rule.
 *
 * @param attributes               Block attributes.
 * @param attributes.autoplay      Whether the slider moves on its own.
 * @param attributes.carouselMode  A marquee always moves.
 * @param attributes.showPlayPause Not set in sliders saved before 1.2.5.
 * @param attributes.images        Slides.
 * @return True when it has one.
 */
export const showsPlayPause = ( {
	autoplay,
	carouselMode,
	showPlayPause,
	images,
}: Partial<
	Pick<
		ImageSliderAttributes,
		'autoplay' | 'carouselMode' | 'showPlayPause' | 'images'
	>
> ): boolean =>
	( showPlayPause === true &&
		( autoplay === true || isMarquee( { carouselMode } ) ) ) ||
	hasBackgroundVideo( images );

/**
 * Whether visitors see a play/pause button. A slider that was saved without the
 * choice gets one when it renders (RuntimePlayPause.php), so the editor shows
 * one too. What save() prints is the rule above.
 *
 * @param attributes Block attributes.
 * @return True when they see one.
 */
export const hasPlayPause = (
	attributes: Parameters< typeof showsPlayPause >[ 0 ]
): boolean =>
	showsPlayPause( {
		...attributes,
		showPlayPause: attributes.showPlayPause ?? true,
	} );

/**
 * Attributes to set when a switch turns the autoplay on or off. The first time
 * it goes on, the button comes with it. A button the author turned off stays
 * off.
 *
 * @param autoplay      Whether the slider moves on its own.
 * @param showPlayPause The setting now.
 * @return The changed attributes.
 */
export const setAutoplay = (
	autoplay: boolean,
	showPlayPause: boolean | undefined
): Partial< ImageSliderAttributes > => ( {
	autoplay,
	...( autoplay && showPlayPause !== false && { showPlayPause: true } ),
} );
