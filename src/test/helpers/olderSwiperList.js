/**
 * The list an older Swiper keeps its slides and its bullets in. It has a length
 * and numbered entries, but is no array: it has no `forEach()`, cannot be
 * spread, and `find()` takes a selector.
 *
 * @param {Element[]} elements Slides or bullets.
 * @return {Object} The list.
 */
export const olderSwiperList = ( elements ) => ( {
	...elements,
	length: elements.length,
	find: ( selector ) => {
		if ( typeof selector !== 'string' ) {
			throw new SyntaxError( `'${ selector }' is not a valid selector.` );
		}
		return elements.filter( ( element ) =>
			element.querySelector( selector )
		);
	},
} );
