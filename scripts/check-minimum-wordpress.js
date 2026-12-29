/**
 * Fails when the plugin says it runs on a WordPress version that lacks a script
 * the built files need.
 *
 *     npm run build
 *     npm run check:minimum-wordpress
 *
 * WordPress leaves a script out without a message when one of its dependencies
 * is missing. No block of the plugin appears in the editor then.
 */
/* eslint-disable no-console */
const fs = require( 'fs' );
const path = require( 'path' );

const root = path.resolve( __dirname, '..' );

/** The oldest version known to have every script below. */
const VERSION = '6.6';

/**
 * Handles seen registered by WordPress 6.6. A new one is added after a look at
 * that version. When only a later one has it, `VERSION` and the stated minimum
 * go up with it.
 */
const HANDLES = [
	'react',
	'react-dom',
	'react-jsx-runtime', // New in 6.6.
	'wp-a11y',
	'wp-api-fetch',
	'wp-block-editor',
	'wp-blocks',
	'wp-components',
	'wp-compose',
	'wp-data',
	'wp-date',
	'wp-element',
	'wp-html-entities',
	'wp-i18n',
	'wp-url',
];

const read = ( file ) => fs.readFileSync( path.join( root, file ), 'utf8' );

// The version a file states, such as "6.6".
const stated = ( file ) =>
	read( file ).match( /^[ *]*Requires at least:\s*(\d+\.\d+)/m )?.[ 1 ];

const isOlder = ( version, other ) => {
	const [ major, minor ] = version.split( '.' ).map( Number );
	const [ otherMajor, otherMinor ] = other.split( '.' ).map( Number );
	return major < otherMajor || ( major === otherMajor && minor < otherMinor );
};

const errors = [];

const header = stated( 'gslider-blocks.php' );
const readme = stated( 'readme.txt' );
if ( ! header || header !== readme ) {
	errors.push(
		`"Requires at least" is ${ header } in gslider-blocks.php and ${ readme } in readme.txt.`
	);
}
if ( header && isOlder( header, VERSION ) ) {
	errors.push(
		`The plugin states WordPress ${ header }, but its scripts need ${ VERSION }.`
	);
}

const assets = [ 'build', 'assets' ].flatMap( ( folder ) =>
	fs.existsSync( path.join( root, folder ) )
		? fs
				.readdirSync( path.join( root, folder ), { recursive: true } )
				.filter( ( file ) => file.endsWith( '.asset.php' ) )
				.map( ( file ) => path.join( folder, file ) )
		: []
);
if ( ! assets.some( ( file ) => file.startsWith( 'build' ) ) ) {
	errors.push( 'Nothing is built. Run "npm run build" first.' );
}
for ( const file of assets ) {
	const list = read( file ).match( /'dependencies'\s*=>\s*array\(([^)]*)\)/ );
	if ( ! list ) {
		errors.push( `${ file } has no list of dependencies.` );
		continue;
	}
	for ( const [ , handle ] of list[ 1 ].matchAll( /'([^']+)'/g ) ) {
		if ( ! HANDLES.includes( handle ) ) {
			errors.push(
				`${ file } needs "${ handle }". Look whether WordPress ${ VERSION } has it, then add it to scripts/check-minimum-wordpress.js.`
			);
		}
	}
}

if ( errors.length ) {
	console.error( errors.join( '\n' ) );
	process.exit( 1 );
}
console.log(
	`WordPress ${ header } has every script that ${ assets.length } built files need.`
);
