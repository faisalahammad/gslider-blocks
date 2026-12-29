import { usesFeature } from './compareTypes/features';
import type { BeforeAfterAttributes } from './types';

export type SweepAttributes = Partial<
	Pick<
		BeforeAfterAttributes,
		| 'compareType'
		| 'autoSweep'
		| 'autoSweepFrom'
		| 'autoSweepTo'
		| 'moveWithScroll'
	>
>;

/** Closer together than this, in percent, the ends are no path. */
const SHORTEST = 5;

/**
 * One end of the path.
 *
 * @param stored   What the block stores.
 * @param fallback Position for a value that is no number.
 * @return Whole number from 0 to 100.
 */
const toEnd = ( stored: unknown, fallback: number ) =>
	/^-?\d+(\.\d+)?$/.test( String( stored ) )
		? Math.round( Math.min( 100, Math.max( 0, Number( stored ) ) ) )
		: fallback;

/**
 * Between which positions the divider travels by itself.
 * BeforeAfterRenderer::sweep_path() decides the same.
 *
 * @param attributes                Block attributes.
 * @param attributes.compareType    Not every type has something that travels.
 * @param attributes.autoSweep      Whether the divider travels.
 * @param attributes.autoSweepFrom  One end.
 * @param attributes.autoSweepTo    The other end.
 * @param attributes.moveWithScroll Whether the page scroll moves it: that wins.
 * @return The lower and the higher end, or nothing when the divider stands still.
 */
const sweepPath = ( {
	compareType,
	autoSweep,
	autoSweepFrom,
	autoSweepTo,
	moveWithScroll,
}: SweepAttributes ) => {
	const from = toEnd( autoSweepFrom, 0 );
	const to = toEnd( autoSweepTo, 100 );
	return usesFeature( compareType, 'movement' ) &&
		autoSweep === true &&
		moveWithScroll !== true &&
		Math.abs( to - from ) >= SHORTEST
		? { from: Math.min( from, to ), to: Math.max( from, to ) }
		: null;
};

export default sweepPath;
