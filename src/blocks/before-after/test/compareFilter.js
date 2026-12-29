/**
 * The type Filter: which filter an effect and an amount give, and which images
 * the type shows.
 */

/**
 * Internal dependencies
 */
import {
	chosenSides,
	filterReach,
	filterValue,
	imagesOf,
	shownItem,
} from '../filterType';
import { completeItem } from '../items';

it.each( [
	[ 'grayscale', 100, 'grayscale(100%)' ],
	[ 'sepia', 45, 'sepia(45%)' ],
	[ 'blur', 100, 'blur(20px)' ],
	[ 'blur', 7, 'blur(1.4px)' ],
	[ 'saturate', 100, 'saturate(300%)' ],
	[ 'saturate', 25, 'saturate(150%)' ],
	[ 'brightness', 100, 'brightness(200%)' ],
	// The range control writes a text.
	[ 'sepia', '60', 'sepia(60%)' ],
	[ 'sepia', 250, 'sepia(100%)' ],
	[ 'sepia', -5, 'none' ],
	[ 'blur', '0', 'none' ],
	[ 'url(x)', 50, 'grayscale(50%)' ],
	[ 'constructor', 50, 'grayscale(50%)' ],
	[ undefined, 50, 'grayscale(50%)' ],
	[ 'sepia', '', '' ],
	[ 'sepia', undefined, '' ],
	[ 'sepia', '); color: red', '' ],
] )( 'gives for %s and %p: %s', ( effect, amount, value ) => {
	expect( filterValue( effect, amount ) ).toBe( value );
} );

it( 'reaches over the frame for a blur only', () => {
	expect( filterReach( 'blur', '100' ) ).toBe( '40px' );
	expect( filterReach( 'blur', 0 ) ).toBe( '0px' );
	expect( filterReach( 'blur', '' ) ).toBe( '' );
	expect( filterReach( 'sepia', 100 ) ).toBe( '' );
} );

describe( 'The images of the type', () => {
	const item = completeItem( {
		beforeUrl: 'https://example.com/before.jpg',
		beforeAlt: 'Old',
		beforeCredit: 'A',
		afterId: 13,
		afterUrl: 'https://example.com/after.jpg',
		afterCredit: 'B',
		afterFocus: { x: 10, y: 20 },
	} );
	const media = {
		13: {
			url: 'https://example.com/file.jpg',
			alt: 'New',
			width: 30,
			height: 20,
		},
	};

	it( 'are the after image twice, with one text', () => {
		const shown = shownItem( item, 'filter' );
		const { before, after } = imagesOf( shown, 'filter', media );
		expect( after.alt ).toBe( 'New' );
		expect( before ).toEqual( { ...after, alt: '' } );
		expect( shown.beforeFocus ).toEqual( { x: 10, y: 20 } );
		expect( [ shown.beforeCredit, shown.afterCredit ] ).toEqual( [
			'',
			'B',
		] );
		expect( chosenSides( 'filter' ) ).toEqual( [ 'after' ] );
	} );

	it( 'are the stored ones for another type', () => {
		expect( shownItem( item, 'fade' ) ).toBe( item );
		expect( imagesOf( item, 'fade', media ).before.alt ).toBe( 'Old' );
		expect( chosenSides( 'unknown' ) ).toEqual( [ 'before', 'after' ] );
	} );
} );
