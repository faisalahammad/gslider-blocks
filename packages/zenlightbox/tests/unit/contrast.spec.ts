// @vitest-environment node
import { expect, it } from 'vitest';
import {
	BLACK,
	blend,
	contrast,
	readColour,
	WHITE,
	worstContrast,
} from '../browser/helpers/contrast.js';

it( 'reads what a browser computes', () => {
	expect( readColour( 'rgb(1, 2, 3)' ) ).toEqual( [ 1, 2, 3, 1 ] );
	expect( readColour( 'rgba(0, 0, 0, 0.6)' ) ).toEqual( [ 0, 0, 0, 0.6 ] );
	expect( readColour( 'rgb(0 0 0 / 0.5)' ) ).toEqual( [ 0, 0, 0, 0.5 ] );
	for ( const text of [ 'red', '#fff', 'rgb(1, 2)', 'color(srgb 0 0 0)' ] ) {
		expect( () => readColour( text ) ).toThrow( text );
	}
} );

it( 'lays a colour over another', () => {
	expect( blend( [ 0, 0, 0, 0.5 ], WHITE ) ).toEqual( [
		127.5, 127.5, 127.5, 1,
	] );
	expect( blend( [ 255, 0, 0, 0.2 ], BLACK ) ).toEqual( [ 51, 0, 0, 1 ] );
	expect( blend( WHITE, BLACK ) ).toEqual( WHITE );
	expect( blend( [ 9, 9, 9, 0 ], BLACK ) ).toEqual( BLACK );
} );

it.each( [
	[ 'rgb(0, 0, 0)', 21 ],
	[ 'rgb(255, 255, 255)', 1 ],
	// The grey next to the limit for text, on both sides of it.
	[ 'rgb(118, 118, 118)', 4.54 ],
	[ 'rgb(119, 119, 119)', 4.48 ],
	[ 'rgb(255, 0, 0)', 4 ],
	[ 'rgb(0, 0, 255)', 8.59 ],
] )( 'counts %s on white as %s', ( colour, expected ) => {
	expect( contrast( readColour( colour ), WHITE ) ).toBeCloseTo(
		expected,
		2
	);
	expect( contrast( WHITE, readColour( colour ) ) ).toBeCloseTo(
		expected,
		2
	);
} );

it( 'takes the worse of a white and a black image', () => {
	// White on half black: 21 over a black image, less over a white one.
	expect( worstContrast( WHITE, [ 0, 0, 0, 0.5 ] ) ).toBeCloseTo( 3.98, 1 );
	expect( worstContrast( BLACK, [ 255, 255, 255, 0.5 ] ) ).toBeCloseTo(
		5.28,
		1
	);
	expect( worstContrast( WHITE, [ 0, 0, 0, 0 ] ) ).toBe( 1 );
} );
