/**
 * The editor saves the generated CSS in the post, and replaces it when it
 * differs by one character. So the CSS of settings that exist must not change.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * Internal dependencies
 */
import generateBeforeAfterStyle from '../styling';
import cases, { defaults, sameAs } from './fixtures/cases';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';

const FOLDER = path.join( __dirname, 'fixtures', 'style' );

describe( 'Before/After blockStyle', () => {
	// The helper throws when the text differs.
	// eslint-disable-next-line jest/expect-expect
	it.each( cases )( 'is the frozen one: $name', ( { name, attributes } ) => {
		expectFrozenFile(
			path.join( FOLDER, `${ sameAs[ name ] ?? name }.txt` ),
			generateBeforeAfterStyle( attributes )
		);
	} );

	it( 'has one file for each different CSS and no other', () => {
		expect( fs.readdirSync( FOLDER ).sort() ).toEqual(
			cases
				.filter( ( { name } ) => ! sameAs[ name ] )
				.map( ( { name } ) => `${ name }.txt` )
				.sort()
		);
	} );

	it( 'is empty while nothing is set', () => {
		expect( generateBeforeAfterStyle( defaults ) ).toBe( '' );
	} );

	it( 'prints nothing for a shadow that was reset, and keeps a real one', () => {
		const reset = '0px 0px 0px 0px  ';
		const style = ( normal, hover ) =>
			generateBeforeAfterStyle( {
				...defaults,
				blockId: 'gslider-before-after-test0001',
				globalBoxShadowCssValue: normal,
				globalBoxShadowHoverCssValue: hover,
			} );
		expect( style( reset, reset ) ).toBe( '' );
		const normalOnly = style( '4px 6px 12px 2px #000', reset );
		expect( normalOnly ).toContain( 'box-shadow: 4px 6px 12px 2px #000' );
		expect( normalOnly ).not.toContain( ':hover' );
		expect( style( '0px 0px 0px 2px #000', '' ) ).toContain( 'box-shadow' );
	} );

	it( 'has the time of the sweep per device, and only for a type that moves', () => {
		const sweep = { ...defaults, autoSweep: true };
		const css = generateBeforeAfterStyle( sweep );
		expect( css.match( /--gslider-ba-sweep-time: 4s;/g ) ).toHaveLength(
			3
		);
		expect(
			generateBeforeAfterStyle( { ...sweep, compareType: 'fade' } )
		).toBe( css );
		expect(
			generateBeforeAfterStyle( { ...sweep, compareType: 'switch' } )
		).toBe( '' );
	} );

	it( 'keeps to the selectors that the page prints', () => {
		for ( const { name, attributes } of cases ) {
			const css = generateBeforeAfterStyle( attributes );
			const selectors = css
				.replace( /@media[^{]+/g, '' )
				.split( /[{}]/ )
				.filter( ( part ) => part.trim() && ! part.includes( ': ' ) );
			for ( const selector of selectors ) {
				expect( [ name, selector.trim() ] ).toEqual( [
					name,
					expect.stringMatching(
						/^\.gslider-before-after-test0001\.gslider-before-after-wrapper(?!.*(:(not|has|is|where)\b|[+~]))/
					),
				] );
			}
		}
	} );
} );
