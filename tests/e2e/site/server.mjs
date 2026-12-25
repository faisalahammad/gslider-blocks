/**
 * Starts the throwaway WordPress of the browser tests. It lives in memory and
 * is gone when the process ends; no Docker and no database are needed.
 *
 * Only what the release zip ships is mounted, so a file that is missing there
 * is missing here as well.
 */
import { spawn } from 'child_process';
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildPages } from './pages.mjs';

const PLAYGROUND_CLI = '@wp-playground/cli@3.1.71';
const here = path.dirname( fileURLToPath( import.meta.url ) );
const root = path.resolve( here, '../../..' );
const data = path.join( root, 'tests/e2e/artifacts/site' );
const port = process.env.E2E_PORT || '9400';

// The WordPress version of the development site: "WordPress/WordPress#7.1.3".
const { core } = JSON.parse(
	readFileSync( path.join( root, '.wp-env.json' ), 'utf8' )
);
const wpVersion = process.env.E2E_WP || core.split( '#' )[ 1 ];

if ( ! existsSync( path.join( root, 'build/blocks' ) ) ) {
	throw new Error( 'Run "npm run build" first: build/blocks is missing.' );
}

mkdirSync( data, { recursive: true } );
copyFileSync( path.join( here, 'seed.php' ), path.join( data, 'seed.php' ) );
writeFileSync(
	path.join( data, 'pages.json' ),
	JSON.stringify( await buildPages() )
);

const plugin = '/wordpress/wp-content/plugins/gslider-blocks';
const mounts = [
	...[
		'assets',
		'build',
		'includes',
		'languages',
		'patterns',
		'vendor',
		'gslider-blocks.php',
		'readme.txt',
	].map( ( name ) => `${ path.join( root, name ) }:${ plugin }/${ name }` ),
	`${ data }:/wordpress/gslider-e2e`,
];

const server = spawn(
	'npx',
	[
		'--yes',
		PLAYGROUND_CLI,
		'server',
		`--port=${ port }`,
		`--wp=${ wpVersion }`,
		'--php=8.3',
		// An update in the background closes the site for maintenance.
		'--define-bool',
		'AUTOMATIC_UPDATER_DISABLED',
		'true',
		'--define-bool',
		'DISABLE_WP_CRON',
		'true',
		`--blueprint=${ path.join( here, 'blueprint.json' ) }`,
		...mounts.map( ( mount ) => `--mount=${ mount }` ),
	],
	{ stdio: 'inherit' }
);

for ( const signal of [ 'SIGINT', 'SIGTERM' ] ) {
	process.on( signal, () => server.kill( signal ) );
}
server.on( 'exit', ( code ) => process.exit( code ?? 0 ) );
