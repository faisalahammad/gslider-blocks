// @vitest-environment node
import { execFileSync, spawnSync } from 'node:child_process';
import {
	mkdirSync,
	mkdtempSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import type { Server } from 'node:http';
import { connect } from 'node:net';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDemoServer, findFile } from '../../scripts/serve.mjs';

const SCRIPT = fileURLToPath(
	new URL( '../../scripts/serve.mjs', import.meta.url )
);

// Targets that must not reach a file outside, as they stand in a request.
const REFUSED = [
	'/',
	'/package.json',
	'/src/index.ts',
	'/tests/unit/serve.spec.ts',
	'/scripts/serve.mjs',
	'/node_modules/swiper/package.json',
	'/vendor/swiper/package.json',
	'/vendor/swiper/swiper-bundle.min.js.map',
	'/vendor/swiper/',
	'/demo/../package.json',
	'/demo/..',
	'/demo/./index.html',
	'/demo/%2e%2e/package.json',
	'/demo/.%2E/package.json',
	'/demo%2f..%2fpackage.json',
	'/demo/%252e%252e/package.json',
	'/demo/..%5cpackage.json',
	'/demo/..\\package.json',
	'/demo\\..\\package.json',
	'/demo/index.html%00',
	'/demo/index.html%00.png',
	'/demo/%',
	'/demo/%zz',
	'/demo/%c0%ae%c0%ae/package.json',
	'/demo/.hidden',
	'/demo//index.html',
	'//demo/index.html',
	'http://127.0.0.1/demo/index.html',
	'file:///etc/passwd',
	'demo/index.html',
	'*',
	'',
	'/demo',
	'/demo/',
	'/demonstration/index.html',
];

describe( 'the path rule', () => {
	it( 'finds the served files', () => {
		expect( findFile( '/demo/index.html' ) ).toBe( 'demo/index.html' );
		expect( findFile( '/dist/engines/a.js' ) ).toBe( 'dist/engines/a.js' );
		expect( findFile( '/tests/fixtures/grid-1.png?a=/../b' ) ).toBe(
			'tests/fixtures/grid-1.png'
		);
		expect( findFile( '/vendor/swiper/swiper-bundle.min.css' ) ).toBe(
			'node_modules/swiper/swiper-bundle.min.css'
		);
	} );

	it.each( REFUSED )( 'refuses "%s"', ( target ) => {
		expect( findFile( target ) ).toBeNull();
	} );
} );

describe( 'the server', () => {
	let folder: string;
	let server: Server;

	/**
	 * Sends bytes as they are and returns the whole answer. A `rest` goes out
	 * a moment later.
	 */
	const send = ( request: string, rest = '' ) =>
		new Promise< string >( ( done, fail ) => {
			const { port } = server.address() as AddressInfo;
			let answer = '';
			const socket = connect( port, '127.0.0.1' );
			socket
				.setNoDelay()
				.once( 'connect', () =>
					setTimeout( () => socket.write( rest ), 1 )
				)
				.setTimeout( 3000, () => fail( new Error( 'No answer.' ) ) )
				.on(
					'data',
					( data ) => ( answer += data.toString( 'latin1' ) )
				)
				.on( 'close', () => done( answer ) )
				.on( 'error', fail )
				.write( request, 'latin1' );
		} );
	const request = ( target: string, method = 'GET', more = '' ) =>
		send(
			`${ method } ${ target } HTTP/1.1\r\nHost: a\r\nConnection: close\r\n${ more }\r\n`
		);

	beforeAll( async () => {
		const base = realpathSync(
			mkdtempSync( join( tmpdir(), 'zenlightbox-' ) )
		);
		folder = join( base, 'package' );
		const files = {
			'demo/index.html': '<p>Demo</p>',
			'demo/csp.html': 'Strict',
			'demo/folder.html/a.js': 'a',
			'demo/empty.js': '',
			'package.json': 'SECRET',
			'../outside/secret.txt': 'SECRET',
		};
		for ( const [ file, text ] of Object.entries( files ) ) {
			mkdirSync( dirname( join( folder, file ) ), { recursive: true } );
			writeFileSync( join( folder, file ), text );
		}
		const secret = join( base, 'outside/secret.txt' );
		symlinkSync( secret, join( folder, 'demo/link.txt' ) );
		symlinkSync( dirname( secret ), join( folder, 'demo/links' ), 'dir' );
		symlinkSync( '../package.json', join( folder, 'demo/near.json' ) );
		if ( process.platform !== 'win32' ) {
			execFileSync( 'mkfifo', [ join( folder, 'demo/pipe.txt' ) ] );
		}
		server = createDemoServer( folder );
		await new Promise< void >( ( done ) =>
			server.listen( 0, '127.0.0.1', done )
		);
	} );
	afterAll( async () => {
		await new Promise( ( done ) => server.close( done ) );
		rmSync( dirname( folder ), { recursive: true } );
	} );

	it( 'sends a file with its type and never from a cache', async () => {
		const answer = await request( '/demo/index.html' );
		expect( answer ).toMatch( /^HTTP\/1\.1 200 / );
		expect( answer ).toContain(
			'Content-Type: text/html; charset=utf-8\r\n'
		);
		expect( answer ).toContain( 'Cache-Control: no-store\r\n' );
		expect( answer ).toMatch( /\r\n\r\n<p>Demo<\/p>$/ );
	} );

	it( 'sends a policy with the strict page, and with no other', async () => {
		const name = 'Content-Security-Policy: ';
		expect( await request( '/demo/csp.html?a' ) ).toContain(
			`${ name }default-src 'none'; script-src 'self'; `
		);
		expect( await request( '/demo/index.html' ) ).not.toContain( name );
	} );

	it( 'sends an empty file', async () => {
		expect( await request( '/demo/empty.js' ) ).toMatch(
			/^HTTP\/1\.1 200 /
		);
	} );

	it.each( [
		[ '0-1', '0-1', '<p' ],
		[ '3-', '3-10', 'Demo</p>' ],
		[ '3-99', '3-10', 'Demo</p>' ],
		[ '10-10', '10-10', '>' ],
	] )( 'sends the part %s of a file', async ( range, sent, text ) => {
		const answer = await request(
			'/demo/index.html',
			'GET',
			`Range: bytes=${ range }\r\n`
		);
		expect( answer ).toMatch( /^HTTP\/1\.1 206 / );
		expect( answer ).toContain( `Content-Range: bytes ${ sent }/11\r\n` );
		expect( answer.split( '\r\n\r\n' )[ 1 ] ).toBe( text );
	} );

	it.each( [ '11-', '5-4', '-3', '0-1,3-4', 'x' ] )(
		'sends the whole file for the part "%s"',
		async ( range ) => {
			const answer = await request(
				'/demo/index.html',
				'GET',
				`Range: bytes=${ range }\r\n`
			);
			expect( answer ).toMatch( /^HTTP\/1\.1 200 / );
			expect( answer ).toMatch( /\r\n\r\n<p>Demo<\/p>$/ );
		}
	);

	it( 'answers HEAD without a body, and the icon with nothing', async () => {
		const head = await request( '/demo/index.html', 'HEAD' );
		expect( head ).toContain( 'Content-Length: 11\r\n' );
		expect( head ).toMatch( /\r\n\r\n$/ );
		expect( await request( '/favicon.ico' ) ).toMatch( /^HTTP\/1\.1 204 / );
	} );

	it.each( [
		...REFUSED.filter( ( target ) => target !== '' ),
		`/demo/${ 'a'.repeat( 10000 ) }`,
		`/demo${ '/a'.repeat( 5000 ) }`,
		`/demo/${ 'a'.repeat( 40000 ) }`,
		'/demo/folder.html',
		'/demo/missing.html',
		'/demo/link.txt',
		'/demo/links/secret.txt',
		'/demo/near.json',
		'/demo/pipe.txt',
		'/demo/\0',
		'/demo/\xff',
	] )( 'sends no file for "%.40s"', async ( target ) => {
		const answer = await request( target );
		expect( answer ).toMatch( /^HTTP\/1\.1 4\d\d / );
		expect( answer ).not.toContain( 'SECRET' );
	} );

	it.each( [ 'POST', 'PUT', 'DELETE', 'OPTIONS', 'TRACE', 'PATCH' ] )(
		'refuses the method %s',
		async ( method ) => {
			const answer = await request(
				'/demo/index.html',
				method,
				'Content-Length: 100000\r\n'
			);
			expect( answer ).toMatch( /^HTTP\/1\.1 405 / );
			expect( answer ).not.toContain( 'Demo' );
		}
	);

	it( 'lets a request that is too long come to its end', async () => {
		// Under load the end is still on its way when the answer goes out. A
		// server that closes then resets the connection, and the answer is lost.
		const start = `GET /demo/${ 'a'.repeat( 20000 ) }`;
		const answers = await Promise.all(
			Array.from( { length: 50 }, () =>
				send( start, 'a'.repeat( 20000 ) )
			)
		);
		for ( const answer of answers ) {
			expect( answer ).toMatch( /^HTTP\/1\.1 4\d\d / );
		}
	} );

	it( 'survives what is no request', async () => {
		await send( 'CONNECT a:1 HTTP/1.1\r\nHost: a\r\n\r\n' );
		await send( 'NOTHING\r\n\r\n' );
		await send( '\0\0\0\0\r\n\r\n' );
		expect( await request( '/demo/index.html' ) ).toMatch(
			/^HTTP\/1\.1 200 /
		);
	} );
} );

describe( 'the command', () => {
	const command = ( port: string, ...more: string[] ) =>
		spawnSync( process.execPath, [ SCRIPT, ...more ], {
			encoding: 'utf8',
			env: { ...process.env, ZENLIGHTBOX_PORT: port },
			timeout: 5000,
		} );

	it( 'stops with a message when the port is taken', async () => {
		const other = createDemoServer();
		await new Promise< void >( ( done ) =>
			other.listen( 0, '127.0.0.1', done )
		);
		const { port } = other.address() as AddressInfo;
		const { status, stderr } = command( String( port ) );
		other.close();
		expect( status ).toBe( 1 );
		expect( stderr ).toContain( `port ${ port } is in use` );
	} );

	it( 'refuses a port that is none, and an unknown option', () => {
		for ( const port of [ 'abc', '0', '70000', '-1', '80.5' ] ) {
			expect( command( port ) ).toMatchObject( {
				status: 1,
				stderr: expect.stringContaining( 'is no port' ),
			} );
		}
		expect( command( '9410', '--open' ).status ).toBe( 1 );
	} );
} );
