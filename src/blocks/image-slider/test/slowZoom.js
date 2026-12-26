import {
	canZoomOn,
	hasSlowZoom,
	playPauseForZoom,
	slowZoomRest,
} from '../slowZoom';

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

describe( 'slowZoomRest', () => {
	it( 'is large only on a device that shows one slide', () => {
		const attributes = {
			carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 2 },
			carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
			kenBurnsScale: { Desktop: 1.3, Tablet: 1.3, Mobile: 1.3 },
		};
		expect( slowZoomRest( attributes, 'Desktop' ) ).toBe( 'none' );
		expect( slowZoomRest( attributes, 'Tablet' ) ).toBe( 'scale(1.3)' );
		expect( slowZoomRest( attributes, 'Mobile' ) ).toBe( 'none' );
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
