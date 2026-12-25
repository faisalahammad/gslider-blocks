/**
 * Rows (see SwiperSettingsBuilder::carousel_rows()): one to three rows per
 * device that slide together, filled column by column with Swiper's grid.
 */

/** Most rows a carousel offers. */
export const MAX_ROWS = 3;

/**
 * Rows per device, 1 to 3; null when every device has one row.
 *
 * @param {Object} value Responsive `carouselRows` attribute.
 * @return {Object|null} Rows per device.
 */
export const rowsOf = ( value ) => {
	const rows = {};
	[ 'Desktop', 'Tablet', 'Mobile' ].forEach( ( device ) => {
		const count = parseInt( value?.[ device ], 10 );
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
 * @param {Object}  attributes          Block attributes.
 * @param {Object}  carousel            The resolved carousel.
 * @param {string}  carousel.direction  Carousel direction.
 * @param {string}  carousel.mode       Carousel mode.
 * @param {boolean} carousel.centered   Whether the slides are centred or a spotlight.
 * @param {string}  carousel.layoutMode Post Carousel layout, if any.
 * @return {Object|null} Rows per device.
 */
export const carouselRowsOf = (
	attributes,
	{ direction, mode, centered, layoutMode } = {}
) =>
	direction === 'vertical' ||
	mode === 'marquee' ||
	centered ||
	[ 'grid', 'newsroom' ].includes( layoutMode )
		? null
		: rowsOf( attributes?.carouselRows );

/**
 * Swiper's grid for one breakpoint.
 *
 * @param {Object|null} rows   Rows per device, from rowsOf().
 * @param {string}      device Device of the breakpoint.
 * @return {Object} Settings to spread into the breakpoint.
 */
export const gridFor = ( rows, device ) =>
	rows ? { grid: { rows: rows[ device ] ?? 1, fill: 'column' } } : {};
