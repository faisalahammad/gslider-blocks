/**
 * Before/After Block - The seams that are not straight, for the labels, which
 * step aside for them. The stylesheet draws them.
 */

import { settingsOf } from './cases';

/**
 * How far a seam is from the divider.
 *
 * @param along      Place along the seam, from 0 at the top or the left to 1.
 * @param isMirrored Whether the share counts from the right or from below.
 * @return Percent of the frame, to the right or down.
 */
export type SeamOffset = ( along: number, isMirrored: boolean ) => number;

/**
 * The seam of a frame as it is drawn now.
 *
 * @param style Computed style of the frame.
 * @param value The share of the before image, in percent.
 */
export type Seam = (
	style: CSSStyleDeclaration,
	value: number
) => SeamOffset | undefined;

/** From the divider to the end of a seam that leans, in percent. */
const LEAN = '--gslider-ba-lean';

/** How far a curve bends, as in `_type-curve.scss`. */
const BEND = 6;

/**
 * A seam that leans.
 *
 * @param lean How much further it is at the top, in percent.
 * @return How far it is from the divider, the same for the eye when mirrored.
 */
export const leaning =
	( lean: number ): SeamOffset =>
	( along ) =>
		lean * ( 1 - 2 * along );

export const diagonalSeam: Seam = ( style ) => {
	const lean = parseFloat( style.getPropertyValue( LEAN ) );
	return lean ? leaning( lean ) : undefined;
};

/**
 * A bend is a piece of an ellipse, as in `_type-curve.scss`.
 *
 * @param along  Place along the seam, from the middle of the bend.
 * @param half   Half the length of the ellipse, as a part of the seam.
 * @param radius Its radius across, in heights of the bend.
 * @return From 0 at both ends of the bend to 1 in its middle.
 */
const bow = ( along: number, half: number, radius: number ) =>
	radius * Math.sqrt( Math.max( 1 - ( along / half ) ** 2, 0 ) ) -
	( radius - 1 );

const waveBow = ( along: number ) => bow( along, 0.83333 / 2, 5 );
const arcBow = ( along: number ) => bow( along, 1, 7.4641 );

/**
 * The seam of the type Curve.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return The seam, or nothing in a browser that shows a straight one.
 */
export const curveSeam = ( wrapper: HTMLElement ): Seam | undefined => {
	if (
		! window.CSS?.supports?.( 'clip-path', 'shape(from 0 0, line to 0 0)' )
	) {
		return undefined;
	}
	const settings = settingsOf( wrapper );
	return ( style, value ) => {
		const isArc = settings.classList.contains( 'is-curve-arc' );
		const bend = Math.min( BEND, value, 100 - value );
		return ( along, isMirrored ) => {
			let offset;
			if ( isArc ) {
				offset = arcBow( along - 0.5 ) - 1;
			} else {
				offset =
					along < 0.5
						? waveBow( along - 0.25 )
						: -waveBow( along - 0.75 );
			}
			return bend * offset * ( isMirrored ? -1 : 1 );
		};
	};
};
