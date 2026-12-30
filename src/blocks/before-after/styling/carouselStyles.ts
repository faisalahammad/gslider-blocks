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

const NO_ROOM = { Desktop: '0', Tablet: '0', Mobile: '0' };

/** Class of the block wrapper, as BeforeAfterRenderer prints it. */
const WRAPPER_CLASS = 'gslider-before-after-wrapper';

/** The class it has in this layout. */
const CAROUSEL_CLASS = 'is-cases-carousel';

/**
 * The row of the count under the slides: its height, which is the room that the
 * arrows or the pagination have without a count, and how high above its end the
 * middle of the arrows is.
 *
 * @param attributes Block attributes.
 * @param device     Previewed device.
 * @param hasArrows  Whether the arrows stand in the row on this device.
 * @return Two custom properties, which styles/_carousel.scss reads.
 */
const countRow = (
	attributes: BeforeAfterAttributes,
	device: Device,
	hasArrows: boolean
) => {
	const {
		navigationArrowPositionOutsidePadding: room,
		navigationArrowPositionOutsidePaddingUnits: roomUnits,
		navigationArrowPositionBottomOffset: offset,
		navigationArrowPositionBottomOffsetUnits: offsetUnits,
		navigationArrowHeight: height,
		navigationArrowHeightUnits: heightUnits,
		paginationOutsideOffset: dotsRoom,
		paginationOutsideOffsetUnits: dotsRoomUnits,
	} = attributes;
	const length = (
		value: string | number | undefined,
		unit: string | undefined,
		fallback: string
	) =>
		value === undefined || value === '' ? fallback : `${ value }${ unit }`;
	// The middle is a line height, which has no percentage of the block.
	const inLine: typeof length = ( value, unit, fallback ) =>
		unit === '%' ? fallback : length( value, unit, fallback );
	const row = hasArrows
		? length( room[ device ], roomUnits[ device ], '56px' )
		: length( dotsRoom[ device ], dotsRoomUnits[ device ], '30px' );
	const middle = hasArrows
		? `calc(${ inLine(
				offset[ device ],
				offsetUnits[ device ],
				'0px'
		  ) } + ${ inLine(
				height[ device ],
				heightUnits[ device ],
				'44px'
		  ) } / 2)`
		: `calc(${ inLine(
				dotsRoom[ device ],
				dotsRoomUnits[ device ],
				'30px'
		  ) } / 2)`;
	return `--gslider-ba-count-row: ${ row }; --gslider-ba-count-middle: ${ middle };`;
};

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
	const { arrows, pagination, hasCount, arrowSide, arrowPosition } =
		carouselControls( attributes, count );
	const isArrowRow =
		hasCount &&
		arrowSide === 'outside' &&
		arrowPosition.startsWith( 'bottom-' );
	const { slidesPerView, spaceBetween } = editorCarouselSettings(
		attributes,
		device,
		count
	);
	const shared = {
		...attributes,
		// The shared code writes one class. With two, the settings win over the
		// stylesheet also on a page that has it after them.
		blockId: `${ attributes.blockId }.${ WRAPPER_CLASS }`,
		equalHeight: true,
		// The room for them is on the devices where the page has them.
		showNavigation: arrows,
		showPagination: pagination,
		// The row of the count is their room.
		...( isArrowRow && {
			navigationArrowPositionOutsidePadding: NO_ROOM,
		} ),
		...( hasCount && { paginationOutsideOffset: NO_ROOM } ),
	};
	return `
		.${ attributes.blockId }.${ WRAPPER_CLASS } {
			${ preInitProperties( slidesPerView, spaceBetween ) }
			${
				hasCount
					? countRow(
							attributes,
							device,
							isArrowRow && arrows[ device ]
					  )
					: ''
			}
		}
		${ buildNavigationStyles( shared, device, CAROUSEL_CLASS ) }
		${ buildPaginationStyles( shared, device, CAROUSEL_CLASS ) }
	`;
};
