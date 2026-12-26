/**
 * The marquee must not change the markup of a slider that does not use it.
 *
 * The file in fixtures/ was printed by save() before the marquee existed.
 */

/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const logos = [ { id: 1, url: 'https://example.com/1.png', alt: 'One' } ];

/**
 * Wrapper classes and Swiper settings of a saved slider.
 *
 * @param {Object} settings Attributes of the block.
 * @return {Object} The wrapper and its Swiper settings.
 */
const saved = ( settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		logos,
		...settings,
	} );
	const wrapper = element.firstElementChild;
	return {
		wrapper,
		swiper: JSON.parse( wrapper.dataset.swiperSettings ),
	};
};

describe( 'Logo Carousel save', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it( 'prints the same markup while the marquee is off', () => {
		const block = serializedBlock( metadata.name, {
			logos,
			autoplay: true,
			pauseOnHover: true,
		} );
		expectFrozenFile(
			path.join( __dirname, 'fixtures', 'marquee-off.html' ),
			block
		);
	} );

	it( 'runs a marquee only on the devices that ask for it', () => {
		const { wrapper, swiper } = saved( {
			carouselEffect: 'fade',
			infiniteLoop: false,
			enableContinuousMarquee: { Desktop: true },
			marqueeSpeed: {},
		} );
		expect( wrapper.className ).toContain(
			'gslider-marquee-desktop gslider-marquee-pause-desktop'
		);
		expect( wrapper.className ).not.toContain( 'gslider-marquee-mobile' );
		expect( swiper ).toMatchObject( { effect: 'slide', loop: true } );
		expect( swiper.breakpoints[ 1025 ] ).toMatchObject( {
			speed: 5000,
			autoplay: { delay: 0 },
		} );
		expect( swiper.breakpoints[ 0 ] ).toMatchObject( {
			speed: 800,
			autoplay: false,
		} );
	} );
} );
