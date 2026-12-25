const { createLightbox, createSvg, version } = window.ZenLightbox;

document.getElementById( 'version' ).textContent = version;

const items = [ 1, 2, 3, 4 ].map( ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} ) );

for ( const [ id, options ] of [
	[ 'open', {} ],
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

// Without a lightbox the link opens its file.
const link = document.getElementById( 'image-link' );
const fromLink = createLightbox( { items } );
link.addEventListener( 'click', ( event ) => {
	if ( fromLink.open( 0, { opener: link } ) ) {
		event.preventDefault();
	}
} );

const slider = document.getElementById( 'slider' );
new window.Swiper( slider, { keyboard: { enabled: true } } );
const fromSlider = createLightbox( { items } );
slider.querySelectorAll( 'a' ).forEach( ( opener, index ) =>
	opener.addEventListener( 'click', ( event ) => {
		if ( fromSlider.open( index, { opener } ) ) {
			event.preventDefault();
		}
	} )
);

const count = document.getElementById( 'count' );
let clicks = 0;
count.addEventListener( 'click', () => {
	clicks++;
	count.textContent = `Clicked ${ clicks } times`;
} );
