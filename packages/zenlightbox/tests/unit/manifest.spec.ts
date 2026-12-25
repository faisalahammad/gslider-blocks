import { expect, it } from 'vitest';
import json from '../../package.json' with { type: 'json' };

const manifest: Record<string, unknown> = json;

// Every script that npm runs without being asked for it by name.
const LIFECYCLE = [
	'preinstall',
	'install',
	'postinstall',
	'preprepare',
	'prepare',
	'postprepare',
	'prepublish',
	'prepublishOnly',
	'publish',
	'postpublish',
	'prepack',
	'postpack',
	'preuninstall',
	'uninstall',
	'postuninstall',
	'preversion',
	'version',
	'postversion',
	'dependencies',
];

it( 'has no runtime dependency', () => {
	expect( manifest.dependencies ).toEqual( {} );
	expect( manifest ).not.toHaveProperty( 'optionalDependencies' );
	expect( manifest ).not.toHaveProperty( 'bundleDependencies' );
	expect( manifest ).not.toHaveProperty( 'bundledDependencies' );
} );

it( 'has no required peer dependency', () => {
	expect( manifest.peerDependencies ).toEqual( { swiper: '>=14' } );
	expect( manifest.peerDependenciesMeta ).toEqual( {
		swiper: { optional: true },
	} );
} );

it( 'runs no lifecycle script other than prepack', () => {
	const scripts = Object.keys( json.scripts );
	expect( scripts.filter( ( name ) => LIFECYCLE.includes( name ) ) ).toEqual(
		[ 'prepack' ]
	);
} );

it( 'publishes the build output and the documents only', () => {
	expect( manifest.files ).toEqual( [
		'dist',
		'README.md',
		'CHANGELOG.md',
		'LICENSE',
	] );
} );
