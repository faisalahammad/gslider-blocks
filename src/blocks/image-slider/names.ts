import { autoWidthOf } from '@Carousel/autoWidth';
import { isMarquee } from './marquee';
import { slideRows } from './rows';
import type { Device, ImageSliderAttributes } from './types';
import { withVertical } from './vertical';

/** The pagination type that lists the names of the slides. */
export const NAMES = 'names';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * Whether a list of names can stand for the slides: one name for one slide, so
 * one slide in view on every device. A step is never longer than the slides in
 * view. The only place of this rule.
 *
 * @param attributes Block attributes.
 * @return False for a marquee, several rows or columns, and slides of natural
 *         width.
 */
export const canHaveNames = ( attributes: ImageSliderAttributes ): boolean =>
	! isMarquee( attributes ) &&
	! slideRows( attributes ) &&
	! autoWidthOf( withVertical( attributes ).carouselAutoWidth ) &&
	DEVICES.every(
		( device ) => Number( attributes.carouselPerColumn?.[ device ] ) === 1
	);

/**
 * The attributes a slider with names runs with. The list always stands outside
 * the slider. A slider that cannot have names gets normal dots, and the choice
 * stays stored in the block.
 *
 * @param attributes Block attributes.
 * @return The same object for every other type of pagination.
 */
export const withNames = < Attributes extends ImageSliderAttributes >(
	attributes: Attributes
): Attributes => {
	if ( attributes.paginationType !== NAMES ) {
		return attributes;
	}
	return canHaveNames( attributes )
		? {
				...attributes,
				paginationPositionType: 'outside',
				dynamicBullets: false,
		  }
		: { ...attributes, paginationType: 'bullets' };
};

/**
 * Class of the wrapper of a slider with names, to append to its class string.
 *
 * @param attributes                Block attributes, after withNames().
 * @param attributes.paginationType
 * @return The class after a space, or an empty string.
 */
export const namesClass = ( {
	paginationType,
}: Pick< ImageSliderAttributes, 'paginationType' > ): string =>
	paginationType === NAMES ? ' has-names' : '';
