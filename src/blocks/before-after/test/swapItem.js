/**
 * Internal dependencies
 */
import attributes from '../attributes';
import { setAlt, swapItem } from '../items';

const item = {
	id: 'k3v9x2pq',
	beforeId: 12,
	beforeUrl: 'https://example.com/old.jpg',
	beforeAlt: 'Old',
	afterId: 0,
	afterUrl: 'https://example.com/new.jpg',
	afterAlt: '',
};

it( 'exchanges the images with everything that belongs to them', () => {
	expect( swapItem( item ) ).toEqual( {
		id: 'k3v9x2pq',
		beforeId: 0,
		beforeUrl: 'https://example.com/new.jpg',
		beforeAlt: '',
		afterId: 12,
		afterUrl: 'https://example.com/old.jpg',
		afterAlt: 'Old',
	} );
} );

it( 'takes along a key that is added later, also when only one image has it', () => {
	expect(
		swapItem( { beforeFocus: { x: 1, y: 2 }, afterCredit: 'Ann' } )
	).toEqual( { afterFocus: { x: 1, y: 2 }, beforeCredit: 'Ann' } );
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
