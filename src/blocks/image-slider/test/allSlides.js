/**
 * Internal dependencies
 */
import initAllSlides from '../allSlides';
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';

let el;
let swiper;
let reachAll;

const link = ( name ) => document.getElementById( name );

const press = ( target, options = {} ) => {
	const event = new window.KeyboardEvent( 'keydown', {
		key: 'Tab',
		bubbles: true,
		cancelable: true,
		...options,
	} );
	target.dispatchEvent( event );
	return event;
};

const nextFrame = () =>
	new Promise( ( resolve ) => window.requestAnimationFrame( resolve ) );

// A loop that starts with the third image: b and c are links of one slide.
beforeEach( () => {
	document.body.innerHTML = `<button id="before"></button><div class="swiper">
		<div class="swiper-slide" data-swiper-slide-index="2"><a id="d" href="#d">d</a></div>
		<div class="swiper-slide" data-swiper-slide-index="0"><a id="a" href="#a">a</a></div>
		<div class="swiper-slide" data-swiper-slide-index="1"><a id="b" href="#b">b</a><a id="c" href="#c">c</a><a id="x" href="#x" tabindex="-1">x</a></div>
	</div><button id="after"></button>`;
	el = document.querySelector( '.swiper' );
	el.getBoundingClientRect = () => ( {
		left: 0,
		right: 100,
		top: 0,
		bottom: 100,
	} );
	const slides = [ ...el.children ];
	slides.forEach( ( slide, index ) => {
		slide.getBoundingClientRect = () => ( {
			left: index * 60,
			right: index * 60 + 60,
			top: 0,
			bottom: 100,
		} );
	} );
	el.querySelectorAll( 'a' ).forEach( ( element ) => {
		element.getClientRects = () => [ {} ];
		// jsdom does not know :focus-visible.
		element.matches = () => true;
	} );
	swiper = {
		el,
		slides,
		params: { loop: true },
		getSlideIndexWhenGrid: ( index ) => index,
		slideTo: jest.fn(),
		slideToLoop: jest.fn(),
	};
	el.swiper = swiper;
	reachAll = jest.fn( () => true );
	initAllSlides( el, reachAll );
} );

describe( 'a slider without controls for the keyboard', () => {
	it( 'goes through the links of a loop in the order of the images', () => {
		link( 'a' ).focus();
		const forwards = [ 'b', 'c', 'd' ];
		forwards.forEach( ( name ) => {
			expect( press( document.activeElement ).defaultPrevented ).toBe(
				true
			);
			expect( document.activeElement.id ).toBe( name );
		} );
		[ 'c', 'b', 'a' ].forEach( ( name ) => {
			press( document.activeElement, { shiftKey: true } );
			expect( document.activeElement.id ).toBe( name );
		} );
	} );

	it( 'lets the focus out after the last link', async () => {
		link( 'd' ).focus();
		expect( press( link( 'd' ) ).defaultPrevented ).toBe( false );
		// The browser would go on with the slide that follows in the page.
		expect( el.querySelectorAll( '[inert]' ) ).toHaveLength( 2 );
		await new Promise( ( resolve ) => setTimeout( resolve ) );
		expect( el.querySelectorAll( '[inert]' ) ).toHaveLength( 0 );
	} );

	it( 'starts with the first image, or the last one backwards', () => {
		link( 'before' ).focus();
		press( link( 'before' ) );
		link( 'd' ).focus();
		expect( document.activeElement.id ).toBe( 'a' );

		link( 'after' ).focus();
		press( link( 'after' ), { shiftKey: true } );
		link( 'c' ).focus();
		expect( document.activeElement.id ).toBe( 'd' );
	} );

	it( 'leaves focus alone that did not come with Tab', () => {
		press( link( 'before' ) );
		press( link( 'before' ), { key: 'Escape' } );
		link( 'b' ).focus();
		expect( document.activeElement.id ).toBe( 'b' );
	} );

	it( 'moves a slide that is partly out of view into view', async () => {
		link( 'd' ).focus();
		await nextFrame();
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();
		link( 'a' ).focus();
		await nextFrame();
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 0, 0 );

		swiper.params.loop = false;
		link( 'b' ).focus();
		await nextFrame();
		expect( swiper.slideTo ).toHaveBeenCalledWith( 2, 0 );
	} );

	it( 'moves to the slide also when a slide change is running', async () => {
		swiper.animating = true;
		link( 'd' ).focus();
		await nextFrame();
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 2, 0 );
	} );

	it( 'moves back when Swiper goes to the slide of the first focus a frame later', async () => {
		// The browser enters at d, which a centred loop puts before a.
		press( document.getElementById( 'before' ) );
		link( 'd' ).focus();
		expect( document.activeElement.id ).toBe( 'a' );
		const frame = el.getBoundingClientRect();
		const outside = { ...frame, left: 100, right: 200 };
		link( 'a' ).parentElement.getBoundingClientRect = () => frame;
		await nextFrame();
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();
		link( 'a' ).parentElement.getBoundingClientRect = () => outside;
		await nextFrame();
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 0, 0 );
	} );

	it( 'gives the focus back when the loop moves the slide', async () => {
		swiper.slideToLoop.mockImplementation( () =>
			el.prepend( link( 'b' ).parentElement )
		);
		link( 'b' ).focus();
		await nextFrame();
		expect( document.activeElement.id ).toBe( 'b' );
	} );

	it( 'does not move for a click', async () => {
		link( 'b' ).matches = () => false;
		link( 'b' ).focus();
		await nextFrame();
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();
	} );

	it( 'leaves the order of the page without a loop', () => {
		swiper.params.loop = false;
		link( 'a' ).focus();
		expect( press( link( 'a' ) ).defaultPrevented ).toBe( false );
	} );

	it( 'does nothing while there are arrows or bullets', async () => {
		reachAll.mockReturnValue( false );
		link( 'a' ).focus();
		expect( press( link( 'a' ) ).defaultPrevented ).toBe( false );
		await nextFrame();
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();
	} );

	it( 'goes through the links with an older Swiper', () => {
		swiper.slides = olderSwiperList( swiper.slides );
		delete swiper.getSlideIndexWhenGrid;
		link( 'a' ).focus();
		[ 'b', 'c', 'd' ].forEach( ( name ) => {
			press( document.activeElement );
			expect( document.activeElement ).toBe( link( name ) );
		} );
	} );
} );
