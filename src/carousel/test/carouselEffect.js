/**
 * Internal dependencies
 */
import {
	canFade,
	resolveCarouselDirection,
	resolveCarouselEffect,
	showsThumbStrip,
} from '../carouselEffect';
import verticalHeightProperty from '../styling/verticalHeight';

jest.mock(
	'@Carousel/carouselEffect',
	() => jest.requireActual( '../carouselEffect' ),
	{ virtual: true }
);

// The same cases as tests/phpunit/Carousel/CarouselEffectTest.php: the PHP
// class decides for the front end, this file for the editor.
const ONE = { carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 } };
const STAGE = { stage: true };
const PAGED = { paged: true };

describe( 'Shared carousel: effect, direction and thumbnail strip', () => {
	it( 'keeps a one-at-a-time effect only where one slide shows', () => {
		expect( resolveCarouselEffect() ).toBe( 'slide' );
		expect( resolveCarouselEffect( { carouselEffect: 'creative' } ) ).toBe(
			'slide'
		);
		expect( resolveCarouselEffect( { carouselEffect: 'coverflow' } ) ).toBe(
			'coverflow'
		);
		[ 'fade', 'cube', 'flip', 'cards' ].forEach( ( carouselEffect ) => {
			const set = { carouselEffect };
			expect( resolveCarouselEffect( set ) ).toBe( 'slide' );
			expect( resolveCarouselEffect( { ...set, ...ONE } ) ).toBe(
				carouselEffect
			);
			expect( resolveCarouselEffect( set, STAGE ) ).toBe(
				carouselEffect
			);
			expect(
				resolveCarouselEffect(
					{ ...set, carouselMode: 'marquee' },
					PAGED
				)
			).toBe( carouselEffect );
		} );
	} );

	it( 'knows where one slide shows at a time', () => {
		expect( canFade() ).toBe( false );
		expect( canFade( ONE ) ).toBe( true );
		expect( canFade( { carouselPerColumn: { Desktop: 1 } } ) ).toBe(
			false
		);
		expect(
			canFade( { carouselPerColumn: { Desktop: '1', Tablet: 1 } } )
		).toBe( true );
		expect( canFade( { ...ONE, carouselMode: 'marquee' } ) ).toBe( false );
		expect( canFade( { ...ONE, carouselMode: 'mobile-only' } ) ).toBe(
			false
		);
		expect( canFade( { ...ONE, enableSpotlight: true } ) ).toBe( false );
		expect( canFade( {}, STAGE ) ).toBe( true );
		expect( canFade( { enableSpotlight: true }, STAGE ) ).toBe( false );
		expect(
			canFade( { enableSpotlight: true, carouselMode: 'marquee' }, PAGED )
		).toBe( true );
	} );

	it( 'shows the thumbnail strip only in a standard card carousel', () => {
		const on = { showThumbsNav: true };
		expect( showsThumbStrip() ).toBe( false );
		expect( showsThumbStrip( on ) ).toBe( true );
		expect( showsThumbStrip( { ...on, carouselMode: 'marquee' } ) ).toBe(
			false
		);
		expect(
			showsThumbStrip( { ...on, carouselMode: 'mobile-only' } )
		).toBe( false );
		expect( showsThumbStrip( on, STAGE ) ).toBe( false );
		expect( showsThumbStrip( on, PAGED ) ).toBe( false );
	} );

	it( 'runs vertically only where the carousel can', () => {
		const vertical = { carouselDirection: 'vertical' };
		expect( resolveCarouselDirection() ).toBe( 'horizontal' );
		expect(
			resolveCarouselDirection( { carouselDirection: 'diagonal' } )
		).toBe( 'horizontal' );
		expect( resolveCarouselDirection( vertical ) ).toBe( 'vertical' );
		expect(
			resolveCarouselDirection( {
				...vertical,
				...ONE,
				carouselEffect: 'fade',
			} )
		).toBe( 'vertical' );
		// A 3D effect that fell back to slide runs vertically.
		expect(
			resolveCarouselDirection( { ...vertical, carouselEffect: 'cube' } )
		).toBe( 'vertical' );
		[ 'coverflow', 'cube', 'flip', 'cards' ].forEach( ( carouselEffect ) =>
			expect(
				resolveCarouselDirection( {
					...vertical,
					...ONE,
					carouselEffect,
				} )
			).toBe( 'horizontal' )
		);
		expect(
			resolveCarouselDirection( { ...vertical, carouselMode: 'marquee' } )
		).toBe( 'horizontal' );
		expect(
			resolveCarouselDirection( { ...vertical, enableSpotlight: true } )
		).toBe( 'horizontal' );
		expect( resolveCarouselDirection( vertical, STAGE ) ).toBe(
			'horizontal'
		);
		expect( resolveCarouselDirection( vertical, PAGED ) ).toBe(
			'horizontal'
		);
	} );

	it( 'reads the layout from its argument, never from an attribute', () => {
		// A block without layouts may still carry a stray attribute of that name.
		const stray = {
			carouselDirection: 'vertical',
			showThumbsNav: true,
			carouselEffect: 'fade',
			postLayoutMode: 'grid',
		};
		expect( resolveCarouselEffect( stray ) ).toBe( 'slide' );
		expect( resolveCarouselDirection( stray ) ).toBe( 'vertical' );
		expect( showsThumbStrip( stray ) ).toBe( true );
	} );

	it( 'sets the vertical height only for a vertical carousel', () => {
		const attributes = {
			carouselDirection: 'vertical',
			carouselVerticalHeight: { Desktop: 520, Tablet: '', Mobile: 360 },
		};
		expect( verticalHeightProperty( attributes, 'Desktop' ) ).toBe(
			'--gslider-vertical-height: 520px;'
		);
		expect( verticalHeightProperty( attributes, 'Tablet' ) ).toBe( '' );
		expect( verticalHeightProperty( attributes, 'Desktop', PAGED ) ).toBe(
			''
		);
		expect( verticalHeightProperty( attributes, 'Mobile', STAGE ) ).toBe(
			''
		);
	} );
} );
