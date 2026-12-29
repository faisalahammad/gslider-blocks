/**
 * The math of the divider.
 */
import { directionOfTravel, dragToValue, pointToValue } from '../position';

/** A frame that starts 100px from the left and is 400px wide. */
const FRAME = { left: 100, right: 500 };

describe( 'pointToValue', () => {
	it.each( [
		[ 100, 0 ],
		[ 200, 25 ],
		[ 300, 50 ],
		[ 500, 100 ],
		// Outside the frame, on a drag that left it.
		[ 20, 0 ],
		[ 900, 100 ],
	] )( 'counts %ipx from the left edge: %i', ( x, value ) => {
		expect( pointToValue( x, FRAME, 'ltr' ) ).toBe( value );
	} );

	it.each( [
		[ 500, 0 ],
		[ 400, 25 ],
		[ 300, 50 ],
		[ 100, 100 ],
		[ 900, 0 ],
		[ 20, 100 ],
	] )(
		'counts %ipx from the right edge in a right-to-left frame: %i',
		( x, value ) => {
			expect( pointToValue( x, FRAME, 'rtl' ) ).toBe( value );
		}
	);

	it( 'keeps the fraction, so that a wide picture moves smoothly', () => {
		expect( pointToValue( 201, FRAME, 'ltr' ) ).toBe( 25.25 );
	} );

	it( 'is exact near an edge too: only a drag is stretched', () => {
		expect( pointToValue( 104, FRAME, 'ltr' ) ).toBe( 1 );
		expect( pointToValue( 120, FRAME, 'ltr' ) ).toBe( 5 );
	} );
} );

describe.each( [ 'ltr', 'rtl' ] )( 'dragToValue, %s', ( direction ) => {
	// A place in px from the edge that is 0, in a frame of 400px.
	const at = ( place ) =>
		direction === 'rtl' ? FRAME.right - place : FRAME.left + place;
	const value = ( place, hold ) =>
		dragToValue( at( place ), FRAME, direction, hold );

	/** Each way to hold the handle: place of the press, and the position. */
	const holds = [
		[ 'no handle', undefined ],
		[ 'in its center', { x: at( 200 ), value: 50 } ],
		[ '20px before its center', { x: at( 180 ), value: 50 } ],
		[ '20px after its center', { x: at( 220 ), value: 50 } ],
		// The center of the handle stays 28px from the edge.
		[ 'at 0, in its center', { x: at( 28 ), value: 0 } ],
		[ 'at 0, on its far rim', { x: at( 49 ), value: 0 } ],
		[ 'at 100, in its center', { x: at( 372 ), value: 100 } ],
		[ 'at 100, on its far rim', { x: at( 351 ), value: 100 } ],
		[ 'near 0, on its near rim', { x: at( 9 ), value: 7 } ],
	];

	it.each( holds )( 'reaches both ends, held %s', ( _, hold ) => {
		const edge = hold && at( 9 ) === hold.x ? 4 : 8;
		[ edge, 0, -50 ].forEach( ( place ) =>
			expect( value( place, hold ) ).toBe( 0 )
		);
		[ 392, 400, 450 ].forEach( ( place ) =>
			expect( value( place, hold ) ).toBe( 100 )
		);
	} );

	it.each( holds )( 'never jumps or turns back, held %s', ( _, hold ) => {
		let before = value( 0, hold );
		for ( let place = 0.5; place <= 400; place += 0.5 ) {
			const now = value( place, hold );
			expect( now ).toBeGreaterThanOrEqual( before - 1e-9 );
			// Under 4px of the divider for half a px of the pointer, also where
			// the handle is held at the very edge.
			expect( now - before ).toBeLessThan( 1 );
			before = now;
		}
	} );

	it.each( holds.slice( 1 ) )(
		'starts where the divider is, held %s',
		( _, hold ) => {
			expect( dragToValue( hold.x, FRAME, direction, hold ) ).toBeCloseTo(
				hold.value,
				9
			);
		}
	);

	it( 'stretches the last 48px before an edge', () => {
		expect( value( 28 ) ).toBe( 6 );
		expect( value( 48 ) ).toBe( 12 );
		expect( value( 60 ) ).toBe( 15 );
	} );

	it( 'keeps the distance on the way', () => {
		const hold = { x: at( 180 ), value: 50 };
		expect( value( 100, hold ) ).toBe( 30 );
		expect( value( 300, hold ) ).toBe( 80 );
	} );
} );

it( 'reaches both ends of a frame that is narrower than both ways', () => {
	const small = { left: 0, right: 60 };
	expect(
		[ 5, 30, 55 ].map( ( x ) => dragToValue( x, small, 'ltr' ) )
	).toEqual( [ 0, 50, 100 ] );
} );

describe( 'directionOfTravel', () => {
	it.each( [
		[ 0, 0, null ],
		[ 7, 0, null ],
		[ 0, -7, null ],
		[ 5, 5, null ],
		[ 8, 0, 'along' ],
		[ -8, 3, 'along' ],
		[ 30, 29, 'along' ],
		[ 0, 8, 'across' ],
		[ 3, -8, 'across' ],
		// As much across as along is no drag.
		[ 20, 20, 'across' ],
	] )( 'after %ipx sideways and %ipx down: %s', ( x, y, direction ) => {
		expect( directionOfTravel( x, y ) ).toBe( direction );
	} );
} );
