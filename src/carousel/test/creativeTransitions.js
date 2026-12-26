/**
 * Internal dependencies
 */
import {
	CREATIVE_TRANSITION_STYLES,
	creativeTransition,
} from '../creativeTransitions';

describe( 'Shared carousel: creative transitions', () => {
	it( 'has five, and the first is the default', () => {
		expect( CREATIVE_TRANSITION_STYLES ).toEqual( [
			'push',
			'tilt',
			'depth',
			'shift',
			'corner',
		] );
	} );

	it.each( CREATIVE_TRANSITION_STYLES )(
		'%s says how both slides move, unlike any other',
		( style ) => {
			const transition = creativeTransition( style );
			for ( const slide of [ transition.prev, transition.next ] ) {
				expect( slide.translate ).toHaveLength( 3 );
			}
			CREATIVE_TRANSITION_STYLES.filter(
				( name ) => name !== style
			).forEach( ( name ) =>
				expect( creativeTransition( name ) ).not.toEqual( transition )
			);
		}
	);

	it( 'push leaves no edge of the other slides in the frame', () => {
		const { prev, next } = creativeTransition( 'push' );
		// Swiper's stylesheet has a perspective of 1200px.
		for ( const { translate } of [ prev, next ] ) {
			const scale = 1200 / ( 1200 - translate[ 2 ] );
			const middle = Math.abs( parseFloat( translate[ 0 ] ) ) * scale;
			expect( middle - 50 * scale ).toBeGreaterThan( 50 );
		}
	} );

	it.each( [ 'stack', 'toString', '', undefined, null ] )(
		'uses the first for %p',
		( style ) => {
			expect( creativeTransition( style ) ).toEqual(
				creativeTransition( 'push' )
			);
		}
	);

	it( 'returns numbers that nothing else uses', () => {
		creativeTransition( 'tilt' ).prev.translate[ 0 ] = 0;
		expect( creativeTransition( 'tilt' ).prev.translate[ 0 ] ).toBe(
			'-20%'
		);
	} );
} );
