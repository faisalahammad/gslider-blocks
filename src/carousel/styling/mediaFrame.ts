import type { Responsive } from '@Utils/types';

/**
 * CSS of the box around a slide's image: its ratio, the fit of the image in it
 * and the width of a slide before Swiper starts. Every function takes plain
 * values and returns declarations, so the block chooses the attributes and the
 * selectors.
 */

const POSITIONS = [
	'top left',
	'top center',
	'top right',
	'center left',
	'center center',
	'center right',
	'bottom left',
	'bottom center',
	'bottom right',
];

/**
 * The value that applies on each device: an empty entry has the value of the
 * next larger device, as in the `max-width` media queries.
 *
 * @param value One entry per device.
 * @return The same shape with the empty entries filled.
 */
export const resolveByDevice = (
	value: Responsive< string >
): Responsive< string > => {
	const Desktop = value.Desktop;
	const Tablet = value.Tablet || Desktop;
	return { Desktop, Tablet, Mobile: value.Mobile || Tablet };
};

/**
 * The declarations that give a box a ratio.
 *
 * @param ratio Two whole numbers around a slash, such as `16/9`.
 * @return CSS declarations, or an empty string for any other value.
 */
export const frameDeclarations = ( ratio: string ): string => {
	const sides = /^([1-9]\d*)\/([1-9]\d*)$/.exec( ratio );
	return sides
		? `aspect-ratio: ${ sides[ 1 ] } / ${ sides[ 2 ] }; height: auto;`
		: '';
};

/**
 * The declarations that fit an image into its box.
 *
 * @param fit      `cover` or `contain`.
 * @param position A keyword pair, such as `top left`. Any other value leaves
 *                 the image in the centre.
 * @return CSS declarations, or an empty string for any other fit.
 */
export const fitDeclarations = ( fit: string, position: string ): string => {
	if ( fit !== 'cover' && fit !== 'contain' ) {
		return '';
	}
	const place = POSITIONS.includes( position )
		? ` object-position: ${ position };`
		: '';
	return `width: 100%; height: 100%; object-fit: ${ fit };${ place }`;
};

/**
 * The custom properties that `src/carousel/styles/_pre-init.scss` reads.
 *
 * They inherit: a slider that can stand inside another slider has to print
 * both whenever the outer one does.
 *
 * @param perView Slides side by side, which may be a decimal number.
 * @param gap     Space between two slides in pixels.
 * @return CSS declarations.
 */
export const preInitProperties = (
	perView: string | number,
	gap: string | number
): string => {
	const columns = Math.max( 1, parseFloat( String( perView ) ) || 1 );
	const space = parseInt( String( gap ), 10 ) || 0;
	return `--gslider-per-view: ${ columns }; --gslider-gap: ${ space }px;`;
};
