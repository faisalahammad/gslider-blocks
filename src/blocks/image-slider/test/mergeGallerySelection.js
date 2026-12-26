/**
 * Internal dependencies
 */
import mergeGallerySelection from '../components/mergeGallerySelection';

/**
 * What the gallery gives for an image.
 *
 * @param {number} id ID of the image.
 * @return {Object} The slide.
 */
const fromLibrary = ( id ) => ( {
	id,
	url: `https://example.com/${ id }.jpg`,
	alt: `Library alt ${ id }`,
	caption: `Library caption ${ id }`,
	link: '',
	tooltipText: '',
	videoSource: 'html5',
	videoExternalUrl: '',
	videoExternalId: '',
} );

const SETTINGS = {
	link: 'https://example.com/page',
	tooltipText: 'Tip',
	videoSource: 'youtube',
	videoExternalUrl: 'https://youtu.be/abcdefghijk',
	videoExternalId: 'abcdefghijk',
};

const slide = {
	...fromLibrary( 1 ),
	...SETTINGS,
	alt: 'Old alt',
	caption: 'Old caption',
};

describe( 'Image Slider: a new choice in the gallery', () => {
	it( 'takes a new image as it is, in the order of the gallery', () => {
		const selection = [ fromLibrary( 2 ), fromLibrary( 1 ) ];
		expect( mergeGallerySelection( selection, [] ) ).toEqual( selection );
	} );

	it( 'updates the texts of a slide that was not edited, and nothing else', () => {
		expect(
			mergeGallerySelection( [ fromLibrary( 1 ) ], [ slide ] )
		).toEqual( [ { ...fromLibrary( 1 ), ...SETTINGS } ] );
	} );

	it( 'keeps the texts of an edited slide, empty ones too', () => {
		const edited = { ...slide, textEdited: true };
		const empty = { ...edited, alt: '', caption: '' };
		expect(
			mergeGallerySelection( [ fromLibrary( 1 ) ], [ edited ] )
		).toEqual( [ edited ] );
		expect(
			mergeGallerySelection( [ fromLibrary( 1 ) ], [ empty ] )
		).toEqual( [ empty ] );
	} );

	it.each( [ true, false ] )( 'keeps the decorative flag: %p', ( flag ) => {
		const marked = { ...slide, altDecorative: flag };
		const selection = [ fromLibrary( 1 ) ];
		expect(
			mergeGallerySelection( selection, [ marked ] )[ 0 ].altDecorative
		).toBe( flag );
		expect(
			mergeGallerySelection( selection, [
				{ ...marked, textEdited: true },
			] )[ 0 ].altDecorative
		).toBe( flag );
	} );

	it( 'adds no key for a setting the slide does not have', () => {
		const [ merged ] = mergeGallerySelection(
			[ fromLibrary( 1 ) ],
			[ slide ]
		);
		expect( Object.keys( merged ) ).toEqual(
			Object.keys( fromLibrary( 1 ) )
		);
	} );
} );
