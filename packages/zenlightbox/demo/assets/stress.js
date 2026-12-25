const { bindGallery, createLightbox } = window.ZenLightbox;

const grid = ( number ) => ( {
	src: `/tests/fixtures/grid-${ number }.png`,
	alt: `Grid ${ number }`,
} );
/** A file that is not there. tests/browser/stress.spec.ts answers for it. */
const source = ( name ) => ( { src: `/demo/sources/${ name }`, alt: name } );
const first = ( name ) => [ source( name ), grid( 2 ), grid( 3 ) ];

// The shortest wait that the option allows.
const loadTimeout = 1000;

/** Options of each gallery, by the text of its button. */
const galleries = {
	'never.png': { items: first( 'never.png' ), loadTimeout },
	'default.png': { items: first( 'default.png' ) },
	'slow.png': { items: first( 'slow.png' ) },
	'missing.png': { items: first( 'missing.png' ) },
	'dropped.png': { items: first( 'dropped.png' ) },
	'page.png': { items: first( 'page.png' ), loadTimeout },
	'cut.png': { items: first( 'cut.png' ), loadTimeout },
	'once.png': { items: first( 'once.png' ) },
	'second.png': { items: [ grid( 1 ), source( 'second.png' ), grid( 3 ) ] },
	'never.mp4': { items: first( 'never.mp4' ), loadTimeout },
	'missing.mp4': { items: first( 'missing.mp4' ) },
	'dropped.mp4': { items: first( 'dropped.mp4' ) },
	'thumb.png': {
		items: [
			{ ...grid( 1 ), thumb: '/demo/sources/thumb.png' },
			grid( 2 ),
			grid( 3 ),
		],
		thumbnails: true,
	},
	refused: {
		items: [
			grid( 1 ),
			{ src: 'ftp://127.0.0.1/refused.png', alt: 'Refused 1' },
			grid( 2 ),
			{ src: 'javascript:void 0', type: 'image', alt: 'Refused 2' },
			grid( 3 ),
		],
	},
};

const log = document.querySelector( '.demo-log' );
const write = ( text ) => {
	const line = document.createElement( 'li' );
	line.textContent = text;
	log.append( line );
};

for ( const [ name, options ] of Object.entries( galleries ) ) {
	const lightbox = createLightbox( {
		// So one item of three is no neighbour, and must not be asked for.
		loop: false,
		...options,
		on: {
			load: ( { detail } ) => write( `load ${ detail.index }` ),
			error: ( { detail } ) =>
				write( `error ${ detail.index } ${ detail.reason }` ),
			change: ( { detail } ) => write( `change ${ detail.index }` ),
			close: ( { detail } ) => write( `close ${ detail.index }` ),
		},
	} );
	const opener = document.createElement( 'button' );
	opener.type = 'button';
	opener.textContent = name;
	opener.addEventListener( 'click', () => {
		log.replaceChildren();
		window.lightbox = lightbox;
		lightbox.open( 0, { opener } );
	} );
	document.getElementById( 'sources' ).append( opener, ' ' );
}

/** Time to open the lightbox after the press, in ms. */
const CHANGE_DELAY = 1000;

function makeLink( name, number, file = `grid-${ number }` ) {
	const link = document.createElement( 'a' );
	link.id = `${ name }-${ number }`;
	// An address of its own, as each file of a site has.
	link.href = `/tests/fixtures/${ file }.png?${ link.id }`;
	link.textContent = `Image ${ number }`;
	return link;
}

/**
 * What changes while the lightbox is open. Each has a row of four links, and
 * the first one is to be opened. `hasFallback` gives its gallery an element for
 * focus when the link is gone.
 */
const changes = {
	removed: {
		hasFallback: true,
		run: ( { root } ) => root.firstElementChild.remove(),
	},
	'removed-alone': {
		run: ( { root } ) => root.firstElementChild.remove(),
	},
	moved: {
		run: ( { root } ) => root.append( root.firstElementChild ),
	},
	reordered: {
		run( { root } ) {
			root.append( ...[ ...root.children ].reverse() );
			[ 'tall', 'wide', 'grid-1-small' ].forEach( ( file, index ) =>
				root.append( makeLink( 'reordered', index + 5, file ) )
			);
		},
	},
	// As a slider does that goes round.
	copied: {
		hasFallback: true,
		run: ( { root } ) =>
			root.replaceChildren(
				...[ ...root.children ].map( ( link ) =>
					link.cloneNode( true )
				)
			),
	},
	emptied: {
		hasFallback: true,
		run: ( { root } ) => root.replaceChildren(),
	},
	detached: {
		hasFallback: true,
		run: ( { root } ) => root.remove(),
	},
	shortened: {
		// Long enough to be under way when the list comes.
		options: { slideDuration: 2000 },
		run( { lightbox, root } ) {
			lightbox.goTo( 3 );
			window.setTimeout( () => {
				write( `moving ${ lightbox.index }` );
				lightbox.setItems(
					[ ...root.children ]
						.slice( 0, 2 )
						.map( ( { href } ) => ( { src: href } ) )
				);
				write( 'shortened' );
			}, 300 );
		},
	},
	cleared: {
		run: ( { lightbox } ) => lightbox.setItems( [] ),
	},
	destroyed: {
		hasFallback: true,
		run: ( binding ) => binding.destroy(),
	},
};

for ( const [ name, { hasFallback, options, run } ] of Object.entries(
	changes
) ) {
	const title = document.createElement( 'h3' );
	title.id = `${ name }-title`;
	title.textContent = name;
	title.tabIndex = -1;
	const button = document.createElement( 'button' );
	button.type = 'button';
	button.textContent = `Change ${ name }`;
	const root = document.createElement( 'p' );
	root.id = name;
	root.setAttribute( 'data-zenlightbox', '' );
	for ( const number of [ 1, 2, 3, 4 ] ) {
		root.append( makeLink( name, number ), ' ' );
	}
	const binding = bindGallery( root, {
		...options,
		focusFallback: hasFallback ? title : null,
		on: {
			open: ( { detail } ) => write( `open ${ detail.index }` ),
			change: ( { detail } ) => write( `change ${ detail.index }` ),
			// Focus is back on the page when this event comes.
			close: ( { detail } ) => {
				write( `close ${ detail.index }` );
				write( `focus ${ document.activeElement.id || 'nowhere' }` );
			},
		},
	} );
	button.addEventListener( 'click', () => {
		log.replaceChildren();
		window.setTimeout( () => {
			const isOpen = binding.lightbox.isOpen;
			run( { ...binding, root } );
			const count = document.querySelectorAll( '.zenlightbox' ).length;
			write(
				isOpen
					? `changed, dialogs ${ count }`
					: 'changed before it was open'
			);
		}, CHANGE_DELAY );
	} );
	document.getElementById( 'links' ).append( title, button, root );
}

/** Three files in turn, each with an address of its own. */
const FILES = [ 'grid-1', 'grid-2', 'grid-3' ];
const makeItems = ( count, getExtra = () => ( {} ) ) =>
	Array.from( { length: count }, ( _, index ) => ( {
		src: `/tests/fixtures/${ FILES[ index % 3 ] }.png?${ index + 1 }`,
		alt: `Image ${ index + 1 }`,
		...getExtra( index ),
	} ) );

/** Options of each gallery, made at the press: the lists are long. */
const sizes = {
	'1,000 items': () => ( { items: makeItems( 1000 ) } ),
	'1,000 thumbnails': () => ( {
		items: makeItems( 1000, ( index ) => ( {
			thumb: `/tests/fixtures/${ FILES[ index % 3 ] }-small.png?${
				index + 1
			}`,
		} ) ),
		thumbnails: true,
	} ),
	'2,001 items': () => ( { items: makeItems( 2001 ) } ),
	'A long caption': () => ( {
		items: [ { ...grid( 1 ), caption: 'A long story. '.repeat( 7200 ) } ],
	} ),
	'The large image': () => ( {
		items: [
			{ src: '/tests/fixtures/large.png', alt: 'Large grid' },
			grid( 2 ),
		],
	} ),
};

for ( const [ name, getOptions ] of Object.entries( sizes ) ) {
	const opener = document.createElement( 'button' );
	opener.type = 'button';
	opener.textContent = name;
	opener.addEventListener( 'click', () => {
		log.replaceChildren();
		const options = getOptions();
		const start = window.performance.now();
		window.lightbox = createLightbox( {
			...options,
			on: {
				change: ( { detail } ) => write( `change ${ detail.index }` ),
				zoom: ( { detail } ) => write( `zoom ${ detail.ratio }` ),
				close: ( { detail } ) => write( `close ${ detail.index }` ),
			},
		} );
		window.lightbox.open( 0, { opener } );
		window.openTime = window.performance.now() - start;
	} );
	document.getElementById( 'size' ).append( opener, ' ' );
}

const manyLinks = document.getElementById( 'many-links' );
for ( let number = 1; number <= 1000; number++ ) {
	manyLinks.append( makeLink( 'many', number, FILES[ number % 3 ] ), ' ' );
}
window.manyLinks = bindGallery( manyLinks );

/** One step of the memory test, from the press to the end of the fade. */
async function openAndClose() {
	const lightbox = createLightbox( {
		items: [ 1, 2, 3, 4 ].map( grid ),
		thumbnails: true,
		idle: true,
		slideshow: true,
	} );
	const wait = ( event ) =>
		new Promise( ( done ) => lightbox.on( event, done ) );
	let moves = 0;
	lightbox.on( 'change', () => moves++ );
	const loaded = wait( 'load' );
	lightbox.open();
	window.lastDialog = new WeakRef( document.querySelector( '.zenlightbox' ) );
	await loaded;
	for ( let step = 0; step < 3; step++ ) {
		const settled = wait( 'settle' );
		lightbox.next();
		await settled;
	}
	const closed = wait( 'close' );
	lightbox.close();
	await closed;
	lightbox.destroy();
	return moves;
}

for ( const times of [ 1, 49 ] ) {
	const button = document.createElement( 'button' );
	button.type = 'button';
	button.textContent = times === 1 ? 'Once' : `${ times } times`;
	button.addEventListener( 'click', async () => {
		log.replaceChildren();
		let moves = 0;
		for ( let time = 0; time < times; time++ ) {
			moves += await openAndClose();
		}
		write( `closed ${ times }, moved ${ moves }` );
	} );
	document.getElementById( 'memory' ).append( button, ' ' );
}
