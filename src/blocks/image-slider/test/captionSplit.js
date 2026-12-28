/**
 * Internal dependencies
 */
import {
	panelWidth,
	splitClasses,
	splitPreviewClasses,
	splitProperties,
	stackReason,
} from '../captionSplit';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];
const SPLIT = {
	imageCaptionPosition: 'split',
	imageCaptionSplitImageSide: '',
	imageCaptionSplitStack: '',
	imageCaptionSplitWidth: { Desktop: 50, Tablet: 50, Mobile: 50 },
};

describe( 'stackReason', () => {
	it.each( [
		[ {}, [ '', '', 'chosen' ] ],
		[ { imageCaptionSplitStack: 'tablet' }, [ '', 'chosen', 'chosen' ] ],
		[
			{ carouselAutoWidth: { Desktop: true, Mobile: true } },
			[ 'natural-width', '', 'natural-width' ],
		],
		[ { carouselEffect: 'lineup' }, [ 'lineup', 'lineup', 'lineup' ] ],
		[ { carouselEffect: 'taper' }, [ 'taper', 'taper', 'taper' ] ],
		[ { carouselEffect: 'mosaic' }, [ 'mosaic', 'mosaic', 'mosaic' ] ],
	] )(
		'tells why the text is below the image with %j',
		( extra, reasons ) => {
			const attributes = { ...SPLIT, ...extra };
			expect(
				DEVICES.map( ( device ) => stackReason( attributes, device ) )
			).toEqual( reasons );
		}
	);
} );

describe( 'panelWidth', () => {
	it.each( [
		[ 35, 35 ],
		[ '20', 20 ],
		[ 70, 70 ],
		[ 33.6, 34 ],
		[ 19, 50 ],
		[ 71, 50 ],
		[ '', 50 ],
		[ 'red', 50 ],
		[ undefined, 50 ],
	] )( 'takes %j as %i percent', ( value, width ) => {
		const attributes = { imageCaptionSplitWidth: { Desktop: value } };
		expect( panelWidth( attributes, 'Desktop' ) ).toBe( width );
	} );
} );

describe( 'the editor preview', () => {
	it( 'has the layout of the previewed device', () => {
		const attributes = { ...SPLIT, imageCaptionSplitImageSide: 'end' };
		expect( splitPreviewClasses( attributes, 'Tablet' ) ).toBe(
			' is-caption-split-beside is-caption-split-reverse'
		);
		expect( splitPreviewClasses( attributes, 'Mobile' ) ).toBe(
			' is-caption-below'
		);
	} );

	it( 'gets nothing for another position', () => {
		const attributes = {
			...SPLIT,
			imageCaptionPosition: 'below',
			imageCaptionSplitImageSide: 'end',
			imageCaptionSplitStack: 'tablet',
		};
		expect( splitClasses( attributes ) ).toBe( '' );
		expect( splitProperties( attributes, 'Desktop' ) ).toEqual( {} );
	} );
} );
