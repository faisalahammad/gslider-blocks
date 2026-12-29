/**
 * Before/After Block - Front-end script of the carousel of cases.
 * CarouselAssets.php loads it, with Swiper, only for a block with that layout.
 */

import initCarousels from '@Carousel/view';

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( '.gslider-before-after-wrapper.is-cases-carousel' );
} );
