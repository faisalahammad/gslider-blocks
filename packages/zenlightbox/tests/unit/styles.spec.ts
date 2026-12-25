// @vitest-environment node
/**
 * What every stylesheet of the library keeps to: it touches nothing outside the
 * dialog, holds in both directions and loads nothing.
 */
import { readdirSync, readFileSync } from 'node:fs';
import postcss, { type Declaration, type Rule } from 'postcss';
import { expect, it } from 'vitest';

const FOLDER = new URL( '../../src/styles/', import.meta.url );
const files = readdirSync( FOLDER ).filter( ( name ) =>
	name.endsWith( '.css' )
);
const read = ( name: string ) =>
	readFileSync( new URL( name, FOLDER ), 'utf8' );

/** Holds the custom properties and nothing else. */
const TOKENS = ':where(.zenlightbox)';
/** The only selectors outside the dialog, for `scrollLock: 'root'`. */
const ROOT_LOCK =
	/^html\.zenlightbox-scroll-lock(?![\w-])(\.[\w-]+)?( > body)?$/;
const AT_RULES = [
	'import',
	'media',
	'container',
	'supports',
	'keyframes',
	'property',
];

const SIDE = '(top|right|bottom|left)';
const PHYSICAL_PROPERTY = new RegExp(
	`^(${ SIDE }|(min-|max-)?(width|height)|` +
		`(scroll-)?(margin|padding|border)-${ SIDE }(-.+)?)$`
);
const FOUR_SIDES = /^(inset|margin|padding|border-(radius|width|style|color))$/;

const startsWith = ( selector: string, start: string ) =>
	selector.startsWith( start ) &&
	! /^[\w-]/.test( selector.slice( start.length ) );

function checkSelector( given: string ) {
	const selector = given.replace( /^dialog(?=\.)/, '' );
	// Without its conditions.
	const place = selector.replace( /:not\([^)]*\)|\[[^\]]*\]/g, '' );
	if ( selector === TOKENS || ROOT_LOCK.test( place ) ) {
		return [];
	}
	return [
		// One class alone loses against `dialog[open]` or `button:hover`.
		...( startsWith( selector, '.zenlightbox' ) &&
		selector !== '.zenlightbox'
			? []
			: [ 'outside the dialog or one part only' ] ),
		...( /[~+]/.test( selector ) ? [ 'a neighbour of the dialog' ] : [] ),
		...( /:has\(|&/.test( selector ) ? [ ':has() or nesting' ] : [] ),
	];
}

function checkDeclaration( { prop, value, important, parent }: Declaration ) {
	const selectors = ( parent as Rule ).selectors ?? [];
	const isToken = prop.startsWith( '--' );
	const problems: [ boolean, string ][] = [
		[ PHYSICAL_PROPERTY.test( prop ), 'a physical property' ],
		[
			/(?<!safe-area-inset-)\b(left|right)\b/.test( value ),
			'a physical value',
		],
		[
			FOUR_SIDES.test( prop ) && postcss.list.space( value ).length > 3,
			'four sides',
		],
		[ /url\(|image-set\(/i.test( value ), 'an address' ],
		[ value.includes( 'color-mix(' ), 'color-mix()' ],
		[
			/font|line-height/.test( prop ) && /\dpx/.test( value ),
			'a text size in px',
		],
		[
			!! important &&
				! (
					prop === 'outline' &&
					selectors.every( ( selector ) =>
						selector.endsWith( ':focus-visible' )
					)
				),
			'!important',
		],
		[
			isToken !== selectors.includes( TOKENS ),
			'a custom property elsewhere, or a rule among them',
		],
		[ isToken && ! prop.startsWith( '--zenlightbox-' ), 'no prefix' ],
	];
	return problems.filter( ( [ is ] ) => is ).map( ( [ , text ] ) => text );
}

/** Everything a stylesheet must not have. */
function check( css: string ) {
	const found: string[] = [];
	const root = postcss.parse( css );
	root.walkAtRules( ( { name, params } ) => {
		if ( ! AT_RULES.includes( name ) ) {
			found.push( `@${ name }` );
		}
		if ( name === 'import' && ! /^"\.\/[a-z-]+\.css"$/.test( params ) ) {
			found.push( `@import ${ params }` );
		}
		if ( name === 'keyframes' && ! params.startsWith( 'zenlightbox-' ) ) {
			found.push( `@keyframes ${ params }` );
		}
	} );
	root.walkRules( ( { selectors, parent } ) => {
		if ( parent?.type === 'atrule' && 'name' in parent ) {
			if ( parent.name === 'keyframes' ) {
				return;
			}
		}
		if ( parent?.type === 'rule' ) {
			found.push( `${ selectors }: nested` );
		}
		for ( const selector of selectors ) {
			for ( const problem of checkSelector( selector ) ) {
				found.push( `${ selector }: ${ problem }` );
			}
		}
	} );
	root.walkDecls( ( declaration ) => {
		for ( const problem of checkDeclaration( declaration ) ) {
			found.push( `${ declaration }: ${ problem }` );
		}
	} );
	return found;
}

it.each( files )( '%s stays inside the dialog', ( name ) => {
	const css = read( name );
	expect( css ).toMatch( /[{@]/ );
	expect( check( css ) ).toEqual( [] );
} );

it( 'imports every file', () => {
	expect( files ).toContain( 'core.css' );
	const imports = [ ...read( 'index.css' ).matchAll( /"\.\/(.+)"/g ) ];
	expect(
		[ 'index.css', ...imports.map( ( [ , name ] ) => name ) ].sort()
	).toEqual( files.sort() );
} );

it( 'has one rule with !important', () => {
	const count = files.flatMap(
		( name ) => read( name ).match( /!\s*important;/g ) ?? []
	);
	expect( count ).toHaveLength( 1 );
} );

it.each( [
	'body { margin: 0 }',
	'.zenlightbox { margin: 0 }',
	'.zenlightbox-close { margin: 0 }',
	'.zenlightboxes .a { margin: 0 }',
	'.zenlightbox .a, p { margin: 0 }',
	'.zenlightbox ~ p { margin: 0 }',
	'.zenlightbox:has(p) { margin: 0 }',
	'.zenlightbox .a { p { margin: 0 } }',
	'.zenlightbox .a { & p { margin: 0 } }',
	'html .zenlightbox { margin: 0 }',
	'html.zenlightbox-scroll-lock p { margin: 0 }',
	'html.zenlightbox-scroll-lock > body p { margin: 0 }',
	'html.zenlightbox-scroll-locks { margin: 0 }',
	'html, .zenlightbox .a { margin: 0 }',
	':root { --zenlightbox-color: red }',
	':where(.zenlightbox) { color: red }',
	':where(.zenlightbox) { --color: red }',
	'.zenlightbox .a { --zenlightbox-color: red }',
	'.zenlightbox .a { left: 0 }',
	'.zenlightbox .a { width: 0 }',
	'.zenlightbox .a { max-height: 0 }',
	'.zenlightbox .a { margin-right: 0 }',
	'.zenlightbox .a { border-left-color: red }',
	'.zenlightbox .a { border-top-left-radius: 0 }',
	'.zenlightbox .a { inset: 0 1px 2px 3px }',
	'.zenlightbox .a { text-align: left }',
	'.zenlightbox .a { background: url(a.png) }',
	'.zenlightbox .a { color: color-mix(in srgb, red, blue) }',
	'.zenlightbox .a { color: red !important }',
	'.zenlightbox .a { outline: none !important }',
	'.zenlightbox .a { font-size: 14px }',
	'.zenlightbox .a { line-height: 20px }',
	':where(.zenlightbox) { --zenlightbox-font-size: max(1rem, 14px) }',
	'@import "https://a.test/a.css";',
	'@import url("./core.css");',
	'@import "../a.css";',
	'@font-face { font-family: a }',
	'dialog { margin: 0 }',
	'dialog.zenlightbox { margin: 0 }',
	'dialog .zenlightbox .a { margin: 0 }',
	'@keyframes fade { to { opacity: 0 } }',
] )( 'finds what is wrong in %s', ( css ) => {
	expect( check( css ) ).not.toEqual( [] );
} );

it.each( [
	'.zenlightbox .a { margin-inline-end: env(safe-area-inset-right) }',
	'.zenlightbox .a { inset: 0; margin: 0 auto; text-align: start }',
	'@keyframes zenlightbox-fade { to { opacity: 0 } }',
	'dialog.zenlightbox[open] { margin: 0 }',
] )( 'lets %s through', ( css ) => {
	expect( check( css ) ).toEqual( [] );
} );

/** Every custom property a page may set. A new one joins this list. */
const PROPERTIES = {
	'--zenlightbox-backdrop-color': '#000',
	'--zenlightbox-backdrop-opacity': '0.95',
	'--zenlightbox-color': '#fff',
	'--zenlightbox-font-family': 'inherit',
	'--zenlightbox-font-size': 'max(0.875rem, 0.875em)',
	'--zenlightbox-line-height': '1.5',
	'--zenlightbox-edge': '16px',
	'--zenlightbox-gap': '8px',
	'--zenlightbox-stage-padding': '16px',
	'--zenlightbox-media-radius': '0',
	'--zenlightbox-control-size': '44px',
	'--zenlightbox-icon-size': '24px',
	'--zenlightbox-control-color': 'var(--zenlightbox-color)',
	'--zenlightbox-control-background': 'rgb(0 0 0 / 0.5)',
	'--zenlightbox-control-background-hover': 'rgb(0 0 0 / 0.8)',
	'--zenlightbox-control-radius': '50%',
	'--zenlightbox-focus-color': '#fff',
	'--zenlightbox-focus-width': '2px',
	'--zenlightbox-focus-offset': '-4px',
	'--zenlightbox-loader-size': '32px',
	'--zenlightbox-loader-color': 'var(--zenlightbox-color)',
	'--zenlightbox-error-color': 'var(--zenlightbox-color)',
	'--zenlightbox-error-border-color': 'rgb(255 255 255 / 0.5)',
	'--zenlightbox-duration': '250ms',
	'--zenlightbox-easing': 'ease',
	'--zenlightbox-counter-color': 'var(--zenlightbox-color)',
	'--zenlightbox-video-max-width': '1280px',
};

it( 'has the custom properties of the list', () => {
	const found: [ string, string ][] = [];
	for ( const name of files ) {
		postcss.parse( read( name ) ).walkDecls( /^--/, ( { prop, value } ) => {
			found.push( [ prop, value ] );
		} );
	}
	expect( found ).toHaveLength( Object.keys( PROPERTIES ).length );
	expect( Object.fromEntries( found ) ).toEqual( PROPERTIES );
} );

/** Those a wrong value of which would make a control unusable. */
const TYPES = {
	'<color>': [
		'backdrop-color',
		'color',
		'control-color',
		'control-background',
		'control-background-hover',
		'focus-color',
		'loader-color',
		'error-color',
		'error-border-color',
	],
	'<length>': [
		'edge',
		'gap',
		'stage-padding',
		'control-size',
		'icon-size',
		'focus-width',
		'focus-offset',
		'loader-size',
		'video-max-width',
	],
};

it( 'gives these a type, and their default for a wrong value', () => {
	const found: Record< string, object > = {};
	for ( const name of files ) {
		postcss.parse( read( name ) ).walkAtRules( 'property', ( rule ) => {
			const values: Record< string, string > = {};
			rule.walkDecls( ( { prop, value } ) => {
				values[ prop ] = value;
			} );
			expect( found ).not.toHaveProperty( rule.params );
			found[ rule.params ] = values;
		} );
	}
	const wanted: Record< string, object > = {};
	for ( const [ syntax, names ] of Object.entries( TYPES ) ) {
		for ( const short of names ) {
			const name = `--zenlightbox-${ short }` as keyof typeof PROPERTIES;
			const value = PROPERTIES[ name ];
			wanted[ name ] = {
				syntax: `"${ syntax }"`,
				inherits: 'true',
				// The rule does not allow a var() here.
				'initial-value': value.startsWith( 'var(' )
					? PROPERTIES[ value.slice( 4, -1 ) as typeof name ]
					: value,
			};
		}
	}
	expect( found ).toEqual( wanted );
} );
