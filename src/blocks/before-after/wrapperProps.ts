import type { CSSProperties } from 'react';
import { START_POSITION } from './position';
import type { BeforeAfterAttributes } from './types';

/**
 * Cleans a class name or an ID as sanitize_html_class() of WordPress does.
 *
 * @param name The name.
 * @return The name without percent-encoded signs and signs a name cannot have.
 */
const cleanName = ( name = '' ) =>
	name.replace( /%[a-f0-9]{2}/gi, '' ).replace( /[^a-z0-9_-]/gi, '' );

/**
 * The attributes of the wrapper, as BeforeAfterRenderer::wrapper_attributes()
 * prints them. WordPress adds the class of the block itself.
 *
 * @param attributes             Block attributes.
 * @param attributes.blockId     ID of the block.
 * @param attributes.globalClass Custom classes.
 * @param attributes.globalID    Custom HTML ID.
 * @param attributes.swapSides   Whether the after image stands at the start.
 * @return Class names, style and, when there is one, the ID.
 */
const wrapperProps = ( {
	blockId,
	globalClass = '',
	globalID,
	swapSides,
}: Pick<
	BeforeAfterAttributes,
	'blockId' | 'globalClass' | 'globalID' | 'swapSides'
> ) => {
	const id = cleanName( globalID );
	const start = `${ START_POSITION }%`;

	return {
		className: [
			'gslider-before-after-wrapper',
			cleanName( blockId ),
			'is-type-wipe',
			swapSides === true ? 'is-swapped' : '',
			// Only the white space PHP splits at: a no-break space is no gap.
			...globalClass.split( /[ \t\n\v\f\r]+/ ).map( cleanName ),
		]
			// PHP takes a class named 0 for an empty one.
			.filter( ( name ) => name && name !== '0' )
			.join( ' ' ),
		style: {
			'--gslider-ba-start-desktop': start,
			'--gslider-ba-start-tablet': start,
			'--gslider-ba-start-mobile': start,
		} as CSSProperties,
		...( id && { id } ),
	};
};

export default wrapperProps;
