/**
 * When a slider has a play/pause button.
 */

/**
 * Internal dependencies
 */
import { setStopOnLastSlide } from '../lastSlide';
import { hasPlayPause, setAutoplay, showsPlayPause } from '../playPause';

describe( 'the play/pause button', () => {
	it.each( [
		[ true, true, true ],
		[ true, false, false ],
		[ true, undefined, false ],
		[ false, true, false ],
		[ undefined, true, false ],
	] )(
		'with autoplay %s and the setting %s: %s',
		( autoplay, showPlayPause, expected ) => {
			expect( showsPlayPause( { autoplay, showPlayPause } ) ).toBe(
				expected
			);
		}
	);

	describe( 'with a looping video', () => {
		const loop = {
			videoSource: 'file',
			videoFileUrl: 'https://example.com/loop.mp4',
			videoPlayback: 'background',
		};
		const shows = ( slide ) =>
			[ showsPlayPause, hasPlayPause ].map( ( rule ) =>
				rule( {
					autoplay: false,
					showPlayPause: false,
					images: [ {}, slide ],
				} )
			);

		it( 'is there whatever the settings are', () => {
			expect( shows( loop ) ).toEqual( [ true, true ] );
		} );

		it.each( [
			[ 'a hidden slide', { hidden: true } ],
			[ 'an image', { videoSource: 'html5' } ],
			[ 'a file of another type', { videoFileUrl: '/loop.txt' } ],
			[ 'a video that a click starts', { videoPlayback: '' } ],
		] )( 'is not there for %s', ( name, change ) => {
			expect( shows( { ...loop, ...change } ) ).toEqual( [
				false,
				false,
			] );
		} );
	} );

	it.each( [
		[ true, true, true ],
		[ false, false, false ],
		[ undefined, false, true ],
	] )(
		'a marquee without autoplay, with the setting %s: %s, visitors: %s',
		( showPlayPause, saved, visitors ) => {
			const attributes = {
				autoplay: false,
				carouselMode: 'marquee',
				showPlayPause,
			};
			expect( showsPlayPause( attributes ) ).toBe( saved );
			expect( hasPlayPause( attributes ) ).toBe( visitors );
		}
	);

	it.each( [
		[ true, true, true ],
		[ true, false, false ],
		[ true, undefined, true ],
		[ false, true, false ],
		[ false, undefined, false ],
	] )(
		'visitors: with autoplay %s and the setting %s: %s',
		( autoplay, showPlayPause, expected ) => {
			expect( hasPlayPause( { autoplay, showPlayPause } ) ).toBe(
				expected
			);
		}
	);

	it.each( [
		[ undefined, true ],
		[ true, true ],
	] )( 'comes with autoplay when the setting is %s', ( before, after ) => {
		expect( setAutoplay( true, before ) ).toEqual( {
			autoplay: true,
			showPlayPause: after,
		} );
		expect( setStopOnLastSlide( true, before ) ).toMatchObject( {
			autoplay: true,
			showPlayPause: after,
		} );
	} );

	it( 'stays off when the author turned it off', () => {
		expect( setAutoplay( true, false ) ).toEqual( { autoplay: true } );
		expect( setStopOnLastSlide( true, false ) ).not.toHaveProperty(
			'showPlayPause'
		);
	} );

	it.each( [ undefined, true, false ] )(
		'keeps the setting %s when autoplay is turned off',
		( before ) => {
			expect( setAutoplay( false, before ) ).toEqual( {
				autoplay: false,
			} );
		}
	);
} );
