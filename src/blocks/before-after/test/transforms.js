/**
 * Which core blocks become a comparison and back, and what goes along.
 */

/**
 * Internal dependencies
 */
import transforms from '../transforms';
import { completeItem } from '../items';

jest.mock( '@wordpress/blocks', () => ( {
	createBlock: ( name, attributes ) => ( { name, attributes } ),
} ) );

const from = ( name ) =>
	transforms.from.find( ( { blocks } ) => blocks.includes( name ) );
const [ back ] = transforms.to;

const url = ( name ) => `https://example.com/${ name }.jpg`;
const OLD = { id: 7, url: url( 'old' ), alt: 'Old kitchen' };
const NEW = { id: 9, url: url( 'new' ), alt: '' };
const REFUSED = [
	[ 'one image', [ OLD ] ],
	[ 'three images', [ OLD, NEW, OLD ] ],
	[ 'an image without a file', [ OLD, { alt: 'Later' } ] ],
	[ 'an image that is uploading', [ { url: 'blob:x/1' }, NEW ] ],
	[ 'an address the page refuses', [ OLD, { url: 'data:image/png,x' } ] ],
	[
		'a bound image',
		[
			OLD,
			{
				...NEW,
				metadata: { bindings: { url: { source: 'core/post-meta' } } },
			},
		],
	],
];

describe( 'Before/After from two Image blocks', () => {
	const { isMultiBlock, isMatch, transform } = from( 'core/image' );

	it( 'makes one comparison, the first image before', () => {
		expect( isMultiBlock ).toBe( true );
		expect( isMatch( [ OLD, NEW ] ) ).toBe( true );
		const { name, attributes } = transform( [ OLD, NEW ] );
		expect( name ).toBe( 'gslider-blocks/before-after' );
		expect( Object.keys( attributes ) ).toEqual( [ 'items' ] );
		const [ item, ...others ] = attributes.items;
		expect( others ).toEqual( [] );
		expect( item ).toEqual(
			completeItem( {
				id: item.id,
				beforeId: 7,
				beforeUrl: url( 'old' ),
				beforeAlt: 'Old kitchen',
				afterId: 9,
				afterUrl: url( 'new' ),
				afterAlt: '',
			} )
		);
		expect( item.id ).toMatch( /^[a-z\d]+$/ );
	} );

	it.each( [ undefined, 0, -3, 2.5, '7' ] )(
		'stores 0 for the attachment ID %p',
		( id ) => {
			const [ item ] = transform( [ { ...OLD, id }, NEW ] ).attributes
				.items;
			expect( [ item.beforeId, item.afterId ] ).toEqual( [ 0, 9 ] );
		}
	);

	it.each( REFUSED )( 'refuses %s', ( name, images ) => {
		expect( isMatch( images ) ).toBe( false );
	} );
} );

describe( 'Before/After from a Gallery', () => {
	const { isMatch, transform } = from( 'core/gallery' );
	const gallery = ( images ) => ( {
		innerBlocks: images.map( ( attributes ) => ( {
			name: 'core/image',
			attributes,
		} ) ),
	} );

	it( 'takes the two images and the anchor', () => {
		const block = gallery( [ OLD, NEW ] );
		expect( isMatch( {}, block ) ).toBe( true );
		const { attributes } = transform(
			{ anchor: 'kitchen' },
			block.innerBlocks
		);
		expect( attributes.globalID ).toBe( 'kitchen' );
		expect( attributes.items ).toHaveLength( 1 );
		expect( attributes.items[ 0 ] ).toMatchObject( {
			beforeUrl: url( 'old' ),
			afterUrl: url( 'new' ),
		} );
	} );

	it.each( REFUSED )( 'refuses %s', ( name, images ) => {
		expect( isMatch( {}, gallery( images ) ) ).toBe( false );
	} );

	it( 'refuses images from a query, another block, and no block', () => {
		const block = gallery( [ OLD, NEW ] );
		expect( isMatch( { dynamicContent: {} }, block ) ).toBe( false );
		block.innerBlocks[ 1 ].name = 'core/video';
		expect( isMatch( {}, block ) ).toBe( false );
		expect( isMatch( {} ) ).toBe( false );
	} );
} );

describe( 'Before/After back to Image blocks', () => {
	const { items } = from( 'core/image' ).transform( [ OLD, NEW ] ).attributes;
	const [ item ] = items;

	it.each( [ false, true ] )(
		'gives the before image first, with swapSides %p',
		( swapSides ) => {
			expect( back.isMatch( { items, swapSides } ) ).toBe( true );
			expect( back.transform( { items, swapSides } ) ).toEqual( [
				{ name: 'core/image', attributes: OLD },
				{ name: 'core/image', attributes: NEW },
			] );
		}
	);

	it( 'leaves the ID out without an attachment, and shows what was typed', () => {
		const [ block ] = back.transform( {
			items: [
				{
					...item,
					beforeId: 0,
					beforeUrl: `${ url( 'a' ) }?x=1&amp;y=2`,
					beforeAlt: 'Salt &amp; pepper',
				},
			],
		} );
		expect( block.attributes ).toEqual( {
			url: `${ url( 'a' ) }?x=1&y=2`,
			alt: 'Salt & pepper',
		} );
	} );

	it.each( [
		[ 'no comparison', [] ],
		[ 'two comparisons', [ item, item ] ],
		[ 'one image', [ { ...item, afterUrl: '' } ] ],
		[ 'an eyebrow', [ { ...item, eyebrow: '2026' } ] ],
		[ 'a title', [ { ...item, title: 'Kitchen' } ] ],
		[ 'a text', [ { ...item, textHtml: '<em>Six weeks</em>' } ] ],
		[ 'a detail', [ { ...item, details: [ { label: 'Time' } ] } ] ],
		[ 'a button', [ { ...item, buttonText: 'Book' } ] ],
	] )( 'refuses %s', ( name, refused ) => {
		expect( back.isMatch( { items: refused } ) ).toBe( false );
	} );

	it( 'drops a caption, and refuses to lose a middle image that shows', () => {
		const withMore = [
			{ ...item, middleUrl: url( 'mid' ), textHtml: ' ' },
		];
		const captioned = [ { ...item, captionHtml: 'In May' } ];
		expect( back.isMatch( { items: captioned } ) ).toBe( true );
		expect( back.isMatch( { items: withMore } ) ).toBe( true );
		expect(
			back.isMatch( { items: withMore, compareType: 'three' } )
		).toBe( false );
	} );
} );
