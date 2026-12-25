/**
 * Compares a player in a frame with `sandbox` and in one without it, by hand.
 * The tokens are those that src/modules/embed.ts gets for a provider that passes.
 */
const TOKENS =
	'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox';
const CHECKS = [
	'playback',
	'pause',
	'seek',
	'captions',
	'fullscreen',
	'link to the site',
];
const PLAYERS = {
	YouTube:
		'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&playsinline=1&rel=0',
	Vimeo: 'https://player.vimeo.com/video/76979871?autoplay=1&dnt=1',
};

const rows = [];
const result = document.getElementById( 'result' );

function add( parent, tag, text = '' ) {
	const element = document.createElement( tag );
	element.textContent = text;
	parent.append( element );
	return element;
}

function show() {
	result.value = [
		window.navigator.userAgent,
		...rows.map( ( { name, boxes } ) => {
			const failed = CHECKS.filter( ( _, at ) => ! boxes[ at ].checked );
			return `${ name }: ${
				failed.length ? `not ticked: ${ failed.join( ', ' ) }` : 'all'
			}`;
		} ),
	].join( '\n' );
}

for ( const [ provider, address ] of Object.entries( PLAYERS ) ) {
	for ( const sandbox of [ TOKENS, null ] ) {
		const name = `${ provider } ${ sandbox ? 'with' : 'without' } sandbox`;
		const section = add( document.getElementById( 'frames' ), 'section' );
		add( section, 'h2', name );
		const button = add( section, 'button', `Load ${ name }` );
		button.type = 'button';
		button.addEventListener( 'click', () => {
			const frame = document.createElement( 'iframe' );
			frame.title = name;
			frame.width = '560';
			frame.height = '315';
			frame.allow =
				'autoplay; encrypted-media; picture-in-picture; fullscreen';
			frame.allowFullscreen = true;
			frame.referrerPolicy = 'strict-origin-when-cross-origin';
			if ( sandbox ) {
				frame.setAttribute( 'sandbox', sandbox );
			}
			frame.src = address;
			button.replaceWith( frame );
		} );
		const line = add( section, 'p' );
		const boxes = CHECKS.map( ( check ) => {
			const label = add( line, 'label' );
			const box = document.createElement( 'input' );
			box.type = 'checkbox';
			box.addEventListener( 'change', show );
			label.append( box, ` ${ check } ` );
			return box;
		} );
		rows.push( { name, boxes } );
	}
}
show();
