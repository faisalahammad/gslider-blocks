/**
 * Internal dependencies
 */
import hasKeyboardControls from '../keyboardControls';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

let next;
let bullet;
let swiper;

beforeEach( () => {
	document.body.innerHTML =
		'<div class="next" tabindex="0"></div><span class="bullet" tabindex="0"></span>';
	next = document.querySelector( '.next' );
	bullet = document.querySelector( '.bullet' );
	// jsdom has no layout. `hidden` stands for display: none.
	[ next, bullet ].forEach( ( element ) => {
		element.getClientRects = () => ( element.hidden ? [] : [ {} ] );
		element.hidden = true;
	} );
	swiper = {
		navigation: { nextEl: next, prevEl: null },
		pagination: { bullets: [ bullet ] },
		params: { pagination: { type: 'bullets', clickable: true } },
	};
} );

describe( 'hasKeyboardControls', () => {
	it( 'is false when nothing is displayed', () => {
		expect( hasKeyboardControls( swiper ) ).toBe( false );
		expect( hasKeyboardControls( { params: {} } ) ).toBe( false );
	} );

	it( 'finds one displayed arrow, alone or in a list', () => {
		next.hidden = false;
		expect( hasKeyboardControls( swiper ) ).toBe( true );
		swiper.navigation = { nextEl: [ next ], prevEl: [] };
		expect( hasKeyboardControls( swiper ) ).toBe( true );
	} );

	it( 'leaves out an arrow that the keyboard cannot use', () => {
		next.hidden = false;
		// As Swiper does for an arrow that is disabled or locked.
		next.setAttribute( 'tabindex', '-1' );
		expect( hasKeyboardControls( swiper ) ).toBe( false );
		next.setAttribute( 'tabindex', '0' );
		next.style.visibility = 'hidden';
		expect( hasKeyboardControls( swiper ) ).toBe( false );
	} );

	it( 'finds displayed bullets, only when they can be clicked', () => {
		bullet.hidden = false;
		expect( hasKeyboardControls( swiper ) ).toBe( true );
		swiper.params.pagination.clickable = false;
		expect( hasKeyboardControls( swiper ) ).toBe( false );
	} );

	it.each( [ 'progressbar', 'fraction' ] )(
		'does not count a %s',
		( type ) => {
			bullet.hidden = false;
			swiper.params.pagination.type = type;
			expect( hasKeyboardControls( swiper ) ).toBe( false );
		}
	);

	it( 'finds the bullets of an older Swiper', () => {
		bullet.hidden = false;
		swiper.pagination.bullets = olderSwiperList( [ bullet ] );
		expect( hasKeyboardControls( swiper ) ).toBe( true );
	} );
} );
