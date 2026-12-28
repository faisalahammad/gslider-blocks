import type { ImageSliderAttributes } from './types';

/** The effect that stands the slides on one line, each lower than the last. */
export const LINEUP = 'lineup';

/** The class that asks for it, on the page and in the editor. */
export const LINEUP_CLASS = 'is-effect-lineup';

/**
 * Slides in view, as the loop counts them: the row goes on past both edges, also
 * while it moves. The loop of a plain row asks for fewer.
 */
export const LINEUP_SLIDES = 7;

/**
 * How much of the front slide the next ones show, and the ones before it. The
 * two sides differ on purpose. Any further one is like the last. `_lineup.scss`
 * has the first three for the time before the slider runs.
 */
const NEXT = [
	{ width: 0.38, height: 0.8 },
	{ width: 0.27, height: 0.57 },
	{ width: 0.2, height: 0.37 },
];
const BEFORE = [
	{ width: 0.29, height: 0.64 },
	{ width: 0.23, height: 0.44 },
	{ width: 0.15, height: 0.27 },
];

/** Where the front slide stands: its share of the room beside it. */
const FRONT = 0.45;

/** The same for the first slide of a row that ends, and for the last one. */
const FIRST = 0.12;
const LAST = 1 - FIRST;

const mix = ( from: number, to: number, share: number ) =>
	from + ( to - from ) * share;

/**
 * Whether the slides stand on one line. Call it with the settings the slider runs
 * with, as isRing().
 *
 * @param attributes                Block attributes.
 * @param attributes.carouselEffect
 */
export const isLineup = ( {
	carouselEffect,
}: Partial< Pick< ImageSliderAttributes, 'carouselEffect' > > ): boolean =>
	carouselEffect === LINEUP;

/** What a slide shows, as parts of the front slide, and where. */
export interface LineupPlace {
	width: number;
	height: number;
	/** From the start of the front slide in pixels. */
	start: number;
}

/**
 * A slide that rests.
 *
 * @param at   Places from the front, below zero for one before it.
 * @param size Width of the front slide.
 * @param gap  Room between two slides.
 */
const restingPlace = ( at: number, size: number, gap: number ): LineupPlace => {
	if ( ! at ) {
		return { width: 1, height: 1, start: 0 };
	}
	const side = at > 0 ? NEXT : BEFORE;
	const steps = Math.abs( at );
	const shapeOf = ( step: number ) =>
		side[ Math.min( step, side.length ) - 1 ];
	// Up to it on the one side, with it on the other.
	let widths = at > 0 ? 1 : shapeOf( steps ).width;
	for ( let step = 1; step < steps; step++ ) {
		widths += shapeOf( step ).width;
	}
	const start = widths * size + steps * gap;
	return { ...shapeOf( steps ), start: at > 0 ? start : -start };
};

/**
 * Where a slide stands and how much of it shows.
 *
 * @param at   Places from the front, with a part of one while it moves.
 * @param size Width of the front slide.
 * @param gap  Room between two slides.
 */
export const lineupPlace = (
	at: number,
	size: number,
	gap: number
): LineupPlace => {
	const from = Math.floor( at );
	const one = restingPlace( from, size, gap );
	const other = restingPlace( from + 1, size, gap );
	const share = at - from;
	return {
		width: mix( one.width, other.width, share ),
		height: mix( one.height, other.height, share ),
		start: mix( one.start, other.start, share ),
	};
};

/**
 * The share of the room that is before the front slide. Without a loop the first
 * slide stands near the start and the last one near the end, as nothing is beside
 * it.
 *
 * @param active Place of the front slide in the row.
 * @param count  Number of slides.
 * @param loops  Whether the row has no end.
 */
export const lineupFront = (
	active: number,
	count: number,
	loops: boolean
): number => {
	if ( loops ) {
		return FRONT;
	}
	const last = count - 1;
	if ( ! last ) {
		return 0.5;
	}
	const place = Math.min( Math.max( active, 0 ), last );
	if ( last === 1 ) {
		return mix( FIRST, LAST, place );
	}
	return place < 1
		? mix( FIRST, FRONT, place )
		: mix( FRONT, LAST, Math.max( place - last + 1, 0 ) );
};

/**
 * The place of a slide in a row without an end: the nearest one to the front. The
 * side with the larger slides gets the odd one.
 *
 * @param at    Places from the front.
 * @param count Number of slides, with the copies.
 */
export const nearestPlace = ( at: number, count: number ): number =>
	at - count * Math.round( ( at - 0.3 ) / count );
