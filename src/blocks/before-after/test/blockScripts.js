/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import path from 'path';

/**
 * Internal dependencies
 */
import initCarousels from '@Carousel/view';
import { arrowOffset } from '../arrowOffset';
import metadata from '../block.json';
import { comparisonsOf } from '../cases';

jest.mock( '@Carousel/view', () => ( {
	__esModule: true,
	default: jest.fn(),
} ) );

// On a page, CarouselAssets.php loads Swiper for the carousel of cases.
describe( 'scripts and styles of the block', () => {
	it( 'has Swiper in the editor only', () => {
		expect( metadata ).toMatchObject( {
			editorScript: [ 'file:./index.js', 'gslider-blocks-swiper-script' ],
			editorStyle: [ 'file:./index.css', 'gslider-blocks-swiper-style' ],
			viewScript: 'file:./view.js',
			style: 'file:./style-index.css',
		} );
	} );

	it( 'starts carousels in a script of their own', () => {
		const imports = ( file ) =>
			readFileSync( path.join( __dirname, '..', file ), 'utf8' ).includes(
				"from '@Carousel/view'"
			);
		expect( imports( 'carousel.ts' ) ).toBe( true );
		expect( imports( 'view.ts' ) ).toBe( false );
	} );
} );

/**
 * Puts a carousel of cases on the page.
 *
 * @param {string} inside Markup in the frame of each case.
 * @return {HTMLElement} The wrapper.
 */
const addCarousel = ( inside = '' ) => {
	const slide = `<div class="swiper-slide gslider-before-after-case">
		<div class="gslider-before-after-frame">${ inside }</div></div>`;
	document.body.innerHTML = `
		<div class="gslider-before-after-wrapper is-cases-carousel center">
			<div class="swiper"><div class="swiper-wrapper">${ slide }${ slide }</div></div>
			<div class="swiper-button-prev"></div>
		</div>`;
	return document.body.firstElementChild;
};

describe( 'the carousel of cases', () => {
	it( 'is one comparison for each slide', () => {
		const wrapper = addCarousel();
		expect( comparisonsOf( wrapper ) ).toEqual( [
			...wrapper.querySelectorAll( '.swiper-slide' ),
		] );
	} );

	it( 'hides the pause buttons of the dividers from the start-up of the slider', () => {
		addCarousel( '<button class="gslider-play-pause"></button>' );
		const buttons = () =>
			document.querySelectorAll( '.gslider-play-pause' ).length;
		const found = [];
		initCarousels.mockImplementation( () => found.push( buttons() ) );
		require( '../carousel' );
		document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
		expect( found ).toEqual( [ 0 ] );
		expect( buttons() ).toBe( 2 );
		// The thumbnails keep their role and their names.
		expect( initCarousels ).toHaveBeenCalledWith( expect.any( String ), {
			thumbsA11y: { slideRole: '', slideLabelMessage: '' },
		} );
	} );

	/**
	 * jsdom has no layout: gives elements their place.
	 *
	 * @param {HTMLElement} wrapper The wrapper.
	 * @param {number[]}    heights Height of each frame.
	 * @param {number[]}    tops    Top of each frame.
	 */
	const place = ( wrapper, heights, tops = [ 10, 10 ] ) => {
		const set = ( element, values ) =>
			Object.entries( values ).forEach( ( [ name, value ] ) =>
				Object.defineProperty( element, name, {
					value,
					configurable: true,
				} )
			);
		set( wrapper.querySelector( '.swiper-button-prev' ), {
			offsetParent: wrapper,
		} );
		wrapper
			.querySelectorAll( '.gslider-before-after-frame' )
			.forEach( ( frame, index ) =>
				set( frame, {
					offsetParent: wrapper,
					offsetTop: tops[ index ],
					offsetHeight: heights[ index ],
				} )
			);
	};

	it( 'has its arrows level with pictures of one height', () => {
		const wrapper = addCarousel();
		place( wrapper, [ 300, 300 ] );
		expect( arrowOffset( wrapper ) ).toBe( '160px' );
		wrapper.classList.remove( 'center' );
		expect( arrowOffset( wrapper ) ).toBe( '' );
	} );

	it.each( [
		[
			'in the band that all pictures share',
			[ 300, 200 ],
			[ 10, 50 ],
			150,
		],
		[
			'level with the first one without a band',
			[ 100, 100 ],
			[ 10, 300 ],
			60,
		],
	] )( 'has its arrows %s', ( name, heights, tops, middle ) => {
		const wrapper = addCarousel();
		place( wrapper, heights, tops );
		expect( arrowOffset( wrapper ) ).toBe( `${ middle }px` );
	} );

	it( 'does not count a picture in the large view', () => {
		const wrapper = addCarousel();
		place( wrapper, [ 300, 100 ] );
		Object.defineProperty(
			wrapper.querySelectorAll( '.gslider-before-after-frame' )[ 1 ],
			'offsetParent',
			{ value: null }
		);
		expect( arrowOffset( wrapper ) ).toBe( '160px' );
	} );

	it( 'leaves the arrows in the middle when no picture or arrow shows', () => {
		const wrapper = addCarousel();
		expect( arrowOffset( wrapper ) ).toBe( '' );
		place( wrapper, [ 0, 0 ] );
		expect( arrowOffset( wrapper ) ).toBe( '' );
	} );
} );
