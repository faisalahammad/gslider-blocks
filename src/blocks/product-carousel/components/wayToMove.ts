/**
 * A way to move that is not a drag (WCAG 2.5.7), as
 * `ProductCarouselRenderer::keep_a_way_to_move()` keeps it on the page.
 */

import type { Device, ProductCarouselAttributes } from '../types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * Whether the page keeps the pagination on a device where the arrows and
 * the pagination are both off, because another device has one of them.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return True when the page shows the pagination anyway.
 */
export const keepsPagination = (
	attributes: ProductCarouselAttributes,
	device: Device
) => {
	const navigation = attributes?.showNavigation || {};
	const pagination = attributes?.showPagination || {};
	const anyOn = DEVICES.some(
		( each ) => navigation[ each ] || pagination[ each ]
	);
	return anyOn && ! navigation[ device ] && ! pagination[ device ];
};
