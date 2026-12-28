const { bindGallery, createLightbox, createSvg, version } = window.ZenLightbox;

document.getElementById( 'version' ).textContent = version;

const items = [ 1, 2, 3, 4 ].map( ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} ) );

// Captions: a short one, one that scrolls, one that looks like markup and one
// that is an element.
const signature = document.createElement( 'p' );
signature.style.margin = '0';
signature.append( 'Photo by ', document.createElement( 'em' ) );
signature.lastElementChild.textContent = 'the demo page';
const captioned = [
	'A calm lake in the first light of the morning.',
	'The path runs along the shore and up through the old forest. '
		.repeat( 24 )
		.trim(),
	'<b>Not bold</b> <img src=x onerror="alert(1)">\nand a second line',
	signature,
].map( ( caption, index ) => ( { ...items[ index ], caption } ) );

const withThumb = ( item ) => ( {
	...item,
	thumb: item.src.replace( '.png', '-small.png' ),
} );

/** An address of its own for each one, so that every file counts. */
const many = Array.from( { length: 300 }, ( _, index ) => {
	const file = `/tests/fixtures/grid-${ ( index % 4 ) + 1 }`;
	return {
		src: `${ file }.png?item=${ index + 1 }`,
		thumb: `${ file }-small.png?item=${ index + 1 }`,
	};
} );

for ( const [ id, options ] of [
	[ 'open-captions', { items: captioned, closeOnSwipeDown: true } ],
	[ 'open-idle', { items: captioned, idle: true } ],
	[ 'open', {} ],
	[ 'open-slideshow', { slideshow: true } ],
	[ 'open-root', { scrollLock: 'root' } ],
	[ 'open-theme', { className: 'demo-theme' } ],
	[ 'open-rise', { className: 'demo-rise' } ],
	[
		'open-toolbar',
		{
			toolbar: [
				{
					id: 'mark',
					label: 'Mark',
					icon: createSvg( '0 0 24 24', [
						'M6 3H18V21L12 16.5 6 21Z',
					] ),
					onClick: ( _, { currentTarget } ) =>
						currentTarget.classList.toggle( 'is-marked' ),
				},
				{
					id: 'done',
					label: 'Done',
					onClick: ( { close } ) => close(),
				},
			],
		},
	],
	[
		'open-thumbnails',
		{
			items: [
				...items.map( withThumb ),
				{
					type: 'video',
					src: '/tests/fixtures/clip.webm',
					thumb: '/tests/fixtures/wide-small.png',
				},
			],
			thumbnails: true,
		},
	],
	[
		'open-thumbnails-hidden',
		{
			items: items.map( withThumb ),
			thumbnails: true,
			thumbnailsOpen: false,
		},
	],
	[ 'open-many', { items: many, thumbnails: true } ],
	[ 'open-no-double-tap', { zoomDoubleTap: false } ],
	[ 'open-zoom', { toolbar: [ 'zoom-out', 'zoom-reset', 'zoom-in' ] } ],
	[ 'open-no-shortcuts', { shortcuts: false } ],
	[ 'open-rtl', { labels: { dialog: 'عارض الوسائط', close: 'إغلاق' } } ],
] ) {
	const lightbox = createLightbox( { items, ...options } );
	const opener = document.getElementById( id );
	opener.addEventListener( 'click', () => lightbox.open( 0, { opener } ) );
}

const video = document.getElementById( 'open-video' );
const withVideo = createLightbox( {
	items: [
		{
			type: 'video',
			sources: [
				{ src: '/tests/fixtures/clip.webm', type: 'video/webm' },
			],
			tracks: [
				{
					src: '/tests/fixtures/captions.vtt',
					srclang: 'en',
					label: 'English',
					default: true,
				},
			],
			alt: 'A bar moves from left to right',
			width: 1280,
			height: 720,
		},
		...items,
	],
} );
video.addEventListener( 'click', () => withVideo.open( 0, { opener: video } ) );

// What the addresses carry besides the video must not reach the player.
const players = document.getElementById( 'open-players' );
const withPlayers = createLightbox( {
	items: [
		{
			src: 'https://www.youtube.com/watch?v=M7lc1UVf-VE&list=PL0123456789&t=42&si=demo&autoplay=0',
			alt: 'A talk about players',
			poster: '/tests/fixtures/wide.png',
		},
		{ src: 'https://vimeo.com/76979871?share=copy&autoplay=0#t=42s' },
		...items,
	],
} );
players.addEventListener( 'click', () =>
	withPlayers.open( 0, { opener: players } )
);

/** A card that this page builds, with a text field in it. */
function buildCard() {
	const add = ( parent, name, text ) => {
		const element = document.createElement( name );
		element.textContent = text;
		parent.append( element );
		return element;
	};
	const card = document.createElement( 'div' );
	card.className = 'demo-card';
	add( card, 'h2', 'A card' );
	add( card, 'p', 'This text can be marked, and the field takes every key.' );
	const label = add( card, 'label', 'Your name ' );
	label.append( document.createElement( 'input' ) );
	return card;
}
const forCard = document.getElementById( 'open-element' );
const withCard = createLightbox( {
	items: [ items[ 0 ], { element: buildCard() }, items[ 1 ] ],
} );
forCard.addEventListener( 'click', () =>
	withCard.open( 1, { opener: forCard } )
);

// Its button is gone when the lightbox closes: focus goes to the part around it.
const removed = document.getElementById( 'open-removed' );
const withFallback = createLightbox( {
	items,
	focusFallback: document.getElementById( 'fallback' ),
	on: { open: () => removed.remove() },
} );
removed.addEventListener( 'click', () =>
	withFallback.open( 0, { opener: removed } )
);

// The links of each part are read when one is clicked. Without a lightbox a link
// opens its file.
bindGallery( document.getElementById( 'links' ) );
const gallery = bindGallery( document.getElementById( 'gallery' ) );
document
	.getElementById( 'close' )
	.addEventListener( 'click', () => gallery.lightbox.close() );
const slider = document.getElementById( 'slider' );
new window.Swiper( slider, { keyboard: { enabled: true } } );
bindGallery( slider );

const count = document.getElementById( 'count' );
let clicks = 0;
count.addEventListener( 'click', () => {
	clicks++;
	count.textContent = `Clicked ${ clicks } times`;
} );
