/**
 * Internal dependencies
 */
import { columnOf, rowsInView } from '../gridColumns';
import { keepRowsHeight } from '../rowsHeight';

describe( 'the columns of a slider with rows', () => {
	it.each( [
		[ undefined, 1, 5 ],
		[ {}, 1, 5 ],
		[ { grid: { rows: 1 } }, 1, 5 ],
		[ { grid: { rows: 2 } }, 2, 2 ],
		[ { grid: { rows: 3 } }, 3, 1 ],
	] )( '%j', ( params, rows, column ) => {
		expect( rowsInView( { params } ) ).toBe( rows );
		expect( columnOf( { params }, 5 ) ).toBe( column );
	} );
} );

describe( 'keepRowsHeight()', () => {
	let element;
	let swiper;
	let listeners;
	let slideHeight;

	beforeEach( () => {
		slideHeight = 100;
		listeners = {};
		document.body.innerHTML =
			'<div class="swiper"><div class="swiper-wrapper"><div class="swiper-slide"><img alt=""></div><div class="swiper-slide"><img alt=""></div></div></div>';
		element = document.querySelector( '.swiper' );
		element.querySelectorAll( '.swiper-slide' ).forEach( ( slide ) =>
			Object.defineProperty( slide, 'offsetHeight', {
				get: () => slideHeight,
			} )
		);
		const [ loaded, pending ] = element.querySelectorAll( 'img' );
		Object.defineProperty( loaded, 'complete', { value: true } );
		Object.defineProperty( pending, 'complete', { value: false } );
		swiper = {
			params: { grid: { rows: 2 }, spaceBetween: 10 },
			update: jest.fn(),
			on: ( event, listener ) => ( listeners[ event ] = listener ),
		};
	} );

	it( 'sizes the slider for its rows at once', () => {
		keepRowsHeight( element, swiper );
		expect( element.style.height ).toBe( '210px' );
		expect( swiper.update ).toHaveBeenCalledTimes( 1 );
	} );

	it.each( [
		[ 'the slider', () => listeners.resize() ],
		[ 'the window', () => window.dispatchEvent( new Event( 'resize' ) ) ],
	] )( 'follows %s', ( name, change ) => {
		keepRowsHeight( element, swiper );
		change();
		expect( swiper.update ).toHaveBeenCalledTimes( 1 );
		slideHeight = 150;
		change();
		expect( element.style.height ).toBe( '310px' );
	} );

	it( 'measures again when an image loads', () => {
		keepRowsHeight( element, swiper );
		slideHeight = 150;
		element
			.querySelectorAll( 'img' )[ 1 ]
			.dispatchEvent( new Event( 'load' ) );
		expect( element.style.height ).toBe( '310px' );
	} );

	it( 'gives the height back to the slides with one row', () => {
		keepRowsHeight( element, swiper );
		swiper.params.grid.rows = 1;
		listeners.resize();
		expect( element.style.height ).toBe( '' );
	} );

	it( 'stops with the slider', () => {
		const remove = jest.spyOn( window, 'removeEventListener' );
		keepRowsHeight( element, swiper );
		swiper.destroyed = true;
		listeners.destroy();
		slideHeight = 150;
		listeners.resize();
		expect( element.style.height ).toBe( '210px' );
		expect( remove ).toHaveBeenCalledWith(
			'resize',
			expect.any( Function )
		);
	} );
} );
