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

	it( 'keeps the anchor of a slide', () => {
		const merged = mergeGallerySelection( [ 1, 2 ].map( fromLibrary ), [
			{ ...slide, slideHash: 'my-photo' },
		] );
		expect( merged[ 0 ].slideHash ).toBe( 'my-photo' );
		expect( merged[ 1 ] ).not.toHaveProperty( 'slideHash' );
	} );

	it( 'keeps the button of a slide', () => {
		const button = {
			buttonText: 'Shop now',
			buttonLink: '/shop',
			buttonTargetLink: true,
			buttonNofollow: false,
			buttonSponsored: true,
		};
		const merged = mergeGallerySelection( [ 1, 2 ].map( fromLibrary ), [
			{ ...slide, ...button },
		] );
		expect( merged[ 0 ] ).toEqual( expect.objectContaining( button ) );
		expect( merged[ 1 ] ).toEqual( fromLibrary( 2 ) );
	} );

	it( 'keeps the video file of a slide beside its other settings', () => {
		const file = {
			videoSource: 'file',
			videoFileUrl: 'https://example.com/film.mp4',
			videoFileId: 28,
		};
		const merged = mergeGallerySelection( [ 1, 2, 3 ].map( fromLibrary ), [
			{ ...slide, ...file },
			{ ...slide, id: 2 },
		] );
		expect( merged ).toEqual( [
			{ ...fromLibrary( 1 ), ...SETTINGS, ...file },
			{ ...fromLibrary( 2 ), ...SETTINGS },
			fromLibrary( 3 ),
		] );
		expect( merged[ 1 ] ).not.toHaveProperty( 'videoFileUrl' );
	} );

	it( 'keeps a looping video on its slide', () => {
		const merged = mergeGallerySelection( [ 1, 2 ].map( fromLibrary ), [
			{ ...slide, videoPlayback: 'background' },
		] );
		expect( merged[ 0 ].videoPlayback ).toBe( 'background' );
		expect( merged[ 1 ] ).not.toHaveProperty( 'videoPlayback' );
	} );

	it( 'keeps a hidden slide hidden, and hides no other', () => {
		const images = [
			{ ...slide, hidden: true },
			{ ...slide, id: 2, hidden: false },
		];
		const merged = mergeGallerySelection(
			[ 1, 2, 3 ].map( fromLibrary ),
			images
		);
		expect( merged[ 0 ].hidden ).toBe( true );
		expect( merged[ 1 ] ).not.toHaveProperty( 'hidden' );
		expect( merged[ 2 ] ).not.toHaveProperty( 'hidden' );
	} );

	describe( 'with slides that have no ID', () => {
		const written = ( name, id ) => ( {
			...( id !== undefined && { id } ),
			url: `https://example.com/${ name }.jpg`,
			alt: name,
		} );
		const names = ( slides ) => slides.map( ( { id, alt } ) => id || alt );

		it( 'keeps them all, as they are, before the new images', () => {
			const images = [ written( 'a' ), written( 'b', 0 ) ];
			const merged = mergeGallerySelection(
				[ 1, 2 ].map( fromLibrary ),
				images
			);
			expect( names( merged ) ).toEqual( [ 'a', 'b', 1, 2 ] );
			expect( merged[ 0 ] ).toBe( images[ 0 ] );
			expect( merged[ 1 ] ).toBe( images[ 1 ] );
		} );

		it( 'keeps them behind the slide they stood behind', () => {
			const images = [
				written( 'a' ),
				fromLibrary( 1 ),
				written( 'b' ),
				fromLibrary( 2 ),
				written( 'c' ),
				fromLibrary( 3 ),
			];
			const choose = ( ...ids ) =>
				names(
					mergeGallerySelection( ids.map( fromLibrary ), images )
				);
			expect( choose( 1, 2, 3 ) ).toEqual( [ 'a', 1, 'b', 2, 'c', 3 ] );
			// The slide before "c" is taken out.
			expect( choose( 1, 3 ) ).toEqual( [ 'a', 1, 'b', 'c', 3 ] );
			expect( choose( 3, 2, 1 ) ).toEqual( [ 'a', 3, 2, 'c', 1, 'b' ] );
		} );
	} );

	describe( 'with slides whose ID is made up', () => {
		const copy = {
			...slide,
			id: 1766730000000.25,
			alt: 'Copy',
			textEdited: true,
			altDecorative: false,
			hidden: true,
			videoSource: 'file',
			videoFileUrl: 'https://example.com/film.mp4',
			videoFileId: 28,
			videoPlayback: 'background',
		};
		const ids = ( slides ) => slides.map( ( { id } ) => id );

		it( 'keeps a copy behind its original, with all its settings', () => {
			const merged = mergeGallerySelection(
				[ 1, 2, 3 ].map( fromLibrary ),
				[ slide, copy, fromLibrary( 2 ) ]
			);
			expect( ids( merged ) ).toEqual( [ 1, copy.id, 2, 3 ] );
			expect( merged[ 1 ] ).toBe( copy );
			expect( merged[ 0 ] ).not.toHaveProperty( 'videoPlayback' );
		} );

		it( 'keeps a copy whose original is taken out', () => {
			const images = [ fromLibrary( 2 ), slide, copy, fromLibrary( 3 ) ];
			expect(
				ids(
					mergeGallerySelection( [ 2, 3 ].map( fromLibrary ), images )
				)
			).toEqual( [ 2, copy.id, 3 ] );
		} );

		it( 'keeps an ID without a fraction, which is the time', () => {
			const whole = { ...copy, id: 1766730000000 };
			expect(
				ids(
					mergeGallerySelection(
						[ fromLibrary( 1 ) ],
						[ slide, whole ]
					)
				)
			).toEqual( [ 1, whole.id ] );
		} );

		it( 'takes out a slide of the library, a large ID too', () => {
			expect(
				ids(
					mergeGallerySelection(
						[ fromLibrary( 1 ) ],
						[ slide, fromLibrary( 4294967295 ) ]
					)
				)
			).toEqual( [ 1 ] );
		} );
	} );

	it( 'keeps the overlay color of a slide', () => {
		const merged = mergeGallerySelection( [ 2, 1 ].map( fromLibrary ), [
			{ ...slide, overlayColor: '#00000000' },
			fromLibrary( 2 ),
		] );
		expect( merged.map( ( { overlayColor } ) => overlayColor ) ).toEqual( [
			undefined,
			'#00000000',
		] );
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
