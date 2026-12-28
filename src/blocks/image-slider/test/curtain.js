/**
 * Internal dependencies
 */
import { prepareCurtain, withRunningCurtain } from '../curtain';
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
