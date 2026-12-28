/** The decisions of a pull down. The gesture itself is in the browser tests. */
import { describe, expect, it } from 'vitest';
import { latchDirection, shouldDismiss } from '../../src/core/dismiss.js';

describe( 'whose drag it is', () => {
	it.each( [
		[ 0, 0, null ],
		[ 0, 9.9, null ],
		[ 6, -7, null ],
		[ 0, 10, 'down' ],
		[ 7, 8, 'down' ],
		[ -7, 8, 'down' ],
		// The line itself belongs to the engine.
		[ 10, 10, 'engine' ],
		[ -20, 10, 'engine' ],
		[ 40, 0, 'engine' ],
		[ 0, -30, 'engine' ],
		[ NaN, 30, null ],
		[ 0, NaN, null ],
	] )( '%s to the right and %s down: %s', ( dx, dy, expected ) => {
		expect( latchDirection( dx, dy ) ).toBe( expected );
	} );
} );

describe( 'a release', () => {
	it.each( [
		[ 'past a quarter of the stage', 151, 600, 0, true ],
		[ 'at a quarter', 150, 600, 0, false ],
		[ 'after a flick', 40, 600, 0.6, true ],
		[ 'after a flick that is too short', 39, 600, 5, false ],
		[ 'that is too slow', 100, 600, 0.5, false ],
		[ 'above the place of the press', -200, 600, -3, false ],
		[ 'without a way', 0, 600, 9, false ],
		[ 'with no speed to be told', 60, 600, NaN, false ],
		[ 'without a place', NaN, 600, 1, false ],
		[ 'without an end', Infinity, 600, 1, false ],
		[ 'on a stage without a height', 100, 0, 1, false ],
		[ 'on a stage without a size', 100, NaN, 1, false ],
	] )( '%s', ( _, distance, height, velocity, expected ) => {
		expect( shouldDismiss( distance, height, velocity ) ).toBe( expected );
	} );
} );
