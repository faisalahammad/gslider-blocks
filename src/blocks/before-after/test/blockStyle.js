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

	it( 'has the share and the gap of a split case only when they are set, and in that layout', () => {
		const split = cases.find( ( { name } ) => name === 'split' ).attributes;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...split, ...attributes } );
		expect( style( {} ) ).not.toBe( '' );
		expect( style( { contentLayout: 'card' } ) ).toBe( '' );
		expect( style( { splitMediaWidth: null, splitGap: undefined } ) ).toBe(
			''
		);
	} );

	it( 'has the box of a hero only in that layout, and only for a type that has one', () => {
		const hero = cases.find( ( { name } ) => name === 'hero' ).attributes;
		const style = ( attributes ) =>
			generateBeforeAfterStyle( { ...hero, ...attributes } );
		const plain = style( { contentLayout: 'plain' } );
		expect( plain ).not.toMatch( /hero|stage/ );
		expect( style( { compareType: 'curve' } ) ).toBe( style( {} ) );
		expect( style( { compareType: 'switch' } ) ).toBe( plain );
		expect(
			generateBeforeAfterStyle( {
				...defaults,
				contentLayout: 'hero',
				heroContentWidth: null,
			} )
		).toBe( '' );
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

	it( 'has the watermark of one device, and takes 0 for a value', () => {
		const css = ( watermarkOffset ) =>
			generateBeforeAfterStyle( {
				...defaults,
				watermarkType: 'image',
				watermarkOffset,
			} );
		const offset = /[^{}]*\{ --gslider-ba-mark-offset: (\d+)px; \}/g;
		const found = ( ...values ) =>
			[
				...css( {
					Desktop: values[ 0 ],
					Tablet: values[ 1 ],
					Mobile: values[ 2 ],
				} ).matchAll( offset ),
			].map( ( [ , value ] ) => value );
		expect( found( 0, '0', '' ) ).toEqual( [ '0', '0' ] );
		expect( found( 8, '', '' ) ).toEqual( [ '8' ] );
		expect( css( { Desktop: 8, Tablet: '', Mobile: '' } ) ).not.toContain(
			'@media'
		);
		expect( css( { Desktop: '', Tablet: 8, Mobile: '' } ) ).toMatch(
			/^@media only screen and \(max-width: 1024px\)/
		);
		expect( css( { Desktop: '', Tablet: '', Mobile: 8 } ) ).toMatch(
			/^@media only screen and \(max-width: 767px\)/
		);
	} );

	it( 'has the gap of each device only for images side by side', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			[
				...css( 'sideBySide' ).matchAll(
					/--gslider-ba-side-gap: (\w+)/g
				),
			].map( ( [ , gap ] ) => gap )
		).toEqual( [ '16px', '12px', '8px' ] );
		expect( css( 'wipe' ) ).not.toContain( 'side-gap' );
	} );

	it( 'has the size of the lens of each device only for a Spotlight', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			[
				...css( 'spotlight' ).matchAll( /--gslider-ba-lens: (\w+)/g ),
			].map( ( [ , size ] ) => size )
		).toEqual( [ '220px', '180px', '140px' ] );
		expect( css( 'wipe' ) ).not.toContain( 'ba-lens' );
	} );

	it( 'has the filter of each device only for the type Filter', () => {
		const css = ( compareType ) =>
			generateBeforeAfterStyle( {
				...cases[ 0 ].attributes,
				compareType,
			} );
		expect(
			css( 'filter' ).match( /--gslider-ba-filter: grayscale\(100%\);/g )
		).toHaveLength( 3 );
		expect( css( 'filter' ) ).not.toContain( 'filter-reach' );
		expect( css( 'wipe' ) ).not.toContain( 'ba-filter' );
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
