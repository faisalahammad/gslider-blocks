import { canFillLoop, fillsLoop } from '../fillLoop';
import { savedCases } from './fixtures/cases';

const { attributes: base } = savedCases.find(
	( { name } ) => name === 'three-images'
);

const image = ( id ) => ( { id, url: `${ id }.jpg` } );
const centered = {
	...base,
	images: [ 1, 2, 3 ].map( image ),
	carouselEffect: 'slide',
	centeredSlides: true,
	infiniteLoop: true,
	fillLoop: true,
};

describe( 'fillsLoop()', () => {
	it( 'is off for a slider that was saved without the setting', () => {
		expect( fillsLoop( { ...centered, fillLoop: undefined } ) ).toBe(
			false
		);
		expect( fillsLoop( { ...centered, fillLoop: false } ) ).toBe( false );
	} );

	it( 'needs three images that are shown', () => {
		expect( fillsLoop( centered ) ).toBe( true );
		const [ first, second, third ] = centered.images;
		expect(
			fillsLoop( {
				...centered,
				images: [ first, second, { ...third, hidden: true } ],
			} )
		).toBe( false );
	} );
} );

describe( 'canFillLoop()', () => {
	it.each( [
		[ 'no loop', { infiniteLoop: false } ],
		[ 'a row that is not centered', { centeredSlides: false } ],
		[ 'an effect that shows one image', { carouselEffect: 'fade' } ],
		[ 'a row that is dragged freely', { freeMode: true } ],
		[ 'a vertical slider', { carouselDirection: 'vertical' } ],
		[
			'a video in a slide',
			{ images: [ { ...image( 1 ), videoSource: 'youtube' } ] },
		],
	] )( 'is not for %s', ( _, change ) => {
		expect( canFillLoop( centered ) ).toBe( true );
		expect( canFillLoop( { ...centered, ...change } ) ).toBe( false );
	} );
} );
