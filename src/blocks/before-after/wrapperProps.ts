import type { CSSProperties } from 'react';
import type { BeforeAfterAttributes } from './types';

/** Where the divider stands at first: the share of the before image, in percent. */
export const START_POSITION = 50;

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
 * @return Class names, style and, when there is one, the ID.
 */
const wrapperProps = ( {
	blockId,
	globalClass = '',
	globalID,
}: Pick< BeforeAfterAttributes, 'blockId' | 'globalClass' | 'globalID' > ) => {
	const id = cleanName( globalID );
	const start = `${ START_POSITION }%`;

	return {
		className: [
			'gslider-before-after-wrapper',
			cleanName( blockId ),
			'is-type-wipe',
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
