/**
 * Internal dependencies
 */
import { prepareRise, withRunningRise } from '../rise';
import { isVertical } from '../vertical';

const onDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

describe( 'The effect Rise', () => {
	it( 'runs as a stack of slides with moving pictures', () => {
		expect( withRunningRise( { effect: 'rise', speed: 900 } ) ).toEqual( {
			effect: 'creative',
			creativeEffect: { perspective: false },
			speed: 900,
			parallax: { enabled: true },
		} );
		const other = { effect: 'fade' };
		expect( withRunningRise( other ) ).toBe( other );
	} );

	it( 'marks the picture of every slide, and nothing else', () => {
		const slider = document.createElement( 'div' );
		slider.innerHTML =
			'<div class="gslider-image-item"><a><img></a><div class="gslider-image-tooltip"></div></div>'.repeat(
				3
			);
		const marked = () =>
			[ ...slider.querySelectorAll( '[data-swiper-parallax-y]' ) ].map(
				( { nodeName } ) => nodeName
			);
		prepareRise( slider, true );
		expect( marked() ).toEqual( [ 'A', 'A', 'A' ] );

		// The next effect of the editor starts from clean slides.
		slider.querySelector( 'a' ).style.transform = 'translate3d(0, 100%, 0)';
		prepareRise( slider, false );
		expect( marked() ).toEqual( [] );
		expect( slider.querySelector( 'a' ).style.transform ).toBe( '' );
	} );

	it( 'does not go up and down', () => {
		expect(
			isVertical( {
				carouselDirection: 'vertical',
				carouselEffect: 'rise',
				carouselPerColumn: onDevices( 1 ),
			} )
		).toBe( false );
	} );
} );
