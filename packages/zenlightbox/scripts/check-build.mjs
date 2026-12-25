/**
 * Searches the files in dist/ for what DESIGN.md lists under "Forbidden code"
 * and fails when it finds something. The lint of src/ is the first gate; this
 * is the second. It also sees what a minifier put together and what the build
 * added.
 *
 * It searches text and does not follow values: a name that is only put
 * together while the script runs is not found.
 */
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * @typedef {Object} Finding
 * @property {string} rule   The forbidden name or form.
 * @property {string} group  Its row in DESIGN.md.
 * @property {number} line   Line in the file, or in the source of a map.
 * @property {string} text   The code around it.
 * @property {string} [source] The source file, when it was found in a map.
 */

/**
 * What a later issue may use after all, in the files it names and nowhere
 * else. Version 1 has no exception.
 *
 * @type {{ rule: string, files: string[], reason: string }[]}
 */
export const EXCEPTIONS = [];

/** Names that are no words of a language: forbidden wherever they stand. */
export const NAMES = {
	'Markup from strings': [
		'innerHTML',
		'outerHTML',
		'insertAdjacentHTML',
		'DOMParser',
		'createContextualFragment',
		'srcdoc',
		'setHTML',
		'setHTMLUnsafe',
		'parseHTML',
		'parseHTMLUnsafe',
		'execCommand',
		'XSLTProcessor',
	],
	'Styles from script': [
		'cssText',
		'insertRule',
		'adoptedStyleSheets',
		'styleSheets',
		'CSSStyleSheet',
		'attributeStyleMap',
	],
	'Scripts from script': [
		'importScripts',
		'SharedWorker',
		'serviceWorker',
		'currentScript',
	],
	Storage: [
		'localStorage',
		'sessionStorage',
		'indexedDB',
		'cookieStore',
		'getDirectory',
		'requestStorageAccess',
	],
	Requests: [
		'XMLHttpRequest',
		'sendBeacon',
		'WebSocket',
		'EventSource',
		'WebTransport',
		'RTCPeerConnection',
		'fetchLater',
	],
	'Messages and history': [
		'postMessage',
		'onmessage',
		'BroadcastChannel',
		'pushState',
		'replaceState',
	],
	'Trusted Types': [ 'trustedTypes', 'createPolicy' ],
};

/** Names that are also words: forbidden as a member, a key or a call. */
export const WORDS = {
	'Markup from strings': [ 'write', 'writeln' ],
	'Code from strings': [ 'eval' ],
	'Scripts from script': [ 'Worker' ],
	Storage: [ 'cookie', 'caches' ],
	Requests: [ 'fetch' ],
};

/** Every address, apart from the two players and the SVG namespace. */
export const ADDRESS =
	/(?!https:\/\/(?:www\.youtube-nocookie\.com|player\.vimeo\.com)(?![\w.:@-])|http:\/\/www\.w3\.org\/2000\/svg(?![\w/.-]))(?:https?|wss?|ftp):\/\//i;

/** In two parts, so that no file here holds the vendored name as one word. */
export const PLUGIN_NAME = /gslider|fs[-_]?lightbox/i;

const QUOTE = '["\'`]';
// The end of a method name and the start of its arguments: `x(`, `x?.(`, `["x"](`.
const CALL = `${ QUOTE }?\\]?(?:\\?\\.)?\\(\\s*`;

/**
 * The searches. Without a rule, the first group of the match is its name.
 *
 * `files` limits a search to the files it matches, `skip` leaves files out.
 *
 * @type {{ group: string, rule?: string, pattern: RegExp, files?: RegExp, skip?: RegExp }[]}
 */
const SEARCHES = [
	...Object.entries( NAMES ).map( ( [ group, names ] ) => ( {
		group,
		pattern: new RegExp( `(?<![\\w$])(${ names.join( '|' ) })(?![\\w$])` ),
	} ) ),
	...Object.entries( WORDS ).flatMap( ( [ group, words ] ) => {
		const word = `(${ words.join( '|' ) })`;
		return [
			// `a.x`, `a?.x`, `"x"`, `{ x }`, `{ x: a } =`, `=x;`
			`\\.${ word }(?![\\w$])`,
			`${ QUOTE }${ word }${ QUOTE }`,
			`\\{\\s*${ word }\\s*[:,}]`,
			`[{,=]${ word }[:,;})]`,
		].map( ( pattern ) => ( { group, pattern: new RegExp( pattern ) } ) );
	} ),
	{
		group: 'Markup from strings',
		rule: 'srcdoc',
		pattern: new RegExp( `${ QUOTE }srcdoc${ QUOTE }`, 'i' ),
	},
	{
		group: 'Code from strings',
		pattern: /(?<![\w$])(eval|Function)(?:\?\.)?\(/,
	},
	{
		group: 'Code from strings',
		pattern: /(?:\bnew |\.|=\s*|0,\s*)(eval|Function)(?=[;,)(.])/,
	},
	{
		group: 'Code from strings',
		rule: 'constructor( text )',
		pattern: new RegExp( `\\bconstructor${ CALL }${ QUOTE }` ),
	},
	{
		group: 'Code from strings',
		rule: 'timer with a string',
		pattern: new RegExp( `\\bset(?:Timeout|Interval)${ CALL }${ QUOTE }` ),
	},
	{
		group: 'Code from strings',
		rule: 'javascript:',
		pattern: new RegExp(
			`\\bjavascript:\\S|${ QUOTE }\\s*javascript:`,
			'i'
		),
	},
	{
		group: 'Code from strings',
		rule: 'event handler attribute',
		pattern: new RegExp(
			`\\b(?:(?:set|toggle)Attribute|createAttribute)(?:NS${ CALL }[^,()]*,\\s*|${ CALL })${ QUOTE }on\\w`,
			'i'
		),
	},
	{
		group: 'Styles from script',
		rule: 'style element',
		pattern: new RegExp(
			`\\bcreateElement(?:NS)?${ CALL }[^()]{0,200}${ QUOTE }(?:\\w+:)?(?:style|link)${ QUOTE }`,
			'i'
		),
	},
	{
		group: 'Styles from script',
		rule: 'style attribute',
		pattern: new RegExp(
			`\\b(?:(?:set|toggle)Attribute|createAttribute)(?:NS${ CALL }[^,()]*,\\s*|${ CALL })${ QUOTE }style${ QUOTE }|\\.style\\s*=(?!=)`,
			'i'
		),
	},
	{
		group: 'Scripts from script',
		rule: 'script element',
		pattern: new RegExp(
			`\\bcreateElement(?:NS)?${ CALL }[^()]{0,200}${ QUOTE }(?:\\w+:)?script${ QUOTE }|"script"|'script'`,
			'i'
		),
	},
	{
		group: 'Scripts from script',
		rule: 'import()',
		pattern: /(?<![\w$.])import\(/,
		// The compiler writes types as `import("./x.js").X`.
		skip: /\.d\.ts$/,
	},
	{
		group: 'Scripts from script',
		rule: 'import.meta',
		pattern: /\bimport[._]meta\b/,
	},
	{
		group: 'Scripts from script',
		pattern: /\bnew (Worker)\b/,
	},
	{
		group: 'Storage',
		pattern: /(?<![\w$])(caches)\??\.(?:open|match|has|delete|keys)\b/,
	},
	{
		group: 'Requests',
		pattern: /(?<![\w$])(fetch)(?:\?\.)?(?:\.(?:call|apply|bind))?\(/,
	},
	{
		group: 'Messages and history',
		rule: 'message listener',
		pattern: new RegExp(
			`\\baddEventListener${ CALL }${ QUOTE }message(?:error)?${ QUOTE }`
		),
	},
	{
		group: 'Messages and history',
		rule: 'location.hash',
		pattern: new RegExp(
			`\\blocation(?:\\??\\.hash\\b|(?:\\?\\.)?\\[\\s*${ QUOTE }hash${ QUOTE })|\\{[^{}]{0,200}\\bhash\\b[^{}]{0,200}\\}\\s*=\\s*[\\w$.]*\\blocation\\b`
		),
	},
	{
		group: 'Imports',
		rule: 'import of a package',
		pattern: new RegExp(
			`(?:\\bfrom|\\b(?:import|require)\\s*\\(?|@import\\s+url\\()\\s*${ QUOTE }?(?:swiper|@wordpress|@[A-Z]\\w*)(?:/|${ QUOTE })`
		),
	},
	{
		group: 'Names',
		rule: 'name of the plugin',
		pattern: PLUGIN_NAME,
	},
	{
		group: 'Names',
		rule: 'class name of the slide engine',
		pattern: /swiper-/,
		files: /^dist\/(?:index|zenlightbox\.min)\.js$/,
	},
	{
		group: 'Names',
		rule: 'name of the slide engine',
		pattern: /swiper/i,
		files: /^dist\/index\.d\.ts$/,
	},
	{ group: 'Addresses', rule: 'address', pattern: ADDRESS },
	{
		group: 'Addresses',
		rule: 'address',
		// `"//host`, `url(//host`, `"//" + host` and "`//${ host }`".
		pattern: new RegExp(
			`(?:${ QUOTE }|\\burl\\(\\s*)//[\\w[]|["']//["']\\s*\\+|\`//\\$\\{`
		),
	},
];

/**
 * Finds the forbidden names and forms in one built file. A source map is
 * searched source by source, so that a finding names the line in src/.
 *
 * @param {string}            text       Content of the file.
 * @param {string}            fileName   Path such as `dist/index.js`.
 * @param {typeof EXCEPTIONS} exceptions Allowed forms.
 * @return {Finding[]} The findings.
 */
export function findForbidden( text, fileName, exceptions = EXCEPTIONS ) {
	if ( fileName.endsWith( '.map' ) ) {
		/** @type {{ sources: string[], sourcesContent?: (string | null)[] }} */
		const { sources, sourcesContent } = JSON.parse( text );
		return sources.flatMap( ( path, index ) => {
			const source = posix.join( posix.dirname( fileName ), path );
			const content = sourcesContent?.[ index ];
			return typeof content === 'string'
				? search( content, fileName, exceptions ).map(
						( finding ) => ( { ...finding, source } )
				  )
				: [
						{
							rule: 'source map without its source',
							group: 'Source maps',
							line: 1,
							text: path,
							source,
						},
				  ];
		} );
	}
	return search( text, fileName, exceptions );
}

/**
 * @param {string}            text
 * @param {string}            fileName
 * @param {typeof EXCEPTIONS} exceptions
 * @return {Finding[]} The findings, in the order of the text.
 */
function search( text, fileName, exceptions ) {
	/** @type {Map<string, Finding & { index: number }>} */
	const found = new Map();
	for ( const { group, rule, pattern, files, skip } of SEARCHES ) {
		if ( skip?.test( fileName ) || files?.test( fileName ) === false ) {
			continue;
		}
		let line = 1;
		let counted = 0;
		for ( const match of text.matchAll(
			new RegExp( pattern, `${ pattern.flags }g` )
		) ) {
			const name = rule ?? match[ 1 ];
			if (
				exceptions.some(
					( exception ) =>
						exception.rule === name &&
						exception.files.includes( fileName )
				)
			) {
				continue;
			}
			line += text.slice( counted, match.index ).split( '\n' ).length - 1;
			counted = match.index;
			const key = `${ name } ${ line }`;
			// A minified file is one line: its first hit of a rule is enough.
			if ( ! found.has( key ) ) {
				found.set( key, {
					rule: name,
					group,
					line,
					text: text
						.slice(
							Math.max( 0, match.index - 30 ),
							match.index + match[ 0 ].length + 30
						)
						.replace( /\s+/g, ' ' )
						.trim(),
					index: match.index,
				} );
			}
		}
	}
	return [ ...found.values() ]
		.sort( ( a, b ) => a.index - b.index )
		.map( ( { index, ...finding } ) => finding );
}

/**
 * Texts that stand in one module only and are still there when a minifier has
 * run. A module's class name is a good one. Each module adds its own.
 *
 * @type {string[]}
 */
export const MODULE_MARKERS = [
	'zenlightbox-counter',
	'zenlightbox-caption',
	'requestFullscreen',
	'fullscreenchange',
	'--zenlightbox-zoom-scale',
	'zenlightbox-video',
	'zenlightbox-embed',
	'zenlightbox-thumbnails',
	'slideshowInterval',
	'idleDelay',
];

const IMPORT = /(?<![\w$.])(?:from|import)\s*["']([^"']+)["']/g;

/**
 * Follows the static imports of the main files and finds each file that brings
 * a module with it: a page would load a feature it never named. The build moves
 * code that two files share to a chunk, so the source map has to say where the
 * code of a file is from.
 *
 * @param {Record<string, string>} files   Path such as `dist/index.js`, and text.
 * @param {string[]}               entries Paths of the main files.
 * @param {string[]}               markers
 * @return {{ entry: string, file: string, reason: string }[]} The findings.
 */
export function findModuleLeaks( files, entries, markers = MODULE_MARKERS ) {
	return entries.flatMap( ( entry ) => {
		// A set also gives what is added while the loop runs.
		const reached = new Set( [ entry ] );
		const found = [];
		for ( const file of reached ) {
			const text = files[ file ];
			if ( text === undefined ) {
				found.push( { entry, file, reason: 'is missing' } );
				continue;
			}
			if ( file.startsWith( 'dist/modules/' ) ) {
				found.push( { entry, file, reason: 'is a module' } );
			}
			/** @type {{ sources: string[] }} */
			const { sources } = JSON.parse(
				files[ `${ file }.map` ] ?? '{"sources":[]}'
			);
			for ( const source of sources ) {
				if ( /(?:^|\/)src\/modules\//.test( source ) ) {
					found.push( { entry, file, reason: `holds ${ source }` } );
				}
			}
			for ( const marker of markers ) {
				if ( text.includes( marker ) ) {
					found.push( {
						entry,
						file,
						reason: `holds "${ marker }"`,
					} );
				}
			}
			for ( const [ , path ] of text.matchAll( IMPORT ) ) {
				if ( path.startsWith( '.' ) ) {
					reached.add( posix.join( posix.dirname( file ), path ) );
				}
			}
		}
		return found;
	} );
}

/** Checks every file in dist/ and sets the exit code. */
function run() {
	const root = resolve( dirname( fileURLToPath( import.meta.url ) ), '..' );
	/** @type {string[]} */
	let files = [];
	try {
		files = readdirSync( resolve( root, 'dist' ), {
			recursive: true,
			encoding: 'utf8',
		} )
			.map( ( file ) => posix.join( 'dist', ...file.split( /[\\/]/ ) ) )
			.filter( ( file ) => /\.(js|css|d\.ts|map)$/.test( file ) )
			.sort();
	} catch {
		// There is no dist/.
	}
	if ( ! files.length ) {
		console.error(
			'check:build: dist/ is missing or empty. Run "npm run build" first.'
		);
		process.exitCode = 1;
		return;
	}
	const texts = Object.fromEntries(
		files.map( ( file ) => [
			file,
			readFileSync( resolve( root, file ), 'utf8' ),
		] )
	);
	const findings = files.flatMap( ( file ) =>
		findForbidden( texts[ file ], file ).map( ( finding ) => ( {
			file,
			...finding,
		} ) )
	);
	const leaks = findModuleLeaks(
		texts,
		[ 'dist/index.js', 'dist/engines/swiper.js' ].filter( ( file ) =>
			files.includes( file )
		)
	);
	for ( const { entry, file, reason } of leaks ) {
		console.error( `${ entry } loads ${ file }, which ${ reason }.\n` );
	}
	for ( const { file, rule, group, line, text, source } of findings ) {
		const place = source
			? `${ source }:${ line } (found in the source map ${ file }, where a comment counts too)`
			: `${ file }:${ line }`;
		console.error( `${ place }\n  ${ group }: ${ rule }\n  ${ text }\n` );
	}
	if ( findings.length ) {
		console.error(
			`check:build: ${ findings.length } forbidden, see "Forbidden code" in DESIGN.md.`
		);
		process.exitCode = 1;
	}
	if ( leaks.length ) {
		console.error( 'check:build: a main file brings a module with it.' );
		process.exitCode = 1;
	}
	if ( findings.length || leaks.length ) {
		return;
	}
	console.log( `check:build: ${ files.length } files, nothing forbidden.` );
}

// Both sides without links, or a linked folder would skip the check.
if (
	process.argv[ 1 ] &&
	realpathSync( process.argv[ 1 ] ) ===
		realpathSync( fileURLToPath( import.meta.url ) )
) {
	run();
}
