import { describe, expect, it } from 'vitest';
import { safeSrcset } from '../../src/core/url.js';
import type { Point, ZoomState } from '../../src/engines/engine.js';
import {
	atEdge,
	clampOffset,
	filePixelWidth,
	glideStep,
	itemMaxRatio,
	panBounds,
	toggleRatio,
	wheelRatio,
	zoomAround,
	type Direction,
} from '../../src/zoom/math.js';

/** A wide image that leaves 100 pixels free above and below it. */
const box = {
	fitted: { width: 1000, height: 600 },
	stage: { width: 1000, height: 800 },
};
const fitted = { ratio: 1, x: 0, y: 0 };
const centre = { x: 0, y: 0 };
const BAD = [ 0, -0, -1, NaN, Infinity, -Infinity ];
const NOT_FINITE = [ NaN, Infinity, -Infinity ];

/** Numbers that are the same in every run. */
function random( seed: number ) {
	return ( min: number, max: number ) => {
		seed = ( seed * 48271 ) % 2147483647;
		return min + ( ( max - min ) * seed ) / 2147483647;
	};
}

describe( 'itemMaxRatio', () => {
	it( 'goes up to the pixels of the file', () => {
		for ( const [ zoomMax, pixels, width, density, expected ] of [
			// A file of the size it is shown in, and a smaller one.
			[ 4, 1000, 1000, 1, 1 ],
			[ 4, 300, 1000, 1, 1 ],
			[ 4, 300, 300, 1, 1 ],
			// One pixel of the file for one of the screen.
			[ 4, 3000, 1000, 1, 3 ],
			[ 4, 3000, 1000, 1.5, 2 ],
			[ 4, 3000, 1000, 2, 1.5 ],
			// A screen with 3 counts as one with 2.
			[ 4, 3000, 1000, 3, 1.5 ],
			[ 4, 1500, 1000, 2, 1 ],
			// A page that the visitor made smaller.
			[ 4, 1000, 1000, 0.5, 2 ],
			// The option.
			[ 4, 9000, 1000, 1, 4 ],
			[ 2.5, 9000, 1000, 1, 2.5 ],
			[ 1, 9000, 1000, 1, 1 ],
			[ 0.5, 9000, 1000, 1, 1 ],
			[ 8, 90000, 1000, 1, 8 ],
			[ 100, 90000, 1000, 1, 8 ],
		] as const ) {
			expect(
				itemMaxRatio( zoomMax, pixels, width, density )
			).toBeCloseTo( expected, 10 );
		}
	} );

	it( 'is 1 when a number is wrong', () => {
		for ( const bad of BAD ) {
			expect( itemMaxRatio( bad, 3000, 1000, 1 ) ).toBe( 1 );
			expect( itemMaxRatio( 4, bad, 1000, 1 ) ).toBe( 1 );
			expect( itemMaxRatio( 4, 3000, bad, 1 ) ).toBe( 1 );
			expect( itemMaxRatio( 4, 3000, 1000, bad ) ).toBe( 1 );
		}
	} );
} );

describe( 'toggleRatio', () => {
	it( 'is 2, or the limit when that is lower', () => {
		for ( const [ limit, expected ] of [
			[ 1, 1 ],
			[ 1.3, 1.3 ],
			[ 2, 2 ],
			[ 4, 2 ],
			[ 0.5, 1 ],
			...BAD.map( ( bad ) => [ bad, 1 ] as const ),
		] as const ) {
			expect( toggleRatio( limit ) ).toBe( expected );
		}
	} );
} );

describe( 'panBounds', () => {
	it( 'reaches from the centre to where the edges meet', () => {
		for ( const [ ratio, x, y ] of [
			[ 1, 0, 0 ],
			// The height is still smaller than the stage.
			[ 1.2, 100, 0 ],
			[ 4 / 3, 1000 / 6, 0 ],
			[ 2, 500, 200 ],
			[ 4, 1500, 800 ],
		] as const ) {
			const bounds = panBounds( ratio, box );
			expect( bounds.x ).toBeCloseTo( x, 10 );
			expect( bounds.y ).toBeCloseTo( y, 10 );
		}
	} );

	it( 'is 0 when a number is wrong', () => {
		for ( const bad of [ ...BAD, 1e308 ] ) {
			expect( panBounds( bad, box ) ).toEqual( centre );
		}
		for ( const bad of BAD ) {
			const size = { width: bad, height: bad };
			expect( panBounds( 2, { ...box, fitted: size } ) ).toEqual(
				centre
			);
			expect( panBounds( 2, { ...box, stage: size } ) ).toEqual( centre );
		}
	} );
} );

describe( 'clampOffset', () => {
	it( 'moves the image back to its bounds, on each axis alone', () => {
		for ( const [ x, y, keptX, keptY ] of [
			[ 0, 0, 0, 0 ],
			[ 499, -199, 499, -199 ],
			[ 501, 0, 500, 0 ],
			[ -9999, 9999, -500, 200 ],
			[ 10, 201, 10, 200 ],
		] as const ) {
			expect( clampOffset( { ratio: 2, x, y }, box ) ).toEqual( {
				ratio: 2,
				x: keptX,
				y: keptY,
			} );
		}
		expect( clampOffset( { ratio: 1, x: -5, y: -5 }, box ) ).toEqual(
			fitted
		);
	} );

	it( 'gives numbers for what is none', () => {
		for ( const bad of NOT_FINITE ) {
			expect( clampOffset( { ratio: 2, x: bad, y: 50 }, box ) ).toEqual( {
				ratio: 2,
				x: 0,
				y: 50,
			} );
			expect( clampOffset( { ratio: 2, x: 50, y: bad }, box ).y ).toBe(
				0
			);
		}
		for ( const bad of BAD ) {
			expect( clampOffset( { ratio: bad, x: 5, y: 5 }, box ) ).toEqual(
				fitted
			);
		}
	} );
} );

describe( 'zoomAround', () => {
	/** The point of the fitted image that lies under a point of the stage. */
	const under = ( { ratio, x, y }: ZoomState, point: Point ) => ( {
		x: ( point.x - x ) / ratio,
		y: ( point.y - y ) / ratio,
	} );

	it( 'keeps what is under the point in place', () => {
		const next = random( 7 );
		let count = 0;
		for ( let run = 0; run < 5000; run++ ) {
			const from = clampOffset(
				{
					ratio: next( 1, 8 ),
					x: next( -4000, 4000 ),
					y: next( -4000, 4000 ),
				},
				box
			);
			const point = { x: next( -500, 500 ), y: next( -400, 400 ) };
			const ratio = next( 1, 8 );
			const to = zoomAround( from, ratio, point, 8, box );
			expect( to.ratio ).toBe( ratio );

			const bounds = panBounds( ratio, box );
			const before = under( from, point );
			const after = under( to, point );
			// In pixels of the stage. A clamped axis cannot keep the point.
			for ( const axis of [ 'x', 'y' ] as const ) {
				if ( Math.abs( to[ axis ] ) < bounds[ axis ] ) {
					count++;
					expect(
						Math.abs( after[ axis ] - before[ axis ] ) * ratio
					).toBeLessThan( 0.001 );
				}
			}
		}
		expect( count ).toBeGreaterThan( 1000 );
	} );

	it( 'grows around the centre, a corner and a point between', () => {
		expect( zoomAround( fitted, 2, centre, 4, box ) ).toEqual( {
			ratio: 2,
			x: 0,
			y: 0,
		} );
		// The corner of the image stays, so no gap opens at the stage.
		expect( zoomAround( fitted, 2, { x: 500, y: 400 }, 4, box ) ).toEqual( {
			ratio: 2,
			x: -500,
			y: -200,
		} );
		expect( zoomAround( fitted, 2, { x: -100, y: 50 }, 4, box ) ).toEqual( {
			ratio: 2,
			x: 100,
			y: -50,
		} );
	} );

	it( 'comes back to the fitted image from anywhere', () => {
		for ( const x of [ -1500, 0, 700 ] ) {
			const from = { ratio: 4, x, y: 800 };
			const point = { x: 321, y: -123 };
			expect( zoomAround( from, 1, point, 4, box ) ).toEqual( fitted );
			expect( zoomAround( from, 0.1, point, 4, box ) ).toEqual( fitted );
		}
	} );

	it( 'stops at the limit', () => {
		expect( zoomAround( fitted, 99, centre, 2.5, box ).ratio ).toBe( 2.5 );
		expect( zoomAround( fitted, 2, centre, 1, box ) ).toEqual( fitted );
		expect( zoomAround( fitted, 2, centre, 0.5, box ) ).toEqual( fitted );
		// The limit went down, after a resize.
		expect(
			zoomAround( { ratio: 4, x: 1500, y: 0 }, 4, centre, 2, box )
		).toEqual( { ratio: 2, x: 500, y: 0 } );
	} );

	it( 'returns the state as it was when a number is wrong', () => {
		const from = { ratio: 2, x: 10, y: 20 };
		for ( const bad of BAD ) {
			const size = { width: bad, height: 5 };
			expect( zoomAround( from, bad, centre, 4, box ) ).toBe( from );
			expect( zoomAround( from, 3, centre, bad, box ) ).toBe( from );
			expect(
				zoomAround( from, 3, centre, 4, { ...box, fitted: size } )
			).toBe( from );
			expect(
				zoomAround( from, 3, centre, 4, { ...box, stage: size } )
			).toBe( from );
		}
		for ( const bad of NOT_FINITE ) {
			expect( zoomAround( from, 3, { x: bad, y: 0 }, 4, box ) ).toBe(
				from
			);
			expect( zoomAround( from, 3, { x: 0, y: bad }, 4, box ) ).toBe(
				from
			);
			expect(
				zoomAround( { ...from, x: bad }, 3, centre, 4, box )
			).toEqual( fitted );
		}
	} );

	it( 'never leaves its limits, whatever comes in', () => {
		const next = random( 11 );
		const odd = [ ...BAD, 1e-320, 1e308, -1e308, Number.MAX_VALUE ];
		const any = () =>
			next( 0, 1 ) < 0.3
				? odd[ Math.floor( next( 0, odd.length ) ) ]!
				: next( -10, 3000 );
		let state: ZoomState = fitted;
		for ( let run = 0; run < 20000; run++ ) {
			const maxRatio = itemMaxRatio( any(), any(), any(), any() );
			expect( maxRatio ).toBeGreaterThanOrEqual( 1 );
			expect( maxRatio ).toBeLessThanOrEqual( 8 );

			state = zoomAround( state, any(), { x: any(), y: any() }, 8, box );
			expect( state.ratio ).toBeGreaterThanOrEqual( 1 );
			expect( state.ratio ).toBeLessThanOrEqual( 8 );
			const bounds = panBounds( state.ratio, box );
			expect( Math.abs( state.x ) ).toBeLessThanOrEqual( bounds.x );
			expect( Math.abs( state.y ) ).toBeLessThanOrEqual( bounds.y );
		}
	} );
} );

describe( 'atEdge', () => {
	const edges = ( state: ZoomState ) =>
		( [ 'left', 'right', 'up', 'down' ] as Direction[] ).filter(
			( direction ) => atEdge( state, direction, box )
		);

	it( 'names the ways the image cannot move', () => {
		expect( edges( fitted ) ).toEqual( [ 'left', 'right', 'up', 'down' ] );
		expect( edges( { ratio: 1.2, x: 0, y: 0 } ) ).toEqual( [
			'up',
			'down',
		] );
		expect( edges( { ratio: 2, x: 0, y: 0 } ) ).toEqual( [] );
		expect( edges( { ratio: 2, x: -500, y: 200 } ) ).toEqual( [
			'left',
			'down',
		] );
		expect( edges( { ratio: 2, x: 499.6, y: -199 } ) ).toEqual( [
			'right',
		] );
	} );
} );

describe( 'filePixelWidth', () => {
	const A = 'https://example.com/a.jpg';
	const B = 'https://example.com/b,w_800,h_600.jpg';
	const image = ( srcset: string, currentSrc: string, naturalWidth = 500 ) =>
		filePixelWidth( {
			srcset: srcset && safeSrcset( srcset )!,
			currentSrc,
			naturalWidth,
		} );

	it( 'reads the width of the file in use from its descriptor', () => {
		expect( image( `${ A } 480w, ${ B } 1600w`, B ) ).toBe( 1600 );
		expect( image( `${ A } 480w, ${ B } 1600w`, A ) ).toBe( 480 );
		expect( image( `${ A } 1x, ${ B } 2x`, B ) ).toBe( 1000 );
		expect( image( `${ A }, ${ B } 1.5x`, B ) ).toBe( 750 );
		expect( image( `${ A }, ${ B } 1.5x`, A ) ).toBe( 500 );
	} );

	it( 'is the natural width without a match', () => {
		expect( image( '', A ) ).toBe( 500 );
		expect( image( `${ B } 2x`, A ) ).toBe( 500 );
		expect( image( `${ B } 2x`, '' ) ).toBe( 500 );
		expect( image( '', '', 0 ) ).toBe( 0 );
	} );
} );

describe( 'wheelRatio', () => {
	it( 'goes in when the wheel goes up, in each unit', () => {
		for ( const [ deltaY, mode, pinch, expected ] of [
			[ -100, 0, false, Math.exp( 0.2 ) ],
			[ 100, 0, false, Math.exp( -0.2 ) ],
			[ -3, 1, false, Math.exp( 0.096 ) ],
			[ -1, 2, false, Math.exp( 1.6 ) ],
			[ -10, 0, true, Math.exp( 0.1 ) ],
			[ -1, 1, true, Math.exp( 0.16 ) ],
			[ 0, 0, false, 1 ],
		] as const ) {
			expect( wheelRatio( 2, deltaY, mode, pinch, 800 ) ).toBeCloseTo(
				2 * expected,
				10
			);
		}
	} );

	it( 'changes nothing for a number that is wrong', () => {
		expect( wheelRatio( 2, NaN, 0, false, 800 ) ).toBe( 2 );
		expect( wheelRatio( 2, 1, 2, false, NaN ) ).toBe( 2 );
		expect( wheelRatio( 2, -100, 9, false, 800 ) ).toBeCloseTo(
			2 * Math.exp( 0.2 )
		);
	} );

	it( 'passes a limit, and the zoom stops there', () => {
		for ( const [ deltaY, expected ] of [
			[ -99999, 4 ],
			[ 99999, 1 ],
		] as const ) {
			const ratio = Math.min(
				4,
				Math.max( 1, wheelRatio( 2, deltaY, 0, true, 800 ) )
			);
			expect( ratio ).toBe( expected );
		}
	} );
} );

it( 'slows a glide down to rest', () => {
	let speed = 2;
	let steps = 0;
	while ( speed ) {
		const next = glideStep( speed, 0.95 );
		expect( next ).toBeLessThan( speed );
		speed = next;
		expect( ++steps ).toBeLessThan( 200 );
	}
	expect( glideStep( -2, 0.95 ) ).toBe( -1.9 );
	for ( const [ velocity, friction ] of [
		[ NaN, 0.95 ],
		[ 1, NaN ],
		[ Infinity, 0.95 ],
	] as const ) {
		expect( glideStep( velocity, friction ) ).toBe( 0 );
	}
} );
