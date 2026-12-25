/**
 * Compares files in dist/ with their limits, in bytes after gzip, and fails
 * when one is over. The limits are in the field `sizeBudget` of package.json
 * and nowhere else.
 *
 * `--root <folder>` names another folder with a package.json and a dist/.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';

const { values } = parseArgs( { options: { root: { type: 'string' } } } );
const root = values.root
	? resolve( values.root )
	: fileURLToPath( new URL( '..', import.meta.url ) );

/** @param {number} bytes */
const format = ( bytes ) => bytes.toLocaleString( 'en-US' );

/**
 * GitHub shows a line in this form on the pull request.
 *
 * @param {string} message
 */
function fail( message ) {
	console.log( `::error::${ message }` );
	process.exitCode = 1;
}

/** @type {{ sizeBudget?: unknown }} */
const { sizeBudget } = JSON.parse(
	readFileSync( resolve( root, 'package.json' ), 'utf8' )
);
const limits =
	sizeBudget && typeof sizeBudget === 'object'
		? Object.entries( sizeBudget )
		: [];
if ( ! limits.length ) {
	fail( 'package.json has no sizeBudget with a limit for each file.' );
}

const rows = [ [ 'File', 'Gzip', 'Limit', 'Left' ] ];
for ( const [ file, limit ] of limits ) {
	if ( ! Number.isSafeInteger( limit ) || limit <= 0 ) {
		fail(
			`The limit of ${ file } in sizeBudget is ${ JSON.stringify(
				limit
			) }. It has to be a whole number above 0.`
		);
		continue;
	}
	let content;
	try {
		content = readFileSync( resolve( root, file ) );
	} catch {
		fail( `${ file } is missing. Run "npm run build" first.` );
		continue;
	}
	const size = gzipSync( content, { level: 9 } ).length;
	rows.push(
		[ file, size, limit, limit - size ].map( ( cell ) =>
			typeof cell === 'number' ? format( cell ) : cell
		)
	);
	if ( size > limit ) {
		fail(
			`${ file } is ${ format( size ) } bytes in gzip, ${ format(
				size - limit
			) } over the limit of ${ format(
				limit
			) }. Make it smaller, or raise sizeBudget in package.json and give the reason in the pull request.`
		);
	}
}

const widths = rows[ 0 ].map( ( _, column ) =>
	Math.max( ...rows.map( ( row ) => row[ column ].length ) )
);
for ( const [ file, ...numbers ] of rows ) {
	console.log(
		[
			file.padEnd( widths[ 0 ] ),
			...numbers.map( ( cell, index ) =>
				cell.padStart( widths[ index + 1 ] )
			),
		].join( '  ' )
	);
}
