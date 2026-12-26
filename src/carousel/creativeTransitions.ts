/**
 * The named transitions for Swiper's creative effect: how the leaving and the
 * entering slide move, turn and fade.
 *
 * A block saves the name only and looks the numbers up when the slider starts,
 * so a transition can be tuned without a change to saved posts.
 */

import type { CreativeEffectOptions } from 'swiper/types';

/** The first one stands in for a name that is not known. */
export const CREATIVE_TRANSITION_STYLES = [
	'push',
	'tilt',
	'depth',
	'shift',
	'corner',
] as const;

type TransitionStyle = ( typeof CREATIVE_TRANSITION_STYLES )[ number ];

// Functions, so each slider gets numbers of its own.
const TRANSITIONS: Record< TransitionStyle, () => CreativeEffectOptions > = {
	// Further back a slide looks smaller and nearer to the middle. From 121% on
	// it is out of the frame.
	push: () => ( {
		prev: { shadow: true, translate: [ '-125%', 0, -500 ] },
		next: { shadow: true, translate: [ '125%', 0, -500 ] },
	} ),
	tilt: () => ( {
		prev: {
			shadow: true,
			translate: [ '-20%', 0, -1 ],
			rotate: [ 0, 0, -10 ],
		},
		next: {
			shadow: true,
			translate: [ '100%', 0, 0 ],
			rotate: [ 0, 0, 0 ],
		},
	} ),
	depth: () => ( {
		prev: {
			shadow: true,
			translate: [ 0, 0, -800 ],
			rotate: [ 180, 0, 0 ],
		},
		next: {
			shadow: true,
			translate: [ 0, 0, -800 ],
			rotate: [ -180, 0, 0 ],
		},
	} ),
	shift: () => ( {
		prev: {
			shadow: false,
			translate: [ '-20%', 0, -200 ],
			opacity: 0,
		},
		next: { shadow: false, translate: [ '100%', 0, 0 ], opacity: 1 },
	} ),
	// The next slide waits in the corner. styles/_corner-transition.scss has
	// its ring.
	corner: () => ( {
		prev: { translate: [ 0, 0, 0 ] },
		next: {
			translate: [ '-28px', '-28px', 0 ],
			scale: 0.28,
			origin: 'right bottom',
		},
	} ),
};

/**
 * Get the numbers of a transition.
 *
 * @param style Name of the transition.
 * @return Swiper's `creativeEffect` option, a new object on every call.
 */
export const creativeTransition = ( style?: string ): CreativeEffectOptions =>
	TRANSITIONS[
		CREATIVE_TRANSITION_STYLES.find( ( name ) => name === style ) ??
			CREATIVE_TRANSITION_STYLES[ 0 ]
	]();
