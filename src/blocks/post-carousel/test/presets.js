/**
 * Internal dependencies
 */
import { presetStyles } from '../preset';
import schema from '../../../../packages/mcp-server/src/core/schemas/post-carousel.json';

/**
 * The options each control offers, as the MCP schema reads them from the
 * inspector (`npm run mcp:test` fails when that file is out of date).
 */
const { allowedValues } = schema;

describe( 'Post Carousel: presets', () => {
	it( 'lists the 13 presets', () => {
		expect( Object.keys( presetStyles ) ).toHaveLength( 13 );
	} );

	it( 'sets only values the control of the attribute offers', () => {
		const outside = [];
		Object.entries( presetStyles ).forEach( ( [ preset, attributes ] ) => {
			Object.entries( attributes ).forEach( ( [ name, value ] ) => {
				const options = allowedValues[ name ];
				if ( ! options ) {
					return;
				}
				const values =
					value &&
					typeof value === 'object' &&
					! Array.isArray( value )
						? Object.values( value )
						: [ value ];
				values.forEach( ( item ) => {
					if ( ! options.includes( item ) ) {
						outside.push( `${ preset }: ${ name } = ${ item }` );
					}
				} );
			} );
		} );
		expect( outside ).toEqual( [] );
	} );

	it( 'checks at least the attributes known to have options', () => {
		const checked = Object.keys( presetStyles[ 'classic-card' ] ).filter(
			( name ) => allowedValues[ name ]
		);
		expect( checked ).toEqual(
			expect.arrayContaining( [
				'postLayoutMode',
				'readMoreButtonWidth',
				'paginationType',
			] )
		);
	} );
} );
