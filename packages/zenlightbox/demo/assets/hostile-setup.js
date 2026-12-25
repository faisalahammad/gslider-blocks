/**
 * What other scripts of a page may leave behind. Runs before the library. The
 * names are globals on purpose.
 */
Object.assign( window, {
	options: { loop: false },
	items: [ { src: '/wrong.png' } ],
	labels: { close: 'Wrong' },
	modules: [],
	engine: null,
	lightbox: 'wrong',
	createLightbox: null,
	bindGallery: null,
	next: 1,
	prev: 2,
	version: 'wrong',
} );
Object.assign( Object.prototype, {
	loop: false,
	closeOnBackdrop: false,
	labels: { close: 'Wrong' },
	zoomMax: 1,
} );
Array.prototype.wrong = 'wrong';
