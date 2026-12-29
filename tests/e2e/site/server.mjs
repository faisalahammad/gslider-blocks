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
	globSync,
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
const phpVersion = process.env.E2E_PHP || '8.3';

// "minimal" has no shop: WooCommerce does not run on an old WordPress.
const BLUEPRINTS = {
	full: 'blueprint.json',
	minimal: 'blueprint-minimal.json',
};
const site = process.env.E2E_SITE || 'full';
if ( ! BLUEPRINTS[ site ] ) {
	throw new Error( `E2E_SITE: unknown site "${ site }"` );
}

/**
 * Saved blocks that seed.php stores as an Author, whose content WordPress
 * filters. One file per case, one whole block per file. A case is named after
 * the block and the file: "image-slider-defaults".
 */
const FILTERED_FIXTURES = [
	'src/blocks/image-slider/test/fixtures/save/*.html',
	// A slider with its styles. The files above are saved without them.
	'src/blocks/image-slider/test/fixtures/content/1.2.3-icon-arrows.html',
	// A block that PHP prints. The addresses of its images hold an "&".
	'src/blocks/before-after/test/fixtures/content/author.html',
];

const readFilteredCases = () => {
	const cases = {};
	for ( const pattern of FILTERED_FIXTURES ) {
		const files = globSync( pattern, { cwd: root } ).sort();
		if ( ! files.length ) {
			throw new Error( `No saved markup found: ${ pattern }` );
		}
		const block = pattern.split( '/' )[ 2 ];
		for ( const file of files ) {
			// Also the address of a page, which has no dots.
			const name = path.basename( file, '.html' ).replaceAll( '.', '-' );
			cases[ `${ block }-${ name }` ] = readFileSync(
				path.join( root, file ),
				'utf8'
			);
		}
	}
	return cases;
};

if ( ! existsSync( path.join( root, 'build/blocks' ) ) ) {
	throw new Error( 'Run "npm run build" first: build/blocks is missing.' );
}

mkdirSync( data, { recursive: true } );
copyFileSync( path.join( here, 'seed.php' ), path.join( data, 'seed.php' ) );
copyFileSync(
	path.join( here, 'content/clip.webm' ),
	path.join( data, 'clip.webm' )
);
copyFileSync(
	path.join( here, 'content/clip.vtt' ),
	path.join( data, 'clip.vtt' )
);
writeFileSync(
	path.join( data, 'pages.json' ),
	JSON.stringify( await buildPages() )
);
writeFileSync(
	path.join( data, 'filtered.json' ),
	JSON.stringify( readFilteredCases() )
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
	`${ path.join(
		here,
		'filters.php'
	) }:/wordpress/wp-content/mu-plugins/gslider-e2e-filters.php`,
];

const server = spawn(
	'npx',
	[
		'--yes',
		PLAYGROUND_CLI,
		'server',
		`--port=${ port }`,
		`--wp=${ wpVersion }`,
		`--php=${ phpVersion }`,
		// An update in the background closes the site for maintenance.
		'--define-bool',
		'AUTOMATIC_UPDATER_DISABLED',
		'true',
		'--define-bool',
		'DISABLE_WP_CRON',
		'true',
		`--blueprint=${ path.join( here, BLUEPRINTS[ site ] ) }`,
		...mounts.map( ( mount ) => `--mount=${ mount }` ),
	],
	{ stdio: 'inherit' }
);

for ( const signal of [ 'SIGINT', 'SIGTERM' ] ) {
	process.on( signal, () => server.kill( signal ) );
}
server.on( 'exit', ( code ) => process.exit( code ?? 0 ) );
