/**
 * Helpers shared by the editor and saved markup for the two-row layout.
 */

/**
 * Highest column count exposed by the block inspector.
 */
const MAX_ROW_COLUMNS = 12;

/**
 * Keep externally supplied column values inside the editor-supported range.
 *
 * @param {*} value Raw responsive column value.
 * @return {number} Safe slides-per-view count.
 */
const normalizeColumnCount = ( value ) => {
	const count = Number( value );
	return Number.isFinite( count )
		? Math.min( Math.max( count, 1 ), MAX_ROW_COLUMNS )
		: 1;
};

/**
 * Check whether the block asks for the two-row layout.
 *
 * @param {number|string} layoutRows Raw layoutRows attribute.
 * @return {boolean} True for two rows.
 */
export const isDualRowLayout = ( layoutRows ) => Number( layoutRows ) === 2;

/**
 * Split logos alternately across two rows.
 *
 * Row one keeps the logos at even indexes, row two keeps the odd ones, so the
 * original logo order is preserved when the rows are read side by side.
 *
 * @param {Array} logos Logo list from block attributes.
 * @return {Array[]} Two logo arrays.
 */
export const splitLogosIntoRows = ( logos = [] ) => {
	const rows = [ [], [] ];
	logos.forEach( ( logo, index ) => {
		rows[ index % 2 ].push( logo );
	} );
	return rows;
};

/**
 * Repeat a row's logos until it holds enough slides for a stable Swiper loop.
 *
 * Swiper needs at least twice the visible slide count plus one slide to loop
 * without gaps. Short rows repeat logos in place; the rendered alt text still
 * points at the original logo position.
 *
 * @param {Array}  rowLogos          Logos assigned to one row.
 * @param {Object} carouselPerColumn Responsive slides per view.
 * @return {Array} Slide entries with a unique React key.
 */
export const getLoopSafeSlides = ( rowLogos = [], carouselPerColumn ) => {
	if ( ! rowLogos.length ) {
		return [];
	}

	const widestRow = Math.max(
		normalizeColumnCount( carouselPerColumn?.Desktop ),
		normalizeColumnCount( carouselPerColumn?.Tablet ),
		normalizeColumnCount( carouselPerColumn?.Mobile )
	);
	const minimumSlides = widestRow * 2 + 1;
	const slideCount =
		Math.ceil( minimumSlides / rowLogos.length ) * rowLogos.length;

	const slides = [];
	for ( let index = 0; index < slideCount; index++ ) {
		const logo = rowLogos[ index % rowLogos.length ];
		slides.push( {
			logo,
			key: `${ logo.id }-${ Math.floor( index / rowLogos.length ) }`,
		} );
	}
	return slides;
};
