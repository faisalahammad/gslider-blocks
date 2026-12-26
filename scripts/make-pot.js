/* eslint-disable no-console */
/**
 * Writes languages/gslider-blocks.pot.
 *
 *     npm run makepot
 *
 * `wp i18n make-pot` reads JavaScript and PHP, and passes over TypeScript
 * without a message. It gets a copy of the plugin in which each .ts and .tsx
 * file is JavaScript with every string on the line it had.
 */
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { execFileSync } = require( 'child_process' );
// The version that wp-scripts brings, which also builds the plugin.
// eslint-disable-next-line import/no-extraneous-dependencies
const { transformSync } = require( '@babel/core' );

const root = path.resolve( __dirname, '..' );
const POT = 'languages/gslider-blocks.pot';
const EXCLUDE =
	'node_modules,vendor,build,packages,tests,log,assets,storybook,storybook-static,scripts';

/**
 * Turns a TypeScript file into JavaScript and keeps comments and lines.
 *
 * @param {string} file Path of the file.
 * @return {string} JavaScript.
 */
const withoutTypes = ( file ) =>
	transformSync( fs.readFileSync( file, 'utf8' ), {
		filename: file,
		babelrc: false,
		configFile: false,
		retainLines: true,
		presets: [ '@wordpress/babel-preset-default' ],
	} ).code;

const copy = fs.mkdtempSync( path.join( os.tmpdir(), 'gslider-pot-' ) );
try {
	const skip = EXCLUDE.split( ',' );
	for ( const entry of fs.readdirSync( root ) ) {
		if ( entry.startsWith( '.' ) || skip.includes( entry ) ) {
			continue;
		}
		fs.cpSync( path.join( root, entry ), path.join( copy, entry ), {
			recursive: true,
		} );
	}
	for ( const file of fs.readdirSync( path.join( copy, 'src' ), {
		recursive: true,
	} ) ) {
		if ( /\.tsx?$/.test( file ) ) {
			const source = path.join( copy, 'src', file );
			fs.writeFileSync( `${ source }.js`, withoutTypes( source ) );
		}
	}

	execFileSync(
		'wp',
		[
			'i18n',
			'make-pot',
			copy,
			path.join( copy, POT ),
			'--slug=gslider-blocks',
			'--domain=gslider-blocks',
			`--exclude=${ EXCLUDE }`,
		],
		{ stdio: 'inherit' }
	);

	fs.writeFileSync(
		path.join( root, POT ),
		fs
			.readFileSync( path.join( copy, POT ), 'utf8' )
			.replace( /^(#: .*\.tsx?)\.js(?=:\d+$)/gm, '$1' )
	);
	console.log( `Wrote ${ POT }.` );
} finally {
	fs.rmSync( copy, { recursive: true, force: true } );
}
