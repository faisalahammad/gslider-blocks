/**
 * The types of comparison: one list for the editor, the script and PHP. The
 * file is read by tests/phpunit/Blocks/BeforeAfter/CompareTypeTest.php too.
 */

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import {
	canMove,
	followComparison,
	SCRIPTS,
	startComparison,
} from '../compareTypes';
import {
	COMPARE_TYPES,
	compareTypeOf,
	FEATURES,
	typeClass,
	usesFeature,
} from '../compareTypes/features';
import { initComparison } from '../comparison';
import { fadeLabels } from '../labels';
import { followFade, initFade } from '../compareTypes/fade';
import { initSpotlight } from '../compareTypes/spotlight';
import { initSwitch } from '../compareTypes/switch';
import types from './fixtures/compareTypes.json';
import markupCases from './fixtures/markup/cases.json';
import wrapperProps from '../wrapperProps';

jest.mock( '../comparison', () => ( {
	initComparison: jest.fn( () => 'stop wipe' ),
} ) );
jest.mock( '../labels', () => ( {
	fadeLabels: jest.fn( () => 'stop labels' ),
} ) );
jest.mock( '../compareTypes/fade', () => ( {
	initFade: jest.fn( () => 'stop fade' ),
	followFade: jest.fn( () => 'stop text' ),
} ) );
jest.mock( '../compareTypes/spotlight', () => ( {
	initSpotlight: jest.fn( () => 'stop spotlight' ),
} ) );
jest.mock( '../compareTypes/switch', () => ( {
	initSwitch: jest.fn( () => 'stop switch' ),
} ) );

const wrapperOf = ( classes ) => {
	const wrapper = document.createElement( 'div' );
	wrapper.className = classes;
	return wrapper;
};

beforeEach( () => jest.clearAllMocks() );

/*
 * A type is in several places, and a wipe stands in where one is missing. The
 * panel has a test of its own.
 */
it( 'has the types of the list, and no other', () => {
	expect( COMPARE_TYPES ).toEqual( Object.keys( types ) );
} );

it( 'has a script for each type, or says that it needs none', () => {
	expect( Object.keys( SCRIPTS ) ).toEqual(
		Object.values( types ).map( ( type ) => type.class )
	);
} );

it.each( Object.keys( types ) )(
	'has a markup case, by which PHP and the editor print the same: %s',
	( type ) => {
		// A block that names no type is the case of the wipe.
		expect(
			markupCases.map(
				( { attributes } ) => attributes.compareType ?? 'wipe'
			)
		).toContain( type );
	}
);

it.each( Object.entries( types ) )(
	'has the class and the features of the list: %s',
	( type, { class: name, uses } ) => {
		expect( compareTypeOf( type ) ).toBe( type );
		expect( typeClass( type ) ).toBe( name );
		expect(
			FEATURES.filter( ( feature ) =>
				usesFeature( type, feature )
			).sort()
		).toEqual( [ ...uses ].sort() );
	}
);

it.each( [
	undefined,
	null,
	'',
	'Fade',
	'constructor',
	0,
	true,
	[ 'fade' ],
	{ fade: 1 },
] )( 'takes any other value for a wipe: %p', ( value ) => {
	expect( compareTypeOf( value ) ).toBe( 'wipe' );
	expect( usesFeature( value, 'handle' ) ).toBe( true );
} );

it( 'writes a name of several words with hyphens', () => {
	expect( typeClass( 'sideBySide' ) ).toBe( 'is-type-side-by-side' );
} );

it( 'starts each type with its own script', () => {
	const wipe = wrapperOf( 'one is-type-wipe' );
	const beforeMove = () => {};
	expect( startComparison( wipe, beforeMove ) ).toBe( 'stop wipe' );
	expect( followComparison( wipe ) ).toBe( 'stop labels' );
	expect( initComparison ).toHaveBeenCalledWith( wipe, beforeMove );
	expect( fadeLabels ).toHaveBeenCalledWith( wipe );
	expect( initFade ).not.toHaveBeenCalled();

	const fade = wrapperOf( 'one is-type-fade' );
	expect( startComparison( fade, beforeMove ) ).toBe( 'stop fade' );
	expect( followComparison( fade ) ).toBe( 'stop text' );
	expect( initFade ).toHaveBeenCalledWith( fade, beforeMove );
	expect( followFade ).toHaveBeenCalledWith( fade );

	const spotlight = wrapperOf( 'one is-type-spotlight' );
	expect( startComparison( spotlight ) ).toBe( 'stop spotlight' );
	expect( initSpotlight ).toHaveBeenCalledWith( spotlight, undefined );
	expect( followComparison( spotlight ) ).not.toThrow();

	const change = wrapperOf( 'one is-type-switch' );
	expect( startComparison( change ) ).toBe( 'stop switch' );
	expect( initSwitch ).toHaveBeenCalledWith( change, undefined );
	expect( followComparison( change ) ).not.toThrow();
} );

it( 'starts nothing for two images side by side', () => {
	const wrapper = wrapperOf( 'one is-type-side-by-side' );
	const listen = jest.spyOn( wrapper, 'addEventListener' );
	expect( startComparison( wrapper )() ).toBeUndefined();
	expect( followComparison( wrapper )() ).toBeUndefined();
	expect( listen ).not.toHaveBeenCalled();
	[ initComparison, initFade, fadeLabels, followFade ].forEach( ( start ) =>
		expect( start ).not.toHaveBeenCalled()
	);
	expect( [ 'wipe', 'fade', 'sideBySide' ].map( canMove ) ).toEqual( [
		true,
		true,
		false,
	] );
} );

it( 'starts a wipe without a class it knows, and ignores a custom class after its own', () => {
	for ( const classes of [ '', 'constructor', 'is-type-later' ] ) {
		expect( startComparison( wrapperOf( classes ) ) ).toBe( 'stop wipe' );
	}
	expect( startComparison( wrapperOf( 'is-type-fade is-type-wipe' ) ) ).toBe(
		'stop fade'
	);
} );

it.each( [
	[ 'arc', 'is-curve-arc' ],
	[ 'wave', 'is-curve-wave' ],
	[ 'zigzag', 'is-curve-wave' ],
	[ undefined, 'is-curve-wave' ],
] )( 'has the class of its shape for a curve only: %s', ( shape, name ) => {
	const defaults = Object.fromEntries(
		Object.entries( attributeDefinitions ).map( ( [ key, value ] ) => [
			key,
			value.default,
		] )
	);
	const classOf = ( compareType ) =>
		wrapperProps( {
			...defaults,
			compareType,
			curveShape: shape,
		} ).className.split( ' ' );
	expect( classOf( 'curve' ) ).toContain( name );
	expect( classOf( 'wipe' ).join( ' ' ) ).not.toContain( 'is-curve' );
} );
