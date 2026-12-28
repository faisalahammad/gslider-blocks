import {
	columnsToFill,
	isRing,
	ringPerspective,
	ringPlace,
	ringPlaces,
	ringRadius,
} from '../ring';
import { withRunningRing } from '../runRing';
import { effectToSave } from '../slideEffect';
import { isVertical } from '../vertical';

describe( 'The circle', () => {
	it( 'has a place for each slide, but not too few and not too many', () => {
		expect( [ 1, 8, 10, 12, 30 ].map( ringPlaces ) ).toEqual( [
			8, 8, 10, 12, 12,
		] );
	} );

	it( 'keeps neighbors a gap apart', () => {
		const radius = ringRadius( 280, 20, 10 );
		// The chord between two places.
		expect( 2 * radius * Math.sin( Math.PI / 10 ) ).toBeCloseTo( 300 );
		expect( ringPerspective( radius ) ).toBeGreaterThan( radius );
	} );

	it( 'shows the front slide and its neighbors in full', () => {
		[ -1, 0, 1 ].forEach( ( at ) =>
			expect( ringPlace( at, 10 ) ).toEqual( {
				at,
				opacity: 1,
				isBehind: false,
				isFront: at === 0,
			} )
		);
	} );

	it( 'makes the slides at the back faint and marks them', () => {
		const { opacity, isBehind } = ringPlace( 5, 10 );
		expect( opacity ).toBeCloseTo( 0.2 );
		expect( isBehind ).toBe( true );
	} );

	it( 'takes the short way for a slide that the loop has moved', () => {
		// The loop puts a slide at the other end: ten places further.
		expect( ringPlace( 5.4, 10, 5.1 ).at ).toBeCloseTo( 5.4 );
		expect( ringPlace( -4.6, 10, 5.1 ).at ).toBeCloseTo( 5.4 );
		expect( ringPlace( -16, 30 ).at ).toBe( 14 );
	} );

	it( 'knows the front slide after a full turn', () => {
		[ -20, -10, 0, 10, 20 ].forEach( ( at ) => {
			expect( ringPlace( 0, 10, at ) ).toMatchObject( {
				at,
				isFront: true,
			} );
			expect( ringPlace( 1, 10, at + 1 ).isFront ).toBe( false );
		} );
	} );

	it( 'hides the slides that have no place in it', () => {
		expect( ringPlace( 7, 30 ) ).toMatchObject( {
			opacity: 0,
			isBehind: true,
			isFront: false,
		} );
		expect( ringPlace( 5, 30 ).opacity ).toBeGreaterThan( 0 );
	} );
} );

describe( 'The effect Ring', () => {
	it( 'runs as a slider whose row stands still', () => {
		const settings = { effect: 'ring', slidesPerView: 3 };
		expect( withRunningRing( settings ) ).toMatchObject( {
			effect: 'slide',
			centeredSlides: true,
			virtualTranslate: true,
			slidesPerView: 3,
		} );
		const other = { effect: 'coverflow' };
		expect( withRunningRing( other ) ).toBe( other );
	} );

	it( 'asks for enough slides to fill the circle', () => {
		expect( columnsToFill( 'ring', [ 1.8, 3 ] ) ).toEqual( [ 7 ] );
		expect( columnsToFill( 'slide', [ 1.8, 3 ] ) ).toEqual( [ 1.8, 3 ] );
	} );

	it( 'is for slides of one width, side by side', () => {
		expect( isRing( { carouselEffect: 'ring' } ) ).toBe( true );
		expect( effectToSave( 'ring', false ) ).toBe( 'ring' );
		expect( effectToSave( 'ring', true ) ).toBe( 'slide' );
		expect(
			isVertical( {
				carouselEffect: 'ring',
				carouselDirection: 'vertical',
			} )
		).toBe( false );
	} );
} );
