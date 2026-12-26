import { autoWidthOf } from '@Carousel/autoWidth';
import { carouselRowsOf, rowsOf } from '@Carousel/rows';
import type { Device, ImageSliderAttributes } from './types';
import { isVertical } from './vertical';

/** The attributes the rows depend on. */
type RowsAttributes = Partial<
	Pick<
		ImageSliderAttributes,
		| 'carouselRows'
		| 'carouselMode'
		| 'carouselDirection'
		| 'carouselEffect'
		| 'carouselPerColumn'
		| 'carouselAutoWidth'
		| 'centeredSlides'
	>
>;

/**
 * The rows of each device. The only place of this rule in the block.
 * BlockParser.php has the same one for the REST API.
 *
 * @param attributes Block attributes.
 * @return Null for a slider with one row everywhere, which a vertical one, a
 *         marquee and one with a centred slide always are. Slides of natural
 *         width stand in one row too, on their devices.
 */
export const slideRows = ( attributes: RowsAttributes ) => {
	const rows = carouselRowsOf( attributes, {
		direction: isVertical( attributes ) ? 'vertical' : 'horizontal',
		mode: attributes.carouselMode,
		centered: attributes.centeredSlides,
	} );
	const autoWidth = autoWidthOf( attributes.carouselAutoWidth );
	if ( ! rows || ! autoWidth ) {
		return rows;
	}
	const rowsOn = ( device: Device ) =>
		autoWidth[ device ] ? 1 : rows[ device ];
	return rowsOf( {
		Desktop: rowsOn( 'Desktop' ),
		Tablet: rowsOn( 'Tablet' ),
		Mobile: rowsOn( 'Mobile' ),
	} );
};

/**
 * The attributes a slider with rows runs with. The settings that it cannot have
 * are off, and stay stored in the block.
 *
 * Swiper has one effect and one loop for all devices: rows slide, and rewind
 * takes the place of the loop. What stands on one slide, the thumbnails and the
 * slow zoom, stays on a device with one row.
 *
 * @param attributes Block attributes, after withMarquee() and withVertical().
 * @return The same object for a slider with one row.
 */
export const withRows = <
	Attributes extends RowsAttributes &
		Pick<
			ImageSliderAttributes,
			'infiniteLoop' | 'rewind' | 'kenBurnsEffect' | 'showThumbnails'
		>,
>(
	attributes: Attributes
): Attributes => {
	const rows = slideRows( attributes );
	if ( ! rows ) {
		return attributes;
	}
	const { infiniteLoop, rewind, kenBurnsEffect, showThumbnails } = attributes;
	const hasThumbnails = ( device: Device ) =>
		showThumbnails?.[ device ] === true && rows[ device ] === 1;
	return {
		...attributes,
		infiniteLoop: false,
		rewind: infiniteLoop || rewind,
		carouselEffect: 'slide',
		// An effect can keep a slider horizontal, and it is gone now.
		carouselDirection: 'horizontal',
		kenBurnsEffect: Object.values( rows ).includes( 1 )
			? kenBurnsEffect
			: 'none',
		showThumbnails: {
			Desktop: hasThumbnails( 'Desktop' ),
			Tablet: hasThumbnails( 'Tablet' ),
			Mobile: hasThumbnails( 'Mobile' ),
		},
	};
};
