import { LINEUP, LINEUP_SLIDES } from './lineup';
import type { ImageSliderAttributes } from './types';

/** The effect that sets the slides in a circle. */
export const RING = 'ring';

/** The class that asks for it, on the page and in the editor. */
export const RING_CLASS = 'is-effect-ring';

/** With fewer places the slides at the sides would stand edge-on. */
const MIN_PLACES = 8;

/** With more the circle is so large that its back is out of sight. */
const MAX_PLACES = 12;

/**
 * Slides in view, as the loop counts them, that fill the circle. The loop of a
 * row asks for far fewer.
 */
const FULL_RING = 7;

/** The distance of the eye from the front slide, in radiuses of the circle. */
const EYE = 2.15;

/** Where a slide stands edge-on for that eye, as a cosine. */
const EDGE_ON = 1 / ( 1 + EYE );

/** Slides at the back are this faint. */
const FAINT = 0.2;

const clamp = ( value: number, least: number, most: number ) =>
	Math.min( Math.max( value, least ), most );

/**
 * Whether the slides stand in a circle. Call it with the settings the slider
 * runs with: a marquee, rows and a vertical slider have the effect Slide.
 *
 * @param attributes                Block attributes.
 * @param attributes.carouselEffect
 */
export const isRing = ( {
	carouselEffect,
}: Partial< Pick< ImageSliderAttributes, 'carouselEffect' > > ): boolean =>
	carouselEffect === RING;

/**
 * The columns that tell how many copies a loop needs.
 *
 * @param effect  Effect of the slider.
 * @param columns Slides in view on each device.
 */
export const columnsToFill = < Column >(
	effect: string | undefined,
	columns: Column[]
): ( Column | number )[] => {
	if ( effect === LINEUP ) {
		return [ LINEUP_SLIDES ];
	}
	return effect === RING ? [ FULL_RING ] : columns;
};

/**
 * How many places the circle has.
 *
 * @param count Number of slides, with the copies.
 */
export const ringPlaces = ( count: number ): number =>
	clamp( count, MIN_PLACES, MAX_PLACES );

/**
 * The radius of the circle, so that neighbors stand a gap apart.
 *
 * @param size   Width of a slide.
 * @param gap    Room between two slides.
 * @param places Number of places.
 */
export const ringRadius = (
	size: number,
	gap: number,
	places: number
): number => ( size + gap ) / ( 2 * Math.sin( Math.PI / places ) );

/**
 * The distance of the eye from the front slide.
 *
 * @param radius Radius of the circle.
 */
export const ringPerspective = ( radius: number ): number => radius * EYE;

/** Where a slide stands. */
export interface RingPlace {
	/** Places from the front, below zero for a slide that comes later. */
	at: number;
	opacity: number;
	/** Behind the front half. */
	isBehind: boolean;
	/** Nearest to the front, also after a full turn. */
	isFront: boolean;
}

/**
 * Where a slide stands in the circle.
 *
 * @param progress Its place in the row, counted from the active slide.
 * @param count    Number of slides, with the copies.
 * @param before   Where it stood, so that it takes the short way.
 */
export const ringPlace = (
	progress: number,
	count: number,
	before?: number
): RingPlace => {
	const places = ringPlaces( count );
	let at = progress;
	if ( count >= places ) {
		// Around the front, or around its last place where all have a place.
		const middle = count === places ? before ?? 0 : 0;
		at = progress - count * Math.round( ( progress - middle ) / count );
	}
	const cosine = Math.cos( ( at / places ) * 2 * Math.PI );
	// No place left in the circle.
	const isOut = count !== places && Math.abs( at ) > places / 2;
	const faint =
		cosine > 0.4 ? 1 : 1 - ( ( 0.4 - cosine ) / 1.4 ) * ( 1 - FAINT );
	const edge = clamp( ( Math.abs( cosine - EDGE_ON ) - 0.03 ) * 8, 0, 1 );
	return {
		at,
		opacity: isOut ? 0 : faint * edge,
		isBehind: isOut || cosine < 0.6,
		isFront: ! isOut && cosine > Math.cos( Math.PI / places ),
	};
};
