/**
 * Internal dependencies
 */
import { ARROW_OFFSET_PROPERTY } from '../arrowPosition';
import keepArrowsAboveCaptions from '../arrowsAboveCaptions';

describe( 'Shared carousel: arrows above captions', () => {
	let original;

	beforeEach( () => {
		original = window.ResizeObserver;
		window.ResizeObserver = jest.fn( () => ( {
			observe: jest.fn(),
			disconnect: jest.fn(),
		} ) );
	} );

	afterEach( () => {
		window.ResizeObserver = original;
	} );

	/**
	 * The offset of the arrows of a slider. jsdom has no layout, so the
	 * sizes are set here.
	 *
	 * @param {string}   className Classes of the wrapper.
	 * @param {number[]} heights   Height of each image.
	 * @return {string} Value of the custom property.
	 */
	const offsetOf = ( className, heights ) => {
		const slider = document.createElement( 'div' );
		slider.className = className;
		slider.innerHTML = `<div class="swiper">${ heights
			.map( () => '<div class="image"></div>' )
			.join( '' ) }</div><div class="swiper-button-next"></div>`;
		const set = ( element, values ) =>
			Object.entries( values ).forEach( ( [ name, value ] ) =>
				Object.defineProperty( element, name, { value } )
			);
		slider.querySelectorAll( '.image' ).forEach( ( image, index ) =>
			set( image, {
				offsetParent: slider,
				offsetTop: 10,
				offsetHeight: heights[ index ],
			} )
		);
		set( slider.querySelector( '.swiper-button-next' ), {
			offsetParent: slider,
		} );
		keepArrowsAboveCaptions( slider, '.image' );
		return slider.style.getPropertyValue( ARROW_OFFSET_PROPERTY );
	};

	it.each( [
		[ 'the middle of the images', [ 200, 200 ], '110px' ],
		[ 'the middle of the lowest image', [ 300, 120, 200 ], '70px' ],
		[ 'no image that is not there yet', [ 0, 200 ], '110px' ],
		[ 'nothing without a height', [ 0, 0 ], '' ],
	] )( 'goes by %s', ( name, heights, offset ) => {
		expect( offsetOf( 'center is-caption-below', heights ) ).toBe( offset );
	} );

	it.each( [ 'is-caption-split', 'is-caption-split-beside' ] )(
		'goes by the first row of a slider with %s',
		( className ) => {
			expect( offsetOf( `center ${ className }`, [ 200, 200 ] ) ).toBe(
				'110px'
			);
		}
	);

	it.each( [
		[ 'another caption position', 'center is-caption-hover' ],
		[ 'arrows in a corner', 'top-right is-caption-below' ],
	] )( 'leaves %s alone', ( name, className ) => {
		expect( offsetOf( className, [ 200 ] ) ).toBe( '' );
	} );
} );
