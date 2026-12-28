import initCarousels from '@Carousel/view';
import bindEntrance from '@Carousel/entrance';
import { IMAGE_SELECTOR } from './classNames';

const WRAPPER_SELECTOR = '.gslider-post-carousel-wrapper';

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( WRAPPER_SELECTOR, { imageSelector: IMAGE_SELECTOR } );
	document
		.querySelectorAll< HTMLElement >( WRAPPER_SELECTOR )
		.forEach( ( wrapper ) =>
			bindEntrance( wrapper, '.gslider-post-carousel-card' )
		);
} );
