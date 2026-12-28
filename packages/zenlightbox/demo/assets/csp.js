/**
 * The page with the strict policy. It writes what happens into the page as text,
 * so a test needs no script of its own there.
 */
const waiting = [];

function writeLine( list, text ) {
	const line = document.createElement( 'li' );
	line.textContent = text;
	list.append( line );
}

document.addEventListener( 'securitypolicyviolation', ( event ) => {
	const text = `${ event.effectiveDirective } ${ event.blockedURI }`;
	const list = document.getElementById( 'demo-violations' );
	if ( list ) {
		writeLine( list, text );
	} else {
		waiting.push( text );
	}
} );

/** One item of each type. The tests know them by their place. */
function buildItems() {
	const file = ( name ) => `/tests/fixtures/${ name }`;
	const credit = document.createElement( 'p' );
	const name = document.createElement( 'em' );
	name.textContent = 'the demo page';
	credit.append( 'Photo by ', name );
	const card = document.createElement( 'div' );
	card.className = 'demo-element';
	card.textContent = 'An element of the page';
	return [
		{
			src: file( 'grid-1.png' ),
			srcset: `${ file( 'grid-1-small.png' ) } 320w, ${ file(
				'grid-1.png'
			) } 1600w`,
			sizes: '100vw',
			width: 1600,
			height: 1200,
			thumb: file( 'grid-1-small.png' ),
			alt: 'Grid 1',
			caption: '<b>Text</b> and no markup',
		},
		{
			src: file( 'grid-2.png' ),
			thumb: file( 'grid-2-small.png' ),
			alt: 'Grid 2',
			caption: credit,
		},
		{ src: file( 'missing.png' ), thumb: file( 'grid-3-small.png' ) },
		{
			type: 'video',
			src: file( 'clip.webm' ),
			poster: file( 'wide.png' ),
			tracks: [
				{
					src: file( 'captions.vtt' ),
					srclang: 'en',
					label: 'English',
					default: true,
				},
			],
		},
		{
			type: 'youtube',
			videoId: 'aB3_-xYz901',
			poster: file( 'wide.png' ),
		},
		{ type: 'vimeo', videoId: '76979871' },
		{ type: 'element', element: card },
	];
}

/** Buttons that each break the policy, to show that a violation is seen. */
function addCanaries() {
	const target = document.getElementById( 'demo-canary' );
	const on = ( name, handler ) =>
		document
			.getElementById( `demo-canary-${ name }` )
			.addEventListener( 'click', handler );
	// On purpose: an image from an origin that the policy does not name.
	on( 'image', () => {
		const image = document.createElement( 'img' );
		image.src = 'https://canary.test/image.png';
		target.append( image );
	} );
	// On purpose: a `style` attribute.
	on( 'style', () => target.setAttribute( 'style', 'color: red' ) );
	// On purpose: markup from a string.
	on( 'markup', () => {
		target.innerHTML = '<b>Markup</b>';
	} );
	// On purpose: what the markup setter of the engine does.
	on( 'policy', () =>
		window.trustedTypes.createPolicy( 'html', {
			createHTML: ( text ) => text,
		} )
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	const violations = document.getElementById( 'demo-violations' );
	waiting.forEach( ( text ) => writeLine( violations, text ) );
	addCanaries();

	const library = window.ZenLightbox;
	const modules = library.allModules.map( ( { name } ) => name );
	const write = ( id, text ) => {
		document.getElementById( id ).textContent = text;
	};
	write( 'demo-trusted-types', typeof window.trustedTypes );
	write( 'demo-modules', modules.join( ' ' ) );
	write( 'demo-functions', Object.keys( library ).join( ' ' ) );

	const log = document.getElementById( 'demo-log' );
	const items = buildItems();
	/** The lightbox that is open, or was last. */
	let current = null;

	/** Writes the events of a lightbox. An unknown name does no harm. */
	function watch( lightbox ) {
		const listen = ( type, describe ) =>
			lightbox.on( type, ( { detail } ) =>
				writeLine( log, `${ type } ${ describe( detail ) }`.trim() )
			);
		lightbox.on( 'beforeopen', () => {
			current = lightbox;
			log.replaceChildren();
		} );
		listen( 'open', ( { index } ) => index );
		listen( 'change', ( { index, cause } ) => `${ index } ${ cause }` );
		listen( 'settle', ( { index } ) => index );
		listen( 'load', ( { index } ) => index );
		listen( 'error', ( { index, reason } ) => `${ index } ${ reason }` );
		listen( 'video', ( { index, playing } ) => `${ index } ${ playing }` );
		listen( 'close', () => '' );
		listen( 'destroy', () => '' );
		return lightbox;
	}

	// Every module is on, also one that a later version adds.
	const options = Object.fromEntries(
		modules.map( ( name ) => [ name, true ] )
	);
	if ( library.createSvg ) {
		options.toolbar = [
			'zoom-out',
			'zoom-reset',
			'zoom-in',
			'slideshow',
			'thumbnails',
			'fullscreen',
			{
				id: 'mark',
				label: 'Mark',
				icon: library.createSvg( '0 0 24 24', [
					'M6 3H18V21L12 16.5 6 21Z',
				] ),
				onClick: () => writeLine( log, 'mark' ),
			},
		];
	}
	const create = () =>
		watch(
			library.createLightbox( {
				items,
				className: 'demo-theme',
				scrollLock: 'root',
				closeOnSwipeDown: true,
				...options,
			} )
		);
	let lightbox = create();
	for ( const opener of document.querySelectorAll( '[data-demo-open]' ) ) {
		opener.addEventListener( 'click', () =>
			lightbox.open( Number( opener.dataset.demoOpen ), { opener } )
		);
	}
	if ( library.bindGallery ) {
		watch(
			library.bindGallery(
				document.getElementById( 'demo-links' ),
				options
			).lightbox
		);
	}

	// The page behind an open dialog takes no click, and the dialog stops a key.
	document.addEventListener(
		'keydown',
		( { key } ) => {
			if ( key === 'F7' ) {
				document.querySelector( '.is-current video' )?.play();
			} else if ( key === 'F8' ) {
				current?.setItems( items.slice( 0, 2 ) );
			} else if ( key === 'F9' ) {
				lightbox.destroy();
				lightbox = create();
			}
		},
		{ capture: true }
	);
} );
