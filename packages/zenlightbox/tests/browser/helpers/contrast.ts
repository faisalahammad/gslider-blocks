/** The contrast of colours as WCAG 2.2 counts it. */

/** Red, green and blue from 0 to 255, and how much covers what is behind. */
export type Colour = readonly [ number, number, number, number ];

export const WHITE: Colour = [ 255, 255, 255, 1 ];
export const BLACK: Colour = [ 0, 0, 0, 1 ];

/** Reads `rgb()` or `rgba()`, which is how a browser gives a computed colour. */
export function readColour( text: string ): Colour {
	const numbers = /^rgba?\(([^)]+)\)$/
		.exec( text )?.[ 1 ]!
		.split( /[\s,/]+/ )
		.map( Number );
	if (
		! numbers ||
		numbers.length < 3 ||
		numbers.length > 4 ||
		numbers.some( Number.isNaN )
	) {
		throw new Error( `"${ text }" is no colour that can be read.` );
	}
	const [ red, green, blue, alpha = 1 ] = numbers;
	return [ red!, green!, blue!, alpha ];
}

/** What is seen where one colour lies over another that covers everything. */
export function blend( top: Colour, behind: Colour ): Colour {
	const mix = ( at: 0 | 1 | 2 ) =>
		top[ at ] * top[ 3 ] + behind[ at ] * ( 1 - top[ 3 ] );
	return [ mix( 0 ), mix( 1 ), mix( 2 ), 1 ];
}

function luminance( [ red, green, blue ]: Colour ) {
	const [ r, g, b ] = [ red, green, blue ].map( ( value ) => {
		const part = value / 255;
		return part <= 0.04045
			? part / 12.92
			: ( ( part + 0.055 ) / 1.055 ) ** 2.4;
	} );
	return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** From 1 for the same colour to 21 for black and white. */
export function contrast( one: Colour, other: Colour ) {
	const [ dark, light ] = [ luminance( one ), luminance( other ) ].sort(
		( a, b ) => a - b
	);
	return ( light! + 0.05 ) / ( dark! + 0.05 );
}

/**
 * The lower contrast of the two worst cases: a white and a black image behind a
 * background that lets them through.
 */
export const worstContrast = ( colour: Colour, background: Colour ) =>
	Math.min(
		...[ WHITE, BLACK ].map( ( image ) => {
			const behind = blend( background, image );
			return contrast( blend( colour, behind ), behind );
		} )
	);
