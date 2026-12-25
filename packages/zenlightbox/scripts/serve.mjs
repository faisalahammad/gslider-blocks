/**
 * Serves the demo pages to a browser on this computer: demo/, dist/,
 * tests/fixtures/ and two files of the Swiper package. It is a tool for
 * development and no part of a built file.
 *
 *     npm run serve
 *     npm run serve -- --host 0.0.0.0    opens it to the local network
 */
import { existsSync, realpathSync } from 'node:fs';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = realpathSync(
	resolve( dirname( fileURLToPath( import.meta.url ) ), '..' )
);

/** Everything below these folders is served. */
const FOLDERS = [ '/demo/', '/dist/', '/tests/fixtures/' ];

/** Single files that lie elsewhere: address and path. */
const FILES = new Map( [
	[
		'/vendor/swiper/swiper-bundle.min.js',
		'node_modules/swiper/swiper-bundle.min.js',
	],
	[
		'/vendor/swiper/swiper-bundle.min.css',
		'node_modules/swiper/swiper-bundle.min.css',
	],
] );

/**
 * More response headers for single pages: path and headers.
 *
 * @type {Record<string, Record<string, string>>}
 */
const PAGE_HEADERS = {
	'demo/csp.html': {
		'Content-Security-Policy': [
			"default-src 'none'",
			"script-src 'self'",
			"style-src 'self'",
			"img-src 'self'",
			"media-src 'self'",
			'frame-src https://www.youtube-nocookie.com https://player.vimeo.com',
			"connect-src 'none'",
			"base-uri 'none'",
			"require-trusted-types-for 'script'",
			"trusted-types 'none'",
		].join( '; ' ),
	},
};

/** @type {Record<string, string>} */
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.map': 'application/json',
	'.png': 'image/png',
	'.webm': 'video/webm',
	'.vtt': 'text/vtt; charset=utf-8',
	'.md': 'text/plain; charset=utf-8',
	'.ts': 'text/plain; charset=utf-8',
};

/**
 * Finds the file that belongs to the target of a request.
 *
 * After decoding once, an address consists of names of letters, digits, `_`,
 * `-` and `.`, and none starts with a dot. So `..`, a backslash, a null byte,
 * a second encoding and an address with a host are all refused by one rule.
 *
 * @param {string} target Target as it stands in the request.
 * @return {string | null} Path relative to the package, or null.
 */
export function findFile( target ) {
	let address;
	try {
		address = decodeURIComponent( target.split( '?', 1 )[ 0 ] );
	} catch {
		return null;
	}
	if ( ! /^(?:\/[\w-][\w.-]*)+$/.test( address ) ) {
		return null;
	}
	return (
		FILES.get( address ) ??
		( FOLDERS.some( ( folder ) => address.startsWith( folder ) )
			? address.slice( 1 )
			: null )
	);
}

/**
 * Reads a file, but follows no link: a link inside a served folder may point
 * to any place on this computer.
 *
 * @param {string} path Absolute path without a link in it.
 */
async function read( path ) {
	try {
		if (
			( await realpath( path ) ) === path &&
			( await lstat( path ) ).isFile()
		) {
			return await readFile( path );
		}
	} catch {
		// Missing, or not readable.
	}
	return null;
}

/**
 * Makes the server. It does not listen yet.
 *
 * @param {string} [root] The package folder.
 */
export function createDemoServer( root = ROOT ) {
	const server = createServer(
		async ( { method, url = '', headers }, response ) => {
			/** @type {(status: number, headers: Record<string, string>, body?: string | Buffer) => void} */
			const answer = ( status, headers, body = '' ) =>
				void response
					.writeHead( status, {
						'Cache-Control': 'no-store',
						'Content-Length': Buffer.byteLength( body ),
						'X-Content-Type-Options': 'nosniff',
						...headers,
					} )
					.end( body );

			if ( method !== 'GET' && method !== 'HEAD' ) {
				// "close", because the body of the request is not read.
				answer( 405, { Allow: 'GET, HEAD', Connection: 'close' } );
				return;
			}
			// A browser asks for it unasked, and Chrome logs a 404 as an error.
			if ( url === '/favicon.ico' ) {
				answer( 204, {} );
				return;
			}
			const file = findFile( url );
			const body = file && ( await read( resolve( root, file ) ) );
			if ( ! file || ! body ) {
				answer( 404, { 'Content-Type': 'text/plain' }, 'Not found\n' );
				return;
			}
			const type = TYPES[ extname( file ) ] ?? 'application/octet-stream';
			// Safari plays a video only from a server that sends parts of a file.
			const [ , from, to ] =
				/^bytes=(\d{1,15})-(\d{0,15})$/.exec( headers.range ?? '' ) ??
				[];
			const start = Number( from ?? NaN );
			const end = Math.min(
				to ? Number( to ) : Infinity,
				body.length - 1
			);
			if ( start <= end ) {
				answer(
					206,
					{
						'Content-Type': type,
						...PAGE_HEADERS[ file ],
						'Content-Range': `bytes ${ start }-${ end }/${ body.length }`,
					},
					body.subarray( start, end + 1 )
				);
				return;
			}
			answer(
				200,
				{
					'Content-Type': type,
					'Accept-Ranges': 'bytes',
					...PAGE_HEADERS[ file ],
				},
				body
			);
		}
	);
	// Node closes at once when a request is too long or is none. What is still
	// on its way then resets the connection, and the client loses the answer.
	// So the answer goes out first and the rest is read, for a second at most.
	server.on( 'clientError', ( error, socket ) => {
		if ( socket.writable ) {
			const isTooLong =
				/** @type {NodeJS.ErrnoException} */ ( error ).code ===
				'HPE_HEADER_OVERFLOW';
			const status = isTooLong
				? '431 Request Header Fields Too Large'
				: '400 Bad Request';
			socket.end( `HTTP/1.1 ${ status }\r\nConnection: close\r\n\r\n` );
			setTimeout( () => socket.destroy(), 1000 ).unref();
		}
	} );
	return server;
}

/** The port from ZENLIGHTBOX_PORT, else 9410. */
export function readPort() {
	const port = process.env.ZENLIGHTBOX_PORT || '9410';
	if (
		! /^\d+$/.test( port ) ||
		Number( port ) < 1 ||
		Number( port ) > 65535
	) {
		throw new Error( `ZENLIGHTBOX_PORT: "${ port }" is no port.` );
	}
	return Number( port );
}

function run() {
	const { host } = parseArgs( {
		options: { host: { type: 'string', default: '127.0.0.1' } },
	} ).values;
	const port = readPort();
	if ( ! existsSync( resolve( ROOT, 'dist' ) ) ) {
		console.error( 'serve: dist/ is missing. Run "npm run build" first.' );
	}
	createDemoServer()
		.on( 'error', ( /** @type {NodeJS.ErrnoException} */ error ) => {
			console.error(
				error.code === 'EADDRINUSE'
					? `serve: port ${ port } is in use. Stop the other program, or set ZENLIGHTBOX_PORT.`
					: `serve: ${ error.message }`
			);
			process.exitCode = 1;
		} )
		.listen( port, host, () => {
			const name = host.includes( ':' ) ? `[${ host }]` : host;
			for ( const page of [ 'index', 'module', 'csp' ] ) {
				console.log( `http://${ name }:${ port }/demo/${ page }.html` );
			}
		} );
}

// Both sides without links, or a linked folder would start nothing.
if (
	process.argv[ 1 ] &&
	realpathSync( process.argv[ 1 ] ) ===
		realpathSync( fileURLToPath( import.meta.url ) )
) {
	try {
		run();
	} catch ( error ) {
		console.error( `serve: ${ /** @type {Error} */ ( error ).message }` );
		process.exitCode = 1;
	}
}
