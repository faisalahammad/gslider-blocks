import { canZoomOn, hasSlowZoom, playPauseForZoom } from '../slowZoom';

describe( 'hasSlowZoom', () => {
	it.each( [
		[ 'in', true ],
		[ 'out', true ],
		[ 'none', false ],
		[ undefined, false ],
	] )( 'is, for %s, %s', ( kenBurnsEffect, expected ) => {
		expect( hasSlowZoom( { kenBurnsEffect } ) ).toBe( expected );
	} );
} );

describe( 'canZoomOn', () => {
	it.each( [
		[ 1, true ],
		[ '1.4', true ],
		[ 2, false ],
		[ '3', false ],
	] )( 'is, with %s columns, %s', ( Desktop, expected ) => {
		expect( canZoomOn( { Desktop }, 'Desktop' ) ).toBe( expected );
	} );

	it( 'takes the columns of save() where none are set', () => {
		expect( canZoomOn( {}, 'Desktop' ) ).toBe( false );
		expect( canZoomOn( undefined, 'Tablet' ) ).toBe( false );
		expect( canZoomOn( {}, 'Mobile' ) ).toBe( true );
	} );

	it( 'is off where the slides have their natural width', () => {
		const natural = { Desktop: true, Tablet: false, Mobile: true };
		expect( canZoomOn( { Desktop: 1 }, 'Desktop', natural ) ).toBe( false );
		expect( canZoomOn( { Tablet: 1 }, 'Tablet', natural ) ).toBe( true );
	} );
} );

describe( 'playPauseForZoom', () => {
	it.each( [ 'in', 'out' ] )(
		'turns the button on with %s while Autoplay is on',
		( effect ) => {
			expect( playPauseForZoom( effect, { autoplay: true } ) ).toEqual( {
				autoplay: true,
				showPlayPause: true,
			} );
		}
	);

	it( 'leaves a button off that the author turned off', () => {
		expect(
			playPauseForZoom( 'in', { autoplay: true, showPlayPause: false } )
		).toEqual( { autoplay: true } );
	} );

	it( 'changes nothing without Autoplay or without a zoom', () => {
		expect( playPauseForZoom( 'in', { autoplay: false } ) ).toEqual( {} );
		expect( playPauseForZoom( 'none', { autoplay: true } ) ).toEqual( {} );
	} );
} );
