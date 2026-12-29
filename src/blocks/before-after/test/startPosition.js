import startPositions from '../startPosition';

// BeforeAfterRendererTest::test_start_position() checks the same for PHP.
it.each( [
	[ { Desktop: '30', Tablet: '', Mobile: '' }, [ 30, 30, 30 ] ],
	[ { Desktop: 0.00001 }, [ 0, 0, 0 ] ],
	[ { Desktop: -1, Tablet: 100.5 }, [ 50, 50, 50 ] ],
	[ { Desktop: 30, Tablet: [ 70 ] }, [ 30, 50, 50 ] ],
	[ { Desktop: 30, Tablet: { toString: 1 } }, [ 30, 50, 50 ] ],
	[ { Desktop: 30, Mobile: true }, [ 30, 30, 50 ] ],
] )( 'takes numbers from 0 to 100 only: %j', ( stored, expected ) => {
	expect( Object.values( startPositions( stored ) ) ).toEqual( expected );
} );
