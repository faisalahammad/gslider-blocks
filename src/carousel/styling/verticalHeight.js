/* eslint-disable import/no-unresolved */
import { resolveCarouselDirection } from '@Carousel/carouselEffect';

/**
 * The height of a vertical carousel on one device, as a custom property the
 * stylesheet applies. Nothing when the carousel is horizontal or the height
 * is empty, which leaves the height to the tallest card (see fitColumns.js).
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     `Desktop`, `Tablet` or `Mobile`.
 * @param {Object} layout     What the block's layout fixes (see carouselEffect.js).
 * @return {string} CSS declaration or an empty string.
 */
const verticalHeightProperty = ( attributes, device, layout = {} ) => {
	const height = parseInt(
		attributes.carouselVerticalHeight?.[ device ],
		10
	);
	return resolveCarouselDirection( attributes, layout ) === 'vertical' &&
		height > 0
		? `--gslider-vertical-height: ${ height }px;`
		: '';
};

export default verticalHeightProperty;
