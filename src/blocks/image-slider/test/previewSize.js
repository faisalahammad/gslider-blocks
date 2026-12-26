/**
 * Internal dependencies
 */
import previewSize from '../previewSize';

const slider = ( changes ) => ( {
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '' },
	carouselDirection: 'vertical',
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 20, Tablet: 10, Mobile: 0 },
	carouselVerticalHeight: { Desktop: 600, Tablet: '', Mobile: 70 },
	carouselVerticalHeightUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'vh' },
	...changes,
} );

describe( 'Image Slider: the height of the vertical preview', () => {
	it.each( [
		[ 'Desktop', '600px' ],
		[ 'Tablet', '600px' ],
		[ 'Mobile', '70vh' ],
	] )( 'is the one of the previewed device: %s', ( device, height ) => {
		expect( previewSize( slider(), device ) ).toMatchObject( {
			'--gslider-vertical-height': height,
		} );
	} );

	it( 'is the one of the slides without a height of its own', () => {
		const attributes = slider( {
			carouselVerticalHeight: { Desktop: '', Tablet: '', Mobile: '' },
			layoutHeight: { Desktop: 200, Tablet: 150, Mobile: 100 },
		} );
		expect( previewSize( attributes, 'Desktop' ) ).toEqual( {
			'--gslider-per-view': '3',
			'--gslider-gap': '20px',
			'--gslider-vertical-height': 'calc(3 * 200px + 40px)',
		} );
	} );

	it( 'takes no height of another device where the stylesheet decides', () => {
		const attributes = slider( {
			carouselVerticalHeight: { Desktop: '', Tablet: 500, Mobile: '' },
		} );
		expect( previewSize( attributes, 'Desktop' ) ).toMatchObject( {
			'--gslider-vertical-height': 'initial',
		} );
	} );
} );
