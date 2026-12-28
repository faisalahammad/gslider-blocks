/**
 * Internal dependencies
 */
import { presetStyles } from '../../preset';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const isBox = ( value ) => value && typeof value === 'object' && 'top' in value;

/**
 * Apply the settings of a preset or of a layout the way the inspector does: they
 * replace those of the block, and it writes the string of each spacing box.
 *
 * @param {Object} current Block attributes.
 * @param {Object} styles  Settings of the preset or the layout.
 * @return {Object} Attributes after it.
 */
export const applyStyles = ( current, styles ) => {
	const next = { ...current, ...styles };
	Object.entries( styles ).forEach( ( [ name, box ] ) => {
		if ( isBox( box ) ) {
			const device = DEVICES.find( ( item ) => name.includes( item ) );
			const { [ device ]: unit } =
				next[ `${ name.replace( device, '' ) }Units` ];
			const sides = [ box.top, box.right, box.bottom, box.left ];
			next[ `${ name }CssStyle` ] = sides.some( Boolean )
				? sides.map( ( side ) => `${ side || 0 }${ unit }` ).join( ' ' )
				: '';
		}
	} );
	return next;
};

/**
 * Apply a preset by its slug.
 *
 * @param {Object} current Block attributes.
 * @param {string} slug    Preset slug.
 * @return {Object} Attributes after the preset.
 */
const applyPreset = ( current, slug ) =>
	applyStyles( current, presetStyles[ slug ] );

export default applyPreset;
