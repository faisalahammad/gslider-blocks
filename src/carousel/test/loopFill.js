import { loopCopies } from '../loopFill';

describe( 'loopCopies()', () => {
	it( 'repeats nothing where the loop has enough slides', () => {
		expect( loopCopies( [ 1, 2, 3 ], 5 ) ).toBe( 0 );
		expect( loopCopies( [ 1.4, 3, 4.2 ], 6 ) ).toBe( 0 );
	} );

	it( 'gives Swiper the slides it asks for', () => {
		// Five in view and three to move.
		expect( loopCopies( [ 1.4, 3, 4.2 ], 5 ) ).toBe( 1 );
		expect( loopCopies( [ 1.4, 3, 4.2 ], 4 ) ).toBe( 1 );
		expect( loopCopies( [ 1.4, 3, 4.2 ], 3 ) ).toBe( 2 );
	} );

	it( 'needs three slides, so that both sides show another one', () => {
		expect( loopCopies( [ 3 ], 2 ) ).toBe( 0 );
		expect( loopCopies( [ 3 ], 1 ) ).toBe( 0 );
	} );

	it( 'is enough for three slides in twelve columns', () => {
		expect( 3 * ( loopCopies( [ 12 ], 3 ) + 1 ) ).toBeGreaterThanOrEqual(
			20
		);
	} );
} );
