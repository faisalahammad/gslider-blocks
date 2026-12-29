/**
 * The type Diagonal: how far the seam leans for an angle.
 */

/**
 * Internal dependencies
 */
import { slants } from '../slant';

const desktop = ( Desktop ) => slants( { Desktop } ).Desktop;

it.each( [
	[ 0, '0%' ],
	// From corner to corner.
	[ 45, '50%' ],
	[ -45, '-50%' ],
	[ 15, '13.4%' ],
	[ -30, '-28.87%' ],
	// The range control writes a text.
	[ '20', '18.2%' ],
	[ '-7.5', '-6.58%' ],
] )( 'leans for %p by %s', ( angle, slant ) => {
	expect( desktop( angle ) ).toBe( slant );
} );

it( 'stays between the corners', () => {
	expect( desktop( 90 ) ).toBe( '50%' );
	expect( desktop( '-1000' ) ).toBe( '-50%' );
} );

it.each( [ undefined, null, '', 'steep', '15deg', NaN, true, [], {} ] )(
	'has the default slant for %p',
	( angle ) => {
		expect( desktop( angle ) ).toBe( '13.4%' );
	}
);

it( 'takes the slant of the larger device where a device has none', () => {
	expect( slants( { Desktop: 45, Tablet: '', Mobile: 0 } ) ).toEqual( {
		Desktop: '50%',
		Tablet: '50%',
		Mobile: '0%',
	} );
	expect( slants( { Tablet: -45 } ) ).toEqual( {
		Desktop: '13.4%',
		Tablet: '-50%',
		Mobile: '-50%',
	} );
	expect( slants( undefined ).Mobile ).toBe( '13.4%' );
} );
