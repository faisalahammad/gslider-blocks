/**
 * The carousel of cases: the arrows and the pagination by the shared code, and
 * the width of a slide for the time before Swiper starts.
 */

/* eslint-disable import/no-unresolved */
import {
	buildNavigationStyles,
	buildPaginationStyles,
} from '@Carousel/styling/buildNavPaginationStyles';
import { preInitProperties } from '@Carousel/styling/mediaFrame';
import {
	carouselControls,
	editorCarouselSettings,
	isCarousel,
} from '../carouselSettings';
import type { BeforeAfterAttributes, Device } from '../types';

/** Class of the block wrapper, as BeforeAfterRenderer prints it. */
const WRAPPER_CLASS = 'gslider-before-after-wrapper';

/**
 * Build the rules of the carousel for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty for another layout and for a single case.
 */
export const buildCarouselStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const count = attributes.items.length;
	if ( ! isCarousel( attributes ) || count < 2 ) {
		return '';
	}
	const { arrows, pagination } = carouselControls( attributes );
	const { slidesPerView, spaceBetween } = editorCarouselSettings(
		attributes,
		device,
		count
	);
	const shared = {
		...attributes,
		equalHeight: true,
		// The room for them is on the devices where the page has them.
		showNavigation: arrows,
		showPagination: pagination,
	};
	return `
		.${ attributes.blockId }.${ WRAPPER_CLASS } {
			${ preInitProperties( slidesPerView, spaceBetween ) }
		}
		${ buildNavigationStyles( shared, device, WRAPPER_CLASS ) }
		${ buildPaginationStyles( shared, device, WRAPPER_CLASS ) }
	`;
};
