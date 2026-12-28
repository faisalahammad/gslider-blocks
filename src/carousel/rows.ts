/**
 * Rows (see SwiperSettingsBuilder::carousel_rows()): one to three rows per
 * device that slide together, filled column by column with Swiper's grid.
 */

import type { Device, PerDevice, ResolvedCarousel } from './types';

type Rows = Record< string, number >;

/** Most rows a carousel offers. */
export const MAX_ROWS = 3;

/**
 * Rows per device, 1 to 3; null when every device has one row.
 *
 * @param value Responsive `carouselRows` attribute.
 * @return Rows per device.
 */
export const rowsOf = ( value?: PerDevice | null ) => {
	const rows: Rows = {};
	[ 'Desktop', 'Tablet', 'Mobile' ].forEach( ( device ) => {
		const count = parseInt( value?.[ device as Device ] as string, 10 );
		rows[ device ] = Number.isNaN( count )
			? 1
			: Math.max( 1, Math.min( MAX_ROWS, count ) );
	} );
	return Object.values( rows ).every( ( count ) => count === 1 )
		? null
		: rows;
};

/**
 * Rows of a carousel that can have them: not vertical, centred, a spotlight
 * or a marquee, and not the Post Carousel's Overlay Grid or Newsroom.
 *
 * @param attributes          Block attributes.
 * @param carousel            The resolved carousel.
 * @param carousel.direction  Carousel direction.
 * @param carousel.mode       Carousel mode.
 * @param carousel.centered   Whether the slides are centred or a spotlight.
 * @param carousel.layoutMode Post Carousel layout, if any.
 * @return Rows per device.
 */
export const carouselRowsOf = (
	attributes: { carouselRows?: PerDevice } | undefined,
	{ direction, mode, centered, layoutMode }: ResolvedCarousel = {}
) =>
	direction === 'vertical' ||
	mode === 'marquee' ||
	centered ||
	[ 'grid', 'newsroom' ].includes( layoutMode! )
		? null
		: rowsOf( attributes?.carouselRows );

/**
 * Swiper's grid for one breakpoint.
 *
 * @param rows   Rows per device, from rowsOf().
 * @param device Device of the breakpoint.
 * @return Settings to spread into the breakpoint.
 */
export const gridFor = ( rows: Rows | null, device: string ) =>
	rows
		? { grid: { rows: rows[ device ] ?? 1, fill: 'column' as const } }
		: {};
