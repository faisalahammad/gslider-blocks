/* eslint-disable import/no-unresolved */
import { resolveCarouselDirection } from '@Carousel/carouselEffect';
import type { CarouselAttributes, Device, SlideLayout } from '../types';

/**
 * The height of a vertical carousel on one device, as a custom property the
 * stylesheet applies. Nothing when the carousel is horizontal or the height
 * is empty, which leaves the height to the tallest card (see fitColumns.ts).
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param layout     What the block's layout fixes (see carouselEffect.ts).
 * @return CSS declaration or an empty string.
 */
const verticalHeightProperty = (
	attributes: Partial< CarouselAttributes >,
	device: Device,
	layout: SlideLayout = {}
) => {
	const height = parseInt(
		attributes.carouselVerticalHeight?.[ device ] as string,
		10
	);
	return resolveCarouselDirection( attributes, layout ) === 'vertical' &&
		height > 0
		? `--gslider-vertical-height: ${ height }px;`
		: '';
};

export default verticalHeightProperty;
