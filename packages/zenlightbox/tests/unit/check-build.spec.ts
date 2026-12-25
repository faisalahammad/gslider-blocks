// @vitest-environment node
import { spawnSync } from 'node:child_process';
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findForbidden, findModuleLeaks } from '../../scripts/check-build.mjs';

const VENDORED = 'fs' + 'Lightbox';

// One entry per row of "Forbidden code" in DESIGN.md: rule and samples, in the
// shape a minifier leaves them.
const FORBIDDEN: Record< string, Record< string, string[] > > = {
	'Markup from strings': {
		innerHTML: [
			'e.innerHTML=t',
			'e["innerHTML"]=t',
			'let{innerHTML:n}=e',
			'Reflect.set(e,"innerHTML",t)',
			'Object.assign(e,{innerHTML:t})',
		],
		outerHTML: [ 'e.outerHTML=t' ],
		insertAdjacentHTML: [ 'e.insertAdjacentHTML("beforeend",t)' ],
		setHTML: [ 'e.setHTML(t)' ],
		setHTMLUnsafe: [ 'e.setHTMLUnsafe(t)' ],
		parseHTML: [ 'Document.parseHTML(t)' ],
		parseHTMLUnsafe: [ 'Document.parseHTMLUnsafe(t)' ],
		execCommand: [ 'document.execCommand("insertHTML",!1,t)' ],
		XSLTProcessor: [ 'new XSLTProcessor' ],
		write: [ 'e.write(t)', 'document["write"](t)', 'let{write:n}=e' ],
		writeln: [ 'document.writeln(t)' ],
		DOMParser: [ 'new DOMParser().parseFromString(t,"text/html")' ],
		createContextualFragment: [ 'e.createContextualFragment(t)' ],
		srcdoc: [ 'e.srcdoc=t', 'e.setAttribute("SRCDOC",t)' ],
	},
	'Code from strings': {
		eval: [
			'eval(t)',
			'(0,eval)(t)',
			'window["eval"](t)',
			'var n=eval;n(t)',
			'self.eval?.(t)',
		],
		Function: [ 'new Function(t)', 'Function(t)()', 'var n=Function;n(t)' ],
		'constructor( text )': [ '(()=>{}).constructor("x")' ],
		'timer with a string': [
			'setTimeout("a()",1)',
			'e.setInterval(`a()`,1)',
		],
		'javascript:': [
			'e.href="javascript:a()"',
			'e.href=" JavaScript:a()"',
		],
		'event handler attribute': [
			'e.setAttribute("onclick",t)',
			'e.setAttributeNS(null,"onclick",t)',
		],
	},
	'Styles from script': {
		'style element': [
			'document.createElement("style")',
			'e.createElement(`STYLE`)',
			'document["createElement"]("link")',
			'document.createElement(t?"style":"div")',
			'e.createElementNS("http://www.w3.org/2000/svg","style")',
		],
		'style attribute': [
			'e.setAttribute("style",t)',
			'e.setAttributeNS(null,"style",t)',
			'e.style=t',
		],
		cssText: [ 'e.style.cssText=t' ],
		insertRule: [ 'e.insertRule(t)' ],
		adoptedStyleSheets: [ 'document.adoptedStyleSheets=[t]' ],
		styleSheets: [ 'document.styleSheets[0]' ],
		CSSStyleSheet: [ 'new CSSStyleSheet' ],
		attributeStyleMap: [ 'e.attributeStyleMap.set(t,n)' ],
	},
	'Scripts from script': {
		'script element': [
			'document.createElement("script")',
			'e.createElementNS(t,`svg:script`)',
			'var n={a:"script"}',
		],
		'import()': [ 'import("./a.js")', 'await import(t)' ],
		'import.meta': [ 'n(import.meta.url)', 'import_meta.resolve(t)' ],
		importScripts: [ 'importScripts(t)' ],
		Worker: [ 'new Worker(t)', 'new window.Worker(t)', 'var n=Worker;' ],
		SharedWorker: [ 'new SharedWorker(t)' ],
		serviceWorker: [ 'navigator.serviceWorker.register(t)' ],
		currentScript: [ 'document.currentScript' ],
	},
	Storage: {
		cookie: [
			'document.cookie=t',
			'document["cookie"]',
			'let{cookie:n}=document',
		],
		cookieStore: [ 'cookieStore.get(t)' ],
		getDirectory: [ 'navigator.storage.getDirectory()' ],
		requestStorageAccess: [ 'document.requestStorageAccess()' ],
		localStorage: [
			'localStorage.getItem(t)',
			'let{localStorage:n}=window',
		],
		sessionStorage: [ 'sessionStorage.clear()' ],
		indexedDB: [ 'indexedDB.open(t)' ],
		caches: [ 'caches.open(t)', 'window.caches', 'var n=caches;' ],
	},
	Requests: {
		fetch: [
			'fetch(t)',
			'globalThis.fetch(t)',
			'self["fetch"](t)',
			'let{fetch:n}=window',
			'var n=fetch;n(t)',
			'fetch.call(null,t)',
		],
		fetchLater: [ 'fetchLater(t)' ],
		XMLHttpRequest: [ 'new XMLHttpRequest' ],
		sendBeacon: [ 'navigator.sendBeacon(t)' ],
		WebSocket: [ 'new WebSocket(t)' ],
		EventSource: [ 'new EventSource(t)' ],
		WebTransport: [ 'new WebTransport(t)' ],
		RTCPeerConnection: [ 'new RTCPeerConnection' ],
	},
	'Messages and history': {
		postMessage: [ 'e.contentWindow.postMessage(t,"*")' ],
		onmessage: [ 'window.onmessage=t' ],
		BroadcastChannel: [ 'new BroadcastChannel(t)' ],
		'message listener': [
			'window.addEventListener("message",t)',
			'e["addEventListener"](`message`,t)',
		],
		pushState: [ 'history.pushState(null,"",t)' ],
		replaceState: [ 'history.replaceState(null,"",t)' ],
		'location.hash': [
			'location.hash=t',
			'window.location["hash"]',
			'let{hash:n}=window.location',
		],
	},
	'Trusted Types': {
		trustedTypes: [ 'window.trustedTypes' ],
		createPolicy: [ 'e.createPolicy("a",{})' ],
	},
	Imports: {
		'import of a package': [
			'import e from"swiper"',
			'import"swiper/css"',
			'export*from"@wordpress/i18n"',
			'import e from"@Carousel/a"',
			'@import "swiper/css";',
		],
	},
	Names: {
		'name of the plugin': [ 'e("GSlider")', `e("${ VENDORED }")` ],
	},
	Addresses: {
		address: [
			'e("https://example.com/")',
			'e("HTTP://example.com/")',
			'e("https://"+t)',
			'e(`https://${t}/`)',
			'e("//example.com/a.js")',
			'e("//"+t)',
			'e(`//${t}`)',
			'e("wss://example.com/")',
			'e("http://player.vimeo.com/")',
			'e("https://player.vimeo.com.example.com/")',
			'e("https://player.vimeo.com@example.com/")',
			'a{background:url(//example.com/a.png)}',
		],
	},
};

const ALLOWED = [
	'e.textContent=t',
	'e.setAttribute("aria-label","Loading")',
	'document.createElementNS("http://www.w3.org/2000/svg","svg")',
	'e(`https://www.youtube-nocookie.com/embed/${t}`)',
	'e("https://player.vimeo.com")',
	'e("The browser caches the image.","Retrieval failed","Fetch it (again)")',
	'// Nothing is stored: no cookie, no cache. The caches of the browser stay.',
	'// JavaScript: the reader does not eval or fetch what it is given.',
	'e.style.setProperty("--zenlightbox-scrollbar-width",t)',
	'e.style===t||e.removeAttribute("style")',
	'e("data:image/png","blob:","https:")',
	'history.back(),e(history.length,location.origin,t.hash)',
	'setTimeout(t,100)',
	'e.setAttribute("role","link")',
	't.startsWith("//")',
	'import{a as e}from"./engines/swiper.js"',
];

const rulesIn = ( text: string, fileName = 'dist/zenlightbox.min.js' ) =>
	findForbidden( text, fileName ).map( ( { rule } ) => rule );

describe( 'the search of dist/ finds', () => {
	it.each( Object.entries( FORBIDDEN ) )( '%s', ( group, rules ) => {
		for ( const [ rule, samples ] of Object.entries( rules ) ) {
			for ( const sample of samples ) {
				expect(
					findForbidden( sample, 'dist/a.js' ),
					sample
				).toContainEqual( expect.objectContaining( { group, rule } ) );
			}
		}
	} );
} );

it.each( [
	'write',
	'writeln',
	'eval',
	'Worker',
	'cookie',
	'caches',
	'fetch',
] )(
	'the search of dist/ finds the word "%s" in every place of a name',
	( word ) => {
		for ( const sample of [
			`n=e.${ word };`,
			`n=e["${ word }"];`,
			`const { ${ word } } = e;`,
			`n(t,${ word });`,
		] ) {
			expect( rulesIn( sample ), sample ).toContain( word );
		}
	}
);

it( 'the search of dist/ lets ordinary code and sentences pass', () => {
	for ( const sample of ALLOWED ) {
		expect( rulesIn( sample ), sample ).toEqual( [] );
	}
} );

it( 'types written by the compiler are no import()', () => {
	const type = 'let a: import("./a.js").A;';
	expect( rulesIn( type, 'dist/a.d.ts' ) ).toEqual( [] );
	expect( rulesIn( type, 'dist/a.js' ) ).toEqual( [ 'import()' ] );
	expect( rulesIn( 'let a: import("swiper").A;', 'dist/a.d.ts' ) ).toEqual( [
		'import of a package',
	] );
} );

it( 'every line with a forbidden form is named', () => {
	const lines = findForbidden( 'a\nfetch(t)\n\nfetch(t)', 'dist/a.js' );
	expect( lines.map( ( { line } ) => line ) ).toEqual( [ 2, 4 ] );
} );

it( 'a finding in a source map names the source file and its line', () => {
	const map = JSON.stringify( {
		sources: [ '../src/a.ts', '../src/b.ts' ],
		sourcesContent: [ 'const a = 1;\n', '\n// Not innerHTML.\n' ],
		mappings: 'AAAA,eval,fetch',
	} );
	expect( findForbidden( map, 'dist/index.js.map' ) ).toEqual( [
		{
			rule: 'innerHTML',
			group: 'Markup from strings',
			line: 2,
			text: '// Not innerHTML.',
			source: 'src/b.ts',
		},
	] );
	expect(
		rulesIn( '{"sources":["../src/a.ts"]}', 'dist/index.js.map' )
	).toEqual( [ 'source map without its source' ] );
} );

it( 'an exception holds for its rule and its files only', () => {
	const exceptions = [
		{ rule: 'replaceState', files: [ 'dist/a.js' ], reason: 'A test.' },
	];
	const code = 'history.replaceState(a),history.pushState(b)';
	const rules = ( fileName: string ) =>
		findForbidden( code, fileName, exceptions ).map( ( { rule } ) => rule );
	expect( rules( 'dist/a.js' ) ).toEqual( [ 'pushState' ] );
	expect( rules( 'dist/b.js' ) ).toEqual( [ 'replaceState', 'pushState' ] );
} );

it( 'one long line is searched well within a second', () => {
	const line = 'function a(e,t){return e.textContent=t,{index:t}}';
	const start = performance.now();
	expect( rulesIn( `${ line.repeat( 20000 ) }eval(t)` ) ).toEqual( [
		'eval',
	] );
	expect( performance.now() - start ).toBeLessThan( 1000 );
} );

describe( 'the search for modules in the main files', () => {
	const leaks = ( files: Record< string, string > ) =>
		findModuleLeaks( files, [ 'dist/index.js' ], [ 'x-caption' ] ).map(
			( { file, reason } ) => `${ file } ${ reason }`
		);

	it( 'passes a graph without one', () => {
		expect(
			leaks( {
				'dist/index.js': 'import{a}from"./chunks/a.js";export{a};',
				'dist/chunks/a.js': 'import"../index.js";var a=1;',
				'dist/modules/caption.js': 'var c="x-caption";',
			} )
		).toEqual( [] );
	} );

	it( 'finds a marker behind a shared chunk', () => {
		expect(
			leaks( {
				'dist/index.js': 'export * from "./chunks/a.js";',
				'dist/chunks/a.js': "import './b.js';",
				'dist/chunks/b.js': 'var c="x-caption";',
			} )
		).toEqual( [ 'dist/chunks/b.js holds "x-caption"' ] );
	} );

	it( 'finds a module without a marker by the source map', () => {
		const source = '../../src/modules/caption.ts';
		expect(
			leaks( {
				'dist/index.js': 'import"./chunks/a.js";',
				'dist/index.js.map': '{"sources":["../src/index.ts"]}',
				'dist/chunks/a.js': 'var c=1;',
				'dist/chunks/a.js.map': JSON.stringify( {
					sources: [ '../../src/core/dom.ts', source ],
				} ),
			} )
		).toEqual( [ `dist/chunks/a.js holds ${ source }` ] );
	} );

	it( 'finds the file of a module, and a file that is missing', () => {
		expect(
			leaks( {
				'dist/index.js':
					'import {\n  c\n} from "./modules/caption.js";import"./no.js";',
				'dist/modules/caption.js': '',
			} )
		).toEqual( [
			'dist/modules/caption.js is a module',
			'dist/no.js is missing',
		] );
	} );
} );

describe( 'the command', () => {
	let folder: string;
	const command = () =>
		spawnSync(
			process.execPath,
			[ join( folder, 'scripts/check-build.mjs' ) ],
			{ encoding: 'utf8' }
		);
	const write = ( file: string, text: string ) => {
		mkdirSync( dirname( join( folder, file ) ), { recursive: true } );
		writeFileSync( join( folder, file ), text );
	};

	beforeEach( () => {
		folder = mkdtempSync( join( tmpdir(), 'zenlightbox-' ) );
		mkdirSync( join( folder, 'scripts' ) );
		copyFileSync(
			fileURLToPath(
				new URL( '../../scripts/check-build.mjs', import.meta.url )
			),
			join( folder, 'scripts/check-build.mjs' )
		);
	} );
	afterEach( () => rmSync( folder, { recursive: true } ) );

	it( 'fails without a build', () => {
		expect( command() ).toMatchObject( {
			status: 1,
			stderr: expect.stringContaining( 'dist/ is missing or empty' ),
		} );
		mkdirSync( join( folder, 'dist' ) );
		expect( command().status ).toBe( 1 );
	} );

	it( 'passes a clean build', () => {
		write( 'dist/index.js', 'e.textContent=t' );
		expect( command() ).toMatchObject( { status: 0, stderr: '' } );
	} );

	it( 'fails and names file, line and rule in every kind of file', () => {
		write( 'dist/index.js', '\ne.innerHTML=t' );
		write( 'dist/styles/a.css', 'a{background:url(https://example.com)}' );
		write( 'dist/modules/a.d.ts', '/** Calls sendBeacon. */' );
		write(
			'dist/index.js.map',
			'{"sources":["../src/a.ts"],"sourcesContent":["// No cssText."]}'
		);
		const { status, stderr } = command();
		expect( status ).toBe( 1 );
		expect( stderr ).toContain(
			'dist/index.js:2\n  Markup from strings: innerHTML\n'
		);
		expect( stderr ).toContain(
			'dist/styles/a.css:1\n  Addresses: address\n'
		);
		expect( stderr ).toContain(
			'dist/modules/a.d.ts:1\n  Requests: sendBeacon\n'
		);
		expect( stderr ).toContain(
			'src/a.ts:1 (found in the source map dist/index.js.map, where a comment counts too)\n  Styles from script: cssText\n'
		);
	} );

	it( 'keeps the slide engine out of the two main files', () => {
		const rules = ( file: string, text: string ) =>
			findForbidden( text, file ).map( ( { rule } ) => rule );
		const name = 'e.className="swiper-slide"';
		for ( const file of [ 'dist/index.js', 'dist/zenlightbox.min.js' ] ) {
			expect( rules( file, name ) ).toEqual( [
				'class name of the slide engine',
			] );
			expect( rules( file, 'export{swiperEngine}' ) ).toEqual( [] );
		}
		expect( rules( 'dist/index.d.ts', 'type A = SwiperB;' ) ).toEqual( [
			'name of the slide engine',
		] );
		expect( rules( 'dist/engines/swiper.js', name ) ).toEqual( [] );
	} );

	it( 'runs through a linked folder as well', () => {
		write( 'dist/index.js', 'eval(t)' );
		const link = `${ folder }-link`;
		symlinkSync( folder, link, 'dir' );
		try {
			expect(
				spawnSync( process.execPath, [
					join( link, 'scripts/check-build.mjs' ),
				] ).status
			).toBe( 1 );
		} finally {
			rmSync( link );
		}
	} );
} );
