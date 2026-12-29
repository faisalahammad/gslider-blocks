/**
 * Before/After Block - Front-end script of the carousel of cases.
 * CarouselAssets.php loads it, with Swiper, only for a block with that layout.
 */

/* eslint-disable import/no-unresolved */
import initCarousels from '@Carousel/view';
import alignArrows from './arrowOffset';

const WRAPPER = '.gslider-before-after-wrapper.is-cases-carousel';
const PAUSE = 'gslider-play-pause';

document.addEventListener( 'DOMContentLoaded', () => {
	// The start-up takes the first button of this class for the one that pauses
	// the slider. Here each belongs to the divider of its case, and the slider
	// never moves by itself: it must not find them.
	const buttons = document.querySelectorAll( `${ WRAPPER } .${ PAUSE }` );
	buttons.forEach( ( { classList } ) => classList.remove( PAUSE ) );
	initCarousels( WRAPPER );
	buttons.forEach( ( { classList } ) => classList.add( PAUSE ) );

	document
		.querySelectorAll< HTMLElement >( WRAPPER )
		.forEach( ( wrapper ) => alignArrows( wrapper ) );
} );
