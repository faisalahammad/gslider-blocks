/**
 * Internal dependencies
 */
import attributes from '../attributes';
import {
	CENTER,
	completeItem,
	setAlt,
	setFocus,
	setImage,
	swapItem,
} from '../items';

/** The keys of the middle image in a comparison of two images. */
const NO_MIDDLE = {
	middleId: 0,
	middleUrl: '',
	middleAlt: '',
	middleFocus: CENTER,
	middleCredit: '',
};

const item = {
	id: 'k3v9x2pq',
	beforeId: 12,
	beforeUrl: 'https://example.com/old.jpg',
	beforeAlt: 'Old',
	beforeFocus: CENTER,
	beforeCredit: 'City archive',
	beforeVideoUrl: '',
	...NO_MIDDLE,
	afterId: 0,
	afterUrl: 'https://example.com/new.jpg',
	afterAlt: '',
	afterFocus: CENTER,
	afterCredit: 'Ann',
	afterVideoUrl: '',
	captionHtml: 'A <b>street</b>',
	eyebrow: 'Dental care',
	title: 'Whitening',
	textHtml: 'Two <b>visits</b>',
	details: [ { label: 'Duration', value: '2 weeks' } ],
	buttonText: 'Book',
	buttonUrl: '/book',
	buttonNewTab: true,
	buttonNofollow: false,
	buttonSponsored: true,
	categories: [],
};

it( 'exchanges the images with everything that belongs to them, and leaves the content of the case', () => {
	expect( swapItem( item ) ).toEqual( {
		...item,
		id: 'k3v9x2pq',
		beforeId: 0,
		beforeUrl: 'https://example.com/new.jpg',
		beforeAlt: '',
		beforeFocus: CENTER,
		beforeCredit: 'Ann',
		beforeVideoUrl: '',
		...NO_MIDDLE,
		afterId: 12,
		afterUrl: 'https://example.com/old.jpg',
		afterAlt: 'Old',
		afterFocus: CENTER,
		afterCredit: 'City archive',
		afterVideoUrl: '',
		captionHtml: 'A <b>street</b>',
	} );
} );

it( 'takes along a key that is added later, also when only one image has it', () => {
	expect(
		swapItem( { beforeFocus: { x: 1, y: 2 }, afterLater: 'Ann' } )
	).toEqual( { afterFocus: { x: 1, y: 2 }, beforeLater: 'Ann' } );
} );

it( 'keeps the middle image in the middle', () => {
	const middle = { middleId: 9, middleAlt: 'Half', middleCredit: 'Bo' };
	expect( swapItem( { ...item, ...middle } ) ).toMatchObject( middle );
} );

it( 'leaves every other key', () => {
	const other = { id: 'before', title: 'after', aftermath: 1, before: 2 };
	expect( swapItem( other ) ).toEqual( other );
} );

it( 'gives the first item back the second time', () => {
	expect( swapItem( swapItem( item ) ) ).toEqual( item );
} );

it( 'stores only keys the attribute declares', () => {
	const declared = Object.keys( attributes.items.items.properties ).sort();
	expect( Object.keys( swapItem( item ) ).sort() ).toEqual( declared );
} );

it( 'describes one image and leaves the rest', () => {
	const second = { id: 'second' };
	expect( setAlt( [ item, second ], 'after', 'New' ) ).toEqual( [
		{ ...item, afterAlt: 'New' },
		second,
	] );
} );

it( 'keeps a part of one image in view, and forgets it with the image', () => {
	const [ focused ] = setFocus( [ item ], 'before', { x: 10, y: 90 } );
	expect( focused ).toEqual( { ...item, beforeFocus: { x: 10, y: 90 } } );
	expect( swapItem( focused ).afterFocus ).toEqual( { x: 10, y: 90 } );
	expect(
		setImage( [ focused ], 'after', 'b.jpg', null )[ 0 ].beforeFocus
	).toEqual( { x: 10, y: 90 } );
	expect(
		setImage( [ focused ], 'before', 'b.jpg', null )[ 0 ].beforeFocus
	).toEqual( CENTER );
} );

it.each( [
	[
		{ x: 30, y: 70 },
		{ x: 30, y: 70 },
	],
	[
		{ x: '30', y: 33.6 },
		{ x: 30, y: 34 },
	],
	[
		{ x: -5, y: 400 },
		{ x: 0, y: 100 },
	],
	[
		{ x: 0, y: 0 },
		{ x: 0, y: 0 },
	],
	[ { x: 30 }, CENTER ],
	[ { x: 'left', y: 10 }, CENTER ],
	[ { x: '', y: 10 }, CENTER ],
	[ { x: null, y: 10 }, CENTER ],
	[ { x: '0x1A', y: 10 }, CENTER ],
	[ [ 30, 70 ], CENTER ],
	[ '30% 70%', CENTER ],
	[ undefined, CENTER ],
] )( 'reads the focus point %j as %j', ( beforeFocus, expected ) => {
	expect( completeItem( { beforeFocus } ).beforeFocus ).toEqual( expected );
} );
