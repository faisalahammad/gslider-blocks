/**
 * Internal dependencies
 */
import attributes from '../attributes';
import {
	entranceOptions,
	offersTextEntrance,
	savedEntrance,
	textEntranceClasses,
} from '../textEntrance';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
const on = ( count ) => ( { Desktop: count, Tablet: count, Mobile: count } );
const slider = ( changes ) => ( {
	...defaults,
	carouselPerColumn: on( 1 ),
	textEntrance: 'lift',
	...changes,
} );

describe( 'textEntranceClasses', () => {
	it( 'prints nothing for a slider saved before', () => {
		expect( textEntranceClasses( defaults ) ).toBe( '' );
		expect(
			textEntranceClasses( slider( { textEntrance: undefined } ) )
		).toBe( '' );
		expect(
			textEntranceClasses( slider( { textEntrance: 'toString' } ) )
		).toBe( '' );
	} );

	it( 'names the entrance, and a speed that is not the normal one', () => {
		expect( textEntranceClasses( slider() ) ).toBe(
			' has-text-entrance is-text-lift'
		);
		expect(
			textEntranceClasses( slider( { textEntranceSpeed: 'slow' } ) )
		).toBe( ' has-text-entrance is-text-lift is-text-slow' );
	} );
} );

describe( 'offersTextEntrance', () => {
	it.each( [
		[ 'one slide', {}, true ],
		[
			'one slide on a phone',
			{ carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 } },
			true,
		],
		[
			'a ring',
			{ carouselEffect: 'ring', carouselPerColumn: on( 4 ) },
			true,
		],
		[ 'three columns', { carouselPerColumn: on( 3 ) }, false ],
		[ 'a marquee', { carouselMode: 'marquee' }, false ],
		[ 'doors', { carouselMode: 'unfold' }, false ],
		[ 'a mosaic', { carouselEffect: 'mosaic' }, false ],
		[ 'rows', { carouselRows: on( 2 ) }, false ],
		[ 'a caption on hover', { imageCaptionPosition: 'hover' }, false ],
		[ 'natural width', { carouselAutoWidth: on( true ) }, false ],
	] )( 'for %s', ( name, changes, expected ) => {
		expect( offersTextEntrance( slider( changes ) ) ).toBe( expected );
	} );
} );

it( 'reads the entrance back from the page', () => {
	const wrapper = document.createElement( 'div' );
	expect( savedEntrance( wrapper ) ).toBeUndefined();
	wrapper.className = `x${ textEntranceClasses( slider() ) }`;
	expect( savedEntrance( wrapper ) ).toBe( 'lift' );
	expect( entranceOptions( 'lift', 'ring' ).hasOneText ).toBe( true );
	expect( entranceOptions( 'lift' ).hasOneText ).toBe( false );
} );
