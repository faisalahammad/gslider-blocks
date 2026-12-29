/**
 * External dependencies
 */
import fs from 'fs';
import path from 'path';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import { completeItem } from '../items';
import variations from '../variations';

const ROOT = path.resolve( __dirname, '../../../..' );

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, { default: value } ] ) => [
		name,
		value,
	] )
);

/**
 * The attributes in the block comment of a bundled pattern.
 *
 * @param {string} name File name without its ending.
 * @return {Object} Attributes, with the file in the plugin as the address of a picture.
 */
const patternAttributes = ( name ) => {
	const source = fs.readFileSync(
		path.join( ROOT, `patterns/${ name }.php` ),
		'utf8'
	);
	const files = Object.fromEntries(
		[
			...source.matchAll(
				/(\$\w+)\s*= \$gslider_patterns_base_url \. '([^']+)'/g
			),
		].map( ( [ , variable, file ] ) => [ variable, file ] )
	);
	const [ , json ] = source.match( /<!-- wp:\S+ (\{.*\}) \/-->/ );
	return JSON.parse(
		json.replace(
			/<\?php echo esc_url_raw\( (\$\w+) \); \?>/g,
			( match, variable ) => files[ variable ]
		)
	);
};

const NAMES = [
	'before-after-comparison',
	'before-after-case-card',
	'before-after-case-carousel',
];

describe.each( [
	[ NAMES[ 0 ], {}, 1 ],
	[ NAMES[ 1 ], { contentLayout: 'card' }, 1 ],
	[ NAMES[ 2 ], { collectionLayout: 'carousel' }, 4 ],
] )( 'The pattern %s', ( name, own, count ) => {
	const { align, blockId, items, ...settings } = patternAttributes( name );

	it( 'has the settings of a new block and its own layout, and no CSS', () => {
		expect( align ).toBe( 'wide' );
		expect( blockId ).toMatch( /^gslider-before-after-[0-9a-f]{8}$/ );
		expect( settings ).not.toHaveProperty( 'blockStyle' );
		expect( { ...defaults, ...settings } ).toEqual( {
			...defaults,
			...variations[ 0 ].attributes,
			...own,
		} );
	} );

	it( 'has pictures of the plugin with an alternative text', () => {
		expect( items ).toHaveLength( count );
		expect( new Set( items.map( ( { id } ) => id ) ).size ).toBe( count );
		const known = Object.keys( completeItem() );
		items.forEach( ( item ) => {
			expect( known ).toEqual(
				expect.arrayContaining( Object.keys( item ) )
			);
			expect( item.beforeAlt ).toBeTruthy();
			expect( item.afterAlt ).toBeTruthy();
			[ item.beforeUrl, item.afterUrl ].forEach( ( file ) => {
				expect( file ).toMatch( /^assets\/images\/patterns\// );
				expect( fs.existsSync( path.join( ROOT, file ) ) ).toBe( true );
			} );
		} );
	} );
} );

it( 'no two patterns have the same block ID', () => {
	const ids = NAMES.map( ( name ) => patternAttributes( name ).blockId );
	expect( new Set( ids ).size ).toBe( NAMES.length );
} );
