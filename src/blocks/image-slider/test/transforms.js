/**
 * Internal dependencies
 */
import transforms from '../transforms';

jest.mock( '@wordpress/blocks', () => ( {
	createBlock: ( name, attributes ) => ( { name, attributes } ),
} ) );

const allDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

const image = ( attributes ) => ( { name: 'core/image', attributes } );

const boundImage = {
	url: 'https://example.com/bound.jpg',
	metadata: { bindings: { url: { source: 'core/post-meta' } } },
};

const from = ( name ) =>
	transforms.from.find( ( { blocks } ) => blocks.includes( name ) );

const url = ( name ) => `https://example.com/${ name }.jpg`;

describe( 'Image Slider from a gallery', () => {
	const { isMatch, transform } = transforms.from.find( ( { blocks } ) =>
		blocks.includes( 'core/gallery' )
	);

	it( 'makes a slide of every image, in order', () => {
		const block = transform( {}, [
			image( { id: 7, url: url( 'a' ), alt: 'Alt', title: 'Title' } ),
			image( { id: 3, url: url( 'b' ), title: 'Title' } ),
			image( { id: 5, url: url( 'c' ), href: 'https://example.com/' } ),
		] );
		const slide = { alt: '', caption: '', link: '', tooltipText: '' };

		expect( block ).toEqual( {
			name: 'gslider-blocks/image-slider',
			attributes: {
				globalID: '',
				images: [
					{ ...slide, id: 7, url: url( 'a' ), alt: 'Alt' },
					{ ...slide, id: 3, url: url( 'b' ), alt: 'Title' },
					{
						...slide,
						id: 5,
						url: url( 'c' ),
						link: 'https://example.com/',
					},
				],
				enableimageLinks: true,
				enableLightbox: allDevices( false ),
				showCaption: allDevices( false ),
			},
		} );
	} );

	it( 'takes a caption as plain text and shows it', () => {
		const { attributes } = transform( {}, [
			image( { id: 1, url: url( 'a' ) } ),
			image( {
				id: 2,
				url: url( 'b' ),
				caption: 'Salt &amp; <strong>pepper</strong> ',
			} ),
		] );
		expect( attributes.images.map( ( { caption } ) => caption ) ).toEqual( [
			'',
			'Salt & pepper ',
		] );
		expect( attributes.showCaption ).toEqual( allDevices( true ) );
	} );

	it( 'gives every slide a positive ID of its own', () => {
		const { attributes } = transform( {}, [
			image( { id: 4, url: url( 'a' ) } ),
			image( { id: 4, url: url( 'a' ) } ),
			image( { url: url( 'b' ) } ),
			image( { id: -2, url: url( 'c' ) } ),
			image( { id: 9, url: url( 'd' ) } ),
		] );
		const ids = attributes.images.map( ( { id } ) => id );
		expect( ids[ 0 ] ).toBe( 4 );
		expect( ids[ 4 ] ).toBe( 9 );
		expect( new Set( ids ).size ).toBe( 5 );
		ids.forEach( ( id ) => {
			expect( Number.isInteger( id ) ).toBe( true );
			expect( id ).toBeGreaterThan( 0 );
		} );
	} );

	it( 'leaves out what has no image', () => {
		const { attributes } = transform( {}, [
			image( { id: 1 } ),
			{ name: 'core/video', attributes: { id: 2, url: url( 'b' ) } },
			image( { id: 3, url: url( 'c' ) } ),
		] );
		expect( attributes.images.map( ( { id } ) => id ) ).toEqual( [ 3 ] );
	} );

	it.each( [
		[ 'the gallery opens it', { linkTo: 'lightbox' }, {} ],
		[ 'one image opens it', {}, { lightbox: { enabled: true } } ],
	] )( 'turns the lightbox on when %s', ( name, gallery, second ) => {
		const { attributes } = transform( gallery, [
			image( { id: 1, url: url( 'a' ) } ),
			image( { id: 2, url: url( 'b' ), ...second } ),
		] );
		expect( attributes.enableLightbox ).toEqual( allDevices( true ) );
		expect( attributes.enableimageLinks ).toBe( false );
	} );

	it( 'prefers links to the lightbox', () => {
		const { attributes } = transform( { linkTo: 'lightbox' }, [
			image( { id: 1, url: url( 'a' ), href: 'https://example.com/' } ),
			image( { id: 2, url: url( 'b' ), lightbox: { enabled: true } } ),
		] );
		expect( attributes.enableimageLinks ).toBe( true );
		expect( attributes.enableLightbox ).toEqual( allDevices( false ) );
	} );

	it( 'keeps the anchor', () => {
		const { attributes } = transform( { anchor: 'photos' }, [
			image( { id: 1, url: url( 'a' ) } ),
		] );
		expect( attributes.globalID ).toBe( 'photos' );
	} );

	it( 'is offered for a gallery with an image', () => {
		expect(
			isMatch( {}, { innerBlocks: [ image( { url: url( 'a' ) } ) ] } )
		).toBe( true );
	} );

	const bound = { bindings: { url: { source: 'core/post-meta' } } };

	it.each( [
		[
			'a dynamic gallery',
			{ dynamicContent: { source: 'x' } },
			[ image( { url: url( 'a' ) } ) ],
		],
		[
			'a bound image',
			{},
			[
				image( { url: url( 'a' ) } ),
				image( { url: url( 'b' ), metadata: bound } ),
			],
		],
		[ 'no image with a file', {}, [ image( { id: 1 } ) ] ],
		[ 'nothing in it', {}, [] ],
	] )( 'is not offered for a gallery with %s', ( name, gallery, blocks ) => {
		expect( isMatch( gallery, { innerBlocks: blocks } ) ).toBe( false );
	} );
} );

describe( 'Image Slider from Image blocks', () => {
	const { isMatch, transform, isMultiBlock } = from( 'core/image' );

	it( 'takes one block or several, in order', () => {
		expect( isMultiBlock ).toBe( true );
		const photos = [
			{ id: 7, url: url( 'a' ), alt: 'Alt', title: 'Title' },
			{ id: 3, url: url( 'b' ), title: 'Title' },
			{ id: 5, url: url( 'c' ) },
		];
		const slides = ( selected ) =>
			transform( selected ).attributes.images.map( ( { id, alt } ) => [
				id,
				alt,
			] );
		expect( slides( photos.slice( 0, 1 ) ) ).toEqual( [ [ 7, 'Alt' ] ] );
		expect( slides( photos ) ).toEqual( [
			[ 7, 'Alt' ],
			[ 3, 'Title' ],
			[ 5, '' ],
		] );
	} );

	it( 'gives the slider a gallery of the same images gives', () => {
		const photos = [
			{ id: 1, url: url( 'a' ), href: 'https://example.com/' },
			{ id: 2, url: url( 'b' ), caption: '<em>Salt</em> &amp; pepper' },
			{ id: 3, url: url( 'c' ), lightbox: { enabled: true } },
		];
		for ( const selected of [ photos, photos.slice( 1 ) ] ) {
			expect( transform( selected ) ).toEqual(
				from( 'core/gallery' ).transform( {}, selected.map( image ) )
			);
		}
		const { images, enableimageLinks, showCaption } =
			transform( photos ).attributes;
		expect( images[ 1 ].caption ).toBe( 'Salt & pepper' );
		expect( enableimageLinks ).toBe( true );
		expect( showCaption ).toEqual( allDevices( true ) );
		expect( transform( photos.slice( 1 ) ).attributes ).toMatchObject( {
			enableimageLinks: false,
			enableLightbox: allDevices( true ),
		} );
	} );

	it( 'gives every slide an ID of its own', () => {
		const { images } = transform( [
			{ id: 4, url: url( 'a' ) },
			{ id: 4, url: url( 'a' ) },
			{ url: url( 'b' ) },
		] ).attributes;
		expect( new Set( images.map( ( { id } ) => id ) ).size ).toBe( 3 );
	} );

	const uploading = { url: 'blob:https://example.com/1' };

	it( 'skips images without a file and those still uploading', () => {
		const selected = [ { id: 1 }, uploading, { id: 3, url: url( 'c' ) } ];
		expect( isMatch( selected ) ).toBe( true );
		expect(
			transform( selected ).attributes.images.map( ( { id } ) => id )
		).toEqual( [ 3 ] );
	} );

	it.each( [
		[ 'without a file', [ {}, uploading ] ],
		[ 'of which one is bound', [ { url: url( 'a' ) }, boundImage ] ],
		[ 'that are not a list', { url: url( 'a' ) } ],
	] )( 'is not offered for images %s', ( name, selected ) => {
		expect( isMatch( selected ) ).toBe( false );
	} );
} );

describe( 'Image Slider from Cover blocks', () => {
	const { isMatch, transform, isMultiBlock } = from( 'core/cover' );
	const cover = { id: 1, url: url( 'a' ), alt: 'Alt' };
	const text = ( name, content ) => ( { name, attributes: { content } } );

	it( 'is offered for one cover and for several', () => {
		expect( isMultiBlock ).toBe( true );
		expect( isMatch( [ cover ] ) ).toBe( true );
		expect( isMatch( [ cover, cover, { id: 3 } ] ) ).toBe( true );
	} );

	const others = [
		{ url: url( 'video' ), backgroundType: 'video' },
		{ url: url( 'embed' ), backgroundType: 'embed-video' },
		{ useFeaturedImage: true },
		{ url: 'blob:https://example.com/1' },
	];

	it( 'is not offered without an image', () => {
		expect( isMatch( others ) ).toBe( false );
		expect( isMatch( [] ) ).toBe( false );
	} );

	it( 'makes a slide of each image, with the text of its own cover', () => {
		const { name, attributes } = transform(
			[ ...others, cover, { ...cover, backgroundType: 'image' } ],
			[
				...others.map( () => [ text( 'core/heading', 'Skipped' ) ] ),
				[],
				[ text( 'core/heading', 'Second' ) ],
			]
		);
		expect( name ).toBe( 'gslider-blocks/image-slider' );
		expect( attributes.images ).toEqual( [
			{
				id: 1,
				url: url( 'a' ),
				alt: 'Alt',
				caption: '',
				link: '',
				tooltipText: '',
			},
			expect.objectContaining( { url: url( 'a' ), caption: 'Second' } ),
		] );
		expect( attributes.images[ 1 ].id ).toBeGreaterThan( 1 );
		expect( attributes.showCaption ).toEqual( allDevices( true ) );
	} );

	it.each( [
		[
			'the first heading or paragraph with text',
			[
				text( 'core/paragraph', '' ),
				text( 'core/paragraph', '&nbsp;<br>' ),
				text( 'core/button', 'Button' ),
				text( 'core/heading', ' Big<br><strong>title</strong> ' ),
				text( 'core/paragraph', 'Later' ),
			],
			'Big title',
		],
		[
			'nothing from a block inside another',
			[
				{
					name: 'core/group',
					attributes: {},
					innerBlocks: [ text( 'core/heading', 'Deep' ) ],
				},
			],
			'',
		],
		[ 'nothing when it is empty', [], '' ],
		[ 'nothing when there is no list', undefined, '' ],
	] )( 'takes as caption %s', ( name, blocks, caption ) => {
		const { images, showCaption } = transform(
			[ cover ],
			blocks && [ blocks ]
		).attributes;
		expect( images[ 0 ].caption ).toBe( caption );
		expect( showCaption ).toEqual( allDevices( !! caption ) );
	} );
} );
