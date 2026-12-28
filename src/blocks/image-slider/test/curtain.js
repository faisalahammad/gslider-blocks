/**
 * Internal dependencies
 */
import { clearCurtain, prepareCurtain, withRunningCurtain } from '../curtain';
import { isVertical } from '../vertical';

const onDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

describe( 'The effect Curtain', () => {
	it( 'runs as Slide with moving content', () => {
		expect(
			withRunningCurtain( { effect: 'curtain', speed: 900 } )
		).toEqual( {
			effect: 'slide',
			speed: 900,
			parallax: { enabled: true },
		} );
		const other = { effect: 'fade' };
		expect( withRunningCurtain( other ) ).toBe( other );
	} );

	it( 'marks the content of every slide for Swiper', () => {
		const slider = document.createElement( 'div' );
		slider.innerHTML =
			'<div class="gslider-image-slider-content-wrapper"></div>'.repeat(
				3
			);
		prepareCurtain( slider );
		expect(
			slider.querySelectorAll( '[data-swiper-parallax="72%"]' )
		).toHaveLength( 3 );
	} );

	it( 'puts the content back for the next slider', () => {
		const slider = document.createElement( 'div' );
		slider.innerHTML =
			'<div class="gslider-image-slider-content-wrapper" style="color: red; transform: translate3d(72%, 0px, 0px); transition-duration: 0ms;"></div>';
		clearCurtain( slider );
		expect( slider.firstChild.getAttribute( 'style' ) ).toBe(
			'color: red;'
		);
	} );

	it( 'does not go up and down', () => {
		expect(
			isVertical( {
				carouselDirection: 'vertical',
				carouselEffect: 'curtain',
				carouselPerColumn: onDevices( 1 ),
			} )
		).toBe( false );
	} );
} );
