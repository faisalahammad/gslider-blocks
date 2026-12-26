/**
 * What the slider does at its last slide: go around in a loop, rewind to the
 * first slide, or stop its autoplay. Only one of them can be on, so each switch
 * turns the others off.
 */
import { setAutoplay } from './playPause';
import type { ImageSliderAttributes } from './types';

type Changes = Partial< ImageSliderAttributes >;

/**
 * Attributes to set with the switch Infinite Loop.
 *
 * @param infiniteLoop Whether it is on.
 * @return The changed attributes.
 */
export const setLoop = ( infiniteLoop: boolean ): Changes => ( {
	infiniteLoop,
	...( infiniteLoop && { rewind: false } ),
} );

/**
 * Attributes to set with the switch Rewind.
 *
 * @param rewind Whether it is on.
 * @return The changed attributes.
 */
export const setRewind = ( rewind: boolean ): Changes => ( {
	rewind,
	...( rewind && { infiniteLoop: false, stopOnLastSlide: false } ),
} );

/**
 * Attributes to set with the switch Stop Autoplay at Last Slide.
 *
 * @param stopOnLastSlide Whether it is on.
 * @param showPlayPause   Whether the play/pause button is on now.
 * @return The changed attributes.
 */
export const setStopOnLastSlide = (
	stopOnLastSlide: boolean,
	showPlayPause: boolean | undefined
): Changes => ( {
	stopOnLastSlide,
	...( stopOnLastSlide && {
		infiniteLoop: false,
		rewind: false,
		...setAutoplay( true, showPlayPause ),
	} ),
} );
