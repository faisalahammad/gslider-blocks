/**
 * Internal dependencies
 */
import splitText, { unitFor } from '../splitText';

const element = ( text ) => {
	const box = document.createElement( 'p' );
	box.textContent = text;
	document.body.replaceChildren( box );
	return box;
};

describe( 'splitText', () => {
	const { offsetTop, offsetHeight } = Object.getOwnPropertyDescriptors(
		window.HTMLElement.prototype
	);

	// What begins after the eighth letter is on a second line.
	beforeEach( () => {
		Object.defineProperties( window.HTMLElement.prototype, {
			offsetHeight: { configurable: true, get: () => 20 },
			offsetTop: {
				configurable: true,
				get() {
					let before = 0;
					let node = this.previousSibling;
					for ( ; node; node = node.previousSibling ) {
						before += node.textContent.length;
					}
					return before < 8 ? 0 : 20;
				},
			},
		} );
	} );
	afterEach( () => {
		Object.defineProperties( window.HTMLElement.prototype, {
			offsetTop,
			offsetHeight,
		} );
	} );

	it.each( [
		[ 'line', [ 'one two', 'six ten' ] ],
		[ 'word', [ 'one', 'two', 'six', 'ten' ] ],
		[ 'letter', [ ...'onetwosixten' ] ],
	] )( 'takes the text apart by %s and puts it back', ( unit, expected ) => {
		const box = element( 'one two   six ten' );
		const { count, restore } = splitText( box, unit );
		const parts = [ ...box.querySelectorAll( '.gslider-text-part' ) ];

		expect( parts.map( ( part ) => part.textContent ) ).toEqual( expected );
		expect( count ).toBe( expected.length );
		expect( box.querySelectorAll( '.gslider-text-line' ) ).toHaveLength(
			2
		);
		expect( box.textContent ).toBe( 'one two six ten' );
		expect( box.firstChild.getAttribute( 'aria-label' ) ).toBe(
			'one two   six ten'
		);
		restore();
		expect( box.innerHTML ).toBe( 'one two   six ten' );
	} );

	it( 'counts the letters from the middle of their own line', () => {
		const box = element( 'one two six' );
		splitText( box, 'letter' );
		expect(
			[ ...box.querySelectorAll( '.gslider-text-part' ) ].map( ( part ) =>
				Number( part.style.getPropertyValue( '--from-middle' ) )
			)
		).toEqual( [ -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, -1, 0, 1 ] );
	} );

	it( 'moves whole words where each letter would become a capital', () => {
		const box = element( 'one two' );
		box.style.textTransform = 'capitalize';
		expect( splitText( box, 'letter' ).count ).toBe( 2 );
	} );

	it( 'keeps a text that changed in the meantime', () => {
		const box = element( 'one two' );
		const { restore } = splitText( box, 'word' );
		box.textContent = 'new';
		restore();
		expect( box.textContent ).toBe( 'new' );
	} );

	it.each( [ '', '   ', 'a'.repeat( 501 ) ] )(
		'leaves a text whole that is empty or very long',
		( text ) => {
			expect( splitText( element( text ), 'word' ) ).toBeNull();
		}
	);
} );

describe( 'unitFor', () => {
	it.each( [
		[ 'Übergrößen, 日本 Κόσμος 12!', 'letter', 'letter' ],
		[ 'পুরোনো শহর', 'letter', 'word' ],
		[ 'مدينة قديمة', 'letter', 'word' ],
		[ 'مدينة New York', 'word', 'line' ],
		[ 'a'.repeat( 121 ), 'letter', 'word' ],
		[ 'one', 'line', 'line' ],
	] )( 'moves %s asked by %s by %s', ( text, unit, expected ) => {
		expect( unitFor( text, unit ) ).toBe( expected );
	} );
} );
