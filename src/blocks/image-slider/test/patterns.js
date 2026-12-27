/**
 * External dependencies
 */
import fs from 'fs';
import path from 'path';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import applyPreset from './fixtures/applyPreset';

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
 * @return {Object} Attributes, with a variable name as the address of a picture.
 */
const patternAttributes = ( name ) => {
	const source = fs.readFileSync(
		path.resolve( __dirname, `../../../../patterns/${ name }.php` ),
		'utf8'
	);
	const [ , json ] = source.match( /<!-- wp:\S+ (\{.*\}) -->/ );
	return JSON.parse(
		json.replace( /<\?php echo esc_url_raw\( (\$\w+) \); \?>/g, '$1' )
	);
};

describe.each( [
	[ 'thumbnail-gallery', 'thumbnails' ],
	[ 'unfolding-panels', 'unfold' ],
] )( 'The pattern %s', ( name, preset ) => {
	const { align, images, ...settings } = patternAttributes( name );

	it( `has the settings of the preset ${ preset }`, () => {
		expect( align ).toBe( 'wide' );
		expect( { ...defaults, ...settings } ).toEqual(
			applyPreset( defaults, preset )
		);
	} );

	it( 'has six pictures with an alternative text and a caption', () => {
		expect( new Set( images.map( ( { url } ) => url ) ).size ).toBe( 6 );
		images.forEach( ( { alt, caption } ) => {
			expect( alt ).toBeTruthy();
			expect( caption ).toBeTruthy();
		} );
	} );
} );
