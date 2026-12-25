// The page has elements with the names of members of `document`. This script
// asks the prototypes, or it would find those.
{
	const library = window.ZenLightbox;
	const find = ( selector ) =>
		window.Document.prototype.querySelector.call( document, selector );
	const bindings = {};
	for ( const [ name, options ] of Object.entries( {
		globals: {},
		inside: {},
		root: {},
		'other-a': { capture: true },
		'other-b': {},
		'other-c': { capture: true },
		first: {},
		second: {},
		nested: {},
	} ) ) {
		bindings[ name ] = library.bindGallery( find( `#${ name }` ), options );
	}
	const list = library.createLightbox( {
		items: [ 2, 3, 4 ].map( ( number ) => ( {
			src: `/tests/fixtures/grid-${ number }.png?list`,
		} ) ),
	} );
	// Who heard what.
	const log = [];
	for ( const [ name, lightbox ] of [
		[ 'first', bindings.first.lightbox ],
		[ 'second', bindings.second.lightbox ],
		[ 'list', list ],
	] ) {
		for ( const type of [ 'open', 'change', 'close', 'destroy' ] ) {
			lightbox.on( type, () => log.push( `${ name } ${ type }` ) );
		}
	}
	try {
		window.ZenLightbox = null;
	} catch {
		// Refused, which is as good.
	}

	// The engine cannot start beside these two, so each comes with a press.
	for ( const name of [ 'addEventListener', 'createElement' ] ) {
		find( `[data-add="${ name }"]` ).onclick = ( { currentTarget } ) => {
			const element = window.Document.prototype.createElement.call(
				document,
				'img'
			);
			element.name = name;
			element.alt = '';
			currentTarget.after( element );
		};
	}
	window.hostile = { bindings, list, log };
}
