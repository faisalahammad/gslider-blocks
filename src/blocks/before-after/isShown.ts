/**
 * Whether no style hides an element. A slider with Fade keeps every slide in
 * the window and hides the others with their opacity, which an
 * IntersectionObserver does not tell.
 *
 * @param element The element.
 * @return False when it is hidden. An older browser cannot tell: then true.
 */
const isShown = ( element: HTMLElement ) =>
	element.checkVisibility?.( {
		checkOpacity: true,
		checkVisibilityCSS: true,
	} ) ?? true;

export default isShown;
