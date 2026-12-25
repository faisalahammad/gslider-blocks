/**
 * Internal dependencies
 */
import slideLayout from '../slideLayout';
import {
	resolveCarouselDirection,
	resolveCarouselEffect,
	showsThumbStrip,
} from '../../../carousel/carouselEffect';

describe( 'Post Carousel: slide layout', () => {
	it( 'names what each card layout fixes', () => {
		expect( slideLayout() ).toEqual( { paged: false, stage: false } );
		expect( slideLayout( { postLayoutMode: 'classic' } ) ).toEqual( {
			paged: false,
			stage: false,
		} );
		expect( slideLayout( { postLayoutMode: 'grid' } ) ).toEqual( {
			paged: true,
			stage: false,
		} );
		expect( slideLayout( { postLayoutMode: 'newsroom' } ) ).toEqual( {
			paged: false,
			stage: true,
		} );
	} );

	it( 'gives the Overlay Grid and the Newsroom Stage their own rules', () => {
		[ 'grid', 'newsroom' ].forEach( ( postLayoutMode ) => {
			const attributes = {
				postLayoutMode,
				carouselEffect: 'fade',
				carouselDirection: 'vertical',
				showThumbsNav: true,
			};
			const layout = slideLayout( attributes );
			expect( resolveCarouselEffect( attributes, layout ) ).toBe(
				'fade'
			);
			expect( resolveCarouselDirection( attributes, layout ) ).toBe(
				'horizontal'
			);
			expect( showsThumbStrip( attributes, layout ) ).toBe( false );
		} );
	} );
} );
