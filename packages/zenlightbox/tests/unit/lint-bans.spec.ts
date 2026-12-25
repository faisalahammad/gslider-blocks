// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint( {
	cwd: fileURLToPath( new URL( '../..', import.meta.url ) ),
} );

// The rules that hold the bans. An error of another rule, such as an unused
// variable in a sample, proves nothing.
const BANS =
	/^no-(eval|implied-eval|new-func|script-url|restricted-(globals|properties|imports|syntax))$/;

/** The bans that one line breaks, as if it stood in the given file. */
async function bansIn( code: string, filePath = 'src/core/sample.ts' ) {
	const [ result ] = await eslint.lintText( code, { filePath } );
	expect( result.messages.filter( ( { fatal } ) => fatal ) ).toEqual( [] );
	return result.messages.filter( ( { ruleId } ) =>
		BANS.test( ruleId ?? '' )
	);
}

// One entry per row of "Forbidden code" in DESIGN.md.
const FORBIDDEN: Record< string, string[] > = {
	'Markup from strings': [
		"document.body.innerHTML = '';",
		"el[ 'innerHTML' ] = x;",
		'el[ `innerHTML` ] = x;',
		"el[ 'inner' + 'HTML' ] = x;",
		'const { innerHTML } = el;',
		"Reflect.set( el, 'innerHTML', x );",
		'Object.assign( el, { innerHTML: x } );',
		'el.outerHTML = x;',
		"el?.insertAdjacentHTML( 'beforeend', x );",
		'el.setHTML( x );',
		'el.setHTMLUnsafe( x );',
		'Document.parseHTML( x );',
		'Document.parseHTMLUnsafe( x );',
		"document.execCommand( 'insertHTML', false, x );",
		'new XSLTProcessor();',
		'document.write( x );',
		'document.writeln( x );',
		'const d = document; d.write( x );',
		"document[ 'write' ]( x );",
		'const { write } = document;',
		'new DOMParser();',
		'range.createContextualFragment( x );',
		'frame.srcdoc = x;',
		"frame.setAttribute( 'SRCDOC', x );",
	],
	'Code from strings': [
		'eval( x );',
		'( 0, eval )( x );',
		"window[ 'eval' ]( x );",
		'const run = eval;',
		'new Function( x );',
		'Function( x )();',
		'const F = Function;',
		'window.Function( x );',
		"( () => {} ).constructor( 'x' );",
		"setTimeout( 'a()', 1 );",
		'self.setInterval( `a()`, 1 );',
		"link.href = 'javascript:a()';",
		"link.href = ' JavaScript:a()';",
		"el.setAttribute( 'onclick', x );",
		"el.setAttributeNS( null, 'ONCLICK', x );",
	],
	'Styles from script': [
		"document.createElement( 'style' );",
		"document.createElement( 'STYLE' );",
		'document.createElement( `style` );',
		"document.createElement( 'link' );",
		"document.createElementNS( SVG, 'style' );",
		"const tag = 'style';",
		"create( 'style' );",
		"el.setAttribute( 'style', x );",
		"el.setAttributeNS( null, 'style', x );",
		'el.style = x;',
		'el.style.cssText = x;',
		'sheet.insertRule( x );',
		'document.adoptedStyleSheets = [];',
		'document.styleSheets[ 0 ];',
		'new CSSStyleSheet();',
		'el.attributeStyleMap;',
	],
	'Scripts from script': [
		"document.createElement( 'script' );",
		"document.createElementNS( SVG, 'svg:script' );",
		"const TAGS = { a: 'script' };",
		"import( './a.js' );",
		"let a: import( './a.js' ).A;",
		'importScripts( x );',
		'new Worker( x );',
		'new window.Worker( x );',
		'new SharedWorker( x );',
		'navigator.serviceWorker;',
		'document.currentScript;',
		'use( import.meta.url );',
		"import.meta.resolve( './a.js' );",
	],
	Storage: [
		'document.cookie = x;',
		"document[ 'cookie' ];",
		'const { cookie } = document;',
		'cookieStore.get( x );',
		'navigator.storage.getDirectory();',
		'document.requestStorageAccess();',
		'localStorage.getItem( x );',
		'const { localStorage } = window;',
		'sessionStorage.clear();',
		'indexedDB.open( x );',
		'caches.open( x );',
		'window.caches;',
	],
	Requests: [
		'fetch( x );',
		'globalThis.fetch( x );',
		'self.fetch( x );',
		'const request = fetch;',
		'const { fetch: request } = window;',
		'use( fetch );',
		'fetchLater( x );',
		'new XMLHttpRequest();',
		'navigator.sendBeacon( x );',
		'new WebSocket( x );',
		'new EventSource( x );',
		'new WebTransport( x );',
		'new RTCPeerConnection();',
	],
	'Messages and history': [
		"frame.contentWindow.postMessage( x, '*' );",
		"window.addEventListener( 'message', a );",
		'addEventListener( `message`, a );',
		'window.onmessage = a;',
		'new BroadcastChannel( x );',
		"history.pushState( null, '', x );",
		"history.replaceState( null, '', x );",
		'location.hash = x;',
		"document.location[ 'hash' ];",
		'const { hash } = location;',
		'const { hash } = window.location;',
		'const place = location;',
	],
	'Trusted Types': [
		'window.trustedTypes;',
		"factory.createPolicy( 'a', {} );",
	],
	Imports: [
		"import Swiper from 'swiper';",
		"import type { Swiper } from 'swiper';",
		"import 'swiper/css';",
		"export * from '@wordpress/i18n';",
		"import a from '@Carousel/a';",
	],
	Names: [
		"use( 'GSlider' );",
		'const gsliderOptions = {};',
		`use( '${ 'fs' + 'Lightbox' }' );`,
	],
	Addresses: [
		"use( 'https://example.com/' );",
		"use( 'HTTP://example.com/' );",
		"use( 'https://' + host );",
		'use( `https://${ host }/` );',
		"use( '//example.com/a.js' );",
		"use( '//' + host );",
		'use( `//${ host }` );',
		"use( 'wss://example.com/' );",
		"use( 'http://player.vimeo.com/' );",
		"use( 'https://player.vimeo.com.example.com/' );",
		"use( 'https://player.vimeo.com@example.com/' );",
	],
};

const ALLOWED = [
	'el.textContent = x;',
	"el.setAttribute( 'aria-label', x );",
	"document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' );",
	"el.style.setProperty( '--zenlightbox-scrollbar-width', x );",
	"el.getAttribute( 'style' ); el.removeAttribute( 'style' );",
	'use( `https://www.youtube-nocookie.com/embed/${ id }` );',
	"use( 'https://player.vimeo.com' );",
	"use( 'data:image/png', 'blob:', 'http:', 'https:' );",
	"use( 'Loading', 'Retrieval failed', 'The browser caches it, so fetch it' );",
	"use( x.startsWith( '//' ) );",
	'history.back(); use( history.length, location.origin );',
	'use( { hash: item.hash, message: error.message } );',
	'setTimeout( done, 100 ); setTimeout( () => {}, 100 );',
	"el.addEventListener( 'error', done );",
	"safeUrl( x, 'link' );",
	'use( items[ index + 1 ] );',
	"import { a } from '../engines/swiper.js';",
	"import type { A } from './types.js';",
];

describe( 'the lint of src/ fails on', () => {
	it.each( Object.entries( FORBIDDEN ) )( '%s', async ( _group, samples ) => {
		for ( const sample of samples ) {
			expect( await bansIn( sample ), sample ).not.toEqual( [] );
		}
	} );

	it.each( [
		'write',
		'writeln',
		'eval',
		'Worker',
		'cookie',
		'caches',
		'fetch',
	] )( 'the word "%s" in every place of a name', async ( word ) => {
		for ( const sample of [
			`use( e.${ word } );`,
			`use( e[ '${ word }' ] );`,
			`const { ${ word } } = e;`,
			`Reflect.get( e, '${ word }' );`,
			`Object.assign( e, { ${ word }: x } );`,
		] ) {
			expect( await bansIn( sample ), sample ).not.toEqual( [] );
		}
	} );

	it( 'a forbidden name under a comment that switches rules off', async () => {
		expect(
			await bansIn( '/* eslint-disable */\nel.innerHTML = x;' )
		).not.toEqual( [] );
	} );
} );

it( 'the lint of src/ lets ordinary code pass', async () => {
	for ( const sample of ALLOWED ) {
		expect( await bansIn( sample ), sample ).toEqual( [] );
	}
} );

it( 'a test may build what it needs', async () => {
	expect(
		await bansIn( "document.body.innerHTML = '';", 'tests/unit/a.spec.ts' )
	).toEqual( [] );
} );

describe( 'an import of a module', () => {
	const load = ( path: string ) => `export { x } from '${ path }';`;

	it.each( [
		[ 'src/core/a.ts', '../modules/caption.js' ],
		[ 'src/core/a.ts', '../modules/index.js' ],
		[ 'src/engines/a.ts', '../modules/caption.js' ],
		[ 'src/zoom/a.ts', '../modules/caption.js' ],
		[ 'src/embed/a.ts', '../modules/caption.js' ],
		[ 'src/bind.ts', './modules/index.js' ],
		[ 'src/index.ts', './modules/index.js' ],
		[ 'src/modules/a.ts', './caption.js' ],
		[ 'src/modules/a.ts', './index.js' ],
		[ 'src/modules/a.ts', '../modules/caption.js' ],
		[ 'src/modules/a.ts', '../engines/swiper.js' ],
		[ 'src/modules/a.ts', 'swiper' ],
	] )( 'in %s from %s is refused', async ( file, path ) => {
		expect( await bansIn( load( path ), file ) ).toHaveLength( 1 );
	} );

	it.each( [
		[ 'src/global.ts', './modules/index.js' ],
		[ 'src/modules/index.ts', './caption.js' ],
		[ 'src/modules/a.ts', '../core/module.js' ],
		[ 'src/modules/a.ts', '../engines/engine.js' ],
		[ 'src/modules/a.ts', '../zoom/math.js' ],
		[ 'src/modules/a.ts', '../embed/parse.js' ],
		[ 'src/core/a.ts', './module.js' ],
	] )( 'in %s from %s is allowed', async ( file, path ) => {
		expect( await bansIn( load( path ), file ) ).toEqual( [] );
	} );
} );
