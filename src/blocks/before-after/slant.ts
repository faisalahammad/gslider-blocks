import type { BeforeAfterAttributes, Device } from './types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** In degrees. At the largest one a seam in the middle joins two corners. */
const LARGEST = 45;
const DEFAULT = 15;

/**
 * How far the seam of the type Diagonal leans on each device: from the divider
 * to the end of the seam, as a part of the frame. The angle is the real one in
 * a square frame.
 *
 * @param angles The attribute `diagonalAngle`. The control stores a number as a string.
 * @return Percentages with a sign.
 */
export const slants = (
	angles?: Partial< BeforeAfterAttributes[ 'diagonalAngle' ] >
) => {
	let angle = DEFAULT;
	const all = {} as Record< Device, string >;
	for ( const device of DEVICES ) {
		const stored = String( angles?.[ device ] ?? '' );
		if ( /^-?\d+(\.\d+)?$/.test( stored ) ) {
			angle = Math.min( Math.max( Number( stored ), -LARGEST ), LARGEST );
		}
		const lean = Math.tan( ( angle * Math.PI ) / 180 ) * 50;
		all[ device ] = `${ +lean.toFixed( 2 ) }%`;
	}
	return all;
};
