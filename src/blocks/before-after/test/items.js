/**
 * How the list of comparisons changes.
 */
import {
	addItem,
	completeItem,
	duplicateItem,
	moveItem,
	removeItem,
	reorderItems,
	setText,
	setVideo,
} from '../items';

/** `more` stands for a key of a later version. */
const ITEMS = [ 'a', 'b', 'c' ].map( ( id ) => ( { id, more: `${ id }1` } ) );
const idsOf = ( items ) => items.map( ( { id } ) => id ).join( '' );

it( 'adds an empty comparison at the end', () => {
	const added = addItem( ITEMS );
	expect( added.slice( 0, 3 ) ).toEqual( ITEMS );
	const { id } = added[ 3 ];
	expect( id ).toMatch( /^[a-z0-9]{8}$/ );
	expect( added[ 3 ] ).toEqual( { ...completeItem(), id } );
	// The first one is on the canvas before it is stored.
	const both = addItem( [] );
	expect( both ).toHaveLength( 2 );
	expect( both[ 0 ].id ).not.toBe( both[ 1 ].id );
} );

it( 'puts a copy with an ID of its own after the comparison', () => {
	const copied = duplicateItem( ITEMS, 1 );
	const { id } = copied[ 2 ];
	expect( id ).toMatch( /^[a-z0-9]{8}$/ );
	expect( copied ).toEqual( [
		...ITEMS.slice( 0, 2 ),
		{ id, more: 'b1' },
		ITEMS[ 2 ],
	] );
} );

it( 'removes a comparison, and never the last one', () => {
	expect( removeItem( ITEMS, 1 ) ).toEqual( [ ITEMS[ 0 ], ITEMS[ 2 ] ] );
	expect( removeItem( ITEMS, 3 ) ).toBe( ITEMS );
	const only = [ ITEMS[ 0 ] ];
	expect( removeItem( only, 0 ) ).toBe( only );
} );

it( 'moves a comparison, and not past an end', () => {
	expect( idsOf( moveItem( ITEMS, 0, 1 ) ) ).toBe( 'bac' );
	expect( idsOf( moveItem( ITEMS, 0, 2 ) ) ).toBe( 'bca' );
	expect( idsOf( moveItem( ITEMS, 2, 0 ) ) ).toBe( 'cab' );
	expect( moveItem( ITEMS, 0, 2 )[ 2 ] ).toBe( ITEMS[ 0 ] );
	expect( moveItem( ITEMS, 0, -1 ) ).toBe( ITEMS );
	expect( moveItem( ITEMS, 2, 3 ) ).toBe( ITEMS );
} );

it( 'takes an order only with each place in it once', () => {
	expect( idsOf( reorderItems( ITEMS, [ '3', '1', '2' ] ) ) ).toBe( 'cab' );
	expect( reorderItems( ITEMS, [ '3', '1' ] ) ).toBe( ITEMS );
	expect( reorderItems( ITEMS, [ '3', '1', '1' ] ) ).toBe( ITEMS );
} );

it( 'changes the comparison it is told, and keeps the others', () => {
	const changed = setText( ITEMS, 'title', 'New', 1 );
	expect( setVideo( ITEMS, 'after', 'a.mp4', 1 ) ).toMatchObject( [
		ITEMS[ 0 ],
		{ ...ITEMS[ 1 ], afterVideoUrl: 'a.mp4' },
		ITEMS[ 2 ],
	] );
	expect( changed[ 1 ] ).toMatchObject( {
		id: 'b',
		more: 'b1',
		title: 'New',
	} );
	expect( [ changed[ 0 ], changed[ 2 ] ] ).toEqual( [
		ITEMS[ 0 ],
		ITEMS[ 2 ],
	] );
} );
