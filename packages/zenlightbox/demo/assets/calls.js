// The parts between "#region" and "#endregion" are the examples of the readme.
const { bindGallery, createLightbox } = window.ZenLightbox;

// #region links
bindGallery( document.querySelector( '#gallery' ) );
bindGallery( document.querySelector( '#groups' ) );
// #endregion

// #region runtime
bindGallery( document.querySelector( '#changing' ) );
// #endregion

// #region custom
bindGallery( document.querySelector( '#products' ), {
	selector: 'a[data-full]',
	getItem: ( link ) => ( {
		src: link.dataset.full,
		alt: link.textContent,
		caption: link.dataset.title,
	} ),
} );
// #endregion

// #region code
const lightbox = createLightbox( {
	items: [
		{ src: '/tests/fixtures/grid-1.png', alt: 'Grid 1' },
		{ src: '/tests/fixtures/grid-2.png', alt: 'Grid 2' },
		{
			src: '/tests/fixtures/grid-3.png',
			alt: 'Grid 3',
			caption: 'Opened first',
		},
	],
} );
const button = document.querySelector( '#open' );
button.addEventListener( 'click', () =>
	lightbox.open( 2, { opener: button } )
);
// #endregion

// What the page itself does to its links. The lightbox is not told.
const changing = document.querySelector( '#changing' );
const on = ( id, change ) =>
	document.getElementById( id ).addEventListener( 'click', change );
on( 'add', () => {
	const number = changing.children.length + 1;
	const link = document.createElement( 'a' );
	// Four files, and an address of its own for each link.
	link.href = `/tests/fixtures/grid-${
		( ( number - 1 ) % 4 ) + 1
	}.png?${ number }`;
	link.textContent = `Image ${ number }`;
	changing.append( link, ' ' );
} );
on( 'copy', () =>
	changing.append( changing.firstElementChild.cloneNode( true ), ' ' )
);
on( 'reverse', () =>
	[ ...changing.children ]
		.reverse()
		.forEach( ( link ) => changing.append( link, ' ' ) )
);

// For the browser test: whether open() opened.
button.addEventListener( 'click', () => {
	button.dataset.demoOpened = String( lightbox.isOpen );
} );
