/* eslint-disable no-console */
/**
 * Writes the icon library the block bundles print custom arrows and the quote
 * icon from, and bundles the code that draws an icon in saved markup. Of the
 * library only what is drawn is kept: names, sizes and paths.
 */
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { aliases } from './bundle-blocks.js';

const packageDir = path.resolve(
	path.dirname( fileURLToPath( import.meta.url ) ),
	'..'
);
const library = JSON.parse(
	fs.readFileSync(
		path.join( packageDir, '../../assets/icon-library/font-awesome.json' ),
		'utf8'
	)
);

const icons = {};
for ( const [ name, icon ] of Object.entries( library ) ) {
	const shape = icon.svg?.brands || icon.svg?.solid;
	if ( shape?.path ) {
		const { width, height, path: drawing } = shape;
		icons[ name ] = { svg: { solid: { width, height, path: drawing } } };
	}
}

const outDir = path.join( packageDir, 'dist/core' );
fs.mkdirSync( outDir, { recursive: true } );
fs.writeFileSync(
	path.join( outDir, 'icons.json' ),
	`${ JSON.stringify( icons ) }\n`
);

await esbuild.build( {
	stdin: {
		contents: `
			export { default as renderSavedIcon } from '@Utils/savedIcon';
			export { cloneElement, renderToString } from '@wordpress/element';
		`,
		resolveDir: packageDir,
		sourcefile: 'saved-icon-entry.js',
		loader: 'js',
	},
	bundle: true,
	outfile: path.join( outDir, 'saved-icon.cjs' ),
	format: 'cjs',
	platform: 'node',
	loader: { '.js': 'jsx' },
	jsx: 'automatic',
	jsxImportSource: 'react',
	alias: aliases,
	external: [ '@wordpress/*', 'react', 'react/*' ],
	logLevel: 'silent',
} );
console.error( `bundled icons: ${ Object.keys( icons ).length }` );
