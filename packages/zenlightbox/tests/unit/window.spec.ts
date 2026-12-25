import { expect, it } from 'vitest';
import { windowIndexes } from '../../src/core/media.js';

it.each( [
	// index, count, preload, loop, expected
	[ 3, 7, 0, false, [ 3 ] ],
	[ 3, 7, 1, false, [ 3, 4, 2 ] ],
	[ 3, 7, 2, false, [ 3, 4, 2, 5, 1 ] ],
	// The first and the last item.
	[ 0, 7, 1, false, [ 0, 1 ] ],
	[ 0, 7, 2, false, [ 0, 1, 2 ] ],
	[ 6, 7, 1, false, [ 6, 5 ] ],
	[ 6, 7, 2, false, [ 6, 5, 4 ] ],
	[ 0, 7, 1, true, [ 0, 1, 6 ] ],
	[ 0, 7, 2, true, [ 0, 1, 6, 2, 5 ] ],
	[ 6, 7, 2, true, [ 6, 0, 5, 1, 4 ] ],
	// Short lists.
	[ 0, 1, 0, true, [ 0 ] ],
	[ 0, 1, 2, false, [ 0 ] ],
	[ 0, 1, 2, true, [ 0 ] ],
	[ 0, 2, 2, false, [ 0, 1 ] ],
	[ 1, 2, 1, true, [ 1, 0 ] ],
	[ 1, 2, 2, true, [ 1, 0 ] ],
	[ 1, 3, 2, false, [ 1, 2, 0 ] ],
	[ 1, 3, 2, true, [ 1, 2, 0 ] ],
] )(
	'item %i of %i with preload %i and loop %s',
	( index, count, preload, loop, expected ) => {
		expect( windowIndexes( index, count, preload, loop ) ).toEqual(
			expected
		);
	}
);
