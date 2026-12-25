import { createLightbox, version } from '/dist/index.js';
import { swiperEngine } from '/dist/engines/swiper.js';
import { allModules } from '/dist/modules/index.js';

document.getElementById( 'version' ).textContent = version;

// A page with a bundler imports the constructor from the package instead.
const { Swiper } = window;
const lightbox = createLightbox( {
	items: [ 1, 2, 3, 4 ].map( ( number ) => ( {
		src: `/tests/fixtures/grid-${ number }.png`,
		alt: `Grid ${ number }`,
	} ) ),
	engine: swiperEngine( { Swiper } ),
	modules: allModules,
} );
const opener = document.getElementById( 'open' );
opener.addEventListener( 'click', () => lightbox.open( 0, { opener } ) );
