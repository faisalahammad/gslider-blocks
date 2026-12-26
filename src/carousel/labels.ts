/**
 * Names of the slider controls in the language of the site.
 *
 * PHP writes them on the wrapper when the page renders (RuntimeLabels.php).
 * Swiper names the arrows, the bullets and the slides itself when it starts,
 * in English without these. A page without them works as before.
 */

import type { A11yOptions, SwiperOptions } from 'swiper/types';

/** Attribute of a wrapper with the names, as JSON. */
export const LABELS_ATTRIBUTE = 'data-gslider-labels';

/** Name of a label, and the message of Swiper that it is. */
const MESSAGES = {
	prev: 'prevSlideMessage',
	next: 'nextSlideMessage',
	first: 'firstSlideMessage',
	last: 'lastSlideMessage',
	bullet: 'paginationBulletMessage',
	slide: 'slideLabelMessage',
};

/** Names by key, such as `prev`. */
type Labels = Partial< Record< string, string > >;

/**
 * The names on a wrapper.
 *
 * @param element Slider wrapper.
 * @return Names by key. Empty when there are none.
 */
export const readLabels = ( element: Element ): Labels => {
	try {
		const labels = JSON.parse( element.getAttribute( LABELS_ATTRIBUTE )! );
		return Object.fromEntries(
			Object.entries< string >( labels || {} ).filter(
				( [ , text ] ) => typeof text === 'string' && text.trim()
			)
		);
	} catch ( error ) {
		return {};
	}
};

/**
 * Hand Swiper the names. A message the settings have already is kept.
 *
 * @param settings Swiper settings, changed in place.
 * @param labels   Names from readLabels().
 */
export const applyA11yLabels = ( settings: SwiperOptions, labels: Labels ) => {
	const messages = Object.entries( MESSAGES )
		.filter( ( [ key ] ) => labels[ key ] )
		.map( ( [ key, message ] ) => [ message, labels[ key ] ] );
	if ( messages.length ) {
		settings.a11y = {
			...Object.fromEntries( messages ),
			...( settings.a11y as A11yOptions | undefined ),
		};
	}
};
