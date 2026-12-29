/**
 * The categories of the cases, and the buttons that show the cases of one.
 */
import { categoriesOf, typedCategories } from '../categories';
import { startCategoryFilter } from '../categoryFilter';
import { completeItem, setCategories } from '../items';

const button = ( category, isPressed = false ) =>
	`<button type="button" aria-pressed="${ isPressed }" data-category="${ category }">x<span>1</span></button>`;

const MARKUP = `
	<div class="gslider-before-after-filter" hidden>
		${ button( '', true ) }${ button( 'coast' ) }${ button( 'city' ) }
	</div>
	<p class="gslider-before-after-filter-status" data-text="{shown} of {total} cases shown"></p>
	<div class="gslider-before-after-cases">
		<div class="gslider-before-after-case" data-categories="coast"></div>
		<div class="gslider-before-after-case" data-categories="city coast"></div>
		<div class="gslider-before-after-case" data-categories="city-hall"></div>
		<div class="gslider-before-after-case"></div>
	</div>`;

let wrapper;
let stop;
const all = ( selector ) => [ ...wrapper.querySelectorAll( selector ) ];
const pressed = () =>
	all( 'button' ).map( ( one ) => one.getAttribute( 'aria-pressed' ) );
const shown = () =>
	all( '.gslider-before-after-case' ).map( ( { hidden } ) => ! hidden );
const status = () =>
	wrapper.querySelector( '.gslider-before-after-filter-status' );

beforeEach( () => {
	wrapper = document.createElement( 'div' );
	wrapper.innerHTML = MARKUP;
	stop = startCategoryFilter( wrapper );
} );

it( 'shows the row, every case and no message at the start', () => {
	expect( wrapper.firstElementChild.hidden ).toBe( false );
	expect( pressed() ).toEqual( [ 'true', 'false', 'false' ] );
	expect( shown() ).toEqual( [ true, true, true, true ] );
	expect( status().textContent ).toBe( '' );
} );

it( 'shows the cases of the pressed category, and all with the first button', () => {
	const [ first, coast, city ] = all( 'button' );
	coast.click();
	expect( pressed() ).toEqual( [ 'false', 'true', 'false' ] );
	expect( shown() ).toEqual( [ true, true, false, false ] );
	expect( status().textContent ).toBe( '2 of 4 cases shown' );

	// A click on the number is one on its button.
	city.querySelector( 'span' ).click();
	expect( pressed() ).toEqual( [ 'false', 'false', 'true' ] );
	expect( shown() ).toEqual( [ false, true, false, false ] );
	expect( status().textContent ).toBe( '1 of 4 cases shown' );

	first.click();
	expect( pressed() ).toEqual( [ 'true', 'false', 'false' ] );
	expect( shown() ).toEqual( [ true, true, true, true ] );
	expect( status().textContent ).toBe( '4 of 4 cases shown' );
} );

it( 'brings a button that the row cuts into view, by a key and by a click', () => {
	const row = wrapper.firstElementChild;
	const [ first, coast, city ] = all( 'button' );
	const place = ( element, left, right ) => {
		element.getBoundingClientRect = () => ( { left, right } );
	};
	place( row, 0, 100 );
	place( first, -30, 20 );
	place( coast, 30, 90 );
	place( city, 95, 150 );
	city.click();
	expect( row.scrollLeft ).toBe( 50 );
	coast.click();
	expect( row.scrollLeft ).toBe( 50 );

	const focus = ( element, isByKey ) => {
		element.matches = () => isByKey;
		element.dispatchEvent(
			new window.FocusEvent( 'focusin', { bubbles: true } )
		);
	};
	// A press gives the focus too, before its click.
	focus( first, false );
	expect( row.scrollLeft ).toBe( 50 );
	focus( first, true );
	expect( row.scrollLeft ).toBe( 20 );
	stop();
	focus( city, true );
	expect( row.scrollLeft ).toBe( 20 );
} );

it( 'writes the message as text, and changes nothing between the buttons', () => {
	status().dataset.text = '<b>{shown}</b>';
	wrapper.firstElementChild.click();
	expect( status().textContent ).toBe( '' );
	all( 'button' )[ 1 ].click();
	expect( status().textContent ).toBe( '<b>2</b>' );
	expect( status().children ).toHaveLength( 0 );
} );

it( 'does nothing without a row, and after it stopped', () => {
	stop();
	all( 'button' )[ 1 ].click();
	expect( shown() ).toEqual( [ true, true, true, true ] );
	wrapper.firstElementChild.remove();
	expect( startCategoryFilter( wrapper ) ).toBeUndefined();
} );

it( 'reads names with commas between them, each once', () => {
	expect( typedCategories( ' Coast ,, City,Coast, ' ) ).toEqual( [
		'Coast',
		'City',
	] );
	expect( typedCategories( ' , ' ) ).toEqual( [] );
} );

it( 'stores the names of one case so that an author can save them', () => {
	const items = [ completeItem( { id: 'a' } ), completeItem( { id: 'b' } ) ];
	expect( setCategories( items, [ 'R&D', '<b>' ], 1 ) ).toEqual( [
		items[ 0 ],
		{ ...items[ 1 ], categories: [ 'R&D', '&lt;b>' ] },
	] );
} );

it.each( [ [ undefined ], [ 'Coast' ], [ { 0: 'Coast' } ], [ 7 ] ] )(
	'has no category in a value that is no list: %j',
	( categories ) => {
		expect( completeItem( { categories } ).categories ).toEqual( [] );
	}
);

it( 'counts two spellings as one category, under the first one', () => {
	const items = [
		[ 'Coast', 'Old  Town' ],
		[ 'coast', 'COAST', '', '!', null ],
		[ 'old-town', '\u09a2\u09be\u0995\u09be', 'Caf\u00e9' ],
		[ 'cafe', '\u09a2\u09be\u0995\u09be' ],
		[],
	].map( ( categories ) => completeItem( { categories } ) );
	expect( categoriesOf( items ) ).toEqual( [
		{ name: 'Coast', count: 2 },
		{ name: 'Old  Town', count: 2 },
		{ name: '\u09a2\u09be\u0995\u09be', count: 2 },
		{ name: 'Caf\u00e9', count: 2 },
	] );
} );

it( 'tells long names apart by their end, as the page does', () => {
	const start =
		'\u09b0\u09be\u09a8\u09cd\u09a8\u09be\u0998\u09b0 \u0993 \u0996\u09be\u09ac\u09be\u09b0 \u0998\u09b0\u09c7\u09b0 \u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 ';
	const long = 'Caf\u00e9 '.repeat( 50 );
	const [ first, second ] = [
		'\u09a8\u09a4\u09c1\u09a8',
		'\u09b8\u0982\u09b8\u09cd\u0995\u09be\u09b0',
	].map( ( end ) => start + end );
	const items = [
		[ first, long + 'A' ],
		[ second, long + 'B', "Don't" ],
		[
			first.replaceAll( ' ', '  ' ) + '!',
			'CAFE-'.repeat( 50 ) + 'a',
			'don\u2019t',
		],
	].map( ( categories ) => completeItem( { categories } ) );
	expect( categoriesOf( items ) ).toEqual( [
		{ name: first, count: 2 },
		{ name: long + 'A', count: 2 },
		{ name: second, count: 1 },
		{ name: long + 'B', count: 1 },
		{ name: "Don't", count: 2 },
	] );
} );
