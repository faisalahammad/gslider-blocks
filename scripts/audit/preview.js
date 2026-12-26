/* eslint-disable no-console */
/**
 * Builds standalone preview pages of one dynamic GSlider block for a visual
 * audit, without saving anything to the site.
 *
 * A preview combines:
 *   - attribute defaults, preset values and generated block CSS from a source
 *     tree (this checkout, or a worktree given with --source),
 *   - that tree's built stylesheet (build/blocks/<block>/style-index.css),
 *   - markup from the block's PHP renderer and the page chrome of a real page
 *     of the local site (the "frame" page).
 *
 * The PHP renderer and view script are the ones of the plugin installed on
 * the site, not of --source. See .agents/skills/gslider-block-audit/SKILL.md.
 *
 * Usage:
 *   node scripts/audit/preview.js --block post-carousel --preset classic-card --name fix-classic
 *
 * Options:
 *   --block <slug>       Block directory name under src/blocks (required).
 *   --name <name>        Output name; writes <name>.html and <name>-narrow.html (required).
 *   --preset <slug>      Preset to apply from the block's preset.js `presetStyles`.
 *   --overrides <json>   Attribute overrides applied after the preset.
 *   --source <dir>       Source tree to read (default: this checkout).
 *
 * Environment:
 *   GSLIDER_AUDIT_FRAME_URL  URL of a published page that holds one block of this type (required).
 *   GSLIDER_AUDIT_WP_ROOT    WordPress root (default: nearest parent with wp-load.php).
 *   GSLIDER_AUDIT_WP         WP-CLI command (default: "wp").
 */
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { execSync } = require( 'child_process' );
const esbuild = require( 'esbuild' );

const repoRoot = path.resolve( __dirname, '../..' );
const SIDES = [ 'top', 'right', 'bottom', 'left' ];

/**
 * Attributes the editor derives from other attributes. A preview built
 * outside the editor has to fill them in the same way.
 */
const DERIVED = {
	'post-carousel': ( attrs ) => {
		if ( ! attrs.readMoreButtonIconHtml ) {
			attrs.readMoreButtonIconHtml =
				'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M438.6 278.6l-160 160C272.4 444.9 264.2 448 256 448s-16.38-3.125-22.62-9.375c-12.5-12.5-12.5-32.75 0-45.25L338.8 288H32C14.33 288 .0016 273.7 .0016 256S14.33 224 32 224h306.8l-105.4-105.4c-12.5-12.5-12.5-32.75 0-45.25s32.75-12.5 45.25 0l160 160C451.1 245.9 451.1 266.1 438.6 278.6z"></path></svg>';
		}
	},
};

const fail = ( message ) => {
	console.error( `preview: ${ message }` );
	process.exit( 1 );
};

const parseArgs = ( argv ) => {
	const options = {};
	for ( let i = 0; i < argv.length; i += 2 ) {
		if ( ! argv[ i ].startsWith( '--' ) || argv[ i + 1 ] === undefined ) {
			fail( `cannot read option "${ argv[ i ] }"` );
		}
		options[ argv[ i ].slice( 2 ) ] = argv[ i + 1 ];
	}
	return options;
};

const findWpRoot = ( from ) => {
	let dir = from;
	while ( dir !== path.dirname( dir ) ) {
		if ( fs.existsSync( path.join( dir, 'wp-load.php' ) ) ) {
			return dir;
		}
		dir = path.dirname( dir );
	}
	return null;
};

/**
 * Bundle the block's attribute schema, style generator and presets for Node.
 *
 * @param {string} sourceRoot Source tree to read.
 * @param {string} block      Block slug.
 * @param {string} tmpDir     Directory for the bundle.
 * @return {Object} `{ attributes, generate, presets }`.
 */
const loadBlock = ( sourceRoot, block, tmpDir ) => {
	const blockDir = path.join( sourceRoot, 'src/blocks', block );
	const hasPresets = [ '.ts', '.tsx', '.js' ].some( ( extension ) =>
		fs.existsSync( path.join( blockDir, `preset${ extension }` ) )
	);
	const entry = [
		`import attributes from './src/blocks/${ block }/attributes';`,
		`import generate from './src/blocks/${ block }/styling';`,
		hasPresets
			? `import * as presets from './src/blocks/${ block }/preset';`
			: 'const presets = {};',
		'export { attributes, generate, presets };',
	].join( '\n' );
	const outfile = path.join( tmpDir, 'block.cjs' );

	esbuild.buildSync( {
		stdin: { contents: entry, resolveDir: sourceRoot, loader: 'js' },
		bundle: true,
		platform: 'node',
		format: 'cjs',
		outfile,
		loader: { '.js': 'jsx' },
		jsxFactory: 'h',
		jsxFragment: 'F',
		banner: { js: 'const h = () => null, F = null;' },
		alias: {
			'@wordpress/i18n': path.join( __dirname, 'lib/stub-i18n.js' ),
			'@Components': path.join( sourceRoot, 'src/components' ),
			'@Utils': path.join( sourceRoot, 'src/utils' ),
			'@Constants': path.join( sourceRoot, 'src/constants' ),
			'@Carousel': path.join( sourceRoot, 'src/carousel' ),
		},
		nodePaths: [ path.join( repoRoot, 'node_modules' ) ],
		logLevel: 'error',
	} );

	return require( outfile );
};

/**
 * Build the attribute set the editor would hold for this preset.
 *
 * @param {Object} blockModule `{ attributes, presets }` from loadBlock().
 * @param {Object} options     Parsed command line options.
 * @return {Object} Attribute values.
 */
const buildAttributes = ( blockModule, options ) => {
	const attrs = {};
	Object.entries( blockModule.attributes ).forEach( ( [ key, schema ] ) => {
		attrs[ key ] = schema.default;
	} );

	if ( options.preset ) {
		const presetStyles = blockModule.presets.presetStyles || {};
		if ( ! presetStyles[ options.preset ] ) {
			fail(
				`unknown preset "${ options.preset }". Known: ${
					Object.keys( presetStyles ).join( ', ' ) || 'none'
				}`
			);
		}
		Object.assign( attrs, presetStyles[ options.preset ], {
			presetStyle: options.preset,
		} );
	}

	Object.assign(
		attrs,
		{ blockId: `gslider-${ options.block }-audit`, deviceType: 'Desktop' },
		options.overrides ? JSON.parse( options.overrides ) : {}
	);

	// The editor syncs every spacing box into a "<key>CssStyle" string.
	Object.entries( attrs ).forEach( ( [ key, value ] ) => {
		const device = key.match( /(Desktop|Tablet|Mobile)/ )?.[ 1 ];
		if (
			! device ||
			! value ||
			typeof value !== 'object' ||
			Array.isArray( value ) ||
			! SIDES.every( ( side ) => side in value )
		) {
			return;
		}
		const units =
			attrs[ `${ key.replace( device, '' ) }Units` ]?.[ device ] || 'px';
		const isSet = ( side ) =>
			value[ side ] !== '' &&
			value[ side ] !== undefined &&
			value[ side ] !== null;
		attrs[ `${ key }CssStyle` ] = SIDES.some( isSet )
			? SIDES.map( ( side ) =>
					isSet( side ) ? `${ value[ side ] }${ units }` : '0'
			  ).join( ' ' )
			: '';
	} );

	DERIVED[ options.block ]?.( attrs );
	return attrs;
};

/**
 * Put the rendered block into the frame page in place of the block it holds.
 *
 * @param {Object} input         Composition input.
 * @param {string} input.frame   HTML of the frame page.
 * @param {string} input.markup  Rendered block markup.
 * @param {string} input.css     Generated block CSS.
 * @param {string} input.block   Block slug.
 * @param {string} input.cssHref Stylesheet URL to load instead of the installed one.
 * @param {string} input.title   Page title.
 * @param {string} input.version Cache-busting value for audit.js.
 * @param {string} input.align   'wide' or 'none'.
 * @return {string} The preview page.
 */
const compose = ( {
	frame,
	markup,
	css,
	block,
	cssHref,
	title,
	version,
	align,
} ) => {
	const wrapperClass = `gslider-${ block }-wrapper`;
	const open = new RegExp( `<div[^>]*class="[^"]*${ wrapperClass }` ).exec(
		frame
	);
	if ( ! open ) {
		fail(
			`the frame page holds no .${ wrapperClass }. Set GSLIDER_AUDIT_FRAME_URL to a published page with one ${ block } block.`
		);
	}

	// Walk the <div> tags to the one that closes the wrapper.
	let depth = 0;
	let end = -1;
	const tags = /<(\/?)div\b[^>]*>/g;
	tags.lastIndex = open.index;
	let tag;
	while ( ( tag = tags.exec( frame ) ) ) {
		depth += tag[ 1 ] ? -1 : 1;
		if ( depth === 0 ) {
			end = tags.lastIndex;
			break;
		}
	}
	if ( end === -1 ) {
		fail( 'could not find the end of the block in the frame page.' );
	}

	// Structured data printed after the old block describes other posts.
	const tail = frame
		.slice( end )
		.replace(
			/^\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/,
			''
		);
	const classes = `wp-block-gslider-blocks-${ block }${
		align === 'wide' ? ' alignwide' : ''
	}`;
	let page =
		frame.slice( 0, open.index ) +
		markup.replace(
			`class="${ wrapperClass }`,
			`class="${ classes } ${ wrapperClass }`
		) +
		tail;

	let swapped = 0;
	page = page.replace(
		new RegExp(
			`href=(["'])[^"']*/build/blocks/${ block }/style-index\\.css[^"']*\\1`,
			'g'
		),
		() => {
			swapped++;
			return `href="${ cssHref }"`;
		}
	);
	// WordPress prints a small block stylesheet inline instead of linking it
	// (wp_maybe_inline_styles), so look for that when there is no link.
	if ( swapped === 0 ) {
		page = page.replace(
			new RegExp(
				`<style id=(["'])gslider-blocks-${ block }-style-inline-css\\1[^>]*>[\\s\\S]*?</style>`,
				'g'
			),
			() => {
				swapped++;
				return `<link rel="stylesheet" href="${ cssHref }" />`;
			}
		);
	}
	if ( swapped !== 1 ) {
		fail(
			`expected one ${ block } stylesheet (a link or an inline style) in the frame page, found ${ swapped }.`
		);
	}

	return page
		.replace(
			new RegExp(
				`<style id="gslider-style-gslider-${ block }-[^"]*"[^>]*>[\\s\\S]*?</style>`,
				'g'
			),
			''
		)
		.replace(
			'</head>',
			() =>
				`<style id="gslider-audit-block-style">${ css }</style>\n<title>${ title }</title>\n</head>`
		)
		.replace(
			'</body>',
			() => `<script src="audit.js?v=${ version }"></script>\n</body>`
		);
};

const main = async () => {
	const options = parseArgs( process.argv.slice( 2 ) );
	if ( ! options.block || ! options.name ) {
		fail( '--block and --name are required.' );
	}
	const frameUrl = process.env.GSLIDER_AUDIT_FRAME_URL;
	if ( ! frameUrl ) {
		fail(
			'set GSLIDER_AUDIT_FRAME_URL to a published page that holds the block.'
		);
	}
	const sourceRoot = path.resolve( options.source || repoRoot );
	const wpRoot = process.env.GSLIDER_AUDIT_WP_ROOT || findWpRoot( repoRoot );
	if ( ! wpRoot ) {
		fail( 'no WordPress root found. Set GSLIDER_AUDIT_WP_ROOT.' );
	}
	const blockJson = path.join(
		sourceRoot,
		'src/blocks',
		options.block,
		'block.json'
	);
	if ( ! fs.existsSync( blockJson ) ) {
		fail( `no block "${ options.block }" in ${ sourceRoot }/src/blocks.` );
	}
	if ( ! JSON.parse( fs.readFileSync( blockJson, 'utf8' ) ).render ) {
		fail(
			`${ options.block } is a static block: the editor saves its markup, so it cannot be rendered here. Audit a page that holds it with audit.js instead.`
		);
	}
	const stylesheet = path.join(
		sourceRoot,
		'build/blocks',
		options.block,
		'style-index.css'
	);
	if ( ! fs.existsSync( stylesheet ) ) {
		fail( `no build in ${ sourceRoot }. Run "npm run build" there first.` );
	}

	const tmpDir = fs.mkdtempSync( path.join( os.tmpdir(), 'gslider-audit-' ) );
	try {
		const blockModule = loadBlock( sourceRoot, options.block, tmpDir );
		const attrs = buildAttributes( blockModule, options );
		const css = blockModule.generate( attrs );
		// The generated CSS goes into the page head; nothing is printed twice.
		attrs.blockStyle = '';

		const attrsFile = path.join( tmpDir, 'attrs.json' );
		const markupFile = path.join( tmpDir, 'markup.html' );
		fs.writeFileSync( attrsFile, JSON.stringify( { attrs } ) );
		execSync(
			`${ process.env.GSLIDER_AUDIT_WP || 'wp' } eval-file "${ path.join(
				__dirname,
				'lib/render.php'
			) }" "${ options.block }" "${ attrsFile }" "${ markupFile }"`,
			{ cwd: wpRoot, stdio: [ 'ignore', 'ignore', 'inherit' ] }
		);
		const markup = fs.readFileSync( markupFile, 'utf8' );

		const response = await fetch( frameUrl );
		if ( ! response.ok ) {
			fail( `frame page answered ${ response.status }.` );
		}
		const frame = await response.text();

		const outDir = path.join( wpRoot, 'wp-content/uploads/gslider-audit' );
		const version = Date.now();
		fs.mkdirSync( outDir, { recursive: true } );
		fs.copyFileSync(
			stylesheet,
			path.join( outDir, `${ options.name }.css` )
		);
		fs.copyFileSync(
			path.join( __dirname, 'browser/audit.js' ),
			path.join( outDir, 'audit.js' )
		);

		const label = `${ options.block } ${ options.preset || 'defaults' } (${
			options.name
		}`;
		const variants = [
			[ `${ options.name }.html`, 'wide' ],
			[ `${ options.name }-narrow.html`, 'none' ],
		];
		const baseUrl = `${
			new URL( frameUrl ).origin
		}/wp-content/uploads/gslider-audit/`;
		variants.forEach( ( [ file, align ] ) => {
			fs.writeFileSync(
				path.join( outDir, file ),
				compose( {
					frame,
					markup,
					css,
					block: options.block,
					cssHref: `${ options.name }.css?v=${ version }`,
					title: `${ label }, ${
						align === 'wide' ? 'wide' : 'content column'
					})`,
					version,
					align,
				} )
			);
		} );
		// Printed after every file is written, so a closed pipe loses no page.
		console.log(
			variants
				.map(
					( [ file, align ] ) =>
						`${
							align === 'wide'
								? 'wide alignment'
								: 'content column'
						}: ${ baseUrl }${ file }`
				)
				.join( '\n' )
		);
	} finally {
		fs.rmSync( tmpDir, { recursive: true, force: true } );
	}
};

main().catch( ( error ) => fail( error.message ) );
