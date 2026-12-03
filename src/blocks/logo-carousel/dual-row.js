/**
 * Helpers shared by the editor and saved markup for the two-row layout.
 */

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
		Number( carouselPerColumn?.Desktop ) || 1,
		Number( carouselPerColumn?.Tablet ) || 1,
		Number( carouselPerColumn?.Mobile ) || 1
	);
	const minimumSlides = widestRow * 2 + 1;
	const slideCount = Math.max( rowLogos.length, minimumSlides );

	const slides = [];
	for ( let index = 0; index < slideCount; index++ ) {
		const logo = rowLogos[ index % rowLogos.length ];
		slides.push( {
			logo,
			key: `${ logo.id }-${ index }`,
		} );
	}
	return slides;
};
