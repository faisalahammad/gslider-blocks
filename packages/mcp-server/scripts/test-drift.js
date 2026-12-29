/* eslint-disable no-console, eqeqeq */
import esbuild from 'esbuild';
import path from 'path';
import fs from 'fs';
import { isDeepStrictEqual } from 'util';
import { fileURLToPath } from 'url';
import { findSource } from './source-files.js';

const __filename = fileURLToPath( import.meta.url );
const __dirname = path.dirname( __filename );
const rootDir = path.resolve( __dirname, '../../..' );

const BLOCK_SLUGS = [
	'image-slider',
	'testimonial',
	'logo-carousel',
	'flexi-content',
	'flexi-content-item',
	'post-carousel',
	'news-ticker',
	'product-carousel',
	'before-after',
	'base',
];

const aliases = {
	'@Components': path.join( rootDir, 'src/components' ),
	'@Utils': path.join( rootDir, 'src/utils' ),
	'@Constants': path.join( rootDir, 'src/constants' ),
	'@Blocks': path.join( rootDir, 'src/blocks' ),
	'@Controls': path.join( rootDir, 'blocks-config/gslider-controls' ),
	'@Store': path.join( rootDir, 'src/store' ),
	'@Carousel': path.join( rootDir, 'src/carousel' ),
	'@Attributes': path.join( rootDir, 'blocks-config/blocks-attributes' ),
};

async function extractBlockAttributes( slug ) {
	const attrPath = findSource(
		path.resolve( rootDir, 'src/blocks', slug, 'attributes' )
	);
	const result = await esbuild.build( {
		entryPoints: [ attrPath ],
		bundle: true,
		write: false,
		format: 'cjs',
		platform: 'node',
		loader: { '.js': 'jsx' },
		alias: aliases,
		external: [ '@wordpress/*' ],
	} );

	const code = result.outputFiles[ 0 ].text;
	const mod = { exports: {} };
	const fn = new Function( 'React', 'module', 'exports', 'require', code );
	fn( { createElement: () => null }, mod, mod.exports, ( id ) => {
		if ( id.startsWith( '@wordpress/' ) ) {
			return { __: ( s ) => ( typeof s === 'string' ? s : '' ) };
		}
		return {};
	} );

	return mod.exports.default || mod.exports;
}

/**
 * Loads a block's `presetStyles` map (slug -> attribute overrides), or null
 * when the block has no presets.
 *
 * @param {string} slug Block slug.
 * @return {Promise<Object|null>} The map, or null.
 */
async function extractPresetStyles( slug ) {
	const presetPath = findSource(
		path.resolve( rootDir, 'src/blocks', slug, 'preset' )
	);
	if ( ! presetPath ) {
		return null;
	}
	const result = await esbuild.build( {
		entryPoints: [ presetPath ],
		bundle: true,
		write: false,
		format: 'cjs',
		platform: 'node',
		loader: { '.js': 'jsx' },
		alias: aliases,
		external: [ '@wordpress/*' ],
	} );
	const mod = { exports: {} };
	const fn = new Function(
		'React',
		'module',
		'exports',
		'require',
		result.outputFiles[ 0 ].text
	);
	fn( { createElement: () => null }, mod, mod.exports, () => ( {
		__: ( s ) => ( typeof s === 'string' ? s : '' ),
		Dashicon: () => null,
	} ) );
	return mod.exports.presetStyles || null;
}

/**
 * Presets must share one key set, so applying one preset after another
 * leaves nothing of the first behind, and every key must be an attribute.
 *
 * @param {string} slug         Block slug.
 * @param {Object} presetStyles Map of preset slug to attribute overrides.
 * @param {Object} liveAttrs    Block attributes from the attributes file.
 * @return {string[]} Problems found.
 */
export function presetKeyProblems( slug, presetStyles, liveAttrs ) {
	const entries = Object.entries( presetStyles || {} );
	if ( entries.length === 0 ) {
		return [];
	}
	const problems = [];
	const [ firstSlug, firstStyles ] = entries[ 0 ];
	const expected = new Set( Object.keys( firstStyles ) );
	for ( const [ presetSlug, styles ] of entries ) {
		const keys = new Set( Object.keys( styles ) );
		for ( const key of keys ) {
			if ( ! expected.has( key ) ) {
				problems.push(
					`"${ slug }" preset "${ presetSlug }" sets "${ key }", which "${ firstSlug }" does not`
				);
			}
			if (
				! Object.prototype.hasOwnProperty.call( liveAttrs || {}, key )
			) {
				problems.push(
					`"${ slug }" preset "${ presetSlug }" sets "${ key }", which is not an attribute`
				);
			}
		}
		for ( const key of expected ) {
			if ( ! keys.has( key ) ) {
				problems.push(
					`"${ slug }" preset "${ presetSlug }" lacks "${ key }", which "${ firstSlug }" sets`
				);
			}
		}
	}
	return problems;
}

export function isEmptySlideItemSchema( schema ) {
	if ( schema == null ) {
		return true;
	}
	if ( typeof schema === 'string' ) {
		return schema.trim() === '';
	}
	if ( Array.isArray( schema ) ) {
		return schema.length === 0;
	}
	if ( typeof schema === 'object' ) {
		return Object.keys( schema ).length === 0;
	}
	return false;
}

export function slideSchemaProblems( slug, block ) {
	const problems = [];
	if ( slug === 'flexi-content-item' ) {
		const schema = block?.slideItemSchema;
		if (
			schema?.type !== 'childBlock' ||
			schema?.name !== 'gslider-blocks/flexi-content-item'
		) {
			problems.push(
				`"${ slug }" must be described as the flexi-content child block`
			);
		}
		if ( block?.slideField ) {
			problems.push(
				`"${ slug }" is a child block and has no slide field`
			);
		}
		return problems;
	}
	if (
		slug === 'post-carousel' ||
		slug === 'news-ticker' ||
		slug === 'product-carousel'
	) {
		if ( block?.slideItemSchema?.type !== 'dynamicQuery' ) {
			problems.push(
				`"${ slug }" slideItemSchema must have type "dynamicQuery"`
			);
		}
		if ( block?.slideField ) {
			problems.push(
				`"${ slug }" is a dynamic block and has no static slide field`
			);
		}
		return problems;
	}
	if ( block?.slideField === 'innerBlocks' ) {
		problems.push( `"${ slug }" slideField is "innerBlocks"` );
	}
	if ( isEmptySlideItemSchema( block?.slideItemSchema ) ) {
		problems.push( `"${ slug }" slideItemSchema is empty` );
	}
	if ( slug === 'before-after' ) {
		if ( block?.slideField !== 'items' ) {
			problems.push( `"${ slug }" slideField is not "items"` );
		}
		if ( Object.keys( block?.allowedEffects ?? {} ).length > 0 ) {
			problems.push( `"${ slug }" has no carousel and takes no effects` );
		}
	}
	if ( slug === 'flexi-content' ) {
		const described = JSON.stringify( block?.slideItemSchema ?? null );
		if ( ! described.includes( 'gslider-blocks/flexi-content-item' ) ) {
			problems.push(
				`"${ slug }" slideItemSchema does not name gslider-blocks/flexi-content-item`
			);
		}
		if ( ! described.includes( 'nested blocks' ) ) {
			problems.push(
				`"${ slug }" slideItemSchema does not say its content is nested blocks`
			);
		}
		if (
			Object.prototype.hasOwnProperty.call(
				block?.attributes || {},
				'innerBlocks'
			)
		) {
			problems.push( `"${ slug }" attributes include "innerBlocks"` );
		}
	}
	return problems;
}

export function attributeDriftProblems( slug, liveAttrs, cachedAttrs ) {
	const problems = [];
	// Round-trip through JSON so live definitions compare like the written schema.
	const live = JSON.parse( JSON.stringify( liveAttrs || {} ) );
	const cached = cachedAttrs || {};

	for ( const key of Object.keys( live ) ) {
		if ( ! Object.prototype.hasOwnProperty.call( cached, key ) ) {
			problems.push(
				`Attribute "${ key }" in "${ slug }" is missing from the schema file.`
			);
			continue;
		}
		for ( const field of new Set( [
			...Object.keys( live[ key ] || {} ),
			...Object.keys( cached[ key ] || {} ),
		] ) ) {
			if (
				! isDeepStrictEqual(
					live[ key ]?.[ field ],
					cached[ key ]?.[ field ]
				)
			) {
				problems.push(
					`Attribute "${ key }" in "${ slug }" has a different "${ field }". Live: ${ JSON.stringify(
						live[ key ]?.[ field ]
					) }, schema: ${ JSON.stringify(
						cached[ key ]?.[ field ]
					) }.`
				);
			}
		}
	}

	for ( const key of Object.keys( cached ) ) {
		if ( ! Object.prototype.hasOwnProperty.call( live, key ) ) {
			problems.push(
				`Attribute "${ key }" in "${ slug }" is in the schema file but not in the attributes file.`
			);
		}
	}

	return problems;
}

export function allowedValuesProblems( slug, block ) {
	const problems = [];
	const allowed = block?.allowedValues;
	if (
		allowed == null ||
		typeof allowed !== 'object' ||
		Array.isArray( allowed )
	) {
		return [ `"${ slug }" allowedValues is missing` ];
	}

	const isAllowed = ( values, value ) =>
		value === '' || values.includes( value );
	for ( const [ key, values ] of Object.entries( allowed ) ) {
		const attr = block.attributes?.[ key ];
		if ( ! attr ) {
			problems.push(
				`"${ slug }" allowedValues names "${ key }", which is not an attribute`
			);
			continue;
		}
		if (
			! Array.isArray( values ) ||
			values.length === 0 ||
			! values.every( ( v ) => typeof v === 'string' )
		) {
			problems.push(
				`"${ slug }" allowedValues "${ key }" is not a non-empty list of strings`
			);
			continue;
		}
		// An array attribute holds a list of allowed values: each item must be allowed.
		let defaults = [ attr.default ];
		if ( attr.type === 'array' && Array.isArray( attr.default ) ) {
			defaults = attr.default;
		} else if (
			attr.type === 'object' &&
			attr.default &&
			typeof attr.default === 'object'
		) {
			defaults = Object.values( attr.default );
		}
		for ( const value of defaults ) {
			if ( value !== undefined && ! isAllowed( values, value ) ) {
				problems.push(
					`"${ slug }" default ${ JSON.stringify(
						value
					) } of "${ key }" is not in allowedValues ${ JSON.stringify(
						values
					) }`
				);
			}
		}
	}

	for ( const [ field, values ] of Object.entries(
		block.allowedEffects || {}
	) ) {
		if (
			allowed[ field ] &&
			! isDeepStrictEqual( allowed[ field ], values )
		) {
			problems.push(
				`"${ slug }" allowedEffects.${ field } does not match allowedValues.${ field }`
			);
		}
	}

	return problems;
}

/**
 * Checks a default or sample value against its declared attribute type.
 *
 * Covers `string`, `number`, `integer`, `boolean`, `object`, and `array`.
 * Anything else (no type, null unions) is accepted, because no single JS
 * shape can be required for it.
 *
 * @param {*}      value Default or sample value to check.
 * @param {Object} def   Attribute (or property) definition object.
 * @return {boolean} True when the value matches the declared type.
 */
function valueMatchesAttributeType( value, def ) {
	switch ( def.type ) {
		case 'string':
			return typeof value === 'string';
		case 'number':
			return Number.isFinite( value );
		case 'integer':
			return Number.isInteger( value );
		case 'boolean':
			return typeof value === 'boolean';
		case 'object':
			return (
				value !== null &&
				typeof value === 'object' &&
				! Array.isArray( value )
			);
		case 'array':
			return Array.isArray( value );
		default:
			return true;
	}
}

/**
 * Finds attribute defaults whose JS type does not match their declared type.
 *
 * Walks top-level attribute definitions, nested array `items.properties`
 * definitions, and the sample entries inside array defaults. Sourced
 * attributes are skipped; null-union and unknown types are accepted without
 * a shape assertion.
 *
 * @param {string} slug  Block slug, such as "testimonial".
 * @param {Object} block Cached block module with an `attributes` map.
 * @return {string[]} One message per type mismatch found.
 */
export function defaultTypeProblems( slug, block ) {
	const problems = [];

	/**
	 * Type-checks a single default against its declared attribute type.
	 *
	 * @param {string} name Attribute name, dotted for nested properties.
	 * @param {Object} def  Attribute (or property) definition object.
	 */
	const checkDefault = ( name, def ) => {
		if ( ! def || typeof def !== 'object' || Array.isArray( def ) ) {
			return;
		}
		if ( def.source !== undefined ) {
			// Sourced attributes read their value from the HTML, not the comment.
			return;
		}
		if ( ! ( 'default' in def ) || def.default === undefined ) {
			return;
		}
		if ( ! valueMatchesAttributeType( def.default, def ) ) {
			problems.push(
				`Attribute "${ name }" in "${ slug }" declares type "${
					def.type
				}" but its default is ${ JSON.stringify( def.default ) }`
			);
		}
	};

	for ( const [ name, def ] of Object.entries( block.attributes || {} ) ) {
		checkDefault( name, def );
		if ( def?.type === 'array' && def.items?.properties ) {
			for ( const [ propName, propDef ] of Object.entries(
				def.items.properties
			) ) {
				checkDefault( `${ name }.${ propName }`, propDef );
			}
		}
	}

	// Sample items stitched into the array default must be type-correct too.
	for ( const [ name, def ] of Object.entries( block.attributes || {} ) ) {
		if ( def?.type !== 'array' || ! Array.isArray( def.default ) ) {
			continue;
		}
		const properties = def.items?.properties || {};
		for ( const [ itemIndex, item ] of def.default.entries() ) {
			if ( ! item || typeof item !== 'object' || Array.isArray( item ) ) {
				continue;
			}
			for ( const [ propName, value ] of Object.entries( item ) ) {
				const propDef = properties[ propName ];
				if ( ! propDef ) {
					continue;
				}
				if ( ! valueMatchesAttributeType( value, propDef ) ) {
					problems.push(
						`Attribute "${ name }.default[${ itemIndex }].${ propName }" in "${ slug }" declares type "${
							propDef.type
						}" but its sample value is ${ JSON.stringify( value ) }`
					);
				}
			}
		}
	}

	return problems;
}

/**
 * Runs the full schema drift check across all supported blocks.
 *
 * For each block slug, validates the generated schema in `src/core/schemas`
 * (slide schema, allowed values, default types) and compares its attributes
 * against the live block source. Exits non-zero when any problem is found.
 */
async function runDriftCheck() {
	const schemasDir = path.resolve( __dirname, '../src/core/schemas' );
	let hasDrift = false;

	for ( const slug of BLOCK_SLUGS ) {
		const schemaFile = path.resolve( schemasDir, `${ slug }.json` );
		if ( ! fs.existsSync( schemaFile ) ) {
			console.error(
				`FAIL: Schema file missing: schemas/${ slug }.json. Run "npm run generate-schemas" first.`
			);
			hasDrift = true;
			continue;
		}

		const cachedBlock = JSON.parse( fs.readFileSync( schemaFile, 'utf8' ) );
		for ( const problem of slideSchemaProblems( slug, cachedBlock ) ) {
			console.error( `FAIL: ${ problem }.` );
			hasDrift = true;
		}

		for ( const problem of allowedValuesProblems( slug, cachedBlock ) ) {
			console.error( `FAIL: ${ problem }.` );
			hasDrift = true;
		}

		for ( const problem of defaultTypeProblems( slug, cachedBlock ) ) {
			console.error( `FAIL: ${ problem }.` );
			hasDrift = true;
		}

		const liveAttrs = await extractBlockAttributes( slug );

		for ( const problem of attributeDriftProblems(
			slug,
			liveAttrs,
			cachedBlock.attributes
		) ) {
			console.error( `FAIL: ${ problem }` );
			hasDrift = true;
		}

		for ( const problem of presetKeyProblems(
			slug,
			await extractPresetStyles( slug ),
			liveAttrs
		) ) {
			console.error( `FAIL: ${ problem }.` );
			hasDrift = true;
		}
	}

	if ( hasDrift ) {
		console.error(
			'❌ Schema drift detected! Run "npm run generate-schemas" to re-sync.'
		);
		process.exit( 1 );
	}

	console.log(
		`✅ PASS: Zero schema drift. All ${ BLOCK_SLUGS.length } individual block schemas match source code 1:1.`
	);
}

runDriftCheck().catch( ( err ) => {
	console.error( 'Fatal test error:', err );
	process.exit( 1 );
} );
