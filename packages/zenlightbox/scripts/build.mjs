/**
 * Writes dist/: the ES modules with source maps and type declarations, the
 * classic script and the stylesheets.
 *
 * Two builds of one commit give the same bytes. Nothing that differs between
 * two runs or two machines (a date, an absolute path, a name) may get in.
 */
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, parse, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import ts from 'typescript';

const ROOT = resolve( dirname( fileURLToPath( import.meta.url ) ), '..' );

const { version } = JSON.parse(
	readFileSync( resolve( ROOT, 'package.json' ), 'utf8' )
);

const TARGETS = [ 'chrome110', 'edge110', 'firefox112', 'safari16.4' ];

/** The ES modules: path in dist/ without the extension, and source file. */
const MODULES = {
	index: 'src/index.ts',
	'engines/swiper': 'src/engines/swiper.ts',
	// Each file of the folder, sorted: the order differs between systems.
	...Object.fromEntries(
		readdirSync( resolve( ROOT, 'src/modules' ) )
			.filter( ( file ) => file.endsWith( '.ts' ) )
			.sort()
			.map( ( file ) => [
				`modules/${ parse( file ).name }`,
				`src/modules/${ file }`,
			] )
	),
};

const CLASSIC_SCRIPT = 'src/global.ts';
const STYLESHEET = 'src/styles/index.css';

/** The single stylesheets: name in dist/styles/, and source file. */
const STYLES = {
	tokens: 'src/styles/tokens.css',
	core: 'src/styles/core.css',
	caption: 'src/styles/caption.css',
	counter: 'src/styles/counter.css',
	zoom: 'src/styles/zoom.css',
	video: 'src/styles/video.css',
	thumbnails: 'src/styles/thumbnails.css',
	slideshow: 'src/styles/slideshow.css',
};

/** @type {import('esbuild').BuildOptions} */
const shared = {
	absWorkingDir: ROOT,
	bundle: true,
	target: TARGETS,
	define: { __ZENLIGHTBOX_VERSION__: JSON.stringify( version ) },
	logLevel: 'warning',
};

/** Writes the .d.ts files of the ES modules and of what they import. */
function writeDeclarations() {
	const { config, error } = ts.readConfigFile(
		resolve( ROOT, 'tsconfig.json' ),
		ts.sys.readFile
	);
	const parsed = ts.parseJsonConfigFileContent( config ?? {}, ts.sys, ROOT );
	const program = ts.createProgram(
		Object.values( MODULES ).map( ( file ) => resolve( ROOT, file ) ),
		parsed.options
	);
	const problems = [
		...( error ? [ error ] : [] ),
		...parsed.errors,
		...ts.getPreEmitDiagnostics( program ),
		...program.emit().diagnostics,
	];
	if ( problems.length ) {
		throw new Error(
			ts.formatDiagnostics( problems, {
				getCanonicalFileName: ( name ) => name,
				getCurrentDirectory: () => ROOT,
				getNewLine: () => '\n',
			} )
		);
	}
}

rmSync( resolve( ROOT, 'dist' ), { recursive: true, force: true } );

await Promise.all( [
	// Code that two modules share is written once, to dist/chunks/.
	build( {
		...shared,
		entryPoints: MODULES,
		outdir: 'dist',
		chunkNames: 'chunks/[name]-[hash]',
		format: 'esm',
		splitting: true,
		sourcemap: true,
	} ),
	// "external" writes the map beside the file and no comment that names it,
	// so the script can be copied alone.
	build( {
		...shared,
		entryPoints: [ CLASSIC_SCRIPT ],
		outfile: 'dist/zenlightbox.min.js',
		format: 'iife',
		minify: true,
		sourcemap: 'external',
		banner: { js: `/*! ZenLightbox ${ version } | MIT */` },
	} ),
	build( {
		...shared,
		entryPoints: [ STYLESHEET ],
		outfile: 'dist/zenlightbox.css',
	} ),
	build( {
		...shared,
		entryPoints: [ STYLESHEET ],
		outfile: 'dist/zenlightbox.min.css',
		minify: true,
	} ),
	build( { ...shared, entryPoints: STYLES, outdir: 'dist/styles' } ),
] );

writeDeclarations();
