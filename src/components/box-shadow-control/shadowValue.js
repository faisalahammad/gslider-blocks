/**
 * Box shadow values are stored as an array in this order:
 * `[ offsetX, offsetY, blur, spread, inset, color ]`.
 *
 * Block attributes default to `[]`, and an entry the author never touched is
 * missing (`undefined`, or `null` once saved). These helpers turn such an
 * entry into 0 for the lengths and into an empty string for inset and color.
 */

const LENGTH_COUNT = 4;

/**
 * A length entry as a number, 0 when it is missing or not a number.
 *
 * @param {*} value Stored entry.
 * @return {number} Length in pixels.
 */
const toLength = ( value ) => {
	if ( value === '' || value === null || value === undefined ) {
		return 0;
	}
	const number = Number( value );
	return Number.isFinite( number ) ? number : 0;
};

/**
 * The stored values with every entry up to `index` present, so that setting
 * one field never leaves an earlier field undefined.
 *
 * @param {Array}  values Stored values.
 * @param {number} index  Index of the field being set.
 * @return {Array} A new array with the gaps filled.
 */
export const fillShadowValues = ( values, index ) => {
	const source = Array.isArray( values ) ? values : [];
	const length = Math.max( source.length, index + 1 );
	return Array.from( { length }, ( _, i ) => {
		if ( i < LENGTH_COUNT ) {
			return toLength( source[ i ] );
		}
		return source[ i ] ?? '';
	} );
};

/**
 * The CSS `box-shadow` value for the stored values.
 *
 * An empty array (no shadow set) gives an empty string, as before. A complete
 * array gives the same string as before. Missing entries no longer produce
 * `undefinedpx`.
 *
 * @param {Array} values Stored values.
 * @return {string} CSS value, or an empty string.
 */
export const buildShadowStyle = ( values ) => {
	if ( ! Array.isArray( values ) || values.length === 0 ) {
		return '';
	}
	return Array.from( { length: values.length }, ( _, i ) => {
		if ( i < LENGTH_COUNT ) {
			return `${ toLength( values[ i ] ) }px`;
		}
		return values[ i ] ?? '';
	} ).join( ' ' );
};
