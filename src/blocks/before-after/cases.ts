/**
 * The cases of a block. With one case the wrapper itself is the element of the
 * comparison, and with more each one has an element of its own.
 */

const WRAPPER = '.gslider-before-after-wrapper';
// Under each other, or in the slides of a carousel. A single one has no list around it.
const CASES =
	':is(.gslider-before-after-cases, .is-cases-carousel) .gslider-before-after-case';

/** The divider makes one short movement, once for each comparison. */
const HINT = 'has-hint';

/**
 * The elements a script starts on, one for each comparison. Its state, such as
 * `is-dragging`, is a class of this element.
 *
 * @param wrapper Wrapper of the block.
 * @return The cases of a list or a carousel, or the wrapper.
 */
export const comparisonsOf = ( wrapper: HTMLElement ): HTMLElement[] => {
	const cases = [ ...wrapper.querySelectorAll< HTMLElement >( CASES ) ];
	if ( ! cases.length ) {
		return [ wrapper ];
	}
	// Each one plays its own, and takes the class away after it.
	if ( wrapper.classList.contains( HINT ) ) {
		wrapper.classList.remove( HINT );
		cases.forEach( ( { classList } ) => classList.add( HINT ) );
	}
	return cases;
};

/**
 * The element that has the settings of a comparison, as classes and attributes.
 *
 * @param element What `comparisonsOf()` gives.
 * @return The wrapper of its block.
 */
export const settingsOf = ( element: HTMLElement ): HTMLElement =>
	element.closest< HTMLElement >( WRAPPER ) ?? element;
